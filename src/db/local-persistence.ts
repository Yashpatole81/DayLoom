// Web & SSR persistence adapter backed by window.localStorage
// On Android / iOS, Metro automatically resolves ./local-persistence.native.ts (real expo-sqlite).
import type { Habit, ScheduleBlock, Task } from '@/types';
import type {
  LocalPersistence,
  PersistedFocusMode,
  PersistedSnapshot,
  PersistedUserProfile,
} from '@/db/local-persistence.types';

const PROFILE_KEY = 'dayloom_profile_v2';
const WORKSPACE_KEY = 'dayloom_workspace_v2';
const FOCUS_KEY = 'dayloom_focus_v2';

function readJson<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`[DayLoom storage] Failed reading "${key}":`, err);
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[DayLoom storage] Failed writing "${key}":`, err);
  }
}

function writeWorkspacePart(patch: {
  tasks?: readonly Task[];
  habits?: readonly Habit[];
  blocks?: readonly ScheduleBlock[];
  reflection?: string;
}): void {
  const existing = readJson<{
    tasks?: readonly Task[];
    habits?: readonly Habit[];
    blocks?: readonly ScheduleBlock[];
    reflection?: string;
  }>(WORKSPACE_KEY);
  writeJson(WORKSPACE_KEY, {
    tasks: patch.tasks ?? (Array.isArray(existing?.tasks) ? existing.tasks : []),
    habits: patch.habits ?? (Array.isArray(existing?.habits) ? existing.habits : []),
    blocks: patch.blocks ?? (Array.isArray(existing?.blocks) ? existing.blocks : []),
    reflection: patch.reflection ?? (typeof existing?.reflection === 'string' ? existing.reflection : ''),
  });
}

export const localPersistence: LocalPersistence = {
  hydrate(): PersistedSnapshot {
    const profile = readJson<Partial<PersistedUserProfile>>(PROFILE_KEY);
    const focusMode = readJson<Partial<PersistedFocusMode>>(FOCUS_KEY);
    const workspace = readJson<{
      tasks?: readonly Task[];
      habits?: readonly Habit[];
      blocks?: readonly ScheduleBlock[];
      reflection?: string;
    }>(WORKSPACE_KEY);

    return {
      profile,
      focusMode,
      tasks: Array.isArray(workspace?.tasks) ? workspace.tasks : [],
      habits: Array.isArray(workspace?.habits) ? workspace.habits : [],
      blocks: Array.isArray(workspace?.blocks) ? workspace.blocks : [],
      reflection: typeof workspace?.reflection === 'string' ? workspace.reflection : '',
    };
  },

  saveProfile(profile) {
    writeJson(PROFILE_KEY, profile);
  },

  saveFocusMode(focusMode) {
    writeJson(FOCUS_KEY, focusMode);
  },

  saveTasks(tasks) {
    writeWorkspacePart({ tasks });
  },

  saveHabits(habits) {
    writeWorkspacePart({ habits });
  },

  saveBlocks(blocks) {
    writeWorkspacePart({ blocks });
  },

  saveReflection(reflection) {
    writeWorkspacePart({ reflection });
  },

  clearWorkspace() {
    writeJson(WORKSPACE_KEY, { tasks: [], habits: [], blocks: [], reflection: '' });
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(FOCUS_KEY);
      }
    } catch (err) {
      console.error('[DayLoom storage] Failed clearing focus state:', err);
    }
  },
};
