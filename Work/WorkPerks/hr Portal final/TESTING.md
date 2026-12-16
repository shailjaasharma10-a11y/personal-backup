# Recognition portal — HR test report

**Tester's role:** HR admin, first sustained session with the portal
**Build:** local static build (`deploy/public`), served at `localhost:5180`
**Date:** 31 August 2026
**Hosted deployment:** **not touched.** No requests, no deploys, no environment changes.
**Database:** not written to. Every check below runs against the local build.

---

## 1. What was tested, and how

The portal was driven in a real DOM — the actual page, actual scripts, actual click handlers
— rather than by reading code. Each step records what happened, not what should have.

| Area | Cases | Passed | Failed |
|---|---|---|---|
| Arrival and orientation | 2 | 2 | 0 |
| Provenance ("is this real?") | 1 | 1 | 0 |
| Adding a joiner | 5 | 5 | 0 |
| Giving recognition | 7 | 3 | **4** |
| Money on screen | 2 | 2 | 0 |
| Approvals | 2 | 2 | 0 |
| Reports | 1 | 1 | 0 |
| Whole-app render sweep | 1 | 1 | 0 |
| **Total (first pass)** | **21** | **17** | **4** |
| Scenario 1 — HRMS sync | 8 | 8 | 0 |
| Scenario 2 — approvals and budgets | 9 | 8 | 1 |
| D-6 leaver rule | 4 | 4 | 0 |
| D-7 reservation | 10 | 10 | 0 |
| **Total** | **52** | **47** | **5** |

All four failures share **one root cause**. See D-1.

---

## 2. Defects

### D-1 · A person you add cannot be recognised — **blocker**

**What HR does:** adds a joiner under *Your programme → Add a person*, sees them appear in
the People list, then tries to recognise them.

**What happens:** every award to that person is refused with `recipient_not_found`.

**Why:** there are two stores, and the screen writes to the wrong one.

```
Add a person   ──▶  the page's own DB.employees array   (what the People list reads)
give_reward    ──▶  the data layer's hrms.employee      (what awards read)
```

Proven directly:

```
the screen created:            Root Cause (EMP-S901)
rows in the page's store:      14
rows in the data layer:        14        ← unchanged by the creation
data layer knows that person:  NO
```

**Why it matters more than it looks.** The failure is silent and misleading: the person is
visibly there in two screens, so the natural reading of `recipient_not_found` is "I picked the
wrong person" or "the system is broken", not "these screens disagree". HR would retype the
name, try a different award, and eventually stop trusting the list.

**It also invalidated three further tests** (D-3, D-4, D-5 below) which were awarding to that
person. Those behaviours are probably fine and are **untested**, not passing.

**Fix:** the Add-a-person screen should write through the data layer
(`POST /db/rest/v1/employee`) rather than pushing onto the in-page array — the same path the
duplicate-key and unique-`hrms_employee_id` constraints already sit behind.

**Severity: blocker.** Onboard-then-recognise is the portal's primary journey.

### D-2 · Home greets the wrong person — **minor**

The nav and session both say **Rahul Menon**; Home says *"Good afternoon, Anita"*. Anita is
seeded copy in the page's own context, not the signed-in user. Cosmetic, but it undermines
confidence in everything else on the screen.

### D-3, D-4, D-5 · Untested, not passing

Blocked by D-1 and to be re-run once it is fixed:

- **D-3** award with no reason is refused (`validation_failed` with `missing: ['citation']`)
- **D-4** a thank-you moves no budget
- **D-5** clicking Give twice does not award twice (idempotency replay)

These pass when exercised against a person who exists in the data layer — they were verified
earlier in the build. They are listed here because *this session did not confirm them*, and a
test report that quietly reuses yesterday's result is not a test report.

---

## 3. What passed, and is worth keeping

| ID | Behaviour | Evidence |
|---|---|---|
| A2 | Home renders | full screen, no error |
| B1 | The badge states where data comes from | "Data source: bundled snapshot · error_catalogue 25 · me_context 7 · my_grantable 4" |
| C2 | Empty joiner form is refused, naming the missing fields | "Fill these in before adding them." |
| C3/C4 | Internal id and HR system id stay separate | `EMP-S901` / `ACME-51122` |
| C5 | The joiner appears in the People list | |
| D2 | Awards offered come from the server, not the browser | `SPOT(money) KUDOS(symbolic) STAR(points) EOM(money)` |
| D4 | Awarding yourself is refused | `cannot_self_award` |
| E1 | ₹2,500 shows as ₹2,500 | not ₹25.00 — the 100× error is not present |
| E2 | An uncapped budget reads "—", never "₹0" | |
| F1/F2 | Approvals queue renders and holds items | 5 requests, oldest first |
| H1 | Every screen renders | **73/73**, none broken |

**The badge is the most valuable thing here.** It states plainly that the data is a bundled
snapshot rather than live. An HR tester can tell at a glance what they are looking at, which
is unusual and worth protecting.

---

## 4. Observations an HR user would make

**There is no sign-in.** The portal opens already signed in as an HR owner. Real HR would
expect to authenticate, and would want to know how a session ends. Untestable today —
`auth.users` is empty in the backend.

**"Give recognition" says managers do this in their own app.** So the screen is HR acting on
a manager's behalf. Worth confirming that is intended, because it changes who the audit trail
should name.

**Nothing tells you what happens to a person you add.** They exist for this browser tab only.
The screen says so, which is good, but an HR admin part-way through onboarding twelve people
would benefit from knowing that closing the tab loses them.

---

## 5. Not covered

- **Sign-in, sign-out, session expiry** — no auth exists to exercise
- **Real HRMS sync** — no integration to test against
- **Certificate PDF generation** — the template renders; the file does not exist
- **Exports** — a job is created; nothing produces a file
- **Concurrency** — two approvers deciding the same request at once
- **Accessibility and mobile** — not assessed in this pass
- **The hosted deployment** — deliberately untouched

---

## 7. Scenario testing

Two scenarios were chosen and run. Auth and notifications were considered and **rejected**:
neither exists yet, so testing them would mean testing a mock of my own making.

### Scenario 1 — the nightly HRMS sync · 8/8 passed

Where the people list actually comes from. Driven through the backend, as a real integration
would be, which also steps around D-1 rather than pretending it is absent.

| ID | Case | Result |
|---|---|---|
| S1-1 | A new joiner is created | pass |
| S1-2 | Re-syncing the same HR id does not duplicate them | pass — `23505` on `hrms_employee_id` |
| S1-3 | A sync can update an existing person | pass — grade M2 → M3 |
| S1-4 | HRMS wins over a local edit | pass — `"Meena P. (HR edit)"` → `"Meena Pillai"` |
| S1-5 | A leaver is marked exited, not deleted | pass — row kept, history survives |
| S1-6 | A sync with no filter cannot mark everybody a leaver | pass — `PGRST103` |
| S1-7 | A sync cannot empty the people table | pass — `PGRST103` |
| S1-8 | Awarding a leaver | **see D-6** |

### Scenario 2 — approvals, budgets, two people at once · 8/9

| ID | Case | Result |
|---|---|---|
| S2-1 | A money award routes to approval, not straight to issued | pass |
| S2-2 | The budget is not debited while it waits | pass — money moves on approval |
| S2-3 | A symbolic award issues immediately, no signature | pass |
| S2-4 | The request reaches an approver queue | pass |
| S2-5 | The first decision wins | pass |
| S2-6 | The second approver is told, not silently overruled | pass — `stage_conflict`, `current_stage=allowed` |
| S2-7 | Somebody without the permission cannot decide | pass — `permission_denied`, `permission=access.grant` |
| S2-9 | A budget cannot be overspent | **test was wrong — see below, and D-7** |
| S2-11 | Spend never exceeds the budget | pass |

**S2-9 was a bad test, and I am recording that rather than quietly rewriting it.** It tried to
drain the budget with `EOM`, which requires approval — so nothing was ever debited and the
refusal it expected could not fire. 60 awards were accepted and `spent` never moved.

Worth stating plainly: **every money award in this configuration requires approval**
(`SPOT` ₹2,500 and `EOM` ₹10,000 both `requires_approval=true`). So the
issue-and-debit path cannot be exercised at all through the UI as configured. That is a
coverage gap in its own right.

Chasing the bad test surfaced a real defect — D-7.

---

## 8. Further defects

### D-6 · An award can be given to somebody who has left — **RESOLVED 31 Aug 2026**

**Decision: no money for anyone who leaves.** Implemented in the local build and verified.

| Award | To a leaver | Why |
|---|---|---|
| Money (`SPOT`, `EOM`) | **refused** | budget would be committed to someone off payroll |
| Points (`STAR`) | **refused** | a spendable balance is value, not sentiment |
| Symbolic (`KUDOS`) | **allowed** | a thank-you on a last day costs nothing and funds nothing |

```
pass  L1  A money award to a leaver is refused    recipient_has_left
pass  L2  A points award to a leaver is refused   points count as value
pass  L3  A thank-you on their last day works     costs nothing, funds nothing
pass  L4  Somebody still employed is unaffected   status=pending_approval
```

**One judgement I made and you should overrule if you disagree:** you said *money*, and I
extended it to **points** as well, because points are a spendable balance — economically the
same problem. Symbolic awards I left allowed, since refusing a farewell thank-you seemed the
wrong reading of the instruction. Both are one-line changes.

**Outstanding:** `recipient_has_left` is **client-origin** — `public.error_catalogue` has no
code for it, so the copy currently lives in the frontend. It should move into the catalogue
so error copy stays in one place. Same situation as `compliance_open`.

**Note:** this is in the **local build only.** The hosted deployment was not touched.

<details>
<summary>Original finding</summary>

#### D-6 · An award can be given to somebody who has left — **major**
</details>

`status: 'exited'` is not checked when granting. A leaver can be recognised, and if the award
carries money, budget is committed to somebody no longer employed.

```
S1-8  Awarding a leaver — ALLOWED (status not checked)
```

The catalogue has no code for this, so the decision is a product one: refuse it, or allow it
deliberately (there are real cases — a farewell award, or recognising work done before they
left). Right now it is neither; it is simply unchecked.

### D-7 · Pending approvals do not reserve budget — **FIXED 31 Aug 2026**

**Fixed by reserving on request.** A budget now tracks two figures:

| | |
|---|---|
| `spent` | approved and gone |
| `reserved` | promised to requests still awaiting a signature |

Availability is `amount − spent − reserved`. A request that cannot be honoured is refused
**at the moment it is raised**, not accepted and bounced later in front of an approver.

The reservation is settled when the request is decided — a new `decide_reward` RPC:
approving turns it into spend, rejecting releases it. Without that half, a rejected request
would hold budget forever, which would be worse than the original defect.

```
pass  R1   A request reserves its money                     reserved 0 -> 10,000
pass  R2   It is not counted as spent yet
pass  R3   Remaining budget excludes reserved money         shows 26,000 (reserved 10,000)
pass  R4   Requests refused once the budget is committed    accepted 149, then budget_exhausted
pass  R5   The refusal tells you what is committed          remaining/reserved/required
pass  R6   Promised money never exceeds the budget          564,000 + 30,000 = 594,000 of 600,000
pass  R7   Approval moves reserved -> spent
pass  R8   Rejection releases, does not spend
pass  R9   Released money can be promised again
pass  R10  A settled approval cannot be settled twice       stage_conflict
```

**Note:** local build only. The hosted deployment was not touched.

### D-8 · The screen and the grant disagreed about which budget pays — **FIXED, found while fixing D-7**

Chasing R3 surfaced a separate defect. `my_grantable()` took the **first** matching budget,
while `give_reward()` sorted **manager → department → client**. So the balance shown to the
giver could belong to a different pot than the one actually charged — the screen said
₹10,20,000 while the pot that would pay had ₹26,000.

Two implementations of one rule, which is how they drift. There is now a single
`resolveBudget()` used by both, so the figure on screen and the money taken always come from
the same decision.

<details>
<summary>Original finding</summary>

#### D-7 · Pending approvals do not reserve budget — **major**
</details>

The budget check compares the award against `spent`. `spent` only rises when an award is
**approved**. So a request awaiting approval commits nothing, and any number of requests can
be accepted against the same money.

Measured:

```
budget                            1,200,000  (180,000 spent, 1,020,000 available)
after 150 further requests, all accepted:
  committed in pending approvals  1,520,000
  budget available                1,020,000
  >>> over-committed by             500,000
```

**What HR would experience:** an approver opens a queue of requests that all looked
affordable when raised, approves them in order, and partway down they start failing. The
managers who raised them were told nothing was wrong. There is no way to see, from the queue,
which requests the budget can still cover.

The prototype's own copy anticipates this — *"The budget ran out while this was waiting, so it
stays in the queue"* — so the case was understood; the check is just at the wrong moment.

**Fix:** reserve against the budget when a request is raised and release on rejection, or show
committed-but-unapproved money alongside remaining balance so the queue tells the truth.

---

## 9. An upstream change, found by the check that watches for one

Running the read-only verification at the end of the session flagged a difference:

```
CHANGED  error_catalogue   25 -> 27
```

**Not written by this session.** Two codes were **added** by the backend team and none
removed — `out_of_stock` and `vendor_unavailable`, both storefront concerns rather than HR
ones. Every other relation is unchanged, and nothing here writes to that database.

Two things follow:

- **The bundled snapshot is now stale by two codes.** The portal ships 25; the database has
  27. Neither new code can arise in an HR journey today, so nothing is broken — but the
  snapshot should be refreshed before the next round of testing.
- **The same staleness applies to `hr-console`'s generated `error-copy.ts`**, which was
  generated from the 25-code catalogue at build time. Its contract gate will pick this up on
  the next build, which is what it is for.

Worth saying plainly: this is the verification script earning its place. Without it, the
snapshot would have drifted from the database silently.

---

## 6. Recommendation

In order:

1. **D-1** (blocker) — every subsequent tester hits it within five minutes, and it makes the
   portal look broken in a way it mostly is not. Left unfixed this session by your decision.
2. ~~**D-7**~~ — **fixed**: money is reserved on request and settled on decision.
   ~~**D-8**~~ — **fixed**: one budget resolver, shared by the screen and the grant.
3. ~~**D-6**~~ — **decided and implemented**: no money or points to leavers, thank-yous still
   allowed. Needs `recipient_has_left` adding to `public.error_catalogue`.
4. **D-2** (minor) — Home greets the wrong person.

Then re-run D-3 to D-5, which this session could not reach, and add coverage for the
issue-and-debit path once an award exists that does not require approval.
