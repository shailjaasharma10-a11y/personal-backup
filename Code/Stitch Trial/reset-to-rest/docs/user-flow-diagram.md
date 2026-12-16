# User Flow Diagrams — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27
**References:** PRD-reset-to-rest.md, experience-map.md, journey-map.md

---

## Notation Key

```
( )          Entry / End point
[ ]          Screen — a view the user sees
< >          Decision — branching point
{ }          System process — backend operation
[[ ]]        Action — something the user does
→            Flow direction (labeled with trigger or action)
- - →        Async / background process
```

---

## Flow 1 — Employee First-Open (Onboarding + HRA)

**Goal:** Employee installs the app, completes the HRA, receives their label, and understands what happens next.
**Entry:** Employee taps the invitation link in their email.
**End:** Employee lands on the Day 1 home screen, label assigned, program introduced.

```
( Start: invitation email received )
  → [tap "Join the program"]

< App installed? >
  NO  → [App Store / Play Store install prompt]
       → [install app]
  YES → [deep link opens app directly]

[ Welcome Screen ]
  "Reset-to-Rest — [Company Name]'s 42-Day Challenge"
  → [tap "Get started"]

[ Account Creation ]
  < SSO configured for this company? >
    YES → [tap "Continue with [Google / Microsoft]"]
         { System: SSO authentication }
         <Auth successful?>
           YES → continue
           NO  → [SSO error — try again or contact IT]
    NO  → [enter email, create password]
         { System: verify email matches invited list }
         <Email recognised?>
           YES → continue
           NO  → [error: "This email wasn't invited — check your invitation email or contact HR"]

{ System: create employee account, link to cohort }

[ Notification Permission Screen ]
  "Daily nudges keep your streak alive.
   We'll only notify you once a day."
  → [tap "Allow notifications"] → { System: request iOS/Android permission }
                                   <Permission granted?>
                                     YES → { System: log push_enabled = true }
                                     NO  → { System: log push_enabled = false,
                                             flag for email fallback }
                                           [in-app banner: "No problem — we'll
                                            email you instead. Check your inbox
                                            each morning."]
  → [tap "Not now"] → same as NO path above

[ Privacy Commitment Screen ]
  "Your answers are yours. Your employer will only ever see
   group totals — never your name or score."
  → [tap "I understand, continue"]

[ HRA Introduction ]
  "8 quick questions. 90 seconds.
   Your answers shape your personal 42-day plan."
  → [tap "Start assessment"]

[ HRA — Q1 of 8 ] (sleep: duration)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]          primary path
  → [tap "Skip" top-right]                  secondary path
  { System: record Q1 response (0–3 pts) OR record Q1 = skipped, apply default = 1 }

[ HRA — Q2 of 8 ] (sleep: onset / time to fall asleep)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q2 response (0–3 pts) OR record Q2 = skipped, apply default = 1 }

[ HRA — Q3 of 8 ] (sleep: wind-down routine quality)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q3 response (0–3 pts) OR record Q3 = skipped, apply default = 1 }

[ HRA — Q4 of 8 ] (sleep: screen use before bed)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q4 response (0–3 pts) OR record Q4 = skipped, apply default = 1 }

[ HRA — Section Transition Screen ]
  Header: "That's your sleep picture."
  Body: "Now four quick questions about stress and energy."
  Progress indicator: ●●●●○○○○  (4 of 8 done)
  → [tap "Continue"] — no skip option on this screen
  → auto-advances after 3 seconds if no interaction

[ HRA — Q5 of 8 ] (stress: work rumination after hours)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q5 response (0–3 pts) OR record Q5 = skipped, apply default = 1 }

[ HRA — Q6 of 8 ] (stress: afternoon energy crashes)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q6 response (0–3 pts) OR record Q6 = skipped, apply default = 1 }

[ HRA — Q7 of 8 ] (stress: overall stress level)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "Next"]
  → [tap "Skip" top-right]
  { System: record Q7 response (0–3 pts) OR record Q7 = skipped, apply default = 1 }

[ HRA — Q8 of 8 ] (stress: mood stability)
  Top-right: "Skip" (text link, secondary)
  → [select answer] → [tap "See my results"]
  → [tap "Skip" top-right] → [tap "See my results"]
  { System: record Q8 response (0–3 pts) OR record Q8 = skipped, apply default = 1 }

{ System: HRA Scoring Algorithm }
  sleep_score  = Q1 + Q2 + Q3 + Q4   (0–12; skipped Qn = 1)
  stress_score = Q5 + Q6 + Q7 + Q8   (0–12; skipped Qn = 1)
  delta        = sleep_score – stress_score

  Skip policy: default of 1 is the conservative midpoint (0–3 scale).
  It avoids penalising or rewarding skipped questions and keeps the label
  assignment stable. If all 8 questions are skipped: score = 4/4 → delta = 0
  → Balanced (valid fallback). { System: log skipped_questions count per employee }
  { System: if avg skipped_questions > 2 across cohort → alert PM to review
    question clarity }

  < delta ≥ +2 ?>  → label = "Sleep Debt"
  < delta ≤ −2 ?>  → label = "Stress Load"
  < −1 ≤ delta ≤ +1 ?> → label = "Balanced"
  (Boundary: 6/6 → delta = 0 → Balanced)

  { System: persist label, configure task feed for label }

[ Label Reveal Screen ]
  Headline: "You're [Sleep Debt / Stress Load / Balanced]"
  2-sentence explanation tailored to label
  → animation: label card slides in

[ Label Acknowledgement — "Does this feel right?" ]
  → [tap "Yes, this fits"] → continue
  → [tap "Not quite"] →
      { System: log label_doubt = true }
      [soft response: "Thanks for telling us. Your plan is still
       personalised for this direction. If it doesn't feel right
       after a few days, you can share feedback in Settings."]
      → continue (label does not change)

  { System: if > 20% of cohort taps "Not quite" → alert PM }

[ Program Introduction Screen ]
  "Here's how the next 42 days work:"
  - One task each day, tailored to your [label]
  - Log your sleep each morning (< 60 seconds)
  - Earn points, build your streak, unlock badges
  - Two live webinars: Day 5 and Day 33
  → [tap "Let's go"]

[ Day 1 Home Screen ]
  - Today's task card (Day 1 task for their label)
  - Sleep log card (greyed — "Log tomorrow morning")
  - Streak counter: Day 1
  - Points: 0 / 100 this week
  - Leaderboard teaser (cohort is starting — everyone at 0)

( End: employee on Day 1 home screen, HRA complete, label assigned )
```

**Error paths:**
- SSO auth fails → email fallback, IT contact surfaced
- Email not on invited list → clear error, directs to HR
- Notification permission denied → email fallback flagged immediately (not buried in settings)
- HRA partially completed and app closed → progress saved; resumes from last answered question on next open

---

## Flow 3 — Daily Check-in Loop (Days 2–41)

**Goal:** Employee completes the daily task acknowledgement and sleep log in under 60 seconds.
**Entry:** Push notification tap (primary) or direct app open (secondary).
**End:** Today's check-in confirmed; points and streak updated.

```
( Start: push notification received — "Day [N] — your task is ready" )
  → [tap notification]

  OR

( Start: employee opens app directly )

[ Home Screen — Check-in Pending ]
  Today's card visible:
  - Task title and brief (label-specific, one sentence)
  - "Mark done" button
  - Sleep log section below
  - Streak counter
  - Points this week

  < Has employee already checked in today? >
    YES → [Home Screen — Check-in Complete state] (see below)
    NO  → continue

[ Task Card — Active ]
  Task title + one-sentence description (label-specific)
  → [tap "Mark done"]

{ System: record task_complete = true, timestamp, Day N }
{ System: award task points (within 100/week cap check) }

[ Sleep Log Card — Activated ]
  (appears immediately after task mark-done, no navigation)
  Fields:
  - "When did you go to bed last night?" → time picker (12h format, defaults to 11:00 PM)
  - "When did you wake up?" → time picker (defaults to 7:00 AM)
  - "How was your sleep?" → 1–5 star rating

  < All fields completed? >
    NO  → fields with missing input highlighted; cannot submit
    YES → [tap "Done"]

{ System: record sleep log entry — bedtime, wake time, quality, date }
{ System: award sleep log points (within 100/week cap) }
{ System: update streak counter }
{ System: check badge triggers — see Flow 6 }

[ Check-in Confirmation Screen ]
  "Done. Day [N] complete."
  - Points earned today: +[X] pts
  - Streak: [N] days
  - Points this week: [X] / 100
  < Badge unlocked today? >
    YES → [transition to badge unlock animation — see Flow 6]
    NO  → continue

  → [tap anywhere to dismiss] OR auto-dismiss after 2 seconds

[ Home Screen — Check-in Complete ]
  - Today's card: greyed out "Done ✓"
  - Streak counter updated
  - Points updated
  - Leaderboard teaser (rank or personal progress, label-aware)
  - Tomorrow's task preview: "Come back tomorrow for Day [N+1]"

( End: check-in complete for Day N )
```

**Edge cases:**

```
< What if employee opens app but doesn't complete task? >
  → Task card remains pending
  → If app closed: streak at-risk push fires at 8 PM local time
    "Day [N] — don't lose your [X]-day streak. 4 hours left."
  → Midnight: if task not complete, streak state evaluated (see Flow 4)

< What if it's past midnight but employee is still logging for yesterday? >
  → Grace window: allow backdated log up to 2:00 AM local time
  → After 2:00 AM: day is officially missed
```

**Sleep log time picker details:**
- 12h format with AM/PM toggle
- "Last night" is always the night before the current calendar date
- If opened after midnight: "last night" = yesterday, clearly labelled
- Defaults: bed = 11:00 PM, wake = 7:00 AM (can be changed)
- Edge: bedtime AFTER midnight handled (e.g. 1:00 AM — user selects next day AM)

---

## Flow 4 — Streak Break Recovery

**Goal:** An employee who missed one or more days finds a clear path back into the program without feeling they've failed.
**Entry:** Employee opens app after missing Day N.
**End:** Employee commits to continuing and completes today's check-in.

```
( Start: employee opens app after missing ≥ 1 day )

{ System: calculate days_missed = current_day – last_check_in_day – 1 }

< days_missed = 1? >    (missed exactly one day)

  YES → [ Streak Grace Period Screen ]
        "You missed yesterday. Your streak is safe — for now."
        - Streak counter: [N] days (preserved)
        - Grace note: "This is your one grace day for this program."
        - Today's task card visible below
        → [tap "I'm back — let's go"]
        → continues to today's Task Card (Flow 3)
        { System: grace_period_used = true; no further grace periods }

        NOTE: If grace_period_used already = true:
        → [ Streak Break Screen — Second Miss ] (see below)

< days_missed ≥ 2? >    (streak is genuinely broken)

  YES → [ Streak Break Screen ]
        Headline: "You missed a few days. That's okay."
        - Streak counter reset to: 0
        - Copy: "Everyone misses days. What matters is coming back.
                 Your progress and points are still here."
        - Today's task card visible below
        - Soft acknowledgement: "Hard week?" button (optional tap)

        < Taps "Hard week?"? >
          YES → { System: log hard_week_signal = true }
                [micro-screen: "Got it. Today's a fresh start."]
          NO  → continue

        → [tap "Start today's check-in"]
        → continues to today's Task Card (Flow 3)
        { System: reset streak = 0, start new streak from today }
        { System: next streak badge target recalculates from Day 0 }

  NO → (days_missed = 0: normal daily flow — see Flow 3)
```

**Points and streak implications:**
- Missed days: 0 pts awarded for those days (no backdating)
- Grace period: streak preserved; full points available for today
- Streak break: streak resets to 0; today's points still earnable; cumulative total unaffected
- The 7-day streak badge clock resets (next target: 7 consecutive days from today)

**Push notification path (streak at-risk):**
```
{ System: if check-in not complete by 8 PM local time }
  → push: "Day [N] — don't lose your [X]-day streak. A few hours left."
  → tap → opens Flow 3 directly to today's task card

{ System: if check-in not complete by midnight }
  → record missed day; apply grace period or streak break logic above
  → next morning push (Day N+1): "Yesterday slipped. Your streak
    is [preserved / reset]. Here's today — Day [N+1]."
    → tap → opens Flow 4 (streak recovery screen)
```

**Push-blocked employee path:**
```
{ System: if push_enabled = false for this employee }
  → send email at 8 AM local time: "Day [N] — your task is ready"
  → send email at 8 PM if not checked in: "Don't lose your streak"
  → email taps deep-link back to app check-in screen
  → streak and grace period logic identical to push path
```

---

## Flow 5 — Leaderboard

**Goal:** Employee views their ranking or personal progress in a way that motivates rather than demoralises.
**Entry:** Tap "Leaderboard" tab from Home or bottom nav.
**End:** Employee has seen their position / progress and returns to home or performs an action.

```
( Start: tap Leaderboard tab )

{ System: determine employee label }

< Label = Stress Load? >
  YES → [ Personal Progress View — Default ]
        Header: "Your progress"
        - Line chart: daily dual-action completion rate, Week 1 → today
        - Points earned this week: [X] / 100
        - Streak: [N] days
        - Week-over-week comparison: "Last week: [X] pts — This week: [Y] pts"
        - Small note at bottom: "Want to see the group ranking?" → [tap]

        < Taps "See group ranking"? >
          YES → [ Competitive Leaderboard View ] (shared below)
          NO  → stays on personal view

  NO  → (Label = Sleep Debt or Balanced)

< Label = Sleep Debt or Balanced? >
  YES → [ Competitive Leaderboard View — Default ]
        Header: "This week's leaderboard"
        - Ranked list: all opted-in participants, sorted by total points
        - Current employee's row: highlighted, sticky at visible position
        - Points visible: [participant display name] — [total pts]
        - Employee's rank: #[N] of [M] participants
        - Small note at bottom: "See your personal progress instead" → [tap]

        < Taps "Personal progress"? >
          YES → [ Personal Progress View ] (shared above)
          NO  → stays on leaderboard

[ Leaderboard — Opt-Out Path ]
  Both views show: "..." menu → "Opt out of leaderboard"
  → [ Opt-Out Confirmation Screen ]
    "You'll be removed from everyone's ranking.
     You can still see your own progress."
    [Cancel] [Yes, opt out]

    < Confirms opt-out? >
      YES → { System: set leaderboard_opted_out = true }
             { System: remove employee from all other participants' views within 24h }
             → [ Personal Progress View ] (now default, rank view hidden)
             → Settings option: "Re-join leaderboard" available
      NO  → returns to leaderboard view

[ Opt-Out Monitoring ]
  { System: daily — if opt-out rate > 30% of cohort → alert PM + Design }
  { System: if alert fires → PM reviews within 24h whether to flip
    default view for new cohort members }
```

---

## Flow 6 — Badge Unlock

**Goal:** Employee receives timely, celebratory recognition when a streak or milestone badge is earned.
**Entry:** System detects badge trigger at check-in completion.
**End:** Employee has seen the badge and optionally shared it.

```
( Trigger: check-in completes — system evaluates badge conditions )

{ System: badge trigger evaluation }
  Streak badges:  7-day, 14-day, 21-day, 42-day streak
  Milestone badges: (examples) Week 1 complete, Webinar attended,
                   Day 42 retake complete, Perfect week (7/7 dual-action)

< Any new badge earned today? >
  NO  → continue to standard confirmation screen (Flow 3)
  YES → continue

[ Badge Unlock Overlay ]
  (Full-screen modal, appears over check-in confirmation)
  - Badge icon: animated entrance (scale + glow)
  - Badge name: "[X]-Day Streak" / "Week 1 Complete" / etc.
  - One-line description: what this badge means
  - Confetti animation: brief (1.5 seconds)
  → [tap "View my badges"] → [ Badge Collection Screen ]
  → [tap "×" or swipe down] → dismiss, return to Home

[ Badge Collection Screen ]
  - Grid of all badges (earned: full colour; unearned: greyscale + locked icon)
  - Earned badge: tap → full-screen badge detail + earn date
  - Unearned badge: tap → "Keep going — [X] more days to unlock this"
  → Share button (on earned badge detail)

[ Share Flow — Optional ]
  → [tap Share icon on earned badge]
  → [ Share Sheet — native iOS/Android ]
    Options: save to photos, share to [native share targets]
    Note: share sheet is native OS component — no custom share screen required
  → [share or dismiss]

( End: badge acknowledged; employee returns to home or badge collection )
```

**Multiple badges in one day:**
- Show badges sequentially: first badge overlay → tap → second badge overlay → tap → home
- Maximum sequential overlays: 2 (edge case: first use after long absence where multiple milestones align)

---

## Flow 7 — Webinar Flow (Day 5 and Day 33)

**Goal:** Employee joins the live webinar and finds their way back to the app after it ends.
**Entry:** In-app webinar card (visible from Day 3) and push reminder on webinar day.
**End:** Employee has attended or missed the webinar, and the app surfaces a replay link within 2 hours of the live session ending.

```
( Pre-webinar: Days 3–4 — webinar card appears in Home feed )

[ Webinar Card — In-App ]
  "Live: [Week 1 / Week 5] Reset Session — [Date, Time]"
  - Label-specific teaser: "We'll cover [sleep debt wind-down tips /
    stress break techniques] specific to your plan."
  - [Add to calendar] button → native calendar deep link
  - [Join when it's live] button (greyed until webinar day)

( Webinar day: Day 5 or Day 33 )

{ System: send push at 1 hour before webinar start time }
  Push: "Your Reset session starts in 1 hour — [Time]. Don't miss it."
  → tap → opens app → [Webinar Card — Live State]

[ Webinar Card — Live State ]
  "Happening now — [Webinar title]"
  → [tap "Join now"]

{ System: open external platform URL (Zoom / Teams / Meet) }
  → [native app or browser — outside Reset-to-Rest app]
  → [user attends webinar]

{ System: log webinar_cta_tapped = true for this employee }
  (Cannot confirm attendance — external platform; tap is the proxy)

--- EXTERNAL PLATFORM: WEBINAR IN PROGRESS ---

( Post-webinar: within 2 hours of scheduled end time )

{ System: push notification to all cohort members }
  For employees who tapped "Join": "Great session — here's the replay
  in case you want to revisit anything."
  For employees who didn't tap: "Missed today's session? The replay
  is ready — the part about [label-specific topic] starts at [timestamp]."

  → push taps → deep link opens app → [ Post-Webinar Screen ]

[ Post-Webinar Screen ]
  - Replay available: embedded webview or external link to recording
  - "What did you take away?" — optional open text (not required)
    { System: if submitted → log webinar_reflection = true;
      display encouraging acknowledgement }
  - [tap "Back to home"] → Home Screen

< Employee opens app on webinar day without tapping push? >
  → [Webinar Card — Live State] visible in feed
  → Same flow as above

< Employee never opens app on webinar day? >
  → Email sent (backup channel): "Today's Reset session — join or
    save the replay." → email link opens app or external replay link

( End: webinar attended or replay accessed; employee returns to daily loop )
```

**Channel gap mitigation (from G3 experience map):**
- The post-webinar push is the designed "return path" that was previously missing
- Post-webinar screen eliminates the cold app re-open after the external handoff
- Replay embedded in-app rather than as a separate external link where possible

---

## Flow 8 — Day 42 Retake

**Goal:** Employee completes the Day 42 HRA retake, sees their progress delta, receives their completion certificate, and transitions to post-program state.
**Entry:** Day 42 push notification (Day 40 pre-notification + Day 42 main push).
**End:** Employee has seen their result, received their certificate, and the app is in post-program state.

```
( Day 40 — advance notice push )
  "Your 42-day reset ends in 2 days. Your results are waiting."
  → tap → opens [Day 42 Preview Screen]

[ Day 42 Preview Screen ]
  "In 2 days, you'll retake your 8-question assessment.
   You'll see exactly how your sleep and stress scores changed."
  → [tap "Remind me on Day 42"] → native calendar reminder set
  → [tap "I'll be there"] → dismiss

( Day 42 — main push, morning )
  "Today is Day 42. Your Reset journey is complete — see your results."
  → tap → opens [Day 42 Intro Screen]

[ Day 42 Intro Screen ]
  "You made it to Day 42."
  - Days completed: [N] of 42
  - Total points: [X] / 600
  - Longest streak: [N] days
  → [tap "Take your final assessment"]

[ HRA Retake — Q1–Q8 ]
  (Identical to Flow 2 HRA, same 8 questions in same order)
  → employee completes all 8 questions
  { System: record Day 42 HRA responses }
  { System: calculate Day 42 sleep_score and stress_score }
  { System: calculate delta vs. Day 1 scores }

{ System: determine outcome scenario }

  sleep_delta  = Day42_sleep_score  – Day1_sleep_score
  stress_delta = Day42_stress_score – Day1_stress_score

  Note: HRA is scored so LOWER = worse sleep/stress. A negative delta
  means the problem area has improved (score went down = fewer issues).

  < sleep_delta < 0 AND stress_delta < 0 ?>   → Scenario A: Improved Both
  < sleep_delta < 0 AND stress_delta ≥ 0 ?>   → Scenario B: Improved Sleep
  < sleep_delta ≥ 0 AND stress_delta < 0 ?>   → Scenario C: Improved Stress
  < sleep_delta ≥ 0 AND stress_delta ≥ 0 ?>   → Scenario D: No measurable change

--- SCENARIO A: Improved Both ---

[ Result Screen — Improved Both ]
  Headline: "Your reset worked."
  - Sleep score: [Day 1] → [Day 42] (improvement highlighted in green)
  - Stress score: [Day 1] → [Day 42] (improvement highlighted in green)
  - "You improved on both dimensions. That's the full reset."
  → [tap "See my certificate"]

--- SCENARIO B: Improved Sleep ---

[ Result Screen — Improved Sleep ]
  Headline: "Your sleep shifted."
  - Sleep score: [Day 1] → [Day 42] (improvement highlighted)
  - Stress score: [Day 1] → [Day 42] (no change, neutral)
  - "Your sleep improved. Stress takes longer — the habits you built
     will keep working past Day 42."
  → [tap "See my certificate"]

--- SCENARIO C: Improved Stress ---

[ Result Screen — Improved Stress ]
  Headline: "Your stress response changed."
  - Stress score: [Day 1] → [Day 42] (improvement highlighted)
  - Sleep score: [Day 1] → [Day 42] (no change, neutral)
  - "Your stress resilience improved. Sleep momentum builds over time —
     the foundation is there."
  → [tap "See my certificate"]

--- SCENARIO D: No Measurable Change ---

[ Result Screen — No Change ]
  Headline: "You showed up for 42 days."
  - Both scores: [Day 1] → [Day 42] (neutral, no green/red)
  - "Self-reported scores don't always capture what changed. You built
     a habit of showing up. That's real, even when the numbers don't
     move."
  - No blame copy, no "try harder" framing
  → [tap "See my certificate"]

--- ALL SCENARIOS CONVERGE HERE ---

[ Completion Certificate Screen ]
  - "[Employee first name]'s 42-Day Reset — Complete"
  - Program dates: [Day 1 date] – [Day 42 date]
  - Label: [Sleep Debt / Stress Load / Balanced]
  - Total points: [X] / 600
  - Longest streak: [N] days
  - Seal / badge graphic
  → [tap "Save certificate"] → saves to camera roll
  → [tap "Share"] → native share sheet
  → [tap "Continue"]

[ Post-Program Screen ]
  "What's next."
  - "The habits you practised are yours to keep."
  - 3 label-specific habit suggestions to continue independently
  - Cohort summary: "Your team completed [X]% of the program. 
    [N] people improved their scores."
  - [Optional: "Tell us what worked" → 2-question feedback form]
  → [tap "Done"] → app enters post-program state

[ Post-Program App State ]
  - Home screen: "Program complete — Day 42 ✓"
  - Streak counter: preserved at final value, marked "Final"
  - Badge collection: accessible, all earned badges visible
  - Leaderboard: final standings visible, frozen
  - No daily task card (program is over)
  - If HR runs a new cohort: "A new program is available" CTA appears

( End: Day 42 retake complete, certificate issued, post-program state active )
```

**If Day 42 retake is not completed on Day 42:**
```
{ System: Day 43 push }
  "Your results are still waiting — retake takes 90 seconds."
  → available for 7 days post Day 42 before window closes

{ System: if Day 43 retake rate < 55% → alert PM }
  → trigger Day 40 "preview" push for next cohort (already in plan)
```

---

## Flow Summary Table

| Flow | Entry | Key Decision Points | Critical Gap Addressed |
|------|-------|---------------------|------------------------|
| F1 — HR Admin Onboarding | Activation email | SSO vs email; CSV validation; checklist gating | HR blind spot on Day 1 readiness (G6) |
| F2 — Employee First-Open | Invitation email link | App installed?; SSO auth; push permission; label doubt | Push-blocked fallback (G9); label rejection (FF2) |
| F3 — Daily Check-in Loop | Push tap or app open | Already checked in?; all sleep fields complete? | 60-second target; at-risk push at 8 PM |
| F4 — Streak Break Recovery | App open after missed day | days_missed = 1 (grace) vs ≥2 (break); grace used? | Streak break = #1 dropout trigger (G1) |
| F5 — Leaderboard | Leaderboard tab | Label = Stress Load? → personal default; opt-out | Leaderboard demotivation (FF3); label-aware UX |
| F6 — Badge Unlock | Check-in completion | Badge triggered?; multiple badges? | Celebration moment; share path |
| F7 — Webinar | In-app card or push | Tapped join?; missed live? | Post-webinar return path (G3) |
| F8 — Day 42 Retake | Day 42 push | 4 outcome scenarios; retake not done on Day 42 | Day 43 cliff (G4); no-change framing |

---

## Moments of Truth — by Flow

| Moment | Flow | Why it matters |
|--------|------|----------------|
| Notification permission denied | F2 | If not caught and mitigated immediately, push-blocked employees drop off silently within 72 hours |
| HRA label reveal + "does this feel right?" | F2 | Personalisation trust is established or broken in this 10-second window |
| First task mark-done + sleep log | F3 | First completion of the 60-second loop sets the habit pattern — friction here becomes permanent |
| First streak break | F4 | If the recovery screen is shame-inducing or absent, most employees who break their streak do not return |
| Leaderboard first view | F5 | Bottom-quartile employees see their rank and decide in seconds whether this app is now a source of stress |
| Day 42 result screen | F8 | Four scenarios need to feel meaningful — including Scenario D (no change). A flat "no improvement" screen with no reframe causes the program to end on a negative note that HR cannot use |

---

## Open Decisions — Requires Team Resolution

| # | Decision | Options | Recommendation |
|---|----------|---------|----------------|
| OD1 | Grace period frequency | 1 total per program vs 1 per week | 1 total — weekly grace degrades streak meaning |
| OD2 | Backdating window | 2 AM local vs midnight hard cutoff | 2 AM — respects late-night schedules without opening gaming |
| OD3 | Leaderboard opt-out visibility | Instant removal vs 24h delay | 24h delay acceptable; communicate it so opted-out employee isn't confused |
| OD4 | Webinar attendance proxy | CTA tap vs external platform data | CTA tap — external platform data requires API agreement with Zoom/Teams; tap is the viable proxy |
| OD5 | Day 42 result: HRA score direction | Lower = better vs Higher = better | Lower = fewer reported problems = better. UX copy must make this direction unmistakably clear |
| OD6 | Post-program cohort access | App locked vs read-only vs next cohort offer | Read-only (badges, leaderboard frozen) — gives closure without abandonment |

---

*Save path: `/reset-to-rest/docs/user-flow-diagram.md`*
*Next: `interaction-design:state-machine` — model states for daily check-in card, streak counter, and badge*
