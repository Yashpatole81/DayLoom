# DayLoom Development Roadmap

## Overview

This document defines an 8-phase development roadmap for DayLoom, organized from foundational infrastructure to production-ready application. Each phase has clear milestones, dependencies, and estimated timelines based on a team of 2-3 developers.

---

## Phase 0: Foundation & Setup (Weeks 1-2)

### Objective
Establish development environment, CI/CD pipelines, and core project structure.

### Milestones
- [x] Unified single-repo structure (no separate `backend/` or `frontend/` folders)
- [x] Expo + React Native + TypeScript + Expo Router + NativeWind + Reanimated scaffold
- [x] Node.js + Hono REST API scaffold (`src/server/`) with Zod validation
- [x] Shared SQLite schema with Drizzle ORM (`src/db/schema.ts`)
- [x] OpenPencil design system & mockups (`open-pencil/dayloom.fig`)
- [ ] Cloud sync engine (Future feature)
- [ ] CI/CD pipelines: lint, type-check, unit tests, build on every PR

### Deliverables
- Working `npm run start` / `npm run web` (Expo) and `npm run api` (Hono dev server)
- Complete UI design implemented in TypeScript + NativeWind + Reanimated

---

## Phase 1: Core Infrastructure & Auth (Weeks 3-4)

### Objective
Implement authentication, user management, and foundational backend services.

### Milestones
- [ ] **Backend**: User registration, login, JWT token issuance/refresh
- [ ] **Backend**: Password hashing (BCrypt), email verification flow
- [ ] **Backend**: Role-based access (user, premium), subscription status
- [ ] **Frontend**: Auth screens (Login, Register, Forgot Password, Email Verify)
- [ ] **Frontend**: Secure token storage (Expo SecureStore), automatic refresh
- [ ] **Frontend**: Auth context/provider, protected routes, redirect logic
- [ ] **Shared**: API client with interceptors, error handling, retry logic
- [ ] **Database**: Users, sessions, verification_tokens tables + migrations
- [ ] **Tests**: Auth unit tests (backend), integration tests (API), component tests (frontend)

### Dependencies
Phase 0 complete.

### Deliverables
- Working end-to-end authentication flow
- Postman/Insomnia collection for auth endpoints
- Auth test coverage > 80%

---

## Phase 2: Task Management Core (Weeks 5-7)

### Objective
Build the complete task management system — the heart of DayLoom.

### Milestones
- [ ] **Database**: Tasks, tags, task_tags, contexts tables + indexes
- [ ] **Backend**: CRUD API for tasks (create, read, update, delete, list with filters)
- [ ] **Backend**: Task queries: by date, by context, by tag, overdue, search
- [ ] **Backend**: Subtasks support, recurring rules (RRULE), completion logic
- [ ] **Frontend**: Task list screen with grouping (Today, Upcoming, Someday, Overdue)
- [ ] **Frontend**: Task detail screen with inline editing
- [ ] **Frontend**: Quick Add modal (natural language parsing — initially client-side)
- [ ] **Frontend**: Swipe actions (complete, delete, reschedule, context)
- [ ] **Frontend**: Task creation flow with date picker, context picker, tag chips
- [ ] **Local Storage**: Expo SQLite schema mirror, CRUD operations
- [ ] **Sync**: Basic push/pull for tasks (last-write-wins initially)

### Dependencies
Phase 1 complete (auth required for user-scoped data).

### Deliverables
- Full task CRUD working offline and online
- Quick Add parsing basic patterns ("tomorrow 3pm #work @office")
- Task list with smooth animations (Reanimated)
- Unit tests for task logic, integration tests for API

---

## Phase 3: Habit Tracking & Streaks (Weeks 8-10)

### Objective
Implement habit engine with streaks, flexible scheduling, and completions.

### Milestones
- [ ] **Database**: Habits, habit_completions (partitioned by month), habit_logs
- [ ] **Backend**: Habit CRUD, frequency rules (daily, weekly, custom days, interval)
- [ ] **Backend**: Streak calculation service (current, longest, projected)
- [ ] **Backend**: Completion API (toggle, batch, history with pagination)
- [ ] **Backend**: Habit statistics: completion rate, best streak, current streak
- [ ] **Frontend**: Habits screen with calendar heatmap (month view)
- [ ] **Frontend**: Habit detail with streak visualization (fire emoji, numbers)
- [ ] **Frontend**: Quick complete from list (tap), long-press for notes
- [ ] **Frontend**: Habit creation wizard (frequency builder UI)
- [ ] **Local Storage**: Habit completions cached for offline calendar rendering
- [ ] **Sync**: Conflict resolution for habit completions (server wins on timestamp)

### Dependencies
Phase 2 complete (tasks and habits share tag/context system).

### Deliverables
- Habit engine calculating streaks correctly across timezone changes
- Calendar heatmap rendering 12 months smoothly (Skia)
- Offline habit completion with background sync
- Streak tests covering edge cases (leap years, DST, timezone travel)

---

## Phase 4: Daily Planner & Time Blocking (Weeks 11-13)

### Objective
Build the visual daily planner with drag-and-drop time blocking.

### Milestones
- [ ] **Database**: Time blocks, planner_settings, focus_sessions tables
- [ ] **Backend**: Planner API (blocks for date, bulk upsert, templates)
- [ ] **Backend**: Focus session timer (Pomodoro: work/break cycles, auto-complete)
- [ ] **Frontend**: Daily Planner screen — timeline view (6am-12am, 30-min slots)
- [ ] **Frontend**: Drag-and-drop: task → time block, block → block, resize handles
- [ ] **Frontend**: Visual conflict detection (overlapping blocks highlighted)
- [ ] **Frontend**: Focus mode overlay (timer, task name, pause/skip/complete)
- [ ] **Frontend**: Planner settings: work hours, default block duration, snap grid
- [ ] **Frontend**: "Plan My Day" assistant (suggests blocks from tasks + habits)
- [ ] **Local Storage**: Planner blocks cached per date for instant load
- [ ] **Sync**: Planner blocks synced with conflict merge (union of changes)

### Dependencies
Phase 2 (tasks) and Phase 3 (habits) — planner pulls from both.

### Deliverables
- Buttery-smooth 60fps drag-and-drop (Reanimated 3 + Gesture Handler)
- Focus mode with haptic feedback, background timer persistence
- Plan My Day algorithm (greedy fit respecting priorities)
- Planner works fully offline

---

## Phase 5: Insights & Analytics (Weeks 14-15)

### Objective
Deliver meaningful productivity insights with beautiful visualizations.

### Milestones
- [ ] **Backend**: Aggregation APIs (weekly/monthly stats, trends, comparisons)
- [ ] **Backend**: Productivity score algorithm (weighted: completion, streaks, focus time)
- [ ] **Backend**: Export API (CSV, JSON) for user data portability
- [ ] **Frontend**: Insights dashboard — 4 tabs: Overview, Habits, Tasks, Focus
- [ ] **Frontend**: Charts using React Native Skia:
  - Completion rate trend (line chart, 12 weeks)
  - Streak heatmap (calendar year view)
  - Category breakdown (donut chart, animated)
  - Focus time distribution (bar chart, by day of week)
- [ ] **Frontend**: Insight cards with natural language summaries ("You completed 87% of tasks this week")
- [ ] **Frontend**: Export screen with format picker, date range, share sheet
- [ ] **Local Storage**: Cached aggregations for instant dashboard load
- [ ] **Tests**: Visual regression tests for charts, snapshot tests for insight text

### Dependencies
Phases 2, 3, 4 complete — needs data to visualize.

### Deliverables
- Insights dashboard loading < 500ms (cached)
- Charts accessible (screen reader descriptions, high contrast mode)
- Export generates valid CSV/JSON
- Productivity score documented and tunable

---

## Phase 6: Settings, Polish & Platform Features (Weeks 16-18)

### Objective
Complete settings, platform integrations, and premium features.

### Milestones
- [ ] **Frontend**: Settings screen (Account, Appearance, Notifications, Sync, Data, About)
- [ ] **Frontend**: Theme system: Light/Dark/System, custom accent color picker
- [ ] **Frontend**: Notification settings: local notifications (habit reminders, task due, focus end)
- [ ] **Frontend**: iOS: Widgets (Lock Screen: next task, streak; Home Screen: habit ring)
- [ ] **Frontend**: Android: App shortcuts, Tile (Quick Settings), Widget (Glance)
- [ ] **Frontend**: iOS: Live Activities for focus timer, Dynamic Island support
- [ ] **Frontend**: Shortcuts/Intents: "Add Task", "Complete Habit", "Start Focus"
- [ ] **Backend**: Premium features: unlimited habits, advanced insights, templates, export
- [ ] **Backend**: Subscription verification (RevenueCat or Stripe webhook)
- [ ] **Frontend**: Paywall screen, restore purchases, manage subscription
- [ ] **Backend**: Data export (GDPR), account deletion, anonymization
- [ ] **Accessibility**: Full WCAG 2.2 AA audit, VoiceOver/TalkBack testing
- [ ] **Performance**: Bundle size audit, startup time < 2s, 60fps all screens

### Dependencies
Phase 5 complete (insights inform settings priorities).

### Deliverables
- Feature parity iOS/Android (platform-specific adaptations documented)
- Premium gating working end-to-end
- Accessibility audit report with zero critical issues
- App Store / Play Store ready build

---

## Phase 7: Sync Hardening & Conflict Resolution (Weeks 19-20)

### Objective
Production-grade synchronization with robust conflict handling.

### Milestones
- [ ] **Backend**: Sync protocol v2 — vector clocks or CRDT for tasks/habits
- [ ] **Backend**: Conflict resolution strategies per entity type:
  - Tasks: merge non-conflicting fields, timestamp win for status
  - Habits: completions are additive (union), metadata timestamp win
  - Planner: union of blocks, manual resolve for overlaps
- [ ] **Frontend**: Sync status indicator (synced, syncing, conflict, offline)
- [ ] **Frontend**: Conflict resolution UI (side-by-side diff, accept mine/theirs/merge)
- [ ] **Frontend**: Background sync (expo-background-fetch, push notifications trigger)
- [ ] **Backend**: Sync audit log, manual re-sync trigger, device management
- [ ] **Testing**: Chaos testing (network partition, clock skew, concurrent edits)
- [ ] **Monitoring**: Sync latency metrics, conflict rate, failure alerts

### Dependencies
Phase 6 complete (all entities exist to sync).

### Deliverables
- Zero data loss guarantee documented and tested
- Conflict rate < 0.1% in normal usage
- Background sync reliable (tested over 48h offline)
- Sync dashboard for support team

---

## Phase 8: Launch Preparation & Release (Weeks 21-24)

### Objective
Production hardening, beta testing, and public launch.

### Milestones
- [ ] **Beta Program**: TestFlight / Play Console Internal Testing (50-100 users)
- [ ] **Feedback Loop**: In-app feedback, crash reporting (Sentry), analytics (PostHog)
- [ ] **Performance**: Load testing (10k concurrent users), DB query optimization
- [ ] **Security**: Penetration test, dependency audit, OWASP Mobile Top 10 review
- [ ] **Store Assets**: Screenshots (all 12 screens, 6.5"/5.5" iPhone, 7"/10" Android)
- [ ] **Store Assets**: App preview video (30s), feature graphics, privacy policy URL
- [ ] **Documentation**: User guide, FAQ, keyboard shortcuts, privacy policy, terms
- [ ] **Launch**: Phased rollout (10% → 50% → 100% over 2 weeks)
- [ ] **Post-Launch**: 30-day sprint for critical bugs, first feature iteration planning

### Dependencies
Phase 7 complete (sync must be rock-solid before public users).

### Deliverables
- Approved on App Store and Play Store
- Crash-free rate > 99.5%
- 4.5+ star rating target
- Post-launch retrospective document

---

## Dependency Graph

```
Phase 0: Foundation
    │
    ▼
Phase 1: Auth ──────────────────┐
    │                           │
    ▼                           │
Phase 2: Tasks ─────────────────┼──▶ Phase 4: Planner
    │                           │        (needs Tasks + Habits)
    ▼                           │
Phase 3: Habits ────────────────┘
    │
    ▼
Phase 5: Insights (needs Tasks + Habits + Planner data)
    │
    ▼
Phase 6: Settings & Platform (parallel with Phase 7 prep)
    │
    ├──▶ Phase 7: Sync Hardening
    │
    ▼
Phase 8: Launch
```

---

## Resource Allocation (2-3 Developer Team)

| Phase | Backend Focus | Frontend Focus | Shared/DevOps |
|-------|--------------|----------------|---------------|
| 0     | 1 dev        | 1 dev          | 1 dev         |
| 1     | 1.5 dev      | 1.5 dev        | -             |
| 2     | 1 dev        | 2 dev          | -             |
| 3     | 1 dev        | 2 dev          | -             |
| 4     | 0.5 dev      | 2.5 dev        | -             |
| 5     | 1 dev        | 2 dev          | -             |
| 6     | 1 dev        | 2 dev          | -             |
| 7     | 1.5 dev      | 1.5 dev        | -             |
| 8     | 1 dev        | 1 dev          | 1 dev         |

---

## Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Sync complexity underestimated | High | High | Phase 7 dedicated; start sync design in Phase 0; spike in Phase 1 |
| Reanimated/Gesture Handler learning curve | Medium | Medium | Prototype planner DnD in Phase 0 spike; allocate learning time |
| Platform feature parity (iOS widgets vs Android) | Medium | Medium | Build abstract platform layer; platform-specific code in separate packages |
| Natural language parsing accuracy | Medium | Low | Start simple (regex), upgrade to ML later; server-side parsing in Phase 2+ |
| App Store review delays | Low | High | Submit early (Phase 8 week 1); prepare for common rejection reasons |
| Performance on low-end Android | Medium | High | Test on low-end device from Phase 2; profile every phase; Skia for charts |

---

## Success Criteria by Phase

| Phase | Key Metric | Target |
|-------|------------|--------|
| 0 | CI green rate | 100% on main |
| 1 | Auth flow success rate | > 99% |
| 2 | Task CRUD latency (p95) | < 200ms |
| 3 | Streak calculation accuracy | 100% vs manual |
| 4 | Planner 60fps sustained | 100% of interactions |
| 5 | Insights load time (cached) | < 500ms |
| 6 | Accessibility score | WCAG 2.2 AA (0 critical) |
| 7 | Sync conflict rate | < 0.1% |
| 8 | Crash-free sessions | > 99.5% |

---

## Timeline Summary

```
Weeks 1-2   ████ Phase 0: Foundation
Weeks 3-4   ████ Phase 1: Auth
Weeks 5-7   ██████ Phase 2: Tasks
Weeks 8-10  ██████ Phase 3: Habits
Weeks 11-13 ██████ Phase 4: Planner
Weeks 14-15 ████ Phase 5: Insights
Weeks 16-18 ██████ Phase 6: Settings/Platform
Weeks 19-20 ████ Phase 7: Sync Hardening
Weeks 21-24 ██████ Phase 8: Launch
─────────────────────────────────────
Total: ~24 weeks (~6 months)
```

---

## Next Steps After Approval

1. **Sprint Planning**: Break Phase 0 into 2-week sprints with story points
2. **Architecture Decision Records (ADRs)**: Document key decisions (sync strategy, state management, navigation)
3. **Design Handoff**: Export Figma/Sketch files from mockups for pixel-perfect implementation
4. **Spike Week**: Allocate 1 week before Phase 1 for:
   - Sync protocol prototype (CRDT vs vector clocks)
   - Reanimated 3 + Gesture Handler drag-drop prototype
   - Skia charting prototype
   - Expo SQLite performance benchmark
5. **Team Onboarding**: Walk through all 7 specification documents

---

*This roadmap is a living document. Review and adjust at the start of each phase based on learnings and velocity.*