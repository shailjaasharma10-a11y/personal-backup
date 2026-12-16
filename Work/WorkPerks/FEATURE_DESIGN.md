# Reset-to-Rest Feature Design Specification

## Product Context

**Feature:** Reset-to-Rest — A 6-Week Corporate Wellness Challenge
**Users:** Corporate employees (25-45 years old) struggling with sleep debt and work stress
**Problem:** Employees accumulate chronic sleep debt and stress without structured intervention
**Success Metrics:** 
- 60%+ of enrolled employees complete the full 42 days
- Average sleep duration increases by 1+ hour
- Participants adopt 2+ habits beyond program completion

---

## Design Objectives

1. **Primary:** Create an engaging daily habit loop (task mark-done + sleep log) that drives consistent engagement
2. **Secondary:** Gamify progress (streaks, badges, leaderboard) to increase completion rates
3. **Tertiary:** Personalize the journey to one of three wellness focuses (Sleep Debt, Stress Load, Balanced)

---

## Information Architecture

### Three Program Phases

**Phase 1: Onboarding (Day 1)**
- Challenge intro hero
- 8-question HRA assessment (4 sleep + 4 stress)
- Label assignment (Sleep Debt / Stress Load / Balanced)
- Journey preview (6 weeks of personalized tasks)

**Phase 2: Daily Loop (Days 2-41)**
- Home screen: today's task + sleep log + weekly progress
- Task detail: full description + mark-done
- Sleep tracking: wearable sync OR manual entry
- Engagement screens: journey map, badges, leaderboard, webinars

**Phase 3: Completion (Day 42)**
- HRA retake assessment
- Biometric scan (face)
- Sleep trend chart (6-week visualization)
- Personal playbook (habits to keep + next challenge)
- Winner badge reveal

---

## Responsive Strategy

### Mobile (375px) — Primary Target
- Single-column layout, full-width cards
- Horizontal padding: `px-[--screen-margin]` (16px)
- Vertical card gaps: `gap-[--card-gap]` (12px)
- Section gaps: `gap-[--section-gap]` (24px)
- Bottom tab navigation (56px height, 4 tabs)
- Content area: `pb-[56px]` to prevent overlap

### Tablet (768px)
- Centered container: `max-w-[600px] mx-auto`
- Left sidebar navigation (64px wide, icon-only)
- HRA modals: `max-w-[480px]` centered
- WeekProgressCard: 2-column grid (task / sleep)
- BadgesGrid: 4-column layout

### Desktop (1024px+)
- Container: `max-w-[1024px] mx-auto`
- Two-column home layout: 640px left + 360px right sidebar
- Expanded left navigation (192px, showing labels)
- Journey timeline visible without scroll

---

## Component Inventory

### Tier 1: Primitive Components (5)

#### 1. ProgressRing
**Props:**
```ts
{
  percentage: number       // 0-100
  size?: number           // diameter in px, default 80
  strokeWidth?: number    // default 6
  color: string          // CSS var, e.g. '--color-blue-400'
  bgColor?: string       // default '--color-blush-gray-100'
  label?: string         // center text
  sublabel?: string      // center subtext
}
```
**Usage:** HRA score display (96px), weekly summaries (64px)
**Animation:** SVG `stroke-dashoffset` transition, 700ms on mount
**Token:** Pure SVG, no external libs

#### 2. ScoreChip
**Props:**
```ts
{
  points: number
  trend?: '+' | '-'       // optional trend indicator
  variant?: 'success' | 'warning' | 'default'
  animated?: boolean      // float-up + fade-out
}
```
**Usage:** "+10 pts earned" on mark-done, score display
**Styling:** Tailwind pill class, `text-label-lg` (14px/500)
**Colors:** success=`--color-green-400`, warning=`--color-yellow-orange-400`

#### 3. LabelBadge
**Props:**
```ts
{
  label: WellnessLabel    // 'SLEEP_DEBT' | 'STRESS_LOAD' | 'BALANCED'
  size?: 'sm' | 'md'      // sm=compact tag, md=pill
}
```
**Usage:** Tag on task cards, category headers
**Styling:** `text-label-sm` UPPERCASE, label-themed colors via LabelTheme
**Theme Colors:**
- Sleep Debt: `bg-[--color-blue-100]` `text-[--color-blue-500]`
- Stress Load: `bg-[--color-orange-100]` `text-[--color-orange-500]`
- Balanced: `bg-[--color-green-100]` `text-[--color-green-600]`

#### 4. StreakDot
**Props:**
```ts
{
  day: number             // 1-42
  state: 'both_done' | 'task_only' | 'sleep_only' | 'missed' | 'today' | 'future'
  onClick?: () => void
  disabled?: boolean
}
```
**Usage:** 42-day journey grid (6 rows × 7 cols), weekly progress rows
**Styling:** 32px circle, day number inside
**States:**
| State | Fill | Border | Icon | Text Color |
|---|---|---|---|---|
| both_done | `--color-green-400` | none | ✓ white | - |
| task_only | `--color-blue-400` | none | ✓ white | - |
| sleep_only | `--color-blue-200` | none | 🌙 white | - |
| missed | `--color-gray-200` | none | - | `--color-gray-300` |
| today | `--color-white` | 2px `--color-blue-400` | - | `--color-text-dark` |
| future | `--color-blush-gray-100` | none | - | `--color-text-muted` |

#### 5. QuestionOption
**Props:**
```ts
{
  text: string
  score: number           // 0-3
  selected: boolean
  onChange: (score: number) => void
  disabled?: boolean
}
```
**Usage:** HRA question screen (4 per question)
**Styling:**
- Height: min-h-[56px], flex center-aligned
- Default: `border border-[--color-border-input] bg-white`
- Selected: `border-2 border-[--color-blue-400] bg-[--color-blue-100]`
- Padding: `px-[--spacing-lg] py-[--spacing-sm]`
- Radius: `rounded-[--radius-sm]` (8px)
- Text: `text-body-lg` (16px/400)
- Radio: 20px circle, left-aligned
**Animation:** `transition-colors duration-200` on select

---

### Tier 2: Composite Components (10)

#### 6. HRAQuestionCard
**Props:**
```ts
{
  question: HRAQuestion
  selectedScore?: number
  onSelect: (score: number) => void
  category: 'sleep' | 'stress'
  loading?: boolean
}
```
**Usage:** Wraps question text + 4 QuestionOptions
**Layout:**
- Category chip: `text-label-sm` UPPERCASE
  - Sleep: `bg-[--color-blue-100]` `text-[--color-blue-500]`
  - Stress: `bg-[--color-orange-100]` `text-[--color-orange-500]`
- Question text: `text-header-sm` (20px/600), `mt-[--spacing-xl]`
- 4 option rows: `gap-[--spacing-md]` (12px)
**Accessibility:** `aria-label="Question N of 8"`

#### 7. TaskCard
**Props:**
```ts
{
  week: number            // 1-6
  taskName: string
  label: WellnessLabel
  isDone: boolean
  streak: number
  onMarkDone: () => void
  isSubmitting?: boolean
}
```
**Usage:** Home screen + task detail page
**Layout:**
- 4px left border in label color
- Left section: week label + task name
- Right section: streak count badge
- Full-width "Mark Done" button (secondary variant when not done, disabled when done)
**States:**
- Idle: white bg, secondary button
- Marking: button shows spinner
- Done: tinted bg (`bg-[--color-{label}-100]`), check icon, button text "Done Today ✓" (disabled)
**Animation:** 300ms bg transition, 400ms score chip float-up
**Scoring:** "+10 pts" ScoreChip appears then fades

#### 8. SleepEntryForm
**Props:**
```ts
{
  onSubmit: (entry: SleepEntry) => void
  todayEntry?: SleepEntry
  wearableConnected: boolean
  isSubmitting?: boolean
}
```
**Usage:** Sleep log page (Day 1-42)
**Two Modes:**

**Wearable Sync Mode:**
- Green status chip: "Auto-synced from [Device]"
- Big duration: `text-header-lg` (32px/700)
- Bedtime/wake time: read-only info rows
- "Confirm & Log Sleep (+5 pts)" primary button

**Manual Entry Mode:**
- "Bedtime" label + time input (native `type="time"`)
- "Wake Time" label + time input
- Live duration calc: "Duration: 7h 23m" updates as times change, `text-green-400` when valid
- Validation: wake > bedtime, duration 2h-14h range
- "Log Sleep (+5 pts)" primary button (disabled until valid)

**Layout:** Stacked inputs, `gap-[--spacing-lg]`, full-width

#### 9. SleepSummaryCard
**Props:**
```ts
{
  date: Date
  entry: SleepEntry
  quality?: 'poor' | 'fair' | 'good' | 'excellent'
}
```
**Usage:** Sleep history list, weekly progress
**Layout:**
- Date: `text-label-md`
- Duration bar: 8px tall, `bg-[--color-blue-400]`, width proportional to hours
- Hours text: `text-header-md` (24px/700)
- Quality label: `text-body-sm` if provided
**Responsive:** On mobile shows compact version; tablet/desktop shows full details

#### 10. WeekProgressCard
**Props:**
```ts
{
  week: number
  taskDays: boolean[]         // [true, true, false, ...] length 7
  sleepDays: boolean[]
  pointsEarned: number        // 0-100
  badges: BadgeId[]
  streak: { task: number, sleep: number }
}
```
**Usage:** Home screen weekly summary, dedicated progress page
**Layout:**
- "Week N" header
- Task progress: 7 StreakDots in row
- Sleep progress: 7 StreakDots in row below
- "65 / 100 pts" right-aligned, `text-header-sm`
- Badge row (4 max visible)
**Responsive:** Mobile=stacked, tablet/desktop=2-column grid

#### 11. BadgeTile
**Props:**
```ts
{
  badge: Badge
  earned: boolean
  earnedAt?: Date
}
```
**Usage:** Badges grid page, badge showcase screens
**Layout:**
- Badge icon: 64px, centered
- Badge name: `text-subheading-md` centered below
- Status line: either earn date (if earned) or criteria text (if locked)

**Earned State:**
- Full-color icon (label-themed or gold for winners)
- bg white, `border border-[--color-border-card]`
- Text: `text-[--color-text-dark]`

**Locked State:**
- Grayscale icon: `filter: grayscale(1) opacity(0.4)`
- bg `--color-bg-surface`
- Text: `text-[--color-text-muted]`

#### 12. WebinarCard
**Props:**
```ts
{
  webinar: Webinar
  attended?: boolean
  availableDays: number[]     // Days 1-7 or 29-35
}
```
**Usage:** Home screen (if in Week 1 or Week 5), dedicated webinar page
**Layout:**
- Thumbnail placeholder (if provided)
- Title: `text-subheading-lg`
- Duration + availability window: `text-body-sm`
- CTA: "Join Live" or "Watch Replay" primary button
**States:**
- Live available: green accent
- Completed: gray accent with checkmark
- Future: disabled button

#### 13. LeaderboardRow
**Props:**
```ts
{
  rank: number
  user: { name: string, avatar?: string, points: number }
  isCurrentUser?: boolean
}
```
**Usage:** Leaderboard page (ranked list)
**Layout:**
- Rank number: `text-header-sm` (20px/700), colored by medal (gold/silver/bronze for top 3)
- Avatar: 40px circle (or initials)
- Name + points: flex column, `text-body-md` + `text-label-md`
- Current user row: bg `--color-blue-100`, border `--color-blue-400`
**Sorting:** By total_points DESC, then by tiebreaker ladder

#### 14. ScoreBreakdownCard
**Props:**
```ts
{
  taskPoints: number
  sleepPoints: number
  bonusPoints: number
  totalPoints: number
  weeklyPoints?: number       // if tracking weekly
  isCapped?: boolean
}
```
**Usage:** Home screen, progress pages
**Collapsed State:**
- Big points number + "pts" label
- Progress bar (filled portion = score / max)

**Expanded State (accordion):**
- Task Points: {n} / 420
- Sleep Points: {n} / 210
- Bonus Points: {n} / 150
- Divider
- Total: {n} / 600
- If capped: "Weekly limit reached" label

#### 15. HRAScoreDisplay
**Props:**
```ts
{
  sleepScore: number          // 0-12
  stressScore: number
  sleepPercent: number        // 0-100
  stressPercent: number
  assignedLabel: WellnessLabel
  showAnimation?: boolean
}
```
**Usage:** HRA results page (Day 1 and Day 42)
**Layout:**
- Two ProgressRings side-by-side: Sleep (blue) + Stress (orange)
- Each 96px diameter, 8px stroke
- Below each ring: category + percentage text
- Label reveal card below (label-themed bg, icon + description)
**Animation:** Ring fills on mount if `showAnimation=true`, 700ms each

---

### Tier 3: Section Organisms (6)

#### 16. TodayTaskSection
**Props:**
```ts
{
  task: DailyTask
  isDone: boolean
  onMarkDone: () => void
  isSubmitting?: boolean
}
```
**Usage:** Home page, primary focus area
**Composition:** TaskCard (with "Today's Task" header label)
**Styling:** Highest visual priority, full-width

#### 17. TodayStreakSection
**Props:**
```ts
{
  week: number
  taskDays: boolean[]
  sleepDays: boolean[]
  pointsThisWeek: number
}
```
**Usage:** Home page, secondary info area
**Layout:**
- "This Week" header
- Two rows of 7 StreakDots: "Task Progress" + "Sleep Progress"
- Points badge right-aligned

#### 18. JourneyMapGrid
**Props:**
```ts
{
  days: DailyRecord[]         // 42 items
  currentDay: number
  onDayClick: (day: number) => void
}
```
**Usage:** Journey map page (dedicated), journey preview (onboarding)
**Layout:**
- 6 rows × 7 cols grid of StreakDots
- Week labels on left (Wk 1 through Wk 6)
- Day numbers inside dots
- Tappable: opens day detail for completed days, or today's screen if today
**Responsive:** On tablet/desktop, grid size increases proportionally

#### 19. SleepTrendChart
**Props:**
```ts
{
  sleepData: Array<{ day: number; duration: number }>
  weeklyAverages: Array<{ week: number; avg: number }>
  goalDuration?: number       // e.g. 8 hours
}
```
**Usage:** Sleep trend page (Day 42 results)
**Implementation:** Pure SVG/Canvas, no external charting lib
**Layout:**
- SVG chart area: 300px height, full width minus 32px margins
- X-axis: Week 1 through Week 6 labels
- Y-axis: 0-10h range, 2h tick marks
- Line: `--color-blue-400`, 2px stroke, smooth bezier
- Area fill: `--color-blue-100` opacity 0.4
- Data points: 8px circle, `--color-blue-400`, tooltip on tap
- Average line: dashed `--color-gray-300`
- Below chart: weekly average table

#### 20. PersonalPlaybookSection
**Props:**
```ts
{
  label: WellnessLabel
  habitsThatWorked: string[]
  recommendedNext: string
  personalizationScore: number // 0-100
}
```
**Usage:** Personal playbook page (Day 42)
**Layout:**
- Intro paragraph: "Here's what we learned about your wellness..."
- "Habits That Worked" section: 3-5 cards with label-themed icons
- "Your Next Challenge" section: recommended next program
- "Personalization Score" gauge: how tailored the program was to their profile

#### 21. BadgesGridSection
**Props:**
```ts
{
  badges: Badge[]
  userBadges: BadgeId[]       // earned IDs
}
```
**Usage:** Badges page
**Layout:**
- Grid: 3 columns on mobile, 4 on tablet, 5 on desktop
- BadgeTile components
- Filter tabs (optional): "All" / "Earned" / "Locked"

---

### Tier 4: Layout Shells (3)

#### 22. ChallengeShell
**Usage:** Wraps all Phase 2 (active journey) pages
**Structure:**
- App bar (top): app logo / "Reset to Rest" title, user avatar (optional)
- Content area: full height minus nav
- Bottom tab navigation (fixed):
  - Today: `Sun` icon + label
  - Journey: `Map` icon + label
  - Badges: `Award` icon + label
  - Me: `User` icon + label
**Active Tab Styling:**
- Icon + label: `text-[--color-blue-400]`
- Inactive: `text-[--color-gray-300]`
**Nav Height:** 56px, safe area bottom padding on iOS

#### 23. HRAShell
**Usage:** Wraps HRA question flow (intro → 8 questions → results)
**Structure:**
- Back arrow button (44px touch): ghost variant
- Step indicator: "Q3 of 8" right-aligned, `text-label-md`
- Linear progress bar: full width, fills to current step %
- Content area (scrollable)
**Progress Bar:** height 4px, `bg-[--color-blue-100]`, fill `bg-[--color-blue-400]`, smooth transition

#### 24. ResultsShell
**Usage:** Wraps Day 42 completion screens (retake → trend → playbook → final)
**Structure:**
- Large "Day 42" hero header
- Content scrollable below
- Share button (sticky bottom)
- No nav bar (end-of-journey state)

---

### Tier 5: Page Components (19)

1. **ChallengeIntroPage** — Hero + challenge description + CTA
2. **HRAIntroPage** — Assessment explanation + time estimate
3. **HRAQuestionPage** — Question + 4 options + auto-advance
4. **HRAProcessingPage** — Loading animation + "calculating profile..."
5. **HRAResultsPage** — Score reveal + label + personalized explanation
6. **JourneyPreviewPage** — 6-week task list preview + scoring explainer
7. **HomePage** — Today's task + sleep log + weekly progress (most-visited)
8. **TaskDetailPage** — Full task description + off-app instructions + mark-done
9. **SleepLogPage** — Wearable sync OR manual entry
10. **SleepHistoryPage** — Past 42 entries, filterable by week
11. **WeeklyProgressPage** — Week N detail: task/sleep dots + badges + points
12. **LeaderboardPage** — Ranked list of all participants
13. **BadgesPage** — Grid of all 11 badges (earned + locked)
14. **WebinarPage** — Webinar detail + join/replay CTA
15. **JourneyMapPage** — 42-day visual timeline (6×7 grid)
16. **FaceScanPage** — Biometric capture instruction (Day 42)
17. **SleepTrendPage** — 6-week sleep chart visualization
18. **PersonalPlaybookPage** — Habits to keep + next challenge recommendation
19. **FinalResultsPage** — Winner badge reveal + share + restart option

---

## Design Tokens Used

### Color Tokens

| Category | Token | Value | Usage |
|---|---|---|---|
| **Primary Blue** | `--color-blue-400` | #005DAC | Sleep Debt focus, primary CTAs, active states |
| | `--color-blue-100` | #F0F9FF | Sleep Debt backgrounds, hover states |
| | `--color-blue-200` | #C9E2F8 | Sleep Debt borders |
| | `--color-blue-500` | #00437A | Sleep Debt text |
| **Secondary Orange** | `--color-orange-400` | #FF5500 | Stress Load focus, accent elements |
| | `--color-orange-100` | #FFEEE5 | Stress Load backgrounds |
| | `--color-orange-500` | #CC4400 | Stress Load text |
| **Tertiary Green** | `--color-green-400` | #64A70B | Balanced focus, success states |
| | `--color-green-100` | #E8FCCF | Balanced backgrounds |
| | `--color-green-600` | #3C6407 | Balanced text |
| **Semantic** | `--color-bg-page` | #FFFFFF | Page background |
| | `--color-bg-card` | #FFFFFF | Card background |
| | `--color-bg-surface` | #EFF2F4 | Surface / inactive areas |
| | `--color-border-card` | #EFF2F4 | Card borders |
| | `--color-border-divider` | #F2F2F2 | Dividers |
| | `--color-border-input` | #D2DAE0 | Input borders |
| | `--color-border-input-focus` | #005DAC | Input focus state |
| | `--color-text-dark` | #2B2B2B | Primary headings |
| | `--color-text-default` | #575756 | Body text |
| | `--color-text-muted` | #B3B3B3 | Disabled / muted text |
| | `--color-text-primary` | #005DAC | Links / primary text |
| **Gray Scale** | `--color-gray-100` | #F2F2F2 | Missed states |
| | `--color-gray-200` | #DADADA | Inactive elements |
| | `--color-gray-300` | #B3B3B3 | Borders / muted icons |
| | `--color-gray-400` | #575756 | Secondary text |
| | `--color-gray-500` | #2B2B2B | Primary text |
| **Blush Gray** | `--color-blush-gray-100` | #EFF2F4 | Future states, subtle bg |

### Typography Tokens

| Token | Size | Weight | Line-height | Usage |
|---|---|---|---|---|
| `text-display-lg` | 56px | 500 | 1.3 | Challenge hero |
| `text-display-md` | 44px | 700 | 1.2 | HRA score big numbers |
| `text-header-lg` | 32px | 700 | 1.2 | Page titles |
| `text-header-md` | 24px | 700 | 1.2 | Sleep duration, section headers |
| `text-header-sm` | 20px | 600 | 1.2 | Question text, card titles |
| `text-header-xs` | 18px | 600 | 1.2 | Subheader |
| `text-subheading-lg` | 16px | 600 | 1.25 | Task names, list items |
| `text-subheading-md` | 14px | 600 | 1.25 | Badge names, labels |
| `text-subheading-sm` | 12px | 600 | 1.25 | Section headers (UPPERCASE) |
| `text-body-lg` | 16px | 400 | 1.3 | Option text, descriptions |
| `text-body-md` | 14px | 400 | 1.3 | Body copy |
| `text-body-sm` | 12px | 400 | 1.3 | Secondary text |
| `text-label-lg` | 14px | 500 | 1.3 | Score chips, badges |
| `text-label-md` | 12px | 500 | 1.3 | Category labels |
| `text-label-sm` | 10px | 500 | 1.3 | Tags, small labels |
| `--font-family-sans` | Rubik | - | - | All text |

### Spacing Tokens

| Token | Value | Usage |
|---|---|---|
| `--screen-margin` | 16px | Horizontal padding on all screens |
| `--card-gap` | 12px | Gap between cards in a list |
| `--section-gap` | 24px | Gap between sections |
| `--spacing-xs` | 4px | Tight spacing (rarely used) |
| `--spacing-sm` | 8px | Compact padding (radio + text) |
| `--spacing-md` | 12px | Standard padding |
| `--spacing-lg` | 16px | Comfortable padding |
| `--spacing-xl` | 24px | Section spacing |
| `--spacing-2xl` | 32px | Large section spacing |

### Border Radius Tokens

| Token | Value | Usage |
|---|---|---|
| `--radius-xs` | 4px | Tags, chips |
| `--radius-sm` | 8px | Inputs, buttons, cards |
| `--radius-md` | 12px | Listing cards, bottom sheets |
| `--radius-lg` | 16px | Avatars, rounded elements |
| `--radius-full` | 9999px | Circular elements, StreakDots |

### Shadow Tokens

| Token | Usage |
|---|---|
| `--shadow-elevation-1` | Card shadows |
| `--shadow-elevation-2` | Dropdown shadows |
| `--shadow-elevation-3` | Bottom sheet / modal shadows |

---

## Label Theme Mapping

Each component that is "label-aware" receives a `LabelTheme` object:

```typescript
type LabelTheme = {
  label: WellnessLabel
  displayName: string         // "Sleep Debt" | "Stress Load" | "Balanced"
  colorPrimary: string        // CSS var, e.g. '--color-blue-400'
  colorBg: string             // e.g. '--color-blue-100'
  colorText: string           // e.g. '--color-blue-500'
  colorBorder: string         // e.g. '--color-blue-200'
  colorIcon: string
}

const LABEL_THEMES = {
  SLEEP_DEBT: {
    label: 'SLEEP_DEBT',
    displayName: 'Sleep Debt',
    colorPrimary: '--color-blue-400',
    colorBg: '--color-blue-100',
    colorText: '--color-blue-500',
    colorBorder: '--color-blue-200',
    colorIcon: '--color-icon-primary'
  },
  STRESS_LOAD: {
    label: 'STRESS_LOAD',
    displayName: 'Stress Load',
    colorPrimary: '--color-orange-400',
    colorBg: '--color-orange-100',
    colorText: '--color-orange-500',
    colorBorder: '--color-orange-200',
    colorIcon: '--color-icon-secondary-orange'
  },
  BALANCED: {
    label: 'BALANCED',
    displayName: 'Balanced',
    colorPrimary: '--color-green-400',
    colorBg: '--color-green-100',
    colorText: '--color-green-600',
    colorBorder: '--color-green-200',
    colorIcon: '--color-icon-success'
  }
}
```

---

## Interaction Patterns

### Pattern 1: HRA Question Flow

**User Journey:**
1. User lands on HRA intro, reads explanation, taps "Begin Assessment"
2. Question 1 screen: question text + 4 radio options
3. User taps option → 200ms color transition
4. Page auto-advances to Q2 after 300ms delay
5. Progress bar fills to 12.5% (1 of 8)
6. Repeat through Q8
7. HRA processing screen (animated loading, 1-2 seconds)
8. Results screen: Sleep % + Stress % with ProgressRing animations

**Key Behaviors:**
- No Next button — selection auto-advances
- Back arrow always available (except Q1)
- Progress bar animates on each advance
- ProgressRing animates in on results screen

### Pattern 2: Mark-Done Daily Task

**User Journey:**
1. Home screen shows today's task in TaskCard
2. User reads task name + week label
3. User taps "Mark Done" button
4. Button shows 200ms loading spinner
5. TaskCard bg transitions to label color (300ms)
6. Check icon animates in
7. "+10 pts" ScoreChip floats up and fades out (400ms)
8. Button text changes to "Done Today ✓" (disabled state)
9. Streak counter increments
10. User cannot re-trigger same day

**Visual Feedback:**
- Loading: button spinner + subtle bg color shift
- Success: bright label-themed bg + check icon + points animation
- Locked: disabled button, grayed text

### Pattern 3: Sleep Log Entry

**User Journey (Manual Mode):**
1. Home screen: "Log Your Sleep" prompt card
2. User taps "Add Sleep" → opens SleepLogPage
3. User picks bedtime (e.g. 10:30 PM)
4. User picks wake time (e.g. 6:45 AM)
5. Duration auto-calculates: "8h 15m" displays in `--color-green-400`
6. User (optional) rates quality: "Felt good"
7. User taps "Log Sleep (+5 pts)"
8. Button shows spinner, then success state
9. Home screen updates: sleep card shows "8h 15m ✓"

**User Journey (Wearable Sync Mode):**
1. Home screen shows "Sleep synced from Mi Band: 8h 23m ✓"
2. User taps to view details
3. Readonly display: bedtime + wake time + duration
4. "Confirm & Log Sleep (+5 pts)" button
5. On tap, synced data is logged to system

**Key Behaviors:**
- Manual mode validates: wake > bedtime, 2h-14h range
- Wearable mode shows read-only confirmation (no manual edits)
- Duration in green indicates valid entry
- Cannot log twice same day

### Pattern 4: StreakDot Navigation

**On Home Page (Weekly Row):**
- 7 task dots + 7 sleep dots visible
- Today's dot has blue border (not filled)
- Completed days show check icon
- Missed days show gray with empty state
- User can tap completed day → opens day detail (non-interactive, read-only)
- User can tap today → focuses today's screen

**On Journey Map Page (Full 42 Days):**
- 6 × 7 grid, one dot per day
- Week labels on left (Wk 1 through Wk 6)
- Tappable: completed days open detail, today opens today's screen, future days disabled
- Visual scroll: user can scroll left/right on mobile to see all weeks

---

## Accessibility Requirements

### WCAG 2.1 AA Compliance

1. **Color Contrast:**
   - Text on colored backgrounds: use `--color-text-dark` or `--color-white` only
   - ProgressRing arcs: ensure 4.5:1 ratio with background
   - Icons on colored backgrounds: use white or sufficient color

2. **Keyboard Navigation:**
   - All interactive elements focusable (buttons, inputs, radio options)
   - Tab order: natural reading order
   - Focus indicators: visible (not removed)

3. **Semantic HTML:**
   - Use `<button>` for buttons (not divs)
   - Use `<input type="radio">` for HRA options (not custom elements)
   - Use `<input type="time">` for time pickers
   - Use `<label>` elements for all inputs

4. **ARIA:**
   - ProgressRing: `role="img" aria-label="Sleep score: 67%"`
   - StreakDot: `aria-label="Day 5: Both task and sleep completed"`
   - QuestionOption: `aria-pressed="true"` when selected
   - ScoreChip animations: `aria-live="polite"` container for "+10 pts earned"
   - Bottom nav tabs: `aria-current="page"` on active tab

5. **Focus Management:**
   - On HRA screen advance: move focus to first option of next question
   - On mark-done success: announce "+10 pts earned" to screen readers
   - On sleep log success: refocus to next action (e.g., badge view)

6. **Color Alone:**
   - StreakDot states use both color AND day number / icon
   - Error states use icon + color (not color alone)
   - Success states use check icon + color

7. **Touch Targets:**
   - All interactive elements: min 44px × 44px
   - StreakDots: 32px (smaller, acceptable in grid context with spacing)
   - QuestionOptions: 56px min height

8. **Animations:**
   - Respect `prefers-reduced-motion`: disable animations if user has set this preference
   - Animations should not auto-play; triggered only on user interaction

---

## Scoring & Points System

### Weekly Score Calculation

```
Base Points:
  task_completed_days × 10 pts = 0-70 pts
  sleep_logged_days × 5 pts = 0-35 pts
  Raw subtotal = 0-105 pts

Streak Bonuses (applied on top):
  Activity Streak (task 7/7): +15 pts
  Sleep Streak (sleep 7/7): +10 pts
  Perfect Week (both 7/7): +25 pts (replaces both above)

Weekly Formula:
  if perfect_week:
    score = min(task_pts + sleep_pts + 25, 100)
  elif activity_streak:
    score = min(task_pts + sleep_pts + 15, 100)
  elif sleep_streak:
    score = min(task_pts + sleep_pts + 10, 100)
  else:
    score = min(task_pts + sleep_pts, 100)

Weekly Cap: Always 100 pts max
Total Score: Sum of 6 weekly scores (max 600 pts)
```

### Badge System

**Streak Badges (In-Program, Unlocked During):**
1. Ignition 🚀 — 3 consecutive task days (any week)
2. On a Roll 🏃 — 7 task days in one week (perfect week)
3. Sleep Starter 😴 — 7 sleep logs in one week
4. Double Lock 🔐 — Both streaks in same week
5. Halfway Hero 🦸 — Task streak maintained Weeks 1-3
6. Iron Habit 💪 — Task streak maintained all 6 weeks (42/42)
7. Deep Sleeper 🌙 — Sleep logged all 42 days (42/42)

**Winner Badges (Revealed on Day 42):**
8. Champion 🥇 — 541-600 pts (≥90%)
9. Runner-Up 🥈 — 481-540 pts (≥80%)
10. 3rd Place 🥉 — 421-480 pts (≥70%)
11. Honourable Mention ⭐ — 360-420 pts (≥60%)

---

## HRA Scoring & Label Assignment

### Calculation

```
Sleep Score = sum(Q1, Q2, Q3, Q4)         // 0-12
Stress Score = sum(Q5, Q6, Q7, Q8)        // 0-12

Sleep % = (Sleep Score / 12) × 100
Stress % = (Stress Score / 12) × 100

Label Assignment Logic:
  if sleep% >= 50 AND sleep% >= stress%  → SLEEP_DEBT
  if stress% >= 50 AND stress% > sleep%  → STRESS_LOAD
  if sleep% < 45 AND stress% < 45        → BALANCED
  (edge cases handled by taking higher of the two)
```

### Personalization

Once label is assigned:
- **Sleep Debt:** 6 weeks focus on Evening Shutdown (yellow light → night mode → hot shower → journaling → meditation → full stack)
- **Stress Load:** 6 weeks focus on 2:25pm Reset (music → walk → neck release → comfort content → silence sit → personal stack)
- **Balanced:** 6 weeks focus on habit lock-in (reading → stretching → yoga → morning+evening stillness → free journaling → personal routine)

---

## Build Sequence Recommendation

### Phase A: Foundation (Types + Data + Utils)
1. Define all TypeScript types (label.ts, challenge.ts, badge.ts, hra.ts)
2. Create static data (questions.ts, tasks.ts, badges.ts, webinars.ts)
3. Implement pure scoring utilities (no side effects)
4. Create HRA computation functions

### Phase B: Primitives + Shells
5. Build 5 primitive components (ProgressRing, ScoreChip, LabelBadge, StreakDot, QuestionOption)
6. Build 3 shell layouts (ChallengeShell, HRAShell, ResultsShell)

### Phase C: HRA Flow
7. Build composite components: HRAQuestionCard, HRAScoreDisplay
8. Implement HRA pages: Intro → Question → Processing → Results
9. Create useHRAFlow hook

### Phase D: Daily Loop
10. Build composite components: TaskCard, SleepEntryForm, WeekProgressCard, WebinarCard
11. Build section components: TodayTaskSection, TodayStreakSection
12. Implement pages: Home, TaskDetail, SleepLog
13. Create hooks: useDailyRecord, useSleepLog

### Phase E: Journey + Badges
14. Build components: JourneyMapGrid, BadgeTile, BadgesGridSection
15. Implement pages: JourneyMap, Badges, WeeklyProgress

### Phase F: Completion
16. Build components: SleepTrendChart, PersonalPlaybookSection, LeaderboardRow
17. Implement pages: SleepTrend, PersonalPlaybook, FinalResults

---

## Figma Design Handoff

After this FEATURE_DESIGN.md is approved:

1. Use `/stitch-design` with this specification
2. Generate high-fidelity mockups for:
   - **Mobile Web (375px):** All 19 screens in single-column layout
   - **Desktop Web (1024px+):** Selected key screens (Home, HRA Results, Journey Map) in responsive layout
3. Reference design: https://www.bajajfinservhealth.in/ (visual style, typography, spacing)
4. Map Figma components to codebase via Code Connect
5. Export token variables for implementation

---

## Design System Compliance Checklist

- [x] All colors use `--color-*` tokens (no hardcoded hex)
- [x] All spacing uses `--spacing-*` or Tailwind 4px base scale
- [x] All typography uses `text-*` utility classes or `--font-size-*` tokens
- [x] All border radius uses `--radius-*` tokens
- [x] All shadows use `--shadow-elevation-*` tokens
- [x] Touch targets min 44px × 44px
- [x] Responsive breakpoints: 375px, 768px, 1024px+
- [x] Mobile-first approach (default styles for 375px)
- [x] No absolute positioning (flex/grid only)
- [x] No inline styles (all Tailwind classes)
- [x] Component reuse (Button, inputs use shared primitives)
- [x] WCAG 2.1 AA accessibility compliance

---

*Generated: 2026-04-17*  
*Ready for Stitch/Figma generation*
