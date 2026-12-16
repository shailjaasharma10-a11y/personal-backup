# Pre-Mortem — Reset-to-Rest

**Date:** 2026-04-27
**Status:** Draft — requires team review before build begins
**References:** PRD-reset-to-rest.md, metrics-dashboard.md, identify-assumptions-new.md

---

## Scenario

It is Day 14 of the first cohort. The program has failed.

The Week-2 HR dashboard shows 31% weekly participation. The Day-3 check-in rate was 58%. The leaderboard opt-out rate is 34%. Two employees emailed HR asking whether their manager can see their scores. The Week 1 webinar had 19% attendance. The content team delivered 28 of 126 daily tasks.

Work backwards. What went wrong, and when?

---

## Risk Summary

| Category | Count |
|----------|-------|
| Launch-blocking Tigers | 5 |
| Fast-follow Tigers | 5 |
| Track Tigers | 4 |
| Paper Tigers | 4 |
| Elephants | 5 |

---

## Launch-Blocking Tigers

*Must be resolved before any cohort begins. These are not negotiable.*

| # | Risk | Likelihood | Impact | Mitigation | Owner | Deadline |
|---|------|-----------|--------|-----------|-------|----------|
| LB1 | **126 personalised daily tasks not ready at launch** — content production is a separate workstream that is consistently underestimated. If Week 3–6 tasks don't exist on Day 1, the personalisation that justifies the entire product collapses mid-program. Employees receive generic or repeated content. They disengage. HR sees participation collapse in Week 3 and does not renew. | High | Critical | Treat content as a parallel engineering workstream, not a post-build task. Hire or contract a behaviour-change copywriter immediately. Clinical advisor must review all 126 tasks before launch. Gate launch on content completion — no partial launches. | Content Lead + Clinical Advisor | 4 weeks before Day 1 |
| LB2 | **Individual employee data accessible to HR through any path** — a data model bug, a misconfigured query, or an edge case in the HR dashboard could surface individual names, scores, or labels. Even one instance destroys trust permanently. Employees who discover this tell colleagues. Participation collapses. The company's legal team gets involved. | Low | Critical | Enforce at data model level: no HR-facing query can join on employee ID. Commission an independent security audit of the HR dashboard data layer before launch. Write test cases specifically for "HR admin attempts to see individual data" paths. Add a visible privacy commitment as the first screen in employee onboarding. | Engineering Lead + Legal | 2 weeks before Day 1 |
| LB3 | **Push notifications fail on corporate iOS devices** — many companies deploy MDM (Mobile Device Management) profiles that restrict app notification permissions. If push fails on Day 1, employees receive no daily nudges, no streak-at-risk warnings, and no webinar reminders. The primary re-engagement mechanism is gone. Day-3 check-in rate drops immediately. | Medium | Critical | Test push notification delivery on at least 3 different corporate MDM configurations (Jamf, Intune, Kandji) before launch. Build an in-app notification fallback: if push permission is denied, show a prominent in-app banner on next open. Log push permission status per user in analytics. | Engineering Lead | 3 weeks before Day 1 |
| LB4 | **HR admin bulk onboarding fails — employees can't access the app on Day 1** — corporate IT security reviews, SSO configuration, and employee email campaigns take 2–4 weeks at medium-large companies. If HR hasn't completed setup before Day 1, some or all employees can't log in. The leaderboard is sparse. The social dynamic that drives early engagement doesn't exist. | High | Critical | Map the full HR admin onboarding workflow end-to-end. Time it with 3 HR admins at different company sizes. Build a pre-launch checklist HR receives 3 weeks before their Day 1. Assign a customer success contact to every new cohort for their first 2 weeks. Do not allow a cohort Day 1 to be set unless HR has confirmed employee invitation emails were sent. | HR Program Lead | 3 weeks before HR Day 1 |
| LB5 | **HRA scoring logic has a bug that silently assigns wrong labels** — a boundary condition error (e.g., tied subscores of 6/6 being assigned Sleep Debt instead of Balanced) means a subset of employees receive the wrong personalisation from Day 1. They never know, but their tasks feel wrong. Silent disengagement follows. The Day 42 retake comparison is also wrong. | Medium | Critical | Write the HRA scoring algorithm as a standalone pure function with a complete test suite covering all boundary cases (0/0, 12/12, 6/6, 7/5, 5/7, 8/6, 6/8). Clinical advisor reviews the boundary logic. QA runs HRA scoring against 20 synthetic employee profiles. No HRA goes to production without passing all test cases. | Engineering Lead + Clinical Advisor | 2 weeks before Day 1 |

---

## Fast-Follow Tigers

*Real risks that will likely surface in the first 7 days. Mitigation must be designed before launch, even if the risk only materialises post-launch.*

| # | Risk | Likelihood | Impact | Planned Response | Owner |
|---|------|-----------|--------|-----------------|-------|
| FF1 | **Day 3–7 engagement cliff — check-in rate drops below 65%** — habit app research consistently shows a steep drop between Days 3 and 7 as novelty fades. Without a designed intervention, this cliff becomes the program's permanent participation ceiling. The Week-3 NSM target becomes unreachable. | High | High | Design the Day 3 intervention before launch: a personalised push notification referencing the employee's label ("Your Sleep Debt journey is just getting started — Day 3 is where habits begin"). If Day-3 rate drops below 65%, PM reviews push copy and timing within 24 hours. If Day-5 rate is still below 65%, trigger an optional in-app motivational prompt from the program host. | PM + Design |
| FF2 | **Employees reject their HRA label — "I'm not Sleep Debt, I sleep fine"** — self-reported HRA data is subject to recall bias and social desirability bias. An employee who answers optimistically receives a Balanced label when they're actually Stress Load. Or they answer honestly and receive Sleep Debt but feel it's inaccurate. Label rejection causes personalisation distrust. Tasks feel irrelevant. Disengagement follows silently. | Medium | High | Add a soft label acknowledgement step after the result reveal: "Does this feel right for you?" with an optional one-question check. Do not allow label changes — but surface this data as a health metric. If > 20% of employees tap "Doesn't feel right," trigger a UX review of the result reveal copy and clinical review of the scoring thresholds. | PM + Clinical Advisor |
| FF3 | **Leaderboard bottom-quartile disengagement** — employees who see themselves in the bottom 25% of the ranking stop opening the app to avoid the negative social signal. Opt-out rate rises above 30%. The metric-dashboard alert fires, but the damage is already done — disengaged employees rarely re-engage after a week away. | Medium | High | Launch with leaderboard opt-out enabled from Day 1. Monitor opt-out rate daily. If opt-out exceeds 30% by Day 7, design team reviews whether a "personal progress" view (no ranking, just individual improvement) should be the default with leaderboard as opt-in. Do not wait for Day 14 to make this decision. | PM + Design |
| FF4 | **Week 1 webinar has < 30% attendance — the program loses its anchor event** — the Week 1 webinar is the social and motivational anchor for the program. Low attendance means employees don't understand their label, don't connect with other participants, and don't feel the program is a shared experience. It becomes just another app. | Medium | High | Send webinar invitations 5 days, 2 days, and 1 hour before the event. Include the webinar CTA in the Day 1 onboarding screen (not just as a push notification). Record the webinar and make the replay available in-app for 7 days. If live attendance is < 30%, send replay link with a personalised hook: "In case you missed it — the part about [label]-specific tips starts at 12:00." | PM + Content |
| FF5 | **Sleep log UX causes abandonment — dual-action rate drops below 80% of task-only rate** — the sleep log requires time entry (bedtime, wake time) and a quality rating. If the time picker is slow, confusing (24h vs. 12h, which night to log), or the screen flow breaks on certain devices, employees mark the task done and skip the log. The NSM degrades. The Day 42 retake has insufficient sleep data to show meaningful change. | Medium | High | Usability-test the sleep log screen with 10 users before launch. Time the interaction — target < 30 seconds median. Confirm the screen is clear about which night is being logged (last night, not tonight). Monitor sleep log completion rate from Day 1 — if it drops below 80% of task-complete sessions in the first 3 days, trigger an engineering review of the flow. | Design + Engineering |

---

## Track Tigers

*Monitor post-launch. Act only if trigger condition is met.*

| # | Risk | Trigger condition | Action if triggered |
|---|------|------------------|-------------------|
| TT1 | **Week 5 fatigue dip exceeds 20pp drop from Week 4** — some drop is expected (pre-finish fatigue is normal), but a drop of > 20 percentage points signals the program has lost participants before the finish line. | Week-5 dual-action rate is > 20pp below Week-4 rate | Design an in-app Week 5 motivation push: "You're in the final stretch — [X] days left. Here's what finishing looks like." Review Week 5 task content for relevance. |
| TT2 | **Label NSM gap exceeds 20pp** — one HRA label cohort completes Week-3 at significantly lower rates than the others. Likely cause: task content quality or relevance failure for that label. | Any label's Week-3 NSM is more than 20pp below the overall NSM | Content team reviews that label's Week 1–3 tasks immediately. Clinical advisor assesses whether tasks are appropriate. If content is salvageable, push updated tasks for Weeks 4–6. |
| TT3 | **App Store review rejection delays React Native launch** — Apple reviews can take 1–7 days and can be rejected for policy reasons (health claims, data collection disclosures, age rating). A rejection 3 days before a cohort Day 1 is a crisis. | App Store submission rejected OR review takes > 5 business days | Submit the app 15 business days before the first cohort Day 1. Prepare a contingency PWA for emergency use if App Store is blocked. Have App Store rejection appeal process mapped in advance. |
| TT4 | **Completion certificate has no perceived value — Day 42 retake rate stays below 55%** — if employees don't feel the program ending matters, they skip the Day 42 retake. HR dashboard shows low completion rate. HR buyer has no outcome data for their ROI report. Renewal risk rises. | Day 42 retake completion rate < 55% on Day 43 | Send a dedicated push on Day 40: "Your 42-day reset ends in 2 days — your results are waiting." Include a preview of what the comparison screen will show. Consider adding a social element: "Share your completion badge" visible only after retake. |

---

## Paper Tigers

*Risks that feel significant but are manageable. Document them to align stakeholders.*

**PT1 — "The 8-question HRA is too simplistic to be clinically credible"**
It doesn't need to be clinically precise — it needs to feel directionally accurate to the employee. An 8-question tool that takes 90 seconds and immediately produces a meaningful label is more likely to be completed honestly than a 30-question validated instrument. The label is a starting point for behaviour change, not a diagnosis. Clinical advisor oversight of scoring thresholds is sufficient. This becomes a real Tiger only if employees are making medical decisions based on it — which the product explicitly avoids.

**PT2 — "Employees will share answers to game the HRA and get an 'easier' label"**
Even if an employee games the label, they receive tasks tailored to that label. Gaming Sleep Debt when you're actually Stress Load means your tasks focus on wind-down routines instead of stress breaks. You still complete the program. You still contribute to the leaderboard. The product doesn't break — and gaming the label doesn't give a points advantage. This becomes a real Tiger only if label-gaming spreads widely enough to corrupt the Day 42 retake comparison data, which would require coordinated effort across a cohort.

**PT3 — "A competitor will copy the HRA personalisation model quickly"**
Designing, clinically reviewing, and testing 126 daily tasks across 3 labels takes 3–4 months minimum. Integrating them into a validated scoring model takes longer. By the time a competitor copies the concept, Reset-to-Rest will have 2 cohorts of completion data, label-specific retention curves, and content improvements that no competitor can replicate without running their own cohorts.

**PT4 — "React Native won't feel native enough for a daily app"**
For an interaction that takes < 60 seconds — one tap (task done) + two time entries + one star rating — animation quality is secondary to reliability and speed. React Native in 2026 is mature enough for this interaction pattern. The risk is push notification reliability (addressed in LB3), not perceived native feel.

---

## Elephants in the Room

*Uncomfortable truths the team knows but hasn't said out loud. Each needs a team conversation before build begins.*

**E1 — Nobody has defined what happens when a cohort is failing mid-program**

The metrics dashboard defines alert thresholds. But there is no agreed protocol for what happens when the HR buyer logs into their dashboard at Day 14 and sees 31% weekly participation. Does the PM call them? Does a customer success person? What do they say? Is there a "program rescue" intervention? Can the cohort be extended? Can the webinar timing be moved?

The team has designed the success scenario but not the failure scenario. Without a documented escalation path, a struggling cohort will result in a panicked, inconsistent response — and a non-renewal.

*Start the conversation:* "What is our response plan if a cohort's Week-2 participation falls below 50%? Who calls the HR buyer, what do we offer, and what can we actually change mid-program?"

---

**E2 — The webinars are a core product feature but nobody owns them**

The PRD lists webinars as a "Should" feature with facilitated content. But it doesn't specify: Who runs them? What are their qualifications? What is the script? What happens if the facilitator is sick on webinar day? What platform hosts them? What if the company's firewall blocks Zoom?

If the Week 1 webinar is poorly run, low-attendance, or cancelled, the program loses its most important social and motivational anchor. Employees who don't connect with the Week 1 webinar are significantly more likely to drop off by Day 14.

*Start the conversation:* "Who is responsible for webinar production quality, what does the script look like, what's the fallback if our facilitator is unavailable, and what platform are we committing to?"

---

**E3 — The Balanced label is a quiet disengagement risk the team hasn't discussed**

Employees assigned Balanced have no urgent problem to solve. Their tasks are maintenance-focused. The leaderboard gives them no catching-up motivation (they start in the middle). Their Day 42 retake is unlikely to show dramatic improvement. There is no design element in the current PRD that addresses Balanced participants' specific motivation challenge.

Balanced employees are likely to be the first to drop off. If they represent 30% of a cohort and disengage at Week 2, the cohort NSM is structurally compromised before Week 3.

*Start the conversation:* "What is the Balanced employee's reason to stay engaged through Week 6? How do their tasks, badges, and leaderboard position feel different from Sleep Debt and Stress Load? Have we designed for them or just defined them?"

---

**E4 — The 100pts/week cap may make the leaderboard static and kill competitive motivation in the back half**

If every engaged employee hits the 100pt/week cap each week, the leaderboard will look nearly identical from Week 2 onwards — engaged employees cluster at the top, disengaged employees cluster at the bottom, and nothing moves. The competitive motivation that drives the first two weeks becomes irrelevant by Week 4.

The streak bonus (5pts for 7-day streak, outside the cap) is the only differentiator in the current scoring model. This is unlikely to create meaningful leaderboard movement.

*Start the conversation:* "At Week 4, what does the leaderboard look like for the top 50% of participants? Does it still move? Does it still motivate? Should we introduce a variable scoring element — bonus tasks, webinar participation points, or label-specific challenges — that can move rankings in the back half?"

---

**E5 — The team may not have clinical credibility to make wellness claims in marketing**

The PRD references a "clinical advisor" who reviews HRA scoring and task content. But the product's marketing and onboarding will likely make wellness outcome claims ("improve your sleep", "reduce stress over 42 days"). Without formal clinical review of those claims and the content that supports them, the product is exposed to regulatory scrutiny (FTC in the US, ASA in the UK, TGA in Australia) and reputational risk if outcomes don't match claims.

*Start the conversation:* "What specific wellness outcomes are we claiming the product delivers? What evidence supports those claims? Has a qualified professional reviewed and signed off on the HRA, the task content, and the marketing language? Do we have liability coverage if an employee follows program guidance and experiences adverse effects?"

---

## Go/No-Go Checklist

Complete every item before any cohort Day 1. Launch-blocking Tigers are the minimum bar.

**Content**
- [ ] All 126 daily tasks written, clinically reviewed, and approved
- [ ] Task content confirmed as meaningfully different across all 3 labels for all 6 weeks
- [ ] Webinar script written, facilitator contracted, platform confirmed, fallback plan documented

**Data and Privacy**
- [ ] Independent security audit confirms no HR-facing query can return individual employee data
- [ ] Data privacy policy written and reviewed by legal counsel
- [ ] Employee onboarding prominently displays privacy commitment before HRA begins
- [ ] Data retention policy implemented (individual data deleted 90 days post-program)

**Engineering**
- [ ] HRA scoring algorithm has full unit test coverage for all boundary cases
- [ ] Push notification delivery tested on MDM-managed iOS (Jamf, Intune) and Android devices
- [ ] Sleep log UX timed with 10 test users — median completion < 45 seconds
- [ ] Leaderboard opt-out confirmed working — opted-out user invisible to all other participants within 24 hours
- [ ] App Store submission made ≥ 15 business days before first cohort Day 1
- [ ] Crash rate < 2 / 1,000 sessions in staging environment

**HR Onboarding**
- [ ] HR admin onboarding workflow completed end-to-end by 3 HR admins without assistance
- [ ] Employee invitation email template confirmed and sent ≥ 7 days before Day 1
- [ ] Customer success contact assigned to first cohort

**Operational**
- [ ] Day 3–7 intervention plan documented: specific push copy, who reviews, when to act
- [ ] Failing cohort escalation protocol agreed: who calls HR buyer, what is offered
- [ ] Balanced-label engagement strategy defined and reflected in task and badge content
- [ ] Scoring model reviewed for leaderboard movement in Weeks 4–6
- [ ] Support team briefed on top 5 employee questions and responses
- [ ] Rollback plan documented: what happens if HRA bug assigns wrong labels to a launched cohort

**Legal and Clinical**
- [ ] Clinical advisor has reviewed HRA scoring thresholds and all 126 tasks
- [ ] Marketing wellness claims reviewed against applicable regulations (FTC/ASA/TGA)
- [ ] Liability coverage confirmed for wellness program content

---

*Save path: `/reset-to-rest/docs/pre-mortem.md`*
*Next step: UX phase begins — `jobs-to-be-done`*
