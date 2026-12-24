# Dayloom — Backend Schema & Architecture

Unified single-repo backend inside [`src/server/`](../src/server/) and shared data layer inside [`src/db/`](../src/db/) + [`src/lib/`](../src/lib/) — **no separate `backend/` folder**.

## 1. Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js v24+ |
| HTTP Framework | Hono (`@hono/node-server`) |
| API Style | REST API (`/api/v1/*`) |
| Database | SQLite (built-in `node:sqlite` on Node 24, `expo-sqlite` on device) |
| ORM | Drizzle ORM (`src/db/schema.ts`, shared across app & server) |
| Validation | Zod (`src/lib/validation.ts`, shared across forms & API) |
| Cloud Sync | **Future feature** (`version`, `is_deleted`, `sync_metadata` ready) |

## 2. Layered Architecture

```mermaid
flowchart LR
    Client["Expo App / Web\n(React Native + TS)"] --> Routes["Routes\n(src/server/routes/*.ts)\nZod validation"]
    Routes --> Services["Services\n(src/server/services/*.ts)\nBusiness logic & streaks"]
    Services --> Repos["Repositories\n(src/server/repositories/*.ts)\nDrizzle ORM queries"]
    Repos --> DB[("SQLite DB\ndata/dayloom.db\nWAL + Foreign Keys")]
    Sync["Future Cloud Sync"] -.-> SyncMeta["sync_metadata table\n(version + is_deleted)"]
    SyncMeta -.-> DB
```

## 3. Entity Relationship Diagram (9 Tables)

```mermaid
erDiagram
    users ||--o{ categories : owns
    users ||--o{ tasks : owns
    users ||--o{ habits : owns
    users ||--o{ schedule_blocks : owns
    users ||--o{ daily_notes : owns
    categories ||--o{ tasks : categorizes
    tasks ||--o{ subtasks : contains
    habits ||--o{ habit_completions : logs
    tasks ||--o{ schedule_blocks : links
    habits ||--o{ schedule_blocks : links
```

## 4. REST API Endpoints (`/api/v1`)

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service + DB connectivity health |
| `GET` | `/api/v1/dashboard?date=YYYY-MM-DD` | Aggregated Today Dashboard payload |
| `GET` | `/api/v1/tasks?filter=&category=&q=&limit=&offset=` | Filterable, searchable task list |
| `GET` | `/api/v1/tasks/:id` | Single task with ordered subtasks |
| `POST` | `/api/v1/tasks` | Create task + optional initial subtasks |
| `PATCH` | `/api/v1/tasks/:id` | Partial update / toggle complete |
| `DELETE` | `/api/v1/tasks/:id` | Soft delete (`is_deleted = 1`) |
| `POST` | `/api/v1/tasks/:id/subtasks` | Add subtask to a task |
| `PATCH` | `/api/v1/tasks/:taskId/subtasks/:subtaskId` | Update / toggle subtask |
| `DELETE` | `/api/v1/tasks/:taskId/subtasks/:subtaskId` | Remove subtask |
| `GET` | `/api/v1/habits?date=YYYY-MM-DD` | Habits with `completedToday` & 7-day `weekHistory` |
| `GET` | `/api/v1/habits/:id` | Single habit + history |
| `POST` | `/api/v1/habits` | Create habit |
| `PATCH` | `/api/v1/habits/:id` | Update habit |
| `DELETE` | `/api/v1/habits/:id` | Soft delete habit |
| `POST` | `/api/v1/habits/:id/toggle` | Toggle completion for date & recalculate streaks |
| `GET` | `/api/v1/planner?date=YYYY-MM-DD` | Day timeline blocks + unscheduled tasks |
| `POST` | `/api/v1/planner/blocks` | Create time block (optional task/habit link) |
| `PATCH` | `/api/v1/planner/blocks/:id` | Move / resize / edit time block |
| `DELETE` | `/api/v1/planner/blocks/:id` | Soft delete time block |
| `GET` | `/api/v1/insights?period=week\|month\|all&date=` | Live productivity %, KPIs, category bars, 7-day trend |
| `GET` | `/api/v1/notes/:date` | Fetch daily reflection sticky note |
| `PUT` | `/api/v1/notes/:date` | Upsert daily reflection sticky note |

## 5. Future Cloud Sync Readiness

- Every mutable entity includes `version`, `is_deleted` (soft-delete tombstone), and `updated_at` (epoch ms).
- `sync_metadata` tracks pending `create | update | delete` mutations for push/pull sync when cloud sync is added later.
