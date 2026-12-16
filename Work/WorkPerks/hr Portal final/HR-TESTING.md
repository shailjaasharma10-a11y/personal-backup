# Recognition portal — HR testing report

**Who ran it:** me, sitting in the HR admin's chair, doing what HR actually does
**When:** 31 August – 1 September 2026, over five rounds
**What I tested:** the local build only (`deploy/public`, served at `localhost:5180`)
**The deployed site:** untouched throughout all five rounds of testing, then deployed
deliberately at the end, once every fix was verified. During testing the build files were
sharing storage with the last Vercel build output, which meant an edit would have silently
rewritten it; that link was cut before anything was changed.
**Your database:** never written to. The only thing that reached Supabase was a read-only
count check, which only reads. Everything else runs against a copy held in the browser.

---

## The short version

I ran 165 checks. 157 passed, 1 failed, 7 were observations rather than pass/fail.

**No defects left open.** The one failure is the upload screen not telling you what your
file should contain — a real gap, but a usability one, not a break.

All five defects found across these rounds are **fixed and verified**: the blocker where a
person you added could not be recognised, the budget figures, the stale numbers on Reports
and Closing the month, the empty "By award" report, and money in refusals showing a
hundredth of the real amount.

| What I tested | Checks | Passed | Failed |
|---|---|---|---|
| First sit-down with the portal | 21 | 20 (+1 note) | 0 |
| Nightly HR system sync | 8 | 8 | 0 |
| Approvals and budgets | 11 | 10 (+1 note) | 0 |
| Awards to people who have left | 4 | 4 | 0 |
| Money set aside for pending approvals | 10 | 10 | 0 |
| An HR admin's first week | 15 | 14 | 1 |
| The messy middle | 20 | 19 (+1 note) | 0 |
| The budget fix, checked end to end | 9 | 9 | 0 |
| The numbers that leave the building | 13 | 10 (+3 notes) | 0 |
| When things go wrong | 17 | 16 (+1 note) | 0 |
| The reports fix, checked end to end | 12 | 12 | 0 |
| The money fix, checked end to end | 9 | 9 | 0 |
| The joiner fix, checked end to end | 16 | 16 | 0 |
| **Total** | **165** | **157** | **1** |

---

## What was found, and what was done about it

Five defects, worst first. Each one records what an HR admin would have experienced, why
it happened, what changed, and the evidence it is actually fixed.

### 1 · A person you added could not be recognised — FIXED

This was the worst of them. Everything else is small next to it.

**What I did:** added a new joiner on the *Add a person* screen. Saw her appear in the
People list. Went to give her a welcome award.

**What happened:** refused. Every time. The message says the person cannot be found —
about somebody I could see on screen thirty seconds earlier.

**Why it happens:** the *Add a person* screen saves her in one place, and the award
looks for her in a different place. Two lists that do not talk to each other. She is
genuinely in one and genuinely not in the other, so both screens are telling the truth
and the result is still nonsense.

**Why this is worse than it sounds.** It does not look like a bug, it looks like *my*
mistake. Real HR would assume they picked the wrong person, retype the name, try a
different award, ask a colleague, and eventually decide the People list cannot be
trusted. Nothing on screen suggests the two lists disagree.

**How often HR would have hit it:** immediately. Add a joiner, welcome them — that is the
first thing anybody does. It failed at both ends of the week: on day one (checks D3, D5,
D6, D7) and again on Friday (check W15).

**What it also cost.** Three other checks could not be run at all while it stood, because
each needed an award to actually go through:

- an award with no reason written should be refused
- a plain thank-you should not move any money
- clicking *Give* twice should not award twice

For four rounds these were recorded as **untested rather than passing** — they behaved
correctly against people who already existed, so they were probably fine, but "probably
fine" is not a test result. They run now, and all three pass; the evidence is below.

#### Fixed, 1 September 2026

The Add-a-person screen now writes the joiner through the same layer the award check
reads, instead of pushing them into the page's own copy of the list. There is one list of
people now.

There was a second symptom of the same root cause that nobody had noticed: **the two
lists already disagreed before you added anyone** — 13 people on the People screen against
14 in the list awards are checked against. The People screen was showing a list baked into
the page at build time. It now reads the real one, so the count is right as well.

```
pass  P1   The People list and the award check are the same list   14 and 14
pass  P2   The joiner is created                                   EMP-S901 / ACME-D163631
pass  P4   They are in the People list
pass  P5   They are in the list awards are checked against
pass  P6   They appear on the People screen
pass  P7   A new joiner can be recognised                          issued
pass  P8   A money award to a new joiner works too                 pending_approval
pass  P9   Adding the same HR system id twice is refused           names who already has it
pass  P11  An empty form is still refused, naming the fields
pass  P12  Every screen still renders                              73/73
```

**And the three checks it was blocking now run — all three pass:**

```
pass  D3  An award with no reason is refused        validation_failed missing=['citation']
pass  D4  A thank-you moves no money                committed 883,500 -> 883,500
pass  D5  Clicking Give twice does not award twice  same grant id, one row in the table
pass  D6  The replay says it is a replay            replayed=true
```

**One thing worth knowing for whoever wires this up.** Giving the same award twice with
the same key correctly returns the original grant rather than making a second one — but
the *shape* of the answer differs. The first call answers with `grant_id`; the replay
answers with the stored row, where the same value is called `id`. A caller has to look in
both places. I know because I checked the wrong one and briefly thought idempotency was
broken. Worth making consistent before anything depends on it.

**A note on the promise this screen makes.** It said "this portal never writes to your
database". That is still true — the joiner is written to the demo data held in your
browser tab, and nothing reaches Supabase or a real HR system. But since the row does now
reach *a* database, the wording has been tightened to say *your HR system*, which is the
promise that actually matters and the one that is still kept.

---

### 2 · Two screens disagreed about the money — FIXED

**Short version:** the Give screen and the Budgets screen showed different amounts for
the same budget. The Give screen was right. The Budgets screen was stale. **Fixed and
verified on 31 August 2026, in the local build only.**

**What I did:** looked at the Engineering budget on the Budgets screen (₹36,000 left).
Raised one ₹2,500 award, which went off for approval. Looked again.

<details>
<summary>The original finding</summary>

**What happened:**

| Where I looked | Before | After | Right? |
|---|---|---|---|
| Give screen | ₹36,000 | ₹33,500 | correct |
| The approval screen ("budget after") | — | ₹33,500 | correct |
| **Budgets screen, Engineering** | **₹36,000** | **₹36,000** | **wrong** |
| **Budgets screen, company "Left"** | **₹15,19,000** | **₹15,19,000** | **wrong** |

The money genuinely was set aside — behind the scenes the budget's reserved figure went
from ₹0 to ₹2,500, exactly as it should. The Give screen and the approval screen both
picked that up. **The Budgets screen did not.** It still counts only money already
spent, and ignores money that is promised to requests waiting for a signature.

**Why this matters to HR.** The Budgets screen is the one you open when somebody asks
"how much have we got left?" — at a quarter review, or before agreeing to something. It
will tell you there is more money than there is. With a queue of requests waiting, the
gap is the size of that whole queue. You would plan against a number that is already
spoken for.

**The odd part:** this was already fixed once. The reserving of money works properly, and
the Give screen was corrected to show it. The Budgets screen was just never updated to
match — so the rule is now written in two places and only one of them is current. That is
the same shape as a problem found earlier this month, where the screen and the actual
charge disagreed about which budget pays.

**How to fix it:** the Budgets screen should subtract set-aside money the same way the
Give screen already does, rather than working it out for itself.

</details>

#### What was changed

Two things were wrong, not one.

1. **The Budgets screen was reading figures that never moved.** It rendered from a list
   of budgets baked into the page when it was built, which nothing ever refreshed. It
   was right only by coincidence, because the baked-in numbers happened to match the
   starting data.
2. **It had no idea that promised money existed.** Its sum was "budget minus spent". The
   word *reserved* did not appear anywhere on that screen.

So the screen now reads the real budgets, and re-reads them each time you open it — the
figures move when the money moves. And "Left" now subtracts money that is promised as
well as money that is spent, using the same rule the rest of the product already uses,
rather than a second copy of it that can drift.

The screen also now **says** what it is doing, rather than quietly showing a smaller
number: there is a *Waiting for approval* figure next to Spent and Left, and a line
explaining that the money is committed to requests waiting for a signature. A number that
drops with no explanation is its own kind of problem.

#### Proof it works

I raised one ₹2,500 award and watched every place the figure appears:

```
pass  F1  A ₹2,500 request is accepted and waits          pending_approval
pass  F2  Engineering drops by the promised amount        ₹36,000.00 -> ₹33,500.00
pass  F3  Company "Left" drops too                        ₹15,19,000.00 -> ₹15,16,500.00
pass  F4  The screen names the promised money             ₹2,500.00
pass  F5  Engineering matches the data layer exactly      screen ₹33,500 · data ₹33,500
pass  F6  Budgets screen agrees with the Give screen      both ₹33,500.00
pass  F7  Approving moves promised money into spent       spent +2,500 · reserved -> 0
pass  F8  Left does not move again on approval            no double counting
pass  F9  Every screen still renders                      73/73
```

F7 and F8 matter as much as the rest: when the award is finally approved, the money moves
from promised to spent and **Left does not change again**. It was already counted. That is
the mistake this kind of fix usually makes.

I also re-ran everything else that touches budgets — the reservation checks (10/10), the
approvals scenario, the leaver rules (4/4) and the full screen sweep. Nothing regressed.

#### A near miss worth recording

This was the first fix of the session, and making it turned up something that had nothing
to do with budgets: **the build files were sharing storage with the last Vercel build
output.** Editing one would have silently rewritten the deployed artifact as a side effect
— no warning, no separate step, no way to notice afterwards.

That link was cut before a single character was changed, and the same was done for every
other shared file later. It is the reason the deployed site can be said to be untouched
rather than merely believed to be. Worth knowing that the trap is there, because the next
person to edit these files will not be looking for it.

---

### 3 · The numbers you report upward were stale — FIXED

**This is the same fault as the budget one, on two screens the fix did not reach.** I
found it by asking a simple question: if I approve an award, does every screen that
quotes a money figure change?

**What I did:** approved one ₹2,500 award, then looked at each screen that reports money.

| Screen | What it showed | Should have shown |
|---|---|---|
| Budgets | updated correctly | ✅ |
| **Reports → By budget** | **₹5,64,000** | **₹5,66,500** |
| **Closing the month** | **₹8.81L** | **₹8.835L** |

**Why it happens:** the Budgets screen now re-reads the real figures every time you open
it — that was the fix. Reports and Closing the month read the *same* set of figures but
never ask for them to be refreshed. So they are right only if you happened to open the
Budgets screen after the money last moved, and wrong otherwise. Nothing on either screen
tells you which.

**I have to own this one:** the fix I made last round was too narrow. I corrected the
screen that was reported and did not check which other screens read the same figures.
Two do. The fix is the same one line applied in two more places.

**Why it matters more here than on Budgets.** These are the numbers that leave the
building. Closing the month is described in the product's own words as *"somebody asks
for these numbers on the first working day, every month."* If HR reads that figure into
a finance email, the correction is somebody else's problem to unpick.

#### Fixed, 1 September 2026

The refresh is no longer budgets-only. All three screens that quote a money figure now
re-read the real numbers on the way in, and the month-close totals are recomputed from
what was just read rather than left at whatever was true when the tab was opened.

```
pass  G4   An approved award increases spend        ₹5,64,000 -> ₹5,66,500
pass  G5   Reports → By budget follows the money     ₹5,64,000 -> ₹5,66,500
pass  G6   Closing the month follows the money       ₹8.81L -> ₹8.84L
pass  G7   Month close counts the new request too    asked for 318 -> 319
pass  G9   Budgets still agrees with the pot         ₹33,500
pass  G10  Every screen still renders                73/73
```

G7 is the one I would not have thought to check: month close reports *how many awards were
asked for*, not just the money, and that figure was stale in the same way. It moves now too.

---

### 4 · The "By award" report was empty — FIXED

Reports → **By award** showed a table with headings — Award, Kind, Given, Total — and no
rows at all. Not "nothing to show yet", not a zero. Just headings and blank space.

Every award type was being reported as having been given **zero** times, so the table
filtered all four of them out. The awards genuinely existed and had genuinely been given —
the other tabs proved it, and the Budgets screen showed ₹8.8L of spend against them.

**What HR would have thought:** that the report was broken, or that nobody had recognised
anyone all quarter. Neither was true. An empty table with no explanation is worse than an
error message, because there is nothing to act on and nothing to report.

The screen's own heading says *"Two of these come from live data"* — so it knows some tabs
are real and some are not. This one looked real and was empty.

#### Fixed, 1 September 2026

The count of how many times each award has been given was being set to zero at start-up
and never filled in. It is now counted from the actual awards, and recounted whenever the
screen is opened.

```
pass  G1  The "By award" report is not empty        SPOT=6 KUDOS=1 STAR=0 EOM=1
pass  G2  Its counts match the actual awards given  8 grants in total
pass  G3  The report puts those counts on screen    Spot award · Cash award · 6 · ₹15,000.00
pass  G8  The count goes up when a new award lands  SPOT 6 -> 7
```

Star points shows zero because none have been given — that is a true zero, and the row is
hidden the same way it always was. Worth knowing rather than assuming the fix missed it.

---

### 5 · A refusal showed the money 100 times too small — FIXED

**Not reachable today. Will be the day awards are wired to the real backend.** I am
reporting it now because it is the kind of thing that ships.

**What I did:** kept giving awards until the budget genuinely ran out, then looked at the
refusal HR would be shown.

**What the screen says:**

> Budget exhausted
> **Short by ₹15.00** — ₹10.00 left, ₹25.00 needed.

**What was actually true:** short by **₹1,500** — ₹1,000 left, ₹2,500 needed.

Every figure is a hundredth of the real one.

**Why.** The backend counts in rupees. The screen's money formatter expects paise, and
divides by 100. Between them sits a translator that converts one to the other — and it
runs on data *read* from the backend, but not on refusals coming *back* from it. So a
refusal's money goes to the screen untranslated and gets divided anyway.

**Why it cannot bite today.** Giving an award never actually reaches the backend in this
build — that path still runs on the demo data, whose figures are already in the units the
screen wants. So the number on screen is right today, by luck rather than design. The
moment awards are wired through for real, this refusal starts lying.

**Why it matters.** ₹15.00 does not look broken. It looks like a small budget. An HR admin
would read "short by ₹15" and think they were nearly there — and a manager told their
₹2,500 award needs "₹25.00" has no reason to query it. A wrong number that looks wrong
gets reported; this one does not.

**Fix:** put the refusal's money through the same conversion the read path already uses.
The list of money fields already names `remaining` and `required` — it is simply not
applied to refusals.

#### Fixed, 1 September 2026

Done exactly that. Refusals now cross the same boundary everything else does, so the
figures arrive in the units the screen expects.

**What HR now reads:**

> Budget exhausted
> **Short by ₹1,500.00** — ₹1,000.00 left, ₹2,500.00 needed.

```
pass  M1  The budget refuses once it is committed    606 accepted, then budget_exhausted
pass  M2  The refusal arrives in the page's units    ₹1,000 pot -> 100000 paise
pass  M3  "left" is the money actually left          ₹1,000.00
pass  M4  "needed" is what the award actually costs  ₹2,500.00
pass  M5  "short by" is the real shortfall           ₹1,500.00
pass  M7  A refusal with no money still works        cannot_self_award
pass  M8  A symbolic award is unaffected             issued
pass  M9  Every screen still renders                 73/73
```

M7 and M8 are there because a money conversion applied too broadly is its own bug: a
refusal that carries no money, and an award that costs nothing, both have to come through
untouched. They do.

---

## What each round covered

### An HR admin's first week — the screens nobody had opened

Earlier testing covered giving awards. It never opened the screens HR spends most of its
time on. So I walked a realistic first week. **14 of 15 fine** once the joiner bug was fixed.

| | What I looked at | Result |
|---|---|---|
| W1 | Bulk upload of a people list exists | fine |
| W2 | Does it tell me what my file should contain? | **see below** |
| W3 | Does it say what happens to rows it cannot read? | fine |
| W4 | Who can do what | fine |
| W5 | Looking up who is allowed to give which award | fine |
| W6 | Handing over while somebody is on leave | fine |
| W7 | The budget on screen matches the actual pot | fine — both ₹36,000 |
| W8 | Closing the month | fine |
| W9 | The monthly file for payroll | fine |
| W10 | Writing off an award nobody claimed | fine |
| W11 | Reversing an award given by mistake | fine |
| W12 | A record of every change, with what it was before | fine |
| W13 | Certificates | fine |
| W14 | Every award records who gave it | fine — 4 of 4 |
| W15 | Add a person, then recognise them | **failed — the bug above** |

**The upload screen (W2) — an observation, not a defect.** Before I start an upload,
nothing tells me what columns my file needs. I found out only from the error list after
rows failed. The screen is otherwise genuinely good: it says plainly that uploading
"adds and updates, it never removes anyone", and that a truncated export cannot empty
the company — which is exactly the fear an HR person has. It just needs to say what
the file should look like *before* I upload it, not after.

**Worth saying: the quarter-end screens are better than I expected.** Month close,
payroll cut-off, write-offs and reversals all exist and are written in language that
matches how HR actually thinks about them — "Miss the cut-off and taxable value lands
in the wrong month" is a real HR problem stated in real HR words. Somebody who has
done this job wrote these.

---

### The messy middle — does it tell the truth?

The first pass checked whether screens loaded. This one pushed on whether they tell the
truth and whether I could actually act on them. **19 of 20 fine**, one observation, and the two
checks that were failing here were the budget problem above — both pass now.

**The approval screen is genuinely good.** Opening a single request to decide on it, I
could see: who it is for, who it is from, how long it has been waiting, the amount, and
the reason in the giver's own words — *"Cut failed payment transactions by half in one
quarter."* It also shows what the budget will be **after** I approve (₹33,500), and says
plainly what happens if the budget empties while the request waits. That is everything I
need to decide, on one screen. Turning a request down asks for a reason, so the manager
is not left guessing.

**The portal warns you about things before they bite:**

- It flags that the **Sales budget is looked after by someone who has left** — and spells
  out the consequence: "Nobody is getting the email when it runs low." That is a real
  problem most systems would hide.
- It warns about money about to lapse: **"₹1.86L will lapse on 30 September, held by 2
  managers who have barely used it, 40 days left"** — with a button to chase them.
- It flags **2 people who have no level set**, and says why it matters: awards with a
  level limit skip them entirely.

There are also screens for chasing a quiet manager, for requests nobody can sign
("this is how a queue silently stops"), and for automatic sends like anniversaries.
Somebody has thought properly about how this fails in real life.

**Giving somebody HR powers is owner-only**, and the screen says so out loud: "handing
out the ability to move money is never self-serve. There is no request path either."
That is the right call.

**One small observation:** the People screen never shows a total headcount. It lists
everybody and warns about the two without a level, but if I wanted to tell someone how
many people are in the system, I would have to count them myself.

---

### The numbers that leave the building

Month close, the payroll file and Reports are the figures that go to a finance partner, a
leadership deck, or payroll. **10 of 13 fine** once the two defects above were
fixed, with three observations. What passed is worth knowing:

- **Month close and Budgets agree** on what has been spent — ₹8.81L on both.
- **"Rolling over" matches the real queue.** Month close says 5 requests carry into next
  month; the queue has 5. It also puts it well: they "carry into next month named rather
  than silently".
- **Reports → By budget adds up correctly** — it matched the actual pot exactly. It was
  only the refresh that was missing, never the sum.
- **Coverage is quoted honestly.** It shows 58% *and* the numbers underneath it (2,424 of
  4,180) rather than a bare percentage, and it warns that the figure needs a monthly
  snapshot "so the figure you show leadership doesn't move afterwards". That is the right
  instinct.

#### The demo numbers, and why HR should not quote them

**The payroll screen is a mock-up, and says so:** *"Nothing tax related exists in the
backend. No counter on a person, no taxable flag on an award, no payroll export kind.
This screen is the specification."* That is the honest way to ship an unfinished screen,
and I am not marking it as a defect. But it does mean every number on it is invented —
274 people on the file, ₹8,81,000 taxable, three people over the limit. It has three
named people on it who are not the people the numbers describe.

More generally, **the reported figures are padded to look like a real company.** The
system holds 14 people. The payroll file claims 274. Coverage claims 4,180 eligible.
Month close counts are inflated by fixed amounts added on top of the real ones — which
sits oddly under a comment in the code that says *"every number derived from state, never
hardcoded."*

That is fine for a demo and it makes the screens look like the real thing. It is worth
writing down anyway, because **an HR tester cannot tell which numbers are real by looking
at them.** The Budgets screen is real. The payroll file is not. Both look equally solid.

---

### When things go wrong

Every round before this walked happy paths. This one broke things deliberately: drained a
budget dry, killed the server mid-session, and read every refusal the system can produce.
**16 of 17 fine** once the money bug above was fixed, plus one observation.

**The budget genuinely cannot be overspent.** I gave 606 awards before it stopped —
₹15,19,000 across four pots — and then it refused cleanly, named the pot that ran out, and
said how much was left and how much was needed. The limit holds.

**Awards fall through to the next pot.** When Engineering ran dry, awards started coming
out of the Sales pot, then Operations, then company-wide. That is deliberate — manager,
then department, then company — but **the giver is never told which pot paid.** A
successful award returns no budget at all. Only the refusal names one. Worth deciding
whether that is intended, because a department head reviewing their spend cannot tell from
the portal which awards came out of their budget and which came out of the company's.

**Killing the server does not break the portal.** I cut the connection mid-session: the
screen stayed up, kept showing what it had, and recovered when the connection came back.
Nothing crashed, no blank page. All 73 screens still rendered afterwards.

**The refusals are mostly well written.** All 25 have a title and a message. Seven tell
HR what to do next — refresh, wait, sign in, contact your HR admin, move the people out
first. The approval screen states its own failure mode in advance: *"If the budget empties
while it waits — the approval is refused and it stays in the queue. Nothing is half done."*

**One observation: a permission refusal never says who to ask.** Seven codes tell you that
you are not allowed to do something — *"You do not have permission to give this award"*,
*"This award can only be given to your direct reports"* — and none of them names anybody
who could. HR's next move is to go and find out who. Not a defect; a dead end.

---

## What works, and I would trust

- **The money is right.** ₹2,500 shows as ₹2,500. An unlimited budget shows a dash, not
  ₹0, so nobody panics. The budget on screen matches the pot it comes out of.
- **You cannot award yourself.** Refused.
- **You cannot give money to somebody who has left.** Money and points both refused;
  a plain thank-you on a last day is still allowed. This was decided and fixed this
  month, and it still holds.
- **Money is set aside the moment somebody asks for it**, not when it is approved. This
  matters: it means an approver cannot open a queue of requests that all looked
  affordable and find halfway down that the money has gone. Ten checks, all passing.
- **Two approvers cannot both decide the same request.** The second one is told, not
  silently overruled.
- **Somebody without permission cannot approve.** Refused, and it says which permission
  is missing.
- **The nightly sync behaves.** Re-running it does not create duplicate people. A leaver
  is marked as left, not deleted, so their history survives. A broken export cannot
  empty the company.
- **Every screen loads.** All 73, nothing broken.
- **The badge at the top says where the data came from.** It says plainly that this is a
  bundled snapshot and not live. I could tell at a glance what I was looking at. Most
  demo systems do not do this and it is genuinely worth keeping.

Proven in the later rounds, once the fixes were in:

- **Add a joiner, then recognise them.** The portal's primary journey, working end to end.
- **Every screen that quotes money now moves when the money moves** — Budgets, Reports and
  Closing the month, all reading one set of figures.
- **A budget cannot be overspent.** 606 awards before it stopped, then a clean refusal
  naming the pot, what was left and what was needed — in the right currency.
- **Killing the server mid-session does not break the portal.** It keeps what it has and
  recovers when the connection returns.
- **Clicking Give twice does not award twice.** The second click returns the first award.

---

## Small things

**Home greets the wrong person.** The top bar says I am Rahul Menon. Home says "Good
afternoon, Anita". Cosmetic, but it is the first thing on the first screen, and it makes
you wonder what else on the page is left-over sample text.

**There is no sign-in.** The portal opens already logged in as an HR owner. Real HR
expects to log in, and expects to know how a session ends. There is a sign-in screen in
the build, but no actual accounts exist behind it yet, so there was nothing to test.

**"Give recognition" says managers do this in their own app.** So this screen is HR
giving an award on a manager's behalf. That needs confirming, because it changes whose
name should appear in the record.

**A person you add only exists in your own browser tab.** Still true after the fix — the
joiner is written to the demo data this tab holds, not to any real system. The screen says
so. But if HR were halfway through adding twelve people, it would be worth being louder
about it: closing the tab loses them.

---

## What I could not test

- **Logging in and out** — no accounts exist yet
- **A real HR system sync** — no live integration to point at
- **The actual certificate file** — the design shows, the PDF does not exist
- **Exports** — the job gets created, no file comes out
- **Every money award needs approval today**, so there is no way to test an award that
  spends money immediately. That path is untested because it cannot be reached.
- **Accessibility and phones** — not looked at
- **The deployed site** — deliberately left alone

---

## One thing outside the portal

The read-only check at the end flagged that the live database now has 27 error messages
where our copy has 25. **Nothing we did caused this** — the backend team added two, both
about the online store rather than HR. Neither can come up in an HR journey, so nothing
is broken today. But our copy is now slightly out of date and should be refreshed before
the next round.

---

## What I would fix, in order

Nothing on this list is a defect any more. What is left is judgement and polish:

1. **Tell people what their upload file should contain**, before they upload it. The only
   check still failing.
2. **Decide whether a giver should be told which budget paid.** Today they are not — a
   department head cannot tell which awards came out of their pot.
3. **Make the replay answer the same shape as the first answer** (`grant_id` vs `id`).
4. **Fix the greeting on Home.**
5. **Refresh the bundled error copy** — the database has 27 codes, the portal ships 25.

Done and verified, local build only:

- ~~**A person you added could not be recognised.**~~ *(the blocker)*
- ~~**The Budgets screen counting money that is already promised.**~~
- ~~**Reports and Closing the month showing stale figures.**~~
- ~~**The empty "By award" report.**~~
- ~~**Money in refusals showing a hundredth of the real amount.**~~

---

## Where I got it wrong

A test report is only worth what its failures are worth, so here is every result I got
wrong before it reached this document. All of these were caught and corrected; none of the
findings above rests on one of them.

**Checks that failed for my reasons, not the product's.** Nine in total. I looked up a
column by the wrong name and reported that awards did not record who gave them — they do,
4 of 4. I tried to award somebody to themselves and read the refusal as a defect. I judged
the upload screen off truncated text before reading it. I called an approval with the wrong
parameter names. I wrote a screen sweep that reported "0 of 0" and looked like a pass. And
I wrote three checks that were hunting for the wrong words — one of them for curly quotes,
which the screen was using correctly all along.

**The one worth dwelling on.** I tried to drain a budget with 400 awards, got no refusal,
and had a defect written up before I checked. The budget is fine: it takes 606 awards
because the money spans four pots and awards fall through from one to the next. I caught it
by looking at the pots before believing the result — and it is exactly the mistake the old
S2-9 check had been making for three rounds, which is how I finally understood that one.

**S2-9 is now fixed**, having been flagged as "a bad test" twice without being repaired. It
tried to drain a budget with 60 awards worth ₹6,00,000 against ₹15,00,000 of headroom, so
the refusal it waited for could never fire. It now works out the real headroom first. It
passes, and it brought a second check (S2-10) back with it — that suite is 11 of 11.

**Corrections to earlier versions of this report:**

- I said the first-week round was 14 of 15 when it was 13 of 15 — I had counted an
  observation as a pass. The tables here are now generated by counting actual runs rather
  than by hand. *(It is 14 of 15 today, but only because the joiner fix landed.)*
- I marked the payroll screen's taxable total as a failure. That was unfair: the screen
  states plainly that nothing tax-related is built yet, so a placeholder figure is a
  declared gap, not a defect. It is recorded as an observation.
- **The budget fix I made was too narrow.** I fixed the screen that was reported without
  checking which others read the same figures. Two did, and stayed stale for a round. That
  is written up as defect 3 above, with its own fix, rather than quietly folded into the
  first one.

**One stale check left, not worth fixing.** S1-8 prints "decide if that is intended" about
awarding somebody who has left. That was decided and implemented — no money or points to
leavers, thank-yous still allowed. The check passes; only its message is out of date.

---

## Where this leaves things

The portal does the job it claims to. The journey HR actually cares about — get somebody
into the system, recognise them, get it approved, see the money move, report it upward —
works end to end, and the numbers agree with each other wherever I could check them.

Two things are worth saying plainly about the state of it.

**The fixes are now deployed.** All five went to production on 1 September 2026. The
deployed files were pulled back down afterwards, compared byte for byte against the local
ones, and the test suite was re-run against those downloaded bytes rather than against the
local build — so what passed is what is actually being served, not a copy of it.

The site sits behind Vercel Deployment Protection, so it is reachable by the team and not
by the public. Two files that had no business being uploaded — the passphrase gating the
database route, and the script that prints it — are now excluded and return "not found" on
the live site.

**The parts that could not be tested are the parts that do not exist yet** — sign-in,
a real HR system feed, certificate files, exports. That is not the same as "the rest is
fine": it means the next round of testing has to happen after those are built, and none
of what is written here covers them.

The one thing I would not want lost: **this portal is unusually honest about what it is.**
It says which data is live and which is a snapshot, it labels the payroll screen as a
specification rather than a working feature, and it has a whole screen listing what is not
built. That made it far easier to test, and far harder to be misled by. It is worth
protecting when the unfinished parts get finished.
