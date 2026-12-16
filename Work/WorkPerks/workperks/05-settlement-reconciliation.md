# 05 — Settlement and Reconciliation: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 5 approval.

## Settlement view from the ledger

The wallet engine's role at the settlement seam (Seam 3, Phase 0) is narrow: hand over captured entries, grouped into a batch per supplier per employer, and accept GST/merchant-of-record metadata back once that's answered. **The payment cycle itself — how often a batch cuts, payment terms, when money actually moves — is T9's and commercial's policy, not this module's decision.** What follows is the batch's shape and states, not its cadence.

**SettlementBatch:**

| Field | Notes |
|---|---|
| `id` | |
| `employer_id`, `supplier_id` | Batches never cross employers (multi-tenancy, Phase 1) |
| `cycle_start`, `cycle_end` | The period of captured entries it covers — cadence set by T9 policy |
| `status` | See below |
| `total_amount` | Computed sum of included entries |
| `created_at`, `cut_at`, `approved_at`, `paid_at` | |

**States:**

- **Open** — the default. Every Capture entry for this supplier/employer (and any Refund entry that reverses a still-open Capture, per Phase 2's refund-clearing split) is tagged onto whichever batch is currently Open for that pair.
- **Cut** — the cycle closes (on whatever cadence T9 sets); the batch's total is finalised. Anything captured after cut-off starts accruing into a new Open batch, not this one.
- **Approved** — finance/ops has reviewed and approved the total. This approval action is external to the wallet engine; the ledger only records that the state changed and who changed it.
- **Paid** — T9 confirms the payment cycle completed. The wallet engine marks the batch Paid on that confirmation; it does not initiate or track the payment itself.
- **Disputed** — a branch from Cut or Approved, raised by a reconciliation break (below) or a supplier dispute. Freezes that batch's progression until resolved; does not touch any other batch.

## Employer reconciliation: wallet loads vs funding received

One report, comparing two things that live in different places:

- **Total loaded** — the wallet engine's own truth: the sum of Load entries and policy-change top-ups (Phase 3) for the period, broken out by pool and head. This side, the wallet engine owns completely.
- **Total funding received** — an external fact: what the employer has actually sent, tracked wherever finance/commercial ops records incoming employer payments. **The wallet engine does not track incoming employer funds itself** — that ledger lives outside this module's scope. This report is a join against whatever record finance ops maintains, not a table the wallet engine populates on both sides.

| Field | Source |
|---|---|
| `employer_id`, `period` | |
| `total_loaded_pool1`, `total_loaded_pool2` | Wallet engine, from Load + policy-increase entries |
| `total_funding_received` | External — finance ops input |
| `variance` | `total_loaded − total_funding_received` |
| `break_flag` | Set if `variance` exceeds a tolerance (not specified here — a finance-policy number, not an engineering one) |

## GST as metadata

Tax fields sit on the settlement entries themselves — `gst_rate`, `gst_treatment`, `merchant_of_record`, `input_credit_eligible` — all left **TBD** pending the merchant-of-record answer and the section 17(5) input-credit position (wp-115, wp-140 q5–q6). Because these are metadata attached after the fact, not logic the posting rules depend on, the ledger keeps working today with every field blank; nothing here is blocked on tax counsel.

**What changes once the answer lands, listed explicitly so no future surprise is invisible today:**

1. **Who issues the invoice to the employer** — us or the supplier — which determines whether captured entries need an employer-facing invoice number field populated at all.
2. **Whether GST applies to our margin only or the gross transaction value**, which changes how commission (wp-090) computes downstream, though the rupee amount actually captured in the ledger never changes — only the tax overlay on top of it.
3. **Whether input tax credit is claimable** on the supplier-side GST, worth roughly 5 margin points (wp-140 q6) — affects net cost and margin reporting, not the posting mechanics.
4. **Whether a settlement batch needs a separate GST remittance line** to tax authorities, which would add a reporting field to `SettlementBatch`, not change its states.
5. **Whether Pool 1 and Pool 2 bookings get different merchant-of-record treatment** — plausible, since Pool 1 reads as an employee-benefit invoiced to the employer while Pool 2 reads as a direct employer service purchase. The metadata design already supports this since GST fields are per-entry, not global, but which answer applies is unresolved.

## Reconciliation breaks

Three break types, each comparing two systems' view of the same money:

| Break type | Compares |
|---|---|
| Feed vs ledger | Payroll/HRMS declared and consumed totals (Phase 3's reconcile job) against what the ledger actually shows loaded and captured |
| Ledger vs settlement | The sum of `SUPPLIER_PAYABLE` credits in a batch against what settlement's own records show as owed |
| Settlement vs bank | What a batch shows as paid against the actual bank-statement fact of what moved |

Every break creates an exceptions-queue record: `break_type`, the affected batch or employee, `expected_value`, `actual_value`, `variance`, `status` (open, investigating, resolved).

**A break blocks only the batch (or the specific employee's entitlement record) it's found in — never the whole system.** Every other batch and every other employee keeps processing normally while one break gets investigated.

## Audit and DPDP

The immutable event log is `AuditEvent` from Phase 1: every state transition on an `Entitlement`, `LedgerEntry`, `Hold`, or `SettlementBatch` writes one row — actor, timestamp, reason code, correlation id — from day one, per HARD CONSTRAINT 7, even though nothing consumes this log yet.

**Retention, consent capture, deletion mechanics and data residency are explicitly not designed here.** wp-115 notes that gym visits, doctor appointments and therapy are sensitive personal data under DPDP, and that consumption records need the same protection class as the underlying booking. This document's only responsibility is to flag that fact clearly to Platform Architecture (T10): any `AuditEvent` or `LedgerEntry` referencing a booking in a clinical, mental-health, or fitness category inherits that booking's sensitivity classification, and the retention/deletion policy for it is T10's decision to make, not a default this module should quietly assume.

---

**CHECKPOINT 5.** Please review the settlement batch states (especially that cadence and payment terms are explicitly T9's, not ours), the reconciliation report's split between what the wallet engine owns versus what it depends on from finance ops, the GST-as-metadata list of downstream behaviour changes, and the DPDP flag to Platform Architecture, before Phase 6 (API contracts).
