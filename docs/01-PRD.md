# Dayloom - Product Requirements Document (PRD)

## 1. Product Vision

**Dayloom** is a personal productivity application that weaves together three essential productivity systems — task management, habit tracking, and daily planning — into a single, cohesive experience. Unlike traditional productivity apps that treat these as isolated silos, Dayloom enables them to communicate intelligently: completing a scheduled habit automatically updates your daily dashboard, checking off a planner block marks the associated task complete, and your insights reflect the true rhythm of your day.

**Mission Statement:** "Plan your day. Build your habits. Get things done."

**Core Philosophy:** Productivity shouldn't feel like corporate software. Dayloom embraces a playful, hand-drawn aesthetic inspired by paper planners, sketchbooks, and doodle-filled notebooks — making daily planning feel creative and personal rather than mechanical.

---

## 2. Problem Statement

### Current Pain Points

1. **Fragmented Tooling**: Users juggle separate apps for tasks (Todoist, Things), habits (Habitica, Streaks), and planning (Google Calendar, Notion). Context switching breaks flow.

2. **No Cross-System Intelligence**: Completing a "workout" habit doesn't update the "exercise" task or the 7 AM planner block. Users manually sync data across systems.

3. **Rigid, Corporate Aesthetics**: Most productivity apps use sterile, dashboard-heavy interfaces that feel like enterprise software — uninspiring for personal use.

4. **Poor Offline Support**: Cloud-first architectures fail when connectivity is spotty (commutes, flights, remote areas), causing data loss or sync conflicts.

5. **Over-Engineered for Simple Needs**: Power-user features (projects, labels, filters, integrations) bury the core workflow: "What do I need to do today?"

### The Opportunity

A unified, offline-first application with a delightful hand-crafted personality that treats tasks, habits, and schedule as interconnected expressions of the same intent: *how I want to spend my day*.

---

## 3. Target Audience

### Primary: Creative Professionals & Knowledge Workers (25-45)
- Designers, developers, writers, freelancers, consultants
- Value aesthetics and craft in their tools
- Need flexibility — not rigid methodologies (GTD, Agile, etc.)
- Often work across devices (phone, tablet, laptop)

### Secondary: Students & Lifelong Learners (18-30)
- Building study habits and assignment tracking
- Budget-conscious (free/affordable tier important)
- Mobile-first usage patterns

### Tertiary: Productivity Enthusiasts
- Already use multiple systems, seeking consolidation
- Willing to pay for thoughtful design and seamless sync

---

## 4. User Personas

### Persona 1: Maya — The Creative Freelancer (32)
**Context**: Graphic designer juggling client projects, skill-building habits, and personal life.
**Goals**:
- See everything for today in one glance (client deadlines, workout, learning Spanish)
- Drag a task into a time block without opening a modal
- Feel delighted, not managed, by her tools
**Pain Points**: Switching between Notion (planning), Todoist (tasks), and a habit app; losing track of "small" habits on busy days.

### Persona 2: Alex — The Software Engineer (28)
**Context**: Full-stack developer building side projects, maintaining fitness, learning new frameworks.
**Goals**:
- Offline-first: plan on the subway, sync when back online
- Keyboard-first web experience, touch-first mobile
- Weekly insights without manual logging
**Pain Points**: Apps that require constant connectivity; rigid recurring task rules; no way to link a "coding practice" habit to a calendar block.

### Persona 3: Priya — The Graduate Student (25)
**Context**: PhD candidate balancing research, teaching, coursework, and mental health habits.
**Goals**:
- Time-block deep work sessions around fixed commitments
- Track streak consistency for meditation, reading, exercise
- End-of-day reflection to process progress
**Pain Points**: Overwhelming feature sets; no visual weekly habit grid; reflection feels like extra work, not insight.

---

## 5. Functional Requirements

### 5.1 Today Dashboard (Central Workspace)
| ID | Requirement | Priority |
|---|---|---|
| FR-DASH-01 | Display personalized greeting with current date | MVP |
| FR-DASH-02 | Show daily progress ring (tasks + habits combined) | MVP |
| FR-DASH-03 | List top 3 priorities for the day (user-pinned or AI-suggested) | MVP |
| FR-DASH-04 | Display today's tasks (pending/completed/overdue) with inline completion | MVP |
| FR-DASH-05 | Display today's habits with completion toggles and streak indicators | MVP |
| FR-DASH-06 | Show upcoming schedule blocks (next 3 events) | MVP |
| FR-DASH-07 | Quick Add button accessible from dashboard | MVP |
| FR-DASH-08 | Daily summary section (completion %, reflection prompt) | MVP |
| FR-DASH-09 | Pull-to-refresh triggers background sync | MVP |
| FR-DASH-10 | Empty states with playful illustrations and guidance | MVP |

### 5.2 Task Management
| ID | Requirement | Priority |
|---|---|---|
| FR-TASK-01 | Create tasks with title, description, priority (Low/Medium/High/Urgent) | MVP |
| FR-TASK-02 | Set due dates with optional time and reminders | MVP |
| FR-TASK-03 | Assign categories and tags (user-defined) | MVP |
| FR-TASK-04 | Create subtasks (checklist items) | MVP |
| FR-TASK-05 | Mark tasks complete/incomplete with haptic feedback | MVP |
| FR-TASK-06 | Filter views: Today, Upcoming, Completed, Overdue, All | MVP |
| FR-TASK-07 | Swipe actions: complete, reschedule, delete, edit | MVP |
| FR-TASK-08 | Drag-and-drop reordering within lists | MVP |
| FR-TASK-09 | Link task to planner time block (bidirectional sync) | MVP |
| FR-TASK-10 | Recurring tasks (daily, weekdays, weekly, monthly, custom) | Phase 2 |
| FR-TASK-11 | Task templates for common patterns | Phase 2 |
| FR-TASK-12 | Natural language date parsing ("tomorrow 3pm") | Phase 2 |

### 5.3 Habit Tracker
| ID | Requirement | Priority |
|---|---|---|
| FR-HABIT-01 | Create habits with name, icon, color, description | MVP |
| FR-HABIT-02 | Set frequency: daily, specific weekdays, weekly (X times/week) | MVP |
| FR-HABIT-03 | Mark habit complete for today (tap) or past days (calendar) | MVP |
| FR-HABIT-04 | Display current streak and longest streak | MVP |
| FR-HABIT-05 | Weekly habit grid (7-day view with completion dots) | MVP |
| FR-HABIT-06 | Monthly calendar heatmap | MVP |
| FR-HABIT-07 | Habit statistics: completion rate, average streak, best week | MVP |
| FR-HABIT-08 | Link habit to planner time block (bidirectional sync) | MVP |
| FR-HABIT-09 | Habit reminders at configurable times | MVP |
| FR-HABIT-10 | Pause/resume habit without losing streak history | Phase 2 |
| FR-HABIT-11 | Habit groups/categories (Health, Learning, Creative, etc.) | Phase 2 |
| FR-HABIT-12 | "Never miss twice" motivational nudges | Phase 2 |

### 5.4 Daily Planner
| ID | Requirement | Priority |
|---|---|---|
| FR-PLAN-01 | Daily timeline view (6 AM - 12 AM, configurable) | MVP |
| FR-PLAN-02 | Time-block scheduling with drag-to-create | MVP |
| FR-PLAN-03 | Morning / Afternoon / Evening section headers | MVP |
| FR-PLAN-04 | Connect tasks to schedule blocks (task → block) | MVP |
| FR-PLAN-05 | Connect habits to schedule blocks (habit → block) | MVP |
| FR-PLAN-06 | Reschedule activities via drag-and-drop | MVP |
| FR-PLAN-07 | Detect and visually highlight scheduling conflicts | MVP |
| FR-PLAN-08 | Daily notes section (free-form text) | MVP |
| FR-PLAN-09 | End-of-day reflection prompt (3 questions) | MVP |
| FR-PLAN-10 | Copy today's schedule to tomorrow | Phase 2 |
| FR-PLAN-11 | Week view (7-day horizontal scroll) | Phase 2 |
| FR-PLAN-12 | Focus mode timer integrated with current block | Phase 2 |

### 5.5 Insights
| ID | Requirement | Priority |
|---|---|---|
| FR-INSIGHT-01 | Daily completion percentage (tasks + habits) | MVP |
| FR-INSIGHT-02 | Weekly productivity bar chart | MVP |
| FR-INSIGHT-03 | Task completion statistics (by priority, category, day) | MVP |
| FR-INSIGHT-04 | Habit consistency heatmap (weekly/monthly) | MVP |
| FR-INSIGHT-05 | Streak history timeline | MVP |
| FR-INSIGHT-06 | Planned vs. completed activities comparison | MVP |
| FR-INSIGHT-07 | Weekly and monthly visualizations | MVP |
| FR-INSIGHT-08 | Export data (CSV/JSON) | Phase 2 |
| FR-INSIGHT-09 | Custom date range filtering | Phase 2 |

### 5.6 Quick Add System
| ID | Requirement | Priority |
|---|---|---|
| FR-QUICK-01 | Global floating action button (FAB) accessible from all tabs | MVP |
| FR-QUICK-02 | Modal with three tabs: Task, Habit, Event | MVP |
| FR-QUICK-03 | Minimal fields per type (title + one smart default each) | MVP |
| FR-QUICK-04 | Natural language parsing for dates/times | MVP |
| FR-QUICK-05 | Auto-suggest categories/tags based on history | Phase 2 |
| FR-QUICK-06 | Keyboard shortcut (Cmd/Ctrl + K) on web | MVP |

### 5.7 Cross-System Intelligence (The Differentiator)
| ID | Requirement | Priority |
|---|---|---|
| FR-SYNC-01 | Completing a linked habit block → marks habit complete + updates dashboard | MVP |
| FR-SYNC-02 | Completing a linked task block → marks task complete + updates dashboard | MVP |
| FR-SYNC-03 | Checking off habit in tracker → updates linked planner block state | MVP |
| FR-SYNC-04 | Checking off task in list → updates linked planner block state | MVP |
| FR-SYNC-05 | Daily progress ring reflects combined task + habit completion | MVP |
| FR-SYNC-06 | Insights aggregate across all three systems | MVP |

### 5.8 Authentication & Settings
| ID | Requirement | Priority |
|---|---|---|
| FR-AUTH-01 | Email/password registration and login | MVP |
| FR-AUTH-02 | JWT-based authentication with refresh tokens | MVP |
| FR-AUTH-03 | Biometric authentication (FaceID/TouchID/Android Biometric) | MVP |
| FR-AUTH-04 | Guest mode (local-only, no account required) | MVP |
| FR-AUTH-05 | User profile: name, avatar, timezone, work hours | MVP |
| FR-AUTH-06 | Notification preferences (push, in-app, email) | Phase 2 |
| FR-AUTH-07 | Data export / account deletion (GDPR compliance) | Phase 2 |

### 5.9 Offline & Synchronization
| ID | Requirement | Priority |
|---|---|---|
| FR-OFF-01 | Full read/write access offline (Expo SQLite) | MVP |
| FR-OFF-02 | Background sync when connectivity restored | MVP |
| FR-OFF-03 | Conflict resolution: last-write-wins with user merge option | MVP |
| FR-OFF-04 | Sync status indicator (synced/syncing/offline/conflict) | MVP |
| FR-OFF-05 | Optimistic UI updates (no waiting for server) | MVP |

---

## 6. Non-Functional Requirements

### 6.1 Performance
| ID | Requirement | Target |
|---|---|---|
| NFR-PERF-01 | App cold start (mobile) | < 2.5 seconds |
| NFR-PERF-02 | Screen transition latency | < 100ms |
| NFR-PERF-03 | Local DB query (1000 tasks) | < 50ms |
| NFR-PERF-04 | Sync batch (100 changes) | < 3 seconds |
| NFR-PERF-05 | Bundle size (Android) | < 50 MB |
| NFR-PERF-06 | Bundle size (Web) | < 2 MB gzipped |

### 6.2 Reliability
| ID | Requirement | Target |
|---|---|---|
| NFR-REL-01 | Crash-free sessions | > 99.5% |
| NFR-REL-02 | Data loss incidents | 0 (with conflict resolution) |
| NFR-REL-03 | Offline data retention | Unlimited (local storage) |
| NFR-REL-04 | Sync success rate | > 99% |

### 6.3 Security
| ID | Requirement | Standard |
|---|---|---|
| NFR-SEC-01 | Data in transit | TLS 1.3 |
| NFR-SEC-02 | Data at rest (device) | SQLCipher / Expo SecureStore |
| NFR-SEC-03 | Password hashing | Argon2id |
| NFR-SEC-04 | JWT signing | RS256 |
| NFR-SEC-05 | API rate limiting | 100 req/min per user |

### 6.4 Accessibility
| ID | Requirement | Standard |
|---|---|---|
| NFR-A11Y-01 | Screen reader support | WCAG 2.1 AA |
| NFR-A11Y-02 | Touch target size | ≥ 48×48 dp |
| NFR-A11Y-03 | Color contrast | ≥ 4.5:1 |
| NFR-A11Y-04 | Dynamic type support | System font scaling |
| NFR-A11Y-05 | Reduced motion | Respects OS setting |

### 6.5 Platform Support
| Platform | Minimum Version | Notes |
|---|---|---|
| Android | API 24 (Android 7.0) | 95%+ active devices |
| iOS | iOS 15+ | Future phase |
| Web | Chrome 90+, Firefox 88+, Safari 15+, Edge 90+ | PWA support |

---

## 7. MVP Scope

### In Scope (Launch)
- ✅ Today Dashboard (unified view)
- ✅ Task Management (CRUD, priorities, due dates, categories, subtasks, filters)
- ✅ Habit Tracker (CRUD, daily/weekday/weekly frequency, streaks, grids, stats)
- ✅ Daily Planner (timeline, time-blocking, task/habit linking, conflicts, notes, reflection)
- ✅ Insights (daily %, weekly productivity, task/habit stats, planned vs. actual)
- ✅ Quick Add (global FAB, 3 types, minimal fields)
- ✅ Authentication (email/password, JWT, biometric, guest mode)
- ✅ Offline-first (SQLite, background sync, conflict resolution)
- ✅ Hand-drawn design system (components, tokens, illustrations)

### Out of Scope (Post-MVP)
- ❌ Recurring tasks with complex rules (RRULE)
- ❌ Habit pause/resume without streak loss
- ❌ Week view in planner
- ❌ Focus mode timer
- ❌ Data export (CSV/JSON)
- ❌ Custom date ranges in insights
- ❌ iOS native app (architecture ready, implementation later)
- ❌ Team/sharing features
- ❌ Third-party integrations (Google Calendar, Notion, etc.)
- ❌ AI-powered suggestions (priority, scheduling, reflection)
- ❌ Widgets (Android/iOS home screen)
- ❌ Apple Watch / Wear OS companion

---

## 8. Future Roadmap

### Phase 2 (Months 3-4): Intelligence & Polish
- Recurring tasks with natural language + RRULE
- Habit pause/resume, habit groups
- Planner week view, copy schedule, focus timer
- Data export, custom insight ranges
- Push notifications (local + remote)
- Keyboard shortcuts & command palette (web)

### Phase 3 (Months 5-6): Platform Expansion
- iOS native app (shared codebase)
- Home screen widgets (Android/iOS)
- Apple Watch / Wear OS companion
- PWA installability + offline Service Worker

### Phase 4 (Months 7-9): Intelligence & Community
- AI-powered daily planning suggestions
- Smart habit recommendations based on patterns
- Anonymous productivity benchmarks
- Template marketplace (habit stacks, planning templates)
- Team workspaces (shared projects/habits)

### Phase 5 (Year 2+): Ecosystem
- Third-party integrations (Calendars, Notion, Obsidian, Todoist)
- Public API for developers
- Plugin/extension system
- Enterprise/team tier with admin controls

---

## 9. Success Metrics

### Activation (Week 1)
- **Day 1 Retention**: > 45%
- **Day 7 Retention**: > 25%
- **Onboarding Completion**: > 70%
- **Quick Add Usage (Day 1)**: > 3 items created

### Engagement (Month 1)
- **Daily Active Users / Monthly Active Users (DAU/MAU)**: > 40%
- **Avg Sessions/Day**: > 2.5
- **Tasks Created/User/Week**: > 15
- **Habits Tracked/User**: > 5
- **Planner Blocks Created/User/Week**: > 10

### Retention (Month 3)
- **Month 3 Retention**: > 35%
- **Streak Maintenance (7+ days)**: > 30% of habit users
- **Cross-System Link Rate**: > 50% (tasks/habits linked to planner)

### Monetization (Month 6+)
- **Free → Pro Conversion**: > 5%
- **Net Revenue Retention**: > 100%
- **LTV/CAC**: > 3:1

---

## 10. Acceptance Criteria

### MVP Launch Criteria
- [ ] All MVP functional requirements implemented and tested
- [ ] Offline-first architecture verified: create/edit/delete works fully offline, syncs on reconnect
- [ ] Conflict resolution tested: concurrent edits on same entity resolve correctly
- [ ] Design system complete: 100% of screens use design tokens (no hardcoded values)
- [ ] Accessibility audit: WCAG 2.1 AA passed (automated + manual)
- [ ] Performance budgets met on low-end device (Android API 24, 2GB RAM)
- [ ] Security review: OWASP Mobile Top 10 addressed, penetration test passed
- [ ] Crash-free rate > 99.5% in internal beta (100+ users, 2 weeks)
- [ ] App Store / Play Store compliance review passed
- [ ] Documentation complete: PRD, SRS, Architecture, DB, API, UI/UX specs

### Definition of Done (Per Feature)
- [ ] Code implemented with TypeScript strict mode
- [ ] Unit tests (> 80% coverage for business logic)
- [ ] Integration tests for API endpoints
- [ ] E2E tests for critical user flows (Playwright/Detox)
- [ ] Design review: matches spec, hand-drawn consistency verified
- [ ] Accessibility review: screen reader, contrast, touch targets
- [ ] Performance profile: no regressions
- [ ] Offline test: feature works without network
- [ ] Sync test: feature syncs correctly after offline period
- [ ] Documentation updated (API, DB, UI specs if changed)

---

## 11. Unresolved Product Decisions

| Decision | Options | Recommendation | Status |
|---|---|---|---|
| **Free tier limits** | Unlimited local / Cloud sync limited / Pro features gated | Unlimited local + 1 device sync free; Pro = unlimited devices + AI | 🔄 Open |
| **Pro pricing** | $4/mo, $40/yr / $5/mo, $50/yr / Freemium only | $4/mo, $40/yr (competitive with Todoist, Things) | 🔄 Open |
| **Default work hours** | 9-5 / 8-6 / User-set on onboarding | User-set on onboarding (9-5 default) | ✅ Decided |
| **Week start day** | Sunday / Monday / Locale-based | Locale-based (Intl API) | ✅ Decided |
| **Time format** | 12h / 24h / Locale-based | Locale-based | ✅ Decided |
| **Conflict resolution UI** | Auto-merge / User chooses / Show diff | Auto-merge for non-conflicting; show diff for true conflicts | 🔄 Open |
| **Data export format** | CSV / JSON / Both | Both (JSON for full fidelity, CSV for spreadsheet) | ✅ Decided |
| **Guest mode data migration** | Prompt on signup / Auto-merge / Separate export | Prompt on signup with preview | 🔄 Open |
| **Reflection questions** | Fixed 3 / Customizable / AI-generated | Fixed 3 for MVP, customizable in Phase 2 | ✅ Decided |

---

## 12. Assumptions & Risks

### Key Assumptions
1. Expo + React Native + Expo Router can deliver parity between Android and Web
2. NativeWind provides sufficient styling flexibility for hand-drawn components
3. Expo SQLite + custom sync engine can handle conflict resolution reliably
4. Node.js + Hono REST API with Zod validation and Drizzle ORM + SQLite is fast, lightweight, and easy to deploy alongside the unified Expo app
5. Hand-drawn aesthetic appeals to target audience (validated via user testing)

### Key Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Sync engine complexity | Medium | Medium | Cloud sync is a future feature; local SQLite + Drizzle ORM is the MVP source of truth with sync-ready metadata columns |
| Hand-drawn components performance | Medium | Medium | Profile on low-end devices; use Skia for complex illustrations |
| Expo Web limitations | Medium | Medium | Maintain platform-specific fallbacks; test web weekly |
| iOS launch delay | High | Medium | Architecture ready; hire iOS specialist for Phase 3 |
| User adoption of 3-in-1 concept | Medium | High | Strong onboarding; clear value prop in marketing; template presets |

---

*Document Version: 1.0*  
*Last Updated: 2026-12-24*  
*Next Review: Post-MVP Launch*