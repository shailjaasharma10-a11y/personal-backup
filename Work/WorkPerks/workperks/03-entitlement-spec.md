# 03 — Entitlement Engine: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 3 approval.

## Inputs

Three sources, all batch, per HARD CONSTRAINT 6 (assume no API until proven otherwise):

1. **Payroll batch file** — declared flexi heads, the rupee amount declared per head, and the amount consumed so far. This IS the Pool 1 entitlement; the wallet engine does not re-derive it (wp-080).
2. **HRMS batch file** — grade band, location, department, tenure, and joiner/mover/leaver events. Drives Pool 2 lookup and cohort input; degrades personalization to a generic catalogue when absent, never blocks Pool 1 (wp-080).
3. **Employer Pool 2 config** — budget per grade band per category, effective-dated, entered by the employer directly (not a file feed) through whatever admin surface T6-T8 provides.

## File pipeline

SFTP drop → schema validation → quarantine on failure → row-level error report back to the employer → reconcile job.

- **Schema validation** happens at two levels. **File-level**: wrong headers, wrong column count, wrong encoding — the whole file is quarantined, nothing from it loads, and the employer gets a file-level error report the same cycle. **Row-level**: a file with valid structure but bad individual rows (missing employee id, non-numeric amount, unparseable date) — the bad rows are quarantined individually, the good rows in the same file still load, and the employer gets a row-level error report naming exactly which rows failed and why.
- **Reconcile job** runs after every load: proves headcount and entitlement totals in our system match the source file's own totals (row count, sum of declared amounts). This is wp-110's stated done-when condition. A reconcile mismatch does not block the load that already happened; it raises an ops exception.

### File schemas

Both proposed here since none exist in the pack. Label: PROPOSED.

**Payroll batch file** (one row per employee per benefit head per cycle):

| Field | Type | Notes |
|---|---|---|
| `employee_id` | string | Employer's own employee identifier |
| `employer_id` | string | |
| `benefit_head_code` | string | Matches a `BenefitHead.id` in that employer's basket |
| `declared_amount` | decimal | The employee's declaration for this head, this cycle |
| `consumed_amount_to_date` | decimal | Payroll's own record of spend, informational — the wallet ledger is the source of truth for what's actually been captured, this field is for reconcile comparison only |
| `payroll_cycle_id` | string | e.g. `FY26-P05` |
| `as_of_date` | date | |

Sample row: `EMP10234,ACMECORP,GYM,24000.00,0.00,FY26-P05,2026-08-01`

**HRMS batch file** (one row per employee per cycle, or per event):

| Field | Type | Notes |
|---|---|---|
| `employee_id` | string | |
| `employer_id` | string | |
| `grade_band` | string | |
| `location` | string | |
| `department` | string | |
| `event_type` | enum | `ACTIVE`, `JOINER`, `MOVER`, `LEAVER` |
| `tenure_months` | integer | |
| `effective_date` | date | When the event takes effect, may differ from `as_of_date` |
| `as_of_date` | date | |

Sample row: `EMP10234,ACMECORP,M3,Bengaluru,Engineering,ACTIVE,14,2026-08-01,2026-08-01`

## Freshness model

Every `Entitlement` carries `as_of_date` and a computed `freshness_state`. Cadence and thresholds below are proposed, since no employer's actual feed schedule is in the pack — label: ASSUMPTION, assumes a monthly payroll cycle as the common case.

| State | Condition | Employee surface | Employer surface |
|---|---|---|---|
| **Fresh** | `as_of_date` ≤ 35 days old | Balance shown normally, no label | "Live — as of [date]" |
| **Stale** | 36–65 days old (one missed cycle, within grace) | Balance still shown, small "as of [date]" note — an employee is never blocked from booking because their employer's feed is late | "As of [date] — next update expected [date]" |
| **Expired feed** | \>65 days old (two or more missed cycles) | Unchanged — still not the employee's problem | "Data may be out of date — feed overdue since [date]. Utilisation figures may not reflect current headcount." Banner shown; ops exception auto-created |

**The employee experience never changes across these states.** wp-042 says the employee never chases anything; punishing them for their employer's late feed would violate that. What changes is only what the *employer* is told to trust — the "live ROI" framing (wp-031) softens explicitly to "as of [date]" once the feed is stale, and Expired Feed additionally suppresses any headcount-based projection until fresh data lands.

## Effective dating

**Mid-year joiner, Pool 1.** No proration decision needed here — payroll's declared_amount already reflects whatever proration payroll's own policy applies for a mid-year joiner. The entitlement engine loads exactly what payroll declares, on whatever cadence payroll declares it. Label: PROPOSED (trusting payroll's number as final, not re-deriving it — consistent with wp-080's framing that the payroll feed *is* the entitlement).

**Mid-year joiner, Pool 2.** This one is ours to decide, since Pool 2 entitlement is computed from `PoolConfig`, not read from a feed. Default: pro-rata by months remaining in the current config period, rounded to the nearest month. Label: ASSUMPTION, configurable per employer.

**Mid-cycle grade change.** A grade change moves which `PoolConfig` row an employee's Pool 2 entitlement reads from. Default: the new grade's annual budget is pro-rated across the months remaining in the cycle and replaces the previous projection for those remaining months **immediately**, not at next cycle start. This never reduces what's already been captured (see policy-change rule below, which this is a specific case of) — only the going-forward entitlement changes. Label: ASSUMPTION, no rule sourced.

**Leaver.** The HRMS `LEAVER` event freezes the wallet:
- No new holds are accepted from the event timestamp onward.
- Any `ACTIVE` hold that is not yet `CONFIRMED` in T4 is released immediately, reason code `LEAVER_FREEZE`.
- A booking already `CONFIRMED` with a future delivery date is allowed to complete normally — capture on delivery — within a 30-day grace window from the leaver date. Past that window, it is force-released. Label: ASSUMPTION, no window sourced, configurable per employer.
- Remaining unused balance is swept/returned at the earlier of the grace window closing or the next scheduled FY-end/cycle-end sweep — a leaver event is itself expiry-triggering, it doesn't wait for the fiscal calendar. Label: ASSUMPTION.

**Transfer between cities.** Updates `Employee.location` only. No ledger posting, no entitlement change — the balance is untouched. What changes is what's *bookable*, which is catalogue's geo-availability filter (T3), not this module's concern. This is Seam 1 from the scope contract in practice: the entitlement engine's only job here is to make the updated location available for catalogue to read.

## Policy change mid-cycle

An employer edits Pool 2 config with money already spent this cycle. The rule, exactly as specified: **never claw back captured value, apply the new config only to remaining balance.**

Operationally, Pool 2 is loaded as a lump sum at cycle start (consistent with wp-030's "employer funds wallet" framing, not an incremental drawdown like payroll). So a mid-cycle config change posts a single adjustment entry:

- If the new budget is **higher**: `EMPLOYER_FUNDING` debit → `EMPLOYEE_WALLET` credit for the delta — an incremental top-up, same shape as Load.
- If the new budget is **lower**: `EMPLOYEE_WALLET` debit → `EMPLOYER_FUNDING` credit for the delta, but **capped at current wallet balance** — it can reduce the wallet down to zero, never below. If the employee already captured more of the old budget than the new one would allow at this point in the cycle, the adjustment simply does as much as it can and stops; nothing already captured is reversed.

Every such entry is tagged `cause_type = policy_change` and carries an annotation with the old value, new value, effective date, and actor — visible on the entitlement's history, not just inferable from the ledger.

## Conflict rule: payroll vs HRMS disagree

**Payroll wins for entitlement. HRMS wins for cohort. Every mismatch lands on an ops exception queue.** (Consistent with wp-080: payroll mandatory, HRMS is P1.)

Concretely: if an `employee_id` appears in the payroll file but not the latest HRMS file, Pool 1 entitlement still loads normally — payroll is authoritative for money. But Pool 2 entitlement can't be computed without a grade band to look up in `PoolConfig`; the engine uses the employee's last-known grade band if one exists, and if none exists, Pool 2 stays unloaded for that employee pending resolution. If an `employee_id` appears in HRMS but not payroll, no Pool 1 entitlement loads (there is nothing to trust for the amount), but the employee's cohort data still updates so catalogue and intelligence have a current picture. Either direction of mismatch auto-creates an ops exception queue item; nothing gets silently guessed away past the first cycle.

---

**CHECKPOINT 3.** Please review the file schemas (PROPOSED), the freshness thresholds and employer-vs-employee surface split (ASSUMPTION), the leaver grace window (ASSUMPTION), and the policy-change posting mechanics before Phase 4 (redemption lifecycle) builds on this.
