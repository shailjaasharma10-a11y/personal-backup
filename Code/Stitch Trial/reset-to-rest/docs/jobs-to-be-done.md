# Jobs-to-Be-Done — Reset-to-Rest

**Version:** 1.0
**Status:** Draft
**Created:** 2026-04-27
**References:** PRD-reset-to-rest.md, pre-mortem.md

---

## User Type 1 — Sleep Debt Employee

### Core Job
Reclaim control over sleep without having to overhaul their life.

### Three Dimensions
| Dimension | What they want |
|-----------|---------------|
| Functional | Get meaningfully better sleep within 6 weeks using one small daily action |
| Emotional | Feel like they're making real progress, even on imperfect days. Avoid shame on days they fail. |
| Social | Be perceived as engaged in the company challenge. Avoid being seen as someone who needs fixing. |

### Job Statements
- When I wake up after another bad night, I want to quickly mark that I showed up today, so I can feel like I'm still making progress even when I didn't sleep perfectly.
- When I've been trying and failing to fix my sleep for months, I want one specific thing to focus on each day, so I can stop feeling overwhelmed by everything I'm supposed to change at once.
- When I miss a day and break my streak, I want a way back in that doesn't feel like starting over, so I don't use one bad day as a reason to quit the whole program.

### Underserved Moments
| Moment | Design implication |
|--------|-------------------|
| The imperfect day morning | Design a streak grace-period or "I tried" acknowledgement that maintains momentum |
| Label rejection after HRA | Soft "does this feel right?" prompt after result reveal |
| Week 3 plateau | Week 3 task content must introduce variation, not repeat Week 2 |
| The 60-second window | Every interaction must be completable without reading — visual-first, tap-first |

---

## User Type 2 — Stress Load Employee

### Core Job
Create a boundary between work and recovery so that work stops following them to bed.

### Three Dimensions
| Dimension | What they want |
|-----------|---------------|
| Functional | Reduce rumination after hours; improve afternoon energy |
| Emotional | Feel less reactive, more resilient, like they have agency. Avoid guilt for not being able to relax. |
| Social | Be perceived as capable under pressure. Avoid appearing weak in a workplace that rewards stress. |

### Job Statements
- When I'm still mentally at work at 9pm and can't switch off, I want a brief ritual that signals "work is done for today", so I can stop carrying tomorrow's problems into tonight's sleep.
- When I feel like stress is something that happens to me rather than something I can manage, I want evidence that small daily actions are making a difference, so I can believe change is possible.
- When I check the leaderboard and see how far behind I am, I want to feel like I'm competing with yesterday's version of myself, so I don't turn the wellness program into another source of stress.

### Underserved Moments
| Moment | Design implication |
|--------|-------------------|
| The leaderboard check | Consider personal progress view as default for Stress Load employees |
| The sleep log | Optional rumination prompt: "Did work thoughts keep you awake?" |
| Task completion on high-stress days | Frame mark-done as honest self-reflection, not binary completion |
| The "I'm drowning" day | A "hard day" acknowledgement option that keeps streak alive |

---

## User Type 3 — Balanced Employee

### Core Job
Feel part of something meaningful during a structured period — even without an urgent problem to fix.

### Three Dimensions
| Dimension | What they want |
|-----------|---------------|
| Functional | Maintain habits and build marginal improvements in sleep and stress resilience |
| Emotional | Feel part of the group. Feel like they're investing proactively. Feel a sense of completion at Day 42. |
| Social | Be perceived as engaged and health-conscious. Complete what they started. |

### Job Statements
- When I don't feel any urgent problem to fix because nothing is seriously wrong right now, I want to feel like I'm building something valuable before it becomes a problem, so I have a reason to keep showing up when novelty wears off.
- When my whole team is doing the challenge, I want to feel like a real participant, so I don't fall behind socially even if my health situation isn't urgent.
- When I complete the full 42-day program, I want to feel genuinely proud of the consistency, so I can carry the habit forward rather than treating Day 42 as a finish line.

### Underserved Moments
| Moment | Design implication |
|--------|-------------------|
| Every day of the program | Reframe Balanced onboarding: "You're building resilience before you need it" |
| The leaderboard | Social competition is their primary motivator — lean in, not out |
| Week 3–4 | Introduce a Balanced-specific mid-program check-in for a progress signal |

---

## User Type 4 — HR Program Admin

### Core Job
Turn the wellness budget into a defensible leadership story with real numbers.

### Three Dimensions
| Dimension | What they want |
|-----------|---------------|
| Functional | Run a structured program that generates participation and outcome data for a leadership update |
| Emotional | Feel confident the program was a good decision. Avoid embarrassment from low participation. |
| Social | Be perceived as an HR leader who invests strategically and gets results. |

### Job Statements
- When my CEO asks what we're doing about employee burnout, I want to pull up a clear report with real participation and outcome data, so I can show HR is addressing it proactively and measurably.
- When I check the dashboard at Week 2 and see lower participation than expected, I want to know what to do next, so I don't watch the program fail without being able to intervene.
- When the 42-day program ends, I want a single-page summary I can share with leadership without reformatting data myself, so the renewal conversation starts from evidence.

### Underserved Moments
| Moment | Design implication |
|--------|-------------------|
| The leadership report | Build a one-page export from HR dashboard — designed to drop into a deck |
| The Week-2 anxiety moment | Add "program health" indicator with suggested actions |
| The renewal conversation | Auto-generate a cohort summary email framed as a leadership talking point |

---

## Cross-Cutting Design Implications

| Insight | Where it applies |
|---------|----------------|
| The check-in is a recommitment ritual, not a data entry task | Check-in card design, task copy, confirmation feedback |
| The streak break is the program's highest-risk moment | Streak state machine, streak-break copy, grace period design |
| Stress Load employees may experience the leaderboard as an additional stressor | Leaderboard personalisation by label, default view by label |
| The HR buyer's job is storytelling, not dashboarding | HR dashboard export, post-program summary email |
| The Balanced employee's motivation is social, not functional | Gamification weighting, badge sharing, leaderboard prominence |
