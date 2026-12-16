# 02 — Ledger Specification: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 2 approval. This is the core artifact — everything else in this workflow reads or writes against what's defined here.

**Note on terms:** "Debit" and "credit" below are used as directional labels only — the debit leg is where value leaves, the credit leg is where value arrives. This is this document's own convention, not a GAAP determination; actual books-of-account treatment is a finance function decision outside this scope.

## Chart of accounts

| Account type | Scope | Holds |
|---|---|---|
| `EMPLOYEE_WALLET` | One per employee per benefit head (Pool 1) or per Pool 2 category | The spendable balance an employee has against one head. |
| `EMPLOYER_FUNDING` | One per employer per pool | The employer's committed-but-unallocated budget for that pool, before it's loaded into an employee wallet. |
| `SUPPLIER_PAYABLE` | One per employer per supplier | What we owe a supplier for captured value not yet settled. Settlement (T9) reads and pays this down; the wallet engine only ever credits it. |
| `EXPIRY_CLEARING` | One per employer per pool | Where unused value lands on expiry — Pool 1's version feeds the taxable-sweep report, Pool 2's version feeds the our-miss report. |
| `REFUND_CLEARING` | One per employer | A bridge account so a refund can credit the employee immediately without the wallet engine needing to know whether the supplier side has already been paid. |

Every `LedgerAccount` carries `employer_id`; `EMPLOYEE_WALLET` also carries `employee_id` and `benefit_head_id`, per the multi-tenancy rule in Phase 1.

## Postings, one per lifecycle state

Every movement is a balanced debit/credit pair, except **hold**, which is deliberately not a value-moving pair — see Hold semantics below.

| State | Debit leg | Credit leg | Cause |
|---|---|---|---|
| **Load** | `EMPLOYER_FUNDING` (employer, pool) | `EMPLOYEE_WALLET` (employee, head) | Payroll feed row (Pool 1) or PoolConfig cycle (Pool 2) |
| **Hold** | *(memo only — see below, no settled-balance movement)* | | Booking requested event (T4) |
| **Capture** | `EMPLOYEE_WALLET` (employee, head) | `SUPPLIER_PAYABLE` (employer, supplier) | Booking delivered event (T4), closes the matching hold |
| **Release** | *(no entry — see below)* | | Booking cancelled / no-show / TTL expiry |
| **Refund** | `REFUND_CLEARING` (employer) | `EMPLOYEE_WALLET` (employee, head) | Cancel-after-capture, supplier cancel-after-capture, partial delivery, make-good |
| **Expire-sweep** (Pool 1) | `EMPLOYEE_WALLET` (employee, Pool 1 head) | `EXPIRY_CLEARING` (employer, pool=1) | FY-end job |
| **Expire-return** (Pool 2) | `EMPLOYEE_WALLET` (employee, Pool 2 category) | `EXPIRY_CLEARING` (employer, pool=2) | FY-end (or config-cycle-end) job |

**On refund's second leg:** crediting the employee back is only half the movement — something has to fund `REFUND_CLEARING`. If the supplier's settlement batch is still open, the wallet engine also posts `SUPPLIER_PAYABLE` debit → `REFUND_CLEARING` credit, closing the loop entirely on our side. If the batch has already been paid, that leg is settlement's to post in its own books; the wallet engine still credits the employee immediately and tags the entry `REFUND_RECOVERY_PENDING` so ops has something to chase. **This split is not specified anywhere in the context pack — it's this document's own proposal**, made so the employee never waits on a supplier-side recovery process to get their balance back. Label: PROPOSED.

## Hold semantics

A hold reserves value against exactly one booking without touching the wallet's settled ledger balance. Concretely:

- **Available balance** = ledger balance (sum of settled Load/Capture/Refund/Expire entries) minus the sum of all currently-`ACTIVE` holds on that account.
- A hold is its own row — `wallet_account_id`, `amount`, `booking_ref`, `channel`, `ttl_expires_at`, `status` — not a debit/credit pair against a second account. It still gets an `AuditEvent` on every status change, same as any entry, so nothing about it is invisible; it just doesn't move settled balance.
- A hold can only resolve one of two ways: **capture** (posts the real debit/credit pair above, status → `CAPTURED`) or **release** (no value-moving entry, status → `RELEASED` with a reason code). Once resolved, a hold never reopens.

**Hold TTL by channel.** No duration exists anywhere in the pack (wp-112). Proposed defaults, configurable per employer per category per channel, label: ASSUMPTION.

| Channel | Proposed TTL | Why |
|---|---|---|
| API | 15 minutes | Supplier system can confirm in near-real time; short TTL keeps balance available to others fast. |
| Portal | 4 hours | Ops checks a supplier portal a few times a day, not continuously. |
| WhatsApp | 24 hours | Manual, reply-based confirmation. |
| Email | 48 hours | Slowest channel; the pack states manual channels are the majority at launch (wp-112), so this is the common case, not the edge case. |

An auto-release job scans for `ACTIVE` holds past `ttl_expires_at` and releases them with reason code `TTL_EXPIRED`. If a supplier confirms after auto-release has already fired, that is a named edge case for Phase 7 ("supplier confirms after auto-release") — the ledger's rule here is simply that a released hold cannot be captured; a new hold must be placed.

**Expiry acts on available balance, not ledger balance.** A hold survives FY turnover: the FY-end sweep/return job only sweeps `available` value (ledger balance minus active holds), never the portion reserved by an open hold. When that hold later resolves — capture or release — it resolves against whatever wallet state exists at that moment, in whichever fiscal year that turns out to be. This is what makes the FY-boundary booking edge case (Phase 7) resolvable without a special-case rule: the invariant is general, not a one-off patch.

## Immutability

Ledger entries are **append-only**. There is no update path for a written entry, full stop. A correction is always a new entry that reverses the original, linked by `correlation_id`, never an edit in place.

Every entry carries:

| Field | Notes |
|---|---|
| `id` | |
| `employer_id`, `employee_id` | `employee_id` null for entries that don't touch an `EMPLOYEE_WALLET` account |
| `head` / `pool` | Which benefit head or Pool 2 category this entry belongs to |
| `amount` | Always non-negative; direction below carries the sign |
| `currency` | INR only — stated explicitly, no multi-currency support exists or is planned |
| `state` | e.g. `POSTED`, `REVERSED` |
| `direction` | `DEBIT` or `CREDIT` |
| `cause_type`, `cause_id` | e.g. `booking`, `payroll_feed_row`, `policy_change`, referencing the external id |
| `actor` | `system`, an ops user id, or a feed identifier |
| `timestamp` | |
| `correlation_id` | Links the two legs of one movement, and links a reversal to what it reverses |

**On hash-chaining:** the brief allows for a previous-entry hash if one is chosen. This document proposes **not** adopting a hash chain for v1 — nothing in the pack asks for cryptographic tamper-evidence beyond immutability plus the audit trail, and a hash chain is a real engineering cost for a guarantee no stated threat model requires yet. Given health-adjacent consumption data is in scope (wp-115), this is worth Platform Architecture (T10) revisiting explicitly rather than defaulting into it here. Label: PROPOSED, open question logged.

## Idempotency

Every external trigger — a payroll feed row, a booking event, a settlement confirmation — carries an idempotency key, namespaced by source and external id (e.g. `payroll_feed:{file_id}:{row_id}`, `booking:{booking_id}:{event_type}:{event_id}`).

Replay behaviour:
- **Same key, same payload** → no-op. Return the result of the original processing; do not post again.
- **Same key, different payload** → reject as `INVALID_REPLAY`, quarantine, route to an ops exception queue. Never silently overwrite what was already posted — that would violate immutability by the back door.

## Concurrency

Two bookings racing the same wallet account: holds are placed under a per-`LedgerAccount` serialization (a row-level lock or an equivalent optimistic check at hold-placement time). The first request to acquire the lock evaluates available balance and, if sufficient, posts its hold. The second evaluates against the now-reduced available balance; if insufficient, it is rejected before any hold is written — there is no window where two holds can both succeed against value that only covers one.

The employee-facing API returns a specific error, `WALLET_INSUFFICIENT_AVAILABLE`, distinct from a generic failure, so the client can distinguish "the money genuinely isn't there anymore" from a transport or server error.

## Invariants

Numbered so each is independently testable (feeds Phase 7's property-based test list).

1. For every `LedgerAccount`, the sum of its settled entries (Load, Capture, Refund, Expire) equals its ledger balance at any point in time.
2. Available balance (ledger balance minus active holds) is never negative.
3. No `LedgerEntry` exists without a populated `cause_type` and `cause_id`.
4. Every Capture entry's cause traces to exactly one booking that reached `DELIVERED` in T4 — captured value is never invented.
5. A Hold resolves to `CAPTURED` or `RELEASED`, never both, and never re-opens once resolved.
6. **Closed-loop invariant:** no posting rule exists whose credit side lands outside this chart of accounts. In particular, no entry's counterpart is a personal bank account, a UPI handle, or any rail external to WorkPerks.
7. Every `LedgerEntry` is immutable once written; any correction is a new entry, never an update to an existing row.
8. Every balanced pair sums to zero, and every multi-entry chain (e.g. a refund spanning `SUPPLIER_PAYABLE` → `REFUND_CLEARING` → `EMPLOYEE_WALLET`) nets to zero end to end under one `correlation_id`.
9. Expiry postings (sweep, return) only ever act on available balance, never on value reserved by an active hold.
10. `amount` is always non-negative; sign/direction is carried by the `direction` field, never by a negative amount.

---

**CHECKPOINT 2.** This is the core artifact — please check the chart of accounts, the hold-as-memo design (available vs ledger balance), the refund split proposal, and the ten invariants before Phase 3 (entitlement engine) builds on top of it. Two items are flagged as this document's own proposals rather than sourced from the pack: the refund-clearing split (no supplier-payment-state dependency), and declining a hash chain for v1 — both logged in DECISIONS.md.
