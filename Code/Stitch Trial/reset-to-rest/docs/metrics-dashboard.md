# Metrics Dashboard — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27
**References:** PRD-reset-to-rest.md

---

## North Star Metric

**Week-3 Dual-Action Completion Rate**

*% of enrolled employees who complete both task mark-done AND sleep log on ≥ 5 of 7 days in Week 3 (Days 15–21)*

**Formula:** (Employees with ≥ 5 dual-action days in Days 15–21) ÷ (Total enrolled employees) × 100

**Why this is the North Star:**
- Week 3 is the inflection point between novelty and genuine habit formation. Employees who are still completing both actions at Week 3 finish the program at 4× the rate of those who drop one action.
- It requires BOTH actions — not just opening the app. An employee who marks tasks done but stops logging sleep is losing engagement quality before they show it in overall active rates.
- It is measurable by Day 22 — early enough to intervene before the Week 5 fatigue dip.
- It is a direct leading indicator of KR4 (HR renewal) because HR buyers see the Week 3 completion rate in their dashboard before deciding on renewal.

**Target:** ≥ 60%
**Alert threshold:** < 45% (triggers immediate intervention review)
**Type:** Leading indicator

---

## Input Metrics

These are the four levers the team controls that drive the North Star.

### IM1 — HRA Completion Rate (Day 1)

| Field | Value |
|-------|-------|
| **Definition** | % of invited employees who complete all 8 HRA questions and receive a label on Day 1 |
| **Formula** | Employees who reach label reveal screen ÷ Employees who opened the app on Day 1 × 100 |
| **Data source** | App event: `hra_completed` / `app_opened_day1` |
| **Visualization** | Single number + cohort-over-cohort bar chart |
| **Target** | ≥ 85% |
| **Alert threshold** | < 70% — onboarding flow has a drop-off point that needs immediate investigation |
| **Type** | Leading indicator (Week 1) |
| **Why it matters** | An employee who doesn't finish the HRA never enters personalisation. They receive generic content and disengage within 3 days. |

---

### IM2 — Day-3 Check-in Rate

| Field | Value |
|-------|-------|
| **Definition** | % of enrolled employees who complete at least one check-in action (task or sleep log) on each of Days 1, 2, and 3 |
| **Formula** | Employees with check-in events on Days 1 AND 2 AND 3 ÷ Total enrolled employees × 100 |
| **Data source** | App events: `task_completed`, `sleep_log_completed` — filtered to Days 1–3 |
| **Visualization** | Day-by-day retention curve (Day 1 = 100% baseline, Day 2, Day 3 drop shown) |
| **Target** | ≥ 80% |
| **Alert threshold** | < 65% by end of Day 3 — predicts Week-3 NSM failure with high confidence |
| **Type** | Leading indicator (earliest signal available) |
| **Why it matters** | The Day 3–7 engagement cliff is the primary failure mode for habit apps. Day-3 rate predicts Week-3 rate better than any other single metric. If Day-3 is low, the push notification strategy or onboarding flow needs adjustment before Day 7. |

---

### IM3 — Weekly Dual-Action Completion Rate (by week)

| Field | Value |
|-------|-------|
| **Definition** | % of enrolled employees who complete both task mark-done AND sleep log on ≥ 5 of 7 days, tracked per week |
| **Formula** | Employees with ≥ 5 dual-action days in the week ÷ Total enrolled employees × 100 — calculated separately for Weeks 1–6 |
| **Data source** | App events: `task_completed` + `sleep_log_completed` — joined by employee ID and date |
| **Visualization** | 6-bar chart (one bar per week) — shows engagement arc across the full 42-day program |
| **Target** | Week 1: ≥ 75% / Week 2: ≥ 70% / Week 3: ≥ 60% (= NSM) / Week 4: ≥ 58% / Week 5: ≥ 55% / Week 6: ≥ 65% |
| **Alert threshold** | Any week drops > 15 percentage points vs. the prior week |
| **Type** | Leading indicator — shows which week is the drop-off point for content or motivation adjustments |
| **Why it matters** | Tracks the engagement arc. Expected dips: Week 3 (novelty worn off), Week 5 (pre-finish fatigue). Sharp unexpected drops indicate content quality or notification delivery issues. |

---

### IM4 — Streak Survival Rate (Days 7, 14, 21)

| Field | Value |
|-------|-------|
| **Definition** | % of enrolled employees who have an unbroken streak (both actions complete every day) at each milestone checkpoint |
| **Formula** | Employees with 0 missed days from Day 1 to Day N ÷ Total enrolled employees × 100 — measured at Day 7, Day 14, Day 21 |
| **Data source** | Streak state: `streak_active` at milestone day events |
| **Visualization** | Three milestone numbers shown side-by-side with drop-off % between each |
| **Target** | Day 7: ≥ 50% / Day 14: ≥ 35% / Day 21: ≥ 25% |
| **Alert threshold** | Day-7 streak survival < 35% — badge and notification mechanics are not driving streak maintenance |
| **Type** | Leading indicator |
| **Why it matters** | Streak breaks are the primary trigger for disengagement. Employees who break their streak and don't return within 2 days rarely re-engage. Monitoring survival rate tells the team whether the streak-at-risk notification is working. |

---

### IM5 — Sleep Log Completion Rate (vs. Task-Only Rate)

| Field | Value |
|-------|-------|
| **Definition** | % of daily check-in sessions where the employee completes the sleep log in addition to the task mark-done |
| **Formula** | Sessions with `sleep_log_completed` event ÷ Sessions with `task_completed` event × 100 — calculated daily and by week |
| **Data source** | App events: `task_completed`, `sleep_log_completed` — joined by session ID |
| **Visualization** | Line chart: task-only rate vs. dual-action rate, overlaid, by day |
| **Target** | ≥ 80% of task-complete sessions also include sleep log |
| **Alert threshold** | Sleep log rate drops > 20 percentage points below task rate for 3+ consecutive days — sleep log UX has friction |
| **Type** | Leading indicator of engagement quality |
| **Why it matters** | Task mark-done is one tap. Sleep log requires data entry. If the gap between these two rates widens, sleep logging has become a friction point — either the UI is too slow, or employees don't understand what to enter. This directly affects the Day 42 retake's ability to show meaningful change. |

---

## Health Metrics

Guardrails that protect the core experience. Reviewed daily.

| Metric | Definition | Target | Alert threshold | Data source |
|--------|-----------|--------|----------------|-------------|
| **Push Notification Delivery Rate** | % of scheduled pushes successfully delivered to device (confirmed receipt) | ≥ 95% | < 88% for 2+ consecutive days | FCM / APNs delivery receipts |
| **App Crash Rate** | Crashes per 1,000 sessions | < 2 per 1,000 | > 5 per 1,000 | Crash reporting (Sentry / Firebase Crashlytics) |
| **Check-in Flow Completion Rate** | % of sessions where employee opens app and completes at least one action (task or sleep log) vs. opens and closes without action | ≥ 75% | < 60% — app open but no action suggests notification → app experience friction | App session events |
| **Average Check-in Duration** | Median time from app open to app close on a day when both actions are completed | ≤ 90 seconds | > 120 seconds median for 3+ days — loop is too long | Session start/end timestamps |
| **Leaderboard Opt-Out Rate** | % of enrolled employees who have opted out of leaderboard visibility | ≤ 20% | > 30% — leaderboard is causing anxiety, not motivation (assumption V4 failing) | `leaderboard_opted_out` event |
| **HRA Label Distribution** | % of cohort assigned each label: Sleep Debt / Stress Load / Balanced | Within 20–50% / 20–50% / 10–40% range | Any label > 70% of cohort — may indicate HRA calibration issue | `hra_label_assigned` events |
| **Day 42 Retake Completion Rate** | % of enrolled employees who complete the Day 42 HRA retake | ≥ 70% | < 50% — program ending is not being surfaced or feels irrelevant | `hra_retake_completed` event |

---

## Business Metrics

Reviewed monthly. These are lagging indicators — they confirm what input metrics already predicted.

| Metric | Definition | Target | Alert threshold |
|--------|-----------|--------|----------------|
| **HR Renewal Rate** | % of first-cohort HR buyers who sign a contract for a second cohort within 60 days of program end | ≥ 70% | < 50% — product is not delivering enough visible value to the HR buyer |
| **Enrollment Rate** | % of invited employees who complete Day 1 HRA | ≥ 80% | < 60% — HR admin onboarding or employee communication failed |
| **42-Day Completion Rate** | % of enrolled employees who earn a completion certificate (Day 42 retake done) | ≥ 70% | < 50% |
| **Self-Reported Outcome Improvement Rate** | % of Day 42 retakers whose combined HRA score improved by ≥ 3 points vs. Day 1 | ≥ 30% | < 15% — program tasks are not driving behaviour change |
| **HR NPS** | Net Promoter Score collected from HR buyer 7 days after program end | ≥ 40 | < 20 — HR buyer would not recommend; renewal at risk |
| **Cost per Completed Participant** | Total program operational cost (infra + content + webinar) ÷ Number of Day-42 completers | Establish baseline in Cohort 1 | Track direction cohort-over-cohort |

---

## Label-Segmented Analysis

Every input metric above must be broken down by HRA label in the internal dashboard. This is the most important analytical dimension for this product.

**Why:** If Sleep Debt participants complete at 70% but Stress Load participants complete at 40%, the Stress Load task content is failing — not the product overall. Label-blind metrics will miss this.

| Metric | Sleep Debt | Stress Load | Balanced | What a gap reveals |
|--------|-----------|-------------|----------|-------------------|
| Day-3 check-in rate | — | — | — | Which label's onboarding message doesn't resonate |
| Week-3 dual-action rate (NSM) | — | — | — | Which label's Week 3 tasks have quality issues |
| Streak survival at Day 14 | — | — | — | Which label loses momentum mid-program |
| Sleep log completion rate | — | — | — | Whether sleep logging friction differs by label |
| Day 42 outcome improvement rate | — | — | — | Whether the program actually works for each segment |

**Alert:** If any label's Week-3 NSM is more than 20 percentage points below the overall NSM, trigger a content review for that label's Week 2–3 tasks.

---

## Dashboard Layouts

### Internal Product Dashboard (Reset-to-Rest team)

```
┌──────────────────────────────────────────────────────────────────┐
│  NORTH STAR — Week-3 Dual-Action Completion Rate                 │
│  Current cohort: [X%]   Target: 60%   Last cohort: [X%]         │
│  Trend: [↑/↓ X pp vs. last cohort]                              │
├─────────────────────┬────────────────────┬───────────────────────┤
│  IM1                │  IM2               │  IM4                  │
│  HRA Completion     │  Day-3 Check-in    │  Streak Survival      │
│  [X%] target 85%    │  [X%] target 80%   │  D7:[X%] D14:[X%]    │
│  [Bar: cohort]      │  [Day 1-2-3 curve] │  D21:[X%]            │
├─────────────────────┴────────────────────┴───────────────────────┤
│  IM3 — Weekly Dual-Action Rate (Weeks 1–6)                       │
│  ████ ███ ██ ██ █ ███   Target line at 60% (Week 3)             │
├──────────────────────────────────────────────────────────────────┤
│  IM5 — Sleep Log vs Task-Only Rate (daily line chart)            │
│  Task rate ─────  Sleep log rate - - - -                         │
├─────────────────┬──────────────────┬───────────────────────────  │
│  LABEL SPLIT    │  Sleep Debt [X%] │  Stress Load [X%]          │
│  NSM by label   │  Balanced [X%]   │  Gap alert if > 20pp       │
├─────────────────┴──────────────────┴───────────────────────────  │
│  HEALTH                                                           │
│  Push delivery: [X%]  Crash rate: [X/1k]  Check-in dur: [Xs]   │
│  Opt-out rate: [X%]   Label dist: SD[X%] SL[X%] B[X%]          │
├──────────────────────────────────────────────────────────────────┤
│  BUSINESS (monthly)                                               │
│  Renewal: [X%]  Enrollment: [X%]  Completion: [X%]  NPS: [X]   │
└──────────────────────────────────────────────────────────────────┘
```

---

### HR Admin Dashboard (HR buyer view — aggregate only, no individual data)

```
┌──────────────────────────────────────────────────────────────────┐
│  [Company name] Cohort — Day [X] of 42                          │
├──────────────────────────────────────────────────────────────────┤
│  ENROLLMENT                                                        │
│  [X] employees enrolled of [Y] invited   ([Z%] enrollment rate) │
├─────────────────────┬────────────────────────────────────────────┤
│  WEEKLY PARTICIPATION│  Week 1: [X%]  Week 2: [X%]              │
│  % completing ≥1    │  Week 3: [X%]  Week 4: [X%]              │
│  check-in per week  │  Week 5: [X%]  Week 6: [X%]              │
├─────────────────────┴────────────────────────────────────────────┤
│  FOCUS AREAS (label distribution — no names)                     │
│  Sleep Debt: [X%]   Stress Load: [X%]   Balanced: [X%]         │
├──────────────────────────────────────────────────────────────────┤
│  WEBINAR ATTENDANCE                                               │
│  Week 1 kick-off: [X%]    Week 5 reflection: [X%]              │
├──────────────────────────────────────────────────────────────────┤
│  PROGRAM COMPLETION                                               │
│  Day 42 retake completed: [X%]                                   │
│  Completion certificates issued: [X]                             │
│  [Note: all data shown as group aggregates — no individual data] │
└──────────────────────────────────────────────────────────────────┘
```

*HR dashboard suppresses all data for cohorts < 10 participants.*

---

## Review Cadence

| Frequency | What to review | Who | Action if alert fires |
|-----------|---------------|-----|----------------------|
| **Daily** | Push delivery rate, crash rate, check-in flow completion rate, check-in duration | Engineering on-call | Investigate within 4 hours |
| **Every 3 days (Days 1–7)** | Day-3 check-in rate, HRA completion rate | PM + Design | If < threshold: review onboarding copy, push notification delivery |
| **Weekly** | NSM progress, weekly dual-action rate, streak survival, sleep log rate, label-segmented splits | Full product team | If label gap > 20pp: content review for that label |
| **Day 22** | NSM final read for Week 3 | PM | If < 45%: escalate to leadership, plan intervention for Weeks 4–5 |
| **Monthly** | Business metrics: renewal, enrollment, completion, NPS | PM + Leadership | — |
| **Post-cohort** | Full cohort retrospective: all metrics vs. targets, label performance, outcome improvement rates | Full team | Inform content and product changes for next cohort |

---

## Alert Routing

| Alert | Threshold | Channel | Owner | Response time |
|-------|-----------|---------|-------|--------------|
| Push delivery rate drop | < 88% for 2+ days | PagerDuty → Engineering | Engineering lead | 4 hours |
| App crash rate spike | > 5 / 1,000 sessions | PagerDuty → Engineering | Engineering lead | 2 hours |
| Day-3 check-in rate | < 65% by Day 3 end | Slack #reset-metrics → PM | PM | Same day |
| Week-3 NSM | < 45% on Day 22 | Slack #reset-metrics → PM + Design | PM | 24 hours |
| Leaderboard opt-out | > 30% | Slack #reset-metrics → PM + Design | PM + Design | 48 hours |
| Label NSM gap | Any label > 20pp below overall NSM | Slack #reset-metrics → Content + PM | Content lead | 48 hours |
| HRA label distribution anomaly | Any label > 70% of cohort | Slack #reset-metrics → PM | PM | 48 hours |

---

## Recommended Tools

| Layer | Tool | Reason |
|-------|------|--------|
| Product analytics (events) | **Amplitude** | Cohort analysis, retention curves, funnel visualisation — all native; label-segmented analysis via user properties |
| Operational health | **Datadog** | Push delivery monitoring, crash rate, API latency — integrates with PagerDuty for alerts |
| HR dashboard (custom) | **Metabase** | SQL-based, can enforce row-level security to ensure HR queries never return individual-level data |
| Push notification analytics | **FCM / APNs dashboards** + Amplitude | Delivery vs. open rate tracking |
| NPS collection | **Typeform** or **Delighted** | Post-program survey for HR buyer NPS |

---

## Vanity Metrics to Avoid

These metrics will be requested. Treat them as context only — never as performance signals.

| Vanity metric | Why it's dangerous for Reset-to-Rest |
|--------------|-------------------------------------|
| Total check-ins | Grows automatically as cohort size grows — says nothing about completion quality |
| Total points awarded | Meaningless without completion rate context |
| App downloads | Measures HR admin action, not employee engagement |
| Badge unlock count | Can spike from one-time onboarding badges — not a retention signal |
| Leaderboard views | Measures curiosity, not habit completion |

---

*Save path: `/reset-to-rest/docs/metrics-dashboard.md`*
*Next: `pre-mortem` — stress-test the full plan before build begins.*
