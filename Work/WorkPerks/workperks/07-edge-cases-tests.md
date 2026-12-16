# 07 — Edge Case Matrix and Test Plan: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 7 approval.

## Edge case matrix

| # | Scenario | Trigger | Expected ledger outcome | Expected surface behaviour | Source / label |
|---|---|---|---|---|---|
| 1 | Mid-year joiner | HRMS `JOINER` event; payroll begins declaring mid-cycle | Pool 1 loads exactly what payroll declares, no independent proration (D3.5). Pool 2 loads pro-rata by months remaining (D3.6) | Wallet appears with the correct proportional balance from day one; no "months I wasn't here" gap shown | wp-080 (Pool 1, sourced logic); D3.6 ASSUMPTION (Pool 2) |
| 2 | Mid-year leaver, active hold | HRMS `LEAVER` event while a Hold is `ACTIVE`, not yet confirmed | Immediate Release, reason `LEAVER_FREEZE` (D3.8) | T4 sees the hold lapse and reacts on its own side; nothing further asked of the former employee | D3.8 ASSUMPTION |
| 3 | Mid-year leaver, confirmed future booking | HRMS `LEAVER` event while a Hold is `CONFIRMED` with a future delivery date | Hold stays open through a 30-day grace window; Capture if delivered within it, force-release if not (D3.8) | Booking proceeds normally if within the window; supplier still gets paid | D3.8 ASSUMPTION |
| 4 | Grade change up, mid-cycle | HRMS `MOVER` event, new grade band maps to a higher Pool 2 budget | Incremental Load-shaped entry for the pro-rated delta, tagged `policy_change` | Balance increases; dashboard shows "updated," not "refunded" | D3.7 ASSUMPTION, D3.9 mechanics |
| 5 | Grade change down, mid-cycle | HRMS `MOVER` event, new grade band maps to a lower Pool 2 budget | Reduction entry capped at current wallet balance; captured value never reversed (D3.9) | Balance reduces only where unspent room exists; nothing already spent is flagged or clawed back | D3.9 PROPOSED, direct from the brief's own rule |
| 6 | Policy change with spend already captured | Employer edits Pool 2 config mid-cycle; employee already captured more than the new budget allows at this point | Reduction entry floors at zero; captures the delta it can, stops there | Employer sees "applied to remaining balance only" annotation; balance never goes negative | Master workflow's explicit Phase 3 rule; D3.9 PROPOSED |
| 7 | Duplicate payroll feed file | Same file (same idempotency keys) dropped twice via SFTP | Every row's idempotency key already matches a processed entry → no-op, no double Load | Reconcile job shows totals match; no visible change anywhere | Phase 2 idempotency design, PROPOSED |
| 8 | Corrected payroll feed file (restated amounts) | A new file (new `file_id`, different idempotency key) restates amounts already loaded under a prior file | Treated as a fresh declaration, not a duplicate — posts a policy-change-shaped delta (capped at balance on the way down), never a raw second Load | Entitlement history shows "restated from FY26-P05 v1 to v2" | PROPOSED — not addressed anywhere in the pack, this document's own resolution |
| 9 | Feed missing an employee who has a balance | A payroll cycle's file simply omits a row for someone with an existing balance | No new Load posts; existing balance and `as_of_date` carry forward unchanged, so freshness degrades naturally over subsequent cycles | Employee still sees their existing balance, unaffected; employer's freshness label eventually reflects the gap; persistent omission raises an ops exception | PROPOSED, extends the Phase 3 freshness model to a trigger not named in the pack |
| 10 | Two bookings racing one balance | Two `POST /v1/wallet/holds` for the same account arrive concurrently, combined amount exceeds available balance | Per-account serialization; first to acquire the lock succeeds, second evaluated against the now-reduced balance | Second request's caller receives `WALLET_INSUFFICIENT_AVAILABLE` | Phase 2 concurrency design, PROPOSED |
| 11 | Hold TTL expiry | An `ACTIVE` hold's `ttl_expires_at` passes with no confirmation | Auto-release job posts Release, reason `TTL_EXPIRED` | Balance available again; T4 notified the hold lapsed | Phase 2 mechanism PROPOSED, TTL values D2.6 ASSUMPTION |
| 12 | Supplier confirms after auto-release | `TTL_EXPIRED` release already posted, then a late confirmation arrives | Cannot capture against a released hold (invariant 5); a new hold must be placed against current available balance | Booking system re-requests a hold; succeeds if balance is still there, otherwise a genuine insufficient-balance failure — never a silent double-book | Named explicitly in the master workflow; resolution here PROPOSED |
| 13 | No-show | T4 posts a `NO_SHOW` event | Release, reason `NO_SHOW` — never a capture | Balance restored, framed the same as any other release, not punitively | HARD CONSTRAINT 5 |
| 14 | Partial delivery (6-session pack, 2 delivered) | Two `DELIVERED` events with `units_delivered=1`; pack later lapses with 4 undelivered | Two partial Captures (1/6 each) already posted; Release for the remaining 4/6 on lapse | Balance reflects exactly 2/6 spent; "pack expired" notice on lapse | D4.4 PROPOSED |
| 15 | Supplier cancel after capture | A `DELIVERED`+captured booking is retroactively reported as not having happened | Refund posted (Phase 2); second leg depends on whether the settlement batch is still open (D2.4) | Balance restored with a notice; no cost to the employee | Extends D2.4 to this specific trigger, PROPOSED |
| 16 | Refund after FY-end sweep ("the ugly one") | A captured booking needs a refund after the Pool 1 sweep already posted for that head, and the swept amount was already reported to payroll as taxable | **Proposed rule, genuinely unresolved by the pack:** the refund posts into the *new* fiscal year's wallet account for that head — the old-FY account is closed, not reopened. The original sweep amount is **not** retroactively auto-corrected; instead a `REFUND_AFTER_SWEEP` flag routes to ops/payroll for a human decision on whether prior-year taxable-income reporting needs adjusting | Employee sees a credit in the new FY with a note referencing the prior-year booking; employer/payroll gets an exception to review | PROPOSED — flagged explicitly for stakeholder sign-off in Phase 8, not a settled answer |
| 17 | Employer funding arrives short of config | Reconciliation report (Phase 5) shows funding received \< total loaded | No automatic ledger action — the wallet engine never claws back an employee's balance for an employer-side funding shortfall (would break "employee never chases" and would risk reversing already-captured value) | Employee experience unaffected; employer sees the variance on their reconciliation report; commercial/ops gets an exception | PROPOSED, extends the Phase 5 reconciliation-break concept |
| 18 | FY boundary booking (held before sweep, delivered after) | Hold placed before FY-end; sweep runs on available balance only (D2.3); booking delivered after FY turnover | Capture posts normally in the new FY against the same account — the held amount was never swept, so nothing special has to happen | Booking completes normally regardless of which side of the boundary it lands on | D2.3 PROPOSED, this is the case that invariant was built to resolve |

## Property-based test list

One test per Phase 2 invariant, stated as a property to hold across randomly generated sequences of postings:

1. **Balance consistency** — for any sequence of Load/Capture/Refund/Expire postings on one account, the account's balance always equals the sum of its posted entries.
2. **Available never negative** — across any sequence of holds and postings, available balance is never observed negative at any point.
3. **No entry without cause** — attempting to construct an entry with an empty `cause_type` or `cause_id` is always rejected.
4. **Capture traces to delivery** — every Capture entry sampled from a run has exactly one booking, sharing its `booking_ref`, that reached `DELIVERED`.
5. **Hold resolves once** — for any Hold in a run, exactly one of {captured, released} ever becomes true, never both, and status never changes after resolution.
6. **Closed-loop** — for every entry generated across the whole chart of accounts, its credit-leg account type is always a member of the fixed five-type enum; nothing else type-checks.
7. **Immutability** — any attempted update to a previously written entry is always rejected at the repository layer.
8. **Balanced chains** — for any `correlation_id` sampled, the signed sum of all entries under it is always zero.
9. **Expiry respects holds** — given an account with both an active hold and available balance, running the sweep/return job always leaves the held amount untouched and still resolvable afterward.
10. **Non-negative amounts** — for any entry generated, `amount` is always ≥ 0; sign is always carried by `direction`, never by the amount itself.

## Simulation script spec

Not the implementation — that's Phase 9, only if requested. This is what the script needs to do.

- **Scale**: propose N = 500 employees across 3 employers (enough to exercise multi-tenancy and grade-band variety without being slow to run), one simulated fiscal year (365 days), seeded for reproducibility. Label: ASSUMPTION.
- **Setup**: generate employers, grade bands, `PoolConfig` rows, a small placeholder `BenefitHead` basket per employer (real head names are still gated on R2 — use generic placeholders, not invented real category names), and an initial payroll + HRMS feed for every employee.
- **Event generator**, per simulated day: payroll and HRMS feeds drop monthly; occasional `JOINER`/`MOVER`/`LEAVER` events; booking requests at a randomised arrival rate; bookings progress through confirm/deliver/cancel/no-show at randomised rates including multi-unit packs; occasional duplicate and corrected feed files; occasional Pool 2 config changes; hold TTL expiries as simulated time advances; the FY-end sweep/return job fires once at day 365.
- **Assertions**: after every single event, check all 10 invariants above against every account the event touched. At the end of the run, check the aggregate ones — the full chart of accounts still closed-loop, every reconciliation report ties out to the ledger's own totals.
- **On failure**: report the minimal reproducing event sequence (property-based shrinking), not just "invariant 4 failed on day 212" — a shrunk sequence is what actually makes a failure debuggable.

---

**CHECKPOINT 7.** Please review the 18-row edge case matrix — especially row 16, the refund-after-sweep case flagged as still needing a real stakeholder decision, not just an engineering default — the ten property-based tests, and the simulation scale (500 employees / 3 employers / 1 year) before Phase 8 (self-review and handoff).
