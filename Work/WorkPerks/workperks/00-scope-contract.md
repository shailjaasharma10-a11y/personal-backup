# 00 — Scope Contract: Wallet Engine (T2+)

Status: DRAFT, awaiting CHECKPOINT 0 approval.

## What the wallet engine is

The wallet engine is the module that turns an entitlement into a spendable balance, tracks every rupee of that balance through hold, capture, release, refund and expiry, and returns whatever is never spent. It is the ledger and the rules around the ledger. It is not the thing employees tap on, not the thing that decides what to show them, and not the thing that decides which supplier gets paid on what cycle. Everything downstream of "what can this person afford right now" and everything upstream of "was this booking actually delivered" runs through it. (wp-030, wp-111)

## What the wallet engine is not

It is not a payment product. It never issues a card, never lets an employee cash out or move value to a person, and never shows an employee anything that looks like a checkout. (wp-002, wp-032, wp-042) It is not a catalogue, a recommender, or a booking system. It reads events from those systems and writes ledger entries in response; it does not decide what is bookable, what is recommended, or when a booking is confirmed. It is not a settlement engine either: it produces the ledger entries settlement reads, but the payment cycle to suppliers is someone else's policy.

## IN

- Entitlement calculation from payroll (flexi) and reward grant events (employer-funded, granted to a named employee as a discrete event), including effective dating.
- Wallet balance as a computed view over per-head flexi sub-balances plus one reward sub-balance.
- Double-entry ledger: chart of accounts, posting rules, and the states load, hold, capture, release, refund, expire.
- Multi-pool prioritization rules for a booking claimable from both flexi and reward money.
- Expiry policy: flexi FY-end sweep, reward expiry back to the employer, and the advance-warning jobs before each. How long a reward stays valid before it expires is not yet decided, see OPEN-QUESTIONS.md.
- Reversals and cancellations as ledger actions (cancel, no-show, partial delivery, supplier-initiated cancel).
- Closed-loop enforcement in the data model itself.
- Immutable ledger event log: every state transition, actor, timestamp, reason code, correlation id.
- Wallet-facing APIs: balance, affordability, hold, and the reporting endpoints each downstream consumer needs from the ledger.
- Edge cases that change entitlement or balance state: mid-year joiners, leavers, transfers. Grade changes and mid-cycle policy changes no longer produce any wallet-engine ledger action under the revised funding model, see DECISIONS.md.

## OUT

- **Access-side eligibility** — which SKUs a person is allowed to see. That is catalogue, T3. The wallet engine is told what a booking is claimable against; it does not decide what appears in front of an employee.
- **The booking state machine itself** — requested, held, confirmed, delivered, settled, and their branches. That is booking, T4. The wallet engine consumes booking events and reacts with ledger actions; it does not run the state machine.
- **Recommendation ranking** — what gets surfaced to an employee and in what order. That is intelligence, T5. The wallet engine feeds it signals (balance, urgency, days to expiry); it does not rank anything.
- **Supplier rate cards and payables scheduling policy** — what a supplier is paid, and on what cycle. That is settlement, T9. The wallet engine owns the ledger entries settlement reads (captured value, refunds, reversals); it does not own the payment cycle or the rate card.
- **Employer-funded programmes open to all employees** — health camps, step challenges, on-site events, and similar. Employees consume these directly. No wallet is involved and this ledger does not track them. If these ever need ledger visibility, that is a separate product decision, not a default this module should assume.

## The four boundary seams

### Seam 1: Wallet vs Catalogue, on eligibility

What crosses: catalogue tells the wallet engine which pool(s) and which head(s) a SKU is claimable against, and its price. The wallet engine tells catalogue, on request, whether a given employee's balance can cover a given SKU (an affordability check) and what the pool split would look like.
Direction: pool-eligibility and price flow catalogue → wallet. Affordability flows wallet → catalogue.
Who owns the decision: catalogue owns which SKUs exist and what they cost. The wallet engine owns whether the money is there.

### Seam 2: Wallet vs Booking, on holds and reversals

What crosses: booking tells the wallet engine when a booking is requested (place a hold), confirmed, delivered, cancelled, or a no-show. The wallet engine tells booking whether a hold succeeded or failed (insufficient balance).
Direction: booking events flow booking → wallet. Hold outcome flows wallet → booking.
Who owns the decision: booking owns the state machine and what counts as delivered, cancelled, or a no-show. The wallet engine owns what ledger action that state change triggers and never silently captures value on an ambiguous outcome — the default is release. (wp-111)

### Seam 3: Wallet vs Settlement, on merchant of record

What crosses: the wallet engine hands settlement captured ledger entries, grouped for a supplier settlement batch. Settlement hands back GST treatment and merchant-of-record metadata to attach to those entries once that question is answered.
Direction: captured-value entries flow wallet → settlement. Tax/MoR metadata flows settlement → wallet, applied to entries after the fact.
Who owns the decision: the wallet engine owns when value is captured and how much. Settlement owns who is legally the seller and how GST is treated — an open question the ledger must not need answered to function. (wp-115, wp-140 q5–q6)

### Seam 4: Wallet vs Intelligence, on signals

What crosses: the wallet engine exposes unused-balance and days-to-expiry signals per head, per employee. It also exposes the raw ledger event log.
Direction: signals flow wallet → intelligence, one-way. Intelligence never writes to the ledger.
Who owns the decision: the wallet engine owns what signals exist and their accuracy. Intelligence owns what it does with them (ranking, urgency framing) and that logic is entirely outside this module's scope.

## Hard constraints, restated

1. **Closed-loop is a data-model fact, not a setting.** There must be no posting rule whose credit side lands outside our own chart of accounts. No cash-out, no transfer to a third party, no fungibility between employees. If this were ever wrong, it would need to be caught by inspecting the schema, not a config file. (wp-032)
2. **Nothing we don't spend is ours.** Flexi leftovers go back to the employer at FY end and get taxed to the employee there, not with us. An unspent reward grant goes back to the employer once it expires or the recipient leaves, whichever comes first, and is reported to them, never banked as our revenue. The employer's engagement budget itself never enters our books until a specific grant is made, so unlike the old Pool 2 lump sum there is no standing budget to return at cycle end, only individual grants that go unspent. The ledger must treat "give it back" as a normal, first-class posting, not a rare exception path. (wp-033, wp-092, wp-130. This restates wp-033 for the revised funding model, see DECISIONS.md.)
3. **No payment screen, ever, for pool value.** An employee redeeming Pool 1 or Pool 2 balance never sees anything that reads as a price to confirm or a checkout to complete. (wp-042)
4. **No stored-value instrument.** Nothing in this design issues, resembles, or could be mistaken for a card or a wallet top-up product. (wp-002)
5. **A no-show is our fulfilment failure, not the employee's claim against them.** Every ambiguous booking outcome defaults to releasing the hold, never capturing it. (wp-111)
6. **Payroll data arrives as a file, not an API, until proven otherwise.** Every balance carries an as-of timestamp and a freshness state, because staleness is the normal case, not the failure case. An API feed is something we add later if it turns out to exist. (wp-085)
7. **Every ledger state transition is logged from day one**, immutable, with actor, timestamp, reason code and correlation id — even though nothing reads that log yet. Skipping this now means no training data ever exists for it later. (wp-113, wp-115)
8. **Every metric this module reports is against everyone eligible, never against who happened to log in.** Active-user denominators are how this category has been lying to itself; we do not repeat it. (wp-130)

---

**CHECKPOINT 0.** This is the scope contract for the wallet engine. Please review the IN/OUT split, the four seams, and the constraint restatements above, and confirm before Phase 1 (domain model and glossary) begins.
