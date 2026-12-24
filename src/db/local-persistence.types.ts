// Cross-platform local persistence contract for Day Loom (Native SQLite + Web localStorage)
import type { Habit, ScheduleBlock, Task } from '@/types';

export type PersistedAvatarBuddy = 'loomi' | 'pip' | 'nori' | 'mochi';

export interface PersistedUserProfile {
  readonly displayName: string;
  readonly bio: string;
  readonly age: number | null;
  readonly goals: readonly string[];
  readonly hasOnboarded: boolean;
  readonly avatarBuddy: PersistedAvatarBuddy;
  readonly weekStartsOn: 'mon' | 'sun';
  readonly workStartHour: number;
  readonly workEndHour: number;
  readonly remindersEnabled: boolean;
}

export interface PersistedFocusMode {
  readonly active: boolean;
  readonly taskLabel: string;
  readonly durationMinutes: number;
  readonly startedAt: number | null;
  readonly notificationsMuted: boolean;
}

export interface PersistedSnapshot {
  readonly profile: Partial<PersistedUserProfile> | null;
  readonly focusMode: Partial<PersistedFocusMode> | null;
  readonly tasks: readonly Task[];
  readonly habits: readonly Habit[];
  readonly blocks: readonly ScheduleBlock[];
  readonly reflection: string;
}

export interface LocalPersistence {
  hydrate: () => PersistedSnapshot;
  saveProfile: (profile: PersistedUserProfile) => void;
  saveFocusMode: (focusMode: PersistedFocusMode) => void;
  saveTasks: (tasks: readonly Task[]) => void;
  saveHabits: (habits: readonly Habit[]) => void;
  saveBlocks: (blocks: readonly ScheduleBlock[]) => void;
  saveReflection: (reflection: string) => void;
  clearWorkspace: () => void;
}
