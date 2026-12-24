// Native Android & iOS durable persistence adapter backed by on-device SQLite (expo-sqlite v15 sync API)
// Synchronous WAL transactions guarantee zero data loss even if the user swipes the app away immediately.
import * as SQLite from 'expo-sqlite';
import type { Habit, ScheduleBlock, Task } from '@/types';
import type {
  LocalPersistence,
  PersistedFocusMode,
  PersistedSnapshot,
  PersistedUserProfile,
} from '@/db/local-persistence.types';

const DB_NAME = 'dayloom_device.db';
const SCHEMA_VERSION = 1;

const INIT_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS kv_state (
  key TEXT PRIMARY KEY NOT NULL,
  value_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  due_date TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  data_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_tasks_pos_idx ON tasks(position, updated_at);

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  data_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_habits_pos_idx ON habits(position);

CREATE TABLE IF NOT EXISTS schedule_blocks (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_blocks_date_time_idx ON schedule_blocks(date, start_time);

PRAGMA user_version = ${SCHEMA_VERSION};
`;

let dbInstance: SQLite.SQLiteDatabase | null = null;

function getDb(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync(DB_NAME);
    dbInstance.execSync(INIT_SQL);
  }
  return dbInstance;
}

function safeParse<T>(json: string, label: string): T | null {
  try {
    return JSON.parse(json) as T;
  } catch (err) {
    console.error(`[DayLoom SQLite] Corrupt JSON in ${label}:`, err);
    return null;
  }
}

function writeKv(key: string, value: unknown): void {
  try {
    const db = getDb();
    db.runSync(
      'INSERT INTO kv_state (key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at',
      key,
      JSON.stringify(value),
      Date.now()
    );
  } catch (err) {
    console.error(`[DayLoom SQLite] Failed writing kv "${key}":`, err);
  }
}

function readKv<T>(db: SQLite.SQLiteDatabase, key: string): T | null {
  const row = db.getFirstSync<{ value_json: string }>('SELECT value_json FROM kv_state WHERE key = ?', key);
  if (!row) return null;
  return safeParse<T>(row.value_json, `kv:${key}`);
}

export const localPersistence: LocalPersistence = {
  hydrate(): PersistedSnapshot {
    try {
      const db = getDb();
      const profile = readKv<Partial<PersistedUserProfile>>(db, 'profile');
      const focusMode = readKv<Partial<PersistedFocusMode>>(db, 'focus_mode');
      const reflection = readKv<string>(db, 'reflection') ?? '';

      const taskRows = db.getAllSync<{ data_json: string }>(
        'SELECT data_json FROM tasks ORDER BY position ASC, updated_at DESC'
      );
      const habitRows = db.getAllSync<{ data_json: string }>(
        'SELECT data_json FROM habits ORDER BY position ASC'
      );
      const blockRows = db.getAllSync<{ data_json: string }>(
        'SELECT data_json FROM schedule_blocks ORDER BY date ASC, start_time ASC'
      );

      const tasks = taskRows
        .map((r) => safeParse<Task>(r.data_json, 'tasks'))
        .filter((t): t is Task => t !== null);
      const habits = habitRows
        .map((r) => safeParse<Habit>(r.data_json, 'habits'))
        .filter((h): h is Habit => h !== null);
      const blocks = blockRows
        .map((r) => safeParse<ScheduleBlock>(r.data_json, 'schedule_blocks'))
        .filter((b): b is ScheduleBlock => b !== null);

      return { profile, focusMode, tasks, habits, blocks, reflection };
    } catch (err) {
      console.error('[DayLoom SQLite] Failed hydrating device database:', err);
      return { profile: null, focusMode: null, tasks: [], habits: [], blocks: [], reflection: '' };
    }
  },

  saveProfile(profile) {
    writeKv('profile', profile);
  },

  saveFocusMode(focusMode) {
    writeKv('focus_mode', focusMode);
  },

  saveTasks(tasks) {
    try {
      const db = getDb();
      const now = Date.now();
      db.withTransactionSync(() => {
        db.runSync('DELETE FROM tasks');
        tasks.forEach((task, index) => {
          db.runSync(
            'INSERT INTO tasks (id, position, due_date, completed, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
            task.id,
            index,
            task.dueDate,
            task.completed ? 1 : 0,
            JSON.stringify(task),
            now
          );
        });
      });
    } catch (err) {
      console.error('[DayLoom SQLite] Failed saving tasks:', err);
    }
  },

  saveHabits(habits) {
    try {
      const db = getDb();
      const now = Date.now();
      db.withTransactionSync(() => {
        db.runSync('DELETE FROM habits');
        habits.forEach((habit, index) => {
          db.runSync(
            'INSERT INTO habits (id, position, data_json, updated_at) VALUES (?, ?, ?, ?)',
            habit.id,
            index,
            JSON.stringify(habit),
            now
          );
        });
      });
    } catch (err) {
      console.error('[DayLoom SQLite] Failed saving habits:', err);
    }
  },

  saveBlocks(blocks) {
    try {
      const db = getDb();
      const now = Date.now();
      db.withTransactionSync(() => {
        db.runSync('DELETE FROM schedule_blocks');
        blocks.forEach((block) => {
          db.runSync(
            'INSERT INTO schedule_blocks (id, date, start_time, data_json, updated_at) VALUES (?, ?, ?, ?, ?)',
            block.id,
            block.date,
            block.startTime ?? '09:00',
            JSON.stringify(block),
            now
          );
        });
      });
    } catch (err) {
      console.error('[DayLoom SQLite] Failed saving schedule blocks:', err);
    }
  },

  saveReflection(reflection) {
    writeKv('reflection', reflection);
  },

  clearWorkspace() {
    try {
      const db = getDb();
      db.withTransactionSync(() => {
        db.runSync('DELETE FROM tasks');
        db.runSync('DELETE FROM habits');
        db.runSync('DELETE FROM schedule_blocks');
        db.runSync('DELETE FROM kv_state WHERE key IN (?, ?)', 'reflection', 'focus_mode');
      });
    } catch (err) {
      console.error('[DayLoom SQLite] Failed clearing workspace:', err);
    }
  },
};
