// Idempotent SQLite DDL bootstrap — enables WAL mode, enforces foreign keys, creates all 9 tables & indexes
import type { DatabaseSync } from 'node:sqlite';

const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  email TEXT,
  age INTEGER,
  goals_json TEXT NOT NULL DEFAULT '[]',
  has_onboarded INTEGER NOT NULL DEFAULT 0,
  avatar_initials TEXT NOT NULL DEFAULT 'YP',
  avatar_buddy TEXT NOT NULL DEFAULT 'loomi',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  week_starts_on INTEGER NOT NULL DEFAULT 1,
  work_start_hour INTEGER NOT NULL DEFAULT 9,
  work_end_hour INTEGER NOT NULL DEFAULT 17,
  theme TEXT NOT NULL DEFAULT 'light',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  color_key TEXT NOT NULL DEFAULT 'blue',
  sort_order INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS categories_user_slug_idx ON categories(user_id, slug);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'work',
  priority TEXT NOT NULL DEFAULT 'medium',
  due_date TEXT NOT NULL,
  due_time TEXT,
  due_label TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER,
  overdue INTEGER NOT NULL DEFAULT 0,
  reminder_time TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tasks_user_deleted_idx ON tasks(user_id, is_deleted);
CREATE INDEX IF NOT EXISTS tasks_due_completed_idx ON tasks(due_date, completed);
CREATE INDEX IF NOT EXISTS tasks_priority_idx ON tasks(priority);

CREATE TABLE IF NOT EXISTS subtasks (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS subtasks_task_pos_idx ON subtasks(task_id, position);

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  short_label TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'dumbbell',
  frequency TEXT NOT NULL DEFAULT 'daily',
  weekdays_json TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
  target_per_day INTEGER NOT NULL DEFAULT 1,
  reminder_time TEXT NOT NULL DEFAULT '07:30 AM',
  streak_days INTEGER NOT NULL DEFAULT 0,
  best_streak_days INTEGER NOT NULL DEFAULT 0,
  archived INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS habits_user_active_idx ON habits(user_id, is_deleted, archived);

CREATE TABLE IF NOT EXISTS habit_completions (
  id TEXT PRIMARY KEY,
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  completed_date TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS habit_completions_unique_day_idx ON habit_completions(habit_id, completed_date);

CREATE TABLE IF NOT EXISTS schedule_blocks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL DEFAULT '09:00',
  end_time TEXT NOT NULL DEFAULT '10:00',
  start_hour REAL NOT NULL,
  duration_hours REAL NOT NULL,
  tint TEXT NOT NULL DEFAULT 'blue',
  icon TEXT NOT NULL DEFAULT 'laptop',
  notes TEXT NOT NULL DEFAULT '',
  linked_task_id TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  linked_habit_id TEXT REFERENCES habits(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1,
  is_deleted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS schedule_blocks_date_idx ON schedule_blocks(date, is_deleted);
CREATE INDEX IF NOT EXISTS schedule_blocks_task_idx ON schedule_blocks(linked_task_id);

CREATE TABLE IF NOT EXISTS daily_notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note_date TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  mood TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS daily_notes_user_date_idx ON daily_notes(user_id, note_date);

CREATE TABLE IF NOT EXISTS sync_metadata (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  sync_status TEXT NOT NULL DEFAULT 'pending',
  last_synced_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sync_meta_status_idx ON sync_metadata(sync_status);
CREATE UNIQUE INDEX IF NOT EXISTS sync_meta_entity_idx ON sync_metadata(entity_type, entity_id);
`;

export function bootstrapDatabase(raw: DatabaseSync): void {
  raw.exec(SCHEMA_SQL);
  // Idempotent migration for existing SQLite DBs created before start_time / end_time columns
  const cols = raw.prepare('PRAGMA table_info(schedule_blocks)').all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('start_time')) {
    raw.exec("ALTER TABLE schedule_blocks ADD COLUMN start_time TEXT NOT NULL DEFAULT '09:00'");
  }
  if (!colNames.has('end_time')) {
    raw.exec("ALTER TABLE schedule_blocks ADD COLUMN end_time TEXT NOT NULL DEFAULT '10:00'");
  }
  const userCols = raw.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  const userColNames = new Set(userCols.map((c) => c.name));
  if (!userColNames.has('age')) {
    raw.exec('ALTER TABLE users ADD COLUMN age INTEGER');
  }
  if (!userColNames.has('goals_json')) {
    raw.exec("ALTER TABLE users ADD COLUMN goals_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!userColNames.has('has_onboarded')) {
    raw.exec('ALTER TABLE users ADD COLUMN has_onboarded INTEGER NOT NULL DEFAULT 0');
  }
  if (!userColNames.has('avatar_buddy')) {
    raw.exec("ALTER TABLE users ADD COLUMN avatar_buddy TEXT NOT NULL DEFAULT 'loomi'");
  }
  raw.exec(
    'CREATE INDEX IF NOT EXISTS schedule_blocks_user_date_time_idx ON schedule_blocks(user_id, date, start_time, is_deleted)'
  );
}
