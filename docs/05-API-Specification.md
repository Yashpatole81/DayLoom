# Dayloom - API Specification

## 1. Overview

This document defines the RESTful API for Dayloom's backend service. The API follows **REST conventions** with **JSON** request/response bodies, **JWT authentication**, and **optimistic locking** for conflict resolution.

### Base URL
```
Production:  https://api.dayloom.app/v1
Staging:     https://api-staging.dayloom.app/v1
Development: http://localhost:8080/v1
```

### Conventions
| Aspect | Convention |
|---|---|
| Authentication | Bearer JWT in `Authorization` header |
| Versioning | URL path (`/v1/`) |
| Dates/Times | ISO 8601 UTC (`2024-12-23T10:30:00Z`) |
| Dates (date-only) | ISO 8601 (`2024-12-23`) |
| UUIDs | Lowercase with hyphens (`550e8400-e29b-41d4-a716-446655440000`) |
| Enums | UPPER_SNAKE_CASE in JSON |
| Pagination | Cursor-based (`cursor`, `limit`) |
| Errors | RFC 7807 Problem Details |
| Rate Limiting | Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` |

---

## 2. Authentication

### 2.1 JWT Token Structure
```json
{
  "header": { "alg": "RS256", "typ": "JWT", "kid": "key-id" },
  "payload": {
    "sub": "user-uuid",
    "email": "user@example.com",
    "iat": 1703328000,
    "exp": 1703414400,
    "jti": "token-uuid",
    "scope": "read write",
    "device_id": "device-uuid"
  }
}
```

### 2.2 Auth Endpoints

#### `POST /auth/register`
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "display_name": "John Doe",
  "timezone": "America/New_York",
  "locale": "en"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "display_name": "John Doe",
    "timezone": "America/New_York",
    "locale": "en",
    "plan": "free",
    "created_at": "2024-12-23T10:30:00Z"
  },
  "tokens": {
    "access_token": "eyJhbGciOiJSUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJSUzI1NiIs...",
    "expires_in": 86400,
    "token_type": "Bearer"
  }
}
```

#### `POST /auth/login`
Authenticate user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "device_id": "device-uuid",
  "remember_me": true
}
```

**Response (200):** Same as register.

#### `POST /auth/refresh`
Refresh access token.

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJSUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

#### `POST /auth/logout`
Invalidate refresh token.

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJSUzI1NiIs..."
}
```

**Response (204):** No content.

#### `POST /auth/forgot-password`
Request password reset.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{ "message": "If the email exists, a reset link has been sent" }
```

#### `POST /auth/reset-password`
Reset password with token.

**Request:**
```json
{
  "token": "reset-token-from-email",
  "password": "newSecurePassword123"
}
```

**Response (200):**
```json
{ "message": "Password has been reset" }
```

#### `GET /auth/me`
Get current user profile.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "email_verified": true,
  "display_name": "John Doe",
  "avatar_url": "https://cdn.dayloom.app/avatars/...",
  "timezone": "America/New_York",
  "locale": "en",
  "preferences": {
    "theme": "system",
    "week_start": 1,
    "default_task_priority": 1,
    "default_reminder_offset": 15,
    "insights_enabled": true,
    "auto_sync": true,
    "haptics_enabled": true
  },
  "plan": "pro",
  "plan_expires_at": "2025-12-23T10:30:00Z",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-12-20T10:30:00Z"
}
```

#### `PATCH /auth/me`
Update current user profile.

**Request:**
```json
{
  "display_name": "John Smith",
  "avatar_url": "https://cdn.dayloom.app/avatars/new.jpg",
  "timezone": "Europe/London",
  "locale": "en-GB",
  "preferences": {
    "theme": "dark",
    "week_start": 1
  }
}
```

**Response (200):** Updated user object.

---

## 3. Tasks API

### 3.1 Task Object
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category_id": "660e8400-e29b-41d4-a716-446655440001",
  "parent_task_id": null,
  "title": "Complete project proposal",
  "description": "Write and submit the Q1 project proposal",
  "priority": "HIGH",
  "status": "IN_PROGRESS",
  "due_date": "2024-12-25",
  "due_time": 1020,
  "reminder_offset": 15,
  "recurrence_rule": "FREQ=WEEKLY;BYDAY=MO,WE,FR",
  "recurrence_end_date": "2025-03-31",
  "recurrence_exceptions": ["2024-12-25", "2025-01-01"],
  "subtask_count": 3,
  "subtask_completed": 1,
  "position": 0,
  "is_focus_task": false,
  "focus_duration": null,
  "estimated_minutes": 120,
  "actual_minutes": 45,
  "tags": [
    { "id": "770e8400-e29b-41d4-a716-446655440002", "name": "work", "color": "#F2D58A" }
  ],
  "version": 5,
  "client_created_at": "2024-12-20T08:00:00Z",
  "client_updated_at": "2024-12-23T10:30:00Z",
  "server_created_at": "2024-12-20T08:00:00Z",
  "server_updated_at": "2024-12-23T10:30:00Z"
}
```

**Enums:**
- `priority`: `LOW` (0), `MEDIUM` (1), `HIGH` (2), `URGENT` (3)
- `status`: `PENDING` (0), `IN_PROGRESS` (1), `COMPLETED` (2), `CANCELLED` (3)

### 3.2 Endpoints

#### `GET /tasks`
List tasks with filtering and pagination.

**Query Parameters:**
| Param | Type | Description |
|---|---|---|
| `status` | string | Comma-separated: `PENDING,IN_PROGRESS` |
| `priority` | string | Comma-separated: `HIGH,URGENT` |
| `category_id` | uuid | Filter by category |
| `due_before` | date | Due on or before (ISO date) |
| `due_after` | date | Due on or after (ISO date) |
| `is_focus_task` | boolean | Filter focus tasks |
| `search` | string | Full-text search on title/description |
| `cursor` | string | Pagination cursor (base64 encoded) |
| `limit` | int | Page size (default: 50, max: 200) |
| `sort` | string | `due_date:asc`, `priority:desc`, `created_at:desc` |

**Response (200):**
```json
{
  "data": [...task objects...],
  "pagination": {
    "next_cursor": "eyJpZCI6IjU1MGU4NDAwLWUyOWItNDE...",
    "has_more": true,
    "total_count": 142
  }
}
```

#### `POST /tasks`
Create a new task.

**Request:**
```json
{
  "title": "New task",
  "description": "Task description",
  "category_id": "660e8400-e29b-41d4-a716-446655440001",
  "parent_task_id": "550e8400-e29b-41d4-a716-446655440000",
  "priority": "HIGH",
  "due_date": "2024-12-25",
  "due_time": 1020,
  "reminder_offset": 15,
  "recurrence_rule": "FREQ=DAILY",
  "estimated_minutes": 60,
  "tag_ids": ["770e8400-e29b-41d4-a716-446655440002"],
  "client_created_at": "2024-12-23T10:30:00Z",
  "client_updated_at": "2024-12-23T10:30:00Z"
}
```

**Response (201):** Task object with generated ID.

#### `GET /tasks/{id}`
Get a single task.

**Response (200):** Task object.

#### `PATCH /tasks/{id}`
Update a task (optimistic locking).

**Headers:**
```
If-Match: 5  (current version)
```

**Request:** (all fields optional)
```json
{
  "title": "Updated title",
  "status": "COMPLETED",
  "actual_minutes": 90,
  "version": 5,
  "client_updated_at": "2024-12-23T11:00:00Z"
}
```

**Response (200):** Updated task object.
**Response (409):** Version conflict - client must re-sync.

#### `DELETE /tasks/{id}`
Delete a task (soft delete).

**Headers:**
```
If-Match: 5
```

**Response (204):** No content.

#### `POST /tasks/{id}/complete`
Mark task as complete (convenience endpoint).

**Request:**
```json
{
  "actual_minutes": 90,
  "client_updated_at": "2024-12-23T11:00:00Z"
}
```

**Response (200):** Updated task with `status: COMPLETED`.

#### `POST /tasks/{id}/subtasks`
Create a subtask.

**Request:** Same as `POST /tasks` but `parent_task_id` is inferred.

#### `GET /tasks/{id}/subtasks`
List subtasks.

#### `POST /tasks/bulk`
Bulk operations (create/update/delete multiple).

**Request:**
```json
{
  "operations": [
    { "type": "CREATE", "data": { ...task... } },
    { "type": "UPDATE", "id": "uuid", "data": { ... }, "version": 3 },
    { "type": "DELETE", "id": "uuid", "version": 2 }
  ]
}
```

**Response (200):**
```json
{
  "results": [
    { "type": "CREATE", "id": "new-uuid", "status": "SUCCESS" },
    { "type": "UPDATE", "id": "uuid", "status": "SUCCESS" },
    { "type": "DELETE", "id": "uuid", "status": "SUCCESS" }
  ],
  "errors": []
}
```

---

## 4. Categories API

### 4.1 Category Object
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "parent_id": null,
  "name": "Work",
  "color": "#F2D58A",
  "icon": "briefcase",
  "emoji": "💼",
  "position": 0,
  "task_count": 42,
  "habit_count": 5,
  "children": [...],
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-12-20T10:30:00Z"
}
```

### 4.2 Endpoints
- `GET /categories` - List (with `include_counts`, `include_children`)
- `POST /categories` - Create
- `GET /categories/{id}` - Get single
- `PATCH /categories/{id}` - Update
- `DELETE /categories/{id}` - Delete (reassigns children to parent)
- `POST /categories/reorder` - Bulk reorder

---

## 5. Tags API

### 5.1 Tag Object
```json
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "name": "urgent",
  "color": "#E8C3C3",
  "usage_count": 23,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-12-20T10:30:00Z"
}
```

### 5.2 Endpoints
- `GET /tags` - List (with `search`, `sort: usage_count|name`)
- `POST /tags` - Create
- `PATCH /tags/{id}` - Update
- `DELETE /tags/{id}` - Delete
- `POST /tags/merge` - Merge tags: `{ "source_ids": ["uuid1"], "target_id": "uuid2" }`

---

## 6. Habits API

### 6.1 Habit Object
```json
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "category_id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Morning Exercise",
  "description": "30 min cardio",
  "schedule": {
    "type": "DAILY",
    "frequency": 1,
    "days_of_week": [1,2,3,4,5],
    "times_per_period": 1,
    "specific_times": ["07:00"]
  },
  "target_type": "DURATION",
  "target_value": 30,
  "target_unit": "MINUTES",
  "reminder_times": [420],
  "current_streak": 12,
  "longest_streak": 45,
  "last_completion_date": "2024-12-22",
  "total_completions": 156,
  "color": "#B8D1B0",
  "icon": "dumbbell",
  "emoji": "💪",
  "position": 0,
  "is_archived": false,
  "version": 8,
  "client_created_at": "2024-01-15T07:00:00Z",
  "client_updated_at": "2024-12-23T07:00:00Z",
  "server_created_at": "2024-01-15T07:00:00Z",
  "server_updated_at": "2024-12-23T07:00:00Z"
}
```

**Schedule Types:**
- `DAILY` - Every N days
- `WEEKLY` - Specific days of week
- `MONTHLY` - Specific day of month
- `CUSTOM` - Interval-based

### 6.2 Endpoints
- `GET /habits` - List (with `is_archived`, `category_id`)
- `POST /habits` - Create
- `GET /habits/{id}` - Get single
- `PATCH /habits/{id}` - Update
- `DELETE /habits/{id}` - Delete
- `POST /habits/{id}/archive` - Archive
- `POST /habits/{id}/unarchive` - Unarchive
- `POST /habits/reorder` - Bulk reorder

### 6.3 Habit Completions

#### `GET /habits/{id}/completions`
List completions for a habit.

**Query:** `start_date`, `end_date`, `cursor`, `limit`

**Response:**
```json
{
  "data": [
    {
      "id": "990e8400-e29b-41d4-a716-446655440004",
      "habit_id": "880e8400-e29b-41d4-a716-446655440003",
      "completion_date": "2024-12-22",
      "completion_count": 1,
      "duration_minutes": 35,
      "note": "Felt great!",
      "version": 1,
      "client_created_at": "2024-12-22T07:30:00Z",
      "client_updated_at": "2024-12-22T07:30:00Z"
    }
  ],
  "pagination": { ... }
}
```

#### `POST /habits/{id}/completions`
Record a completion.

**Request:**
```json
{
  "completion_date": "2024-12-23",
  "completion_count": 1,
  "duration_minutes": 30,
  "note": "Morning run",
  "client_created_at": "2024-12-23T07:30:00Z",
  "client_updated_at": "2024-12-23T07:30:00Z"
}
```

#### `DELETE /habits/{id}/completions/{completion_id}`
Delete a completion.

---

## 7. Planner API

### 7.1 Planner Block Object
```json
{
  "id": "aa0e8400-e29b-41d4-a716-446655440005",
  "category_id": "660e8400-e29b-41d4-a716-446655440001",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "habit_id": null,
  "title": "Project Proposal",
  "description": "Work on Q1 proposal",
  "block_date": "2024-12-23",
  "start_minute": 540,
  "end_minute": 660,
  "block_type": "TASK",
  "status": "PLANNED",
  "color": "#F2D58A",
  "all_day": false,
  "is_template": false,
  "is_focus_block": true,
  "focus_goal_minutes": 120,
  "position": 0,
  "version": 3,
  "client_created_at": "2024-12-22T20:00:00Z",
  "client_updated_at": "2024-12-23T08:00:00Z"
}
```

**Block Types:** `TASK`, `HABIT`, `EVENT`, `BREAK`, `FOCUS`, `BUFFER`
**Status:** `PLANNED` (0), `IN_PROGRESS` (1), `COMPLETED` (2), `SKIPPED` (3)

### 7.2 Endpoints
- `GET /planner/blocks` - List (requires `date` or `start_date`/`end_date`)
- `POST /planner/blocks` - Create
- `GET /planner/blocks/{id}` - Get single
- `PATCH /planner/blocks/{id}` - Update
- `DELETE /planner/blocks/{id}` - Delete
- `POST /planner/blocks/bulk` - Bulk operations
- `GET /planner/day/{date}` - Full day view (blocks + tasks due + habits due)
- `GET /planner/week/{date}` - Week view (Monday of week)
- `POST /planner/templates` - Create template block
- `GET /planner/templates` - List templates

---

## 8. Daily Notes & Reflections API

### 8.1 Daily Note Object
```json
{
  "id": "bb0e8400-e29b-41d4-a716-446655440006",
  "note_date": "2024-12-23",
  "content": "# Meeting Notes\n\n- Discussed Q1 roadmap\n- Action: Follow up with design team",
  "blocks": [
    { "type": "HEADING", "content": "Meeting Notes", "level": 1 },
    { "type": "TEXT", "content": "Discussed Q1 roadmap" },
    { "type": "CHECKLIST", "items": [{"text": "Follow up with design team", "checked": false}] }
  ],
  "version": 2,
  "client_created_at": "2024-12-23T09:00:00Z",
  "client_updated_at": "2024-12-23T10:30:00Z"
}
```

### 8.2 Daily Reflection Object
```json
{
  "id": "cc0e8400-e29b-41d4-a716-446655440007",
  "reflection_date": "2024-12-22",
  "mood": 4,
  "energy": 3,
  "productivity": 4,
  "wins": "Completed the proposal draft",
  "challenges": "Distracted by Slack notifications",
  "gratitude": "Team collaboration",
  "tomorrow_focus": "Review feedback and finalize",
  "version": 1,
  "client_created_at": "2024-12-22T22:00:00Z",
  "client_updated_at": "2024-12-22T22:00:00Z"
}
```

### 8.3 Endpoints

#### Notes
- `GET /daily-notes` - List (with `start_date`, `end_date`)
- `GET /daily-notes/{date}` - Get by date
- `PUT /daily-notes/{date}` - Upsert (create or update)
- `DELETE /daily-notes/{date}` - Delete

#### Reflections
- `GET /daily-reflections` - List
- `GET /daily-reflections/{date}` - Get by date
- `PUT /daily-reflections/{date}` - Upsert
- `DELETE /daily-reflections/{date}` - Delete

---

## 9. Notifications API

### 9.1 Notification Object
```json
{
  "id": "dd0e8400-e29b-41d4-a716-446655440008",
  "entity_type": "TASK",
  "entity_id": "550e8400-e29b-41d4-a716-446655440000",
  "trigger_type": "BEFORE_DUE",
  "trigger_time": "2024-12-23T10:15:00Z",
  "title": "Task due soon",
  "body": "Complete project proposal is due in 15 minutes",
  "action_url": "dayloom://task/550e8400-e29b-41d4-a716-446655440000",
  "status": "PENDING",
  "platform_delivery": {
    "push": true,
    "email": false,
    "in_app": true
  },
  "created_at": "2024-12-23T08:00:00Z"
}
```

### 9.2 Endpoints
- `GET /notifications` - List (with `status`, `entity_type`, `limit`)
- `PATCH /notifications/{id}` - Update (mark read, cancel)
- `POST /notifications/bulk-read` - Mark multiple as read
- `DELETE /notifications/{id}` - Delete
- `POST /notifications/register-device` - Register push token
- `DELETE /notifications/device/{device_id}` - Unregister device

---

## 10. Sync API

### 10.1 Sync Overview
The sync API enables **offline-first** synchronization with **conflict resolution** using **client timestamps** and **server version vectors**.

### 10.2 Endpoints

#### `POST /sync/pull`
Pull changes since last sync.

**Request:**
```json
{
  "last_sync_version": 1523,
  "last_sync_timestamp": "2024-12-23T08:00:00Z",
  "entity_types": ["TASK", "HABIT", "PLANNER_BLOCK", "DAILY_NOTE", "DAILY_REFLECTION", "CATEGORY", "TAG"],
  "limit": 1000
}
```

**Response (200):**
```json
{
  "server_version": 1587,
  "server_timestamp": "2024-12-23T10:30:00Z",
  "changes": {
    "TASK": [
      { "type": "CREATE", "entity": {...task...} },
      { "type": "UPDATE", "entity": {...task...} },
      { "type": "DELETE", "entity": { "id": "uuid", "version": 5 } }
    ],
    "HABIT": [...],
    "PLANNER_BLOCK": [...],
    "DAILY_NOTE": [...],
    "DAILY_REFLECTION": [...],
    "CATEGORY": [...],
    "TAG": [...]
  },
  "deleted_ids": {
    "TASK": ["uuid1", "uuid2"],
    "HABIT": []
  }
}
```

#### `POST /sync/push`
Push local changes.

**Request:**
```json
{
  "client_version": 42,
  "changes": [
    {
      "entity_type": "TASK",
      "local_id": "local-uuid",
      "server_id": "server-uuid",  // null if new
      "operation": "CREATE",  // CREATE | UPDATE | DELETE
      "data": { ...task object... },
      "client_timestamp": "2024-12-23T10:30:00Z"
    }
  ]
}
```

**Response (200):**
```json
{
  "server_version": 1588,
  "server_timestamp": "2024-12-23T10:30:05Z",
  "results": [
    {
      "local_id": "local-uuid",
      "server_id": "server-uuid",
      "operation": "CREATE",
      "status": "SUCCESS",
      "server_version": 5
    },
    {
      "local_id": "local-uuid-2",
      "operation": "UPDATE",
      "status": "CONFLICT",
      "conflict": {
        "server_entity": { ...current server state... },
        "client_entity": { ...client sent... },
        "resolution": "SERVER_WINS"  // or CLIENT_WINS, MERGE
      }
    }
  ]
}
```

**Conflict Resolution Strategies:**
| Strategy | Description |
|---|---|
| `SERVER_WINS` | Server state authoritative (default for most) |
| `CLIENT_WINS` | Client state wins (user intent) |
| `MERGE` | Field-level merge (last-write-wins per field) |
| `MANUAL` | Requires user intervention |

#### `POST /sync/full`
Full sync (initial or recovery).

**Request:**
```json
{
  "entity_types": ["TASK", "HABIT", ...],
  "since": "2024-01-01T00:00:00Z"  // optional
}
```

**Response:** Full entity lists + server version.

#### `GET /sync/status`
Get sync status.

**Response (200):**
```json
{
  "server_version": 1588,
  "last_sync_at": "2024-12-23T10:30:00Z",
  "pending_changes": 3,
  "conflicts": 1
}
```

---

## 11. Insights & Analytics API

### 11.1 Endpoints

#### `GET /insights/overview`
Dashboard overview stats.

**Response (200):**
```json
{
  "tasks": {
    "total": 142,
    "completed_today": 5,
    "completed_this_week": 28,
    "overdue": 3,
    "due_today": 7
  },
  "habits": {
    "total_active": 12,
    "completed_today": 8,
    "current_streaks": [
      { "habit_id": "uuid", "name": "Exercise", "streak": 12 }
    ]
  },
  "planner": {
    "blocks_today": 6,
    "focus_time_today": 120,
    "completion_rate": 0.75
  },
  "reflection": {
    "avg_mood_week": 3.8,
    "avg_energy_week": 3.5,
    "avg_productivity_week": 4.0
  }
}
```

#### `GET /insights/tasks`
Task analytics.

**Query:** `period` (day|week|month|year), `start_date`, `end_date`

**Response:**
```json
{
  "completion_rate": 0.72,
  "by_priority": { "LOW": 0.8, "MEDIUM": 0.7, "HIGH": 0.65, "URGENT": 0.6 },
  "by_category": [...],
  "by_day_of_week": [...],
  "time_tracking": { "estimated": 1200, "actual": 1150 },
  "streaks": { "current": 5, "longest": 14 }
}
```

#### `GET /insights/habits`
Habit analytics.

**Response:**
```json
{
  "overall_completion_rate": 0.78,
  "by_habit": [
    { "habit_id": "uuid", "name": "Exercise", "rate": 0.85, "streak": 12 }
  ],
  "heatmap": { "2024-12-01": 3, "2024-12-02": 2, ... },
  "weekly_pattern": [0.8, 0.9, 0.7, 0.85, 0.9, 0.6, 0.5]
}
```

#### `GET /insights/planner`
Planner analytics.

**Response:**
```json
{
  "focus_time": { "today": 120, "week": 580, "month": 2400 },
  "completion_rate": 0.75,
  "by_block_type": { "TASK": 0.8, "HABIT": 0.9, "FOCUS": 0.7 },
  "time_distribution": { "morning": 180, "afternoon": 240, "evening": 120 }
}
```

---

## 12. Search API

#### `GET /search`
Global search across entities.

**Query:**
| Param | Type | Description |
|---|---|---|
| `q` | string | Search query (required) |
| `types` | string | Comma-separated: `TASK,HABIT,NOTE` |
| `limit` | int | Per-type limit (default: 10) |

**Response (200):**
```json
{
  "tasks": [...],
  "habits": [...],
  "daily_notes": [...],
  "categories": [...],
  "tags": [...]
}
```

---

## 13. Error Responses

### 13.1 RFC 7807 Format
```json
{
  "type": "https://api.dayloom.app/errors/validation-error",
  "title": "Validation Failed",
  "status": 400,
  "detail": "One or more fields failed validation",
  "instance": "/v1/tasks",
  "errors": [
    { "field": "title", "code": "REQUIRED", "message": "Title is required" },
    { "field": "due_date", "code": "INVALID_FORMAT", "message": "Must be YYYY-MM-DD" }
  ]
}
```

### 13.2 Common Error Types

| Type | Status | Description |
|---|---|---|
| `authentication-required` | 401 | Missing or invalid JWT |
| `authorization-failed` | 403 | Insufficient permissions |
| `not-found` | 404 | Resource not found |
| `validation-error` | 400 | Request validation failed |
| `version-conflict` | 409 | Optimistic lock conflict |
| `rate-limited` | 429 | Too many requests |
| `internal-error` | 500 | Server error |

### 13.3 Rate Limit Headers
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1703331600
Retry-After: 60  (on 429)
```

---

## 14. Webhooks (Future)

### 14.1 Webhook Events
- `task.created`, `task.updated`, `task.deleted`, `task.completed`
- `habit.created`, `habit.completed`, `habit.streak_updated`
- `planner_block.created`, `planner_block.updated`
- `daily_note.created`, `daily_reflection.created`
- `user.plan_changed`

### 14.2 Webhook Payload
```json
{
  "event": "task.completed",
  "timestamp": "2024-12-23T10:30:00Z",
  "data": { ...task object... },
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

---

## 15. API Versioning & Deprecation

- **v1** - Current stable version
- **Deprecation Policy**: 6 months notice, `Sunset` header on deprecated endpoints
- **Breaking Changes**: Only in new major version (`/v2/`)

---

## 16. OpenAPI Specification

The complete OpenAPI 3.1 specification is available at:
- **JSON**: `https://api.dayloom.app/v1/openapi.json`
- **YAML**: `https://api.dayloom.app/v1/openapi.yaml`
- **Swagger UI**: `https://api.dayloom.app/v1/docs`

---

*Document Version: 1.0*  
*Last Updated: 2024-12-23*  
*Next Review: API Design Review Session*