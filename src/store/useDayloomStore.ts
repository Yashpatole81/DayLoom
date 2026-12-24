// Dayloom Client Store (Zustand, clean empty initial state — zero mock data!)
import { create } from 'zustand';
import type { Habit, ScheduleBlock, Task } from '@/types';
import {
  formatLocalISO,
  hourDecimalToTime,
  minutesToTime,
  timeToHourDecimal,
  timeToMinutes,
  type CreateEventInput,
  type CreateHabitInput,
  type CreateTaskInput,
} from '@/lib/validation';

export function getTodayISO(): string {
  return formatLocalISO();
}

function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return mins === 0 ? `${h12} ${suffix}` : `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export type AvatarBuddy = 'loomi' | 'pip' | 'nori' | 'mochi';

export interface UserProfile {
  readonly displayName: string;
  readonly bio: string;
  readonly age: number | null;
  readonly goals: readonly string[];
  readonly hasOnboarded: boolean;
  readonly avatarBuddy: AvatarBuddy;
  readonly weekStartsOn: 'mon' | 'sun';
  readonly workStartHour: number;
  readonly workEndHour: number;
  readonly remindersEnabled: boolean;
}

const DEFAULT_PROFILE: UserProfile = {
  displayName: '',
  bio: 'Building calm, joyful days one tiny step at a time.',
  age: null,
  goals: [],
  hasOnboarded: false,
  avatarBuddy: 'loomi',
  weekStartsOn: 'mon',
  workStartHour: 9,
  workEndHour: 17,
  remindersEnabled: true,
};

const PROFILE_STORAGE_KEY = 'dayloom_profile_v2';
const WORKSPACE_STORAGE_KEY = 'dayloom_workspace_v2';

interface StoredWorkspace {
  readonly tasks: readonly Task[];
  readonly habits: readonly Habit[];
  readonly blocks: readonly ScheduleBlock[];
  readonly reflection: string;
}

function loadStoredWorkspace(): StoredWorkspace {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
        return {
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
          reflection: typeof parsed.reflection === 'string' ? parsed.reflection : '',
        };
      }
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return { tasks: [], habits: [], blocks: [], reflection: '' };
}

function persistWorkspace(data: StoredWorkspace): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore storage write errors
  }
}

function loadStoredProfile(): UserProfile {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProfile>;
        return { ...DEFAULT_PROFILE, ...parsed };
      }
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return DEFAULT_PROFILE;
}

function persistProfile(profile: UserProfile): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    }
  } catch {
    // Ignore storage write errors
  }
}

export interface FocusModeState {
  readonly active: boolean;
  readonly taskLabel: string;
  readonly durationMinutes: number;
  readonly startedAt: number | null;
  readonly notificationsMuted: boolean; // DND-style pause for DayLoom reminders while Focus Mode is ON
}

const DEFAULT_FOCUS_MODE: FocusModeState = {
  active: false,
  taskLabel: '',
  durationMinutes: 25,
  startedAt: null,
  notificationsMuted: false,
};

interface DayloomState {
  readonly profile: UserProfile;
  readonly focusMode: FocusModeState;
  readonly tasks: readonly Task[];
  readonly habits: readonly Habit[];
  readonly blocks: readonly ScheduleBlock[];
  readonly selectedTaskId: string;
  readonly selectedHabitId: string;
  readonly reflection: string;
  updateProfile: (patch: Partial<UserProfile>) => void;
  completeOnboarding: (input: { displayName: string; age: number; goals: readonly string[]; avatarBuddy: AvatarBuddy }) => void;
  toggleFocusMode: (taskLabel?: string) => void;
  setFocusTask: (taskLabel: string) => void;
  setFocusDuration: (minutes: number) => void;
  stopFocusMode: () => void;
  resetAllData: () => void;
  toggleTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addTask: (input: CreateTaskInput) => Task;
  deleteTask: (id: string) => void;
  selectTask: (id: string) => void;
  toggleHabitToday: (id: string) => void;
  addHabit: (input: CreateHabitInput) => Habit;
  selectHabit: (id: string) => void;
  addEvent: (input: CreateEventInput) => ScheduleBlock;
  setReflection: (text: string) => void;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const initialWorkspace = loadStoredWorkspace();

export const useDayloomStore = create<DayloomState>((set) => ({
  profile: loadStoredProfile(),
  focusMode: DEFAULT_FOCUS_MODE,
  tasks: initialWorkspace.tasks,
  habits: initialWorkspace.habits,
  blocks: initialWorkspace.blocks,
  selectedTaskId: initialWorkspace.tasks[0]?.id ?? '',
  selectedHabitId: initialWorkspace.habits[0]?.id ?? '',
  reflection: initialWorkspace.reflection,

  toggleFocusMode: (taskLabel) =>
    set((state) => {
      const nextActive = !state.focusMode.active;
      return {
        focusMode: {
          ...state.focusMode,
          active: nextActive,
          taskLabel: taskLabel !== undefined ? taskLabel : state.focusMode.taskLabel,
          startedAt: nextActive ? Date.now() : null,
          notificationsMuted: nextActive,
        },
      };
    }),

  setFocusTask: (taskLabel) =>
    set((state) => ({
      focusMode: { ...state.focusMode, taskLabel },
    })),

  setFocusDuration: (minutes) =>
    set((state) => ({
      focusMode: { ...state.focusMode, durationMinutes: Math.max(5, Math.min(180, Math.round(minutes))) },
    })),

  stopFocusMode: () =>
    set((state) => ({
      focusMode: { ...state.focusMode, active: false, startedAt: null, notificationsMuted: false },
    })),

  updateProfile: (patch) =>
    set((state) => {
      const next = { ...state.profile, ...patch };
      persistProfile(next);
      return { profile: next };
    }),

  completeOnboarding: (input) =>
    set((state) => {
      const next: UserProfile = {
        ...state.profile,
        displayName: input.displayName.trim(),
        age: input.age,
        goals: [...input.goals],
        avatarBuddy: input.avatarBuddy,
        hasOnboarded: true,
      };
      persistProfile(next);
      return { profile: next };
    }),

  resetAllData: () =>
    set({
      focusMode: DEFAULT_FOCUS_MODE,
      tasks: [],
      habits: [],
      blocks: [],
      selectedTaskId: '',
      selectedHabitId: '',
      reflection: '',
    }),

  toggleTask: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed, overdue: !t.completed ? false : t.overdue } : t
      ),
    })),

  toggleSubtask: (taskId, subtaskId) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s
              ),
            }
          : t
      ),
    })),

  addTask: (input) => {
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: input.title,
      notes: input.notes,
      category: input.category,
      priority: input.priority,
      dueDate: input.dueDate,
      dueLabel: input.dueLabel,
      completed: false,
      overdue: false,
      reminderTime: input.reminderTime,
      subtasks: input.subtasks.map((title, idx) => ({
        id: `s-${Date.now()}-${idx}`,
        title,
        completed: false,
      })),
    };
    set((state) => ({ tasks: [newTask, ...state.tasks], selectedTaskId: newTask.id }));
    return newTask;
  },

  deleteTask: (id) =>
    set((state) => {
      const next = state.tasks.filter((t) => t.id !== id);
      return {
        tasks: next,
        selectedTaskId: state.selectedTaskId === id ? (next[0]?.id ?? '') : state.selectedTaskId,
      };
    }),

  selectTask: (id) => set({ selectedTaskId: id }),

  toggleHabitToday: (id) =>
    set((state) => ({
      habits: state.habits.map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.completedToday;
        const nextStreak = Math.max(0, h.streakDays + (nextDone ? 1 : -1));
        return {
          ...h,
          completedToday: nextDone,
          streakDays: nextStreak,
          bestStreakDays: Math.max(h.bestStreakDays, nextStreak),
          weekHistory: [...h.weekHistory.slice(0, 6), nextDone],
        };
      }),
    })),

  addHabit: (input) => {
    const newHabit: Habit = {
      id: `h-${Date.now()}`,
      title: input.title,
      shortLabel: input.shortLabel ?? input.title.split(' ')[0].slice(0, 10),
      icon: input.icon,
      frequency: input.frequency,
      weekdays: input.weekdays,
      reminderTime: input.reminderTime,
      completedToday: false,
      streakDays: 0,
      bestStreakDays: 0,
      weekHistory: [false, false, false, false, false, false, false],
    };
    set((state) => ({ habits: [...state.habits, newHabit], selectedHabitId: newHabit.id }));
    return newHabit;
  },

  selectHabit: (id) => set({ selectedHabitId: id }),

  addEvent: (input) => {
    const startTime = input.startTime ?? hourDecimalToTime(input.startHour ?? 9);
    const endTime =
      input.endTime ?? minutesToTime(timeToMinutes(startTime) + Math.round((input.durationHours ?? 1) * 60));
    const durationMinutes = Math.max(15, timeToMinutes(endTime) - timeToMinutes(startTime));
    const startHour = timeToHourDecimal(startTime);
    const durationHours = Number((durationMinutes / 60).toFixed(4));
    const h = Math.floor(durationMinutes / 60);
    const m = durationMinutes % 60;
    const durationLabel = h === 0 ? `${m}m` : m === 0 ? `${h}h` : `${h}h ${m}m`;
    const newBlock: ScheduleBlock = {
      id: `b-${Date.now()}`,
      title: input.title,
      date: input.date,
      startTime,
      endTime,
      startHour,
      durationHours,
      timeLabel: `${formatHour(startHour)} – ${formatHour(timeToHourDecimal(endTime))}`,
      durationLabel,
      tint: input.tint,
      icon: input.icon ?? 'laptop',
      notes: input.notes,
      linkedLabel: input.linkedTaskId ? 'Linked Task' : input.linkedHabitId ? 'Linked Habit' : undefined,
    };
    set((state) => ({
      blocks: [...state.blocks, newBlock].sort((a, b) => a.startHour - b.startHour),
    }));
    return newBlock;
  },

  setReflection: (text) => set({ reflection: text }),
}));

// Auto-persist workspace snapshot (tasks, habits, blocks, reflection) safely on web reloads
useDayloomStore.subscribe((state, prev) => {
  if (
    state.tasks !== prev.tasks ||
    state.habits !== prev.habits ||
    state.blocks !== prev.blocks ||
    state.reflection !== prev.reflection
  ) {
    persistWorkspace({
      tasks: state.tasks,
      habits: state.habits,
      blocks: state.blocks,
      reflection: state.reflection,
    });
  }
});
