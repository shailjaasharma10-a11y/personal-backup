# Experience Map — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27
**References:** journey-map.md, pre-mortem.md, PRD-reset-to-rest.md

---

## Scope

This map covers the full Reset-to-Rest ecosystem — every channel, touchpoint, and handoff — across three user types and seven phases. It goes wider than the journey map (which tracked emotional experience) to show where data flows, where channels hand off to each other, and where users fall through the gaps between surfaces.

**User types covered:**
- Maya — Sleep Debt employee (morning check-in)
- James — Stress Load employee (evening check-in)
- Sam — HR Program Admin (buyer, manages cohort)

**Phases:**
1. Pre-Program
2. Day 1 Onboarding
3. Early Program (Days 2–7)
4. The Critical Middle (Days 8–21)
5. Sustained Engagement (Days 22–35)
6. Program End (Days 36–42)
7. Post-Program (Day 43+)

---

## Full Channel Inventory

| Channel | Type | Owner | Used by |
|---------|------|-------|---------|
| HR invitation email | Automated email | Reset-to-Rest platform | Employee (Maya, James) |
| App — Today screen | Mobile (React Native) | Product | Employee |
| App — HRA flow | Mobile | Product | Employee (Day 1 + Day 42) |
| App — Check-in loop | Mobile | Product | Employee (daily) |
| App — Leaderboard | Mobile | Product | Employee |
| App — Badge wall | Mobile | Product | Employee |
| App — Webinar banner/CTA | Mobile (in-app) | Product | Employee (Day 3–5, Day 31–33) |
| Push notifications | Mobile OS (APNs/FCM) | Platform | Employee |
| Webinar — external platform | Video (Zoom/Teams) | Facilitator | Employee (Day 5, Day 33) |
| Post-webinar in-app screen | Mobile | Product | Employee (post-webinar return) |
| Weekly summary | Push or email (TBD) | Automated | Employee (weekly) |
| Day 42 certificate | In-app generated image | Product | Employee |
| Certificate share | Native share sheet | OS | Employee (Day 42) |
| HR admin portal | Web dashboard | Product | Sam (HR buyer) |
| HR invitation tool | Web (bulk email sender) | Product | Sam |
| HR pre-launch checklist | Email | Customer success | Sam |
| HR weekly digest email | Automated email | Platform | Sam |
| HR post-program report | Web + exportable PDF | Product | Sam |
| Customer success contact | Human (email/call) | CS team | Sam |

---

## Phase 1 — Pre-Program

*From contract signed to Day 1. The HR buyer's job: get every employee into the app before the program starts.*

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Receives welcome email from customer success → logs into HR admin portal → uploads employee list (CSV or SSO) → configures cohort start date → sends bulk invitation emails → receives pre-launch checklist → confirms employee count enrolled |
| **Touchpoints** | Welcome email → HR admin portal (employee list upload, cohort config, invitation send) → pre-launch checklist email → HR dashboard (enrollment count) |
| **Channels** | Email, web (HR portal) |
| **Emotions** | Moderately anxious — "Will employees actually sign up?" / "Is the IT setup going to be a problem?" |
| **Pain points** | Corporate IT security review for app installation may delay employee access on MDM-managed devices / SSO configuration requires IT involvement — adds lead time / No clear signal until invitation emails are sent whether the setup worked |
| **Gap** | ⚠️ Sam has no confirmation that employees can actually access the app until they try on Day 1. A pre-launch test account ("try the app as an employee before your cohort starts") would catch IT/SSO blockers before Day 1. |
| **Opportunity** | Build a "cohort readiness check" into the HR portal: "X of Y invited employees have completed app setup" — updated in real time as employees accept invitations and complete Day 1 HRA. Sam sees a live enrollment meter, not just a sent-count. |

### Maya and James — Employee (pre-program)

| Layer | Detail |
|-------|--------|
| **Actions** | Receive HR invitation email → click app download link → App Store / Play Store install → create account (SSO or email) → wait for program start date |
| **Touchpoints** | HR invitation email, App Store / Play Store, app (account creation, "program starts in X days" waiting screen) |
| **Channels** | Email, App Store, mobile app |
| **Emotions** | Mild curiosity, some skepticism ("another app HR wants us to use") |
| **Pain points** | MDM-managed corporate iPhones may block app installation without IT approval — employee doesn't know why the install failed / Gap between invitation and Day 1 (sometimes days) means they forget by program start |
| **Gap** | ⚠️ No re-engagement between invitation email and Day 1. An employee who downloads the app but doesn't open it on Day 1 has no nudge to start. |
| **Opportunity** | A "Day 1 is tomorrow" reminder email + push on the evening before the program starts. Keeps the app top of mind during the gap. |

---

## Phase 2 — Day 1 Onboarding

*The most important single day. HRA assigns the label that drives all 42 days.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Opens app on Day 1 → completes 8-question HRA → receives label (Sleep Debt or Stress Load) → reads program intro → sets daily nudge time → completes first check-in (or defers to Day 2) |
| **Touchpoints** | Day 1 launch push notification → app (HRA, result reveal, program intro, notification time setup, Today screen) |
| **Channels** | Push notification, mobile app |
| **Emotions** | Maya: +1 (cautiously hopeful, label felt accurate) / James: +0.5 (interested but privacy question unresolved) |
| **Data created** | HRA subscores (stored, not shown to employee) / Label assignment / Notification preference / Day 1 check-in event |
| **Data flows to** | App (personalised task content for Days 2–42) / HR dashboard (enrollment count +1, label distribution aggregate) |
| **Pain points** | Privacy concern is present from first use for James — must be addressed before HRA begins / Notification permission prompt (iOS) appears as a system dialog — if dismissed, push channel is lost for entire program |
| **Gap** | ⚠️ If employee dismisses iOS notification permission on Day 1, they have no push channel for 42 days. There is no designed fallback and no in-app prompt to re-enable later. |
| **Opportunity** | If notification permission is denied, immediately show an in-app banner explaining what they'll miss and linking to Settings. Add a "notification status" indicator in the app's settings screen. Build an email fallback for employees with no push permission — daily check-in reminder email at their configured time. |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Monitors enrollment count in HR dashboard as employees complete Day 1 HRA / May receive calls from employees who can't access the app |
| **Touchpoints** | HR admin portal (enrollment live count) |
| **Emotions** | Anxious until enrollment reaches target; relieved when 80%+ complete Day 1 |
| **Gap** | ⚠️ Sam has no proactive alert if Day 1 enrollment is below target by midday. They only know if they log in and check. |
| **Opportunity** | Send Sam an automated "Day 1 enrollment update" email at midday: "45 of 60 invited employees have completed onboarding. 15 haven't started yet — here's a reminder email template to forward." Reduces Sam's anxiety and recovers stragglers before the program begins. |

---

## Phase 3 — Early Program (Days 2–7)

*Novelty phase. Push notifications establish the daily habit. Day 5 webinar is the first major anchor event.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Daily: receives push → opens app → marks task done → logs sleep → views leaderboard → closes / Day 3–5: sees webinar banner in app → receives webinar reminder push → joins webinar via external link → returns to app → marks attendance |
| **Touchpoints** | Daily push notification → app (Today screen, task card, sleep log, leaderboard, badge unlock on Day 1 achievement) → webinar reminder push (Day 4 + Day 5 morning) → webinar banner (in-app) → external webinar platform (Zoom/Teams) → post-webinar in-app screen |
| **Channels** | Push (primary), mobile app, external video platform |
| **Emotions** | Maya: +2 Days 2–3, settling to +1 by Day 7 / James: +1 with leaderboard-induced competitive undercurrent |
| **Data flows** | Daily check-in events → leaderboard score update (midnight) → HR dashboard aggregate weekly completion rate |
| **Critical handoff** | App → External webinar platform: employee clicks webinar link, leaves app, joins Zoom/Teams, then has no designed path back to the app. The transition out and back is unmanaged. |
| **Gap** | ⚠️ Webinar handoff loses the user. After the webinar ends, employees return to Zoom's end screen — not the app. There is no deep link back. Webinar attendance self-report requires the employee to remember to return and tap "I attended." |
| **Opportunity** | Send a post-webinar push 30 minutes after the scheduled webinar end time: "Hope the session was useful — tap to confirm your attendance and unlock your badge." This single push closes the channel gap and captures attendance without requiring the employee to remember. |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Checks HR dashboard 1–2 times this week to see participation / May send an internal Slack or email to employees encouraging participation |
| **Touchpoints** | HR admin portal (weekly completion rate, label distribution) |
| **Gap** | ⚠️ Sam has no proactive signal that participation is on track or below target. They only know if they log in. If Week 1 participation is already weak, Sam has no designed prompt to intervene. |
| **Opportunity** | Automated "Week 1 program health" email to Sam every Monday: headline number (this week's participation %), a simple RAG status (green/amber/red vs. cohort benchmark), and one suggested action if amber or red. |

---

## Phase 4 — The Critical Middle (Days 8–21)

*The cliff (Days 8–14) and recovery into habit formation (Days 15–21). The streak break is the ecosystem's most dangerous unmanaged moment.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Day 9 (Maya): misses check-in / Day 10: streak broken → app shows broken streak → no recovery interaction → push notification arrives but doesn't acknowledge the break → Maya may not open the app |
| **Touchpoints** | Streak-at-risk push (9pm, too late for Maya who is in bed) → next-day push (does not acknowledge break) → app (streak broken state — undesigned) |
| **Channels** | Push (primary), mobile app |
| **Emotions** | −2 at streak break for both personas |
| **Critical handoff** | Push notification → App open: if the push doesn't acknowledge the streak break, the app open is the recovery moment — but the current app design has no streak-break recovery screen. The employee lands on the normal Today screen. |
| **Gap** | ⚠️ **The most dangerous gap in the entire ecosystem.** Three channel failures compound at once: (1) The streak-at-risk push arrives too late for Maya's bedtime. (2) The next-day push doesn't acknowledge what happened. (3) The app has no streak-break recovery screen. The employee experiences three consecutive "the product doesn't know I'm struggling" moments. |
| **Opportunity** | Three coordinated interventions: (1) Streak-at-risk push timing should be user-configurable (Maya needs hers at 7:30pm, not 9pm). (2) The day-after push must acknowledge the break: "You missed yesterday — one day doesn't end your journey. Come back today." (3) The app must detect a broken streak on open and show a dedicated recovery screen before the Today screen. These three must work together — fixing only one leaves the gap. |

### Fallback for Push-Blocked Employees

| Layer | Detail |
|-------|--------|
| **Gap** | ⚠️ Employees whose corporate MDM blocks push notifications have zero re-engagement channel after Day 1. They receive no streak-at-risk warning, no webinar reminder, no Day 42 reminder. They will drop off silently by Day 7 with no intervention possible. |
| **Opportunity** | Email fallback: for employees with push permission denied, send a daily check-in reminder email at their configured time. This is lower-engagement than push but prevents complete channel silence. Detect push permission status on Day 1 and auto-enrol push-blocked employees in the email fallback. |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Week 2 Monday: receives automated weekly digest → sees Week 1 participation was 71% → Week 2 showing early signs of drop |
| **Touchpoints** | Automated weekly HR email digest |
| **Gap** | ⚠️ Sam sees the number but has no guidance on what to do. The digest shows "participation dropped" but not "here's what HR leaders at similar companies did." |
| **Opportunity** | Include one specific suggested action in every amber or red digest: "Participation is below 65%. Consider sending a Slack message from a senior leader this week — programs with a Week-2 leadership touchpoint recover 23% faster." Give Sam a template they can forward in 2 clicks. |

---

## Phase 5 — Sustained Engagement (Days 22–35)

*Habit formation consolidates. Week 5 fatigue begins around Day 29. Day 33 webinar is the designed recovery.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Days 22–28: check-in mostly automatic, leaderboard checked less / Days 29–32: fatigue dip, check-in feels mechanical / Day 31–33: sees webinar banner → receives reminder push → joins webinar → post-webinar push → returns to app |
| **Touchpoints** | Daily push, Today screen, leaderboard, 21-day badge (Day 21), webinar banner (Days 31–33), webinar reminder pushes (Day 32 + Day 33 morning), external webinar platform, post-webinar push |
| **Channels** | Push, mobile app, external video platform |
| **Emotions** | +1 to +1.5 through Week 4, dropping to −0.5 by Day 29, recovering to +1.5 after Day 33 webinar |
| **Gap** | ⚠️ Between Day 29 and Day 33 (the webinar), there is no designed channel intervention for the fatigue dip. The in-app banner for the webinar is passive — it only works if the employee opens the app. Employees in the fatigue dip are opening the app less. |
| **Opportunity** | Day 29 "home stretch" push: "You're 9 days from the finish line. Your 21-day streak is your best evidence that you can do this." This catches the dip before it becomes a drop-off. Personalize by label: Sleep Debt employees get a sleep-progress stat; Stress Load employees get an energy/mood reflection prompt. |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Receives Week 4 digest → participation holding at 64% → feeling cautiously optimistic / May begin thinking about how to present results to leadership |
| **Touchpoints** | Weekly HR digest, HR admin portal |
| **Gap** | ⚠️ Sam is starting to think about the post-program report but has no draft or template yet. They'll need to build one from scratch at Day 42, under time pressure. |
| **Opportunity** | Week 4 digest includes a "preview your program report" link — shows a draft of the post-program summary populated with current data. Sam can see what the leadership report will look like and flag any missing data now, not on Day 43. |

---

## Phase 6 — Program End (Days 36–42)

*The final push. Day 40 retake reminder. Day 42 HRA retake and result reveal.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Day 36–41: regular check-in, streak protection maximally motivated / Day 40: retake reminder push → opens app → sees "Your 42-day retake is in 2 days" screen / Day 42: retakes HRA → sees Day 1 vs. Day 42 comparison → receives certificate → share prompt |
| **Touchpoints** | Daily push, Today screen (Day counter prominent), Day 40 retake reminder push, Day 42 push ("Today is your final day"), app (HRA retake, comparison screen, certificate, share sheet) |
| **Channels** | Push, mobile app, native share sheet |
| **Emotions** | +1.5 approaching Day 42 (streak protection at its peak) → +2 if result shows improvement → 0 if no change → −1 if regressed |
| **Data flows** | Day 42 HRA subscores → comparison calculation (Day 1 vs. Day 42 delta) → certificate generation → HR dashboard (completion rate +1, aggregate outcome delta) |
| **Critical handoff** | Certificate → Share: employee receives a certificate image in-app but the share flow is not specified. If the native share sheet opens, employees can share to LinkedIn, WhatsApp, or email. If the share is buried or requires export, this social moment is lost. |
| **Gap** | ⚠️ The certificate share flow is undesigned. The four outcome scenarios (improved, partial, unchanged, regressed) have different copy in the PRD but no distinct screen designs. The "unchanged" and "regressed" scenarios land on the same visual layout as the "improved" scenario — which feels tone-deaf. |
| **Opportunity** | (1) Make the share flow one tap from the completion screen — primary CTA, not secondary. (2) Design four visually distinct completion screens, not just copy variants. (3) The "unchanged" and "regressed" screens need a forward-looking element: "Your habits are built — here's the one to keep." |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Day 42: checks HR dashboard → sees final completion rate / Receives automated post-program report / Begins renewal conversation |
| **Touchpoints** | HR admin portal (final completion rate, label distribution, webinar attendance, outcome delta) → automated post-program summary email → customer success renewal outreach |
| **Gap** | ⚠️ The post-program report is a dashboard view. Sam needs to present to their CEO. They need a presentation-ready PDF or a one-page visual summary — not a dashboard they have to screenshot. |
| **Opportunity** | Generate an auto-formatted "Program Results" PDF on Day 42 — one page, designed to be dropped into a slide deck. Headline: participation rate, completion rate, aggregate outcome improvement. Sam's renewal conversation starts from this document. |

---

## Phase 7 — Post-Program (Day 43+)

*The cliff edge. Currently: complete silence.*

### Employee (Maya and James)

| Layer | Detail |
|-------|--------|
| **Actions** | Day 43: opens app → sees "Program complete" static screen → no further actions / Days 44–49: habits begin to fade without structure / Day 49+: some habits persist, most do not |
| **Touchpoints** | None. App is passive. No push. No email. No follow-up. |
| **Channels** | None active |
| **Emotions** | −0.5 (abrupt end, loss of structure) |
| **Gap** | ⚠️ **Complete channel silence.** After 42 days of daily engagement, every channel goes dark simultaneously. The daily habit that took 6 weeks to build has no designed support structure after Day 42. |
| **Opportunity** | Three low-cost interventions: (1) Day 43–49: optional "maintenance mode" — a single daily check-in question ("Did you keep your carry-forward habit today?") with a 7-day mini-streak. No leaderboard, no points — just continuity. (2) Day 49 email: "It's been a week since Reset-to-Rest — how are your habits holding up?" with a simple 3-question pulse check. (3) Day 56 email: "The next cohort opens in [X] weeks — you're invited back as a returning participant." |

### Sam — HR Admin

| Layer | Detail |
|-------|--------|
| **Actions** | Presents post-program results to leadership / Considers renewal |
| **Touchpoints** | Post-program PDF report, renewal email from customer success |
| **Gap** | ⚠️ Sam has no visibility into whether employee habits persisted after Day 42. The renewal case is stronger if there's a Day-49 or Day-56 pulse check showing continued behaviour. |
| **Opportunity** | Include a Day-49 aggregate pulse check in Sam's post-program report: "7 days after program end, X% of participants reported maintaining their primary habit." This is a retention metric Sam can take to leadership. |

---

## Ecosystem Relationship Map

*How data and users flow between channels.*

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        RESET-TO-REST ECOSYSTEM                         │
│                                                                          │
│  HR ADMIN SIDE                    EMPLOYEE SIDE                         │
│                                                                          │
│  Sam purchases                                                           │
│       ↓                                                                  │
│  HR Admin Portal ──────────────→ Bulk Invitation Email                  │
│       │                                    ↓                            │
│  Pre-launch checklist          App Store / Play Store install            │
│  (email from CS)                           ↓                            │
│       │                          App — Account creation                  │
│       │                                    ↓                            │
│  HR Dashboard ←─ (aggregate) ── App — HRA (Day 1)                       │
│       │          check-in              ↓                                │
│       │          events          Label assigned                          │
│  Weekly digest                         ↓                                │
│  (automated email)             App — Today screen (daily)               │
│       │                               ↑ ↓                              │
│       │                     Push notifications ←── Streak state machine  │
│       │                          (APNs/FCM)         (streak break →      │
│       │                               │              at-risk push)      │
│       │                    ┌──────────┘                                 │
│       │                    │ Email fallback                              │
│       │                    │ (push-blocked employees)                   │
│       │                    └──────────┐                                 │
│       │                              ↓                                  │
│       │                    External Webinar (Zoom/Teams)                 │
│       │                    Day 5 + Day 33                               │
│       │                              ↓                                  │
│       │                    Post-webinar push → App return               │
│       │                    (30 min after webinar end)                   │
│       │                                                                  │
│  Post-program PDF ←─ (aggregate) ── App — Day 42 HRA retake            │
│  (auto-generated)                         ↓                            │
│                                   Certificate + Share sheet             │
│                                           ↓                            │
│                                   [LinkedIn / WhatsApp / Email]         │
│                                                                          │
│  Renewal outreach                Day 43: Maintenance mode               │
│  (CS email/call)                 Day 49: Pulse check email              │
│                                  Day 56: Next cohort invite             │
└─────────────────────────────────────────────────────────────────────────┘

Data isolation rule: HR dashboard receives only aggregate events.
No individual employee name, score, or label ever crosses to HR side.
```

---

## Channel Gap Summary

All confirmed gaps, with priority for design resolution.

| # | Gap | Phase | Severity | Resolution |
|---|-----|-------|----------|------------|
| G1 | Streak break has no cross-channel recovery — push doesn't acknowledge break, app has no recovery screen | Days 8–14 | Critical | Configurable streak-at-risk push timing + break-aware next-day push + in-app recovery screen (3 must work together) |
| G2 | Push-blocked employees (corporate MDM) have zero re-engagement channel | All phases | Critical | Email fallback auto-enrolment on Day 1 when push permission denied |
| G3 | Webinar handoff loses the user — no path back to app after Zoom/Teams session ends | Day 5, Day 33 | High | Post-webinar push 30 min after scheduled end time; deep link to post-webinar in-app screen |
| G4 | Day 43 complete channel silence — all channels go dark simultaneously | Day 43+ | High | 7-day maintenance mode + Day 49 pulse email + Day 56 next cohort invite |
| G5 | HR admin has no proactive participation alert — must log in to see declining numbers | All phases | High | Weekly automated digest with RAG status + one suggested action per amber/red |
| G6 | Day 1 enrollment blind spot — Sam can't see if employees are successfully accessing the app | Pre-program + Day 1 | High | Live enrollment meter in HR portal + midday Day 1 enrollment update email to Sam |
| G7 | Post-program report requires manual formatting — Sam can't drop a dashboard into a leadership deck | Day 42–43 | Medium | Auto-generated one-page PDF report on Day 42 |
| G8 | Week 5 fatigue dip (Days 29–32) has no channel intervention before the webinar | Days 29–32 | Medium | Day 29 "home stretch" push personalised by label |
| G9 | Day 1 notification permission denied — no recovery or fallback shown to employee | Day 1 | Medium | In-app banner if push denied; Settings deep link; email fallback enrolment |
| G10 | No pre-launch test access for Sam — IT/SSO blockers only discovered on Day 1 | Pre-program | Medium | Cohort readiness check in HR portal; "try as employee" test account |

---

## Opportunities Prioritised

| Priority | Opportunity | Channel(s) added/fixed | Impact on NSM |
|----------|------------|------------------------|--------------|
| **1** | Streak break: configurable push timing + break-aware push + in-app recovery screen | Push + App | Direct — streak break is #1 dropout trigger |
| **2** | Email fallback for push-blocked employees (auto-enrol on Day 1) | Email | Direct — silent dropout prevention |
| **3** | Post-webinar push 30 min after session end (Day 5 and Day 33) | Push + App | Medium — closes webinar handoff gap, captures attendance |
| **4** | Day 29 label-personalised "home stretch" push | Push | Medium — catches Week 5 dip before webinar |
| **5** | 7-day maintenance mode + Day 49 pulse email + Day 56 cohort invite | App + Email | Indirect — habit continuity, renewal signal |
| **6** | HR weekly digest with RAG status and suggested action | Email (Sam) | Indirect — enables Sam to intervene, protects renewal |
| **7** | Live enrollment meter in HR portal + Day 1 midday email | HR portal + Email (Sam) | Indirect — prevents Day 1 enrollment failure |
| **8** | Auto-generated post-program PDF for Sam | HR portal | Indirect — strengthens renewal conversation |

---

## Human vs. Automated Touchpoint Map

| Touchpoint | Automated | Human | Notes |
|-----------|-----------|-------|-------|
| HR invitation email | ✓ | | Sent by platform on Sam's behalf |
| Pre-launch checklist | | ✓ | Customer success sends and follows up |
| Day 1 enrollment update | ✓ | | Auto-email to Sam at midday |
| Daily push notification | ✓ | | Personalised by label and time preference |
| Streak-at-risk push | ✓ | | Triggered by streak state machine |
| Streak-break recovery push | ✓ | | Break-aware copy — must acknowledge miss |
| Email fallback (daily) | ✓ | | For push-blocked employees only |
| Webinar (Day 5 and Day 33) | | ✓ | Human facilitator — highest-risk human touchpoint |
| Post-webinar push | ✓ | | Sent 30 min after scheduled webinar end |
| Weekly HR digest | ✓ | | RAG status auto-calculated vs. cohort benchmark |
| Mid-program escalation call | | ✓ | CS contacts Sam if Week-2 participation < 50% |
| Day 40 retake reminder | ✓ | | Personalised: "Your retake is in 2 days" |
| Post-program PDF | ✓ | | Auto-generated on Day 42 |
| Renewal outreach | | ✓ | CS email/call within 7 days of program end |
| Day 49 pulse check email | ✓ | | 1-week post-program habit follow-up |
| Day 56 next cohort invite | ✓ | | Waitlist or early access |

---

*Save path: `/reset-to-rest/docs/experience-map.md`*
*Next: `prototyping-testing:user-flow-diagram` — map all in-app flows before wireframing begins.*
