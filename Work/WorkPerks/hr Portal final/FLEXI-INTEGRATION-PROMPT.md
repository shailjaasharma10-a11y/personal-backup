# Flexi Pay — integration prompt

Paste everything below the line into a fresh AI session on the target
codebase. It assumes no prior context.

Scope: the dashboard band and the separate Flexi section. Nothing else.

Companion file: `flexi-dashboard-band.html` — a working, standalone
version of the band described in Part 1. Hand it over alongside this.

---

# Add Flexi Pay to this HR product

Two deliverables: a band on the existing dashboard, and a separate Flexi
section in the navigation. Read the codebase first and match its routing,
state and styling. Do not introduce a framework or design system it
doesn't already use.

## What Flexi Pay is

An employee's CTC includes an allowance they split across benefit "heads"
(gym, telecom, books, fuel, meals, learning). Money placed on a head is
tax-exempt against proof. Money left unplaced is taxable as salary at year
end. HR sets amounts per grade; the employee chooses the split.

## The idea the whole build rests on

ALLOCATED and SPENT are different failures, and the product must show both.
Someone can allocate their full allowance and spend none of it, or spend
everything on one head and leave the rest unallocated. Collapse them into
one "utilisation" number and the product can no longer answer "what's at
risk" — which is the only question HR actually has.

UNALLOCATED is the figure that matters, because it's the only one with a
deadline: it becomes taxable in March.

## Part 1 — the dashboard band

PLACEMENT: directly below the top row of stat cards, above the main
content grid. Not at the foot of the page. Allowances sit beside
recognition, not underneath it. Insert before the grid's anchor element
and fall back to appending if that anchor is missing — a band in the
wrong place beats no band.

SHAPE: one tinted frame, header plus two equal panes.

  Header    "Flexi Pay" · client · plan name · buttons to Allocations
            and Claims (Claims carries a count badge when non-zero)

  Left pane  ALLOCATED TO HEADS
             big: % allocated, sub: "of ₹3.55L"
             bar: allocated | unallocated
             strip: "₹64,500 is taxable in March unless they allocate it"
                    or "Everyone has placed their whole allowance"

  Right pane USED THIS YEAR
             big: amount spent, sub: "39% through the year"
             bar: in the app | on a card | claimed  (the 3 routes)
             strip: "3 claims are waiting on you"
                    or "Everything used so far settled itself"

RULES
- Every strip has BOTH states. A strip that vanishes when things are fine
  makes the good state look like the not-yet-loaded state.
- Pin strips to the bottom of each pane (margin-top:auto) so panes end
  level regardless of legend length.
- Empty state is "—" plus "no amounts set" / "nothing to spend yet",
  never "0%".
- Money as ₹ with lakh grouping (₹3.55L, ₹64,500). Store integer paise,
  format only at the UI edge.
- Panes stack to one column below ~860px.

## Part 2 — the Flexi section

A separate nav group, "Flexi", holding five items:

  The plan      two sub-tabs: Amounts (grade × head grid) and Heads.
                Publish is ONE irreversible button with a preflight that
                refuses and says why. Do not build a settings sprawl.
  Allocations   who has chosen and who hasn't, filterable by state
  Usage         spend broken down by the three settlement routes
  Claims        the approval queue, with a waiting count on the nav item
  Balances      per person: credited, spent, remaining

FOUR ALLOCATION STATES, and the copy for each:
  new     "Not chosen yet"      partial  "Partly selected"
  opted   "All selected"        skipped  "Not opted in"
No enrolment record = the default split, fully allocated.
Opted out = zero allocated, all taxable. These are NOT the same state.

THREE SETTLEMENT ROUTES — they behave differently:
  purchase   wallet checkout    settles instantly   needs a merchant nearby
  voucher    card/marketplace   settles instantly   needs a merchant nearby
  reimburse  employee pays      settles via PAYROLL works anywhere

COVERAGE: a benefit funded where nobody can spend it is money stranded.
Bind coverage ONLY to purchase and voucher — never to reimbursement, or
you will show false alarms.

TAX REGIME gates visibility. Under India's new regime most exemptions do
not apply, so two people on the same grade see different heads and get
different allowances. Regime is per-person, not per-company.

VISUAL SEPARATION: give the Flexi section its own accent hue and apply it
by toggling a class on <body> when the route is a Flexi route. One
variable override, not a second stylesheet. Recognition keeps the
product's primary. This is what stops an HR user losing track of which
kind of money they're looking at.

MODULE GATE: entitlement is ABSENT, not disabled. A client without Flexi
gets no nav group, no routes and no dashboard band — never greyed-out
items. Check before anything else is defined.

## Data model

plan        { id, client_id, fy, status: draft|published }
head        { id, plan_id, benefit_id, label, mechanism, regimes }
            mechanism ∈ purchase | voucher | reimburse
allocation  { plan_id, band_id, head_id, amount }   -- the grade × head grid
enrolment   { plan_id, employee_id, opted_out, elections[] }
            election { head_id, elected_amount }
claim       { id, employee_id, head_id, amount, status, proof_url }
ledger      { employee_id, type: credit|debit, amount, ref_type, ts }

- Ledger is APPEND-ONLY. Never update a row. Balance = sum at read time,
  never a cached column. This is what makes the money auditable.
- Money as INTEGER minor units (paise) everywhere above the data layer.
  Floats will lose you rupees.

## Do not

- Sum Flexi money with recognition money. Different ledgers, different tax
  treatment, different approval paths.
- Auto-approve a claim or auto-publish a plan.
- Bind coverage to reimbursement.
- Cache a balance.
- Say "utilisation", "pockets", or "pending". Say "used", "heads",
  "not chosen yet".

## Ask me before you start

1. Do you already have employees, grades and departments?
2. Is there a wallet or payments ledger to extend, or do I build one?
3. One client, or multi-tenant?
4. Where does an employee's city come from? You need it for coverage —
   and it may not exist on your employee record yet.

---

## Note on questions 4 and the tax regime

In the WorkPerks build these two fields had to be invented. The documented
employee record is:

    hrms_employee_id · name · email · band · department_id · status

No `city`, no `tax_regime`. Coverage needs the first; head visibility needs
the second. Expect the target codebase to have the same gap, which is why
the prompt makes the model ask rather than assume.

Three further fields were invented in that build and may bite here too:
`head.mechanism` (the real pocket carries `spend_rule: strict|preferred`,
which is a spend-scope rule, not a settlement route), `head.published`
(publish exists at plan level only), and `allows_election`.
