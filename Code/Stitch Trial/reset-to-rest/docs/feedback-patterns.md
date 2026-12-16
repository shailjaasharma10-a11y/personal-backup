# Feedback Patterns — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-28
**References:** state-machine.md, user-flow-diagram.md

---

## How to Read This Document

Each pattern specifies six things:

| Field | What it defines |
|-------|----------------|
| **Trigger** | What user action or system event fires this feedback |
| **Type** | Visual / Haptic / Push / In-app notification |
| **Visual behaviour** | What happens on screen — animation, state change, layout |
| **Timing** | Duration, auto-dismiss, delay |
| **Copy direction** | Tone and content intent — final copy written in ux-writing step |
| **Accessibility** | Reduced-motion fallback + screen reader requirement + haptic spec |

---

## FP-01 — Task Mark-Done

**Trigger:** Employee taps "Mark done" on the task card.

**Type:** Visual + Haptic (immediate feedback)

**Visual behaviour:**
- Button: press state (scale down to 0.95, 80ms) → fill with brand colour (150ms) → checkmark icon morphs in from circle outline (200ms easing: ease-out)
- Card: task title gets a ~~strikethrough~~ line that draws left-to-right (200ms)
- Sleep log section: slides up into view from below (250ms, ease-in-out) — appears immediately after task animation completes, no delay
- "Mark done" button label changes to "Done ✓" — greyed, non-interactive

Total animation duration: 630ms. Completes well within 60-second window.

**Timing:** All animations complete by 630ms. No auto-dismiss — card stays visible showing the sleep log.

**Copy direction:** Button label only. Before: action-oriented ("Mark done"). After: past-tense confirmation ("Done ✓"). No toast, no headline — the card state change is the confirmation.

**Accessibility:**
- Reduced motion: skip all animations; button immediately shows "Done ✓" state; sleep log section appears instantly
- Screen reader: announce "Task marked complete. Sleep log now available." on state change
- Haptic: iOS `UIImpactFeedbackGenerator(.light)` — single light tap. Android: `HAPTIC_FEEDBACK_CONSTANTS.CONTEXT_CLICK` (12ms). Communicates "registered" without over-celebrating a daily habit.

---

## FP-02 — Sleep Log Submission

**Trigger:** Employee taps "Done" after entering bedtime, wake time, and quality rating.

**Type:** Visual + Haptic (closure signal)

**Visual behaviour:**
- Fields: fade out (150ms, opacity 1→0)
- Checkmark: scales in at centre of where fields were (scale 0→1, 200ms, spring easing)
- Checkmark colour: brand colour (not green — avoids "pass/fail" clinical feel)
- Card: entire check-in card collapses to a single row — "Done ✓ · Day [N]" (height animation 250ms)
- Transition: immediately navigates to check-in confirmation screen (FP-03)

**Timing:** Field-to-checkmark: 350ms. Card collapse: 250ms. Total before confirmation screen appears: 600ms.

**Copy direction:** No copy on this feedback — the transition to the confirmation screen carries the message. The checkmark alone signals closure.

**Accessibility:**
- Reduced motion: fields disappear instantly; checkmark appears immediately; card collapses instantly
- Screen reader: announce "Sleep logged. Check-in complete for Day [N]."
- Haptic: iOS `UINotificationFeedbackGenerator(.success)` — the double-tap success pattern. Android: `VibrationEffect.createWaveform([0, 50, 100, 50], -1)`. Intentionally heavier than FP-01 — signals the full day is done, not just one action.

---

## FP-03 — Check-in Confirmation (Combined)

**Trigger:** Sleep log submitted (both actions complete for today).

**Type:** Visual screen — full-screen confirmation, auto-dismisses or single-tap dismiss

**Visual behaviour:**
- Screen slides up from bottom (300ms, ease-out) — feels like a natural continuation of the card interaction
- Layout:
  - Top: "Day [N] done." — large, calm
  - Middle: points earned today (+[X] pts) with a subtle count-up animation (0 → X, 400ms)
  - Below: streak counter — "[N]-day streak 🔥" (flame only on streaks ≥ 3)
  - If badge unlocked: this screen transitions directly to badge overlay (FP-05) instead of auto-dismissing
- Bottom: "See you tomorrow" — small, secondary. Tap anywhere to dismiss.
- Auto-dismiss: after 2.5 seconds if no interaction and no badge pending

**Timing:** Screen visible for 2.5 seconds (auto) or until tapped. Count-up animation: 400ms starting 200ms after screen appears.

**Copy direction:** Calm, not congratulatory. "Day [N] done." not "Great job!" Points and streak are facts, not praise. "See you tomorrow" is a forward signal — the program continues.

**Accessibility:**
- Reduced motion: no count-up animation; points shown as static number immediately
- Screen reader: announce "Day [N] complete. [X] points earned. [N]-day streak."
- Haptic: none — haptic already fired at FP-02. Avoid double haptic in the same flow.
- Auto-dismiss must not disorient screen reader users — ensure focus is managed on dismiss

---

## FP-04 — Streak Milestone Celebration

**Trigger:** Streak counter reaches 7, 14, 21, or 42 consecutive days.

**Type:** Visual overlay + Haptic — intensity scales with milestone

**Four milestone tiers:**

### 7-Day Streak — "Habit formed"
- Visual: inline upgrade to the FP-03 confirmation screen — streak number pulses once (scale 1→1.15→1, 300ms); streak label changes to "7-day streak — habit forming"
- No separate overlay; no confetti. Contained celebration.
- Copy direction: Acknowledge the consistency. "7 days in a row. That's a habit starting."
- Haptic: iOS `UIImpactFeedbackGenerator(.medium)`. Android: 70ms vibration.

### 14-Day Streak — "Two weeks"
- Visual: streak number animates with a brief shimmer (gradient sweep, 400ms); a small badge icon fades in next to the count
- Still within the confirmation screen — no separate overlay
- Copy direction: Mark the two-week point as meaningful without overselling. "Two weeks. You're past the hard part."
- Haptic: iOS `UIImpactFeedbackGenerator(.medium)` × 2 pulses (80ms apart). Android: `[0, 70, 80, 70]` waveform.

### 21-Day Streak — "Three weeks"
- Visual: confirmation screen background gets a subtle gradient wash (brand colour at 10% opacity, fades in 500ms); streak badge icon animates in with scale
- Small confetti burst — 8–10 particles from streak counter position, fall and fade (600ms)
- Copy direction: 21 days is the traditional habit threshold. Acknowledge it directly. "21 days. The research says this is where habits stick."
- Haptic: iOS `UINotificationFeedbackGenerator(.success)`. Android: `[0, 50, 100, 50, 100, 50]` waveform.

### 42-Day Streak — Program completion
- Visual: separate full-screen celebration (distinct from standard confirmation screen)
  - Background: animated gradient, slow movement (8-second loop)
  - Centre: large completion badge scales in (scale 0→1, 500ms, spring)
  - Confetti: full-screen, 40–50 particles, 3-second burst then fade
  - Streak count displayed large: "42 days"
  - Does not auto-dismiss — employee must tap to continue
- This is the only milestone with a dedicated full-screen moment
- Copy direction: Program complete. Make it feel earned, not generic. Reference what they actually did — 42 days, their label, their consistency. Not "Congratulations!" but something specific to them.
- Haptic: iOS — sequence: `.light` → `.medium` → `.heavy` (100ms apart). Android: `[0, 50, 100, 100, 200, 150]` waveform. The escalating haptic mirrors the escalating visual.

**Reduced motion (all tiers):**
- 7-day: streak number just changes label, no pulse
- 14-day: shimmer removed; badge icon appears immediately
- 21-day: gradient removed; confetti removed; badge appears immediately
- 42-day: gradient removed; confetti removed; badge appears immediately; no scale animation

---

## FP-05 — Badge Unlock

**Trigger:** Badge state machine transitions from `LOCKED` → `UNLOCKED` at check-in completion.

**Type:** Full-screen overlay (modal)

**Visual behaviour:**
- Overlay: appears after FP-03 confirmation screen (or replaces it if badge triggered)
- Background: dark scrim (rgba 0,0,0,0.85) — badge is the focus
- Badge icon: scales in from 0.3→1 (350ms, spring easing) with a radial glow (opacity 0→0.6, 400ms)
- Badge name: fades in below icon (opacity 0→1, 200ms, 400ms delay)
- Confetti: 20–25 particles, burst from badge centre, 1.5-second duration then fade
- Dismiss options:
  - "×" close button: top-right, visible immediately (does not wait for animation to complete)
  - Tap anywhere on scrim: dismisses
  - Auto-dismiss: not used — badge is earned; employee should choose to dismiss
- Share button: appears below badge name after animation completes (300ms delay after icon lands)

**Performance (low-end Android):**
- Confetti particle count: reduce to 10 on devices with < 3GB RAM (detect via `react-native-device-info`)
- Spring animation: use `Animated.spring` with `useNativeDriver: true`
- Glow effect: use a static PNG glow asset, not a real-time blur — blur is GPU-expensive

**Timing:**
- Overlay appears: immediately after FP-03 auto-dismiss or navigation
- Animation plays: 350ms (badge in) + 400ms (glow) + 1.5s (confetti)
- Employee can dismiss at any point — the × is always visible

**Copy direction:** Badge name + one-line description of what it means. Not "You earned this badge!" — the badge itself communicates the achievement. Description should say what the badge represents, not praise the employee for earning it.

**Accessibility:**
- Reduced motion: no scale animation, no confetti; badge appears instantly; glow appears instantly
- Screen reader: announce "[Badge name] badge unlocked. [Badge description]." Dismiss button labelled "Close badge."
- Haptic: iOS `UINotificationFeedbackGenerator(.success)`. Android: `[0, 100, 50, 100]`. Heavier than task completion — badge is a significant moment.

**Multiple badges (same day):**
- First badge overlay plays fully (or employee dismisses)
- Second badge overlay plays immediately after
- If employee is in a hurry: both overlays dismissible with single taps; they appear sequentially, never simultaneously

---

## FP-06 — Streak At-Risk Warning

**Trigger:** 8 PM local time, today's check-in not yet complete.

**Type:** Push notification (primary) + in-app sticky banner (if app is open)

**Push notification:**
- Title: warm, streak-specific — references actual streak length
- Body: time-bounded urgency — "a few hours left" not "you're failing"
- Copy direction: the streak is something worth protecting; framing is "don't let it slip" not "you haven't done your task"
- Action: tap opens app directly to today's task card
- Delivery: single push at 8 PM. No second push at 10 PM (two pushes in one evening = anxiety-inducing)
- iOS: `interruption-level: time-sensitive` (bypasses Focus modes)
- Android: `priority: HIGH`, notification channel: "Daily Reminder"

**In-app banner (if employee opens app after 8 PM without checking in):**
- Position: top of screen, below navigation bar — does not block task card
- Style: warm amber background (not red — red signals error/failure)
- Height: 48dp — compact, non-blocking
- Content: streak count + time remaining ("Your [N]-day streak — a few hours left")
- Dismiss: × button right-aligned; or auto-dismisses when check-in completes
- Does not appear if check-in is already complete

**Timing:**
- Push: fires at exactly 8:00 PM local time
- In-app banner: appears on app open if after 8 PM and check-in not done; dismisses on FP-01 completion

**Copy direction:** Push and banner should feel like a friend reminding you, not a system alerting you. Reference the streak length specifically — "[N] days" makes it feel personal and worth protecting. Avoid "Don't forget" (implies forgetfulness); prefer "Don't lose" (implies something worth keeping).

**Accessibility:**
- Push: system handles accessibility for notifications
- In-app banner: screen reader announces banner on appearance: "Streak at risk — [N]-day streak. Check-in not yet complete."
- Haptic: none — haptic on a push notification is handled by the OS. No additional haptic on in-app banner appearance (would be jarring).
- Reduced motion: banner slides in from top on normal motion; appears instantly on reduced motion

---

## FP-07 — Streak Grace Period

**Trigger:** Employee opens app after missing exactly one day, grace period has not been used.

**Type:** Full-card state on home screen (not a modal — employee should not feel trapped)

**Visual behaviour:**
- Home screen card replaces the normal task card
- Card style: calm neutral — not red (failure) or green (success). Light warm tone.
- Streak counter: unchanged number, but with a small "—" indicator below it ("Grace day used")
- Layout:
  - Top: honest acknowledgement — "You missed yesterday."
  - Middle: streak number, unchanged, with a shield or similar icon indicating it's preserved
  - Bottom: CTA button — "I'm back — let's go" → proceeds to today's task card

**What NOT to do:**
- Do not show "Your streak is safe!" in a celebratory way — the employee knows they missed a day
- Do not use a green colour — it suggests nothing went wrong when something did
- Do not bury the missed day acknowledgement

**Timing:** Persistent — stays as the card state until employee taps the CTA. No auto-dismiss.

**Copy direction:** Lead with honest acknowledgement ("You missed yesterday"), then the reassurance ("Your streak is still here — this is your one grace day"), then the forward path. Honesty first, reassurance second.

**Accessibility:**
- Reduced motion: no animation required; card is a static state
- Screen reader: announce "Streak grace period. You missed yesterday. Your [N]-day streak is preserved. This is your one grace day for the program. Tap to continue today's check-in."
- Haptic: none on load — this is a neutral state, not a success or error

---

## FP-08 — Streak Break

**Trigger:** Employee opens app after missing 2+ days, or after missing 1 day when grace already used.

**Type:** Full-card state on home screen (same as FP-07, distinct tone)

**Visual behaviour:**
- Card style: calm, slightly muted — not red, not celebratory. The design should not punish.
- Streak counter: shows 0, but not in an alarming way. No red badge, no × icon.
- Layout:
  - Top: honest and warm — two-line acknowledgement
  - Middle: streak = 0, displayed plainly. Optional: "Longest streak: [N] days" preserved and shown as a secondary stat — gives the employee something they kept, even after the break
  - Optional: "Hard week?" link (secondary, below CTA) — logs signal, shows brief acknowledgement
  - Bottom: single CTA — "Start today's check-in" — prominent, forward-looking

**What NOT to do:**
- Do not show a red state, error icon, or warning symbol — this is a recovery screen, not a failure notification
- Do not show how many days were missed — exact number adds shame without value
- Do not require the employee to do anything before reaching today's task — the CTA goes straight to the task card

**Timing:** Persistent until CTA is tapped. No auto-dismiss.

**Copy direction:** The tone is "people miss days; what matters is coming back." Do not use "Don't give up" (implies they were about to) or "You can do it!" (hollow). Use plain, warm language that acknowledges reality and opens the door. The forward path — today's check-in — must be visible and immediate.

**Accessibility:**
- Reduced motion: static card, no animation
- Screen reader: announce "Streak reset. Your streak is now 0. Your [N]-day best streak is saved. Tap to start today's check-in."
- Haptic: none — this is the highest-risk dropout moment. A haptic could feel like a sting. Silence here is intentional.

---

## FP-09 — Label Reveal (HRA Result)

**Trigger:** HRA scoring algorithm assigns label after Q8 submission.

**Type:** Full-screen reveal (staged)

**Visual behaviour — three-beat reveal:**

**Beat 1 — Pause (400ms)**
- Screen transitions from Q8 to a brief moment of stillness
- Background shifts to label-specific colour (gentle, desaturated — not a jarring colour change)
- "Calculating your profile…" — single line, fades in at 200ms, fades out at 350ms
- This beat signals that something meaningful is about to happen

**Beat 2 — Label card slides in (500ms)**
- Card enters from bottom, ease-out spring
- Card contains:
  - Label name: large, centred — "Sleep Debt" / "Stress Load" / "Balanced"
  - Label icon/illustration: simple, non-clinical (not a medical symbol)
  - Two-sentence description: what this label means in plain language, in second person ("You tend to…")
- The card is the full focus — no other UI visible

**Beat 3 — Supporting context fades in (300ms delay after card lands)**
- Below the card: 2–3 bullet points of what the next 42 days will focus on, specific to the label
- Tone: forward-looking, not diagnostic

**What the reveal must NOT do:**
- Do not use a loading spinner — this is not a system process, it's a personal result
- Do not use clinical language ("You scored X on the sleep subscale")
- Do not show raw scores — employees don't need numbers, they need meaning

**Timing:** Beat 1: 400ms. Beat 2: 500ms animation. Beat 3: 300ms delay + 300ms fade. Total reveal: ~1.5 seconds before employee reads.

**Copy direction:** The label name alone is a category; the two-sentence description must make the employee feel recognised, not sorted. Write from the employee's lived experience ("You've probably noticed that…"), not from a clinical description ("Subjects with this profile exhibit…").

**Accessibility:**
- Reduced motion: no slide animation; card appears instantly after pause screen; beats still play as copy transitions, not animations
- Screen reader: announce label name, then description, then bullet points in sequence. Do not read all at once.
- Haptic: iOS `UIImpactFeedbackGenerator(.medium)` when label card lands. Android: 80ms vibration. A single, satisfying tap — "this is your result."

---

## FP-10 — HRA "Does This Feel Right?" — "Not Quite" Response

**Trigger:** Employee taps "Not quite" on the label acknowledgement screen.

**Type:** Inline response (no navigation — response appears within the same screen)

**Visual behaviour:**
- "Not quite" button: transitions to a muted "acknowledged" state (no longer tappable)
- Below the button: a 2-line response text fades in (opacity 0→1, 250ms)
- The label card remains fully visible above — it does not change, shrink, or grey out
- A "Continue" button appears below the response text (200ms delay after text appears)
- No modal, no navigation — the employee stays on the label screen and moves forward

**What the response must NOT do:**
- Do not hide or animate away the label card — the label is not changing; pretending it might would be misleading
- Do not say "We'll look into this" — the label is not changing; don't imply it might
- Do not dismiss the employee's feeling ("Don't worry, the assessment is very accurate!")

**Timing:** Response text fades in within 250ms of tap. Continue button appears at 450ms. No auto-advance.

**Copy direction:** Acknowledge the doubt directly. Tell the employee their feedback is noted. Tell them the plan is still shaped for this direction. Tell them they can share more in Settings after a few days. Three beats: "We heard you. / Your plan still works for this direction. / Share more after a few days if it still doesn't fit." All in 2–3 lines.

**Accessibility:**
- Reduced motion: text appears instantly
- Screen reader: when "Not quite" is tapped, announce the response text immediately
- Haptic: none — this is an acknowledgement, not an achievement

---

## FP-11 — Notification Permission Denied

**Trigger:** Employee taps "Not now" or denies system notification permission during onboarding.

**Type:** Inline reframe (same screen — no navigation, no error state)

**Visual behaviour:**
- Permission request UI (system dialog) dismisses
- Immediately below the permission button on the onboarding screen: a calm 2-line message fades in (opacity 0→1, 250ms) — no icon, no warning triangle, no red
- Message replaces the permission prompt UI in place — no layout shift
- "Continue" button below the message is now active (was already visible but secondary)
- No banner, no toast, no modal

**What NOT to do:**
- Do not show an error state or warning icon — denying push permission is a valid choice
- Do not use orange or red — this is not a problem, it's a fallback
- Do not explain the full implications of no push in detail on this screen — this creates anxiety. A single reassuring line is enough.

**Timing:** Inline message appears within 250ms of permission denial. No delay.

**Copy direction:** One reassurance, one action. "No problem — we'll email you instead." That's the entire message. Nothing more. The employee should feel zero friction continuing. If they want to know more, Settings is where they go.

**Accessibility:**
- Reduced motion: text appears instantly
- Screen reader: announce the message text as soon as it appears
- Haptic: none

---

## FP-12 — Leaderboard Opt-Out Confirmation

**Trigger:** Employee confirms opt-out from the "..." menu on the leaderboard screen.

**Type:** Bottom sheet confirmation (not a modal dialog — less intrusive)

**Visual behaviour:**
- Bottom sheet slides up (300ms, ease-out)
- Contains:
  - Headline: what's about to happen, plainly stated
  - One-line explanation of what changes (removed from others' views within 24 hours)
  - One-line reassurance: personal progress still visible
  - Two buttons: "Yes, opt out" (primary) and "Cancel" (secondary, above primary)
- On confirmation: bottom sheet dismisses (slides down, 200ms); leaderboard tab transitions to personal progress view; a brief inline confirmation text appears at top of personal progress view (fades in, persists for 3 seconds then fades out)

**What NOT to do:**
- Do not use a warning icon or red colour — opting out is a valid choice, not a mistake
- Do not say "Are you sure?" — the bottom sheet already implies a confirmation step
- Do not suggest they'll miss out on competition — they made this choice for a reason

**Timing:** Bottom sheet: 300ms in. On confirm: 200ms dismiss + immediate view transition. Inline confirmation: appears at 300ms after sheet closes, auto-dismisses at 3 seconds.

**Copy direction:** Bottom sheet headline states what will happen ("You'll be removed from the group ranking"). Reassurance confirms what stays ("Your personal progress and points are unchanged"). Inline confirmation after: brief, past tense ("You're off the leaderboard. Your progress view is your new default.").

**Accessibility:**
- Reduced motion: bottom sheet appears instantly; no slide animation
- Screen reader: focus moves to bottom sheet on open; announce headline and options
- Haptic: iOS `UIImpactFeedbackGenerator(.light)` on confirmation tap — light signal that a low-stakes action was taken. Android: `HAPTIC_FEEDBACK_CONSTANTS.CONTEXT_CLICK`.

---

## FP-13 — Day 42 Result — No Change Scenario

**Trigger:** Day 42 HRA retake scores show no improvement in either sleep or stress dimension.

**Type:** Full-screen result (one of four outcome screens — this is the hardest to design)

**Visual behaviour:**
- Result screen layout matches the other three outcome screens for consistency — no visual signal that this is a "worse" outcome
- Score comparison: Day 1 vs Day 42 shown as two columns, neutral colour (no red delta, no downward arrows)
  - If scores are truly identical: show them side by side with no directional indicators
  - If scores are marginally worse: show them honestly but with neutral styling — not highlighted in red
- Below the comparison: the main message — 2–3 lines. This is the most important copy in the product.
- No "Try again" CTA — that implies failure and is not what the program offers
- "See my certificate" CTA is the same as all other outcome screens — the certificate is unconditional

**What the screen must NOT do:**
- Do not use red, downward arrows, or any visual language of failure
- Do not lead with the scores — lead with the message
- Do not offer medical advice ("You should see a doctor")
- Do not say "Keep trying" — the program is over

**Timing:** Screen appears as a full-screen transition (same as all other outcome screens — no visual difference in the transition). No auto-advance — employee reads at their own pace.

**Copy direction (most critical in the document):**
The message has three beats:
1. Acknowledge the effort honestly — not the score. 42 days of showing up is real regardless of what the numbers say.
2. Reframe the score directly — self-reported assessments don't always capture internal change. What they notice in daily life may be different from what the 8 questions measured.
3. Name something they actually built — the habit of checking in. That pattern exists now. It's theirs.

Tone: direct, not consoling. Avoid: "Don't be discouraged," "The journey matters more than the destination," any inspirational-poster language. Aim for: plain honesty that a good friend would offer.

**Accessibility:**
- Reduced motion: no difference from standard — this screen has minimal animation by design
- Screen reader: read headline, then score comparison, then message in sequence
- Haptic: none — this is the one feedback moment in the product where silence is intentional and correct. A haptic here — even a neutral one — would feel wrong.

---

## Feedback Intensity Scale

```
LIGHT ←──────────────────────────────────────────────────────────→ HEAVY

FP-11     FP-10    FP-06   FP-01   FP-12  FP-07  FP-02  FP-03  FP-05   FP-04(42)
(denied)  (doubt)  (warn)  (task)  (opt-  (grace)(sleep) (conf) (badge) (program
                                   out)                                  complete)

FP-08 and FP-13 are intentionally silent — no haptic.
FP-09 uses a single medium tap (label lands).
```

---

## Haptic Quick Reference

| Pattern | iOS | Android | Notes |
|---------|-----|---------|-------|
| FP-01 Task done | `.light` impact | 12ms `CONTEXT_CLICK` | Daily habit — keep light |
| FP-02 Sleep log | `.success` notification | `[0,50,100,50]` | Day is done — heavier |
| FP-03 Confirmation | None | None | Haptic already fired at FP-02 |
| FP-04 7-day streak | `.medium` impact | 70ms | Modest milestone |
| FP-04 14-day streak | `.medium` × 2 | `[0,70,80,70]` | Double pulse |
| FP-04 21-day streak | `.success` notification | `[0,50,100,50,100,50]` | Triple pulse |
| FP-04 42-day streak | `.light`→`.medium`→`.heavy` | `[0,50,100,100,200,150]` | Escalating sequence |
| FP-05 Badge unlock | `.success` notification | `[0,100,50,100]` | Significant achievement |
| FP-06 At-risk | None | None | OS handles push haptic |
| FP-07 Grace period | None | None | Neutral state — no haptic |
| FP-08 Streak break | None | None | Intentional silence |
| FP-09 Label reveal | `.medium` impact | 80ms | Single satisfying tap |
| FP-10 Label doubt | None | None | Acknowledgement only |
| FP-11 Notif denied | None | None | Not a failure moment |
| FP-12 Opt-out | `.light` impact | `CONTEXT_CLICK` | Low-stakes confirmation |
| FP-13 No change | None | None | Intentional silence |

---

## Reduced Motion — Global Rule

When `prefers-reduced-motion` (iOS: Reduce Motion setting; Android: Remove Animations) is enabled:

- All `opacity` transitions: keep — they are not motion-based
- All `scale` and `translate` animations: replace with instant state changes
- All spring physics: replace with instant state changes
- Confetti: remove entirely
- Gradient animations: remove entirely
- Shimmer effects: remove entirely
- Slide transitions: replace with cross-fade (opacity only) or instant swap

This applies to all 13 patterns above. No exceptions.

---

*Save path: `/reset-to-rest/docs/feedback-patterns.md`*
*Next: `designer-toolkit:ux-writing` — all copy for all screen states across the 13 feedback moments and the full product*
