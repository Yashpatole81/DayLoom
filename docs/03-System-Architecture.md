# Dayloom - System Architecture

## 1. Overview

Dayloom follows a **unified single-repo, local-first architecture** with **Expo + React Native + TypeScript** (`app/` + `src/`) and a lightweight **Node.js + Hono REST API** (`src/server/`). Local **SQLite** with **Drizzle ORM** is the primary source of truth, validated with **Zod**. **Cloud sync is a future feature.**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DAYLOOM SYSTEM ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐                │
│  │   ANDROID    │     │     WEB      │     │    iOS       │  (Future)      │
│  │  (Expo RN)   │     │  (Expo Web)  │     │  (Expo RN)   │                │
│  └──────┬───────┘     └──────┬───────┘     └──────┬───────┘                │
│         │                    │                    │                         │
│         └────────────────────┼────────────────────┘                         │
│                              │                                              │
│                    ┌─────────▼─────────┐                                   │
│                    │  SHARED FRONTEND  │                                   │
│                    │  (Expo + React    │                                   │
│                    │   Native + TS)    │                                   │
│                    └─────────┬─────────┘                                   │
│                              │                                              │
│         ┌────────────────────┼────────────────────┐                         │
│         │                    │                    │                         │
│  ┌──────▼───────┐   ┌────────▼────────┐  ┌──────▼───────┐                  │
│  │  REDUX STORE │   │  EXPO SQLITE    │  │  OUTBOX      │                  │
│  │  (RTK + RTK  │   │  (Local DB)     │  │  (Sync Queue)│                  │
│  │   Query)     │   │                 │  │              │                  │
│  └──────┬───────┘   └────────┬────────┘  └──────┬───────┘                  │
│         │                    │                    │                         │
│         └────────────────────┼────────────────────┘                         │
│                              │                                              │
│                    ┌─────────▼─────────┐                                   │
│                    │   SYNC ENGINE     │                                   │
│                    │  (Background,     │                                   │
│                    │   Conflict Res.)  │                                   │
│                    └─────────┬─────────┘                                   │
│                              │ HTTPS / REST                                 │
│                              ▼                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        BACKEND (Node.js + Hono)                      │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐  │  │
│  │  │  Auth   │ │  Tasks  │ │ Habits  │ │Planner  │ │   Sync/      │  │  │
│  │  │ Module  │ │ Module  │ │ Module  │ │ Module  │ │  Insights    │  │  │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └──────┬───────┘  │  │
│  │       │           │           │           │            │           │  │
│  │       └───────────┼───────────┼───────────┼────────────┘           │  │
│  │                   ▼           ▼           ▼                        │  │
│  │            ┌─────────────────────────────┐                         │  │
│  │            │      SERVICE LAYER          │                         │  │
│  │            │  (Business Logic, Events)   │                         │  │
│  │            └──────────────┬──────────────┘                         │  │
│  │                           ▼                                         │  │
│  │            ┌─────────────────────────────┐                         │  │
│  │            │      REPOSITORY LAYER       │                         │  │
│  │            │     (Drizzle ORM + SQLite)  │                         │  │
│  │            └──────────────┬──────────────┘                         │  │
│  │                           ▼                                         │  │
│  │            ┌─────────────────────────────┐                         │  │
│  │            │      POSTGRESQL             │                         │  │
│  │            │   (Primary Data Store)      │                         │  │
│  │            └─────────────────────────────┘                         │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Architecture

### 2.1 Technology Stack
| Layer | Technology | Version | Rationale |
|---|---|---|---|
| Framework | Expo SDK | 51+ | Managed workflow, OTA updates, native modules |
| Runtime | React Native | 0.76+ | Cross-platform, Hermes JS engine |
| Navigation | Expo Router | 4+ | File-based, type-safe, web support |
| Language | TypeScript | 5.5+ | Strict mode, type safety |
| Styling | NativeWind v4 | 4+ | Tailwind-like, JIT, works on web+native |
| State | Redux Toolkit | 2+ | Opinionated, RTK Query, immer |
| Data Fetching | RTK Query | 2+ | Caching, invalidation, optimistic updates |
| Local DB | Expo SQLite | 1.5+ | SQLCipher support, async API |
| Animations | Reanimated 3 | 3.15+ | Worklet-based, 60fps, gesture-driven |
| Gestures | Gesture Handler | 2.20+ | Native-driven, smooth interactions |
| Graphics | React Native Skia | 1.0+ | Canvas API, custom illustrations |
| Icons | Lucide React Native | 0.4+ | Consistent, customizable |
| Notifications | Expo Notifications | 0.28+ | Local + push, cross-platform |
| Biometric | Expo Local Auth | 14+ | FaceID/TouchID/Android Biometric |
| Network | @react-native-community/netinfo | 11+ | Connectivity detection |
| Haptics | Expo Haptics | 13+ | Tactile feedback |

### 2.2 Project Structure (Frontend)
```
frontend/
├── app/                          # Expo Router file-based routing
│   ├── (auth)/                   # Auth group (no tabs)
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── onboarding.tsx
│   ├── (tabs)/                   # Main tab navigation
│   │   ├── _layout.tsx           # Tab bar config
│   │   ├── index.tsx             # Today Dashboard
│   │   ├── tasks.tsx             # Task Management
│   │   ├── habits.tsx            # Habit Tracker
│   │   ├── planner.tsx           # Daily Planner
│   │   └── insights.tsx          # Insights
│   ├── modals/                   # Full-screen modals
│   │   ├── quick-add.tsx         # Quick Add FAB target
│   │   ├── task-create.tsx
│   │   ├── habit-create.tsx
│   │   └── event-create.tsx
│   ├── settings/                 # Settings stack
│   │   ├── index.tsx
│   │   ├── profile.tsx
│   │   ├── notifications.tsx
│   │   └── sync.tsx
│   └── _layout.tsx               # Root layout (providers)
├── src/
│   ├── features/                 # Feature-based modules
│   │   ├── dashboard/
│   │   ├── tasks/
│   │   ├── habits/
│   │   ├── planner/
│   │   ├── insights/
│   │   ├── quick-add/
│   │   ├── auth/
│   │   └── settings/
│   │       ├── components/       # Feature-specific components
│   │       ├── hooks/            # Feature-specific hooks
│   │       ├── api/              # RTK Query endpoints
│   │       ├── slice.ts          # Redux slice
│   │       └── types.ts          # Feature types
│   ├── shared/                   # Cross-feature code
│   │   ├── components/           # Design system components
│   │   │   ├── ui/               # Primitive components
│   │   │   ├── layout/           # Layout components
│   │   │   ├── feedback/         # Toast, modal, loading
│   │   │   └── data-display/     # Charts, lists, grids
│   │   ├── hooks/                # Shared hooks
│   │   ├── utils/                # Utilities
│   │   ├── constants/            # App constants
│   │   ├── types/                # Shared types
│   │   └── styles/               # NativeWind config, tokens
│   ├── store/                    # Redux store configuration
│   │   ├── index.ts
│   │   ├── slices/               # Cross-feature slices
│   │   └── middleware/           # Custom middleware
│   ├── database/                 # Local database layer
│   │   ├── schema.ts             # SQLite schema (Drizzle/Kysely)
│   │   ├── migrations/           # Client-side migrations
│   │   ├── repositories/         # Repository pattern
│   │   └── outbox.ts             # Outbox operations
│   ├── sync/                     # Synchronization engine
│   │   ├── engine.ts             # Sync orchestration
│   │   ├── conflict-resolution.ts
│   │   ├── queue.ts              # Outbox processing
│   │   └── network.ts            # Network detection
│   └── services/                 # Platform services
│       ├── notifications.ts
│       ├── biometric.ts
│       ├── haptics.ts
│       └── analytics.ts
├── assets/                       # Static assets
│   ├── fonts/
│   ├── illustrations/            # Hand-drawn SVGs
│   └── textures/                 # Paper textures
├── tailwind.config.ts            # NativeWind configuration
├── tsconfig.json
└── package.json
```

### 2.3 State Management Architecture

#### Redux Store Structure
```typescript
// store/index.ts
interface RootState {
  // Feature slices (RTK Query creates these automatically)
  tasks: TasksState;
  habits: HabitsState;
  planner: PlannerState;
  insights: InsightsState;
  auth: AuthState;
  settings: SettingsState;
  
  // Cross-feature slices
  ui: UIState;              // Modals, toasts, loading states
  sync: SyncState;          // Sync status, outbox, conflicts
  offline: OfflineState;    // Network status, pending changes
  
  // Entities (normalized)
  entities: {
    tasks: Record<string, Task>;
    habits: Record<string, Habit>;
    plannerBlocks: Record<string, PlannerBlock>;
    categories: Record<string, Category>;
    tags: Record<string, Tag>;
    users: Record<string, User>;
  };
}
```

#### Data Flow Patterns

**1. Read Path (Query)**
```
Component → useGetTasksQuery() → RTK Query Cache → 
  (if stale) → API Request → Server → Cache Update → Component Re-render
  (if offline) → Local SQLite → Cache → Component
```

**2. Write Path (Mutation)**
```
Component → dispatch(createTask({...})) → 
  Optimistic Update (RTK Query updateQueryData) → 
  Local SQLite Write → Outbox Entry → 
  Background Sync → Server → Confirmation → 
  Cache Reconciliation
```

**3. Sync Path**
```
App Foreground + Network → SyncEngine.start() →
  Outbox.drain(batchSize=50) → 
  POST /api/sync/batch → 
  Server Processes → Response →
  Local DB Update (IDs, versions) → Outbox Clear → 
  Redux State Reconcile
```

### 2.4 Offline-First Architecture

#### Local Database (Expo SQLite)
```sql
-- Schema mirrors server but with local-first additions
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,           -- UUID v7 (time-ordered)
  server_id TEXT,                -- Null until synced
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  priority INTEGER NOT NULL,     -- 0=low, 1=medium, 2=high, 3=urgent
  status INTEGER NOT NULL,       -- 0=pending, 1=in_progress, 2=completed
  due_date INTEGER,              -- Unix ms
  reminder_offset INTEGER,       -- Minutes before due
  category_id TEXT,
  parent_task_id TEXT,           -- For subtasks
  position INTEGER DEFAULT 0,    -- Drag-drop order
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER DEFAULT 1,     -- Optimistic locking
  is_deleted INTEGER DEFAULT 0,  -- Soft delete
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Outbox for sync operations
CREATE TABLE outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,     -- 'task' | 'habit' | 'planner_block' | ...
  entity_id TEXT NOT NULL,       -- Local UUID
  operation TEXT NOT NULL,       -- 'create' | 'update' | 'delete'
  payload TEXT NOT NULL,         -- JSON
  depends_on INTEGER,            -- FK to another outbox entry
  created_at INTEGER NOT NULL,
  retry_count INTEGER DEFAULT 0,
  last_error TEXT
);

-- Sync metadata
CREATE TABLE sync_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- Keys: last_sync_timestamp, server_version, client_id
```

#### Sync Engine Flow
```
┌─────────────────────────────────────────────────────────────────┐
                      SYNC ENGINE STATE MACHINE
├─────────────────────────────────────────────────────────────────┤
                                                                 
    ┌─────────┐     Network + Outbox      ┌───────────┐          
    │  IDLE   │ ─────────────────────────▶ │  SYNCING  │          
    └─────────┘                           └─────┬─────┘          
         ▲                                      │                
         │           Success                    │ Failure        
         │           (empty)                    │ (retryable)    
         └──────────────────────────────────────┘                
                                                             
    ┌─────────────┐     Conflict Detected      ┌───────────┐   
    │  SYNCING    │ ─────────────────────────▶ │ CONFLICT  │   
    └─────────────┘                            └─────┬─────┘   
                                                      │         
                                                      │ Resolved
                                                      ▼         
                                                 ┌───────────┐ 
                                                 │  SYNCING  │ 
                                                 └───────────┘ 
```

---

## 3. Backend Architecture

### 3.1 Technology Stack
| Layer | Technology | Version | Rationale |
|---|---|---|---|
| Framework | Spring Boot | 3.3+ | Modern, performant, GraalVM native |
| Language | Java | 21 LTS | Virtual threads, pattern matching, records |
| API | Spring Web MVC | 6+ | REST, validation, OpenAPI |
| Security | Spring Security | 6+ | JWT, OAuth2, method security |
| Data | Spring Data JPA | 3+ | Repository abstraction, specs |
| Database | PostgreSQL | 16+ | JSONB, CTEs, partitioning |
| Migration | Flyway | 10+ | Versioned, repeatable migrations |
| Build | Gradle | 8.8+ | Kotlin DSL, configuration cache |
| Testing | JUnit 5, TestContainers | Latest | Integration tests with real DB |
| Observability | Micrometer + Prometheus | Latest | Metrics, tracing |
| Logging | Logback + Structured JSON | Latest | Correlation IDs, log aggregation |

### 3.2 Project Structure (Backend)
```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/dayloom/
│   │   │   ├── DayloomApplication.java
│   │   │   ├── config/                 # Configuration classes
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── DatabaseConfig.java
│   │   │   │   ├── OpenApiConfig.java
│   │   │   │   └── WebMvcConfig.java
│   │   │   ├── common/                 # Shared kernel
│   │   │   │   ├── exception/          # Global exception handling
│   │   │   │   ├── dto/                # Common DTOs (Page, Sort, ApiResponse)
│   │   │   │   ├── event/              # Domain events
│   │   │   │   └── util/               # Utilities
│   │   │   ├── auth/                   # Authentication module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   └── security/           # JWT, filters, authz
│   │   │   ├── task/                   # Task module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   └── event/
│   │   │   ├── habit/                  # Habit module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   └── event/
│   │   │   ├── planner/                # Planner module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   └── event/
│   │   │   ├── insight/                # Insights module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   └── repository/         # Projections, materialized views
│   │   │   ├── sync/                   # Synchronization module
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   └── conflict/
│   │   │   └── user/                   # User module
│   │   │       ├── controller/
│   │   │       ├── service/
│   │   │       ├── dto/
│   │   │       ├── entity/
│   │   │       └── repository/
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/           # Flyway migrations
│   │           ├── V1.0.0__initial_schema.sql
│   │           ├── V1.1.0__add_indexes.sql
│   │           └── ...
│   └── test/
│       ├── java/com/dayloom/           # Unit tests
│       └── resources/
│           └── application-test.yml
├── build.gradle.kts
├── settings.gradle.kts
└── gradle.properties
```

### 3.3 Module Architecture (Modular Monolith)

Each domain module follows **clean architecture** within the monolith:

```
Module (e.g., task/)
├── controller/          # REST endpoints (thin)
│   └── TaskController.java
├── service/             # Business logic (fat)
│   ├── TaskService.java           # Orchestration
│   ├── TaskValidationService.java # Rules
│   └── TaskEventPublisher.java    # Domain events
├── dto/                 # API contracts
│   ├── TaskCreateRequest.java
│   ├── TaskResponse.java
│   └── TaskUpdateRequest.java
├── entity/              # JPA entities
│   ├── Task.java
│   ├── Subtask.java
│   └── TaskCategory.java
├── repository/          # Data access
│   ├── TaskRepository.java
│   └── TaskSpecification.java
├── event/               # Domain events (published)
│   ├── TaskCreatedEvent.java
│   ├── TaskCompletedEvent.java
│   └── TaskDeletedEvent.java
└── mapper/              # Entity ↔ DTO mapping
    └── TaskMapper.java
```

### 3.4 Cross-Module Communication

**Domain Events** (in-process, async via `ApplicationEventPublisher`):
```java
// TaskService.completeTask()
task.setStatus(TaskStatus.COMPLETED);
taskRepository.save(task);
eventPublisher.publishEvent(new TaskCompletedEvent(task.getId(), task.getUserId()));

// HabitService listens
@EventListener
void onTaskCompleted(TaskCompletedEvent event) {
    // If task linked to habit block, complete habit
    plannerService.updateLinkedBlocks(event.taskId(), BlockStatus.COMPLETED);
}
```

**Shared Kernel** (`common/`):
- `UserContext` (current user from JWT)
- `ApiResponse<T>` (standardized responses)
- `PageResult<T>` (pagination)
- `DomainException` hierarchy

---

## 4. Database Architecture

### 4.1 PostgreSQL Design Principles
- **Normalized** (3NF) for core entities
- **JSONB** for flexible schedules, metadata
- **Partitioning** for high-volume tables (`habit_completions`, `planner_blocks`)
- **Materialized Views** for insights (refreshed on commit or scheduled)
- **Row Level Security** (RLS) for multi-tenancy (future)

### 4.2 Key Tables Overview
| Table | Purpose | Est. Size | Partitioning |
|---|---|---|---|
| `users` | User accounts | 100K | None |
| `tasks` | Tasks + subtasks | 10M | By `user_id` (hash) |
| `habits` | Habit definitions | 1M | None |
| `habit_completions` | Daily completions | 50M | By `completion_date` (range) |
| `planner_blocks` | Time blocks | 20M | By `user_id`, `date` |
| `daily_notes` | Free-form notes | 5M | By `user_id` |
| `daily_reflections` | End-of-day reflections | 5M | By `user_id` |
| `categories` | User categories | 500K | None |
| `tags` | User tags | 1M | None |
| `notifications` | Reminder config | 2M | None |
| `sync_metadata` | Server sync state | 100K | None |

> See `docs/04-Database-Design.md` for full schema, ER diagram, indexes.

### 4.3 Connection Management
- **HikariCP** pool (max 20 connections per instance)
- **PgBouncer** in transaction mode for scaling
- **Read Replicas** for insights queries (future)

---

## 5. Authentication Flow

### 5.1 JWT Token Design
```json
// Access Token (15 min)
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "iat": 1703234567,
  "exp": 1703235467,
  "type": "access",
  "jti": "token-uuid",
  "device_id": "device-uuid"
}

// Refresh Token (30 days, rotating)
{
  "sub": "user-uuid",
  "iat": 1703234567,
  "exp": 1705826567,
  "type": "refresh",
  "jti": "token-uuid",
  "device_id": "device-uuid",
  "family": "family-uuid"  // For rotation detection
}
```

### 5.2 Authentication Sequence
```
┌─────────┐                                          ┌─────────┐
│ CLIENT  │                                          │ SERVER  │
└────┬────┘                                          └────┬────┘
     │                                                    │
     │  POST /api/auth/login                              │
     │  {email, password, device_id} ──────────────────▶ │
     │                                                    │
     │  ◀────────────────── {accessToken, refreshToken}  │
     │                                                    │
     │  GET /api/tasks                                    │
     │  Authorization: Bearer <accessToken> ───────────▶ │
     │                                                    │
     │  ◀────────────────── 200 OK + Tasks               │
     │                                                    │
     │  ... (access token expires)                        │
     │                                                    │
     │  POST /api/auth/refresh                            │
     │  {refreshToken} ────────────────────────────────▶ │
     │                                                    │
     │  ◀────────────────── {newAccessToken, newRefresh} │
     │     (old refresh token revoked)                    │
     │                                                    │
```

### 5.3 Security Measures
- **RS256** signing with JWKS endpoint (`/.well-known/jwks.json`)
- **Token Rotation**: Refresh token single-use; reuse detection → revoke family
- **Device Binding**: Tokens tied to `device_id`; revoke on security events
- **Short Expiry**: 15min access tokens limit blast radius
- **Secure Storage**: Client stores in `expo-secure-store` (encrypted)

---

## 6. API Communication

### 6.1 REST Conventions
| Aspect | Standard |
|---|---|
| Base URL | `https://api.dayloom.app/api/v1` |
| Format | JSON (request/response) |
| Auth | `Authorization: Bearer <jwt>` |
| Versioning | URL path (`/v1/`) |
| Pagination | Cursor-based (`?cursor=...&limit=50`) |
| Filtering | Query params (`?status=completed&priority=high`) |
| Sorting | `?sort=dueDate:asc,createdAt:desc` |
| Errors | RFC 7807 Problem Details |
| Rate Limits | Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After` |

### 6.2 Request/Response Envelope
```typescript
// Success
interface ApiResponse<T> {
  data: T;
  meta?: {
    cursor?: string;
    totalCount?: number;
  };
}

// Error (RFC 7807)
interface ProblemDetail {
  type: string;           // "https://api.dayloom.app/errors/validation-failed"
  title: string;          // "Validation Failed"
  status: number;         // 400
  detail: string;         // "Title is required"
  instance: string;       // "/api/v1/tasks"
  errors?: FieldError[];  // Field-level details
}
```

### 6.3 Batch Sync Endpoint
```http
POST /api/v1/sync/batch
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "clientVersion": 42,
  "operations": [
    {
      "localId": "task-uuid-1",
      "entityType": "task",
      "operation": "create",
      "payload": { "title": "New task", "priority": 1, ... },
      "clientTimestamp": 1703234567000
    },
    {
      "localId": "habit-uuid-2",
      "entityType": "habit",
      "operation": "update",
      "payload": { "streak": 7 },
      "clientTimestamp": 1703234568000
    }
  ]
}
```

```json
// Response
{
  "serverVersion": 43,
  "results": [
    {
      "localId": "task-uuid-1",
      "serverId": "server-task-uuid-1",
      "version": 1,
      "status": "created"
    },
    {
      "localId": "habit-uuid-2",
      "serverId": "server-habit-uuid-2",
      "version": 3,
      "status": "updated"
    }
  ],
  "conflicts": []
}
```

---

## 7. Offline-First Workflow

### 7.1 Core Principles
1. **Local-First**: All writes hit SQLite immediately; network is optional
2. **Optimistic UI**: Redux updates instantly; no loading spinners for writes
3. **Eventual Consistency**: Sync happens in background; conflicts resolved
4. **No Data Loss**: Outbox persists until acknowledged by server

### 7.2 Write Path (Offline)
```
User taps "Complete Task"
       │
       ▼
Redux: dispatch(completeTask(id)) 
       │
       ├──────────────────┐
       ▼                  ▼
Local SQLite         Outbox Table
UPDATE tasks         INSERT INTO outbox
SET status=2         (entity='task', op='update', 
WHERE id=?           payload={id, status:2, version:3})
       │
       ▼
UI Updates Instantly (optimistic)
       │
       ▼
[Network Available?] ──No──▶ Wait (persisted)
       │
      Yes
       ▼
Background Sync Engine Drains Outbox
```

### 7.3 Sync Conflict Resolution

#### Conflict Types
| Type | Detection | Resolution |
|---|---|---|
| **Version Mismatch** | Server `version` ≠ Client `version` | LWW by `updated_at`; merge non-overlapping fields |
| **Delete vs Update** | Entity deleted on server, updated locally | Delete wins (tombstone); local change discarded |
| **Concurrent Creates** | Same logical entity created on two devices | Merge by business key (e.g., habit name + user) |
| **Schedule Conflict** | Planner block moved on both devices | User chooses; show visual diff |

#### Resolution Algorithm
```typescript
function resolveConflict(local: Entity, server: Entity): Entity {
  // 1. If no overlapping field changes → auto-merge
  const localChanges = getChangedFields(local, local.original);
  const serverChanges = getChangedFields(server, server.original);
  
  if (noOverlap(localChanges, serverChanges)) {
    return merge(local, server); // Auto-resolve
  }
  
  // 2. If overlapping → user resolution required
  // Queue for UI; don't block other sync
  return queueForUserResolution(local, server);
}
```

---

## 8. Cloud Synchronization

### 8.1 Sync Triggers
| Trigger | Condition | Behavior |
|---|---|---|
| **App Foreground** | `NetInfo.isConnected == true` + outbox not empty | Immediate sync |
| **Periodic** | Every 15 min if online | Incremental sync |
| **Manual** | User pulls-to-refresh | Full sync (optional) |
| **Push Notification** | Server has remote changes | Silent sync (background) |

### 8.2 Sync Protocol Details
```
CLIENT                                          SERVER
  │                                               │
  │ POST /sync/batch {ops, clientVersion} ──────▶│
  │                                               │ 1. Validate auth
  │                                               │ 2. For each op:
  │                                               │    - Check version
  │                                               │    - Apply in transaction
  │                                               │    - Detect conflicts
  │                                               │ 3. Build response
  │◀──── {results, serverVersion, conflicts} ────│
  │                                               │
  │ (if conflicts)                                │
  │ Show resolution UI                            │
  │ User chooses                                  │
  │ POST /sync/batch {resolutions} ────────────▶│
  │                                               │
  │◀──── {results, serverVersion} ──────────────│
  │                                               │
  │ Update local DB (serverId, version)           │
  │ Clear outbox entries                          │
  │ Update sync_metadata                          │
```

### 8.3 Handling Large Datasets
- **Incremental Sync**: Client sends `clientVersion`; server returns changes since that version
- **Cursor Pagination**: For initial sync / full refresh
- **Selective Sync**: User can choose which data to sync (tasks only, habits only)

---

## 9. Deployment Architecture

### 9.1 Infrastructure (AWS/GCP/Azure)
```
┌────────────────────────────────────────────────────────────────┐
│                      PRODUCTION ENVIRONMENT                    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                │
│  │   CDN    │───▶│  WAF     │───▶│  ALB     │                │
│  │ (CloudFlare│   │ (Rate    │   │ (HTTP/2) │                │
│  │  + Brotli) │   │  Limit)  │   │          │                │
│  └──────────┘    └──────────┘    └────┬─────┘                │
│                                        │                      │
│                    ┌───────────────────┼───────────────────┐  │
│                    ▼                   ▼                   ▼  │
│             ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│             │  APP v1.2   │    │  APP v1.2   │    │  APP v1.2   │
│             │ (Spring     │    │ (Spring     │    │ (Spring     │
│             │  Boot)      │    │  Boot)      │    │  Boot)      │
│             └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
│                    │                   │                   │
│                    └───────────────────┼───────────────────┘
│                                        │
│                    ┌───────────────────┼───────────────────┐
│                    ▼                   ▼                   ▼
│             ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│             │  POSTGRES   │    │  POSTGRES   │    │  POSTGRES   │
│             │  PRIMARY    │◀───│  REPLICA 1  │    │  REPLICA 2  │
│             │  (Writer)   │    │  (Reader)   │    │  (Reader)   │
│             └─────────────┘    └─────────────┘    └─────────────┘
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │                  OBSERVABILITY STACK                      │ │
│  │  Prometheus + Grafana (Metrics)  │  Loki + Grafana (Logs)│ │
│  │  Tempo (Traces)                  │  Alertmanager (Alerts)│ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 9.2 Mobile Distribution
| Platform | Method | Updates |
|---|---|---|
| Android | Play Store (AAB) | EAS Build + Submit |
| Web | Vercel / Netlify / CloudFlare Pages | `expo export:web` → CDN |
| iOS (Future) | App Store (IPA) | EAS Build + Submit |
| OTA Updates | Expo Updates (CodePush alternative) | JavaScript bundle only |

---

## 10. Scalability Considerations

### 10.1 Current Bottlenecks & Mitigations
| Component | Bottleneck | Mitigation |
|---|---|---|
| Sync Batch | Large payloads | Chunk at 50 ops; compress JSON |
| Habit Completions | Write volume | Partition by date; batch inserts |
| Insights Queries | Aggregation cost | Materialized views; pre-compute |
| WebSocket (Future) | Connection count | Not used in MVP; push via FCM/APNs |

### 10.2 Horizontal Scaling
- **Stateless App**: Spring Boot instances scale behind ALB
- **Database**: Read replicas for insights; write sharding by `user_id` (future)
- **Cache**: Redis for session, rate limiting, computed insights (future)

---

## 11. Disaster Recovery

| Scenario | RPO | RTO | Strategy |
|---|---|---|---|
| Database failure | < 1 min | < 15 min | Automated failover to replica; Point-in-time recovery |
| Region outage | < 5 min | < 30 min | Multi-AZ deployment; cross-region backup |
| Data corruption | < 1 hour | < 4 hours | Daily logical backups (pg_dump); WAL archiving |
| Sync data loss | 0 | 0 | Client retains all data; server is replica |

---

## 12. Mermaid Diagrams

### 12.1 High-Level System Architecture
```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#F7F2E8', 'edgeLabelBackground':'#F7F2E8'}}}%%
graph TB
    subgraph Client["Client Applications"]
        A[Android App\nExpo React Native]
        B[Web App\nExpo Web]
        C[iOS App\nFuture]
    end
    
    subgraph Frontend["Shared Frontend Layer"]
        D[Expo Router Navigation]
        E[Redux Toolkit + RTK Query]
        F[Expo SQLite\nLocal Database]
        G[Outbox\nSync Queue]
        H[Sync Engine\nConflict Resolution]
        I[Design System\nNativeWind + Skia]
    end
    
    subgraph Backend["Backend Services"]
        J[API Gateway\nRate Limit, Auth]
        K[Auth Module\nJWT, Refresh]
        L[Task Module]
        M[Habit Module]
        N[Planner Module]
        O[Insight Module]
        P[Sync Module]
        Q[User Module]
    end
    
    subgraph Data["Data Layer"]
        R[(PostgreSQL\nPrimary)]
        S[(PostgreSQL\nReplicas)]
        T[Redis\nCache/Sessions]
    end
    
    subgraph External["External Services"]
        U[Expo Push\nNotifications]
        V[Sentry\nError Tracking]
        W[Analytics\nPostHog]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    E --> G
    G --> H
    H --> J
    J --> K
    J --> L
    J --> M
    J --> N
    J --> O
    J --> P
    J --> Q
    K --> R
    L --> R
    M --> R
    N --> R
    O --> R
    P --> R
    Q --> R
    R --> S
    K --> T
    L --> T
    H --> U
    E --> V
    E --> W
    
    classDef client fill:#F2D58A,stroke:#252525,color:#252525
    classDef frontend fill:#B8D1B0,stroke:#252525,color:#252525
    classDef backend fill:#E8C3C3,stroke:#252525,color:#252525
    classDef data fill:#FFFCF6,stroke:#252525,color:#252525
    classDef external fill:#89857E,stroke:#252525,color:#FFFCF6
    
    class A,B,C client
    class D,E,F,G,H,I frontend
    class J,K,L,M,N,O,P,Q backend
    class R,S,T data
    class U,V,W external
```

### 12.2 Offline Synchronization Workflow
```mermaid
%%{init: {'theme': 'base'}}%%
sequenceDiagram
    participant U as User
    participant UI as React Native UI
    participant RTK as Redux Toolkit
    participant SQL as Expo SQLite
    participant OB as Outbox
    participant SYNC as Sync Engine
    participant API as Backend API
    participant DB as PostgreSQL
    
    Note over U,DB: OFFLINE WRITE
    U->>UI: Tap "Complete Task"
    UI->>RTK: dispatch(completeTask(id))
    RTK->>RTK: Optimistic update (immediate UI)
    RTK->>SQL: UPDATE tasks SET status=2, version=3
    RTK->>OB: INSERT outbox (op=update, payload={id,status:2,v:3})
    Note over UI: UI updates instantly, no spinner
    
    Note over U,DB: BACKGROUND SYNC (when online)
    U->>UI: App foreground + network
    UI->>SYNC: triggerSync()
    SYNC->>OB: SELECT * FROM outbox ORDER BY created_at LIMIT 50
    OB-->>SYNC: Batch of operations
    SYNC->>API: POST /sync/batch {ops, clientVersion}
    API->>DB: BEGIN TRANSACTION
    loop For each operation
        API->>DB: Check version, apply changes
        alt Version match
            DB-->>API: Success, new version
        else Version conflict
            DB-->>API: 409 Conflict + server state
        end
    end
    API->>DB: COMMIT
    API-->>SYNC: {results, serverVersion, conflicts[]}
    alt Conflicts exist
        SYNC->>UI: Queue conflict resolution
        UI->>U: Show conflict resolution modal
        U->>UI: Choose resolution
        UI->>SYNC: Retry with resolution
    else No conflicts
        SYNC->>SQL: UPDATE local IDs, versions
        SYNC->>OB: DELETE processed entries
        SYNC->>SQL: UPDATE sync_metadata (serverVersion)
        SYNC->>RTK: Reconcile cache
    end
```

### 12.3 Authentication Flow
```mermaid
%%{init: {'theme': 'base'}}%%
sequenceDiagram
    participant U as User
    participant App as Mobile App
    participant API as Backend API
    participant DB as PostgreSQL
    participant SS as SecureStore
    
    Note over U,DB: REGISTRATION
    U->>App: Enter email, password
    App->>API: POST /auth/register {email, password, deviceId}
    API->>DB: INSERT user (hashed password)
    API->>API: Generate access + refresh JWT (RS256)
    API-->>App: {accessToken, refreshToken, user}
    App->>SS: Store tokens (encrypted)
    App->>App: Navigate to onboarding
    
    Note over U,DB: LOGIN
    U->>App: Enter email, password
    App->>API: POST /auth/login {email, password, deviceId}
    API->>DB: SELECT user, verify password (Argon2id)
    API->>API: Generate new token pair (rotate refresh)
    API-->>App: {accessToken, refreshToken, user}
    App->>SS: Store tokens
    App->>App: Navigate to dashboard
    
    Note over U,DB: TOKEN REFRESH (automatic)
    App->>API: GET /api/tasks (expired access token)
    API-->>App: 401 Unauthorized
    App->>SS: Retrieve refreshToken
    App->>API: POST /auth/refresh {refreshToken}
    API->>DB: Validate refresh token (check family, revoke old)
    API->>API: Generate new token pair
    API-->>App: {newAccessToken, newRefreshToken}
    App->>SS: Update tokens
    App->>API: Retry GET /api/tasks with new token
    API-->>App: 200 OK + tasks
    
    Note over U,DB: BIOMETRIC UNLOCK
    U->>App: App launch (locked)
    App->>App: Prompt FaceID/TouchID
    App->>SS: Decrypt with biometric key
    App->>App: Load tokens, auto-login
```

---

## 13. Technical Decisions & Trade-offs

| Decision | Chosen | Alternative | Trade-off |
|---|---|---|---|
| **Local DB** | Expo SQLite + SQLCipher | WatermelonDB, Realm | SQLite: standard, portable; Watermelon: better sync primitives but less mature |
| **Sync Strategy** | Outbox + LWW + User Merge | CRDT (Yjs, Automerge) | Simpler implementation; CRDTs better for real-time collab (not needed) |
| **State Management** | Redux Toolkit + RTK Query | React Query + Zustand, MobX | RTK Query: integrated caching, TypeScript-first; more boilerplate |
| **Styling** | NativeWind v4 | StyleSheet, Tamagui, Unistyles | Tailwind familiarity; web+native parity; JIT compilation |
| **Animations** | Reanimated 3 | React Native Animated, Framer Motion | Reanimated: worklets = 60fps on UI thread; steeper learning curve |
| **Backend** | Spring Boot Modular Monolith | Microservices, Node.js, Go | Monolith: simpler ops, transactions, debugging; scales to 100K+ users |
| **Auth** | JWT (RS256) + Refresh Rotation | Session cookies, PASETO | JWT: stateless, mobile-friendly; rotation mitigates theft |
| **API Style** | REST + Batch Sync | GraphQL, tRPC | REST: simpler caching, CDN-friendly, well-understood |
| **Mobile Build** | EAS (Expo Application Services) | Fastlane, local builds | EAS: managed, OTA updates, no Mac needed for Android |
| **Web Deploy** | Static Export + CDN | Next.js, Vercel SSR | Static: free hosting, fast, offline-capable; no SSR for dynamic data |

---

## 14. Future Architecture Evolution

### Phase 2+: Real-time Collaboration
- Add WebSocket server (Socket.io or Spring WebSocket)
- Presence, cursors, collaborative editing
- CRDT for shared planner blocks

### Phase 3+: AI Integration
- Vector embeddings for semantic search (pgvector)
- LLM for daily planning suggestions
- Edge functions for inference (Cloudflare Workers, Vercel Edge)

### Phase 4+: Platform Expansion
- iOS native (shared codebase)
- Widgets (WidgetKit, Glance)
- Watch apps (WatchOS, Wear OS)
- Desktop (Tauri/Electron wrapper)

---

*Document Version: 1.0*  
*Last Updated: 2024-12-23*  
*Next Review: Architecture Review Meeting*