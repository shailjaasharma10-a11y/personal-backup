# 00 — SCOPE CONTRACT AND DECISION INVENTORY

WorkPerks Wallet Utilisation Logic. Phase 0 of 8.
Status: awaiting Checkpoint 0 approval.

---

# PART A — SCOPE CONTRACT

## A.1 What the wallet engine is

The wallet engine decides how value reaches an employee, what that value may be spent on, in what order it is spent, what happens when a booking goes wrong, and what happens when it is not spent at all. It holds two kinds of value: the employee's own flexi money read from payroll, and monetary rewards granted to them by their employer. It is a rules engine and a record of what happened to money, not a payment system, not a catalogue, and not a booking system. Its job is finished the moment it can say, for any rupee, where it came from, whether it may pay for a given thing, and what state it is in right now.

## A.2 A note on language

The pack calls these Pool 1 and Pool 2. That language implied two symmetric annual allocations sitting side by side in one wallet. Under the current model they are not symmetric and they are not both in the wallet, so the pool language now misleads. This workflow uses:

| Old | New | What it is |
|---|---|---|
| Pool 1 | **Flexi** | The employee's own CTC money, per head, annual, in the wallet |
| Pool 2 | **Reward** | An employer grant to a named employee, per grant, rolling clock, in the wallet |
| Pool 2 | **Engagement budget** | The employer's own budget for programmes and events, collective, outside the wallet |

Logged as decision D-000 in `DECISIONS.md`, confidence PROPOSED.

## A.3 IN scope

- Flexi entitlement. How a flexi balance comes into existence from a batch payroll feed, its freshness, its effective dating, and how joiners, movers and leavers change it.
- Reward grant lifecycle. Who grants, on what authority, what the grant record carries, and how it is revoked, corrected or reported.
- Balance structure. Flexi per head sub balances, reward per grant balances, and the rule that value never crosses between the two.
- Entitlement side eligibility. Whether a given rupee may pay for a given thing.
- Priority and split. Which balance pays first when more than one could, and how one booking is split across several.
- Consumption lifecycle in business terms. Reserve, confirm, deliver, consume, and what each means for what the employee can still spend.
- Reversals. Cancellation, no show, partial delivery, make good, supplier cancel, and who bears each cost.
- Expiry under two regimes. The flexi annual sweep and the reward rolling clock, including warnings, freeze windows and the return path.
- The urgency signal. The fields the engine exposes about unused value and time remaining.
- Configurability. Which rules an employer may change, at what scope, and what each costs to make configurable.
- Leakage and abuse. What the logic prevents, what it only detects, what it cannot stop.
- The ops exception model. What lands on a queue rather than failing silently.
- The metrics the engine emits, with denominators.

## A.4 OUT of scope

| Out | Owner | Why |
|---|---|---|
| Chart of accounts, posting rules, schema, hash chains | Engineering design workflow | This workflow decides the rules, that one encodes them |
| API endpoints, request and response schemas, OpenAPI | Engineering design workflow | Same |
| UI screens, copy, visual design | Design | We define what must be shown, not how |
| Which SKUs a person may see | Catalogue, T3 | That is access side eligibility. We own entitlement side |
| The booking state machine itself | Booking, T4 | We consume its events and define their money effect |
| Supplier rate cards, payment cycles, payables scheduling | Settlement, T9 | We record what was consumed, they decide when to pay |
| Recommendation ranking | Intelligence, T5 | We emit signals, they decide what to do with them |
| Tax opinions and legal positions | Tax counsel | We produce the fact pattern and the questions, never the answer |
| **The employer engagement budget** | Separate specification | How it is committed, drawn down against programmes and reported is its own module. We define only the seam where a reward is carved out of it |

## A.5 The five boundary seams

### Seam 1. Wallet and catalogue, on eligibility

**Crosses inbound:** SKU identity, its head and reward eligibility tags, unit type (slot, membership, event, voucher per wp-112), price, and geo availability.
**Crosses outbound:** whether this employee's balances can cover it, and the split preview.
**Who owns what:** the catalogue owns **visibility**, whether a person may see a SKU. The wallet owns **affordability**, whether their value may pay for it.
**The rule that resolves disputes:** a SKU may be visible and unaffordable. A SKU must never be affordable and invisible, because that is money the employee holds and cannot reach.

### Seam 2. Wallet and booking, on reservations and reversals

**Crosses inbound:** booking events with a booking reference. Requested, held, confirmed, delivered, settled, cancelled, failed, no show.
**Crosses outbound:** reservation accepted or refused with a reason code, and auto release notifications.
**Who owns what:** booking owns the state machine. The wallet owns what each transition does to money, and may refuse a reservation. Booking must handle refusal.
**The rule that resolves disputes:** the wallet never changes a booking's state. When a reservation times out the wallet releases the value and tells booking, it does not cancel the booking on booking's behalf.

### Seam 3. Wallet and settlement, on merchant of record

**Crosses outbound:** consumed value, grouped by supplier, with tax fields present but unfilled.
**Crosses inbound:** settlement confirmation, and disputes that reopen a consumed record.
**Who owns what:** settlement owns the payment cycle. The wallet owns the record of what was consumed, against whom, and from which balance.
**The known gap:** merchant of record for a flexi purchase invoiced to an employer is unresolved (wp-115, wp-140). The wallet carries tax treatment as **metadata on a consumption record, never as logic inside the rules**. Every place the answer changes behaviour gets flagged, not guessed.

### Seam 4. Wallet and intelligence, on signals

**Crosses outbound:** the urgency signal (unused amount, days remaining, per head and per grant), and the full event log of every state change on every balance.
**Crosses inbound:** nothing. The wallet does not take instruction from intelligence.
**Who owns what:** the wallet owns the fact. T5 owns whether to act on it. The wallet never ranks and never decides what to show.
**Carried from wp-113:** log every event from day one even though nothing consumes it in v1. Without the log from launch there is no training data later and the intelligence layer stays rules based forever.

### Seam 5. Wallet and engagement budget, on reward grants. NEW

This is the seam created by the change to the model, so it gets the most detail.

**What the wallet requires at the moment of a grant.** A grant that arrives without all of these is rejected, not accepted and queued.

| Field | Mandatory | Note |
|---|---|---|
| Grant id | Yes | Idempotency key. A retried grant must not double credit |
| Employer id | Yes | Tenant isolation |
| Employee id | Yes | Must resolve against the current feed. See K10 for who does not |
| Amount and currency | Yes | INR only |
| Earmark | No | Null means fungible across the catalogue, which is the default |
| Grantor identity | Yes | A person or a rule. Needed for revocation authority and for audit |
| Grant reason code | Yes | Feeds the employee notification and the employer report |
| Approval state | Yes | The wallet accepts only approved grants. It does not run the approval |
| Budget authority reference | Yes | Proof the engagement budget module has already reserved this money |
| Expiry clock start | Yes | Usually the grant timestamp, but a festival grant may start later |
| Tax treatment flag | Yes, value TBD | Pending R-B. Present from day one even while empty |

**What the wallet sends back.** Consumed, expired and returned, revoked, each with amount, timestamp and grant id.

**Who owns the budget check.** PROPOSED: the engagement budget module owns it. The wallet refuses any grant not carrying a valid budget authority reference, and never checks a budget itself.

**Defence of that position.** If the wallet ran the check it would need the full engagement budget model, which is explicitly out of scope, and two systems would both believe they own the same money. Refusing an unauthorised grant is cheap. Owning a budget we cannot see is not.

**Open at this seam:** what happens to the budget when a partially consumed grant is revoked or expires. Logged in `OPEN-QUESTIONS.md`.

## A.6 The eight hard constraints, restated in my own words

1. **Closed loop.** Value can only ever be spent inside our catalogue. There is no route out to cash, to a bank account, to another person, or to a third party. This has to be true because no such route was ever built, not because a setting says false. The moment it becomes cashable it is a different regulated product. (wp-032)
2. **No breakage, no float.** Unused flexi goes back to the employer at year end and gets taxed to the employee. Unused reward value goes back to the employer and we tell them we failed to get it used. Neither is ever income for us. The return path is designed first, not bolted on. (wp-033, wp-092, wp-130 rule 2)
3. **No payment screen for wallet value.** The employee never confirms a price, never checks out, never tops up their own wallet with pool value. A checkout turns a benefit into a purchase. (wp-042)
4. **No card, no instrument.** Nothing we build may look like issuing stored value to the employee as a thing they hold. (wp-002)
5. **Ambiguity releases, it never consumes.** A no show is us failing to deliver, not the employee making a claim. When we cannot tell what happened, the value goes back to available. (wp-111)
6. **Batch is normal, API is a bonus.** Entitlement arrives as a file on a schedule. Stale data is the ordinary case. Every balance carries an as of timestamp and a freshness state, and every surface has to say something honest when the data is old. (wp-085)
7. **Two fungibility classes, no crossing.** Flexi value cannot move between heads, because each head has its own tax rule. Reward value is spendable across the catalogue by default. Value never moves between a flexi head and a reward, in either direction. (wp-010, wp-021)
8. **The denominator is everyone eligible.** Any number this engine emits about usage is divided by every eligible employee, never by active users. (wp-130 rule 1)

## A.7 Supersessions and conflicts with the pack

| Record | Status | What changed |
|---|---|---|
| wp-030 | **Superseded in part** | The employer no longer funds a services wallet per employee. It funds an engagement budget, from which monetary rewards are granted into wallets. The flexi half of wp-030 stands |
| wp-111 | **Superseded in part** | "Pool 2 from employer config by grade band, with effective dates" no longer exists. Rewards are granted events, not calculated entitlements. Everything wp-111 says about flexi, ledger states and reversals stands |
| wp-023 | **Superseded** | "Everything in Pool 2 works from launch" through the wallet is no longer the model. Programmes, camps, events, EAP and family support are bought by the employer from the engagement budget and never touch a wallet |
| wp-031 | **Weakened** | "The depleting balance is the ROI report" still holds for flexi and rewards. It does not hold for the engagement budget, which no longer depletes per employee. The employer proof story needs a second mechanism for that budget. Flagged, not solved here |
| wp-090 | **Clarified, not changed** | Programme revenue at roughly 30 percent margin is now unambiguously an employer side transaction outside the wallet. The revenue is unchanged, the mechanism is cleaner |

All four superseded or weakened records carry confidence `proposed` in the pack, so overriding them is permitted. **The context pack itself now needs updating.** Logged in `OPEN-QUESTIONS.md` for the product owner.

---

# PART B — DECISION INVENTORY

78 decisions across 13 groups.

**Answered by** column: `R-A` to `R-E` are the Phase 1 research streams. `B-A` to `B-E` are the Phase 2 benchmarks. `PO` is a product owner judgement call. A named role means it cannot be settled inside this workflow.

**Pri:** P0 blocks the Phase 4 spec. P1 is needed for launch. P2 can wait.

## A. Funding and instrument

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| A1 | Is flexi real prefunded money, or an entitlement to spend that settles through payroll after the fact? The pack never says, and the two are different products | Prefunded by employer / spend then payroll adjusts / hybrid by head | **Highest.** Changes settlement, tax and what we promise the employee | R-B, R-C, finance | P0 |
| A2 | Is a reward prefunded at grant, or invoiced in arrears once consumed? | Prefunded / arrears / prefunded above a threshold | High. Determines working capital and credit risk | finance, R-A | P0 |
| A3 | Do we ever hold employee money at any moment? | Never / transiently | High. wp-092 says no float. If the answer is ever yes, that is a conflict to escalate | R-A | P0 |
| A4 | What exactly are we promising when we show a balance? Answer separately for flexi and reward | A right to book / a reserved sum / an estimate | High. This is the trust contract and it survives into copy and contracts | PO | P0 |
| A5 | What happens if the engagement budget is exhausted at the moment of granting? | Reject grant / accept and queue / allow overdraft with approval | Medium. Replaces the old funds short of config problem | PO | P1 |
| A6 | Is a granted but unconsumed reward a liability we carry, and from what moment? | From grant / from consumption / never, employer carries it | High. Accounting treatment and the arrears question hang off it | finance | P0 |
| A7 | Do prefunded balances age past 365 days? *Added Phase 1 from R-A* | Never prefund / cap the clock at 365 days / accept the risk | High. Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii) excludes an advance for services from "deposit" only if appropriated within 365 days. A rolling reward clock or an unspent flexi year sits the wrong side of it. Only bites if we prefund | finance, counsel | P0 |
| A8 | Who contracts the supplier: WorkPerks as principal, or WorkPerks as agent for the employer? *Added Phase 1 from R-A and R-B* | Principal / agent / varies by category | **Highest.** s.17(1)(f) makes it a tax question, R-A enforcement points E4 and E5 make it the closed loop question. The wallet cannot enforce it, only record it | PO, counsel, commercial | P0 |

## B. Flexi entitlement

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| B1 | Source of truth for flexi, and what happens when the feed is silent | Payroll only / payroll plus employer override / last known good | High. Silence is the normal failure mode in batch | R-D | P0 |
| B2 | Freshness states, and what each surface shows in each | Two states / three / four with a hard cutoff | Medium. Constraint 6 makes this unavoidable | PO, B-A | P0 |
| B3 | Proration for a mid year joiner on flexi. *The equivalent reward question is now collapsed, rewards are granted not allocated* | Full year / pro rata by month / whatever payroll says | Medium | R-D | P1 |
| B4 | Grade change mid cycle. *Old Pool 2 form collapsed.* Now only matters if the declaration changes | Follow payroll / freeze until next cycle | Low to medium | R-D | P1 |
| B5 | Leaver. Freeze point, active reservations, confirmed future bookings. Answer separately for flexi and for an unspent reward | Freeze at event / at last working day / honour confirmed bookings | High. Gets emotive and it is visible to the employer | PO | P0 |
| B6 | A restated payroll file that lowers an amount already spent | Never claw back / claw back from remaining / exception queue | High. Constraint 2 and basic fairness collide here | PO | P0 |
| B7 | An employee missing from a feed who still holds a balance | Freeze / keep live for N cycles / exception queue | Medium. Common in practice | PO | P1 |
| B8 | Payroll and HRMS disagree | Payroll wins for entitlement, HRMS for cohort, mismatches queue | Medium. wp-080 already leans this way | PO | P1 |

## C. Balance structure

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| C1 | Flexi sub balance granularity | Per head / per category / per tax rule | High. Constraint 7 depends on getting this right | R-B | P0 |
| C2 | Where movement between flexi heads is prevented | Structural, no such operation exists / validated at the rule layer | High. Constraint 7 | PO | P0 |
| C3 | Reward balance structure. Per grant, or one pooled reward balance | Per grant / pooled / pooled with per grant expiry metadata | High. Rolling expiry only works cleanly per grant | PO, B-A | P0 |
| C4 | An earmarked reward. What the earmark scopes to, and whether it can be widened later | Category / head / SKU set. Widenable by employer, or never | Medium | PO | P1 |
| C5 | Can one booking draw on a flexi head and a reward together? | Yes / no / yes but never within one tax head | High. R-B leans strongly against: two perquisite entries with different valuation bases, possibly two GST recipients, and the split changes the Sl. No. 4 cliff calculation | R-B | P0 |
| C6 | Does the wallet track the Rule 15(5)(a) Table IV Sl. No. 4 aggregate per employee per tax year, including household bookings, against the Rs 14,999 cliff? *Added Phase 1 from R-B* | Yes / no / only once counsel confirms Sl. No. 4 applies | High. A hard requirement whichever way Q-01 lands, because the cliff aggregates across all grants and across the household. Without it nobody can be warned before they cross it | PO | P0 |
| C7 | Where is category eligibility enforced: at issuance, at booking, or at consumption? *Added Phase 2 from B-A* | Issuance / booking / consumption / layered | High. Pluxee and Zaggle both enforce at point of spend through payment network routing. We have no card, so that mechanism does not exist for us and no comparator documents an alternative. C4 and the flexi head restrictions both sit on top of this | PO | P0 |

## D. Priority and split

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| D1 | Priority across flexi heads and reward grants. The pack proposed flexi first because it is the employee's money and it expires. That reasoning is now incomplete, since a reward can expire sooner | Flexi always first / soonest expiry first / soonest expiry subject to tax efficiency / employer configurable | High. This is the core of the engine | R-B, B-E | P0 |
| D2 | A single booking drawing on more than one balance | Allowed / blocked / allowed within a class only | High | PO | P0 |
| D3 | The employee funded remainder when a booking exceeds wallet value | Marketplace leg outside the wallet / block the booking | Medium. wp-090 gives the commission context, do not redesign it | PO | P1 |
| D4 | Partial affordability. Block, or allow a top up leg | Block / allow / allow above a floor | Medium. Touches constraint 3, an employee paying is a payment screen | PO | P0 |
| D5 | Rounding, minimums, and residual few rupees | Round to rupee / carry paise / sweep residuals | Low, but it produces endless small breaks if ignored | PO | P1 |
| D6 | Does the employee get to override the spending order? | No / yes / yes with a warning | Medium. Spending order can carry a tax consequence they will not understand | PO, R-B | P1 |

## E. Consumption lifecycle

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| E1 | At what moment does value stop being available to spend elsewhere | At request / at reservation / at supplier confirmation | High. Determines how often an employee is told no | B-C | P0 |
| E2 | How long a reservation survives before auto release, by supplier confirmation channel. Most suppliers at launch confirm by portal, WhatsApp or email (wp-112) | One TTL / per channel TTL / per supplier TTL | High. No number exists in the pack. B-C is the only real evidence | B-C | P0 |
| E3 | A supplier confirms after the reservation already auto released | Re reserve if available / honour and go negative / reject and make good | High. Will happen constantly with manual channels | PO, B-C | P0 |
| E4 | Recurring commitments such as a monthly gym membership against an annual balance | Reserve the full term / reserve month by month / reserve term and release on cancellation | High. Gym is the biggest head (wp-021) and the biggest supplier concentration (wp-056) | PO, B-A | P0 |
| E5 | Multi session packs where only part is delivered | Consume per session / consume up front / consume up front with pro rata release | High | B-B | P0 |
| E6 | What counts as proof of delivery before value is consumed | Supplier confirmation / employee check in code / either / both | High. Determines leakage exposure in J2 | PO | P0 |

## F. Reversals

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| F1 | Cancellation windows, and who bears the cost in each | Free window then supplier terms / we absorb / employee loses value | High. wp-075 says we do not squeeze suppliers, so absorbing has a real cost | B-B, PO | P0 |
| F2 | No show. Constraint 5 sets the default to release, so define the exceptions | No exceptions / supplier compensated by us / repeat offender rule | Medium to high. An open door to abuse if there is no repeat rule | PO | P0 |
| F3 | Quality make good and automatic re issue (wp-112) | Automatic within a window / ops discretion / employee request | Medium | PO | P1 |
| F4 | A refund landing after the year end sweep | Return to employer / reissue into the new year / cash to employee, which constraint 1 forbids | High. Genuinely ugly, and it will happen | R-B, PO | P0 |
| F5 | Supplier cancels after value was consumed | Full release plus make good / release only | Medium | PO | P1 |
| F6 | Duplicate bookings | Detect and block / allow and reconcile | Low to medium | PO | P2 |

## G. Expiry, two regimes

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| G1 | Flexi sweep timing, and whether a freeze window is needed before the year boundary | Hard cutoff / freeze new bookings N days before / no freeze | High | R-B, R-D | P0 |
| G2 | Reward expiry. Clock length from grant, whether it varies by amount or grantor, and how the return is reported as our miss | Fixed clock / configurable per employer / per grant | High. New under this model | PO, B-A | P0 |
| G3 | Advance warning cadence, separately for an annual boundary and a rolling clock. A reward granted in week one and one granted in week forty cannot share a reminder calendar | Fixed offsets / percentage of clock / value weighted | Medium to high. This is the utilisation lever | PO, B-A | P0 |
| G4 | Rollover. Allowed or not, separately for flexi and rewards | Never / rewards only / configurable | High. Flexi rollover may not be ours to allow | R-B | P0 |
| G5 | A booking reserved before an expiry boundary and delivered after it | Honour / block reservations across the boundary / honour within a grace period | High. Both regimes | PO | P0 |
| G6 | How hard we may push urgency before it reads as pressure and costs trust | Cap per employee per period / no cap / employer configurable | Medium. Rewards sharpen this, the employer is watching | PO | P1 |
| G7 | A reward and a flexi head expiring in the same week where only one can be used | Recommend by value / by tax efficiency / tell the employee and let them choose | Medium | PO | P1 |

## H. Configurability and governance

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| H1 | Which rules an employer may change, which are fixed, which vary by category | The full matrix | **High.** This is the enterprise product surface and the main driver of build cost | PO | P0 |
| H2 | Who may adjust a balance by hand, and under what authority | Nobody / ops with approval / ops within a limit | High. Every manual adjustment is a closed loop risk | PO | P0 |
| H3 | What approval and audit a manual adjustment requires | Two person rule / single with audit / threshold based | Medium | PO | P1 |
| H4 | Which exceptions land on an ops queue rather than failing silently | The full list | High. Ops load at launch is real, most suppliers confirm manually | PO | P0 |

## I. Signals and reporting

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| I1 | The urgency signal. Fields, refresh cadence, consumers | Minimal set / rich set | High. Highest leverage output of the engine, given wp-013 and wp-063 | PO | P0 |
| I2 | The utilisation denominator | Everyone eligible, per wp-130 rule 1 | Low, it is already settled. Restate and enforce | wp-130 | P0 |
| I3 | The unused as our miss report | Per employer / per pool / per grant | Medium. wp-033 requires it exists | PO | P1 |
| I4 | What the employee is told about what the employer can see | Full disclosure / summary only / nothing | High. Health linked consumption is sensitive personal data | R-E, PO | P0 |

## J. Integrity

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| J1 | Every point where closed loop is enforced | The full enumeration | **Highest.** Constraint 1 | R-A | P0 |
| J2 | Leakage and abuse vectors. Leaver keeps a membership, family use, resale, supplier confirms a delivery that did not happen | Prevent / detect / accept | High | PO | P0 |
| J3 | Two bookings racing one balance | Serialise per balance / optimistic with retry | Medium. Engineering will need the rule, not the mechanism | PO | P1 |

## K. Reward grant lifecycle. NEW, no coverage in the pack

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| K1 | Who may grant | Manager / HR only / peer nomination / automated rule such as a service anniversary | High | B-A, PO | P0 |
| K2 | Approval. Which grants need a second signature, on what threshold | None / value threshold / always | Medium | B-A, PO | P1 |
| K3 | Budget authority. Central budget, per grantor allowance, or both | Central / per grantor / both | Medium. Seam 5 puts the check on the budget module | PO | P1 |
| K4 | The grant record. Mandatory fields | See seam 5 table | High. Missing fields at grant cannot be recovered later | PO | P0 |
| K5 | Revocation. Can a grant be withdrawn before it is spent, by whom, on what grounds, and what the employee is told | Never / within a window / anytime before consumption | High. Withdrawing a visible reward is a trust event | PO | P0 |
| K6 | Correction. Wrong amount, after the employee has seen it | Adjust down / cancel and reissue / never reduce | High | PO | P0 |
| K7 | Notification. When the employee is told, and what if they never open it | On grant / on grant plus reminders / employer controlled | Medium. Directly affects utilisation | PO | P1 |
| K8 | Bulk grants. A festival award to thousands at once. Rate, failure handling, partial success | All or nothing / partial with report | Medium. Predictable and seasonal | PO | P1 |
| K9 | Tax reporting at grant. Who tells payroll, when, in what form | At grant / at consumption / periodic file | **Highest in this group.** Depends entirely on R-B | R-B, payroll | P0 |
| K10 | A grant to someone not in the current feed, or who has just left | Reject / hold pending feed / allow with exception | Medium | PO | P1 |

## L. Employee trust and transparency. Added in Phase 0

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| L1 | Can the employee see why a balance changed? A plain language history | Full history / summary / balance only | Medium to high. The whole model asks them to trust a number they cannot verify | PO, B-A | P0 |
| L2 | Dispute. The employee says they were not served, or did not book it. Who arbitrates and what happens to the value while it is open | Release pending / hold pending / consume and refund later | High. Constraint 5 leans toward release | PO | P0 |
| L3 | Can HR or a manager see an individual's balance and consumption? Gym visits, doctor appointments and therapy are sensitive personal data (wp-115) | Aggregate only / individual balance but not consumption / full | **High.** A DPDP and a trust question at once | R-E | P0 |
| L4 | How long consumption history is retained and visible | Retention aligned to DPDP / employee controlled / fixed | Medium | R-E | P1 |
| L5 | Does the employee see the employer's view of their unused value? | Yes / no | Medium. Honest, but it can read as surveillance | PO | P2 |
| L6 | Is WorkPerks a Data Fiduciary or a Data Processor in the employer, platform, employee triangle? *Added Phase 1 from R-A* | Fiduciary / processor / joint / varies by data class | High. No rule allocates it. Decides who owes the notice, who answers a section 11 request, and who carries penalty exposure. Blocks L3 and I4 | counsel | P0 |
| L7 | How does the DPDP section 8(7) erasure right coexist with the immutable event log required by wp-113 and Seam 4? *Added Phase 1 from R-A* | Erase then re-anchor / pseudonymise in place / retain under a legal obligation exemption / accept the conflict | High. A direct conflict between two things this project has already committed to. No source reconciles them | counsel, Platform Architecture | P0 |

## M. Boundary and operational realities. Added in Phase 0

| ID | Decision | Options | Blast radius | Answered by | Pri |
|---|---|---|---|---|---|
| M1 | Price changes between reservation and delivery. Who absorbs it | We absorb / re reserve the difference / supplier honours the reserved price | High. Guaranteed to happen with manual suppliers | PO | P0 |
| M2 | A SKU priced in units rather than rupees, such as a ten class pack (wp-112 unit types) | Convert to rupees at reservation / hold units / both | High. The wallet is denominated in rupees, the catalogue is not always | PO | P0 |
| M3 | The employee holds value but nothing in their category is bookable in their city | Show and explain / hide / offer an alternative head | Medium to high. Geo is a real constraint (wp-021) and it produces unusable balances | PO | P1 |
| M4 | Can a booking be for a family member, and does it draw on the employee's balance? | Never / reward only / per head per tax rule | High. Several flexi heads are employee specific for tax, and the pack lists family support in the engagement budget | R-B | P0 |
| M5 | Employee moves between employers inside the same group | Transfer balance / freeze and regrant / treat as leaver plus joiner | Medium. Bajaj group makes this likely | PO | P1 |
| M6 | A leaver who returns | Restore / fresh start | Low to medium | PO | P2 |
| M7 | Sandbox or trial mode. An employer piloting with real people and unreal money | Separate tenant / flagged balances / no sandbox | Medium. Pilot is Phase 0 of the roadmap (wp-100), so this arrives early | PO | P1 |
| M8 | Can available balance ever go negative? | Never / only via ops adjustment / yes on price change | High. Answering never forces M1 and E3 to be solved properly | PO | P0 |

---

# SUMMARY FOR CHECKPOINT 0

**84 decisions. 45 are P0** and block the Phase 4 spec. *(Phase 0 produced 78. Phase 1 research added A7, A8, C6, L6, L7. Phase 2 benchmarking added C7. All six are P0. See `01-research-findings.md` section 5 and `02-benchmark-matrix.md` section 6.)*

**Where they get answered:** 34 are product owner judgement calls I can take with you. 18 need Phase 1 research. 12 need Phase 2 benchmarking. 8 need a named person outside this workflow: finance on A1, A2, A6, tax counsel via R-B on K9 and F4, payroll on K9, product owner on the pack update.

**The three that worry me most:**

1. **A1, is flexi real money.** Everything downstream is provisional until this is answered, and the pack does not address it anywhere.
2. **K9 with R-B, when a reward is taxed.** If a reward is taxed at grant, an unspent reward is a tax bill for value the employee never received. That is worse than the flexi sweep and it would reshape G2, G3, K5 and possibly the fungible default.
3. **H1, the configurability matrix.** Not intellectually hard, but it is the single biggest driver of build cost and it is currently undefined everywhere.

**What I added beyond your seed:** thirteen decisions, in groups L and M, plus A6, C5, D6 and G7. The ones I would most want kept are L3 (who can see an employee's health linked consumption), M2 (SKUs priced in units not rupees) and M8 (can a balance go negative), because each one silently breaks a later phase if it is not settled now.
