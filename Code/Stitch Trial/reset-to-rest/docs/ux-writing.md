# UX Writing — Reset-to-Rest

**Version:** 1.0
**Status:** Draft — ready for clinical review before implementation
**Created:** 2026-04-28
**References:** feedback-patterns.md, user-flow-diagram.md, jobs-to-be-done.md

---

## Voice at a Glance

| Situation | Tone | Never say |
|-----------|------|-----------|
| Daily habit | Calm, factual | "Great job!", "Amazing!" |
| Achievement | Earned, specific | "You've got this!", "Keep it up!" |
| Warning | Warm urgency | "Don't forget", "You failed" |
| Grace / break | Honest first, then reassuring | Lie about what happened |
| Label reveal | Second-person, lived experience | Clinical, diagnostic |
| No change result | Plain, honest | "Don't be discouraged", "The journey matters more than the destination" |

---

## 1. Employee Onboarding

### Welcome Screen
- **Headline:** [Company Name]'s 42-day reset.
- **Subhead:** Less than 60 seconds a day. A plan built around you.
- **CTA:** Get started

---

### Account Creation
| Element | Copy |
|---------|------|
| Email field label | Work email |
| Password field label | Create a password |
| Name field label | First name |
| Primary CTA | Create account |
| SSO option (Google) | Continue with Google |
| SSO option (Microsoft) | Continue with Microsoft |

**Error states:**
| Situation | Message |
|-----------|---------|
| Email not on invited list | `This email wasn't invited to this program. Check your invitation email or contact your HR team.` |
| SSO auth failure | `We couldn't connect to [Google / Microsoft]. Try again, or sign in with your email instead.` |
| Password too short | `Password must be at least 8 characters.` |
| Invalid email format | `Check your email address — something looks off.` |

---

### Notification Permission Screen
- **Headline:** Stay on track with one nudge a day.
- **Body:** We'll send a daily reminder and a streak alert if you're running out of time. Nothing else.
- **Primary CTA:** Allow notifications
- **Secondary (skip):** Not now

**Denied — inline response (appears immediately below buttons):**
> No problem. We'll email you instead — check your inbox each morning.

---

### Privacy Commitment Screen
- **Headline:** Your data is yours.
- **Body:** Your employer only ever sees group totals — never your name, your score, or your individual answers. Your health information stays private.
- **CTA:** I understand, let's continue

---

### HRA Introduction
- **Headline:** 8 questions. 90 seconds.
- **Body:** Your answers shape your personal 42-day plan. There are no right or wrong answers — just honest ones.
- **CTA:** Start assessment

---

### HRA — Progress Labels
| Section | Label shown above question |
|---------|--------------------------|
| Q1–Q4 | About your sleep |
| Q5–Q8 | About your energy and stress |

**Skip button (top-right, all questions):** Skip

---

### HRA — Section Transition Screen (after Q4)
- **Headline:** That's your sleep picture.
- **Body:** Now four questions about energy and stress.
- **CTA:** Continue

---

### HRA — Questions and Answer Options

**Q1 — Sleep duration**
> How many hours of sleep do you typically get on a worknight?

| Answer | Points |
|--------|--------|
| 7 hours or more | 0 |
| 6–7 hours | 1 |
| 5–6 hours | 2 |
| Under 5 hours | 3 |

---

**Q2 — Sleep onset**
> How long does it usually take you to fall asleep?

| Answer | Points |
|--------|--------|
| Under 15 minutes | 0 |
| 15–30 minutes | 1 |
| 30–45 minutes | 2 |
| More than 45 minutes | 3 |

---

**Q3 — Wind-down routine**
> How would you describe your wind-down routine before bed?

| Answer | Points |
|--------|--------|
| I have a consistent routine that works | 0 |
| I have a loose routine, but it varies | 1 |
| I don't really have a routine | 2 |
| I go straight from work or screens to bed | 3 |

---

**Q4 — Screen use**
> How close to bedtime do you typically use your phone or a screen?

| Answer | Points |
|--------|--------|
| I stop screens at least an hour before bed | 0 |
| I stop 30–60 minutes before bed | 1 |
| I use screens up to 30 minutes before bed | 2 |
| I use screens right up until I fall asleep | 3 |

---

**Q5 — Work rumination**
> After you finish work, how often do work thoughts follow you into the evening?

| Answer | Points |
|--------|--------|
| Rarely — I switch off fairly easily | 0 |
| Sometimes — depends on the day | 1 |
| Often — work thoughts stay with me most evenings | 2 |
| Almost always — I find it hard to stop thinking about work | 3 |

---

**Q6 — Afternoon energy**
> How do you typically feel in the mid-afternoon (around 2–4 PM)?

| Answer | Points |
|--------|--------|
| Steady — my energy doesn't drop much | 0 |
| Slightly slower, but I push through | 1 |
| I hit a noticeable wall most afternoons | 2 |
| I struggle — I rely on caffeine or feel exhausted | 3 |

---

**Q7 — Overall stress**
> Over the past two weeks, how would you rate your overall stress level?

| Answer | Points |
|--------|--------|
| Low — I feel mostly in control | 0 |
| Moderate — manageable but present | 1 |
| High — it's affecting my day-to-day | 2 |
| Very high — I feel overwhelmed regularly | 3 |

---

**Q8 — Mood stability**
> How stable has your mood felt in the past two weeks?

| Answer | Points |
|--------|--------|
| Steady — I've felt fairly even | 0 |
| Occasional ups and downs, nothing major | 1 |
| My mood has been up and down more than usual | 2 |
| My mood has been hard to predict or manage | 3 |

---

### Label Reveal — All Three Labels

#### Sleep Debt
- **Headline:** You're Sleep Debt.
- **Description:** You've probably noticed that tiredness shows up in more than just your mornings — it affects your focus, your patience, and your energy through the day. The next 42 days focus on the habits that actually move the needle on sleep quality.
- **Bullet 1:** Wind-down and pre-sleep habits
- **Bullet 2:** Reducing the time it takes to fall asleep
- **Bullet 3:** Building a consistent sleep schedule

#### Stress Load
- **Headline:** You're Stress Load.
- **Description:** You're probably a decent sleeper when work isn't following you to bed — but that's the problem. The next 42 days focus on building a real boundary between work and recovery, so you can switch off when it matters.
- **Bullet 1:** Evening rituals that signal work is done
- **Bullet 2:** Techniques to interrupt work rumination
- **Bullet 3:** Managing your energy through the afternoon

#### Balanced
- **Headline:** You're Balanced.
- **Description:** Nothing is urgently broken right now — and that's worth protecting. The next 42 days build the habits that keep your sleep and stress resilience strong before they become a problem.
- **Bullet 1:** Maintaining sleep consistency
- **Bullet 2:** Building stress buffers before you need them
- **Bullet 3:** Strengthening your recovery routines

---

### "Does This Feel Right?" Screen
- **Question:** Does this feel right for you?
- **Option 1:** Yes, this fits
- **Option 2:** Not quite

**"Not quite" inline response** (fades in below buttons, label card stays visible):
> Noted. Your plan is still shaped around this direction — it may fit better in practice than on paper. If it still doesn't feel right after a few days, you can share feedback in Settings.

---

### Program Introduction Screen
- **Headline:** Here's how the next 42 days work.
- **Bullet 1:** One daily task, tailored to your [label]
- **Bullet 2:** Log your sleep each morning — takes under a minute
- **Bullet 3:** Two live sessions: Day 5 and Day 33
- **Bullet 4:** Earn points, build your streak, and see your results on Day 42
- **CTA:** Let's start

---

## 2. Daily Check-in (Days 2–41)

### Push Notifications — At-Risk (8 PM local time)

| Streak | Notification |
|--------|-------------|
| 1–2 days | Day [N] — your check-in is still open. A few hours left. |
| 3–6 days | Day [N] — your [N]-day streak is on the line. A few hours left. |
| 7 days | Day [N] — 7 days straight. Don't let today be the one that breaks it. |
| 8–13 days | Day [N] — [N] days in a row. A few hours to keep it going. |
| 14 days | Day [N] — two weeks of showing up. Don't lose it tonight. |
| 15–20 days | Day [N] — [N]-day streak. A few hours left. |
| 21 days | Day [N] — 21 days. Don't lose it tonight. |
| 22+ days | Day [N] — [N] days. A few hours left to keep the streak alive. |

---

### Email Fallback (push-blocked employees)
- **Subject:** Day [N] — your check-in is waiting
- **Body:** Your [N]-day streak is on the line. Tap to check in before midnight.
- **CTA:** Check in now

---

### Home Screen — Task Card
- **Section label:** Today's task
- **Task title:** [From content team — label-specific]
- **Task description:** [From content team — label-specific, one sentence]
- **Primary CTA:** Mark done
- **Post-tap state:** Done ✓

---

### Sleep Log
| Element | Copy |
|---------|------|
| Section headline | Last night's sleep |
| Bedtime field label | Went to bed |
| Wake time field label | Woke up |
| Quality field label | How was it? |
| Done button | Done |

**Quality rating labels (1–5 stars):**
| Stars | Label |
|-------|-------|
| ★☆☆☆☆ | Poor |
| ★★☆☆☆ | Below average |
| ★★★☆☆ | Okay |
| ★★★★☆ | Good |
| ★★★★★ | Solid |

---

### Check-in Confirmation Screen
- **Headline:** Day [N] done.
- **Points line:** +[X] pts · [Y] pts this week
- **Streak line:** [N]-day streak
- **Dismiss hint:** Tap anywhere to continue

---

## 3. Streak States

### Grace Period Card
- **Headline:** You missed yesterday.
- **Body line 1:** Your [N]-day streak is still here — this is your one grace day for the program.
- **Body line 2:** Today's check-in is ready when you are.
- **CTA:** I'm back — let's go

---

### Streak Break Card
- **Headline:** You missed a few days.
- **Body line 1:** Your streak has reset to zero. Your points and progress are still here.
- **Body line 2:** Missing days happens. What matters is coming back.
- **Optional secondary link:** Hard week?
- **CTA:** Start today's check-in

**"Hard week?" inline response** (appears below link, 1 line):
> Got it. Today's a fresh start.

---

### At-Risk In-App Banner (appears if app opened after 8 PM without check-in)

| Streak | Banner text |
|--------|------------|
| 3–6 days | Your [N]-day streak — a few hours left today |
| 7 days | Your 7-day streak is at risk — check in before midnight |
| 8–13 days | [N] days in a row — a few hours left |
| 14 days | 14-day streak on the line — a few hours left |
| 15–20 days | [N]-day streak — check in before midnight |
| 21 days | 21-day streak — don't let tonight be the one |
| 22+ days | [N]-day streak — a few hours left |

---

## 4. Streak Milestones

### 7-Day Milestone (inline upgrade on confirmation screen)
- **Streak label:** 7-day streak
- **1-line message:** Seven days straight. The habit is starting.

### 14-Day Milestone
- **Streak label:** 14-day streak
- **1-line message:** Two weeks. You're past the hardest part.

### 21-Day Milestone
- **Streak label:** 21-day streak
- **1-line message:** 21 days. Research puts this as where habits stick.

### 42-Day Celebration Screen (full-screen, program complete)
- **Headline:** 42 days.
- **Body line 1:** You showed up every day of this program.
- **Body line 2:** That's not an accident — it's a pattern you built.
- **CTA:** See my results

---

## 5. Badge Unlock

### Badge Names and Descriptions

| Badge | Name | Description (1 line) |
|-------|------|---------------------|
| 7-day streak | First Week | Seven consecutive check-ins completed |
| 14-day streak | Two Weeks | Fourteen days of daily check-ins |
| 21-day streak | Three Weeks | Twenty-one consecutive days |
| 42-day streak | Full Reset | Forty-two days completed |
| Perfect week | Perfect Week | Seven days in a row with task and sleep log both done |
| Week 1 complete | Week 1 Done | Every check-in completed in the program's first week |
| Webinar attended | Live Session | Attended a live Reset session |
| Day 42 retake | Day 42 | Completed the final assessment |

### Badge Collection Screen
- **Headline:** Your badges
- **Locked badge label:** Keep going to unlock this

---

## 6. Leaderboard

### View Headlines
| View | Headline |
|------|---------|
| Competitive (default: Sleep Debt / Balanced) | This week's standings |
| Personal progress (default: Stress Load) | Your progress |

### Toggle Labels
- **From competitive → personal:** See your own progress
- **From personal → competitive:** See the group ranking

### Opt-Out Flow
| Element | Copy |
|---------|------|
| Menu item | Leave the leaderboard |
| Bottom sheet headline | Leave the group ranking? |
| Explanation line | Your name and score will be removed from everyone else's view within 24 hours. |
| Reassurance line | Your points and personal progress stay exactly as they are. |
| Confirm CTA | Yes, leave the ranking |
| Cancel CTA | Cancel |

**Inline confirmation** (appears at top of personal progress view after opt-out):
> You're off the leaderboard. Your progress view is now your default.

**Settings — re-join label:** Rejoin the leaderboard

---

## 7. Webinar

### In-App Webinar Card

**Week 1 (Day 5)**
- **Card headline:** Live: Reset Session 1 — [Date, Time]

| Label | Teaser |
|-------|--------|
| Sleep Debt | We'll cover the sleep habits that actually make a difference in the first week. |
| Stress Load | We'll cover how to start building a real boundary between work and sleep. |
| Balanced | We'll cover which habits are worth maintaining — and why starting before you need them matters. |

**Week 5 (Day 33)**
- **Card headline:** Live: Reset Session 2 — [Date, Time]

| Label | Teaser |
|-------|--------|
| Sleep Debt | Five weeks in — we'll look at what's shifted and what to reinforce in the final stretch. |
| Stress Load | You're in the home stretch. We'll look at what's changed and what to carry forward. |
| Balanced | Almost done. We'll cover what to keep after Day 42. |

### Webinar Buttons
| Button | State | Copy |
|--------|-------|------|
| Primary | Pre-webinar | Add to calendar |
| Primary | Live | Join now |

---

### Post-Webinar Push Notifications

**Attended version:**
> Here's today's session replay — in case you want to revisit anything.

**Missed version — label-specific:**

| Label | Push |
|-------|------|
| Sleep Debt | Missed today's session? The wind-down habits section starts at 8:30. |
| Stress Load | Missed today's session? The switching-off-after-work section starts at 11:00. |
| Balanced | Missed today's session? The habits section starts at 9:45. |

---

### Post-Webinar Screen
- **Headline:** Session replay available.
- **Reflection prompt (optional):** Anything from today you want to try?
- **CTA:** Back to home

---

## 8. Day 42 Retake

### Day 40 — Advance Notice
- **Push:** Two days left in your reset. Your final assessment opens on Day 42.

**Day 40 Preview Screen:**
- **Headline:** Your final assessment opens in 2 days.
- **Body:** You'll retake the same 8 questions from Day 1. You'll see exactly how your sleep and stress scores have shifted — and receive your completion certificate.
- **CTA:** Remind me on Day 42

---

### Day 42 — Main Entry
- **Push:** Today is Day 42. Your results are ready — take your final assessment.

**Day 42 Intro Screen:**
- **Headline:** You made it to Day 42.
- **Stat label 1:** Days completed
- **Stat label 2:** Total points
- **Stat label 3:** Longest streak
- **CTA:** Take your final assessment

---

### Result Screens — All 4 Outcomes

#### Scenario A — Improved Both
- **Headline:** Your reset worked.
- **Message:** Your sleep and stress scores both improved over 42 days. You shifted both dimensions — that's the full reset.

#### Scenario B — Improved Sleep Only
- **Headline:** Your sleep shifted.
- **Message:** Your sleep score improved. Your stress score held steady — stress patterns take longer to move. The habits you built will keep working past Day 42.

#### Scenario C — Improved Stress Only
- **Headline:** Your stress response changed.
- **Message:** Your stress score improved. Your sleep score held — sleep momentum builds over time. The foundation is there.

#### Scenario D — No Change
- **Headline:** You showed up for 42 days.
- **Message line 1:** Your scores look similar to Day 1. Self-reported assessments don't always capture what's changed.
- **Message line 2:** What you did build is the habit of checking in every day. That pattern is yours now — it doesn't stop on Day 43.
- **Message line 3:** Forty-two days of practice is real, whether the numbers moved or not.

---

### Completion Certificate
- **Program name:** 42-Day Reset
- **Certificate title:** [First name]'s Reset — Complete
- **Stat labels:** Program dates · Label · Total points · Longest streak

---

### Post-Program Screen
- **Headline:** What comes next.

**Label-specific habit suggestions (3 per label):**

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

**Feedback prompt:** What worked for you in this program?
**CTA:** Done

---

### Post-Program App Home
- **Card headline:** Program complete — Day 42 ✓

---

## 9. Empty and Error States

### No Internet Connection
- **Headline:** No connection.
- **Body:** Your check-in will save as soon as you're back online.
- **CTA:** Try again

---

### Check-in Submit Failure (server error)
- **Headline:** Something went wrong.
- **Body:** Your check-in didn't save. Your answers are still here — tap to try again.
- **CTA:** Try again

---

### Sleep Log — Incomplete Fields (inline validation)
Shown per field, not all at once:

| Missing field | Inline error |
|---------------|-------------|
| Bedtime | Add a bedtime to complete your sleep log. |
| Wake time | Add a wake time to complete your sleep log. |
| Quality rating | Add a sleep rating to complete your sleep log. |

---

### HRA Submit Failure
- **Headline:** We couldn't save your answers.
- **Body:** Your responses are still here — nothing was lost.
- **CTA:** Try again

---


## Terminology Reference

| Term used in product | Never use |
|----------------------|-----------|
| Check-in | Habit log, daily log, task completion |
| Mark done | Complete, submit, confirm |
| Sleep log | Sleep diary, sleep tracker |
| Label (Sleep Debt / Stress Load / Balanced) | Score, result, category, diagnosis |
| Streak | Chain, run |
| Points | Score (in the context of leaderboard ranking) |
| Grace day | Free pass, skip day |
| Reset | Program, course, challenge |
| Live session / webinar | Class, training, lesson |
| Personal progress | Private view, hidden view |

---

*Save path: `/reset-to-rest/docs/ux-writing.md`*
*Next: `prototyping-testing:wireframe-spec` — screen-by-screen spec ready to feed the Stitch screen generator*
