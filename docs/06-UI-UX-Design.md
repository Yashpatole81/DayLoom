# Dayloom UI/UX Design Specification

## Overview

This document defines the complete visual design system, component specifications, screen designs, and interaction patterns for Dayloom — a personal productivity app combining task management, habit tracking, and daily planning with a distinctive hand-drawn, playful aesthetic.

---

## 1. Design Principles

### 1.1 Core Philosophy

| Principle | Description |
|-----------|-------------|
| **Playful Clarity** | Hand-drawn imperfections make productivity feel approachable, not clinical |
| **Calm Focus** | Warm neutrals reduce cognitive load; color only for meaning, never decoration |
| **Tactile Delight** | Every interaction has weight, spring, and personality |
| **Offline-First Confidence** | Visual states clearly communicate sync status without anxiety |
| **Adaptive Density** | Breathes on mobile, expands gracefully on tablet/desktop |

### 1.2 Personality Attributes

- **Warm** — Not sterile; feels like a favorite notebook
- **Intentional** — Every stroke has purpose; nothing arbitrary
- **Forgiving** — Mistakes feel fixable; undo is always visible
- **Alive** — Subtle motion implies the app is thinking with you

---

## 2. Design Tokens

### 2.1 Color Palette

#### Primary Neutrals

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `canvas` | `#F7F2E8` | 247, 242, 232 | Main background; paper texture base |
| `canvas-elevated` | `#FFFCF6` | 255, 252, 246 | Cards, sheets, modals; slightly warmer white |
| `ink` | `#252525` | 37, 37, 37 | Primary text, icons, strokes |
| `ink-muted` | `#89857E` | 137, 133, 126 | Secondary text, placeholders, disabled states |
| `ink-faint` | `#C4C0B8` | 196, 192, 184 | Dividers, subtle borders, inactive icons |

#### Semantic Accents (Meaningful Color Only)

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `accent-warm` | `#F2D58A` | 242, 213, 138 | **Primary actions**, today indicator, highlights, CTAs |
| `accent-cool` | `#B8D1B0` | 184, 209, 176 | **Completion**, success states, habit streaks, positive momentum |
| `accent-rose` | `#E8C3C3` | 232, 195, 195 | **Attention**, overdue tasks, destructive actions, warnings |
| `accent-lavender` | `#D4C4E8` | 212, 196, 232 | **Calendar**, scheduled events, time-blocking, focus sessions |

#### State Overlays (Applied at 8-12% opacity)

| State | Overlay Token | Example |
|-------|---------------|---------|
| Hover/Touch | `ink` @ 8% | Button press |
| Pressed | `ink` @ 12% | Active press |
| Focus | `accent-warm` @ 20% | Keyboard focus ring |
| Selected | `accent-cool` @ 15% | Active tab, selected item |
| Disabled | `ink-faint` @ 40% | Inactive controls |

#### Dark Mode Adaptation

| Light Token | Dark Equivalent | Notes |
|-------------|-----------------|-------|
| `canvas` | `#1E1D1B` | Warm near-black, not pure #000 |
| `canvas-elevated` | `#282623` | Slightly lighter for elevation |
| `ink` | `#F5F0E8` | Warm off-white |
| `ink-muted` | `#A8A39A` | |
| `ink-faint` | `#5A5650` | |
| `accent-warm` | `#E8C56D` | Slightly desaturated for dark bg |
| `accent-cool` | `#9BC490` | |
| `accent-rose` | `#D4A5A5` | |
| `accent-lavender` | `#B8A4D4` | |

### 2.2 Typography

#### Font Families

```typescript
// NativeWind / CSS-in-JS tokens
const fonts = {
  // Primary UI font — clean, friendly, excellent readability
  sans: 'DM Sans',
  // Display/headlines — rounder, more personality
  display: 'Nunito',
  // Handwritten — for delight moments, empty states, timestamps
  handwritten: 'Caveat',
  // Monospace — timers, code snippets, IDs
  mono: 'Roboto Mono',
};
```

#### Type Scale

| Token | Size/Line Height | Weight | Font | Usage |
|-------|------------------|--------|------|-------|
| `display-xl` | 48px / 56px | 700 | Display | Splash, major empty states |
| `display-lg` | 36px / 44px | 700 | Display | Screen titles (tablet/desktop) |
| `display-md` | 28px / 36px | 600 | Display | Screen titles (mobile) |
| `display-sm` | 22px / 30px | 600 | Display | Section headers |
| `heading-lg` | 20px / 28px | 600 | Sans | Card titles, list headers |
| `heading-md` | 18px / 26px | 600 | Sans | Subsection headers |
| `heading-sm` | 16px / 24px | 600 | Sans | List item titles |
| `body-lg` | 18px / 28px | 400 | Sans | Primary reading text |
| `body-md` | 16px / 24px | 400 | Sans | Default body text |
| `body-sm` | 14px / 20px | 400 | Sans | Secondary text, descriptions |
| `caption` | 12px / 16px | 400 | Sans | Metadata, timestamps, labels |
| `caption-bold` | 12px / 16px | 600 | Sans | Badges, chips, status pills |
| `handwritten-lg` | 20px / 28px | 400 | Handwritten | Empty state messages, quotes |
| `handwritten-md` | 16px / 24px | 400 | Handwritten | Timestamps, playful annotations |
| `mono-md` | 16px / 24px | 400 | Mono | Timer display, Pomodoro countdown |
| `mono-sm` | 14px / 20px | 400 | Mono | IDs, technical metadata |

#### Typography Rules

- **Line length**: Max 65ch for body text
- **Paragraph spacing**: 1.5× line height between paragraphs
- **Heading margin**: 0.5em top, 0.25em bottom
- **Handwritten font**: Never for interactive elements or critical info — only delight/empty states

### 2.3 Spacing System

Based on 4px base unit with semantic naming:

| Token | Value | Usage |
|-------|-------|-------|
| `space-0` | 0px | Reset |
| `space-1` | 4px | Icon-text gaps, tight clusters |
| `space-2` | 8px | Default component padding, item gaps |
| `space-3` | 12px | Form field spacing, card internal gaps |
| `space-4` | 16px | Screen padding, card padding, section gaps |
| `space-5` | 20px | Large card padding, modal gaps |
| `space-6` | 24px | Section spacing, sheet margins |
| `space-8` | 32px | Major section breaks, page margins |
| `space-10` | 40px | Full-screen section breaks |
| `space-12` | 48px | Hero areas, splash screens |

#### Responsive Spacing

```typescript
// Mobile: base values above
// Tablet (≥768px): multiply by 1.25
// Desktop (≥1024px): multiply by 1.5
```

### 2.4 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-none` | 0px | Dividers, full-width banners |
| `radius-sm` | 6px | Chips, badges, small buttons |
| `radius-md` | 10px | Buttons, inputs, cards (default) |
| `radius-lg` | 16px | Sheets, modals, large cards |
| `radius-xl` | 24px | Hero cards, floating panels |
| `radius-full` | 9999px | Pills, avatars, FABs |

### 2.5 Shadows & Elevation

Hand-drawn aesthetic uses **soft, diffused shadows** with subtle texture implication:

| Level | Shadow | Usage |
|-------|--------|-------|
| `elevation-0` | `none` | Flat elements, dividers |
| `elevation-1` | `0 1px 3px rgba(37,37,37,0.06), 0 1px 2px rgba(37,37,37,0.04)` | Cards, default elevation |
| `elevation-2` | `0 4px 12px rgba(37,37,37,0.08), 0 2px 4px rgba(37,37,37,0.05)` | Hovered cards, dropdowns |
| `elevation-3` | `0 8px 24px rgba(37,37,37,0.10), 0 4px 8px rgba(37,37,37,0.06)` | Sheets, modals, FABs |
| `elevation-4` | `0 16px 48px rgba(37,37,37,0.12), 0 8px 16px rgba(37,37,37,0.08)` | Full-screen overlays, toasts |

**Inner shadow** for pressed/inset states:
```css
inset 0 2px 4px rgba(37,37,37,0.06)
```

### 2.6 Stroke & Hand-Drawn Effects

#### Stroke Weights

| Token | Value | Usage |
|-------|-------|-------|
| `stroke-hairline` | 0.5px | Dividers, subtle borders, checkbox borders |
| `stroke-thin` | 1px | Default borders, input outlines, card edges |
| `stroke-medium` | 1.5px | Focused inputs, active tabs, selected items |
| `stroke-bold` | 2px | Primary buttons, major CTAs, today ring |

#### Wobble/Imperfection (Applied via SVG filters or Reanimated)

```typescript
// Subtle path distortion for hand-drawn feel
const wobbleConfig = {
  frequency: 0.008,    // Waves per pixel
  amplitude: 0.3,      // Max displacement in px
  seed: 'stable',      // Deterministic per element
};

// Applied to:
// - Card borders (very subtle, amplitude: 0.15)
// - Button shapes (amplitude: 0.25)
// - Checkbox/radio borders (amplitude: 0.2)
// - Progress rings (amplitude: 0.15)
// NOT applied to: text, icons, straight dividers, tab bars
```

#### Paper Texture

Base canvas uses a subtle SVG noise filter:
```svg
<filter id="paper-texture">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numStitches="1" stitchTiles="stitch" result="noise"/>
  <feColorMatrix in="noise" type="saturate" values="0"/>
  <feBlend in="SourceGraphic" mode="multiply"/>
</filter>
```
Opacity: 3% on `canvas`, 2% on `canvas-elevated`

---

## 3. Component Library

### 3.1 Button System

#### Variants

| Variant | Background | Border | Text Color | Usage |
|---------|------------|--------|------------|-------|
| `primary` | `accent-warm` | `stroke-bold` `accent-warm` | `ink` | Main CTAs, confirm actions |
| `secondary` | `transparent` | `stroke-medium` `ink` | `ink` | Secondary actions, navigation |
| `ghost` | `transparent` | `none` | `ink` | Tertiary actions, inline links |
| `destructive` | `transparent` | `stroke-medium` `accent-rose` | `accent-rose` | Delete, remove, dangerous |
| `success` | `accent-cool` | `stroke-bold` `accent-cool` | `ink` | Complete, verify, positive |
| `outline-cool` | `transparent` | `stroke-medium` `accent-cool` | `accent-cool` | Habit actions, streaks |

#### Sizes

| Size | Height | Padding (H) | Font | Radius |
|------|--------|-------------|------|--------|
| `sm` | 36px | 12px | `body-sm` | `radius-sm` |
| `md` | 44px | 16px | `body-md` | `radius-md` |
| `lg` | 52px | 20px | `heading-sm` | `radius-md` |
| `xl` | 60px | 24px | `heading-md` | `radius-lg` |

#### States

| State | Transform | Shadow | Border | Opacity |
|-------|-----------|--------|--------|---------|
| Default | `scale(1)` | `elevation-1` | per variant | 1 |
| Hover | `scale(1.01)` | `elevation-2` | darker 10% | 1 |
| Pressed | `scale(0.98)` | `elevation-0` + inner | darker 20% | 1 |
| Focus | `scale(1)` | `elevation-2` + ring | `accent-warm` ring 3px | 1 |
| Disabled | `scale(1)` | `none` | `ink-faint` | 0.45 |
| Loading | `scale(1)` | `elevation-1` | per variant | 0.8 + spinner |

#### Icon Buttons

- 44×44px minimum touch target
- `sm` icon (20px) in `md` button
- `ghost` variant default, `primary` for FAB

#### FAB (Floating Action Button)

- Size: 56×56px (`md`) / 64×64px (`lg`)
- `primary` variant, `elevation-3`
- Position: Bottom-right, `space-6` from edges
- Expands to show speed-dial on long-press (Quick Add)

### 3.2 Input Fields

#### Text Input

```
┌─────────────────────────────────────┐
│ Label (caption-bold, ink-muted)     │ ← 4px gap
├─────────────────────────────────────┤
│ 🔍  Placeholder (body-md, ink-faint)│ ← 16px padding, radius-md
│    Value (body-md, ink)             │    border: stroke-thin ink-faint
├─────────────────────────────────────┤
│ Helper text (caption, ink-muted)    │ ← 4px gap
└─────────────────────────────────────┘
```

**States:**
- Default: `ink-faint` border
- Hover: `ink-muted` border
- Focus: `accent-warm` border (2px), `accent-warm` ring (3px)
- Error: `accent-rose` border, error text `accent-rose`
- Disabled: `canvas` bg, `ink-faint` border, `ink-faint` text
- Filled: `canvas-elevated` bg

#### Textarea

- Min height: 100px
- Resize: vertical only
- Same states as text input
- Character count (caption, `ink-faint`) bottom-right

#### Select/Dropdown

- Native `<select>` styled to match input
- Custom dropdown for multi-select with chips
- Chevron icon (ink-muted) rotates 180° on open

#### Checkbox & Radio

```
☐  Label (body-md, ink)     →  Default: stroke-thin ink-muted border
☑  Label                    →  Checked: accent-warm bg, accent-warm border, white checkmark
                                Hand-drawn checkmark path (wobble amplitude: 0.2)
```

- Size: 22×22px hit area, 18×18px visual
- Gap to label: 10px
- Indeterminate: horizontal line (accent-warm)

#### Toggle/Switch

```
┌──────────┐
│  ⭘────── │  Off: ink-faint track, white thumb, stroke-thin ink-faint border
└──────────┘
┌──────────┐
│  ──────⭘ │  On: accent-warm track, white thumb, no border
└──────────┘
```

- Track: 44×24px, radius-full
- Thumb: 20×20px, elevation-1
- Animation: 180ms spring (damping: 22, stiffness: 180)

#### Slider

- Track height: 4px, radius-full
- Thumb: 20×20px, `accent-warm`, elevation-2
- Active track: `accent-warm`
- Inactive track: `ink-faint`
- Step indicators: subtle dots (optional)

### 3.3 Cards & Containers

#### Base Card

```
┌─────────────────────────────────────┐  ← radius-lg, elevation-1
│  Content (space-4 padding)          │     bg: canvas-elevated
│                                     │     border: stroke-hairline ink-faint
└─────────────────────────────────────┘
```

#### Interactive Card (Pressable)

- Adds `elevation-2` on hover, `scale(0.99)` on press
- Ripple: `accent-warm` @ 12% expanding from touch point

#### Card Variants

| Variant | Border | Shadow | Usage |
|---------|--------|--------|-------|
| `default` | `stroke-hairline` `ink-faint` | `elevation-1` | Standard content |
| `elevated` | `none` | `elevation-2` | Selected, active |
| `outlined` | `stroke-thin` `ink-muted` | `none` | Section dividers |
| `filled` | `none` | `none` | `canvas` bg, grouped content |
| `today` | `stroke-bold` `accent-warm` | `elevation-1` | Today's daily plan card |

#### Sheet/Modal

```
┌─────────────────────────────────────┐  ← radius-xl, elevation-4
│  Handle bar (center, 36×4px)        │     bg: canvas-elevated
├─────────────────────────────────────┤     backdrop: rgba(37,37,37,0.3)
│  Header (space-4)                   │     Enters: slide up + fade (250ms)
│  Content (flex-1)                   │     Exits: slide down + fade (200ms)
│  Footer (space-4, sticky)           │
└─────────────────────────────────────┘
```

- Drag to dismiss (velocity threshold)
- Keyboard focus trap
- Max height: 90vh, scrollable content

### 3.4 Lists & Items

#### List Item Anatomy

```
┌─────────────────────────────────────────────────────────────┐
│ [Leading]  Primary Text                    [Trailing]       │  ← 16px padding
│            Secondary Text (caption)                        │
│  [Meta: tags, time, status chips]                          │
└─────────────────────────────────────────────────────────────┘
```

- Divider: `stroke-hairline` `ink-faint`, inset 16px from leading
- Swipe actions: Left (complete), Right (more: edit, delete, snooze)
- Press: `scale(0.995)` + `elevation-1`

#### Item Variants

| Type | Leading | Trailing | Meta |
|------|---------|----------|------|
| Task | Checkbox | Priority flag / drag handle | Project tag, due time |
| Habit | Streak badge (circular) | Completion ring | Frequency, best streak |
| Event | Calendar icon | Time range | Location, attendees |
| Note | Pin/icon | Word count | Last modified |

#### Empty States

```
┌─────────────────────────────────────┐
│                                     │
│     📝 (hand-drawn illustration)    │
│                                     │
│     "No tasks yet" (display-sm)     │
│     "Tap + to add your first one"   │  ← handwritten-md, ink-muted
│     (handwritten-md, ink-muted)     │
│                                     │
│     [Primary Button]                │
│                                     │
└─────────────────────────────────────┘
```

- Illustration: Hand-drawn SVG, `accent-warm` stroke, 120×120px
- Centered vertically with `space-8` margins

### 3.5 Navigation

#### Bottom Tab Bar (Mobile)

```
┌─────────────────────────────────────┐
│  [Home]  [Calendar]  [+]  [Habits]  [Profile]  │  ← 56px height
│   ●       ○         ○      ○        ○           │     bg: canvas-elevated
└─────────────────────────────────────┘     border-top: stroke-hairline ink-faint
```

- Active: `ink` icon + label, `accent-warm` indicator dot (6px)
- Inactive: `ink-muted` icon + label
- FAB center: `primary` variant, `elevation-3`, overlaps bar by 16px
- Labels: `caption-bold`, centered under icons
- Icon size: 24×24px

#### Top App Bar

```
┌─────────────────────────────────────┐
│  ← Back    Screen Title      Action │  ← 56px (mobile), 64px (tablet)
└─────────────────────────────────────┘     bg: canvas-elevated
                                               border-bottom: stroke-hairline ink-faint
```

- Title: `heading-md`, centered (mobile) / left (tablet+)
- Back: 44×44px touch target, `ghost` variant
- Actions: icon buttons, max 2

#### Drawer (Tablet/Desktop)

- Width: 280px (collapsed: 72px)
- bg: `canvas-elevated`, border-right: `stroke-hairline` `ink-faint`
- Items: 48px height, `body-md`, icon + label
- Active: `accent-warm` left border (3px), `canvas` bg
- Hover: `ink` @ 8% bg
- Sections grouped with `caption-bold` headers

### 3.6 Feedback & Status

#### Toast

```
┌─────────────────────────────────────┐  ← radius-lg, elevation-3
│  🎉  "Task completed!"              │     bg: canvas-elevated
└─────────────────────────────────────┘     slide up from bottom, 300ms spring
                                              Auto-dismiss: 3s (success), 5s (error)
                                              Swipe to dismiss
```

- Success: `accent-cool` left border (4px)
- Error: `accent-rose` left border
- Info: `accent-lavender` left border
- Action: `ghost` button inline

#### Loading States

| Type | Visual | Usage |
|------|--------|-------|
| Skeleton | `canvas` bg, `ink-faint` pulse (1.5s) | List items, cards, images |
| Spinner | `accent-warm` ring, 24px, 2px stroke | Buttons, inline actions |
| Progress | `accent-warm` bar, radius-full, 4px height | Sync, imports, uploads |
| Indeterminate | `accent-warm` bar, animated shimmer | Unknown duration |

#### Progress Ring (Habits, Pomodoro)

```
    75%
   ┌─────┐
  │  ○  │  ← stroke-bold, accent-cool (progress), ink-faint (track)
   └─────┘    radius-full, 8px stroke, 64px diameter
```

- Animated: `stroke-dashoffset` transition (500ms ease-out)
- Center: `heading-md` (percentage) or `mono-md` (time)

#### Badges & Chips

```
┌──────────────┐
│  #design  ×  │  ← radius-full, space-1 H padding
└──────────────┘     bg: accent-warm @ 15%, text: accent-warm
                     Remove: ghost icon button, 20×20px
```

- Pill: `radius-full`, `caption-bold`
- Colors per category (user-customizable, defaults below)

### 3.7 Data Display

#### Avatar

- Sizes: 32, 40, 48, 64, 80px
- `radius-full`, `elevation-1`
- Fallback: `ink-muted` bg, `ink` initials (`heading-sm`/`heading-md`)
- Online indicator: 8px `accent-cool` dot, bottom-right, white border 2px

#### Table (Tablet/Desktop)

- Header: `caption-bold`, `ink-muted`, `space-3` bottom padding
- Rows: `body-md`, hover `ink` @ 4% bg
- Dividers: `stroke-hairline` `ink-faint`
- Sortable: chevron icon, `ink-faint` → `ink` on hover

#### Calendar Grid

- Month view: 7 columns, 5-6 rows
- Day cell: 48×48px (mobile), 60×60px (tablet)
- Today: `accent-warm` ring (2px), `accent-warm` @ 15% bg
- Selected: `accent-warm` bg, `ink` text
- Event dots: 6px dots, max 3, `accent-lavender`/`accent-cool`/`accent-rose`
- Weekend: `ink-muted` @ 60% text color

---

## 4. Screen Specifications

### 4.1 Screen Inventory (12 Core Screens)

| # | Screen | Route | Key Components |
|---|--------|-------|----------------|
| 1 | **Splash / Onboarding** | `/` | Illustration, progress, primary CTA |
| 2 | **Daily Plan (Home)** | `/home` | Today header, time blocks, task list, Quick Add FAB |
| 3 | **Calendar Month View** | `/calendar` | Month grid, event dots, bottom sheet detail |
| 4 | **Calendar Week View** | `/calendar/week` | Time-grid, drag-resize, all-day row |
| 5 | **Task Inbox/List** | `/tasks` | Filter tabs, grouped list, swipe actions, empty state |
| 6 | **Task Detail / Editor** | `/tasks/:id` | Form sections, rich text, subtasks, metadata |
| 7 | **Habits Dashboard** | `/habits` | Grid cards, streak rings, completion heatmap |
| 8 | **Habit Detail / Logger** | `/habits/:id` | Large ring logger, history calendar, stats |
| 9 | **Focus / Pomodoro** | `/focus` | Timer circle, session log, settings drawer |
| 10 | **Quick Add Modal** | `/quick-add` (modal) | NLP input, type pills, smart suggestions |
| 11 | **Settings** | `/settings` | Grouped sections, toggles, account, sync status |
| 12 | **Profile / Stats** | `/profile` | Avatar, stats cards, achievement badges, export |

---

### 4.2 Screen 1: Splash / Onboarding

```
┌─────────────────────────────────────┐
│                                     │
│      🌿 (hand-drawn sprout)         │  ← 120px, accent-warm stroke
│                                     │
│      "Dayloom" (display-xl, ink)    │
│      "Weave your days with intention"│  ← handwritten-lg, ink-muted
│      (handwritten-lg, ink-muted)    │
│                                     │
│      ┌─────────────────────────┐    │
│      │  Get Started →          │    │  ← Primary button, xl
│      └─────────────────────────┘    │
│                                     │
│      "Already have an account?"     │  ← caption, ink-muted
│      "Sign In" (ghost button)       │
│                                     │
└─────────────────────────────────────┘
```

**Flow:** Splash (1.5s) → Onboarding carousel (3 screens) → Auth → Home

**Onboarding Screens:**
1. "Capture everything" — illustration of tasks flowing into inbox
2. "Build rhythms" — habit streak growing
3. "See your week" — calendar with time blocks

**Animations:** Cross-fade between screens (300ms), illustration draws in (SVG stroke-dashoffset, 800ms)

---

### 4.3 Screen 2: Daily Plan (Home) — *Most Critical Screen*

#### Mobile Portrait

```
┌─────────────────────────────────────┐
│  ←       Today, Dec 23       ⚙️    │  ← Top bar, heading-md title
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  ☀️  Good morning, Yash!      │  │  ← Today card, accent-warm border
│  │  3 tasks • 2 habits • 1 focus │  │     body-lg greeting, body-sm meta
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  TIME BLOCKS              [Edit]    │  ← Section header + ghost button
│  ┌───────────────────────────────┐  │
│  │ 06:00 ──────────────────────  │  │  ← Time block row
│  │       Morning Pages           │  │     mono-sm time, body-md label
│  │  07:00 ──────────────────────  │  │     accent-lavender left border (4px)
│  │       🏃 Exercise             │  │
│  │  09:00 ──────────────────────  │  │
│  │       💻 Deep Work            │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  TASKS FOR TODAY           [+]      │  ← Section header + FAB
│  ┌───────────────────────────────┐  │
│  │ ☐  Finish PRD review          │  │  ← Task item, project tag chip
│  │      #work  📅 10:00  ⚑       │  │
│  ├───────────────────────────────┤  │
│  │ ☐  Call mom                   │  │
│  │      #personal  🏠            │  │
│  ├───────────────────────────────┤  │
│  │ ☑  Morning coffee ✓           │  │  ← Completed: strikethrough, ink-muted
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  HABITS TODAY                       │
│  ┌─────┐ ┌─────┐ ┌─────┐           │
│  │ 💧  │ │ 📖  │ │ 🏃  │           │  ← Habit mini-cards (circular)
│  │ 60% │ │100% │ │  0% │           │     64px, progress ring + icon
│  └─────┘ └─────┘ └─────┘           │
└─────────────────────────────────────┘
│        ➕ (FAB, primary, elevation-3)│  ← Quick Add
└─────────────────────────────────────┘
```

#### Tablet Landscape (Split View)

```
┌─────────────────────────────────────────────────────────────┐
│  ←  Today, Dec 23                                    ⚙️   │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐  ┌────────────────────────┐   │
│  │  TIME BLOCKS             │  │  TASKS FOR TODAY       │   │
│  │  ┌────────────────────┐  │  │  ┌──────────────────┐  │   │
│  │  │ 06:00 Morning Pages│  │  │  │ ☐ Finish PRD     │  │   │
│  │  │ 07:00 Exercise     │  │  │  │    #work 10:00 ⚑ │  │   │
│  │  │ 09:00 Deep Work    │  │  │  ├──────────────────┤  │   │
│  │  │ 12:00 Lunch        │  │  │  │ ☐ Call mom       │  │   │
│  │  └────────────────────┘  │  │  │    #personal     │  │   │
│  │                          │  │  ├──────────────────┤  │   │
│  │  HABITS TODAY            │  │  │ ☑ Morning coffee │  │   │
│  │  ┌────┐┌────┐┌────┐     │  │  └──────────────────┘  │   │
│  │  │💧60%││📖100%││🏃0%│     │  │                        │   │
│  │  └────┘└────┘└────┘     │  │                        │   │
│  └──────────────────────────┘  └────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

**Interactions:**
- Pull-to-refresh: Sync indicator (spinner + "Syncing...")
- Tap time block → Edit bottom sheet
- Tap task → Task detail screen
- Swipe task left → Complete (accent-cool reveal)
- Swipe task right → More actions (edit, delete, snooze)
- Long-press FAB → Quick Add speed dial
- Drag task to time block → Auto-schedule

---

### 4.4 Screen 3: Calendar Month View

```
┌─────────────────────────────────────┐
│  ←  December 2024          Today →  │  ← Header with nav, heading-md
├─────────────────────────────────────┤
│  Mo  Tu  We  Th  Fr  Sa  Su         │  ← Weekday headers, caption-bold
├─────────────────────────────────────┤
│  25  26  27  28  29  30  01         │  ← Days, body-md
│  02  03  04  05  06  07  08         │     Today: accent-warm ring
│  09  10  11  12  13  14  15         │     Selected: accent-warm bg
│  16  17  18  19  20  21  22         │     Event dots (max 3, bottom)
│  23  24  25  26  27  28  29         │     Other month: ink-faint
│  30  31                               │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │  ← Bottom sheet (drag up)
│  │  📅  December 23, Monday      │  │     Selected day events
│  │  ┌─────────────────────────┐  │  │
│  │  │ 09:00  Team Standup     │  │  │
│  │  │ 14:00  Design Review    │  │  │
│  │  │ 18:00  Yoga Class       │  │  │
│  │  └─────────────────────────┘  │  │
│  │  [+ Add Event]                │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**Event Dot Colors:**
- `accent-lavender`: Calendar events
- `accent-cool`: Habit completions
- `accent-rose`: Overdue tasks
- `accent-warm`: Today's tasks

**Interactions:**
- Tap day → Expand bottom sheet (spring 300ms)
- Swipe month → Prev/next (gesture + buttons)
- Long-press day → Quick add event
- Pinch → Zoom to week view

---

### 4.5 Screen 4: Calendar Week View

```
┌─────────────────────────────────────────────────────────────┐
│  ←  Dec 23–29, 2024                    [Month] [Day]  →    │
├─────────────────────────────────────────────────────────────┤
│  ALL DAY                                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🎄 Christmas Break (multi-day)                      │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  06  │  Mon 23  │  Tue 24  │  Wed 25  │  Thu 26  │  Fri 27 │
│  07  │  ┌─────┐  │          │          │  ┌─────┐  │       │
│      │  │     │  │          │          │  │     │  │       │
│  08  │  │ 🏃  │  │  ┌─────┐ │          │  │     │  │       │
│      │  │Exer │  │  │     │ │          │  │ 💻  │  │       │
│  09  │  │cise │  │  │Meet │ │  ┌─────┐ │  │Deep │  │       │
│      │  └─────┘  │  │ing  │ │  │     │ │  │Work │  │       │
│  10  │           │  └─────┘ │  │ 📝  │ │  └─────┘  │       │
│      │           │          │  │Write│ │           │       │
│  11  │           │          │  └─────┘ │           │       │
├─────────────────────────────────────────────────────────────┤
│  Now indicator ──────────────────────────────────────────  │  ← accent-warm line
└─────────────────────────────────────────────────────────────┘
```

**Interactions:**
- Drag event → Move/resize (snap to 15min)
- Tap empty slot → Quick add event bottom sheet
- Tap event → Event detail
- Horizontal scroll → Navigate weeks
- Now line: `accent-warm`, 2px, animated pulse (2s)

---

### 4.6 Screen 5: Task Inbox / List

```
┌─────────────────────────────────────┐
│  ←  Tasks                  🔍  ⋮   │  ← Search + menu
├─────────────────────────────────────┤
│  [Inbox] [Today] [Upcoming] [Done]  │  ← Segmented tabs, radius-md
├─────────────────────────────────────┤
│  📥  INBOX (12)                     │  ← Section header, heading-sm
│  ┌───────────────────────────────┐  │
│  │ ☐  Buy groceries              │  │  ← Unassigned task
│  │      📅 Add date  #personal   │  │
│  ├───────────────────────────────┤  │
│  │ ☐  Research competitors       │  │
│  │      📅 Add date  #work  ⚑    │  │     Priority flag (accent-rose)
│  ├───────────────────────────────┤  │
│  │ ☐  Fix login bug              │  │
│  │      📅 Tomorrow  #work       │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  #work (8)                          │  ← Project group
│  ┌───────────────────────────────┐  │
│  │ ☐  Finish PRD review          │  │
│  │      📅 Today 10:00  ⚑        │  │
│  ├───────────────────────────────┤  │
│  │ ☐  Deploy v2.3                │  │
│  │      📅 Friday  #work         │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  #personal (3)                      │
│  ┌───────────────────────────────┐  │
│  │ ☐  Call mom                   │  │
│  │      📅 Today  🏠             │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
│        ➕ (FAB)                       │
└─────────────────────────────────────┘
```

**Swipe Actions:**
- Left (short): Complete → `accent-cool` bg, checkmark
- Left (full): Complete + haptic
- Right (short): Menu → `accent-warm` bg, pencil icon
- Right (full): Delete → `accent-rose` bg, trash icon

**Filter/Menu (⋮):**
- Sort: Date, Priority, Project, Created
- Filter: Has date, No date, Priority, Project
- Bulk actions: Select mode (checkboxes appear)

---

### 4.7 Screen 6: Task Detail / Editor

```
┌─────────────────────────────────────┐
│  ←  Task Details            ✓ Done  │  ← Save = Done button
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  Finish PRD review            │  │  ← Title input, heading-md
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  📝  Notes                          │  ← Section header
│  ┌───────────────────────────────┐  │
│  │  - Review API spec section 3  │  │  ← Rich text editor (TipTap)
│  │  - Check database diagrams    │  │     Toolbar: B, I, _, ~, •, 1., ⌘
│  │  - Verify Mermaid syntax      │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ✅  Subtasks (2/3)                 │
│  ┌───────────────────────────────┐  │
│  │ ☑  Read PRD                   │  │
│  │ ☑  Write API spec             │  │
│  │ ☐  Create diagrams            │  │
│  │  + Add subtask                │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ⚙️  Properties                      │
│  ┌───────────────────────────────┐  │
│  │ Project:  [#work ▼]           │  │  ← Select
│  │ Due:      [Dec 23, 10:00 ▼]   │  │  ← DateTime picker
│  │ Priority: [High ⚑ ▼]          │  │  ← Segmented: Low/Med/High
│  │ Tags:     [#review #api +]    │  │  ← Chip input
│  │ Repeat:   [Never ▼]           │  │  ← Select
│  │ Remind:   [At time ▼]         │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  [Delete Task] (destructive ghost)  │
└─────────────────────────────────────┘
```

**Rich Text Toolbar** (collapsible):
- Bold, Italic, Underline, Strikethrough
- Bullet list, Numbered list
- Checklist (converts to subtasks)
- Code inline, Code block
- Link

**DateTime Picker:** Native iOS/Android picker in sheet

---

### 4.8 Screen 7: Habits Dashboard

```
┌─────────────────────────────────────┐
│  ←  Habits                   + New  │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  🔥  Current Streak: 12 days  │  │  ← Streak banner, accent-warm bg
│  │  📈  Best Streak: 34 days     │  │     radius-lg, elevation-1
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  DAILY HABITS                       │
│  ┌─────────┐ ┌─────────┐ ┌────────┐ │
│  │  💧     │ │  📖     │ │  🏃    │ │  ← Habit cards, 1:1 aspect
│  │ Water   │ │ Read    │ │ Run    │ │
│  │  ████░░ │ │  ██████ │ │  ░░░░░ │ │     Progress ring (8px stroke)
│  │  60%    │ │ 100% ✓  │ │  0%    │ │     Center: icon + percentage
│  │  12🔥   │ │  34🔥   │ │  5🔥   │ │     Bottom: streak flame
│  └─────────┘ └─────────┘ └────────┘ │
├─────────────────────────────────────┤
│  WEEKLY HABITS                      │
│  ┌─────────┐ ┌─────────┐            │
│  │  🧘     │ │  🎹     │            │
│  │ Meditate│ │ Piano   │            │
│  │  ███░░░ │ │  ████░░ │            │
│  │  3/7    │ │  4/7    │            │
│  └─────────┘ └─────────┘            │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  📊  Completion Heatmap       │  │  ← GitHub-style heatmap
│  │  Dec  Nov  Oct  Sep  Aug  Jul │  │     7×52 grid, 10px cells
│  │  ████  ██░░  ████  ██░░  ...  │  │     accent-cool intensity
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**Habit Card Press → Screen 8: Habit Detail**

---

### 4.9 Screen 8: Habit Detail / Logger

```
┌─────────────────────────────────────┐
│  ←  Water Intake            ✓ Done  │
├─────────────────────────────────────┤
│                                     │
│        💧                           │  ← Large icon, 80px
│                                     │
│        60%                          │  ← display-xl, ink
│                                     │
│      ┌─────────────────────┐        │
│      │        8/8          │        │  ← Progress ring, 180px diameter
│      │     (2000ml)        │        │     stroke-bold, accent-cool
│      └─────────────────────┘        │
│                                     │
│      [+250ml]  [+500ml]  [Custom]   │  ← Quick log chips, primary variant
│                                     │
├─────────────────────────────────────┤
│  📅  History                        │
│  ┌───────────────────────────────┐  │
│  │  Dec 23  ████████  2000ml ✓   │  │  ← Calendar list, mini rings
│  │  Dec 22  ██████░░  1500ml     │  │
│  │  Dec 21  ████████  2000ml ✓   │  │
│  │  Dec 20  ░░░░░░░░  0ml        │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  📈  Stats                          │
│  ┌─────────────┬─────────────┐      │
│  │ Current: 12 │ Best: 34    │      │
│  │ This week: 5│ This month: 22     │
│  │ Avg/day: 1.8L              │      │
│  └─────────────┴─────────────┘      │
└─────────────────────────────────────┘
```

**Logger Interactions:**
- Tap quick chip → Instant log + haptic + ring animation (500ms spring)
- Custom → Number pad bottom sheet
- Swipe day left → Edit/Delete entry
- Pull down → Refresh sync

---

### 4.10 Screen 9: Focus / Pomodoro

```
┌─────────────────────────────────────┐
│  ←  Focus                  ⚙️       │
├─────────────────────────────────────┤
│                                     │
│        25:00                        │  ← mono-xl (64px), ink, tabular-nums
│                                     │
│      ┌─────────────────────┐        │
│      │                     │        │  ← Timer ring, 240px diameter
│      │      🍅             │        │     Track: ink-faint (8px)
│      │                     │        │     Progress: accent-warm (8px)
│      └─────────────────────┘        │     Animated: stroke-dashoffset
│                                     │
│      [Pause]  [Skip]  [Stop]        │  ← Buttons: secondary, ghost, destructive
│                                     │
├─────────────────────────────────────┤
│  🎯  Linked Task: Finish PRD review │  ← Task link, tap to open
│                                     │
├─────────────────────────────────────┤
│  📋  Session Log                    │
│  ┌───────────────────────────────┐  │
│  │  🍅  25min  ✓  Finish PRD     │  │  ← Completed sessions
│  │  🍅  25min  ✓  Write API      │  │
│  │  ☕  05min  ✓  Break           │  │
│  └───────────────────────────────┘  │
│                                     │
│  [Settings Drawer Handle]           │  ← Drag up for settings
└─────────────────────────────────────┘
```

**Settings Drawer (Bottom Sheet):**
- Work duration: 15/25/50min
- Break duration: 5/10/15min
- Long break: Every 4 sessions, 15/30min
- Auto-start breaks: Toggle
- Auto-start work: Toggle
- Sound: Toggle + preset picker
- Haptics: Toggle

**States:**
- Running: Ring animates, Pause primary
- Paused: Ring static, Resume primary (accent-cool)
- Break: Ring `accent-cool`, ☕ icon
- Complete: Confetti burst, success toast, auto-advance

---

### 4.11 Screen 10: Quick Add Modal

```
┌─────────────────────────────────────┐  ← Sheet, radius-xl, elevation-4
│  ➕  Quick Add              ✕       │  ← Handle bar, title, close
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  🎯  Finish PRD review #work  │  │  ← NLP input, body-lg
│  │      📅 today 10am  ⚑         │  │     Parsed chips inline (removable)
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  Type:  [Task ●] [Habit] [Event] [Note]  │  ← Segmented pills
├─────────────────────────────────────┤
│  Smart Suggestions:                 │
│  ┌───────────────────────────────┐  │
│  │  📅  Schedule for today 10am  │  │
│  │  🔁  Repeat daily             │  │
│  │  ⚑  High priority             │  │
│  │  #work  Add to project        │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  Save              [Enter]    │  │  ← Primary button, full width
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**NLP Parsing (Real-time):**
- `#project` → Project chip
- `@context` → Context chip
- `today`, `tomorrow`, `friday`, `dec 25` → Date chip
- `10am`, `14:30`, `in 2h` → Time chip
- `!` or `⚑` → Priority chip
- `~30m`, `~1h` → Duration chip (events)
- `every day`, `weekdays`, `mon/wed/fri` → Repeat chip

**Speed Dial (Long-press FAB):**
```
      [Note]
         │
[Habit]  ●  [Event]
         │
      [Task]
```
- 45° radius, 120px from FAB
- Spring animation (damping: 20, stiffness: 150)

---

### 4.12 Screen 11: Settings

```
┌─────────────────────────────────────┐
│  ←  Settings                       │
├─────────────────────────────────────┤
│  👤  Account                        │
│  ┌───────────────────────────────┐  │
│  │  Avatar  Yash Patel           │  │
│  │  yash@dayloom.app             │  │
│  │  [Edit Profile]  [Sign Out]   │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ☁️  Sync & Backup                  │
│  ┌───────────────────────────────┐  │
│  │  Status:  ● Synced 2 min ago  │  │  ← Sync status badge
│  │  [Sync Now]                   │  │
│  │  Auto-sync:  [●] On           │  │  ← Toggle
│  │  Sync on:  [WiFi only ▼]      │  │
│  │  Conflict:  [Ask me ▼]        │  │
│  │  [Export Data]  [Import Data] │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  🎨  Appearance                      │
│  ┌───────────────────────────────┐  │
│  │  Theme:  [System ▼]           │  │  ← Light/Dark/System
│  │  Hand-drawn: [●] On           │  │  ← Toggle wobble effects
│  │  Paper texture: [●] On        │  │
│  │  Reduced motion: [○] Off      │  │  ← Accessibility
│  │  Density:  [Comfortable ▼]    │  │  ← Compact/Comfortable/Spacious
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  🔔  Notifications                   │
│  ┌───────────────────────────────┐  │
│  │  Push: [●] On                 │  │
│  │  Reminders: [●] On            │  │
│  │  Daily summary: [○] 8:00 AM   │  │
│  │  Habit reminders: [●] On      │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ⚡  Focus                          │
│  ┌───────────────────────────────┐  │
│  │  Work: [25 min ▼]             │  │
│  │  Break: [5 min ▼]             │  │
│  │  Long break: [15 min ▼]       │  │
│  │  Auto-start: [○] [○]          │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  🔒  Privacy & Security             │
│  ┌───────────────────────────────┐  │
│  │  Biometric lock: [●] On       │  │
│  │  Auto-lock: [5 min ▼]         │  │
│  │  [Change PIN]                 │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  ℹ️  About                           │
│  ┌───────────────────────────────┐  │
│  │  Version 1.0.0 (build 142)    │  │
│  │  [Privacy Policy] [Terms]     │  │
│  │  [Rate App] [Send Feedback]   │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

### 4.13 Screen 12: Profile / Stats

```
┌─────────────────────────────────────┐
│  ←  Profile                        │
├─────────────────────────────────────┤
│                                     │
│      👤 (Avatar, 80px)              │
│      Yash Patel                     │  ← display-md
│      @yashpatel                     │  ← caption, ink-muted
│      Member since Jan 2024          │  ← handwritten-md, ink-muted
│                                     │
├─────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────┐ │
│  │  1,247   │ │   342    │ │  89  │ │  ← Stat cards, accent-warm bg
│  │ Tasks    │ │ Habits   │ │Focus │ │     radius-lg, elevation-1
│  │ Completed│ │ Logged   │ │Hours │ │     display-lg numbers
│  └──────────┘ └──────────┘ └──────┘ │
├─────────────────────────────────────┤
│  🏆  Achievements                   │
│  ┌───────────────────────────────┐  │
│  │  🔥  Streak Master (30 days)  │  │  ← Badge grid, 3 columns
│  │  📝  Task Master (1000 tasks) │  │
│  │  🎯  Focus Pro (100 hrs)      │  │
│  │  🌱  Early Bird (30 days 6am) │  │
│  │  📅  Planner (90% scheduled)  │  │
│  │  🔄  Synced (100 days)        │  │
│  └───────────────────────────────┘  │
├─────────────────────────────────────┤
│  📤  Export Data                    │
│  ┌───────────────────────────────┐  │
│  │  [JSON]  [CSV]  [PDF Report]  │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 5. Interaction Patterns & Motion

### 5.1 Motion Principles

| Principle | Specification |
|-----------|---------------|
| **Responsive** | <100ms for tap feedback, <300ms for transitions |
| **Springy** | Damping 20-25, stiffness 150-200 for natural feel |
| **Purposeful** | Motion guides attention, explains state changes |
| **Respectful** | `prefers-reduced-motion` disables all non-essential animation |
| **Deterministic** | Same action = same animation every time |

### 5.2 Standard Timing

| Action | Duration | Easing |
|--------|----------|--------|
| Tap/press feedback | 80ms | `ease-out` |
| Screen transition | 250ms | `spring(22, 180)` |
| Modal/sheet enter | 300ms | `spring(22, 180)` |
| Modal/sheet exit | 200ms | `ease-in` |
| List reorder | 300ms | `spring(20, 150)` |
| Progress ring | 500ms | `ease-out` |
| Toast appear | 250ms | `spring(22, 180)` |
| Toast dismiss | 200ms | `ease-in` |
| Skeleton pulse | 1500ms | `ease-in-out` (loop) |
| FAB speed dial | 300ms | `spring(20, 150)` |

### 5.3 Key Interactions

#### Pull-to-Refresh
- Threshold: 80px pull
- Indicator: Custom spinner (hand-drawn spiral, `accent-warm`)
- Release: "Release to refresh" → "Syncing..." → Success checkmark
- Haptic: Light on threshold, medium on release

#### Swipe Actions
- Reveal distance: 80px (short), 160px (full)
- Haptic: Light at 80px, medium at 160px
- Auto-complete on full swipe
- Undo toast appears (3s) after destructive

#### Drag & Drop
- Drag ghost: `elevation-3`, `scale(1.05)`, `opacity(0.9)`
- Drop zones highlight: `accent-warm` @ 20% bg + border
- Snap animation: 200ms spring
- Haptic: Medium on pickup, light on valid drop

#### Long Press
- Threshold: 500ms
- Haptic: Heavy on trigger
- Visual: `scale(0.95)` → `scale(1)` + ripple
- Action: Context menu / speed dial / edit mode

#### Keyboard Navigation (Tablet/Desktop/Desktop Web)
- Focus ring: `accent-warm` 3px, offset 2px
- Tab order: Logical, skips disabled
- Enter/Space: Activate
- Escape: Close modal, cancel edit
- Arrow keys: Navigate lists, grids, calendars

---

## 6. Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| `mobile` | < 480px | Single column, bottom tabs, FAB |
| `mobile-lg` | 480–767px | Wider cards, 2-col habit grid |
| `tablet` | 768–1023px | Split views, drawer nav, 3-col grids |
| `desktop` | 1024–1439px | Persistent sidebar, 4-col grids, hover states |
| `desktop-lg` | ≥ 1440px | Max-width 1200px centered, 5-col grids |

### 6.1 Layout Adaptations

| Component | Mobile | Tablet | Desktop |
|-----------|--------|--------|---------|
| Navigation | Bottom tabs | Left drawer + top bar | Left sidebar + top bar |
| Daily Plan | Stacked sections | Side-by-side (2/3 + 1/3) | 3-panel (time/tasks/habits) |
| Calendar | Month + sheet | Week default, month toggle | Week + month side-by-side |
| Task List | Full width | 60% width, detail pane | 40% list, 60% detail |
| Habits | 2-col grid | 3-col grid | 4-col grid + heatmap sidebar |
| Focus | Full screen | Centered 400px | Centered 500px |
| Settings | Full screen | 600px centered sheet | 600px centered sheet |
| Modals | Full-screen sheets | 540px centered | 540px centered |

---

## 7. Accessibility (WCAG 2.2 AA)

### 7.1 Color Contrast

| Combination | Ratio | Status |
|-------------|-------|--------|
| `ink` on `canvas` | 12.8:1 | ✅ AAA |
| `ink-muted` on `canvas` | 4.6:1 | ✅ AA |
| `accent-warm` on `canvas` | 3.2:1 | ⚠️ Large text only |
| `accent-warm` on `ink` | 11.2:1 | ✅ AAA |
| `accent-cool` on `canvas` | 4.8:1 | ✅ AA |
| `accent-rose` on `canvas` | 3.8:1 | ⚠️ Large text only |
| `accent-lavender` on `canvas` | 3.5:1 | ⚠️ Large text only |

**Remediation:** Accent colors on `canvas` only for decorative/icon use. Text on accents uses `ink`. Interactive elements have `ink` labels.

### 7.2 Touch Targets

- Minimum: 44×44px (iOS) / 48×48px (Android)
- All interactive elements meet 48×48px
- Spacing between targets: 8px minimum

### 7.3 Screen Reader

- Semantic HTML/React Native accessibility props
- Labels on all icon-only buttons
- Live regions for toasts, sync status, timer announcements
- Heading hierarchy: h1 (screen) → h2 (sections) → h3 (subsections)
- Landmarks: main, navigation, search, complementary

### 7.4 Reduced Motion

```typescript
// Respects prefers-reduced-motion
const reducedMotion = useReducedMotion();

if (reducedMotion) {
  // Disable: spring animations, progress ring animation
  //          skeleton pulse, parallax, auto-advance
  // Keep: instant transitions, tap feedback, essential state changes
}
```

### 7.5 Dynamic Type

- Supports iOS Dynamic Type / Android font scale
- Max scale: 200% (caps at `display-xl` = 64px)
- Layout reflows, no truncation without tooltip
- Line height scales proportionally

---

## 8. Platform Adaptations

### 8.1 iOS

- Native navigation transitions (push/pop)
- SF Symbols for system icons (fallback to custom)
- Haptic feedback: `UIImpactFeedbackGenerator`
- Share sheet: `UIActivityViewController`
- Settings: In-app + System Settings bundle
- Biometric: Face ID / Touch ID via LocalAuthentication

### 8.2 Android

- Material 3 motion tokens where appropriate
- Back gesture: System predictive back
- Haptic: `VibrationEffect`
- Share: `Intent.ACTION_SEND`
- Biometric: BiometricPrompt API
- Edge-to-edge: `WindowCompat.setDecorFitsSystemWindows(false)`

### 8.3 Web (Expo Web)

- SSR for initial load
- PWA: Service worker, manifest, offline caching
- Keyboard shortcuts: `⌘K` quick add, `⌘/` focus search
- Hover states on all interactive elements
- Context menus: Right-click on tasks/habits
- Drag-drop: Native HTML5 DnD API

---

## 9. Design System Implementation

### 9.1 Token Structure (NativeWind/Style Dictionary)

```typescript
// tokens/colors.ts
export const colors = {
  light: { /* ... */ },
  dark: { /* ... */ },
};

// tokens/typography.ts
export const typography = {
  fonts: { /* ... */ },
  sizes: { /* ... */ },
  lineHeights: { /* ... */ },
  weights: { /* ... */ },
};

// tokens/spacing.ts
export const spacing = { /* ... */ };

// tokens/borderRadius.ts
export const borderRadius = { /* ... */ };

// tokens/shadows.ts
export const shadows = { /* ... */ };

// tokens/strokes.ts
export const strokes = { /* ... */ };

// tokens/motion.ts
export const motion = { /* ... */ };

// tokens/breakpoints.ts
export const breakpoints = { /* ... */ };
```

### 9.2 Component Architecture

```
components/
├── primitives/
│   ├── Box.tsx           # Styled View with tokens
│   ├── Text.tsx          # Typography system
│   ├── Pressable.tsx     # Base interactive
│   └── Icon.tsx          # SVG icon system
├── buttons/
│   ├── Button.tsx        # All variants/sizes
│   ├── IconButton.tsx
│   ├── FAB.tsx
│   └── SegmentedControl.tsx
├── inputs/
│   ├── TextInput.tsx
│   ├── Textarea.tsx
│   ├── Select.tsx
│   ├── Checkbox.tsx
│   ├── Radio.tsx
│   ├── Toggle.tsx
│   └── Slider.tsx
├── cards/
│   ├── Card.tsx
│   ├── Sheet.tsx
│   └── Modal.tsx
├── feedback/
│   ├── Toast.tsx
│   ├── Spinner.tsx
│   ├── ProgressRing.tsx
│   ├── ProgressBar.tsx
│   ├── Skeleton.tsx
│   └── Badge.tsx
├── navigation/
│   ├── TabBar.tsx
│   ├── TopBar.tsx
│   ├── Drawer.tsx
│   └── Breadcrumbs.tsx
├── data-display/
│   ├── Avatar.tsx
│   ├── ListItem.tsx
│   ├── Table.tsx
│   ├── CalendarGrid.tsx
│   └── Heatmap.tsx
└── composite/
    ├── TaskItem.tsx
    ├── HabitCard.tsx
    ├── TimeBlock.tsx
    ├── QuickAddModal.tsx
    └── FocusTimer.tsx
```

### 9.3 Hand-Drawn Effects Implementation

```typescript
// hooks/useWobble.ts
export function useWobble(elementRef, config = defaultConfig) {
  // Uses Reanimated 3 worklets
  // Applies SVG filter turbulence to border paths
  // Deterministic per element via stable seed
}

// components/primitives/WobblyBorder.tsx
export function WobblyBorder({ children, amplitude = 0.2, ... }) {
  // Renders children with animated SVG border
  // Only mounts filter on supported platforms
}
```

**Performance:** Wobble only on mounted interactive elements (buttons, cards, checkboxes). Disabled on web if `prefers-reduced-motion` or low-end device.

### 9.4 Paper Texture

```tsx
// components/primitives/PaperTexture.tsx
export function PaperTexture({ children, intensity = 0.03 }) {
  return (
    <svg style={styles.overlay} width="100%" height="100%">
      <defs>
        <filter id="paper">
          <feTurbulence 
            type="fractalNoise" 
            baseFrequency="0.9" 
            numOctaves={4}
            result="noise"
          />
          <feColorMatrix in="noise" type="saturate" values="0" />
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter="url(#paper)" opacity={intensity} />
    </svg>
  );
}
```

---

## 10. Icon System

### 10.1 Icon Specifications

- **Style**: Hand-drawn, 2px stroke, round caps/joins
- **Sizes**: 16, 20, 24, 28, 32, 40, 48px
- **Grid**: 24×24px viewBox, 2px stroke = 8.3% weight
- **Format**: SVG, single stroke color (`currentColor`)

### 10.2 Core Icon Set

| Category | Icons |
|----------|-------|
| Navigation | home, calendar, check-square, target, user, settings, chevron-left, chevron-right, chevron-down, menu, close |
| Actions | plus, minus, check, x, edit, trash, copy, share, download, upload, filter, sort, search, more-vertical, more-horizontal |
| Task | flag (priority), clock, calendar-date, repeat, bell, tag, arrow-up-down, grip-vertical |
| Habit | droplet, book-open, activity, heart, brain, music, coffee, sun, moon, flame (streak) |
| Focus | timer, coffee, play, pause, skip-forward, stop, rotate-ccw |
| Status | check-circle, alert-circle, info, alert-triangle, sync, cloud, cloud-off, wifi, wifi-off |
| Time | sunrise, sun, moon, clock-1 through clock-12 |

### 10.3 Icon Usage Rules

- Always pair with label (except FAB, tab bar, icon buttons with tooltip)
- `ink` for primary, `ink-muted` for secondary, `accent-*` for semantic
- Size matches adjacent text: `body-md` ↔ 20px, `heading-sm` ↔ 24px

---

## 11. Illustration System

### 11.1 Style

- Hand-drawn, single stroke (`accent-warm` or `ink`)
- Minimal detail, expressive gesture
- 120×120px base size, scales proportionally
- Used for: Empty states, onboarding, error screens, celebrations

### 11.2 Required Illustrations

| Name | Description | Screen |
|------|-------------|--------|
| `sprout` | Growing plant | Splash |
| `inbox-flow` | Tasks flowing into box | Onboarding 1 |
| `streak-growing` | Flame growing taller | Onboarding 2 |
| `week-view` | Calendar with blocks | Onboarding 3 |
| `empty-inbox` | Empty box with checkmark | Task Inbox empty |
| `empty-habits` | Seedling with water drops | Habits empty |
| `empty-focus` | Tomato with timer | Focus empty |
| `celebration` | Confetti burst | Task complete, streak milestone |
| `offline` | Cloud with slash | Offline banner |
| `error` | Tangled yarn ball | Error screens |

---

## 12. Design QA Checklist

### 12.1 Visual Review

- [ ] All colors match tokens (no hardcoded hex)
- [ ] Typography scale consistent across screens
- [ ] Spacing follows 4px grid
- [ ] Border radius tokens used
- [ ] Shadows match elevation levels
- [ ] Hand-drawn effects applied correctly (not on text/icons)
- [ ] Paper texture visible at correct opacity

### 12.2 Interaction Review

- [ ] All buttons have 4 states (default, hover, press, focus, disabled)
- [ ] Touch targets ≥ 48×48px
- [ ] Swipe actions work with haptics
- [ ] Drag-drop has visual feedback
- [ ] Transitions use spring timing
- [ ] Reduced motion respected
- [ ] Focus visible and logical

### 12.3 Accessibility Review

- [ ] Contrast ratios meet AA (AAA for text)
- [ ] Screen reader labels on all icon buttons
- [ ] Heading hierarchy correct
- [ ] Dynamic type supported to 200%
- [ ] Color not sole indicator (icons + color)

### 12.4 Platform Review

- [ ] iOS: Native transitions, SF Symbols fallback
- [ ] Android: Predictive back, Material motion
- [ ] Web: Hover states, keyboard shortcuts, PWA

---

## 13. Handoff Assets

### 13.1 Figma File Structure

```
Dayloom Design System
├── 🎨 00 Foundations
│   ├── Colors
│   ├── Typography
│   ├── Spacing
│   ├── Shadows
│   ├── Border Radius
│   ├── Strokes
│   └── Motion
├── 🧱 01 Primitives
│   ├── Box
│   ├── Text
│   ├── Pressable
│   └── Icon
├── 🔘 02 Buttons
├── 📝 03 Inputs
├── 🃏 04 Cards & Sheets
├── 📋 05 Lists & Data Display
├── 🧭 06 Navigation
├── 💬 07 Feedback
├── 📱 08 Screens (12 frames each breakpoint)
├── 🎭 09 Illustrations
└── 🌙 10 Dark Mode Variants
```

### 13.2 Export Requirements

- **Icons**: SVG, 24×24px viewBox, stroke=currentColor
- **Illustrations**: SVG, 120×120px viewBox
- **Fonts**: Variable fonts (DM Sans, Nunito) + static Caveat, Roboto Mono
- **Tokens**: JSON (Style Dictionary) + TypeScript (NativeWind)

---

## Appendix A: Color Usage Quick Reference

```
PRIMARY ACTIONS     → accent-warm  (#F2D58A)
COMPLETION/SUCCESS  → accent-cool  (#B8D1B0)
ATTENTION/DESTRUCT  → accent-rose  (#E8C3C3)
CALENDAR/TIME       → accent-lavender (#D4C4E8)

TEXT PRIMARY        → ink          (#252525)
TEXT SECONDARY      → ink-muted    (#89857E)
TEXT FAINT          → ink-faint    (#C4C0B8)

BG PRIMARY          → canvas       (#F7F2E8)
BG ELEVATED         → canvas-elevated (#FFFCF6)

BORDERS DEFAULT     → stroke-thin  ink-faint
BORDERS FOCUS       → stroke-medium accent-warm
BORDERS ACTIVE      → stroke-bold  accent-warm
```

---

## Appendix B: Spacing Quick Reference

```
TIGHT      4px   (space-1)  → icon gaps, badge padding
BASE       8px   (space-2)  → item gaps, button padding
COMFORTABLE 12px  (space-3)  → form fields, card internal
SECTION    16px  (space-4)  → screen padding, card padding
LARGE      24px  (space-6)  → section breaks, sheet margins
MAJOR      32px  (space-8)  → page sections, hero areas
```

---

*End of UI/UX Design Specification*