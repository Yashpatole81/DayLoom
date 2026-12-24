<div align="center">

# DayLoom.

### *Plan your day. Build your habits. Get things done.*

**A playful, character-driven personal productivity journal combining Tasks, Habits, Daily Planning, and Focus Mode — built offline-first across Android & Web.**

![Expo](https://img.shields.io/badge/Expo-SDK_52-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript)
![Hono](https://img.shields.io/badge/Hono-Node.js_API-E36002?style=flat-square&logo=hono)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle_ORM-003B57?style=flat-square&logo=sqlite)
![Zod](https://img.shields.io/badge/Validation-Zod-3E67B1?style=flat-square)
![Reanimated](https://img.shields.io/badge/Motion-Reanimated_3-FF6B6B?style=flat-square)

</div>

---

## Why DayLoom?

Most productivity apps feel like spreadsheets disguised as software. **DayLoom** feels like your own illustrated notebook — warm off-white paper, bold ink outlines, pastel cards, encouraging microcopy, and **4 original animated geometric buddies** that cheer you on without getting in the way.

Three core systems live together as **one unified daily companion**:
1. **Tasks** — priorities, categories, subtasks, and due dates.
2. **Habits** — daily/weekly routines, streaks, 7-day history, and guided habit timers.
3. **Daily Planner** — wall-clock `start_time` / `end_time` blocks linking tasks & habits onto one calm timeline.

Plus **Focus Mode (DND)** to pause DayLoom notifications and run a distraction-free countdown with Mochi.

---

## Meet the DayLoom Buddies

Every character is 100% original — custom hand-drawn SVG geometry animated on **Reanimated's UI thread** (`transform` & `opacity` only, honoring `useReducedMotion()`):

| Buddy | Shape & Palette | Personality / Role | Idle Animation |
| :---: | --- | --- | --- |
| **Loomi** | Seafoam teal arch-cloud (`#66D4C2`) with crown leaf & cream scarf | Day companion & onboarding host | Gentle bob, sway & natural eye blink |
| **Pip** | Tangerine coral acorn pebble (`#FF8A65`) holding a butter-gold flag | Task helper & action buddy | Perky hop & playful tilt |
| **Nori** | Butter-gold diamond kite (`#FFD659`) with ribbon tails & sparkles | Habit spark & momentum buddy | Cheerful glide & fluttering rock |
| **Mochi** | Soft lilac stacked twin-pebble (`#B6A4FF`) with round reading glasses | Calm focus & Focus Mode (DND) guide | Slow breathing scale & gentle nod |

Users pick their personal buddy during first-time onboarding and can switch anytime from **Profile**.

---

## Navigation & User Flow

DayLoom keeps mobile navigation deliberately calm — **3 primary destinations inside a floating pill bar + 1 separate floating `+` Quick Add button**:

```mermaid
flowchart LR
    OB["Onboarding (4 steps)\nName · Age · Buddy · Goals"] --> TODAY["TODAY\nDaily Overview"]

    subgraph NAV["3-Tab Floating Pill Dock"]
        TODAY["TODAY\nGreeting · Progress\nHabits · Tasks · Focus"]
        PLAN["PLAN\nTasks ⇄ Calendar\nTimeline · Filters"]
        PROG["PROGRESS\nHabits · Streaks\nConsistency · Insights"]
    end

    TODAY <--> PLAN
    PLAN <--> PROG
    TODAY --> FOCUS["Focus Mode (DND)\n15–90m + Steppers"]
    TODAY --> PROF["User Profile\nBuddy · Bio · Goals · Prefs"]
    TODAY --> HD["Habit Details\nGuided Timer & Tips"]
    PROG --> HD
    PLAN --> TD["Task Details\nSubtasks & Notes"]

    FAB["Floating + FAB"] --> QA["Quick Add Sheet\n(Drag-to-dismiss)"]
    QA --> CT["Create Task"]
    QA --> CH["Create Habit"]
    QA --> CE["Create Event\n(Date + Start/End Time)"]
```

### Core UX Sync Rules
- Completing a **task** immediately updates **Today** progress and the **Plan** task list.
- Completing a **habit** immediately updates **Today** cards, streak counters, and **Progress** weekly consistency bars.
- Scheduled **events**, due **tasks**, and **habits** surface together inside the **Plan → Calendar** timeline.
- Turning **Focus Mode ON** automatically sets `notificationsMuted = true`, pausing DayLoom alerts/reminders until the timer finishes or Focus Mode is turned OFF.
- **Zero mock data:** fresh installs start completely clean with friendly animated empty states.

---

## Screens Included

| Screen | Route | Highlights |
| --- | --- | --- |
| **Onboarding** | `/onboarding` | 4-step first-time gate asking **Name**, **Age** (`5–120`), **DayLoom Buddy**, and **Goals** (`1–8` presets or custom) before entering Today. |
| **Today** | `/(tabs)` | Greeting, live local date, **Focus Mode (DND)** quick bar, `Mon`/`Sun` week strip, progress bar, animated habit cards, tasks & schedule preview. |
| **Plan** | `/(tabs)/plan` | Segmented **Tasks \| Calendar** switch, search bar, `All / Pending / Completed` + category filters, and daily timeline combining events, due tasks & habits. |
| **Progress** | `/(tabs)/progress` | Cobalt summary card with `Mochi`, live weekly consistency bar chart, active habit cards with 7-day dot strips, and daily reflection note. |
| **Focus Mode (DND)** | `/focus` | Full-screen calm timer (`15/25/45/60/90m` + `-15/-5/+5/+15m` steppers), drift-free `startedAt` countdown, optional task lock, and auto-muted DayLoom alerts. |
| **Habit Details** | `/habit/[id]` | Animated buddy hero, encouraging speech bubble, tap-to-start/pause countdown timer, weekly dot strip, practical tips & `Finish` CTA. |
| **Task Details** | `/task/[id]` | Full task view, priority/category pills, interactive subtasks, notes, schedule shortcut & completion toggle. |
| **Quick Add** | `/quick-add` | Translucent floating action sheet with **Reanimated + Gesture Handler** drag-to-dismiss spring (velocity or distance threshold + upward rubber-band). |
| **Create Task** | `/create-task` | Zod-validated title, notes, priority, category & local due date. |
| **Create Habit** | `/create-habit` | Zod-validated name, icon picker with **live animated buddy preview**, frequency & weekday circles. |
| **Create Event** | `/create-event` | Date strip + editable `YYYY-MM-DD`, **Start / End Time** cards with `-1h/-15m/+15m/+1h` steppers & presets, live duration badge, task/habit linking, pastel color tint & notes. |
| **Profile** | `/profile` | Animated mascot hero, buddy switcher, live stats snapshot, editable name/age/goals/tagline, `Week starts on` (`MON`/`SUN`), Focus Mode & Daily Reminders toggles, and 2-tap data reset. |

> **Web Responsive Layout:** On screens `>= 1024px`, the floating mobile dock automatically adapts to a crisp **244px left sidebar** featuring `dayloom.` branding, Quick Add button, live workspace badges, buddy streak card, and profile switcher.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Mobile + Web** | Expo SDK 52 + React Native 0.76 |
| **Language** | TypeScript 5.7 (strict `tsc --noEmit`) |
| **Navigation** | Expo Router 4 (typed file-based routing) |
| **Styling** | NativeWind 4 + Tailwind CSS 3 + Custom Design Tokens |
| **Animations** | React Native Reanimated 3 + Gesture Handler 2 + `expo-haptics` |
| **Client State** | Zustand 5 (with memoized selectors & safe web profile persistence) |
| **Backend API** | Node.js 24 + Hono (REST API) |
| **Database** | SQLite (via Node.js built-in `node:sqlite`, zero native C++ build tools) |
| **ORM** | Drizzle ORM (`sqlite-proxy` adapter + `drizzle-kit`) |
| **Validation** | Zod (shared across UI forms & backend endpoints) |
| **Fonts** | Caveat · Patrick Hand · DM Sans · Roboto Mono |
| **Design Source** | OpenPencil (`open-pencil/dayloom-v2.fig`) |
| **Cloud Sync / Backup** | *Planned future feature* |

---

## Architecture & How It Works

DayLoom uses a **unified single-repo architecture** — Expo UI and the Hono REST API share TypeScript types, Drizzle schema, and Zod validation directly without duplicating code across separate repos.

```mermaid
flowchart TB
    subgraph Client["Expo App (Android + Web)"]
        UI["Screens (app/)"]
        Store["Zustand Store\n(src/store/)"]
        API_C["Typed API Client\n(src/lib/api-client.ts)"]
        Val["Shared Zod Schemas\n(src/lib/validation.ts)"]
    end

    subgraph Server["Node.js + Hono API (src/server/)"]
        MW["Middleware\nsecureHeaders · CORS allowlist\n256KB bodyLimit · Rate Limiter"]
        Routes["Routes\n/dashboard · /tasks · /habits\n/planner · /insights · /notes"]
        Svc["Services\nBusiness Logic & FK Checks"]
        Repo["Repositories\nDrizzle Queries & Sync Meta"]
    end

    DB[("SQLite (WAL + FK ON)\n9 Normalized Tables")]

    UI --> Store
    UI --> Val
    Store -.-> API_C
    API_C -.-> MW
    MW --> Routes
    Routes --> Val
    Routes --> Svc
    Svc --> Repo
    Repo --> DB
```

### Database Schema (9 Normalized Tables)

Defined in [`src/db/schema.ts`](src/db/schema.ts) and idempotently bootstrapped/migrated in [`src/db/bootstrap.ts`](src/db/bootstrap.ts) with `WAL` mode and `PRAGMA foreign_keys = ON`:

1. **`users`** — display name, email, `age`, `goals_json`, `has_onboarded`, `avatar_buddy`, `week_starts_on`, theme & timestamps.
2. **`categories`** — per-user categories (`work`, `study`, `personal`, `health`) with unique `(user_id, slug)` index.
3. **`tasks`** — title, notes, category, priority, `due_date`, optional `due_time`, completion state, soft delete & `version`.
4. **`subtasks`** — ordered child checklist items cascading from `tasks`.
5. **`habits`** — title, icon, frequency, `weekdays_json`, reminder time, `streak_days`, `best_streak_days`, archive/soft delete & `version`.
6. **`habit_completions`** — unique `(habit_id, completed_date)` log powering accurate streaks & 7-day history.
7. **`schedule_blocks`** — `date`, explicit wall-clock **`start_time` / `end_time` (`HH:mm`)**, derived `start_hour` / `duration_hours`, color tint, notes, optional `linked_task_id` / `linked_habit_id`, indexed by `(user_id, date, start_time, is_deleted)`.
8. **`daily_notes`** — unique `(user_id, note_date)` reflection & mood log.
9. **`sync_metadata`** — outbox foundation for future multi-device cloud sync (`entity_type`, `entity_id`, `operation`, `version`, `sync_status`).

---

## REST API Reference

Base URL (local dev): `http://localhost:3001`  
All responses use a consistent envelope: `{ success: boolean, data: T | null, error: string | null, meta?: ... }`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health & stack status |
| `GET` | `/api/v1/dashboard?date=YYYY-MM-DD` | Aggregated Today summary (progress, tasks, habits, events, note) |
| `GET` | `/api/v1/tasks` | Filter tasks (`filter`, `category`, `q`, `date`, `limit`, `offset`) |
| `GET` | `/api/v1/tasks/:id` | Single task with subtasks |
| `POST` | `/api/v1/tasks` | Create task + optional subtasks |
| `PATCH` | `/api/v1/tasks/:id` | Update task fields or toggle completion |
| `DELETE` | `/api/v1/tasks/:id` | Soft-delete task (`is_deleted = true`) |
| `POST` / `PATCH` / `DELETE` | `/api/v1/tasks/:id/subtasks...` | Subtask CRUD |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/habits...` | Habit CRUD with 7-day history |
| `POST` | `/api/v1/habits/:id/toggle` | Toggle habit completion for a date & recalculate streak |
| `GET` | `/api/v1/planner?date=YYYY-MM-DD` | Scheduled blocks (sorted by `start_time`) + unscheduled tasks |
| `POST` / `PATCH` / `DELETE` | `/api/v1/planner/blocks...` | Event CRUD with `startTime`/`endTime` validation & FK checks |
| `GET` | `/api/v1/insights?period=week\|month\|all` | Live productivity score, category breakdown & 7-day trend |
| `GET` / `PUT` | `/api/v1/notes/:date` | Retrieve or upsert daily reflection note & mood |

### Security Hardening Built In
- **Strict CORS allowlist** (`ALLOWED_ORIGINS` env var; no wildcard `*`).
- **Security headers** via `hono/secure-headers` (`X-Content-Type-Options: nosniff`, etc.).
- **Request size cap** (`256 KB` via `hono/body-limit` → `413 Payload Too Large`).
- **Bounded per-IP rate limiter** (`120 req / 60s` → `429 Too Many Requests` with `Retry-After`).
- **Parameterized SQL everywhere** via Drizzle ORM (no string interpolation).
- **Strict Zod validation** including real calendar-date verification (blocks `2026-02-31`), `HH:mm` wall-clock time ranges (`endTime > startTime`, max `12h`), and `400` responses for malformed JSON.
- **No error leakage** — unexpected errors return generic `500 Internal server error`.
- **Startup env validation** — `PORT` must be an integer between `1` and `65535`.

---

## Project Structure

```text
DayLoom/
├── app/                          # Expo Router file-based screens
│   ├── _layout.tsx               # Fonts, GestureHandlerRootView & root stack
│   ├── onboarding.tsx            # 4-step first-time flow (Name, Age, Buddy, Goals)
│   ├── focus.tsx                 # Full-screen Focus Mode (DND) timer
│   ├── profile.tsx               # User profile, buddy picker & preferences
│   ├── quick-add.tsx             # Spring drag-to-dismiss Quick Add sheet
│   ├── create-task.tsx           # Create task form
│   ├── create-habit.tsx          # Create habit form w/ live buddy preview
│   ├── create-event.tsx          # Create event w/ date + start/end time picker
│   ├── task/[id].tsx             # Task details & subtasks
│   ├── habit/[id].tsx            # Habit details & guided buddy timer
│   └── (tabs)/
│       ├── _layout.tsx           # First-time onboarding gate + adaptive shell
│       ├── index.tsx             # TODAY dashboard
│       ├── plan.tsx              # PLAN (Tasks ⇄ Calendar timeline)
│       └── progress.tsx          # PROGRESS (Habits, streaks & insights)
├── src/
│   ├── components/
│   │   ├── doodles/
│   │   │   ├── AnimatedCharacters.tsx  # Loomi, Pip, Nori & Mochi (Reanimated)
│   │   │   └── SketchIcons.tsx         # Hand-drawn SVG icon set
│   │   ├── navigation/
│   │   │   └── AdaptiveShell.tsx       # 3-tab floating pill + FAB & Web sidebar
│   │   └── ui/
│   │       └── SketchUI.tsx            # Reusable tactile cards, buttons & bars
│   ├── db/                       # Drizzle schema, node:sqlite client, bootstrap, seed
│   ├── lib/                      # Shared Zod schemas, local date/time helpers, API client
│   ├── server/                   # Hono app factory, middleware, routes, services, repos, tests
│   ├── store/useDayloomStore.ts  # Zustand client store (clean initial state)
│   ├── theme/tokens.ts           # Colors, typography, shadows & MOTION tokens
│   └── types/index.ts            # Shared TypeScript interfaces
├── open-pencil/                  # Editable OpenPencil v2 design file & previews
├── docs/                         # PRD, SRS, architecture, DB & roadmap docs
└── diagrams/                     # Mermaid system diagrams
```

---

## Getting Started

### Prerequisites
- **Node.js 24+** *(uses built-in `node:sqlite` — no native compilation needed on Windows, macOS, or Linux)*
- **npm**
- **Expo Go** (for testing on Android) or any modern browser (for Expo Web)

### Install Dependencies
```bash
npm install --legacy-peer-deps
```

### Run the App
```bash
# Web (http://localhost:8081)
npm run web

# Android (Expo Go / Emulator)
npm run android

# Start Expo dev server (choose platform interactively)
npm start
```

### Run the Local REST API Server
```bash
# Starts Node.js + Hono API at http://localhost:3001
npm run api
```

### Verify TypeScript & Integration Tests
```bash
npm run typecheck
npm run test:api
```

### Inspect SQLite Schema (Optional)
```bash
npm run db:studio
```

---

## Environment Variables

All environment variables are optional in local dev:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | Hono API listening port (`1–65535`) |
| `DATABASE_PATH` | `data/dayloom.db` | Local SQLite database file path (`:memory:` for tests) |
| `ALLOWED_ORIGINS` | `http://localhost:8081,...` | Comma-separated CORS origin allowlist |
| `EXPO_PUBLIC_API_URL` | `http://localhost:3001` | Base URL used by `src/lib/api-client.ts` |

---

## Design Tokens & Motion Philosophy

- **Palette:** Paper `#F7F6F0` · Ink `#171714` · Cobalt `#1D3FA6` · Lime `#D9F473` · Pink `#F7A4E0` · Lavender `#9AB0F9` · Loomi Teal `#66D4C2` · Pip Coral `#FF8A65` · Nori Gold `#FFD659` · Mochi Lilac `#B6A4FF`
- **Motion Rules:**
  - Tab switches use **no slide animation** (`animation: 'none'`).
  - Press feedback stays snappy (`120ms`, `scale: 0.96`, `Easing.bezier(0.23, 1, 0.32, 1)`).
  - Never `scale(0)` entrances, never `Easing.in` on UI.
  - All animations run `transform`/`opacity` on Reanimated's UI thread and respect `useReducedMotion()`.
  - Discrete commits trigger paired haptic feedback (`expo-haptics`).

---

## Current Status & Roadmap

- [x] Playful hand-drawn v2 UI + 4 original animated DayLoom characters (`Loomi`, `Pip`, `Nori`, `Mochi`)
- [x] Optimized 3-tab floating navigation (`Today · Plan · Progress`) + separate floating `+` Quick Add
- [x] 4-step first-time onboarding (`Name`, `Age`, `Buddy`, `Goals`)
- [x] Create Event with date strip + wall-clock `Start` & `End` time picker
- [x] Focus Mode (DND) with drift-free timer & DayLoom notification pause/mute
- [x] User Profile with buddy switcher, editable goals & preferences
- [x] Layered Node.js + Hono + Drizzle + SQLite backend with Zod validation & `8/8` passing integration tests
- [x] Security hardening (CORS allowlist, security headers, body limit, rate limiter, strict calendar date validation)
- [ ] Wire client store to persistent `dayloomApi` / `expo-sqlite` offline hydration
- [ ] Data export/backup & future cloud sync engine (`sync_metadata` ready)
- [ ] Authentication & multi-user support for cloud hosting
- [ ] Android OS-level DND integration (`ACCESS_NOTIFICATION_POLICY` via dev client)

---

<div align="center">

Made with ink, curiosity, and tiny daily habits. **DayLoom.**

</div>
