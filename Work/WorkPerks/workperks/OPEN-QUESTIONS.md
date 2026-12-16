# OPEN-QUESTIONS.md — running log

Everything unresolved that this task surfaces or inherits from the context pack. Updated every phase, grouped later (Phase 8) by who can answer it.

## Inherited from the context pack, relevant to scope

- **Merchant of record** for a Pool 1 purchase invoiced to an employer is unresolved; it determines GST on both legs. Seam 3 is designed so the ledger does not need this answered to function, but the answer will still change behaviour somewhere. (wp-115, wp-140 q5–q6)
- **Tax counsel on Pool 2 architecture** has not come back. Gates go-live wherever it applies. (wp-140 q5)
- **Whether payroll platforms expose flexi declarations via API** is untested (wp-085). Scope contract assumes batch/file as the baseline per constraint 6; this is a design decision made under that gap, not a resolution of it.

## Surfaced by this phase

- None new in Phase 0. The seam boundaries themselves (D0.2–D0.4 in DECISIONS.md) are this task's own structuring, not sourced from the pack — worth flagging for stakeholder confirmation that the ownership split matches how T3/T4/T5/T9 are actually being scoped elsewhere.

### Phase 1

- **R2 (the 17 flexi heads, exact tax rule and limit per head) has not been run.** The domain model fixes the *structure* (BenefitHead per employer, per-head sub-balance, separate tax treatment field) but not one actual head name, cap or tax rule. Every concrete head in later examples will need an ASSUMPTION or PROPOSED label until R2 lands. (wp-010, wp-120 R2)
- **Whether grade band ever gates which Pool 1 heads apply**, not just Pool 2 budgets, is not stated in the pack. The model currently assumes Pool 1 heads are employer-wide (same basket for everyone at that employer) and only Pool 2 varies by grade band. Flagging as an assumption baked into the ER model, not a sourced fact.

### Phase 2

- **Hold TTL by channel has no sourced numbers** (wp-112 names this gap explicitly). D2.6's defaults are a starting point for supplier-ops conversations, not a validated figure.
- **What happens to REFUND_CLEARING when a supplier disputes or refuses the recovery** after a batch has already been paid is not designed here — flagged `REFUND_RECOVERY_PENDING` for ops, but the ops workflow itself is outside this module's scope and undefined anywhere in the pack.
- **Whether a hash chain belongs on the ledger at all** is now an open question for Platform Architecture (T10) rather than a settled no — this document declines it for v1 but the health-data sensitivity noted in wp-115 is a real argument on the other side.
- **The "refund after FY-end sweep" edge case** (named explicitly in the master workflow's Phase 7 list as "the ugly one") is not resolved here. D2.4's split handles refund-before-sweep cleanly; refund-after-sweep, where the employee's wallet account for that head no longer has current-FY balance to credit into, needs its own rule — deferred to Phase 7 by design, not an oversight.

### Phase 3

- **No employer's actual feed cadence is known.** D3.3's 35/65-day thresholds assume monthly payroll; an employer on a different cycle (quarterly declarations, for instance) would need per-employer configurable thresholds, not the hardcoded default used here for illustration.
- **The 30-day leaver grace window (D3.8) is unvalidated** — nothing in the pack addresses what happens to a confirmed booking when the employee who booked it leaves before delivery. Worth a product/ops decision, not just an engineering default.
- **Whether Pool 2 can ever be loaded incrementally** (rather than as a lump sum at cycle start, per D3.9's assumption) isn't addressed in the pack. If an employer wants to fund Pool 2 monthly instead, the policy-change posting mechanics in Phase 3 would need to be revisited.

### Phase 4

- **No cancellation fee schedule exists anywhere in the pack** (contracting hasn't started per wp-141). D4.3's zero-fee default is a real product/commercial decision waiting on actual supplier contracts, not an engineering placeholder to fill in later — flagging so it isn't mistaken for a number we forgot to add.
- **Cancellation window (24hr) and pack validity (90 days) are unvalidated** — same category as the leaver grace window from Phase 3, these need an ops/product decision informed by real supplier terms, not just an internal default.
- **Whether a supplier can ever charge WorkPerks a no-show fee** isn't addressed — HARD CONSTRAINT 5 settles the employee-facing side (never a claim against the employee) but leaves open whether that cost is ever passed to us commercially, which would be a T9/commercial-ops question, not a wallet-ledger one.

### Phase 5

- **Settlement batch cadence and payment terms are entirely undefined here by design** — they belong to T9 and commercial. This document only defines the batch's shape; someone still needs to actually set the cutting cadence and payment terms before this is operable.
- **No tolerance threshold exists for the employer reconciliation report's variance flag** (D5.2) — a finance-policy number, not sourced anywhere and not proposed here since it wasn't asked for.
- **Merchant of record and GST input-credit position remain unresolved** (carried forward from Phase 0/2) — this phase adds the specific list of five behaviours that change once the answer lands, but the answer itself is still gated on tax counsel (wp-140 q5, q6).
- **DPDP retention/consent/deletion policy for consumption records is not designed anywhere in this workflow** — explicitly deferred to Platform Architecture per the master brief's own instruction, so this remains open by design, not by omission.

### Phase 6

- **No reconciliation-tolerance or rate-limit numbers are specified for any endpoint** — standard API concerns (rate limits, pagination on time-series/report endpoints) aren't addressed since nothing in the pack informs realistic values; flagging so this isn't mistaken for a finished production spec.
- **Whether Employer Platform sessions can act on behalf of multiple employers** (a multi-employer HR agency use case) isn't addressed anywhere in the pack — the auth design here assumes one token maps to exactly one employer tenant.

### Phase 7

- **Row 16 (refund after FY-end sweep) is the single biggest unresolved design question in the whole workflow.** D7.3's rule keeps the ledger internally consistent, but whether a prior year's taxable-sweep report should ever be corrected, and who signs off on that, is a payroll/tax/product decision this document explicitly does not make.
- **The simulation scale (D7.5) is arbitrary** — picked to be "large enough," not validated against any real target. If Phase 9 is ever built, this number is worth revisiting against actual CI runtime constraints.
