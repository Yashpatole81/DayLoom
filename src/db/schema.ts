// Shared Drizzle ORM SQLite Schema (9 normalized tables + indexes + sync-ready metadata)
// Used by Node.js + Hono server (via node:sqlite) and ready for Expo SQLite on mobile.
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const usersTable = sqliteTable('users', {
  id: text('id').primaryKey(),
  displayName: text('display_name').notNull(),
  email: text('email'),
  age: integer('age'),
  goalsJson: text('goals_json').notNull().default('[]'),
  hasOnboarded: integer('has_onboarded', { mode: 'boolean' }).notNull().default(false),
  avatarInitials: text('avatar_initials').notNull().default('YP'),
  avatarBuddy: text('avatar_buddy').notNull().default('loomi'),
  timezone: text('timezone').notNull().default('Asia/Kolkata'),
  weekStartsOn: integer('week_starts_on').notNull().default(1), // 1 = Monday
  workStartHour: integer('work_start_hour').notNull().default(9),
  workEndHour: integer('work_end_hour').notNull().default(17),
  theme: text('theme').notNull().default('light'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const categoriesTable = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(), // work | study | personal | health | custom
    colorKey: text('color_key').notNull().default('blue'),
    sortOrder: integer('sort_order').notNull().default(0),
    version: integer('version').notNull().default(1),
    isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [uniqueIndex('categories_user_slug_idx').on(table.userId, table.slug)]
);

export const tasksTable = sqliteTable(
  'tasks',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    categoryId: text('category_id').references(() => categoriesTable.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    notes: text('notes').notNull().default(''),
    category: text('category').notNull().default('work'),
    priority: text('priority').notNull().default('medium'),
    dueDate: text('due_date').notNull(), // YYYY-MM-DD
    dueTime: text('due_time'), // HH:mm optional
    dueLabel: text('due_label').notNull(),
    completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
    completedAt: integer('completed_at'),
    overdue: integer('overdue', { mode: 'boolean' }).notNull().default(false),
    reminderTime: text('reminder_time'),
    position: integer('position').notNull().default(0),
    // Sync-ready columns for future cloud sync
    version: integer('version').notNull().default(1),
    isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('tasks_user_deleted_idx').on(table.userId, table.isDeleted),
    index('tasks_due_completed_idx').on(table.dueDate, table.completed),
    index('tasks_priority_idx').on(table.priority),
  ]
);

export const subtasksTable = sqliteTable(
  'subtasks',
  {
    id: text('id').primaryKey(),
    taskId: text('task_id')
      .notNull()
      .references(() => tasksTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
    position: integer('position').notNull().default(0),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [index('subtasks_task_pos_idx').on(table.taskId, table.position)]
);

export const habitsTable = sqliteTable(
  'habits',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    shortLabel: text('short_label').notNull(),
    icon: text('icon').notNull().default('dumbbell'),
    frequency: text('frequency').notNull().default('daily'),
    weekdaysJson: text('weekdays_json').notNull().default('[0,1,2,3,4,5,6]'),
    targetPerDay: integer('target_per_day').notNull().default(1),
    reminderTime: text('reminder_time').notNull().default('07:30 AM'),
    streakDays: integer('streak_days').notNull().default(0),
    bestStreakDays: integer('best_streak_days').notNull().default(0),
    archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
    version: integer('version').notNull().default(1),
    isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [index('habits_user_active_idx').on(table.userId, table.isDeleted, table.archived)]
);

export const habitCompletionsTable = sqliteTable(
  'habit_completions',
  {
    id: text('id').primaryKey(),
    habitId: text('habit_id')
      .notNull()
      .references(() => habitsTable.id, { onDelete: 'cascade' }),
    completedDate: text('completed_date').notNull(), // YYYY-MM-DD
    count: integer('count').notNull().default(1),
    note: text('note').notNull().default(''),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [uniqueIndex('habit_completions_unique_day_idx').on(table.habitId, table.completedDate)]
);

export const scheduleBlocksTable = sqliteTable(
  'schedule_blocks',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    date: text('date').notNull(), // YYYY-MM-DD
    startTime: text('start_time').notNull(), // HH:mm (24h wall-clock)
    endTime: text('end_time').notNull(), // HH:mm (24h wall-clock)
    startHour: real('start_hour').notNull(), // derived decimal hour for sorting/layout
    durationHours: real('duration_hours').notNull(), // derived duration in hours
    tint: text('tint').notNull().default('blue'),
    icon: text('icon').notNull().default('laptop'),
    notes: text('notes').notNull().default(''),
    linkedTaskId: text('linked_task_id').references(() => tasksTable.id, { onDelete: 'set null' }),
    linkedHabitId: text('linked_habit_id').references(() => habitsTable.id, { onDelete: 'set null' }),
    version: integer('version').notNull().default(1),
    isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('schedule_blocks_date_idx').on(table.date, table.isDeleted),
    index('schedule_blocks_user_date_time_idx').on(table.userId, table.date, table.startTime, table.isDeleted),
    index('schedule_blocks_task_idx').on(table.linkedTaskId),
  ]
);

export const dailyNotesTable = sqliteTable(
  'daily_notes',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => usersTable.id, { onDelete: 'cascade' }),
    noteDate: text('note_date').notNull(), // YYYY-MM-DD
    content: text('content').notNull().default(''),
    mood: text('mood'), // great | good | calm | tired | stressed
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [uniqueIndex('daily_notes_user_date_idx').on(table.userId, table.noteDate)]
);

// Cloud sync placeholder table — populated for future multi-device sync engine
export const syncMetadataTable = sqliteTable(
  'sync_metadata',
  {
    id: text('id').primaryKey(),
    entityType: text('entity_type').notNull(), // task | habit | habit_completion | schedule_block | daily_note
    entityId: text('entity_id').notNull(),
    operation: text('operation').notNull(), // create | update | delete
    version: integer('version').notNull().default(1),
    syncStatus: text('sync_status').notNull().default('pending'), // pending | synced | conflict
    lastSyncedAt: integer('last_synced_at'),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('sync_meta_status_idx').on(table.syncStatus),
    uniqueIndex('sync_meta_entity_idx').on(table.entityType, table.entityId),
  ]
);

export type UserRow = typeof usersTable.$inferSelect;
export type TaskRow = typeof tasksTable.$inferSelect;
export type SubtaskRow = typeof subtasksTable.$inferSelect;
export type HabitRow = typeof habitsTable.$inferSelect;
export type HabitCompletionRow = typeof habitCompletionsTable.$inferSelect;
export type ScheduleBlockRow = typeof scheduleBlocksTable.$inferSelect;
export type DailyNoteRow = typeof dailyNotesTable.$inferSelect;
