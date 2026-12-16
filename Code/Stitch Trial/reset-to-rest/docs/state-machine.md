# State Machines — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27
**References:** PRD-reset-to-rest.md, user-flow-diagram.md

---

## Notation

```
[STATE]          A distinct mode the UI can be in
EVENT            Something that triggers a transition
→                Transition
[guard]          Condition that must be true for transition to fire
{action}         Side effect that runs during a transition
//               Comment
```

---

## State Machine 1 — Daily Check-in Card

**Scope:** The card on the home screen that an employee interacts with each day (Days 1–42).
**One instance per employee per calendar day.**
**Resets to IDLE at 2:01 AM local time each day** (after the backdating window closes).

---

### States

| State | Description | Card UI |
|-------|-------------|---------|
| `IDLE` | Day N started, card not yet touched | Task card active, sleep log section visible but secondary |
| `DAY_1_SLEEP_EXEMPT` | Day 1 only — no sleep to log from last night | Task card active; sleep log section shows "Come back tomorrow" |
| `TASK_PENDING` | App opened, task not yet marked done | "Mark done" CTA prominent; sleep log greyed below |
| `SLEEP_LOG_PENDING` | Task marked done, sleep log not yet submitted | Sleep log fields active; task shows ✓ |
| `COMPLETE` | Both actions done for today | Card greyed out "Done ✓"; points and streak updated |
| `AT_RISK` | 8 PM passed, check-in not done | Card unchanged visually; push/email sent |
| `GRACE_PERIOD` | Missed yesterday; grace applies; streak preserved | Recovery screen: "You missed yesterday. Your streak is safe — for now." |
| `STREAK_BROKEN` | Missed 2+ days (or 1 day with grace already used) | Recovery screen: "You missed a few days. That's okay." Streak = 0 |
| `PROGRAM_COMPLETE` | Day 42 check-in done | Card: "Day 42 ✓ — Program complete." Frozen, read-only |

---

### Events

| Event | Trigger |
|-------|---------|
| `APP_OPEN` | Employee opens the app |
| `TAP_TASK_DONE` | Employee taps "Mark done" on the task card |
| `SUBMIT_SLEEP_LOG` | Employee completes all sleep log fields and taps "Done" |
| `TAP_SKIP_SLEEP_LOG` | Employee skips sleep log (only valid on Day 1) |
| `CLOCK_8PM` | System clock: 8:00 PM local time reached |
| `CLOCK_MIDNIGHT` | System clock: 00:00 local time reached |
| `CLOCK_2AM` | System clock: 02:00 AM local time reached (backdating window closes) |
| `TAP_IM_BACK` | Employee taps "I'm back — let's go" on grace period screen |
| `TAP_START_TODAY` | Employee taps "Start today's check-in" on streak break screen |
| `DAY_42_COMPLETE` | Both actions done on Day 42 |

---

### Guards

| Guard | Condition |
|-------|-----------|
| `isDay1` | `program_day === 1` |
| `isDay42` | `program_day === 42` |
| `isDaysMissed(n)` | `(today – last_checkin_day) – 1 === n` |
| `isGraceAvailable` | `grace_period_used === false` |
| `isGraceUsed` | `grace_period_used === true` |
| `isBefore2AM` | `local_time < 02:00` |
| `isSleepLogComplete` | bedtime + wake_time + quality_rating all entered |
| `isDualActionComplete` | `task_complete === true AND sleep_log_complete === true` |

---

### Transitions

```
// ─── ENTRY: New day begins ─────────────────────────────────────────────────

[IDLE]
  on APP_OPEN
    [isDay1] → [DAY_1_SLEEP_EXEMPT]
               {show sleep log as "Come back tomorrow"}
    [!isDay1, isDaysMissed(0)] → [TASK_PENDING]
    [!isDay1, isDaysMissed(1), isGraceAvailable] → [GRACE_PERIOD]
               {log grace_period_triggered}
    [!isDay1, isDaysMissed(1), isGraceUsed] → [STREAK_BROKEN]
               {reset streak = 0}
    [!isDay1, isDaysMissed(≥2)] → [STREAK_BROKEN]
               {reset streak = 0}

// ─── DAY 1 SPECIAL CASE ────────────────────────────────────────────────────

[DAY_1_SLEEP_EXEMPT]
  on TAP_TASK_DONE → [COMPLETE]
    {record task_complete = true}
    {record sleep_log_complete = true  // auto-exempt on Day 1}
    {award points (task only; sleep log exempt)}
    {update streak counter → 1}
    {check badge triggers}

// ─── GRACE PERIOD RECOVERY ─────────────────────────────────────────────────

[GRACE_PERIOD]
  on TAP_IM_BACK → [TASK_PENDING]
    {set grace_period_used = true}
    {streak preserved at previous value}
    // employee proceeds to today's check-in normally

// ─── STREAK BREAK RECOVERY ─────────────────────────────────────────────────

[STREAK_BROKEN]
  on TAP_START_TODAY → [TASK_PENDING]
    // streak is already 0; employee proceeds to today's check-in

// ─── MAIN CHECK-IN LOOP ────────────────────────────────────────────────────

[TASK_PENDING]
  on TAP_TASK_DONE → [SLEEP_LOG_PENDING]
    {record task_complete = true, timestamp}
    {award task points — subject to 100/week cap check}
    {activate sleep log fields}

[SLEEP_LOG_PENDING]
  on SUBMIT_SLEEP_LOG [isSleepLogComplete] → [COMPLETE]
    {record bedtime, wake_time, quality_rating}
    {award sleep log points — subject to 100/week cap check}
    {update streak counter}
    {check badge triggers}
    [isDay42] → [PROGRAM_COMPLETE]
    {fire confirmation screen}

  on SUBMIT_SLEEP_LOG [!isSleepLogComplete]
    // guard fails — highlight incomplete fields, stay in SLEEP_LOG_PENDING

// ─── AT-RISK PATH ──────────────────────────────────────────────────────────

[TASK_PENDING] or [SLEEP_LOG_PENDING]
  on CLOCK_8PM
    {send push: "Don't lose your [N]-day streak — a few hours left"}
    // if push_enabled = false: {send email instead}
    // card state unchanged — CLOCK_8PM is a side effect, not a state change

  on CLOCK_MIDNIGHT [isBefore2AM = false]
    → [AT_RISK]
    // internal state only; card appears unchanged to user
    // backdating window: if employee opens app before 2 AM → still [TASK_PENDING]

[AT_RISK]
  on APP_OPEN [isBefore2AM] → [TASK_PENDING]
    // employee can still complete last night's log before 2 AM
  on CLOCK_2AM → [IDLE]
    // day officially missed; streak evaluation runs at next APP_OPEN

// ─── COMPLETE / PROGRAM END ────────────────────────────────────────────────

[COMPLETE]
  // terminal state for today
  // no transitions until CLOCK_2AM resets card to IDLE for Day N+1
  on APP_OPEN → stays [COMPLETE]
    {show "Done ✓" card; streak and points visible}

[PROGRAM_COMPLETE]
  // terminal state for entire program
  // all future APP_OPEN events render read-only card
  on APP_OPEN → stays [PROGRAM_COMPLETE]
    {show "Day 42 ✓ — Program complete" card}
```

---

### Impossible States (explicitly prevented)

| Impossible state | How it's prevented |
|------------------|--------------------|
| `SLEEP_LOG_PENDING` before `TASK_PENDING` | Sleep log fields inactive until `TAP_TASK_DONE` fires |
| `GRACE_PERIOD` and `STREAK_BROKEN` simultaneously | Transition guard: `isGraceAvailable` / `isGraceUsed` are mutually exclusive |
| `GRACE_PERIOD` triggered twice in one program | `grace_period_used` flag is permanent once set |
| `COMPLETE` while sleep log fields are empty | `isSleepLogComplete` guard on `SUBMIT_SLEEP_LOG` |
| Backdating beyond 2 AM | `CLOCK_2AM` closes the window; `AT_RISK → IDLE` transition resets |
| Sleep log required on Day 1 | `DAY_1_SLEEP_EXEMPT` is its own state with auto-exempt logic |

---

### Day 1 State Diagram

```
( Program start )
  ↓
[IDLE]
  ↓ APP_OPEN [isDay1]
[DAY_1_SLEEP_EXEMPT]
  ↓ TAP_TASK_DONE
[COMPLETE] ←─── terminal for Day 1
```

### Normal Day State Diagram (Days 2–41)

```
( 2:01 AM — card resets )
  ↓
[IDLE]
  ↓ APP_OPEN [isDaysMissed(0)]
[TASK_PENDING] ←──────────────── re-entry from GRACE or BREAK recovery
  ↓ TAP_TASK_DONE
[SLEEP_LOG_PENDING]
  ↓ SUBMIT_SLEEP_LOG [isSleepLogComplete]
[COMPLETE] ←─── terminal for today

// Parallel at-risk path (does not change card state):
[TASK_PENDING or SLEEP_LOG_PENDING]
  ↓ CLOCK_8PM
  {push / email sent}   ← side effect only
  ↓ CLOCK_MIDNIGHT
[AT_RISK]
  ↓ APP_OPEN [isBefore2AM]     → back to [TASK_PENDING]
  ↓ CLOCK_2AM                 → [IDLE] (day missed; streak evaluated on next APP_OPEN)
```

### Missed Day State Diagram

```
[IDLE]
  ↓ APP_OPEN [isDaysMissed(1), isGraceAvailable]
[GRACE_PERIOD]
  ↓ TAP_IM_BACK
[TASK_PENDING] → ... → [COMPLETE]

[IDLE]
  ↓ APP_OPEN [isDaysMissed(1), isGraceUsed]  OR  [isDaysMissed(≥2)]
[STREAK_BROKEN]
  ↓ TAP_START_TODAY
[TASK_PENDING] → ... → [COMPLETE]
```

---

## State Machine 2 — Streak Counter

**Scope:** The streak integer displayed on the home screen and check-in card. One instance per employee for the entire program.
**The streak counter is a derived value updated by check-in completion events, not a standalone UI component with its own interaction.**

---

### States

| State | streak_count | Description |
|-------|-------------|-------------|
| `NO_STREAK` | 0 | Day 0, or after a streak break |
| `ACTIVE` | 1–6 | Consecutive days building |
| `MILESTONE` | 7, 14, 21, or 42 | Milestone reached — badge trigger fires |
| `AT_RISK` | any | 8 PM passed, today's check-in not yet done |
| `GRACE_ACTIVE` | preserved | 1 missed day; grace applied; counter unchanged |
| `BROKEN` | 0 | Reset — grace not available or missed 2+ days |
| `FROZEN` | final value | Program complete; counter locked |

---

### Events

| Event | Trigger |
|-------|---------|
| `CHECK_IN_COMPLETE` | Dual-action done (task + sleep log) for today |
| `CLOCK_8PM` | 8:00 PM local time, check-in not done |
| `CLOCK_MIDNIGHT` | Midnight, check-in not done |
| `CLOCK_2AM` | 2 AM — backdating window closes |
| `GRACE_APPLIED` | System applies grace period (1 day missed, grace available) |
| `PROGRAM_COMPLETE` | Day 42 check-in complete |

---

### Guards

| Guard | Condition |
|-------|-----------|
| `isMilestone` | `streak_count ∈ {7, 14, 21, 42}` |
| `isGraceAvailable` | `grace_period_used === false` |
| `isGraceUsed` | `grace_period_used === true` |
| `isDaysMissed(n)` | days since last check-in – 1 === n |

---

### Transitions

```
[NO_STREAK]
  on CHECK_IN_COMPLETE
    {streak_count += 1}
    [isMilestone] → [MILESTONE]
    [!isMilestone] → [ACTIVE]

[ACTIVE]
  on CHECK_IN_COMPLETE
    {streak_count += 1}
    [isMilestone] → [MILESTONE]
                    {fire badge trigger for streak_count}
                    {if streak_count === 7: award +5 pts streak bonus
                     (outside 100/week cap)}
    [!isMilestone] → [ACTIVE]  // self-transition; counter increments

  on CLOCK_8PM → [AT_RISK]
    {fire push: "Don't lose your [N]-day streak"}
    // if push_enabled = false → {fire email}

  on CLOCK_MIDNIGHT [isDaysMissed(1), isGraceAvailable]
    → [GRACE_ACTIVE]
    {grace_period_used = true}
    {streak_count unchanged}

  on CLOCK_MIDNIGHT [isDaysMissed(1), isGraceUsed]
    → [BROKEN]
    {streak_count = 0}

  on CLOCK_MIDNIGHT [isDaysMissed(≥2)]
    → [BROKEN]
    {streak_count = 0}

  on CLOCK_2AM [check-in not done]
    → [BROKEN]
    {streak_count = 0}

[MILESTONE]
  // MILESTONE is a transient state — immediately resolves to ACTIVE
  // after badge trigger fires
  on BADGE_TRIGGER_FIRED → [ACTIVE]
  // same AT_RISK and BROKEN transitions as [ACTIVE] apply

[AT_RISK]
  on CHECK_IN_COMPLETE → [ACTIVE] or [MILESTONE]
    {streak_count += 1}
    // employee checked in before midnight — streak continues
  on CLOCK_MIDNIGHT → evaluate grace / break (same as ACTIVE above)

[GRACE_ACTIVE]
  // streak preserved; today's check-in is available
  on CHECK_IN_COMPLETE
    {streak_count += 1}
    [isMilestone] → [MILESTONE]
    [!isMilestone] → [ACTIVE]
  on CLOCK_MIDNIGHT [check-in not done]
    → [BROKEN]
    {streak_count = 0}
    // grace was applied yesterday; missing today triggers break

[BROKEN]
  on CHECK_IN_COMPLETE
    {streak_count = 1}  // new streak starts at 1
    → [ACTIVE]

[FROZEN]
  // No transitions. Read-only display.
  // Entered when PROGRAM_COMPLETE event fires on Day 42.
```

---

### Streak State Diagram

```
( Program Day 1 )
      ↓
[NO_STREAK] ──── CHECK_IN_COMPLETE ──→ [ACTIVE (1)]
                                            │
                                   CHECK_IN_COMPLETE
                                   (streak 2, 3, 4, 5, 6)
                                            │
                                            ↓
                                   [ACTIVE (N)] ──── CHECK_IN_COMPLETE ──→ [MILESTONE]
                                       │  ↑              (at 7, 14, 21, 42)      │
                               CLOCK_8PM  │                                       │
                                       │  └───── BADGE_TRIGGER_FIRED ────────────┘
                                       ↓
                                   [AT_RISK]
                                       │
                          ┌────────────┴────────────┐
                  CHECK_IN_COMPLETE           CLOCK_MIDNIGHT
                  (before midnight)                 │
                          │               ┌─────────┴──────────┐
                          ↓         isGraceAvailable    isGraceUsed / isDaysMissed(≥2)
                      [ACTIVE]            │                     │
                                          ↓                     ↓
                                   [GRACE_ACTIVE]          [BROKEN]
                                          │                     │
                              CHECK_IN_COMPLETE         CHECK_IN_COMPLETE
                                          │                     │
                                          ↓                     ↓
                                      [ACTIVE]            [ACTIVE (1)]
                                                          (new streak)

( Day 42 CHECK_IN_COMPLETE )
      ↓
[FROZEN] ←── terminal
```

---

### Streak Bonus Rule

```
When [MILESTONE] fires at streak_count = 7:
  {award +5 pts}
  // This bonus is outside the 100/week cap.
  // It fires once per program (only the 7-day milestone carries the bonus).
  // The 14, 21, and 42-day milestones trigger badge only — no additional pts.
```

---

## State Machine 3 — Badge

**Scope:** Each badge is an independent instance of this state machine.
**There are 8 badges total:**

| Badge | Type | Trigger condition |
|-------|------|-------------------|
| `7-Day Streak` | Streak | streak_count reaches 7 |
| `14-Day Streak` | Streak | streak_count reaches 14 |
| `21-Day Streak` | Streak | streak_count reaches 21 |
| `42-Day Streak` | Streak | streak_count reaches 42 (program complete) |
| `Week 1 Complete` | Milestone | dual-action done on Day 7 |
| `Webinar Attended` | Milestone | webinar_cta_tapped = true on Day 5 or Day 33 |
| `Perfect Week` | Milestone | 7 consecutive dual-action completions in any calendar week |
| `Day 42 Retake` | Milestone | Day 42 HRA retake submitted |

---

### States

| State | Description | UI |
|-------|-------------|-----|
| `LOCKED` | Trigger condition not yet met | Greyscale icon + lock symbol in badge collection |
| `UNLOCKED` | Trigger just fired — animation pending | Full-colour badge; overlay animation playing |
| `COLLECTED` | Animation seen / dismissed | Full-colour icon in badge collection; no animation |
| `SHARED` | Employee shared badge via native share sheet | Same as COLLECTED; share button no longer pulsing |

---

### Events

| Event | Trigger |
|-------|---------|
| `TRIGGER_MET` | Badge-specific condition satisfied (see table above) |
| `ANIMATION_COMPLETE` | Unlock overlay auto-dismissed (2-second auto) or tapped to dismiss |
| `TAP_SHARE` | Employee taps share button on badge detail screen |
| `SHARE_DISMISSED` | Native share sheet dismissed (sent or cancelled) |

---

### Guards

| Guard | Condition |
|-------|-----------|
| `isTriggerMet` | Badge-specific condition evaluated at check-in completion |
| `isAnimationSeen` | `animation_seen === true` for this badge instance |

---

### Transitions

```
[LOCKED]
  on TRIGGER_MET [isTriggerMet] → [UNLOCKED]
    {play badge unlock animation (scale + glow + confetti, 1.5s)}
    {queue badge for display in check-in confirmation flow}
    {log badge_earned event, badge_id, timestamp}

[UNLOCKED]
  // Displayed as overlay after check-in confirmation screen
  on ANIMATION_COMPLETE → [COLLECTED]
    {set animation_seen = true}
    {badge visible in collection at full colour}
  on TAP_DISMISS → [COLLECTED]
    {same as ANIMATION_COMPLETE}

[COLLECTED]
  on TAP_SHARE → [SHARED]
    {open native share sheet with badge image + text}
  // COLLECTED is stable — no automatic transitions

[SHARED]
  on SHARE_DISMISSED → stays [SHARED]
  // SHARED is terminal — sharing again opens share sheet but state doesn't change
```

---

### Multiple Badges in One Day

```
{ System: at check-in completion, evaluate all badge triggers }
{ badges_earned_today = [badge_A, badge_B, ...] }

if badges_earned_today.length === 0:
  → standard confirmation screen (no badge overlay)

if badges_earned_today.length === 1:
  → confirmation screen → badge overlay → [COLLECTED]

if badges_earned_today.length >= 2:
  → confirmation screen
  → badge overlay for badge_A → [COLLECTED]
    → employee dismisses → badge overlay for badge_B → [COLLECTED]
  // cap at 2 sequential overlays even if 3+ triggered simultaneously
  // any additional badges go directly to [COLLECTED] (visible in collection)
```

---

### Badge State Diagram

```
[LOCKED]
    │
    │  TRIGGER_MET
    │  {play animation}
    ↓
[UNLOCKED]
    │
    │  ANIMATION_COMPLETE / TAP_DISMISS
    │  {mark animation_seen}
    ↓
[COLLECTED] ──── TAP_SHARE ──→ [SHARED]
    ↑                               │
    │                     SHARE_DISMISSED
    │                               │
    └───────────────────────────────┘
         (stays SHARED; no regression)
```

---

## Cross-Machine Dependencies

| Interaction | From | To | Mechanism |
|-------------|------|----|-----------|
| Check-in complete → streak increments | Check-in Card `COMPLETE` | Streak Counter `CHECK_IN_COMPLETE` event | Event fired on card `COMPLETE` transition |
| Streak milestone → badge trigger | Streak Counter `MILESTONE` | Badge `TRIGGER_MET` event | Streak fires badge trigger on milestone transition |
| Badge trigger → unlock overlay | Badge `UNLOCKED` | Check-in Card confirmation flow | Badge queue injected into card confirmation screen |
| 7-day streak → bonus points | Streak Counter `MILESTONE` at count=7 | Points ledger | Points awarded on milestone transition, outside weekly cap |
| Grace applied → streak unchanged | Check-in Card `GRACE_PERIOD` | Streak Counter `GRACE_ACTIVE` | Grace flag shared between both machines |
| Streak broken → streak resets | Check-in Card `STREAK_BROKEN` | Streak Counter `BROKEN` | Streak reset event co-fires with card break state |
| Day 42 complete → all frozen | Check-in Card `PROGRAM_COMPLETE` | Streak Counter `FROZEN`, Badge `COLLECTED` | Program complete event broadcasts to all machines |

---

## Shared State Variables

These variables are persisted per employee and read by multiple state machines:

```
grace_period_used: boolean       // written by Streak SM; read by Check-in Card SM
streak_count: integer            // written by Streak SM; read by Check-in Card and Badge SM
push_enabled: boolean            // written at onboarding; read by Streak SM (for fallback)
program_day: integer             // written by system clock; read by all SMs
last_checkin_day: integer        // written by Check-in Card SM; read by Streak SM
animation_seen[badge_id]: bool   // written by Badge SM; read by Badge SM
```

---

## Impossible States — All Machines

| Impossible state | Machine | Prevention |
|------------------|---------|------------|
| Grace period fires twice | Streak | `grace_period_used` is a one-way flag; guard blocks second grace |
| Streak increments without dual-action | Streak | `CHECK_IN_COMPLETE` only fires when both task and sleep log done |
| Badge `UNLOCKED` without animation | Badge | `UNLOCKED` → `COLLECTED` transition requires `ANIMATION_COMPLETE` or `TAP_DISMISS` |
| Badge goes from `COLLECTED` back to `LOCKED` | Badge | No regression transitions defined; badge state is monotonic |
| Streak counter and grace both at 0 simultaneously | Both | `GRACE_ACTIVE` preserves streak; `BROKEN` sets streak to 0 — mutually exclusive |
| Sleep log completable before task done | Check-in Card | Sleep log fields inactive until `TAP_TASK_DONE` fires |
| Check-in possible after program complete | Check-in Card | `PROGRAM_COMPLETE` is terminal; no outgoing transitions |
| Backdated check-in after 2 AM | Check-in Card | `CLOCK_2AM` closes window; card resets to `IDLE` for new day |

---

*Save path: `/reset-to-rest/docs/state-machine.md`*
*Next: `interaction-design:feedback-patterns` — badge unlock, streak celebration, task mark-done, sleep log confirmation*
