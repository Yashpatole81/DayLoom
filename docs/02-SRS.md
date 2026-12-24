# Dayloom - Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for Dayloom, a personal productivity application combining task management, habit tracking, and daily planning into a unified, offline-first experience with a hand-drawn visual identity.

### 1.2 Scope
Dayloom is a unified single-repository TypeScript project consisting of:
- **Mobile + Web App**: Expo + React Native + TypeScript + Expo Router + NativeWind + Reanimated
- **Backend API**: Node.js + Hono REST API (`src/server/`) with Zod validation
- **Local Database**: SQLite (`expo-sqlite`) managed with Drizzle ORM (`src/db/`)
- **Cloud Sync**: Future feature (sync-ready columns included in local schema)

### 1.3 Definitions & Acronyms
| Term | Definition |
|---|---|
| MVP | Minimum Viable Product |
| FAB | Floating Action Button |
| RRULE | Recurrence Rule (RFC 5545) |
| LWW | Last-Write-Wins (conflict resolution) |
| CRDT | Conflict-free Replicated Data Type |
| PWA | Progressive Web App |
| DAU/MAU | Daily/Monthly Active Users |
| JWT | JSON Web Token |

### 1.4 References
- PRD: `docs/01-PRD.md`
- System Architecture: `docs/03-System-Architecture.md`
- Database Design: `docs/04-Database-Design.md`
- API Specification: `docs/05-API-Specification.md`
- UI/UX Design: `docs/06-UI-UX-Design.md`

---

## 2. System Requirements

### 2.1 Functional Requirements
All functional requirements are defined in the PRD (Section 5). This section maps them to system behaviors.

#### 2.1.1 Today Dashboard
| Req ID | System Behavior |
|---|---|
| FR-DASH-01 | On app launch, fetch user profile; render greeting with `Intl.DateTimeFormat` localized date |
| FR-DASH-02 | Compute progress: `(completedTasks + completedHabits) / (totalTasks + totalHabitsToday)` |
| FR-DASH-03 | Priorities: user-pinned tasks/habits + due today, sorted by priority + due time |
| FR-DASH-04 | Query tasks where `dueDate == today` OR `startDate <= today <= dueDate` AND `status != completed` |
| FR-DASH-05 | Query habits where `schedule.frequency` matches today; join `habit_completions` for status |
| FR-DASH-06 | Query planner events where `startTime >= now` ORDER BY `startTime` LIMIT 3 |
| FR-DASH-07 | FAB opens Quick Add modal (global component, not screen-specific) |
| FR-DASH-08 | Summary: compute completion %; show reflection if `currentTime > 18:00` and not dismissed |

#### 2.1.2 Task Management
| Req ID | System Behavior |
|---|---|
| FR-TASK-01 | POST `/api/tasks` with validation: title required, priority enum, dueDate ISO8601 |
| FR-TASK-02 | Reminders: schedule local notification via `expo-notifications` at `dueDate - reminderOffset` |
| FR-TASK-03 | Categories/tags: many-to-many via `task_categories`, `task_tags` join tables |
| FR-TASK-04 | Subtasks: separate `subtasks` table with `task_id` FK, ordered by `position` |
| FR-TASK-05 | PATCH `/api/tasks/:id` with `status: completed`; emit haptic via `expo-haptics` |
| FR-TASK-06 | Filter views: implemented as query params `?view=today|upcoming|completed|overdue|all` |
| FR-TASK-07 | Swipe actions: `react-native-gesture-handler` Swipeable rows |
| FR-TASK-08 | Drag-drop: `@dnd-kit/core` for web, `react-native-draggable-flatlist` for mobile |
| FR-TASK-09 | Link: `planner_blocks.task_id` FK; bidirectional sync via domain events |

#### 2.1.3 Habit Tracker
| Req ID | System Behavior |
|---|---|
| FR-HABIT-01 | Habit entity: `name`, `icon` (lucide name), `color` (hex), `description`, `schedule` (JSON) |
| FR-HABIT-02 | Schedule JSON: `{type: 'daily'} \| {type: 'weekdays', days: [1,3,5]} \| {type: 'weekly', count: 3}` |
| FR-HABIT-03 | Completion: POST `/api/habits/:id/completions` with `date` (YYYY-MM-DD); idempotent upsert |
| FR-HABIT-04 | Streaks: computed on read via recursive CTE or materialized view; cached per user |
| FR-HABIT-05 | Weekly grid: 7-day array from `startOfWeek(today)`; each day → completion boolean |
| FR-HABIT-06 | Monthly heatmap: calendar month grid; color intensity by completion count |
| FR-HABIT-07 | Statistics: aggregations on `habit_completions` grouped by week/month |
| FR-HABIT-08 | Link: `planner_blocks.habit_id` FK; completion syncs both directions |
| FR-HABIT-09 | Reminders: local notifications scheduled per habit schedule at configured time |

#### 2.1.4 Daily Planner
| Req ID | System Behavior |
|---|---|
| FR-PLAN-01 | Timeline: vertical list of 30-min slots from `dayStart` to `dayEnd` (configurable) |
| FR-PLAN-02 | Drag-to-create: onLongPress slot → create block; drag extent = duration |
| FR-PLAN-03 | Sections: Morning (6-12), Afternoon (12-17), Evening (17-24) — visual grouping |
| FR-PLAN-04/05 | Block entity: `type: 'task'|'habit'|'event'`, `ref_id` (task/habit FK), `start`, `end` |
| FR-PLAN-06 | Drag-drop move: PATCH `/api/planner/blocks/:id` with new `start`, `end` |
| FR-PLAN-07 | Conflict detection: overlap query on `start < newEnd AND end > newStart` |
| FR-PLAN-08 | Daily notes: `daily_notes` table with `date`, `content` (markdown) |
| FR-PLAN-09 | Reflection: `daily_reflections` table; prompt at configurable evening hour |

#### 2.1.5 Insights
| Req ID | System Behavior |
|---|---|
| FR-INSIGHT-01 | Daily %: same computation as dashboard progress ring |
| FR-INSIGHT-02 | Weekly chart: 7 data points (completion % per day) |
| FR-INSIGHT-03 | Task stats: GROUP BY priority, category, dayOfWeek |
| FR-INSIGHT-04 | Habit heatmap: 7×4 grid (week×day) with completion rate color |
| FR-INSIGHT-05 | Streak timeline: consecutive completion days per habit |
| FR-INSIGHT-06 | Planned vs actual: planner blocks completed vs created per day |

#### 2.1.6 Quick Add
| Req ID | System Behavior |
|---|---|
| FR-QUICK-01 | FAB: fixed bottom-right (mobile) / Cmd+K command palette (web) |
| FR-QUICK-02 | Modal: segmented control (Task/Habit/Event); lazy-load forms |
| FR-QUICK-03 | Smart defaults: Task → priority Medium, due today; Habit → daily; Event → next 30-min slot |
| FR-QUICK-04 | Natural language: `chrono-node` or custom parser for "tomorrow 3pm", "every Monday" |

#### 2.1.7 Cross-System Sync
| Req ID | System Behavior |
|---|---|
| FR-SYNC-01/02 | Domain event: `BlockCompletedEvent` → `HabitCompletionService.complete()` / `TaskService.complete()` |
| FR-SYNC-03/04 | Domain event: `HabitCompletedEvent` / `TaskCompletedEvent` → `PlannerService.updateBlockStatus()` |
| FR-SYNC-05 | Dashboard progress: derived from unified `completions` view (tasks + habits) |
| FR-SYNC-06 | Insights: materialized view `daily_productivity` aggregates tasks + habits + planner |

#### 2.1.8 Authentication
| Req ID | System Behavior |
|---|---|
| FR-AUTH-01 | POST `/api/auth/register`, `/api/auth/login`; returns `{accessToken, refreshToken}` |
| FR-AUTH-02 | Access JWT (15min), Refresh JWT (30d); rotation on refresh; store in SecureStore |
| FR-AUTH-03 | Biometric: `expo-local-authentication`; unlocks encrypted SecureStore key |
| FR-AUTH-04 | Guest mode: no auth; local SQLite only; `user_id = 'guest'`; prompt to convert on signup |

#### 2.1.9 Offline & Synchronization
| Req ID | System Behavior |
|---|---|
| FR-OFF-01 | All writes go to local SQLite first; outbox table queues sync operations |
| FR-OFF-02 | Sync trigger: app foreground + network reachable; exponential backoff on failure |
| FR-OFF-03 | Conflict resolution: LWW by `updated_at`; if `version` mismatch → user merge UI |
| FR-OFF-04 | Sync status: Redux state `synced | syncing | offline | conflict` with indicator |
| FR-OFF-05 | Optimistic UI: Redux updates immediately; rollback on sync failure with toast |

---

### 2.2 Non-Functional Requirements
All NFRs from PRD Section 6 are restated here with implementation notes.

#### 2.2.1 Performance
| Req ID | Implementation Approach |
|---|---|
| NFR-PERF-01 | Hermes engine; code splitting per route; lazy-load heavy screens (Insights, Planner) |
| NFR-PERF-02 | Reanimated 3 worklets for animations; avoid layout thrashing; memoize selectors |
| NFR-PERF-03 | SQLite indexes on `user_id`, `date`, `status`; pagination (limit 50) |
| NFR-PERF-04 | Batch sync: collect outbox entries → single POST `/api/sync/batch` |
| NFR-PERF-05 | `expo-dev-client` for development; production bundle with `metro-minify` |
| NFR-PERF-06 | Web: `expo export:web` with code splitting; gzip + brotli on CDN |

#### 2.2.2 Reliability
| Req ID | Implementation Approach |
|---|---|
| NFR-REL-01 | Error boundaries per screen; Sentry for crash reporting; automated UI tests |
| NFR-REL-02 | SQLite WAL mode; transactional outbox; idempotent API endpoints |
| NFR-REL-03 | No auto-eviction; user-initiated clear only |
| NFR-REL-04 | Retry with jitter; dead letter queue for failed sync after 7 days |

#### 2.2.3 Security
| Req ID | Implementation Approach |
|---|---|
| NFR-SEC-01 | Enforce HTTPS; HSTS; certificate pinning for API domain |
| NFR-SEC-02 | `expo-sqlite` with `SQLCipher` (encrypted); `expo-secure-store` for tokens |
| NFR-SEC-03 | Spring Security + `argon2`; cost factor 12 |
| NFR-SEC-04 | RS256 with JWKS rotation; `jose4j` or `nimbus-jose-jwt` |
| NFR-SEC-05 | Bucket4j rate limiter; per-user + per-IP |

#### 2.2.4 Accessibility
| Req ID | Implementation Approach |
|---|---|
| NFR-A11Y-01 | `accessibilityRole`, `accessibilityLabel` on all interactive elements; test with TalkBack/VoiceOver |
| NFR-A11Y-02 | Design system enforces 48×48 minimum touch targets |
| NFR-A11Y-03 | Design tokens meet 4.5:1; hand-drawn borders use `currentColor` for contrast |
| NFR-A11Y-04 | `useWindowDimensions` + `PixelRatio` for dynamic type; `rem` units in NativeWind |
| NFR-A11Y-05 | `useReducedMotion` hook; disable Reanimated springs when enabled |

---

## 3. User Stories

### 3.1 Today Dashboard
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-DASH-01 | As a user, I want to see my day at a glance when I open the app | Dashboard loads < 1s; shows greeting, date, progress, top 3, tasks, habits, next 3 events |
| US-DASH-02 | As a user, I want to complete a task directly from the dashboard | Tap checkbox → task marked complete → haptic → progress ring updates → sync queued |
| US-DASH-03 | As a user, I want to complete a habit from the dashboard | Tap habit ring → completion toggled → streak updates → linked planner block updates |
| US-DASH-04 | As a user, I want to quickly add something without navigating | FAB tap → modal opens < 200ms → create task/habit/event in < 3 taps |

### 3.2 Task Management
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-TASK-01 | As a user, I want to create a task with due date and priority | Form submits → task appears in list → reminder scheduled → sync queued |
| US-TASK-02 | As a user, I want to break a task into subtasks | Subtasks render as checklist → completing all marks parent complete (optional) |
| US-TASK-03 | As a user, I want to filter tasks by status | Segmented control switches view instantly (local filter, no network) |
| US-TASK-04 | As a user, I want to drag a task into my planner | Drag from task list → drop on planner slot → block created linked to task |

### 3.3 Habit Tracker
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-HABIT-01 | As a user, I want to create a habit with custom schedule | Schedule picker: daily / weekdays / weekly X times → saves correctly |
| US-HABIT-02 | As a user, I want to see my weekly habit grid | 7 columns, today highlighted; green dot = complete, grey = pending, red = missed |
| US-HABIT-03 | As a user, I want to maintain my streak | Completing today extends streak; missing resets to 0; longest preserved |
| US-HABIT-04 | As a user, I want to link a habit to a time block | Habit creation → "Add to planner" → creates recurring block per schedule |

### 3.4 Daily Planner
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-PLAN-01 | As a user, I want to time-block my day | Drag on timeline → block created; resize handles adjust duration |
| US-PLAN-02 | As a user, I want to see conflicts | Overlapping blocks show red border + warning icon; tap to resolve |
| US-PLAN-03 | As a user, I want to write daily notes | Notes section at bottom; markdown supported; auto-saves |
| US-PLAN-04 | As a user, I want to reflect at day's end | Prompt appears after 6 PM; 3 questions; saves to reflection log |

### 3.5 Insights
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-INSIGHT-01 | As a user, I want to see my weekly productivity trend | Bar chart: 7 bars, one per day; tap for detail tooltip |
| US-INSIGHT-02 | As a user, I want to see habit consistency | Heatmap: weeks × days; color = completion rate |
| US-INSIGHT-03 | As a user, I want to compare planned vs actual | Side-by-side bars per day; planned (outline) vs completed (filled) |

### 3.6 Quick Add
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-QUICK-01 | As a user, I want to add a task in < 5 seconds | FAB → type title → Enter → done; smart defaults fill the rest |
| US-QUICK-02 | As a user, I want to add a habit from anywhere | FAB → Habit tab → title + frequency → done |
| US-QUICK-03 | As a user, I want to schedule an event quickly | FAB → Event tab → title → time picker (next slot default) → done |

### 3.7 Offline & Sync
| ID | Story | Acceptance Criteria |
|---|---|---|
| US-OFF-01 | As a user, I want full app functionality offline | No network → all CRUD works → changes queued → no errors |
| US-OFF-02 | As a user, I want my data to sync automatically | Reconnect → background sync → conflicts resolved → indicator shows "Synced" |
| US-OFF-03 | As a user, I want to resolve conflicts when they happen | Conflict → modal shows local vs remote → choose or merge → sync continues |

---

## 4. Functional Behavior

### 4.1 State Management
- **Frontend**: Redux Toolkit (RTK) with RTK Query for server state; local-first slices for offline data
- **Entities**: Normalized in Redux (`entities.tasks`, `entities.habits`, `entities.plannerBlocks`)
- **Optimistic Updates**: `onQueryStarted` with `updateQueryData` for immediate UI feedback
- **Persistence**: Redux Persist + `expo-sqlite` adapter for offline survival

### 4.2 Data Flow
```
User Action → Redux Dispatch → Optimistic Update → Local SQLite Write → Outbox Entry
                                                                    ↓
                                                            Background Sync
                                                                    ↓
                                                            Server API (REST)
                                                                    ↓
                                                            Server Processes → Response
                                                                    ↓
                                                            Update Local SQLite ← Confirm
                                                                    ↓
                                                            Redux State Reconciled
```

### 4.3 Conflict Resolution
1. **Detection**: Server returns `409 Conflict` with `{localVersion, serverVersion, serverData}`
2. **Auto-merge**: If fields don't overlap → merge automatically
3. **User Resolution**: If overlapping changes → present diff UI; user chooses local/remote/merge
4. **LWW Fallback**: If user dismisses → last-write-wins by `updated_at`

### 4.4 Background Sync
- **Trigger**: App foreground + `NetInfo.isConnected` + outbox not empty
- **Batch Size**: 50 operations per request
- **Retry**: Exponential backoff (1s, 2s, 4s, 8s, max 60s)
- **Ordering**: By `created_at` (FIFO); dependencies resolved via entity graph

---

## 5. Error Handling

### 5.1 Client-Side Errors
| Error Type | Handling |
|---|---|
| Network unavailable | Queue in outbox; show offline banner; retry on reconnect |
| Validation failure (400) | Show inline field errors; prevent submission |
| Auth expired (401) | Silent refresh token retry; if fails → redirect to login |
| Forbidden (403) | Show "Access denied"; log out if token invalid |
| Not found (404) | Show "Item not found"; offer to refresh |
| Conflict (409) | Launch conflict resolution flow |
| Server error (5xx) | Toast "Server error, retrying..."; exponential backoff |
| Unknown error | Log to Sentry; show generic "Something went wrong" |

### 5.2 Server-Side Errors
| Scenario | Response |
|---|---|
| Validation error | 400 with `{field, message}` array |
| Unauthorized | 401 with `WWW-Authenticate: Bearer` |
| Rate limited | 429 with `Retry-After` header |
| Conflict | 409 with conflict details |
| Internal error | 500 with correlation ID; logged |

### 5.3 Offline Behavior
| Feature | Offline Behavior |
|---|---|
| Dashboard | Shows cached data; progress computed locally |
| Task CRUD | Full create/read/update/delete; queued for sync |
| Habit CRUD | Full create/read/update/delete; completions recorded locally |
| Planner | Full create/read/update/delete; conflict detection local |
| Insights | Computed from local data; may be stale vs server |
| Quick Add | Works fully; creates local entities + outbox entries |
| Auth | Biometric unlock works; login requires network; guest mode always works |

---

## 6. Security Requirements

### 6.1 Authentication & Authorization
- **Registration**: Email verification required (send code, verify via `/api/auth/verify-email`)
- **Login**: Rate limited (5 attempts/15min/IP); account lockout after 10 failures
- **Password Reset**: Secure token (30min expiry); rate limited (3/hour/email)
- **Session Management**: Access token (15min), Refresh token (30d, rotating, revocable)
- **Device Management**: List active sessions; revoke individually or all

### 6.2 Data Protection
- **Encryption at Rest**: SQLCipher for SQLite; AES-256-GCM for SecureStore
- **Encryption in Transit**: TLS 1.3 only; certificate pinning via `expo-network`
- **PII Handling**: Minimal collection (email, name, avatar); no location, contacts, health data
- **Data Retention**: User data deleted within 30 days of account deletion request
- **Audit Logging**: Security events (login, password change, data export) logged server-side

### 6.3 API Security
- **CORS**: Restricted to known origins (app scheme, web domain)
- **Rate Limiting**: Per-user (100/min), per-IP (200/min), per-endpoint (varies)
- **Input Validation**: Strict DTOs with `jakarta.validation`; sanitize all strings
- **SQL Injection**: Parameterized queries only (JPA/Hibernate); no raw SQL
- **XSS Prevention**: Content-Security-Policy headers; output encoding

### 6.4 Mobile Security
- **Biometric**: `LocalAuthentication` with `BiometricPrompt`; fallback to device credential
- **Root/Jailbreak Detection**: `expo-device` + custom checks; warn but don't block
- **Clipboard Protection**: Disable copy for sensitive fields (passwords, tokens)
- **Screen Capture**: `FLAG_SECURE` on sensitive screens (auth, settings)

---

## 7. Offline Behavior Specification

### 7.1 Local Database Schema (Expo SQLite)
Mirrors server schema subset (see Database Design doc). Key tables:
- `users` (local profile)
- `tasks`, `subtasks`, `task_categories`, `task_tags`
- `habits`, `habit_completions`
- `planner_blocks`, `daily_notes`, `daily_reflections`
- `categories`, `tags`
- `outbox` (sync queue)
- `sync_metadata` (last sync timestamp, server version)

### 7.2 Outbox Pattern
```sql
CREATE TABLE outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL, -- 'task' | 'habit' | 'planner_block' | etc.
  entity_id TEXT NOT NULL,   -- local UUID
  operation TEXT NOT NULL,   -- 'create' | 'update' | 'delete'
  payload JSON NOT NULL,     -- full entity for create/update; id for delete
  created_at INTEGER NOT NULL, -- unix ms
  retry_count INTEGER DEFAULT 0,
  last_error TEXT
);
```

### 7.3 Sync Protocol
1. **Client → Server**: `POST /api/sync/batch` with `{operations: OutboxEntry[], clientVersion: number}`
2. **Server**: Processes in transaction; returns `{results: [{localId, serverId, version, conflict?}], serverVersion}`
3. **Client**: On success → delete outbox entries; update local IDs; update `sync_metadata`
4. **Conflict**: Server returns conflict details → client presents resolution UI → retry with resolution

### 7.4 Conflict Scenarios
| Scenario | Resolution |
|---|---|
| Same task updated offline on two devices | LWW by `updated_at`; merge non-overlapping fields |
| Habit completed on device A, deleted on device B | Delete wins (habit gone); completion orphaned → cleaned up |
| Planner block moved on device A, task linked on device B | Merge: block keeps new time; task link added |
| Daily note edited on both devices | Show diff; user chooses or merges |

---

## 8. System Interfaces

### 8.1 External APIs
| Service | Purpose | Auth |
|---|---|---|
| Expo Push Notifications | Remote push (habit reminders, sync alerts) | Expo push token |
| Sentry | Error tracking | DSN |
| PostHog / Amplitude | Analytics (opt-in) | API key |

### 8.2 Internal APIs
- **REST API**: Spring Boot (see API Specification)
- **GraphQL**: Not used (REST sufficient for MVP)
- **WebSocket**: Not used (polling + push notifications sufficient)

### 8.3 Device APIs
| Capability | Library | Fallback |
|---|---|---|
| SQLite | `expo-sqlite` | N/A (required) |
| Secure Storage | `expo-secure-store` | `AsyncStorage` (unencrypted, warn) |
| Biometric | `expo-local-authentication` | Device passcode |
| Notifications | `expo-notifications` | Local only (no remote) |
| Network Info | `@react-native-community/netinfo` | Assume online |
| Haptics | `expo-haptics` | No-op |
| File System | `expo-file-system` | N/A |

---

## 9. Data Migration Strategy

### 9.1 Client-Side Migrations
- **Versioned Migrations**: Each app version includes migration scripts (run on app start)
- **Idempotent**: Safe to run multiple times
- **Rollback**: Not supported (forward-only); test thoroughly

### 9.2 Server-Side Migrations
- **Flyway**: Versioned SQL migrations in `backend/src/main/resources/db/migration`
- **Naming**: `V{version}__{description}.sql` (e.g., `V1.0.0__initial_schema.sql`)
- **Execution**: Automatic on Spring Boot startup

### 9.3 Cross-Version Compatibility
- API versioned in URL: `/api/v1/`
- Backward compatible changes only (add fields, not remove)
- Deprecation policy: 6 months notice before removing endpoints

---

## 10. Testing Requirements

### 10.1 Unit Tests
- **Target**: > 80% coverage for business logic (services, reducers, utilities)
- **Framework**: Vitest (frontend), JUnit 5 + Mockito (backend)
- **Key Areas**: Streak calculation, conflict resolution, schedule parsing, sync logic

### 10.2 Integration Tests
- **API**: TestContainers + PostgreSQL for full stack tests
- **Sync**: Simulate offline → online scenarios; verify data consistency
- **Auth**: Token refresh, rotation, revocation flows

### 10.3 E2E Tests
- **Mobile**: Detox (iOS/Android simulators)
- **Web**: Playwright (Chromium, Firefox, WebKit)
- **Critical Flows**: Onboarding → create task/habit → plan day → complete → insights

### 10.4 Performance Tests
- **Bundle Size**: CI check (`expo export:web` + `gzip-size`)
- **Startup**: `expo-startup-time` measurement
- **DB Queries**: `EXPLAIN ANALYZE` on critical paths
- **Sync**: Load test 10k operations batch

### 10.5 Accessibility Tests
- **Automated**: `jest-axe` / `axe-playwright` in CI
- **Manual**: Screen reader (TalkBack, VoiceOver), keyboard navigation, zoom 200%

---

## 11. Deployment & Operations

### 11.1 Environments
| Environment | Purpose | URL |
|---|---|---|
| Development | Local dev | `http://localhost:8081` (Expo), `http://localhost:8080` (API) |
| Staging | Pre-release testing | `https://staging-api.dayloom.app`, `https://staging.dayloom.app` |
| Production | Live users | `https://api.dayloom.app`, `https://dayloom.app` |

### 11.2 CI/CD Pipeline
1. **PR Checks**: TypeScript, ESLint, Prettier, Unit Tests, Build
2. **Staging Deploy**: Auto on merge to `main` (backend + frontend)
3. **Production Deploy**: Manual approval; blue-green for backend; Expo EAS for mobile
4. **Rollback**: One-click revert (database migrations backward-compatible)

### 11.3 Monitoring
- **Uptime**: Pingdom / UptimeRobot (API + Web)
- **Errors**: Sentry (client + server)
- **Performance**: Vercel Analytics (web), custom metrics (mobile)
- **Business**: PostHog (funnel, retention, feature usage)

---

## 12. Open Questions

| Question | Impact | Decision Needed By |
|---|---|---|
| Exact conflict resolution UI design | UX complexity | Phase 2 kickoff |
| Guest mode → account migration flow | Data integrity | MVP |
| Push notification consent timing | Retention | MVP |
| Analytics opt-in default | Privacy compliance | MVP |
| SQLite encryption key rotation | Security | Phase 2 |

---

*Document Version: 1.0*  
*Last Updated: 2024-12-23*  
*Next Review: Sprint Planning*