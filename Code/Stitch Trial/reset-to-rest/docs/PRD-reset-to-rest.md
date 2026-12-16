# PRD — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27

---

## 1. Summary

Reset-to-Rest is a 6-week corporate wellness app that helps employees improve sleep and manage stress through a personalised 42-day daily habit program. HR teams buy it as a company-wide challenge; employees experience it as a private, gamified daily check-in that takes under 60 seconds. The product's core mechanic is an 8-question Health Risk Assessment that assigns each participant a focus label, which then drives every personalised task for the full 42 days.

---

## 2. Contacts

| Name | Role | Responsibility |
|------|------|---------------|
| TBC | Product Manager | Owner — PRD, roadmap, success metrics |
| TBC | UX Designer | End-to-end experience, flows, wireframes |
| TBC | Engineering Lead | Stack decision, architecture, build |
| TBC | Clinical Advisor | HRA scoring validation, task content review |
| TBC | Content Writer | 126 personalised daily tasks (pre-launch) |
| TBC | HR Program Lead | Buyer-side onboarding flow, admin dashboard |

---

## 3. Background

### What changed
Work-related burnout, sleep deprivation, and chronic stress have become the top HR priorities since 2022. Employees consistently rate sleep quality and stress as their two biggest barriers to sustained performance. HR teams are under pressure to demonstrate measurable wellness ROI — not just program enrollment, but behaviour change over time.

### Why this product
Most corporate wellness programs fail in the same way: high Week 1 sign-up, rapid drop-off by Day 7, no personalisation, no visibility into what's actually working. Reset-to-Rest addresses this with three things other programs don't combine:

1. **Personalisation from Day 1** via an HRA that assigns a focus label before the program starts
2. **A daily loop under 60 seconds** that makes consistency achievable, not aspirational
3. **Aggregate program data for HR** (never individual data) that gives buyers the evidence they need to renew

### Why now
The corporate wellness market is growing (est. $87B globally by 2026), but most SaaS entrants compete on content library breadth rather than daily behaviour change mechanics. The opportunity is a product that prioritises habit formation over content consumption.

---

## 4. Objective

**Objective:** Help employees build sustainable sleep and stress habits over 42 days, while giving HR buyers the engagement data they need to prove program value.

| Key Result | Target | Timeline | How Measured |
|-----------|--------|----------|-------------|
| KR1 — Daily check-in completion rate | ≥ 70% of enrolled employees complete ≥ 80% of available check-ins | By Day 42 of first cohort | App check-in events |
| KR2 — Day-21 active rate | ≥ 60% of enrolled employees active at Day 21 | Day 21 of first cohort | Active users / enrolled users |
| KR3 — Self-reported outcome improvement | ≥ 30% of completers report improved sleep quality or reduced stress at Day 42 retake | Day 42 retake completion | HRA delta score |
| KR4 — HR program renewal | ≥ 70% of first-cohort HR buyers renew for a second cohort | Within 60 days post-program | Contract renewal |

---

## 5. Market Segments

### Primary — The HR Buyer
**Who:** HR Manager, Head of People, or Chief People Officer at companies with 50–2,000 employees.

**Job they're hiring this product to do:** Demonstrate measurable, evidence-based wellness ROI to their leadership team without adding significant admin burden to their own workload.

**Current workaround:** Annual wellness surveys, EAP access nobody uses, ad-hoc yoga sessions, or off-the-shelf programs with no personalisation and no data.

**Key constraint:** Cannot share individual employee health data with any employer-side stakeholder — ever. Any product that puts this at risk will not be purchased.

---

### Secondary — The Employee Participant
**Who:** Office-based or hybrid knowledge worker, 25–50 years old, experiencing moderate-to-high work stress or persistent sleep issues.

**Job they're hiring this product to do:** Feel more rested and less stressed during the working week, without requiring a major lifestyle overhaul or significant time investment.

**Current workaround:** Scrolling before bed, hoping next week is less stressful, downloading a meditation app and using it twice.

**Key constraint:** Will not participate honestly if they believe their employer can see their individual data or scores.

---

## 6. Value Propositions

### For the HR Buyer

| Job | Gain created | Pain removed |
|-----|-------------|-------------|
| Prove wellness program ROI to leadership | Aggregate completion rates, label distribution, webinar attendance — exportable from HR dashboard | No more guessing whether anyone engaged with the program |
| Run a program without heavy admin burden | Bulk employee onboarding, automated daily nudges, two facilitated webinars included | No manual tracking, no individual follow-up required |
| Demonstrate care for employee wellbeing | 42-day structured program with clinical advisory input | No longer relying on a generic EAP nobody uses |

### For the Employee Participant

| Job | Gain created | Pain removed |
|-----|-------------|-------------|
| Build a better sleep or stress habit | Personalised daily task based on their specific HRA result — not generic advice | No more "I know what I should do but I don't know where to start" |
| Feel accountable without being watched | Leaderboard and badges create light social pressure among peers | No manager visibility into individual scores or health data |
| Make progress without major time investment | Full daily check-in completes in under 60 seconds | No 20-minute meditation sessions or 10-step routines required |

---

## 7. Solution

### 7.1 User Flow Summary

```
HR Admin:
Purchases license → Bulk-invites employees → Employees receive onboarding email → Day 1 begins

Employee (Day 1):
Opens app → Completes HRA (8 questions) → Receives label → Reads personalised program intro → Done

Employee (Days 2–41, daily loop):
Opens app → Sees today's task for their label → Marks task done → Logs sleep → Earns points → Closes app

Employee (Week 1 and Week 5):
Receives webinar reminder → Joins external session → Returns to app → Marks webinar attended

Employee (Day 42):
Retakes HRA (8 questions) → Sees Day 1 vs. Day 42 comparison → Receives completion certificate → Program ends
```

---

### 7.2 Features

#### Feature 1 — Health Risk Assessment (HRA)
**Priority: Must**

The HRA is the personalisation engine. Run once on Day 1, retaken on Day 42.

**Questions and scoring:**

| Question | A (3pts) | B (2pts) | C (1pt) | D (0pts) |
|---------|---------|---------|--------|--------|
| Q1 Sleep Duration | < 5 hrs | 5–6 hrs | 6–7 hrs | 7+ hrs |
| Q2 Sleep Onset | > 45 min | 20–45 min | 10–20 min | < 10 min |
| Q3 Wind-Down Routine | No routine, on screens until sleep | No routine, just stop working | Sometimes / inconsistent | Yes — consistent most nights |
| Q4 Screen Use Before Bed | Right up to sleep | 0–15 min before | 15–45 min before | 45+ min before |
| Q5 Work Rumination at Bedtime | Almost every night | 3–4 nights/week | 1–2 nights/week | Rarely or never |
| Q6 Afternoon Energy | Very low | Low | Moderate | Good — consistent |
| Q7 Overall Stress Level | Very high — overwhelming | High — stressful | Moderate — manageable | Low — under control |
| Q8 Mid-Afternoon Mood | Most days irritable/anxious | Several times/week | Once or twice/week | Rarely or never |

**Label assignment logic:**
- Sleep subscore = Q1 + Q2 + Q3 + Q4 (max 12)
- Stress subscore = Q5 + Q6 + Q7 + Q8 (max 12)
- **Sleep Debt:** sleep subscore exceeds stress subscore by 2 or more points
- **Stress Load:** stress subscore exceeds sleep subscore by 2 or more points
- **Balanced:** subscores within 1 point of each other

**Result reveal:** Label name + one plain-English sentence explaining what it means + one sentence on what their 42 days will focus on. No clinical language. No scores shown to participant.

**Acceptance signals:**
- Employee completes all 8 questions before leaving Day 1 onboarding
- Label is assigned correctly per scoring logic (validated by automated tests)
- Employee does not see their numeric subscores
- Result copy validated with clinical advisor before launch

---

#### Feature 2 — Daily Check-In Loop
**Priority: Must**

The core product experience. Must complete in under 60 seconds.

**Flow:**
1. App opens to Today screen: "Day X of 42" + current week + points this week
2. Today's task card: label-specific task title + one-sentence instruction
3. Employee taps "Done" → task marked → checkmark animation → points awarded
4. Sleep log prompt: "How did you sleep last night?" → bedtime (time picker) → wake time (time picker) → sleep quality (1–5 stars) → Confirm
5. Daily summary: today's points earned + week total + streak counter + close

**Points formula:**
- Task mark-done = 7 points
- Sleep log complete = 7 points
- Both completed = 14 points + 2 bonus points (consistency bonus)
- Week cap: 100 points. Once cap is reached, further actions earn 0 points until the next week begins.
- Streak bonus: completing both actions 7 days in a row = +5 bonus points (does not count toward weekly cap)

**Personalised task content (content production required pre-launch):**

| Week | Sleep Debt focus | Stress Load focus | Balanced focus |
|------|-----------------|------------------|---------------|
| Week 1 | Establish a consistent bed time | Introduce a 5-minute work wind-down before 6pm | Audit current sleep and stress patterns |
| Week 2 | Screen-free 30 min before bed | Afternoon reset break (5 min, no screens) | Build one sleep anchor habit |
| Week 3 | Wind-down routine (3 steps) | Worry journal before bed (5 min) | Add one stress release habit |
| Week 4 | Sleep environment optimisation | Morning intention setting | Strengthen both habits |
| Week 5 | Consolidate routine + refine timing | Reduce evening work rumination | Prepare for program end |
| Week 6 | Final habit audit + Day 42 prep | Final stress audit + Day 42 prep | Final review + Day 42 prep |

*Full 42-day task content (126 tasks) is a pre-launch content deliverable — see Section 7.4.*

**Acceptance signals:**
- Check-in completes in ≤ 60 seconds for 90% of test users
- Points are awarded correctly per formula
- Week cap enforced — no points awarded beyond 100 in a 7-day window
- Task content matches assigned label throughout all 42 days

---

#### Feature 3 — Scoring and Leaderboard
**Priority: Must**

**Leaderboard rules:**
- All enrolled participants in one company cohort are ranked by total points
- Participant sees their own rank highlighted
- Can view full ranking list or top 10 only
- Leaderboard updates daily (not real-time — recalculates at midnight local time)
- Opt-out: participant can hide their name from the leaderboard and appear as "Anonymous" — they can still see their own rank but are not visible to others
- Individual scores and ranks are never accessible to HR or management — HR sees only aggregate completion rate

**Acceptance signals:**
- Leaderboard correctly ranks all participants by cumulative points
- Opt-out removes participant name from all other participants' views within 24 hours
- HR admin dashboard shows no individual names or scores at any time
- Leaderboard loads within 2 seconds for cohorts up to 500 participants

---

#### Feature 4 — Badge System
**Priority: Should**

Badges are earned by behavioural milestones — not by point totals.

| Badge | Trigger | Visible to others? |
|-------|---------|-------------------|
| First Step | Complete Day 1 check-in | Yes |
| Full House | Complete both task + sleep log in one day | No (private) |
| 7-Day Streak | 7 consecutive days with both actions complete | Yes |
| 14-Day Streak | 14 consecutive days | Yes |
| 21-Day Streak | 21 consecutive days | Yes |
| Finish Line | Complete Day 42 check-in | Yes |
| Show Up | Attend either webinar | Yes |
| New Chapter | Complete Day 42 HRA retake | Yes |
| Label-specific × 3 | One badge per label, earned at Week 3 completion | Yes |

**Acceptance signals:**
- Badge unlock triggers a distinct animation (not the same as task-done animation)
- Badge wall shows locked badges as silhouettes — not hidden entirely
- Earned badge date is displayed on badge detail view
- Streak badge is revoked if streak is broken (badge is grayed out, not removed)

---

#### Feature 5 — Push Notifications
**Priority: Must**

Push is the primary re-engagement mechanism. Unreliable push = Day 3–7 drop-off.

| Notification | Trigger | Default time | Can user configure? |
|-------------|---------|-------------|-------------------|
| Daily nudge | Day not yet complete by user-set time | 8:00 PM | Yes — set in onboarding |
| Streak at-risk | Not checked in by 9:00 PM | 9:00 PM | No |
| Webinar reminder | 24h before and 1h before webinar | Event-based | No |
| Day 42 retake | Day 40 morning | 9:00 AM | No |
| Weekly summary | Every Sunday | 10:00 AM | No |

**Acceptance signals:**
- Push notifications deliver within 5 minutes of scheduled time for 95% of sends
- Notification tapping opens the relevant screen directly (deep link)
- User can configure daily nudge time in settings
- All notifications can be disabled globally in settings

---

#### Feature 6 — Webinar Integration
**Priority: Should**

Two facilitated webinars per cohort. No custom video infrastructure at MVP — external link only.

| Webinar | Day | Content | In-app touchpoint |
|---------|-----|---------|------------------|
| Kick-off | Day 5 (Week 1) | Program intro, label explanation, Q&A | Banner on Today screen Days 3–5 + push reminder |
| Reflection | Day 33 (Week 5) | Anonymised cohort data, finishing strong, Q&A | Banner on Today screen Days 31–33 + push reminder |

**Attendance tracking at MVP:** Post-webinar check-in button in app ("I attended this webinar") — self-reported. Earns "Show Up" badge.

**Acceptance signals:**
- Webinar CTA appears on correct days
- External link opens in default browser or video app
- Self-reported attendance is recorded and triggers badge

---

#### Feature 7 — Day 42 Retake and Result Reveal
**Priority: Must**

**Flow:**
1. Day 42 notification: "Your 42-day journey ends today — retake your assessment"
2. Employee completes same 8 HRA questions
3. New subscores calculated
4. Comparison screen:
   - Sleep subscore: Day 1 → Day 42 (delta shown with up/down indicator)
   - Stress subscore: Day 1 → Day 42 (delta shown)
   - If label changed: new label revealed with explanation
5. Outcome-specific message (see below)
6. Completion certificate generated (shareable image)

**Outcome messages:**

| Outcome | Message tone |
|---------|-------------|
| Both subscores improved | Celebratory — specific improvement called out |
| One subscore improved | Positive — progress acknowledged, one area to continue |
| No change | Encouraging — consistency recognised, continued habits recommended |
| One or both worse | Empathetic — acknowledge difficulty, optional next steps offered |

**Acceptance signals:**
- Day 1 and Day 42 scores are stored separately and compared correctly
- Label change is correctly computed from new scores
- All four outcome scenarios are designed and copy-reviewed
- Completion certificate generates correctly for all outcome scenarios

---

#### Feature 8 — HR Admin Dashboard
**Priority: Must**

HR can see aggregate program data — never individual data.

**Dashboard metrics (aggregate only):**

| Metric | Definition |
|--------|-----------|
| Enrollment rate | % of invited employees who completed Day 1 onboarding |
| Weekly check-in completion rate | % of enrolled employees who completed at least one check-in per week, by week |
| Label distribution | % of cohort assigned Sleep Debt / Stress Load / Balanced (never names) |
| 42-day completion rate | % of enrolled employees who completed the Day 42 retake |
| Webinar attendance rate | % of enrolled employees who self-reported attending each webinar |
| Overall completion certificate rate | % of cohort who earned a completion certificate |

**Access:** HR admin logs in via separate HR portal (not the employee app). Single sign-on with company directory.

**Data rules enforced at model level (not just UI):**
- No query can return individual employee names, scores, or labels
- Aggregate data is only displayed when cohort size ≥ 10 (below this, data is suppressed to protect anonymity)
- HR dashboard data is read-only

**Acceptance signals:**
- HR admin cannot retrieve any individual employee data through any dashboard path, export, or API call
- Aggregate data suppressed for cohorts under 10 participants
- HR dashboard loads within 3 seconds

---

### 7.3 Technology

**Stack decision (to confirm with engineering in Week 0):**

| Option | Pros | Cons |
|--------|------|------|
| React Native | Native feel, reliable push notifications (APNs + FCM), single codebase for iOS + Android | Longer build time than PWA, requires App Store deployment |
| PWA | Faster to build, no App Store review | Push notifications unreliable on iOS Safari, less native feel |

**Recommendation:** React Native. Push notification reliability is a must-have (it is the primary re-engagement mechanism). PWA push on iOS is not sufficiently reliable at MVP.

**Data architecture principles:**
- All health and sleep data encrypted at rest (AES-256)
- Data isolated per company cohort — no cross-tenant data access
- Individual data never aggregated at employer level
- Data retention policy: individual data deleted 90 days post-program end (HR aggregate retained for 12 months)

---

### 7.4 Open Assumptions

These assumptions from the `identify-assumptions-new` analysis must be resolved before or during build:

| ID | Assumption | Status | Required action |
|----|-----------|--------|----------------|
| E1 | Individual employee health/sleep data is never visible to HR or management | Must be enforced at data model level, not just UI | Engineering must verify no HR-facing query can surface individual data |
| V1 | The 8-question HRA accurately assigns the right label | Unvalidated | Clinical advisor must review scoring thresholds before HRA is built |
| T2 | 126 personalised daily tasks can be produced pre-launch | Unvalidated | Content production is a separate pre-launch workstream — must begin immediately |
| G2 | HR admins can successfully onboard all employees before Day 1 | Unvalidated | Map HR onboarding flow end-to-end; test with 3 HR admins at different company sizes |
| V4 | The leaderboard motivates rather than demotivates low scorers | Unvalidated | Include opt-out at MVP; monitor engagement by rank quartile in first cohort |

---

## 8. Release Plan

### MVP — First Cohort
*Everything required to run one complete 42-day program for one company.*

- HRA (8 questions, label assignment, result reveal)
- Daily check-in loop (task mark-done + sleep log)
- Points and scoring (100 pts/week cap, streak bonus)
- Leaderboard (full ranking, opt-out, no individual data to HR)
- Streak badges (7-day, 14-day, 21-day, 42-day)
- Push notifications (daily nudge, streak at-risk, webinar reminder, Day 42 retake)
- Webinar integration (external link, self-reported attendance)
- Day 42 HRA retake and result comparison
- Completion certificate
- HR admin dashboard (aggregate data only)
- Employee onboarding flow (Day 1 HRA + program intro)

### Fast-Follow — Second Cohort
*Improvements based on first cohort data and HR buyer feedback.*

- Full badge set (label-specific badges, "Show Up", "New Chapter")
- Badge wall with shareable badges (social layer)
- Team-based leaderboard option (in addition to individual)
- Personalised weekly summary push notification
- Automated webinar attendance tracking (vs. self-reported)
- Label reassignment logic (if behaviour change mid-program shifts subscores significantly)

### Future — Post Cohort 2
*Longer-term investment based on renewal data and market demand.*

- Wearable integration (Apple Health, Google Fit) for automated sleep data
- Multi-cohort support (staggered company start dates, rolling enrollment)
- Manager view (team aggregate only — never individual)
- Multiple language support
- Custom task content per company

### Explicitly Out of Scope at MVP
- Custom video hosting for webinars
- Wearable or sleep tracker integration
- Any employer-visible individual health data (forever out of scope)
- Manager or team-level dashboards
- Automated cohort scheduling

---

*Save path: `/reset-to-rest/docs/PRD-reset-to-rest.md`*
*Next: `metrics-dashboard` — define the north star and KPI framework before build begins.*
