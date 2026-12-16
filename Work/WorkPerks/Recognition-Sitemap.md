# Recognition — site map

70 screens · 12 product areas · 29 flows · 80 steps.
Generated from the working prototype, not from a plan.

---

## Two ways in

```
Recognition-Demo.html
├── Prototype mode ─── click any screen directly
└── Flow mode ──────── pick a flow → overview → step through it
```

Both drive the same 70 screens. Everything below is reachable from either.

---

## 1 · Outside the app

No navigation, no rail. A phase, not a page.

```
Sign in
├── Work email ──────────── domain resolves the company
├── Password ────────────── counts attempts, locks after five
├── Continue with SSO ───── shown instead when the domain uses it
├── New device code ─────── six digits, ten minutes, single use
├── Reset password ──────── never reveals whether an address exists
├── Waiting for access ──── signed in, nothing assigned yet
├── Access held ─────────── SSO worked, no matching person
└── Session expired ─────── keeps whatever you had typed
```

Three more that have no login at all: **certificate verification**, the **reception screen**, and the **printed certificate**.

---

## 2 · Inside the app

### Home
```
Home ─────────────────── queue, lapse, calendar, coming up
├── Loading
├── Something broke ──── says what failed and what still worked
├── Offline ──────────── approvals held, not lost
├── What is coming ───── calendar + the next four things
├── Live state ───────── every number the prototype holds
├── Notifications
└── Notifications · empty
```

### Approvals
```
Waiting for you ─────── one card at a time
├── Approve one
├── Approve several ─── bulk bar, skips what cannot go
├── Turn one down ───── reason mandatory
├── Queue · empty ───── points somewhere useful
├── Nobody can sign it
└── Why it gets stuck
```

### Giving
```
Give recognition
├── To one person ───── award, person, reason, live summary
├── To a group ──────── three steps, cost before sending
├── Coming up ───────── scheduled sends
└── Scheduled sends ─── anniversaries, festivals, blackout dates
```

### Nominations
```
Nominations
├── Reviewing entries ── thin teams flagged before close
├── Awarding a winner ── one call, award + certificate
└── The wall ─────────── feed, reception screen, mirrored channels
```

### The programme
```
Kinds of award ──────── three value kinds, locked once used
Who can give what ───── rules table + where an approval lands
Budgets ─────────────── money pots, count pots, lapse block
Teams & levels
├── Teams ───────────── tree, empty-only delete
└── Levels ──────────── ladder, order is load-bearing
Certificates ────────── rendered preview, wording editor, issued list
Connected systems ──── sync health, the nine fields we read
Your plan ──────────── what the client bought, read only
```

### People
```
People
├── Everyone
├── No level set ────── every level-scoped rule skips them
├── Left the company
├── Nothing found
├── Upload a list ───── 3 steps: source → what changes → send
├── Correct a person
├── Fix failed rows
└── Handing over ────── access blocked until reassigned
```

### Money
```
Lapse warnings ──────── 60 / 30 / 14 / 7 day escalation
Nudge managers ──────── bulk campaign, own figures each
Quarter close ───────── what lapsed and who held it
Roll the quarter ────── last quarter's usage beside the new number
Close the month ─────── funnel + three-step checklist
Payroll file ────────── cut-off, taxable value, who is over
```

### Reports
```
Reports
├── By award ───────── live
├── By budget ──────── live
├── Who was recognised
├── Who was missed
└── Tax
Record of changes ──── was / became, uneditable
```

### Admin & roles
```
My requests ─────────── HR's own queue, same ageing as managers
Owner queue ─────────── approving applies the change for real
Owner home ──────────── decisions and money, not a manager queue
Ask an owner for…
├── a budget
├── an award value
├── who can give what
├── above the threshold
├── a large send
└── a reversal
Add an HR person ────── owner only, from the people list
Hand over while away ── owner only
What an HR admin does
What an HR owner does
Side by side ────────── 29 actions × 3 answers
What nobody can do
```

### Fixing
```
Fix a mistake ───────── three routes, one works today
├── Reverse an award ── four things together or none
├── Write one off ───── owner only, cannot be undone
└── Cancel a certificate ── no money moves
```

### Error states
```
Not found ──────────── identical to another company's data
No permission ──────── seeing it after a click is a UI bug
Too many requests ──── counts down, never spins
```

---

## 3 · The 29 flows

| Area | Flows |
|---|---|
| **Onboarding** | Signing in · Signing in with SSO · Resetting a password · Waiting for access |
| **Setup** | Setting up the programme *(7 steps)* |
| **Home** | Reading the dashboard · Clearing notifications |
| **Approvals** | Approving an award · Turning one down · Finding what nobody can sign |
| **Giving** | To one person · To a group · Above the limit · Scheduling a send |
| **Nominations** | Running a round |
| **Budgets** | Spotting money about to lapse · Rolling into a new quarter |
| **People** | Uploading the list · Finding people with no level · Handling someone leaving |
| **Certificates** | Changing the wording · Cancelling one |
| **Reports** | Closing the month · Measuring coverage |
| **Admin & roles** | Asking an owner · Deciding as the owner · Adding an HR person · Comparing roles |
| **Error states** | Hitting a dead end *(6 steps)* |

---

## 4 · What is real

| | Count | Meaning |
|---|---|---|
| **Built** | 26 | Works end to end against the mock adapter, which mirrors the real API |
| **Partly built** | 10 | Screen works, some data is stand-in |
| **Specified only** | 30 | Designed and navigable, nothing behind it in the backend |

**The 30 with no backend, in one list:** coverage and the headcount snapshot · recognition gaps · the whole tax layer · the wall · reversing an award · write-offs · bulk awards · scheduled sends · lapse calculation and warnings · quarter roll · company-facing history · delegation · handover · every screen outside the app.

---

## 5 · Two things this map makes obvious

**The approval chain above HR is the largest unbuilt area.** Eleven screens, all specified, none backed. It is also the one a stakeholder is most likely to assume already exists.

**Coverage cannot be backfilled.** Every other gap can be built later and still be correct. Coverage needs a monthly headcount snapshot taken *at the time* — so every month it is not built is a month of history that is gone permanently.
