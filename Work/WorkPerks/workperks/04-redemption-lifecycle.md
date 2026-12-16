# 04 — Redemption Lifecycle and State Machines: Wallet Engine

Status: DRAFT, awaiting CHECKPOINT 4 approval.

## Booking events to ledger actions

T4 owns the state machine; the wallet engine only reacts. One row per event.

| Booking event (T4) | Ledger action | Reason code | Notes |
|---|---|---|---|
| Requested | Hold placed | `BOOKING_REQUESTED` | Memo only, no settled-balance movement (Phase 2) |
| Confirmed | No ledger action | — | Hold stays `ACTIVE`; nothing is captured before delivery |
| Delivered | Capture | `BOOKING_DELIVERED` | Closes the hold; posts `EMPLOYEE_WALLET` debit / `SUPPLIER_PAYABLE` credit |
| Settled (T9) | No wallet-engine action | — | Capture already happened at Delivered; T9's "settled" is a payment-cycle state on top, not a wallet trigger |
| Cancelled — pre-confirmation | Release | `CANCELLED_PRE_CONFIRM` | Full release |
| Cancelled — post-confirmation, within policy | Release | `CANCELLED_POST_CONFIRM_IN_POLICY` | Full release |
| Cancelled — post-confirmation, outside policy | Release (default) / partial capture if a supplier fee is contracted | `CANCELLED_OUTSIDE_POLICY` | See reversal matrix — no fee is invented here |
| Supplier-initiated cancel | Release | `SUPPLIER_CANCEL` | Full release; never the employee's cost |
| No-show | Release | `NO_SHOW` | HARD CONSTRAINT 5 — never a silent capture |
| Failed (technical/system) | Release | `BOOKING_FAILED` | Full release |

## Multi-pool split payment

A booking can draw from more than one pool, and can exceed everything the wallet covers, with the remainder charged to the employee through the marketplace.

**Split algorithm**, in order:

1. **Priority order.** Pool 1 pays first — it's the employee's own money and it expires; Pool 2 pays what Pool 1 doesn't cover. This is the PROPOSED default from wp-111, implemented as a per-employer, per-category configurable rule, not a hardcoded order.
2. **Per-head caps.** Within whichever pool is being drawn, only the specific head(s) the SKU is eligible for can be used — a gym SKU draws from the gym head's `LedgerAccount`, never from LTA's, even if LTA has room. This follows directly from the per-head account design in Phase 1/2.
3. **Employee-funded remainder.** If Pool 1 + Pool 2 available balance still falls short of the SKU price, the remainder is charged to the employee directly through marketplace checkout. **This leg never touches the wallet ledger at all** — no `LedgerAccount`, no `Hold`, no entry. The wallet engine records only its own covered portion.

```
remaining_price = sku.price
allocations = []
for pool in priority_order:              # Pool 1, then Pool 2 — configurable
    for head in sku.eligible_heads(pool):
        available = wallet.available_balance(head)
        take = min(available, remaining_price)
        if take > 0:
            allocations.append((head, take))
            remaining_price -= take
    if remaining_price == 0:
        break
employee_funded_leg = remaining_price     # outside the wallet ledger entirely
```

Because each head is its own `LedgerAccount` (Phase 1, D1.2), a split booking places **one Hold per contributing account**, all sharing the same `booking_ref` and linked by `correlation_id`. On delivery, each allocated head posts its own Capture entry; the group nets to the wallet-covered total, and each individual entry still satisfies invariant 4 (traces to exactly one delivered booking).

The employee-funded leg is marketplace's own payment flow and carries its own commission (travel 3%, everyday services 9%, events 10%, fitness 12%, clinical 15% — wp-090). That commission structure is not redesigned here; the only thing this document states is that it applies to the employee-funded leg, never to the wallet-covered portion. Constraint 3 (no payment screen for pool value) is not violated by this — the checkout the employee sees is for money that was always theirs to spend directly, not pool value converted into a purchase.

## Reversal matrix

| Scenario | Ledger action | Who bears the cost | What the employee sees |
|---|---|---|---|
| Cancel before confirmation | Release (full) | Nobody — no commitment was made | Cancelled, balance available again immediately |
| Cancel after confirmation, within policy | Release (full) | Nobody | Same as above |
| Cancel after confirmation, outside policy | Release (full) **by default**. A partial capture mechanism exists for a supplier-contracted cancellation fee, but no fee is invented here — it stays at zero until a real supplier contract specifies one. | Nobody, at launch. Once a supplier contract defines a fee, it comes out of the employee's own wallet balance for that head — never a separate bill. | Cancelled, balance restored — with a transparent notice if a contracted fee ever applies, never a silent deduction |
| Supplier-initiated cancel | Release (full), regardless of timing | Nobody on the wallet side — any commercial consequence with the supplier is T9/commercial-ops, outside this scope | Cancelled by the venue, balance restored |
| No-show | Release (default, non-negotiable — HARD CONSTRAINT 5) | Nobody, by default | Marked no-show, balance restored — framed the same as any other release, not punitively |
| Partial delivery (6-session pack, 2 delivered) | **Proportional capture per unit delivered**, not one capture at first attendance. The Hold tracks `total_units` and `units_delivered`; each delivery posts a partial Capture for that unit's share, decrementing the reserved amount. The hold only fully resolves — Captured or Released — once all units are delivered, formally cancelled, or the pack lapses. | Nobody extra — the employee's balance moves exactly in step with what they actually used, which is the "no float" principle applied at the unit level | Balance visibly reduces per session attended; remaining balance reads as "4 of 6 sessions remaining, valid until [date]" |
| Quality make-good (automatic re-issue, wp-112) | The failed session's Capture is reversed with a Refund tagged `QUALITY_MAKE_GOOD`. The replacement session runs through its own normal hold-to-capture flow, but nets to zero wallet impact for the employee under the same `correlation_id` — so utilisation reporting still counts a session delivered, without charging the employee twice. | The supplier relationship or WorkPerks absorbs it commercially — never the employee's balance, net-net | Session marked complete; no visible cost; optionally a notice that a free replacement was arranged |

**Two defaults proposed here, both labeled ASSUMPTION, no numbers sourced:**
- Cancellation policy window for slot-based bookings: 24 hours before the scheduled slot, configurable per category.
- Pack validity: 90 days from first delivery, or a supplier-stated validity where one exists, whichever is defined — governs when an undelivered remainder on a multi-session pack lapses to Release.

## Expiry journeys

Both pools follow the same shape: advance warnings, no freeze window, a sweep/return posting, and a report line to the employer. The **T-60 / T-30 / T-7** cadence is proposed here since no number exists in the pack — label: ASSUMPTION.

**No freeze window is needed before either expiry event.** An employee can book right up to the cutoff — freezing bookings early would work against the entire point (maximising utilisation), and Phase 2's invariant that expiry acts on *available* balance, never on value reserved by an active hold, already means a last-minute booking's hold survives the cutoff cleanly without a special freeze mechanism.

**Pool 1 — FY-end sweep:**
1. T-60, T-30, T-7: escalating-urgency notifications to the employee, unused amount and days-to-expiry per head.
2. FY-end (the org's configured fiscal year-end date): sweep posting — `EMPLOYEE_WALLET` (Pool 1 head) debit → `EXPIRY_CLEARING` (employer, pool=1) credit, acting on available balance only.
3. Report line: the swept total per employee per head, read from `EXPIRY_CLEARING` (pool=1), feeds payroll's taxable-income process for that employee — the wallet engine exposes the number, it does not run payroll's tax withholding itself.

**Pool 2 — return:**
1. Same T-60 / T-30 / T-7 warning cadence.
2. Cycle-end: return posting — `EMPLOYEE_WALLET` (Pool 2 category) debit → `EXPIRY_CLEARING` (employer, pool=2) credit, acting on available balance only.
3. Report line: the returned total per employer per category, read from `EXPIRY_CLEARING` (pool=2), feeds the "our miss" report — reported to the employer, never hidden, never booked as our revenue (wp-033, wp-130 rule 2).

**Urgency signal to Intelligence (Seam 4, Phase 0):** exposed one-way, per employee per head:

| Field | Purpose |
|---|---|
| `employee_id` | |
| `benefit_head_id` (or Pool 2 category) | |
| `unused_amount` | |
| `days_to_expiry` | |
| `expiry_date` | |
| `as_of_date` | Freshness carried through, so intelligence doesn't treat a stale balance as urgent when it might already be out of date |

## Mermaid state diagrams

**Hold lifecycle**, including the partial-capture path for multi-unit packs:

```mermaid
stateDiagram-v2
    [*] --> Active: Hold placed (BOOKING_REQUESTED)
    Active --> Captured: Delivered, full unit (BOOKING_DELIVERED)
    Active --> PartiallyCaptured: Delivered, one of N units
    PartiallyCaptured --> PartiallyCaptured: Another unit delivered
    PartiallyCaptured --> Captured: Final unit delivered
    PartiallyCaptured --> Released: Remaining units lapse or cancelled
    Active --> Released: Cancelled / No-show / TTL expiry / Failed
    Captured --> [*]
    Released --> [*]
```

**Entitlement record lifecycle**, per period:

```mermaid
stateDiagram-v2
    [*] --> Unloaded: No feed received yet
    Unloaded --> Loaded: Payroll/HRMS feed processed
    Loaded --> Stale: Next expected feed overdue
    Stale --> Loaded: Fresh feed arrives
    Stale --> ExpiredFeed: Grace period lapses
    ExpiredFeed --> Loaded: Fresh feed arrives
    Loaded --> Frozen: Leaver event
    Stale --> Frozen: Leaver event
    ExpiredFeed --> Frozen: Leaver event
    Loaded --> Swept: Pool 1, FY-end
    Loaded --> Returned: Pool 2, cycle-end
    Frozen --> [*]
    Swept --> [*]
    Returned --> [*]
```

**Expiry timeline:**

```mermaid
timeline
    title Expiry journey (either pool)
    T-60 : First warning notification
    T-30 : Second warning notification
    T-7  : Final warning notification
    Cutoff : Sweep (Pool 1) or Return (Pool 2) posted on available balance
    After cutoff : Report line to employer (taxable sweep, or our-miss report)
```

---

**CHECKPOINT 4.** Please review the split-payment algorithm, the reversal matrix (especially the decision to default cancel-outside-policy and no-show to full release with no invented fee), the multi-unit pack design for partial delivery, and the T-60/T-30/T-7 warning cadence (ASSUMPTION) before Phase 5 (settlement and reconciliation).
