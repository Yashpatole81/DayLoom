# Dayloom - Database Design

## 1. Overview

This document defines the complete **SQLite** database schema for Dayloom, managed with **Drizzle ORM** (`src/db/schema.ts`) and validated at boundaries with **Zod** (`src/lib/validation.ts`). Cloud sync (PostgreSQL/remote mirror) is a **future feature**; tables include sync-ready `updated_at`, `is_deleted`, and `version` columns.

### Design Principles
- **Normalized Core** (3NF) for data integrity
- **JSONB** for flexible, evolving structures (schedules, metadata)
- **Time-Ordered UUIDs** (UUIDv7) for efficient indexing
- **Soft Deletes** with `is_deleted` flags for sync safety
- **Optimistic Locking** via `version` column
- **Partitioning** for high-volume time-series tables

---

## 2. Entity Relationship Diagram

```mermaid
%%{init: {'theme': 'base'}}%%
erDiagram
    USERS ||--o{ TASKS : owns
    USERS ||--o{ HABITS : owns
    USERS ||--o{ PLANNER_BLOCKS : owns
    USERS ||--o{ DAILY_NOTES : owns
    USERS ||--o{ DAILY_REFLECTIONS : owns
    USERS ||--o{ CATEGORIES : owns
    USERS ||--o{ TAGS : owns
    USERS ||--o{ NOTIFICATIONS : owns
    USERS ||--o{ SYNC_METADATA : owns
    
    TASKS ||--o{ TASKS : "subtasks (parent_task_id)"
    TASKS }|--o{ CATEGORIES : "belongs to"
    TASKS }|--o{ TAGS : "tagged with"
    
    HABITS ||--o{ HABIT_COMPLETIONS : tracks
    HABITS }|--o{ CATEGORIES : "belongs to"
    HABITS }|--o{ TAGS : "tagged with"
    
    PLANNER_BLOCKS ||--o{ TASKS : "linked to"
    PLANNER_BLOCKS ||--o{ HABITS : "linked to"
    PLANNER_BLOCKS }|--o{ CATEGORIES : "colored by"
    
    DAILY_NOTES }|--o{ TAGS : "tagged with"
    
    CATEGORIES ||--o{ CATEGORIES : "parent/child"
    
    TAGS ||--o{ TAGS : "aliases"
```

---

## 3. PostgreSQL Schema (Server)

### 3.1 Core Tables

#### `users`
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    password_hash VARCHAR(255) NOT NULL,  -- Argon2id
    display_name VARCHAR(100),
    avatar_url VARCHAR(500),
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    locale VARCHAR(10) NOT NULL DEFAULT 'en',
    
    -- Preferences (JSONB for flexibility)
    preferences JSONB NOT NULL DEFAULT '{}',
    -- {
    --   "theme": "system",           -- light|dark|system
    --   "weekStart": 1,              -- 0=Sun, 1=Mon
    --   "defaultTaskPriority": 1,    -- 0=low, 1=med, 2=high, 3=urgent
    --   "defaultReminderOffset": 15, -- minutes
    --   "insightsEnabled": true,
    --   "autoSync": true,
    --   "hapticsEnabled": true
    -- }
    
    -- Subscription/Plan
    plan VARCHAR(20) NOT NULL DEFAULT 'free',  -- free|pro|team
    plan_expires_at TIMESTAMPTZ,
    
    -- Security
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_plan ON users(plan) WHERE deleted_at IS NULL;
```

#### `categories`
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) NOT NULL,  -- Hex: #B8D1B0
    icon VARCHAR(50),           -- Lucide icon name
    emoji VARCHAR(10),          -- Optional emoji
    
    -- For ordering in UI
    position INT NOT NULL DEFAULT 0,
    
    -- Usage stats (denormalized for performance)
    task_count INT NOT NULL DEFAULT 0,
    habit_count INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_categories_user ON categories(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE UNIQUE INDEX uq_categories_user_name ON categories(user_id, name) WHERE deleted_at IS NULL;
```

#### `tags`
```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7),  -- Optional custom color
    
    -- Usage count for autocomplete ranking
    usage_count INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_tags_user ON tags(user_id) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX uq_tags_user_name ON tags(user_id, name) WHERE deleted_at IS NULL;
```

### 3.2 Task Module

#### `tasks`
```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),  -- UUIDv7
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    
    title VARCHAR(500) NOT NULL,
    description TEXT,
    
    -- Priority: 0=low, 1=medium, 2=high, 3=urgent
    priority SMALLINT NOT NULL DEFAULT 1 CHECK (priority BETWEEN 0 AND 3),
    
    -- Status: 0=pending, 1=in_progress, 2=completed, 3=cancelled
    status SMALLINT NOT NULL DEFAULT 0 CHECK (status BETWEEN 0 AND 3),
    
    -- Due date (date only, stored as UTC midnight)
    due_date DATE,
    -- Due time (optional, minutes from midnight)
    due_time SMALLINT,  -- 0-1439
    
    -- Reminder: minutes before due (NULL = no reminder)
    reminder_offset SMALLINT,
    
    -- Recurrence rule (RRULE RFC 5545 subset)
    recurrence_rule TEXT,  -- e.g., "FREQ=DAILY;INTERVAL=1"
    recurrence_end_date DATE,
    recurrence_exceptions DATE[],  -- Array of excluded dates
    
    -- For subtask progress
    subtask_count INT NOT NULL DEFAULT 0,
    subtask_completed INT NOT NULL DEFAULT 0,
    
    -- Position for drag-drop ordering (within parent/list)
    position INT NOT NULL DEFAULT 0,
    
    -- Focus mode
    is_focus_task BOOLEAN NOT NULL DEFAULT FALSE,
    focus_duration INT,  -- Minutes
    
    -- Time tracking
    estimated_minutes INT,
    actual_minutes INT NOT NULL DEFAULT 0,
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Client timestamps for conflict resolution
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_tasks_user_status ON tasks(user_id, status) WHERE is_deleted = FALSE;
CREATE INDEX idx_tasks_user_due ON tasks(user_id, due_date) WHERE is_deleted = FALSE AND due_date IS NOT NULL;
CREATE INDEX idx_tasks_category ON tasks(category_id);
CREATE INDEX idx_tasks_parent ON tasks(parent_task_id);
CREATE INDEX idx_tasks_recurrence ON tasks(recurrence_rule) WHERE recurrence_rule IS NOT NULL;
CREATE INDEX idx_tasks_focus ON tasks(user_id, is_focus_task) WHERE is_focus_task = TRUE;
```

#### `task_tags` (Many-to-Many)
```sql
CREATE TABLE task_tags (
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, tag_id)
);
```

### 3.3 Habit Module

#### `habits`
```sql
CREATE TABLE habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    name VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Schedule: JSONB for flexibility
    -- {
    --   "type": "daily" | "weekly" | "monthly" | "custom",
    --   "frequency": 1,
    --   "daysOfWeek": [1,3,5],     -- For weekly (0=Sun)
    --   "dayOfMonth": 15,          -- For monthly
    --   "interval": 1,             -- Every N periods
    --   "timesPerPeriod": 1,       -- Multiple times per day/week
    --   "specificTimes": ["07:00", "20:00"]  -- Optional fixed times
    -- }
    schedule JSONB NOT NULL,
    
    -- Target/Goal
    target_type VARCHAR(20) NOT NULL DEFAULT 'completion',  -- completion|count|duration
    target_value INT NOT NULL DEFAULT 1,  -- e.g., 30 minutes, 8 glasses
    target_unit VARCHAR(20),  -- minutes|glasses|pages|reps
    
    -- Reminder times (minutes from midnight)
    reminder_times SMALLINT[] NOT NULL DEFAULT '{}',
    
    -- Streak tracking (denormalized for performance)
    current_streak INT NOT NULL DEFAULT 0,
    longest_streak INT NOT NULL DEFAULT 0,
    last_completion_date DATE,
    total_completions INT NOT NULL DEFAULT 0,
    
    -- Visual
    color VARCHAR(7) NOT NULL DEFAULT '#B8D1B0',
    icon VARCHAR(50),
    emoji VARCHAR(10),
    
    -- Position for ordering
    position INT NOT NULL DEFAULT 0,
    
    -- Archives
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    archived_at TIMESTAMPTZ,
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_habits_user_active ON habits(user_id, is_archived) WHERE is_deleted = FALSE;
CREATE INDEX idx_habits_category ON habits(category_id);
```

#### `habit_completions` (Partitioned by Date)
```sql
-- Partitioned table for high volume
CREATE TABLE habit_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Completion date (in user's timezone)
    completion_date DATE NOT NULL,
    
    -- For multi-completion habits
    completion_count INT NOT NULL DEFAULT 1,
    -- For duration-based habits
    duration_minutes INT,
    -- For custom value habits
    value DECIMAL(10,2),
    unit VARCHAR(20),
    
    -- Notes
    note TEXT,
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
) PARTITION BY RANGE (completion_date);

-- Create monthly partitions (example for 2024-2026)
CREATE TABLE habit_completions_2024_01 PARTITION OF habit_completions
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
CREATE TABLE habit_completions_2024_02 PARTITION OF habit_completions
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
-- ... continue for all months ...

-- Indexes on each partition (automatically created)
-- CREATE INDEX ON habit_completions_YYYY_MM (habit_id, completion_date);
-- CREATE INDEX ON habit_completions_YYYY_MM (user_id, completion_date);

-- Unique constraint per habit per day (enforced per partition)
-- ALTER TABLE habit_completions_YYYY_MM 
--   ADD CONSTRAINT uq_habit_completion_day UNIQUE (habit_id, completion_date);
```

### 3.4 Planner Module

#### `planner_blocks`
```sql
CREATE TABLE planner_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Links to task/habit (optional)
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    habit_id UUID REFERENCES habits(id) ON DELETE SET NULL,
    
    title VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Date in user's timezone
    block_date DATE NOT NULL,
    
    -- Time range (minutes from midnight, UTC)
    start_minute SMALLINT NOT NULL CHECK (start_minute BETWEEN 0 AND 1439),
    end_minute SMALLINT NOT NULL CHECK (end_minute BETWEEN 0 AND 1439),
    
    -- Block type
    block_type VARCHAR(20) NOT NULL DEFAULT 'task',  -- task|habit|event|break|focus|buffer
    
    -- Status
    status SMALLINT NOT NULL DEFAULT 0,  -- 0=planned, 1=in_progress, 2=completed, 3=skipped
    
    -- Visual
    color VARCHAR(7),
    all_day BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Recurrence (for template blocks)
    is_template BOOLEAN NOT NULL DEFAULT FALSE,
    recurrence_rule TEXT,
    
    -- Focus mode
    is_focus_block BOOLEAN NOT NULL DEFAULT FALSE,
    focus_goal_minutes INT,
    
    -- Position for drag-drop
    position INT NOT NULL DEFAULT 0,
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_planner_user_date ON planner_blocks(user_id, block_date) WHERE is_deleted = FALSE;
CREATE INDEX idx_planner_task ON planner_blocks(task_id);
CREATE INDEX idx_planner_habit ON planner_blocks(habit_id);
CREATE INDEX idx_planner_template ON planner_blocks(is_template) WHERE is_template = TRUE;
```

### 3.5 Daily Notes & Reflections

#### `daily_notes`
```sql
CREATE TABLE daily_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    note_date DATE NOT NULL,
    content TEXT NOT NULL,  -- Markdown
    
    -- Rich content (JSONB for future extensibility)
    -- blocks: [{type: 'text'|'checklist'|'heading', content: '', ...}]
    blocks JSONB,
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX uq_daily_notes_user_date ON daily_notes(user_id, note_date) WHERE is_deleted = FALSE;
```

#### `daily_reflections`
```sql
CREATE TABLE daily_reflections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    reflection_date DATE NOT NULL,
    
    -- Structured reflection
    mood SMALLINT,  -- 1-5 scale
    energy SMALLINT,  -- 1-5 scale
    productivity SMALLINT,  -- 1-5 scale
    
    -- Free text
    wins TEXT,      -- What went well
    challenges TEXT,  -- What was difficult
    gratitude TEXT,  -- What I'm grateful for
    tomorrow_focus TEXT,  -- Focus for tomorrow
    
    -- Sync metadata
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    server_created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_created_at TIMESTAMPTZ NOT NULL,
    client_updated_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX uq_daily_reflections_user_date ON daily_reflections(user_id, reflection_date) WHERE is_deleted = FALSE;
```

### 3.6 Notifications & Reminders

#### `notifications`
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Entity reference
    entity_type VARCHAR(20) NOT NULL,  -- task|habit|planner_block
    entity_id UUID NOT NULL,
    
    -- Trigger
    trigger_type VARCHAR(20) NOT NULL,  -- at_time|before_due|recurring
    trigger_time TIMESTAMPTZ NOT NULL,  -- When to fire (UTC)
    
    -- Content
    title VARCHAR(200) NOT NULL,
    body TEXT,
    action_url VARCHAR(500),  -- Deep link
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending|sent|failed|cancelled
    sent_at TIMESTAMPTZ,
    failure_reason TEXT,
    retry_count SMALLINT NOT NULL DEFAULT 0,
    
    -- Platform delivery
    platform_delivery JSONB NOT NULL DEFAULT '{}',
    -- {
    --   "push": true,
    --   "email": false,
    --   "in_app": true
    -- }
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_pending ON notifications(user_id, status, trigger_time) 
    WHERE status = 'pending';
CREATE INDEX idx_notifications_entity ON notifications(entity_type, entity_id);
```

### 3.7 Sync Metadata

#### `sync_metadata`
```sql
CREATE TABLE sync_metadata (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    
    -- Server-side version counter (monotonically increasing)
    server_version BIGINT NOT NULL DEFAULT 0,
    
    -- Last successful sync timestamp
    last_sync_at TIMESTAMPTZ,
    
    -- Device registry (for push notifications, token rotation)
    devices JSONB NOT NULL DEFAULT '[]',
    -- [{
    --   "device_id": "uuid",
    --   "platform": "android|ios|web",
    --   "push_token": "fcm/apns token",
    --   "last_seen": "2024-01-15T10:30:00Z",
    --   "app_version": "1.2.3"
    -- }]
    
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 4. SQLite Schema (Client)

The client schema mirrors the server but with **local-first additions**:

### Key Differences from Server
| Aspect | Server | Client (SQLite) |
|---|---|---|
| Primary Key | UUID (server-generated) | UUIDv7 (client-generated) |
| Server ID | N/A | `server_id` column (NULL until synced) |
| Timestamps | `server_created_at` | `client_created_at`, `client_updated_at` |
| Version | Single `version` | Single `version` (matches server after sync) |
| Soft Delete | `is_deleted` | `is_deleted` + `deleted_at` |
| Outbox | N/A | Separate `outbox` table |
| Sync Metadata | `sync_metadata` table | `sync_metadata` table (local copy) |

### 4.1 Client Tasks Table
```sql
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,              -- UUIDv7 (client-generated)
    server_id TEXT,                   -- NULL until synced
    user_id TEXT NOT NULL,
    category_id TEXT,
    parent_task_id TEXT,
    
    title TEXT NOT NULL,
    description TEXT,
    priority INTEGER NOT NULL DEFAULT 1,
    status INTEGER NOT NULL DEFAULT 0,
    
    due_date INTEGER,                 -- Unix ms (date only)
    due_time INTEGER,                 -- Minutes from midnight
    reminder_offset INTEGER,
    
    recurrence_rule TEXT,
    recurrence_end_date INTEGER,
    recurrence_exceptions TEXT,       -- JSON array of timestamps
    
    subtask_count INTEGER NOT NULL DEFAULT 0,
    subtask_completed INTEGER NOT NULL DEFAULT 0,
    position INTEGER NOT NULL DEFAULT 0,
    
    is_focus_task INTEGER NOT NULL DEFAULT 0,
    focus_duration INTEGER,
    estimated_minutes INTEGER,
    actual_minutes INTEGER NOT NULL DEFAULT 0,
    
    version INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    deleted_at INTEGER,
    
    client_created_at INTEGER NOT NULL,
    client_updated_at INTEGER NOT NULL,
    server_created_at INTEGER,
    server_updated_at INTEGER
);

CREATE INDEX idx_tasks_user_status ON tasks(user_id, status) WHERE is_deleted = 0;
CREATE INDEX idx_tasks_user_due ON tasks(user_id, due_date) WHERE is_deleted = 0 AND due_date IS NOT NULL;
CREATE INDEX idx_tasks_server_id ON tasks(server_id) WHERE server_id IS NOT NULL;
CREATE INDEX idx_tasks_dirty ON tasks(user_id) WHERE server_id IS NULL OR client_updated_at > server_updated_at;
```

### 4.2 Outbox Table (Sync Queue)
```sql
CREATE TABLE outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,        -- 'task' | 'habit' | 'planner_block' | 'daily_note' | 'daily_reflection' | 'category' | 'tag'
    entity_id TEXT NOT NULL,          -- Local UUID
    server_id TEXT,                   -- Server UUID (after sync)
    operation TEXT NOT NULL,          -- 'create' | 'update' | 'delete'
    payload TEXT NOT NULL,            -- JSON of entity data
    depends_on INTEGER,               -- FK to another outbox entry (for ordering)
    created_at INTEGER NOT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    last_attempt_at INTEGER
);

CREATE INDEX idx_outbox_pending ON outbox(created_at) WHERE last_error IS NULL OR retry_count < 3;
CREATE INDEX idx_outbox_entity ON outbox(entity_type, entity_id);
```

### 4.3 Sync Metadata (Client)
```sql
CREATE TABLE sync_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
-- Keys:
-- 'client_version'           -- Local version counter (incremented on each write)
-- 'server_version'           -- Last known server version
-- 'last_sync_timestamp'      -- Unix ms of last successful sync
-- 'last_full_sync_timestamp' -- Unix ms of last full sync
-- 'device_id'                -- Client device UUID
-- 'push_token'               -- FCM/APNs token
-- 'background_sync_enabled'  -- 'true'|'false'
```

### 4.4 Client Habit Completions
```sql
CREATE TABLE habit_completions (
    id TEXT PRIMARY KEY,
    server_id TEXT,
    habit_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    
    completion_date INTEGER NOT NULL,  -- Unix ms (date only)
    completion_count INTEGER NOT NULL DEFAULT 1,
    duration_minutes INTEGER,
    value REAL,
    unit TEXT,
    note TEXT,
    
    version INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    deleted_at INTEGER,
    
    client_created_at INTEGER NOT NULL,
    client_updated_at INTEGER NOT NULL,
    server_created_at INTEGER,
    server_updated_at INTEGER
);

CREATE INDEX idx_habit_completions_habit_date ON habit_completions(habit_id, completion_date) WHERE is_deleted = 0;
CREATE INDEX idx_habit_completions_user_date ON habit_completions(user_id, completion_date) WHERE is_deleted = 0;
CREATE INDEX idx_habit_completions_dirty ON habit_completions(habit_id) WHERE server_id IS NULL OR client_updated_at > server_updated_at;
```

### 4.5 Other Client Tables
Similar pattern for:
- `habits`
- `planner_blocks`
- `daily_notes`
- `daily_reflections`
- `categories`
- `tags`
- `task_tags` (junction table)

All include: `id` (local UUIDv7), `server_id`, `version`, `is_deleted`, client/server timestamps.

---

## 5. Indexing Strategy

### 5.1 PostgreSQL Indexes

| Table | Index | Purpose |
|---|---|---|
| `tasks` | `(user_id, status)` WHERE not deleted | Dashboard queries |
| `tasks` | `(user_id, due_date)` WHERE not deleted | Due today/this week |
| `tasks` | `(category_id)` | Category filtering |
| `tasks` | `(parent_task_id)` | Subtask queries |
| `tasks` | `(recurrence_rule)` WHERE not null | Recurring task processor |
| `habits` | `(user_id, is_archived)` WHERE not deleted | Active habits list |
| `habit_completions` | `(habit_id, completion_date)` per partition | Streak calculation |
| `habit_completions` | `(user_id, completion_date)` per partition | Insights queries |
| `planner_blocks` | `(user_id, block_date)` WHERE not deleted | Day view |
| `planner_blocks` | `(task_id)` | Task-linked blocks |
| `daily_notes` | `(user_id, note_date)` UNIQUE | One note per day |
| `daily_reflections` | `(user_id, reflection_date)` UNIQUE | One reflection per day |
| `notifications` | `(user_id, status, trigger_time)` WHERE pending | Notification dispatcher |

### 5.2 Partial Indexes for Soft Deletes
All `WHERE is_deleted = FALSE` partial indexes avoid bloat from deleted rows.

### 5.3 Partition Maintenance
```sql
-- Automated partition creation (pg_partman or cron job)
-- Run monthly to create next 3 months of partitions
```

---

## 6. Migration Strategy

### 6.1 Flyway Migrations (Server)
```
V1.0.0__initial_schema.sql
V1.1.0__add_task_recurrence.sql
V1.2.0__add_habit_partitions.sql
V1.3.0__add_planner_blocks.sql
V1.4.0__add_daily_notes_reflections.sql
V1.5.0__add_notifications.sql
V1.6.0__add_sync_metadata.sql
V1.7.0__add_indexes_performance.sql
V1.8.0__add_rls_policies.sql          -- Future multi-tenancy
```

### 6.2 Client Migrations (Expo SQLite)
```typescript
// database/migrations.ts
const MIGRATIONS = [
  {
    version: 1,
    sql: `CREATE TABLE tasks (...); CREATE INDEX ...;`
  },
  {
    version: 2,
    sql: `ALTER TABLE tasks ADD COLUMN focus_duration INTEGER;`
  },
  // ...
];

// Run on app startup
async function runMigrations(db: SQLiteDatabase) {
  const currentVersion = await getSchemaVersion(db);
  for (const migration of MIGRATIONS.slice(currentVersion)) {
    await db.execAsync(migration.sql);
    await setSchemaVersion(db, migration.version);
  }
}
```

---

## 7. Data Retention & Archival

| Data Type | Retention | Archival Strategy |
|---|---|---|
| Tasks (completed) | 2 years | Move to cold storage partition |
| Habit Completions | 5 years | Keep in partitions; aggregate yearly |
| Planner Blocks | 1 year | Archive completed days |
| Daily Notes | Indefinite | User-controlled |
| Daily Reflections | Indefinite | User-controlled |
| Notifications | 30 days | Auto-purge sent/failed |
| Sync Metadata | Indefinite | Per device |

---

## 8. Security Considerations

### 8.1 Row Level Security (Future)
```sql
-- Enable RLS for multi-tenant isolation
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tasks_user_isolation ON tasks
  USING (user_id = current_setting('app.current_user_id')::UUID);
```

### 8.2 Encryption
- **At Rest**: PostgreSQL TDE / SQLite SQLCipher (AES-256)
- **In Transit**: TLS 1.3
- **Secrets**: Argon2id for passwords, RS256 for JWT

### 8.3 Audit Logging
```sql
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 9. Performance Benchmarks (Targets)

| Operation | Target | Strategy |
|---|---|---|
| Dashboard load (50 tasks, 20 habits) | < 200ms | Denormalized counts, indexes |
| Habit streak calculation (1 year) | < 100ms | Partitioned table + index |
| Planner day view (20 blocks) | < 150ms | Date index |
| Full sync (1000 entities) | < 2s | Batch API, bulk inserts |
| Search tasks (full-text) | < 300ms | pg_trgm / future: ElasticSearch |

---

## 10. Mermaid: Complete ER Diagram

```mermaid
%%{init: {'theme': 'base'}}%%
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar display_name
        varchar avatar_url
        varchar timezone
        varchar locale
        jsonb preferences
        varchar plan
        timestamp plan_expires_at
        int failed_login_attempts
        timestamp locked_until
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    CATEGORIES {
        uuid id PK
        uuid user_id FK
        uuid parent_id FK
        varchar name
        varchar color
        varchar icon
        varchar emoji
        int position
        int task_count
        int habit_count
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    TAGS {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar color
        int usage_count
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    TASKS {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        uuid parent_task_id FK
        varchar title
        text description
        smallint priority
        smallint status
        date due_date
        smallint due_time
        smallint reminder_offset
        text recurrence_rule
        date recurrence_end_date
        date[] recurrence_exceptions
        int subtask_count
        int subtask_completed
        int position
        boolean is_focus_task
        int focus_duration
        int estimated_minutes
        int actual_minutes
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    TASK_TAGS {
        uuid task_id PK,FK
        uuid tag_id PK,FK
    }
    
    HABITS {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        varchar name
        text description
        jsonb schedule
        varchar target_type
        int target_value
        varchar target_unit
        smallint[] reminder_times
        int current_streak
        int longest_streak
        date last_completion_date
        int total_completions
        varchar color
        varchar icon
        varchar emoji
        int position
        boolean is_archived
        timestamp archived_at
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    HABIT_COMPLETIONS {
        uuid id PK
        uuid habit_id FK
        uuid user_id FK
        date completion_date
        int completion_count
        int duration_minutes
        decimal value
        varchar unit
        text note
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    PLANNER_BLOCKS {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        uuid task_id FK
        uuid habit_id FK
        varchar title
        text description
        date block_date
        smallint start_minute
        smallint end_minute
        varchar block_type
        smallint status
        varchar color
        boolean all_day
        boolean is_template
        text recurrence_rule
        boolean is_focus_block
        int focus_goal_minutes
        int position
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    DAILY_NOTES {
        uuid id PK
        uuid user_id FK
        date note_date
        text content
        jsonb blocks
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    DAILY_REFLECTIONS {
        uuid id PK
        uuid user_id FK
        date reflection_date
        smallint mood
        smallint energy
        smallint productivity
        text wins
        text challenges
        text gratitude
        text tomorrow_focus
        int version
        boolean is_deleted
        timestamp server_created_at
        timestamp server_updated_at
        timestamp client_created_at
        timestamp client_updated_at
    }
    
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        varchar entity_type
        uuid entity_id
        varchar trigger_type
        timestamp trigger_time
        varchar title
        text body
        varchar action_url
        varchar status
        timestamp sent_at
        text failure_reason
        smallint retry_count
        jsonb platform_delivery
        timestamp created_at
        timestamp updated_at
    }
    
    SYNC_METADATA {
        uuid user_id PK,FK
        bigint server_version
        timestamp last_sync_at
        jsonb devices
        timestamp updated_at
    }
    
    USERS ||--o{ CATEGORIES : owns
    USERS ||--o{ TAGS : owns
    USERS ||--o{ TASKS : owns
    USERS ||--o{ HABITS : owns
    USERS ||--o{ PLANNER_BLOCKS : owns
    USERS ||--o{ DAILY_NOTES : owns
    USERS ||--o{ DAILY_REFLECTIONS : owns
    USERS ||--o{ NOTIFICATIONS : owns
    USERS ||--o{ SYNC_METADATA : owns
    
    CATEGORIES ||--o{ CATEGORIES : "parent/child"
    CATEGORIES ||--o{ TASKS : categorizes
    CATEGORIES ||--o{ HABITS : categorizes
    CATEGORIES ||--o{ PLANNER_BLOCKS : colors
    
    TAGS ||--o{ TASK_TAGS : tags
    TASKS ||--o{ TASK_TAGS : tagged
    TASKS ||--o{ TASKS : "subtasks"
    HABITS ||--o{ HABIT_COMPLETIONS : tracks
    PLANNER_BLOCKS ||--o{ TASKS : links
    PLANNER_BLOCKS ||--o{ HABITS : links
```

---

*Document Version: 1.0*  
*Last Updated: 2024-12-23*  
*Next Review: Database Review Session*