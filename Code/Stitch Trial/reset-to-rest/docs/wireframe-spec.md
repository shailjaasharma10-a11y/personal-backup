# Wireframe Spec — Reset-to-Rest

**Version:** 1.0
**Status:** Draft — feeds Stitch screen generator
**Created:** 2026-04-28
**References:** ux-writing.md, feedback-patterns.md, state-machine.md, user-flow-diagram.md

---

## Conventions

- Layout zones: **TOP** (status bar to ~25% screen height) · **MIDDLE** (25–75%) · **BOTTOM** (75–100%, above home indicator)
- Spacing intent: **tight** (4–8dp) · **comfortable** (16–24dp) · **generous** (32–48dp)
- All screens: mobile portrait, 390×844pt base (iPhone 14 reference)
- Bottom nav height: 56dp, present on all post-onboarding screens
- Safe area: 44pt top, 34pt bottom

---

## ONBOARDING FLOW

---

### S-01 — Welcome Screen

**Background:** Full-bleed brand illustration (abstract sleep/rest motif, warm dark tones)
**Layout:** Centre-weighted, generous vertical spacing

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | App wordmark | Logotype | Reset-to-Rest |
| MIDDLE | Illustration | Full-bleed behind content | Abstract rest/calm visual — occupies full screen as background layer |
| MIDDLE | Headline | H1, large, light weight, centred | [Company Name]'s 42-day reset. |
| MIDDLE | Subhead | Body, centred, secondary opacity | Less than 60 seconds a day. A plan built around you. |
| BOTTOM | Primary CTA | Button, full-width, solid | Get started |
| BOTTOM | Sign-in link | Text link, centred, small | Already have an account? Sign in |

**Spacing:** Headline → subhead: comfortable. Subhead → CTA: generous.

**Interactions:**
- "Get started" → S-02 (Account creation)
- "Sign in" → Sign-in screen (out of scope)

**Stitch notes:** Dark background, light text. Illustration bleeds to all edges. CTA anchored to bottom with generous bottom padding above home indicator. No status bar overlay needed.

---

### S-02 — Account Creation

**Background:** White / neutral surface
**Layout:** Form layout, top-anchored

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Back chevron | Icon button, left | ← |
| TOP | Screen title | H2, centred | Create your account |
| MIDDLE | SSO option | Button, full-width, outlined | Continue with Google |
| MIDDLE | SSO option | Button, full-width, outlined | Continue with Microsoft |
| MIDDLE | Divider | Divider with label | or |
| MIDDLE | First name field | Text input | First name |
| MIDDLE | Email field | Text input, keyboard: email | Work email |
| MIDDLE | Password field | Text input, secure, toggle show | Create a password |
| MIDDLE | Error state (inline) | Inline error text, below field, warning colour | [See error states below] |
| BOTTOM | Primary CTA | Button, full-width, solid | Create account |

**Field spacing:** tight between label and input, comfortable between fields.

**Error states (inline, below relevant field):**
- Email not on invited list: `This email wasn't invited to this program. Check your invitation email or contact your HR team.`
- SSO auth failure: `We couldn't connect to [Google / Microsoft]. Try again, or sign in with your email instead.`
- Password too short: `Password must be at least 8 characters.`
- Invalid email format: `Check your email address — something looks off.`

**Interactions:**
- SSO buttons → system SSO flow → S-03 (if success)
- "Create account" (form) → validate → S-03 (if success)
- Any error → inline error appears below field, CTA remains active

**Navigation:** → S-03 on success

**Stitch notes:** Standard form layout. SSO buttons appear above the divider. Password field has show/hide toggle on right. CTA disabled until email + password fields have input.

---

### S-03 — Notification Permission

**Background:** White / neutral surface
**Layout:** Centre-weighted, illustration-led

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Progress indicator | Step dots or bar, 4 steps total, step 1 active | ● ○ ○ ○ |
| MIDDLE | Illustration | Icon/illustration | Bell or notification motif, medium size |
| MIDDLE | Headline | H1, centred | Stay on track with one nudge a day. |
| MIDDLE | Body | Body, centred, 2 lines | We'll send a daily reminder and a streak alert if you're running out of time. Nothing else. |
| BOTTOM | Primary CTA | Button, full-width, solid | Allow notifications |
| BOTTOM | Secondary | Text link, centred | Not now |
| BOTTOM | Denied response | Body, centred, secondary opacity — hidden until permission denied | No problem. We'll email you instead — check your inbox each morning. |

**Interactions:**
- "Allow notifications" → system permission dialog → if granted: → S-04; if denied: denied response fades in, then → S-04 after 1.5s or tap
- "Not now" → denied response fades in → S-04

**Navigation:** → S-04

**Stitch notes:** Denied response appears inline below the two buttons, replacing them visually (buttons fade out, message fades in). Auto-advance to S-04 after message is shown.

---

### S-04 — Privacy Commitment

**Background:** White / neutral surface
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Progress indicator | Step dots, step 2 active | ○ ● ○ ○ |
| MIDDLE | Icon | Lock or shield icon, large, centred | Privacy / lock motif |
| MIDDLE | Headline | H1, centred | Your data is yours. |
| MIDDLE | Body | Body, centred, 3 lines | Your employer only ever sees group totals — never your name, your score, or your individual answers. Your health information stays private. |
| BOTTOM | Primary CTA | Button, full-width, solid | I understand, let's continue |

**Spacing:** Icon → headline: comfortable. Headline → body: tight. Body → CTA: generous.

**Interactions:**
- CTA → S-05

**Stitch notes:** No back button on this screen — privacy commitment is a required step. Icon should feel trustworthy, not clinical. Avoid red or warning tones.

---

### S-05 — HRA Introduction

**Background:** White / neutral surface
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Progress indicator | Step dots, step 3 active | ○ ○ ● ○ |
| MIDDLE | Illustration | Medium illustration | Abstract "questions" or compass motif |
| MIDDLE | Headline | H1, centred | 8 questions. 90 seconds. |
| MIDDLE | Body | Body, centred | Your answers shape your personal 42-day plan. There are no right or wrong answers — just honest ones. |
| BOTTOM | Primary CTA | Button, full-width, solid | Start assessment |

**Interactions:**
- CTA → S-06 (HRA Q1)

**Stitch notes:** This is the gateway to the HRA. Tone is inviting, not clinical. Illustration should feel lightweight and approachable.

---

### S-06 — HRA Question Screen (Sleep, Q1–Q4)

**Background:** White / neutral surface
**Layout:** Top-anchored, answer options fill middle

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Section label | Label, small caps or eyebrow text | About your sleep |
| TOP | Progress bar | Segmented progress, 8 segments, Q1–Q4 active | ████░░░░ |
| TOP | Skip | Text link, top-right corner | Skip |
| MIDDLE | Question | H2, left-aligned | [Question text for current Q — see ux-writing.md] |
| MIDDLE | Answer option A | Selection card, full-width, radio | [Answer A text] |
| MIDDLE | Answer option B | Selection card, full-width, radio | [Answer B text] |
| MIDDLE | Answer option C | Selection card, full-width, radio | [Answer C text] |
| MIDDLE | Answer option D | Selection card, full-width, radio | [Answer D text] |
| BOTTOM | Primary CTA | Button, full-width, solid, disabled until selection | Next |

**Answer option states:**
- Default: outlined card, unselected
- Selected: filled/highlighted card, radio filled
- CTA enables on any selection

**Question content by screen instance:**

| Instance | Q# | Section label | Question |
|----------|----|---------------|---------|
| S-06a | Q1 | About your sleep | How many hours of sleep do you typically get on a worknight? |
| S-06b | Q2 | About your sleep | How long does it usually take you to fall asleep? |
| S-06c | Q3 | About your sleep | How would you describe your wind-down routine before bed? |
| S-06d | Q4 | About your sleep | How close to bedtime do you typically use your phone or a screen? |

**Interactions:**
- Tap answer card → card enters selected state; CTA becomes active
- "Next" (active) → next question or S-07 (after Q4)
- "Skip" (top-right) → records default score 1, advances to next question or S-07 (after Q4)
- Back chevron (if shown) → previous question (Q2–Q4 only; Q1 goes to S-05)

**Stitch notes:** Answer cards are the primary interactive element — make them large enough for comfortable tapping (min 48dp height). Skip is visually secondary — small text, top-right, not competing with answer cards. Progress bar fills left-to-right as questions advance.

---

### S-07 — HRA Section Transition (After Q4)

**Background:** Subtle brand colour wash (light, desaturated)
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Progress bar | Segmented, 4 of 8 complete | ████░░░░ |
| MIDDLE | Headline | H1, centred | That's your sleep picture. |
| MIDDLE | Body | Body, centred | Now four questions about energy and stress. |
| BOTTOM | Primary CTA | Button, full-width, solid | Continue |

**Timing:** Auto-advances after 3 seconds if no interaction. CTA allows immediate advance.

**Interactions:**
- "Continue" or auto-advance → S-08 (HRA Q5)

**Stitch notes:** This is a brief pause screen. Background colour change signals the shift in topic. Keep it simple — no illustration needed. The colour shift does the work.

---

### S-08 — HRA Question Screen (Stress, Q5–Q8)

**Background:** White / neutral surface
**Layout:** Identical structure to S-06

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Section label | Label, small caps | About your energy and stress |
| TOP | Progress bar | Segmented, Q5–Q8 | ████████ (fills as questions complete) |
| TOP | Skip | Text link, top-right | Skip |
| MIDDLE | Question | H2, left-aligned | [Question text] |
| MIDDLE | Answer options (A–D) | Selection cards | [Answer options] |
| BOTTOM | Primary CTA | Button, solid, disabled until selection | Next (Q5–Q7) / See my results (Q8) |

**Question content by instance:**

| Instance | Q# | Question |
|----------|----|---------|
| S-08a | Q5 | After you finish work, how often do work thoughts follow you into the evening? |
| S-08b | Q6 | How do you typically feel in the mid-afternoon (around 2–4 PM)? |
| S-08c | Q7 | Over the past two weeks, how would you rate your overall stress level? |
| S-08d | Q8 | How stable has your mood felt in the past two weeks? |

**Q8 CTA label:** "See my results" (replaces "Next")

**Interactions:** Identical to S-06. Q8 "See my results" → system scores HRA → S-09/S-10/S-11 (label-specific)

**Stitch notes:** Section label and progress bar update to reflect stress section. Otherwise identical layout to S-06.

---

### S-09 — Label Reveal: Sleep Debt

**Background:** Label-specific colour (warm amber/terracotta, desaturated — not clinical blue or red)
**Layout:** Three-beat reveal — staged animation

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | — | Empty / transition space | Brief pause state before card appears |
| MIDDLE | Label card | Large card, centred, elevated | — |
| — | — Label icon | Illustration inside card | Sleep Debt motif (moon, rest symbol) |
| — | — Label name | H1, centred inside card | You're Sleep Debt. |
| — | — Description | Body, centred inside card, 2 sentences | You've probably noticed that tiredness shows up in more than just your mornings — it affects your focus, your patience, and your energy through the day. The next 42 days focus on the habits that actually move the needle on sleep quality. |
| BOTTOM | Bullet 1 | Body with icon prefix | Wind-down and pre-sleep habits |
| BOTTOM | Bullet 2 | Body with icon prefix | Reducing the time it takes to fall asleep |
| BOTTOM | Bullet 3 | Body with icon prefix | Building a consistent sleep schedule |
| BOTTOM | Primary CTA | Button, full-width, solid | This feels right → (advances to S-12) |

**Animation sequence (see FP-09):**
1. Brief pause / colour wash (400ms)
2. Label card slides up from bottom (500ms, spring)
3. Bullets + CTA fade in (300ms delay after card lands)

**Interactions:**
- Primary CTA → S-12 ("Does this feel right?")

**Stitch notes:** The label card is the hero element. Full-bleed background takes the label colour. Card is white/light surface floating on the colour. Bullets appear below the card. CTA appears last. Animate in sequence — do not show everything at once.

---

### S-10 — Label Reveal: Stress Load

**Background:** Label-specific colour (cool blue-grey, calm, desaturated)
**Layout:** Identical structure to S-09

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Label card | Large card, centred | — |
| — | — Label icon | Illustration | Stress Load motif (wave, tension symbol) |
| — | — Label name | H1 | You're Stress Load. |
| — | — Description | Body, 2 sentences | You're probably a decent sleeper when work isn't following you to bed — but that's the problem. The next 42 days focus on building a real boundary between work and recovery, so you can switch off when it matters. |
| BOTTOM | Bullet 1 | Body with icon | Evening rituals that signal work is done |
| BOTTOM | Bullet 2 | Body with icon | Techniques to interrupt work rumination |
| BOTTOM | Bullet 3 | Body with icon | Managing your energy through the afternoon |
| BOTTOM | CTA | Button, full-width | This feels right → |

**Stitch notes:** Cool colour palette — distinct from Sleep Debt's warm tones. Same animation sequence as S-09.

---

### S-11 — Label Reveal: Balanced

**Background:** Label-specific colour (soft green, grounded, desaturated)
**Layout:** Identical structure to S-09

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Label card | Large card, centred | — |
| — | — Label icon | Illustration | Balanced motif (equilibrium, scales) |
| — | — Label name | H1 | You're Balanced. |
| — | — Description | Body, 2 sentences | Nothing is urgently broken right now — and that's worth protecting. The next 42 days build the habits that keep your sleep and stress resilience strong before they become a problem. |
| BOTTOM | Bullet 1 | Body with icon | Maintaining sleep consistency |
| BOTTOM | Bullet 2 | Body with icon | Building stress buffers before you need them |
| BOTTOM | Bullet 3 | Body with icon | Strengthening your recovery routines |
| BOTTOM | CTA | Button, full-width | This feels right → |

---

### S-12 — "Does This Feel Right?"

**Background:** White / neutral surface
**Layout:** Centre-weighted, label card persists from previous screen

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Label card (persisted) | Small/condensed version of label card from S-09/10/11 | Label name + icon, no description |
| MIDDLE | Question | H2, centred | Does this feel right for you? |
| MIDDLE | Option A | Button, full-width, outlined | Yes, this fits |
| MIDDLE | Option B | Button, full-width, outlined, secondary | Not quite |
| MIDDLE | Inline response | Body, centred, secondary opacity — hidden until "Not quite" tapped | Noted. Your plan is still shaped around this direction — it may fit better in practice than on paper. If it still doesn't feel right after a few days, you can share feedback in Settings. |
| BOTTOM | Continue CTA | Button, full-width, solid — hidden until an option is tapped | Continue |

**Interaction states:**
- "Yes, this fits" tapped → "Continue" CTA appears → S-13
- "Not quite" tapped → inline response fades in; "Continue" CTA appears → S-13
- In both cases, label is unchanged

**Stitch notes:** The label card from the previous screen should feel continuous — shrunk/condensed at top, not disappeared. This communicates "the label is still there; we're just checking." Inline response appears in place of the two option buttons (they fade out). Continue appears below.

---

### S-13 — Program Introduction

**Background:** White / neutral surface
**Layout:** Top-anchored list

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Progress indicator | Step dots, step 4 of 4 active | ○ ○ ○ ● |
| MIDDLE | Headline | H1 | Here's how the next 42 days work. |
| MIDDLE | Bullet row 1 | Icon + body text | One daily task, tailored to your [label] |
| MIDDLE | Bullet row 2 | Icon + body text | Log your sleep each morning — takes under a minute |
| MIDDLE | Bullet row 3 | Icon + body text | Two live sessions: Day 5 and Day 33 |
| MIDDLE | Bullet row 4 | Icon + body text | Earn points, build your streak, and see your results on Day 42 |
| BOTTOM | Primary CTA | Button, full-width, solid | Let's start |

**Spacing:** Headline → bullets: comfortable. Between bullets: comfortable. Bullets → CTA: generous.

**Interactions:**
- "Let's start" → S-14 (Home screen, Day 1)

**Stitch notes:** Each bullet has a distinct icon (task, sleep, video/calendar, trophy). Icons should be consistent line-style. [label] in bullet 1 is dynamically replaced with the employee's assigned label.

---

## DAILY CHECK-IN FLOW

---

### S-14 — Home Screen: Check-in Pending

**Background:** White / neutral surface
**Layout:** Scrollable, card-based

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header bar | App bar | Reset-to-Rest wordmark (left) · Profile avatar (right) |
| TOP | Greeting | H2 | Good morning, [First name]. |
| TOP | Day + week label | Caption | Day [N] · Week [W] |
| MIDDLE | Task card | Large card, elevated | — |
| — | — Section label | Eyebrow text inside card | Today's task |
| — | — Task title | H3 inside card | [Label-specific task title — from content team] |
| — | — Task description | Body inside card, 1 sentence | [Label-specific task description] |
| — | — CTA | Button, full-width, solid inside card | Mark done |
| MIDDLE | Sleep log card | Card, outlined, below task card | — |
| — | — Section label | Eyebrow text | Last night's sleep |
| — | — Status | Body, secondary | Log opens after you mark today's task done |
| — | — Fields (inactive) | Greyed input rows | Went to bed · Woke up · How was it? |
| BOTTOM | Streak + points bar | Inline stat row | 🔥 [N]-day streak · [X] pts this week |
| BOTTOM | Leaderboard teaser | Small card or banner | [Rank or progress preview — label-aware] |
| BOTTOM NAV | Navigation | Tab bar | Home · Leaderboard · Badges · Settings |

**Spacing:** Header → greeting: tight. Greeting → task card: comfortable. Task card → sleep log card: comfortable. Sleep log → stat row: comfortable.

**Interactions:**
- "Mark done" → S-15 (task done, sleep log active)
- Leaderboard teaser → S-25 or S-26 (label-aware)
- Bottom nav tabs → respective screens

**Stitch notes:** Sleep log card is visually muted (greyed fields, locked state). The task card is the dominant element — largest card, most visual weight. Stat row is compact, above the leaderboard teaser.

---

### S-15 — Home Screen: Task Done / Sleep Log Active

**Background:** White / neutral surface
**Layout:** Same card layout as S-14, updated states

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header + greeting | Same as S-14 | — |
| MIDDLE | Task card | Card, completed state | — |
| — | — Task title | H3, with strikethrough | [Task title] |
| — | — Done indicator | Icon + label | ✓ Done |
| — | — CTA | Button, disabled/ghost | Done ✓ |
| MIDDLE | Sleep log card | Card, active — elevated, full fields visible | — |
| — | — Section label | Eyebrow text | Last night's sleep |
| — | — Bedtime field | Time picker input row | Went to bed · [11:00 PM default] |
| — | — Wake time field | Time picker input row | Woke up · [7:00 AM default] |
| — | — Quality field | 5-star rating row | How was it? · ★★★★★ |
| — | — CTA | Button, full-width, solid | Done |
| BOTTOM | Streak + points bar | Same as S-14 | — |
| BOTTOM NAV | Navigation | Tab bar | — |

**Interactions:**
- Bedtime field tap → time picker (native, 12h format)
- Wake time field tap → time picker
- Star rating → tap star to select (1–5)
- "Done" → validate all fields complete → S-18 (confirmation) OR inline error on incomplete fields
- Incomplete field inline error: `Add a [bedtime / wake time / sleep rating] to complete your sleep log.`

**Stitch notes:** Sleep log card animates up (slides into view) as task card collapses. The two cards should feel connected — task done → sleep log unlocked is a single seamless transition. Time picker defaults shown in field rows before tapping.

---

### S-16 — Home Screen: Check-in Complete

**Background:** White / neutral surface
**Layout:** Same layout, both cards in done state

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header + greeting | Same | — |
| MIDDLE | Task card | Completed, greyed | ✓ Done |
| MIDDLE | Sleep log card | Completed, greyed | ✓ Logged |
| MIDDLE | Tomorrow preview | Small card, below | Come back tomorrow for Day [N+1] |
| BOTTOM | Streak + points bar | Updated values | 🔥 [N]-day streak · [X] pts this week |
| BOTTOM | Leaderboard teaser | Updated rank | — |
| BOTTOM NAV | Navigation | Tab bar | — |

**Stitch notes:** Both cards greyed/muted. A "Come back tomorrow" preview card appears below to signal continuation. This is a resting state — nothing demands attention.

---

### S-17 — (Integrated into S-15 — Sleep log is not a separate screen)

*Sleep log lives within the home screen card. No separate screen required.*

---

### S-18 — Check-in Confirmation Screen

**Background:** Brand colour wash (light, celebratory but calm)
**Layout:** Centre-weighted, auto-dismisses after 2.5s

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Headline | H1, large, centred | Day [N] done. |
| MIDDLE | Points line | Body, centred | +[X] pts · [Y] pts this week |
| MIDDLE | Streak line | Body, centred, with streak icon | [N]-day streak |
| BOTTOM | Dismiss hint | Caption, centred, faded | Tap anywhere to continue |

**Timing:** Auto-dismisses after 2.5 seconds. Tapping anywhere dismisses immediately.

**Interactions:**
- Auto-dismiss or tap → S-16 (home, complete state)
- If badge triggered: → S-23 (badge overlay) instead of S-16

**Stitch notes:** Full-screen overlay. Minimal content — 3 lines + dismiss hint. The restraint is intentional. No confetti at this stage (confetti lives in milestone screens). Count-up animation on points (+0 → +X, 400ms). Background colour is a soft version of the brand colour — not white, not a celebration burst.

---

## STREAK STATES

---

### S-19 — Grace Period Card

**Background:** Warm neutral (distinct from error red and success green)
**Layout:** Full-screen card replacement of home screen

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header | App bar | Reset-to-Rest |
| MIDDLE | Icon | Medium icon, centred | Shield or similar "protected" motif |
| MIDDLE | Headline | H2, centred | You missed yesterday. |
| MIDDLE | Body line 1 | Body, centred | Your [N]-day streak is still here — this is your one grace day for the program. |
| MIDDLE | Body line 2 | Body, centred, secondary | Today's check-in is ready when you are. |
| MIDDLE | Streak counter | Large number + label | [N] · day streak |
| BOTTOM | Primary CTA | Button, full-width, solid | I'm back — let's go |

**Spacing:** Icon → headline: comfortable. Between body lines: tight. Body → streak counter: comfortable. Counter → CTA: generous.

**Interactions:**
- CTA → S-14 (home, check-in pending — today's task)

**Stitch notes:** Warm amber/ochre tone — honest but not alarming. Streak counter shows the preserved number prominently. This screen replaces the normal home screen on app open after a 1-day miss.

---

### S-20 — Streak Break Card

**Background:** Light neutral (not red — no punishment signal)
**Layout:** Full-screen card replacement

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header | App bar | Reset-to-Rest |
| MIDDLE | Headline | H2, centred | You missed a few days. |
| MIDDLE | Body line 1 | Body, centred | Your streak has reset to zero. Your points and progress are still here. |
| MIDDLE | Body line 2 | Body, centred, secondary | Missing days happens. What matters is coming back. |
| MIDDLE | Streak counter | Large number, neutral colour | 0 · day streak |
| MIDDLE | Best streak | Caption, secondary | Longest streak: [N] days |
| MIDDLE | Hard week link | Text link, centred, small | Hard week? |
| BOTTOM | Primary CTA | Button, full-width, solid | Start today's check-in |

**"Hard week?" state (tapped):**
- Link disappears
- Inline 1-line response fades in: `Got it. Today's a fresh start.`
- CTA remains visible

**Interactions:**
- CTA → S-14 (home, check-in pending)
- "Hard week?" → inline response appears; { System: log hard_week_signal }

**Stitch notes:** Streak counter shows 0 in a neutral way — no red colour, no × icon. "Best streak" is a secondary stat that preserves something positive. "Hard week?" link is subtle — small, secondary, not drawing attention but available. No haptic on this screen.

---

## STREAK MILESTONE SCREENS

---

### S-21 — 7-Day Milestone (Inline on Confirmation)

**Background:** Same as S-18 (confirmation screen, brand colour wash)
**Layout:** Upgraded version of S-18 — streak line gets emphasis

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Headline | H1, large | Day [N] done. |
| MIDDLE | Points line | Body | +[X] pts · [Y] pts this week |
| MIDDLE | Streak line — upgraded | Body, with pulse animation | **7-day streak** |
| MIDDLE | Milestone message | Body, secondary, appears below streak | Seven days straight. The habit is starting. |
| BOTTOM | Dismiss hint | Caption | Tap anywhere to continue |

**Animation:** Streak number pulses once (scale 1→1.15→1, 300ms). Milestone message fades in below.

**Note:** No separate overlay — this is an inline upgrade of S-18. The confirmation screen gains one additional line.

**Stitch notes:** The 7-day milestone is deliberately contained — no full-screen takeover. The upgrade is the pulse + one extra line. This sets the right expectation that bigger milestones are more dramatic.

---

### S-22 — 42-Day Celebration (Full-Screen)

**Background:** Animated gradient, slow-moving (brand colours)
**Layout:** Centre-weighted, full-screen takeover

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Confetti | Particle system | 40–50 particles, 3s burst then fade |
| MIDDLE | Completion badge | Large badge illustration, centred | Full Reset badge (scale-in animation) |
| MIDDLE | Headline | H1, large, centred | 42 days. |
| MIDDLE | Body line 1 | Body, centred | You showed up every day of this program. |
| MIDDLE | Body line 2 | Body, centred, secondary | That's not an accident — it's a pattern you built. |
| BOTTOM | Primary CTA | Button, full-width, solid | See my results |

**Does not auto-dismiss.** Employee must tap CTA to proceed.

**Interactions:**
- CTA → S-30 (Day 42 intro) or directly to S-31 retake flow

**Stitch notes:** This is the only full-screen celebration in the product. Animated gradient background. Confetti burst from badge centre. Badge scales in (spring animation). Does not auto-dismiss — this moment is earned, employee controls when they move on.

---

## BADGE

---

### S-23 — Badge Unlock Overlay

**Background:** Dark scrim (rgba 0,0,0,0.85) over home screen
**Layout:** Centre-weighted modal overlay

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Dismiss button | Icon button, top-right | × (visible immediately, before animation completes) |
| MIDDLE | Badge icon | Large badge illustration | [Badge-specific icon, scales in with glow] |
| MIDDLE | Confetti | Particle system | 20–25 particles, 1.5s burst |
| MIDDLE | Badge name | H2, centred, light on dark | [Badge name — e.g. "First Week"] |
| MIDDLE | Badge description | Body, centred, secondary | [Badge description — e.g. "Seven consecutive check-ins completed"] |
| BOTTOM | Share button | Button, outlined, appears after animation | Share |
| BOTTOM | Dismiss hint | Caption, centred | Tap anywhere to close |

**Animation sequence (see FP-05):**
1. Dark scrim fades in
2. Badge scales in (0.3→1, 350ms, spring) with radial glow
3. Confetti bursts (1.5s)
4. Badge name + description fade in
5. Share button appears

**Interactions:**
- × button (always visible) → dismiss → S-16 (home complete) or next badge overlay
- Tap scrim → dismiss
- "Share" → native share sheet → returns to overlay → dismiss

**Stitch notes:** × button must be visible immediately — employee in a hurry can dismiss before animation finishes. Share button appears after animation, not before. Multiple badges: this overlay plays, then second overlay plays in sequence.

---

### S-24 — Badge Collection Screen

**Background:** White / neutral surface
**Layout:** Grid layout, scrollable

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Back chevron | Icon button | ← |
| TOP | Screen title | H2 | Your badges |
| MIDDLE | Badge grid | 2-column grid | All 8 badges |
| — | — Earned badge | Badge icon, full colour | [Badge name below icon] |
| — | — Locked badge | Badge icon, greyscale + lock overlay | Keep going to unlock this |
| BOTTOM NAV | Navigation | Tab bar | — |

**Badge grid order:** Streak badges first (7, 14, 21, 42-day), then milestone badges (Perfect Week, Week 1 Done, Live Session, Day 42).

**Interactions:**
- Tap earned badge → full-screen badge detail (badge icon + name + description + earn date + share button)
- Tap locked badge → brief tooltip: `Keep going to unlock this`

**Stitch notes:** Earned badges are visually dominant. Locked badges recede (greyscale). 2-column grid with comfortable padding. Badge names appear below icons in small label text.

---

## LEADERBOARD

---

### S-25 — Leaderboard: Competitive View (Sleep Debt / Balanced default)

**Background:** White / neutral surface
**Layout:** Scrollable ranked list

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Screen title | H2 | This week's standings |
| TOP | Week label | Caption | Week [W] · [Date range] |
| TOP | Toggle | Segmented control or tab | This week's standings · Your progress |
| MIDDLE | Rank list | Scrollable list | — |
| — | — Top 3 | Highlighted rank rows (1st, 2nd, 3rd) | [Rank · Display name · Points] |
| — | — Current employee | Sticky highlighted row | [Rank · Your name · Points] |
| — | — Other participants | Standard rank rows | [Rank · Display name · Points] |
| BOTTOM | Opt-out option | Text link, small, below list | Leave the leaderboard |
| BOTTOM NAV | Navigation | Tab bar | — |

**Interactions:**
- Toggle → S-26 (personal progress)
- "Leave the leaderboard" → S-27 (opt-out bottom sheet)

**Stitch notes:** Employee's own row is sticky — always visible regardless of scroll position. Display names only (no photos required for MVP). Points shown as numbers. Top 3 rows have subtle distinction (medal icons or rank number styling).

---

### S-26 — Leaderboard: Personal Progress View (Stress Load default)

**Background:** White / neutral surface
**Layout:** Chart + stat rows, scrollable

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Screen title | H2 | Your progress |
| TOP | Toggle | Segmented control | Your progress · See group ranking |
| MIDDLE | Line chart | Chart component | Daily dual-action completion, Week 1 → today |
| MIDDLE | Stat row 1 | Stat block | Points this week: [X] / 100 |
| MIDDLE | Stat row 2 | Stat block | Streak: [N] days |
| MIDDLE | Stat row 3 | Stat block | Week-over-week: Last week [X] pts → This week [Y] pts |
| BOTTOM NAV | Navigation | Tab bar | — |

**Interactions:**
- Toggle → S-25 (competitive view)

**Stitch notes:** Line chart is the primary visual. X-axis: days. Y-axis: completion (0–100%). Keep it simple — one line, no legend needed. Stat rows below are secondary context.

---

### S-27 — Leaderboard Opt-Out Bottom Sheet

**Background:** White sheet over leaderboard screen (dark scrim behind)
**Layout:** Bottom sheet, partial height

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| SHEET TOP | Handle | Drag handle | — |
| SHEET MIDDLE | Headline | H3 | Leave the group ranking? |
| SHEET MIDDLE | Explanation | Body | Your name and score will be removed from everyone else's view within 24 hours. |
| SHEET MIDDLE | Reassurance | Body, secondary | Your points and personal progress stay exactly as they are. |
| SHEET BOTTOM | Confirm CTA | Button, full-width, solid | Yes, leave the ranking |
| SHEET BOTTOM | Cancel | Button, full-width, outlined | Cancel |

**Interactions:**
- "Yes, leave the ranking" → { System: opt-out } → sheet dismisses → S-26 (personal progress, now default) → inline confirmation appears at top
- "Cancel" → sheet dismisses → returns to S-25

**Inline confirmation (appears top of S-26 after opt-out):**
> You're off the leaderboard. Your progress view is now your default.

**Stitch notes:** Bottom sheet slides up from bottom. Drag handle at top. Cancel is below confirm — standard destructive action pattern (confirm is primary). No red colour — opting out is a valid choice.

---

## WEBINAR

---

### S-28 — Webinar Card (Pre-Live State)

**Background:** Embedded card within home screen feed OR dedicated webinar screen
**Layout:** Card component, appears between task card and stat row on home screen

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| CARD TOP | Event label | Eyebrow text + calendar icon | Live: Reset Session [1 / 2] |
| CARD MIDDLE | Date + time | Body, bold | [Date, Time] |
| CARD MIDDLE | Label-specific teaser | Body, 1 sentence | [Label-specific teaser — see ux-writing.md S8] |
| CARD BOTTOM | Add to calendar | Button, outlined | Add to calendar |
| CARD BOTTOM | Join (greyed) | Button, solid, disabled | Join now (available on event day) |

**On event day — live state:**
- "Join now" button becomes active (solid, tappable)
- Tap → opens external platform URL (Zoom / Teams)
- { System: log webinar_cta_tapped = true }

**Interactions:**
- "Add to calendar" → native calendar deep link
- "Join now" (live) → external webinar URL

**Stitch notes:** Card appears in home feed from Day 3 onwards. Pre-live: "Join now" is visually present but disabled (greyed) to set expectations. On event day the card is unchanged except the button activates.

---

### S-29 — Post-Webinar Screen

**Background:** White / neutral surface
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Back / close | Icon button | ← |
| TOP | Screen title | H2 | Session replay available. |
| MIDDLE | Replay player | Embedded webview or video card | [Replay link — external] |
| MIDDLE | Reflection prompt | Body, optional | Anything from today you want to try? |
| MIDDLE | Text input | Text area, optional | [Open text — not required] |
| BOTTOM | Primary CTA | Button, full-width, solid | Back to home |

**Interactions:**
- Play button → opens replay (embedded or external)
- Text input → optional entry; { System: log webinar_reflection if submitted }
- "Back to home" → S-14 or S-16 (depending on check-in status)

**Stitch notes:** Reflection prompt is clearly optional — no asterisk, no required indicator. The replay is the primary content. CTA anchors to bottom.

---

## DAY 42 RETAKE

---

### S-30 — Day 42 Intro Screen

**Background:** Brand colour wash (milestone tone — distinct from daily check-in)
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Headline | H1, large, centred | You made it to Day 42. |
| MIDDLE | Stat row | 3 inline stat blocks | Days completed: [N] of 42 · Total points: [X] of 600 · Longest streak: [N] days |
| BOTTOM | Primary CTA | Button, full-width, solid | Take your final assessment |

**Spacing:** Headline → stats: comfortable. Stats → CTA: generous.

**Interactions:**
- CTA → HRA retake (reuses S-06/S-07/S-08 screens) → result screen

**Stitch notes:** Simple, dignified. The three stats are the only content — they summarise what the employee actually did. No illustration needed; the numbers do the work. CTA is direct.

---

### S-31 — Result Screen: Scenario A (Improved Both)

**Background:** Positive tone — warm green wash, desaturated
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Headline | H1, centred | Your reset worked. |
| MIDDLE | Score comparison | Two-column comparison block | — |
| — | — Sleep score | Label + Day 1 value → Day 42 value, green delta | Sleep · [X] → [Y] ↑ |
| — | — Stress score | Label + Day 1 value → Day 42 value, green delta | Stress · [X] → [Y] ↑ |
| MIDDLE | Message | Body, centred | Your sleep and stress scores both improved over 42 days. You shifted both dimensions — that's the full reset. |
| BOTTOM | Primary CTA | Button, full-width, solid | See my certificate |

**Interactions:**
- CTA → S-33 (completion certificate)

**Stitch notes:** Score comparison uses a simple two-column layout: Day 1 | Day 42 with an upward arrow delta in the label colour. Positive but not over-celebratory — the copy does the work, not the design.

---

### S-32 — Result Screen: Scenario D (No Change)

**Background:** Neutral — same surface as standard screens (no positive or negative colour signal)
**Layout:** Centre-weighted, copy-led

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Headline | H1, centred | You showed up for 42 days. |
| MIDDLE | Score comparison | Two-column block | — |
| — | — Sleep score | Neutral colour (no red, no green) | Sleep · [X] → [Y] |
| — | — Stress score | Neutral colour | Stress · [X] → [Y] |
| MIDDLE | Message line 1 | Body, centred | Your scores look similar to Day 1. Self-reported assessments don't always capture what's changed. |
| MIDDLE | Message line 2 | Body, centred | What you did build is the habit of checking in every day. That pattern is yours now — it doesn't stop on Day 43. |
| MIDDLE | Message line 3 | Body, centred, secondary | Forty-two days of practice is real, whether the numbers moved or not. |
| BOTTOM | Primary CTA | Button, full-width, solid | See my certificate |

**Interactions:**
- CTA → S-33 (certificate — identical to all other outcomes)

**Stitch notes:** This screen must look identical in structure to S-31. The only difference is content and the absence of green/positive colour on the delta. No downward arrows, no red. The certificate CTA is unconditional — same label, same prominence as all other outcome screens. The three-line message is the most carefully written copy in the product — do not compress it.

---

### S-33 — Completion Certificate

**Background:** Premium feel — off-white, subtle texture or border
**Layout:** Certificate proportions, portrait

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Program name | H3, centred, spaced tracking | 42-Day Reset |
| MIDDLE | Certificate title | H1, large, centred | [First name]'s Reset — Complete |
| MIDDLE | Badge | Full Reset badge illustration, centred | — |
| MIDDLE | Stats block | 4-row stat list | Program dates · Label · Total points · Longest streak |
| BOTTOM | Save button | Button, outlined | Save to photos |
| BOTTOM | Share button | Button, solid | Share |
| BOTTOM | Continue link | Text link | Continue |

**Interactions:**
- "Save to photos" → saves certificate image to camera roll
- "Share" → native share sheet
- "Continue" → S-34 (post-program screen)

**Stitch notes:** The certificate is the one screen in the product that can look premium and distinctive — border, off-white background, spaced lettering. It should feel like something worth saving. The badge sits centrally as the visual anchor.

---

### S-34 — Post-Program Home Screen

**Background:** White / neutral surface — same as normal home
**Layout:** Same home screen structure, resting state

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| TOP | Header | App bar | Reset-to-Rest |
| MIDDLE | Program complete card | Large card, full-width | Program complete — Day 42 ✓ |
| MIDDLE | What comes next section | Section headline + 3 bullet list | What comes next. · [3 label-specific habit suggestions] |
| MIDDLE | Feedback prompt | Body + text input | What worked for you in this program? |
| BOTTOM | CTA | Button, full-width, solid | Done |
| BOTTOM NAV | Navigation | Tab bar (leaderboard frozen, badges read-only) | — |

**Label-specific habits (pulled from ux-writing.md):**

*Sleep Debt:*
1. Keep a consistent bed and wake time — even on weekends
2. A 10-minute screen-free wind-down before bed
3. Log your sleep informally once a week to spot patterns

*Stress Load:*
1. A 5-minute transition ritual when you finish work
2. Write down tomorrow's tasks before you close your laptop — let them go for the night
3. Protect one hour before bed from email and messages

*Balanced:*
1. Keep your sleep schedule consistent
2. Use your wind-down routine even when things feel fine
3. Check in with your stress level once a week — it's easier to manage early

**Stitch notes:** Daily task card is replaced by program complete card. No new check-in is possible. Leaderboard tab shows frozen final standings. Badge tab shows full collection. Feedback input is optional.

---

## ERROR STATES

---

### S-35 — No Internet Connection

**Background:** White / neutral surface
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Icon | Medium icon | No signal / offline motif |
| MIDDLE | Headline | H2, centred | No connection. |
| MIDDLE | Body | Body, centred | Your check-in will save as soon as you're back online. |
| BOTTOM | CTA | Button, full-width, outlined | Try again |

**Interactions:**
- "Try again" → retry connection check → if connected: resumes previous screen; if not: stays on S-35

**Stitch notes:** Presented as a full-screen state only when connectivity is required for an action. For read-only screens (badge collection, leaderboard from cache), show an inline banner instead of blocking the full screen.

---

### S-36 — Check-in Submit Failure

**Background:** White / neutral surface
**Layout:** Centre-weighted

| Zone | Component | Type | Content |
|------|-----------|------|---------|
| MIDDLE | Icon | Medium icon | Warning (not error — inputs are preserved) |
| MIDDLE | Headline | H2, centred | Something went wrong. |
| MIDDLE | Body | Body, centred | Your check-in didn't save. Your answers are still here — tap to try again. |
| BOTTOM | CTA | Button, full-width, solid | Try again |

**Interactions:**
- "Try again" → re-submit with existing inputs preserved → if success: S-18 (confirmation); if fail again: stays on S-36

**Stitch notes:** Inputs are preserved in state — the employee should never need to re-enter their sleep log data. The warning icon (not error) signals that this is a temporary problem, not a user mistake. Do not clear fields on retry.

---

## Screen Index

| ID | Screen | Flow |
|----|--------|------|
| S-01 | Welcome | Onboarding |
| S-02 | Account creation | Onboarding |
| S-03 | Notification permission | Onboarding |
| S-04 | Privacy commitment | Onboarding |
| S-05 | HRA introduction | Onboarding |
| S-06a–d | HRA sleep questions (Q1–Q4) | Onboarding |
| S-07 | HRA section transition | Onboarding |
| S-08a–d | HRA stress questions (Q5–Q8) | Onboarding |
| S-09 | Label reveal — Sleep Debt | Onboarding |
| S-10 | Label reveal — Stress Load | Onboarding |
| S-11 | Label reveal — Balanced | Onboarding |
| S-12 | Does this feel right? | Onboarding |
| S-13 | Program introduction | Onboarding |
| S-14 | Home — check-in pending | Daily loop |
| S-15 | Home — sleep log active | Daily loop |
| S-16 | Home — complete | Daily loop |
| S-18 | Check-in confirmation | Daily loop |
| S-19 | Grace period card | Streak states |
| S-20 | Streak break card | Streak states |
| S-21 | 7-day milestone (inline) | Milestones |
| S-22 | 42-day celebration | Milestones |
| S-23 | Badge unlock overlay | Badges |
| S-24 | Badge collection | Badges |
| S-25 | Leaderboard — competitive | Leaderboard |
| S-26 | Leaderboard — personal progress | Leaderboard |
| S-27 | Opt-out bottom sheet | Leaderboard |
| S-28 | Webinar card | Webinar |
| S-29 | Post-webinar screen | Webinar |
| S-30 | Day 42 intro | Day 42 |
| S-31 | Result — Scenario A | Day 42 |
| S-32 | Result — Scenario D | Day 42 |
| S-33 | Completion certificate | Day 42 |
| S-34 | Post-program home | Day 42 |
| S-35 | No internet | Errors |
| S-36 | Check-in submit failure | Errors |

---

*Save path: `/reset-to-rest/docs/wireframe-spec.md`*
*Next: Stitch — generate screens using this spec*
