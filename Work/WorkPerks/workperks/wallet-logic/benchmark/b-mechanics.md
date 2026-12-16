# B — MECHANICS BENCHMARK

WorkPerks Wallet Utilisation Logic. Phase 2 benchmark, stream B-C / B-E (reserve, consume, reverse, and multi-bucket priority).
Agent A5. Evidence only. No design recommendation is made anywhere in this document.

Confidence labels used throughout: **SOURCED** (from the named party's own published material), **DERIVED** (arithmetic or inference from a sourced figure, shown), **ASSUMPTION** (a planning number, not evidence). Per wp-150 and the brief's hard rules, nothing here is invented. Where nothing documented could be found, that is stated and the section moves on.

---

## 1. EXECUTIVE ANSWER

- **Authorisation validity has real, well documented numbers, and they cluster around 7 days as the default with a 28-30 day extension for exactly our failure mode.** Stripe: 7 days default online, up to 30 days extended, 29 days 18 hours exact for Visa. PayU India: 7 days, auto-capture on day 7. Razorpay: 3 days, then auto-refund. Adyen: 28 days default (13 for Cartes Bancaires). The extended windows exist specifically for hotels, car rental and cruise lines, industries that "don't know the final amount at the time of authorisation" (Stripe's own words). That is our situation exactly. SOURCED, see section 2.
- **Capture after expiry is declined, not accepted at risk, everywhere it is documented.** Adyen: "Capture rejected by card scheme... capture expired... is final, you can't recapture it." The payments industry's answer to "supplier confirms late" is never silent overdraft, it is a hard stop requiring a fresh authorisation cycle. This is the strongest available evidence against decision E3's "honour and go negative" option, and it also speaks to M8. SOURCED.
- **The one real documented multi-bucket priority rule anywhere in scope is AWS's: soonest-to-expire first, then the credit with the fewest eligible uses (most restrictive first), then oldest. It is automatic, fully disclosed in public documentation, and the customer cannot override it.** No telco, airline or gift card system publishes a comparable rule with this precision. SOURCED, see section 3. This is the only strong direct evidence for D1 anywhere in this benchmark.
- **Split-tender, one transaction drawing on more than one balance, is the industry default wherever multiple balances exist at all.** AWS splits a single bill across multiple credits automatically. Gift card checkouts commonly combine a card balance with a second tender. This weighs toward D2 being technically unremarkable, though none of these systems carry WorkPerks' tax-driven objection to mixing flexi and reward in one booking (C5).
- **Unit-denominated balances that convert to money only at the moment of use are a solved, common pattern, not a WorkPerks invention.** ClassPass credits and cult.fit pack-days are both unit ledgers, not rupee ledgers; conversion happens at booking. Directly relevant to M2.
- **Cancellation and no-show practice across Indian booking businesses is consistent in shape though not in number: a short free window measured in minutes to hours, a fee or forfeiture beyond it, and where the supplier is at fault, a documented automatic refund.** Cult.fit, Fitpass, Practo, ClassPass and MakeMyTrip all publish specific windows. See section 4.

---

## 2. GROUP 1 — AUTHORISATION AND CAPTURE SEMANTICS

### 2.1 Authorisation validity windows, documented

| Network / PSP | Default validity | Extended validity | Extended for | Source |
|---|---|---|---|---|
| Stripe (online, most networks) | 7 days | up to 30 days | Visa: hotel, lodging, vehicle rental, cruise line at 30 days (29d 18h exact, buffer for clearing); other categories 30 days at +0.08% fee. Mastercard: 30 days all categories. Amex: 30 days, lodging and vehicle rental only. Discover: 30 days, transport/hospitality categories | [Stripe: Place an extended hold](https://docs.stripe.com/payments/extended-authorization) |
| Stripe (Terminal, in-person) | 2 days | up to 30 days | same network rules | [Stripe: Extended authorizations](https://docs.stripe.com/terminal/features/extended-authorizations) |
| PayU (India) | 7 days | not documented | Auto-capture triggers on day 7 by default if merchant takes no action; merchant can configure auto-cancel instead | [PayU: Pre-Authorize Payments](https://docs.payu.in/docs/auth-and-capture-pre-authorize-credit-card-payments) |
| Razorpay (India) | 3 days | not documented | Payments authorised but not captured within 3 days are auto-refunded within 5 working days. Late-authorised payments (network/technical delay) are polled for up to 3 days | [Razorpay: Late Payment Authorisations](https://razorpay.com/docs/payments/payments/late-authorisation/) |
| Adyen | 28 days (global schemes) / 13 days (Cartes Bancaires) | configurable by Adyen support, capped by scheme rules | Scheme-specific; hospitality can reach up to 120 days for certain Visa categories per Adyen's own guide | [Adyen: Adjust an authorisation](https://docs.adyen.com/online-payments/adjust-authorisation), [Adyen: Pre-authorisations and authorization adjustments guide](https://www.adyen.com/knowledge-hub/pre-authorizations-and-authorization-adjustments-for-developers) |
| Checkout.com | 7-10 days typical | up to 30 days (Mastercard), 14 days (Mada) | Mastercard: each incremental authorisation resets the 30-day clock. Visa: expiry cannot be extended | [Checkout.com: Adjust an estimated authorization](https://www.checkout.com/docs/payments/manage-payments/authorize-a-payment/adjust-an-estimated-authorization) |
| Visa (network-level, via Stripe's summary of Visa rules) | 7 days card-not-present, most MCCs | 30 days | Lodging, vehicle rental, cruise line by default; Visa's Extended Authorization Service (EAS) offers up to 30 days more broadly for an 0.08% fee | [Stripe: Extended authorization](https://docs.stripe.com/payments/extended-authorization) |
| Mastercard (network-level) | 7 days standard cited by third-party trade sources | 30 days most categories, 31 days for accommodation/vehicle rental | Trade-press synthesis, not Mastercard's own published rulebook text; treat as **DERIVED** not primary-sourced | [PayRequest: Visa vs Mastercard Pre-Authorisation](https://payrequest.io/blog/visa-vs-mastercard-pre-authorisation-hold-times) |

**Why the windows exist, in the documents' own words.** Stripe states plainly: "for many networks extended validity windows are only for cases where you don't know the final amount that you'll capture at the time of authorisation." That is the entire rationale, stated once, and it is the exact shape of our problem: a WhatsApp-confirmed supplier does not tell WorkPerks the final state of a booking inside the standard window. SOURCED.

This matters more than the specific day counts, per the brief. No card network's stated reasoning is "we trust merchants who confirm slowly." It is "we trust merchants whose *price*, not their *confirmation*, is unknown at authorisation time" (hotel mini-bar, car rental damage, restaurant tip). WorkPerks' problem is different in kind: our price is usually known at booking, what's unknown is whether the booking will be honoured at all, because the channel is a person checking WhatsApp. **No payments document anywhere in this search addresses a slow-confirmation problem as opposed to a slow-final-amount problem.** This is a real gap, flagged in section 6.

### 2.2 Partial capture and the remainder

Stripe's multicapture allows capturing a PaymentIntent multiple times, up to the authorised amount, useful for staged fulfilment (SOURCED, [Stripe: Capture a payment multiple times](https://docs.stripe.com/payments/multicapture)). The general and consistent behaviour across PSPs: any authorised amount not captured is released back to the cardholder when the authorisation expires or is voided; it does not sit in limbo indefinitely. (E5, M1)

### 2.3 Incremental authorisation

Adyen's authorisation adjustment: "Authorisation adjustment is currently available for Discover, Mastercard, Visa, and American Express. Support is ultimately up to the issuer," gated by merchant category code. Stated use case is explicitly hospitality: "At the checkout page of the hotel's website or app, the hotel pre-authorises payment of the room... and later adjusts for additional expenses like mini-bar charges." You cannot adjust to zero. SOURCED, [Adyen: Authorization adjustment](https://docs.adyen.com/online-payments/classic-integrations/modify-payments/adjust-authorisation).

Checkout.com adds a detail with direct relevance to M1: "for Mastercard, each incremental authorization you perform resets the 30-day expiry period," while "for Visa estimated authorizations, the expiry period cannot be extended." Two networks answer the same design question, raise the hold later, differently. SOURCED, [Checkout.com: Adjust an estimated authorization](https://www.checkout.com/docs/payments/manage-payments/authorize-a-payment/adjust-an-estimated-authorization).

### 2.4 Capture after expiry — our most likely failure mode

This is the single cleanest finding in Group 1. Adyen's own support documentation states the capture is **declined**, and calls it final: "Capture rejected by card scheme: raw error message from the scheme (capture expired)... Is final, you can't recapture it." Merchants must start a new authorisation-capture cycle. SOURCED, [Adyen: What is my capture expired?](https://help.adyen.com/knowledge/payments/captures/what-is-my-capture-expired).

Adyen separately warns that manual capture can technically still be attempted post-expiry on the merchant's side, but flags the consequences: "a failed capture, along with increased interchange fees, card scheme transaction fees, and a cardholder-initiated chargeback for 'No Authorization' or 'Late Presentment' reasons." In other words, an expired capture that is *forced through* is possible in principle but carries real financial risk and is explicitly discouraged, not a supported path. SOURCED, same source.

PayU's autonomous handling on day 7 (auto-capture or auto-cancel, merchant's choice) and Razorpay's autonomous handling on day 3 (auto-refund) both remove the question entirely: the PSP acts before expiry becomes a live problem, rather than defining an "accept at risk" state. SOURCED, [PayU](https://docs.payu.in/docs/auth-and-capture-pre-authorize-credit-card-payments), [Razorpay](https://razorpay.com/docs/payments/payments/late-authorisation/handle/).

**No source anywhere in this search describes "accept a late capture at risk" as a designed, named state.** The industry's answer is binary: capture inside the window, or start over. (E3)

### 2.5 Reversal: void versus refund, and why the distinction exists

"If a merchant voids a transaction, it means the payment authorization has been obtained, but the transaction has not yet settled... the funds never leave the customer's account." A refund, by contrast, only applies once a charge has been captured and settled; it reverses money that already moved. PayU's own documentation confirms the same split: VOID cancels an authorised-but-uncaptured transaction, and "the cancel function does not work for captured transactions" — captured transactions require a refund instead. SOURCED, [GR4VY: Refund vs. void](https://gr4vy.com/posts/refund-vs-void-key-differences-every-merchant-should-know/), [PayU: Actions for a Transaction](https://docs.payu.in/docs/actions-for-a-transaction).

The distinction exists purely because of *where money is in its lifecycle*, not because of intent or fault. This maps directly onto F5: the industry's line is drawn at "did money move," not at "who cancelled" or "was the service delivered." (F5)

### 2.6 Overcapture

Stripe publishes an exact table of how much more than the authorised amount can be captured without triggering a fresh authorisation, expressed as a percentage of the authorised amount, varying by card brand, country and merchant category:

| Category example | Card brand | Overcapture limit |
|---|---|---|
| Restaurants, fast food (US) | Visa | +30% |
| Restaurants, fast food (global) | Visa | +20% |
| Car rentals (global) | Visa | greater of +15% or +75 USD |
| Lodging, cruise lines (global) | Visa | +15% |
| All other categories (global, cardholder-initiated) | Visa | +15% |
| Restaurants (US) | Mastercard | +30% |
| Restaurants, drinking places (global) | Amex | +30% |
| Lodging, car rentals, retail (global) | Amex | +15% |

SOURCED, [Stripe: Overcapture](https://docs.stripe.com/payments/overcapture). Overcapture is capped, category-specific, and does not itself trigger a new network authorisation; beyond the cap, the merchant must run a fresh incremental authorisation. This is direct, numeric evidence that "capturing more than authorised" is a real, permitted, but *bounded* practice in the industries closest to our own price-uncertain problem (hospitality, car rental, food service). (M1, M8)

### 2.7 Delayed-capture industries as direct analogues

Hotels, car rental, cruise lines and restaurants recur across every source above as the standing exception cases for both extended authorisation and overcapture. All four share the trait Stripe names explicitly: the final amount is unknown at authorisation time. WorkPerks' variant of the same problem, confirmation itself is unknown, not the final amount, has no documented analogue anywhere searched. This gap is real and is restated in section 6.

---

## 3. GROUP 2 — MULTI-BUCKET PRIORITY CONSUMPTION

| System | Buckets it holds | Priority rule | Disclosed to user | Override allowed | Split across buckets allowed |
|---|---|---|---|---|---|
| AWS Billing (credits vs on-demand) | Multiple named credits, each with its own expiry date, eligible-service scope, and account/org scope | Documented three-step order: (1) soonest to expire, (2) fewest eligible services (most restrictive first), (3) oldest of remaining. Repeats per remaining charge until credits or usage are exhausted | Yes. Full worked example published in AWS's own docs | No. "Credits don't require customer selection to apply during the billing process. AWS will automatically apply eligible credits to applicable services" | Yes. One month's usage can be covered by several credits in sequence; a single large charge is drawn down by one credit, then the next, until exhausted |
| Delta Air Lines eCredits/vouchers | eCredits (from cancellations), Travel Vouchers (residual value from a prior exchange), gift cards | Not a stated priority algorithm; customer "selects or enters" credits at checkout. Multiple eCredits can be combined: 5 max on a new purchase, 2 max on a ticket change | Partially. The combination limits are published; the selection mechanism (automatic vs manual) is not specified in the source found | Not documented either way | Yes, up to the stated per-transaction cap (5 or 2 credits) |
| Gift card split tender (general e-commerce practice, e.g. Target combining store gift cards with a card) | Gift card balance(s) plus a second tender (credit/debit card) | "The balance on the gift card will be used first, the remainder will be charged to the other source of payment" — describes single-bucket-then-fallback, not a rule for *choosing among several* gift cards | Implicit at checkout, not published as a formal policy in the sources found | Not documented | Yes, explicitly designed for it. Some retailers cap the number of cards combinable (Target: up to 10) |
| Indian telco prepaid (Airtel, Jio, Vi) | Main balance, base-plan data, add-on data packs, promotional/talktime credits | Not found as a published, official rule from any of the three operators. Trade press (not the operators' own documentation) reports Vi consumes add-on data packs before the base plan, while Airtel consumes the base plan before add-on packs — i.e. the two largest Indian telcos apply **opposite** priority orders for the same bucket types. Treat this as **DERIVED**, weak sourcing, not an operator-published rule | Not documented publicly by the operators themselves | Not documented | Not documented as a per-transaction split; buckets are consumed sequentially over time, not blended within one use event |
| ClassPass credits | A single fungible credit balance per billing cycle, rolled-over credits included | Not a multi-bucket system in the technical sense: credits are fungible once purchased, no earmarked sub-buckets. Rollover cap equals next cycle's plan size | Yes, published in help centre | N/A, no buckets to choose between | N/A |

**What this section actually establishes.** Only one system in scope, AWS, publishes a real, precise, multi-bucket priority algorithm with disclosed logic and no user override. Every other system either has no documented rule (telcos), a simple two-tender fallback rather than a true priority order (gift cards), or is not actually a multi-bucket system once examined closely (ClassPass). **The AWS rule is the closest prior art that exists anywhere for D1, and it is thin: one company, one product, in a domain (cloud billing) far from consumer benefits.** SOURCED for AWS; everything else in the table is either DERIVED from weak secondary sources or explicitly marked not documented.

No source anywhere addresses "restricted versus unrestricted buckets in the same wallet" (C4) directly. AWS's "fewest eligible services first" step is the nearest conceptual cousin, that is, spend down the most-restricted (most-committed) value first, since it has the fewest places left to go, so it is more likely to expire unused if left for last. That is a real, sourced piece of reasoning transferable to a restricted-reward-versus-fungible-reward question, even though AWS never frames it in those terms. This is a genuine, if narrow, finding for C4.

**Rounding and residuals (D5).** Only Delta addresses this directly: a credit larger than the ticket price generates a *new* eCredit for the difference, i.e. the residual is carried forward as spendable value, not swept, not rounded away. SOURCED, [Delta: Certificates, eCredits & Gift Cards](https://www.delta.com/us/en/booking-information/ecredits-certificates-gift-cards). No source addresses paise-level residuals; that remains not documented publicly.

**Remainder when no combination covers the price (D3, D4).** AWS's answer is unambiguous but not directly transferable: once credits are exhausted, the customer is simply billed the remainder on their payment method, an automatic top-up, because AWS already holds a card on file. Gift card split tender shows the same shape, card as fallback tender. Neither system "blocks" the transaction; both fall through to a second, already-authorised payment source. WorkPerks has no card on file for the employee (wp-002), so this pattern does not transfer cleanly, it only establishes that *where* a fallback tender exists, blocking is not the industry default.

---

## 4. GROUP 3 — CANCELLATION, NO-SHOW AND PARTIAL DELIVERY

### 4.1 Cancellation and no-show, published policies

| Business | Free cancellation window | What happens inside it | What happens outside it / no-show | Repeat-offender rule | Source |
|---|---|---|---|---|---|
| cult.fit | Up to 60 minutes before class | No penalty | Membership deducted by one day per no-show. "Last Minute Dropout" waives the no-show if someone else takes the slot | Yes: 3 no-shows in a month blocks booking for that day plus the next 2 days, escalates on repeat | [cult.fit: No Show policy](https://support.cult.fit/support/solutions/articles/25000030016-what-is-the-no-show-policy-and-how-does-the-policy-work-) |
| Fitpass | 15 min before a gym workout, 90 min before a non-gym workout | Session not counted as used | Not explicitly quantified in the source found beyond "session counted as used" | Not documented | [Fitpass: Sweatiquette FAQ](https://fitpass.co.in/sweatiquette-faq) |
| ClassPass | 12 hours before start (or an earlier deadline set per class/venue) | Credits automatically returned, no charge | Late cancel: credits returned but a late-cancellation fee charged. No-show: credits returned, a (typically higher) missed-reservation fee charged. ClassPass may waive the fee at its discretion | Not documented as a formal repeat rule; fee escalation implied by "no-shows usually carry higher fees than late cancellations" | [ClassPass: reservation cancellation policy](https://help.classpass.com/hc/en-us/articles/207942743-What-is-the-reservation-cancellation-policy) |
| Practo | Up to 2 hours before appointment | Full refund | Cancel within 2 hours: ₹50 goes to the clinic, remainder refunded. No QR check-in within 72 hours of appointment: auto-marked Patient No Show, doctor receives ₹50 | Not documented | [Practo: Cancellation Policy](https://help.practo.com/practo-tab/cancellation-policy/) |
| Thyrocare | Before sample collection | Full refund eligible | After sample collection: no refund. Other cancellation scenarios: ₹100 deducted. Lab-side cancellation: full or partial refund offered, or re-collection | Not documented | Search-summarised from [Thyrocare: Cancellations & Refund Policy](https://www.thyrocare.com/cancellation) (page returned 403 on direct fetch; content taken from search-engine summary of the same page, lower confidence than a direct fetch) |
| MakeMyTrip (flights, Zero Cancellation add-on) | 24 hours before departure | 100% refund if booked via MMT site/app | Outside window or without the add-on: fare rules and airline cancellation policy apply; MMT convenience fee is never refundable | Not documented | [MakeMyTrip: Zero Cancellation](https://promos.makemytrip.com/zerocancel-mob-24032017.html) |
| Wellhub (Gympass) | Monthly: 3 business days before billing date. Annual: 24 hours before renewal, but commitment still runs to term end | No fee ever, "cancel at any time with no cancellation fees" | Monthly: charged for the next cycle if inside the window. Annual: cancellation takes effect only at the end of the 12-month term; no refunds or credits issued for the unused remainder | N/A, this is membership-level not session-level | [Wellhub: How does the Annual Subscription work?](https://helpcenter.gympass.com/en-us/articles/how-does-the-annual-subscription-work), [Wellhub: How to cancel your plan](https://helpcenter.gympass.com/en-us/articles/how-do-i-cancel-my-plan-or-a-family-members-plan) |
| Mindbody (platform, studio-configurable) | Studio-set; platform's own default is "late cancel always loses a class, not customisable" | N/A | Late cancel: always deducts a class from a prepaid package, by platform design. No-show: deducts a class by default but studios can turn this off | Not a platform rule; studio discretion, some layer on monetary fees (example found: $5 late cancel, $10 no-show) | [Mindbody: managing cancellations](https://support.mindbodyonline.com/s/article/Classes-Early-cancellations-late-cancellations-and-no-shows?language=en_US) |

### 4.2 Recurring memberships (E4)

Wellhub runs two structurally different products side by side, both fully published: a **monthly** plan that is billed and cancellable cycle to cycle (reserve-and-bill incrementally, closest analogue to "reserve month by month"), and an **annual** plan that is a genuine 12-month commitment, cancellable at will but the commitment "runs its course" regardless, with zero refund of the unused remainder. SOURCED. Fitness is the largest single head in WorkPerks' basket (wp-021, wp-056), and this is the one direct, named, structurally comparable precedent found for E4. It shows both options (reserve the full term vs reserve incrementally) exist as live, published commercial products, not that one is correct.

### 4.3 Class packs and multi-session (E5)

ClassPass: consumption is per-class, one credit per class attended, credits purchased and unused roll over into the next billing cycle up to the size of the next cycle's plan, but are entirely forfeited if the plan lapses or is cancelled. SOURCED, [ClassPass: Do my credits roll over?](https://help.classpass.com/hc/en-us/articles/209367426-Do-my-credits-roll-over). cult.fit: pack purchases are stated as non-refundable, non-transferable in the platform's own Terms of Use; secondary sources report conflicting practice for long-duration packs (some pro-rata refund with a deduction, unconfirmed against the primary terms). Mindbody: a late cancel or no-show always deducts one class from a prepaid package, described in Mindbody's own material as "not customizable by the studio." Consume-per-session-with-forfeiture-at-cycle-end is the pattern that recurs; a true pro-rata cash-back on a partially used pack was not found documented by any primary source.

### 4.4 Supplier cancels (F3)

Practo: when the doctor cancels, "a full refund of the paid consultation fee is done to the patient" — automatic, unconditional, sourced from Practo's own cancellation policy page. Thyrocare: when the lab cancels tests, "the patient can ask for refund... which shall be granted in full if all tests are cancelled or partial refund if some of the tests are cancelled," with re-collection offered as an alternative. Both show the same shape: supplier-side cancellation is unconditional in the customer's favour, no fee, no window, unlike customer-initiated cancellation which is windowed and can carry a fee.

### 4.5 Proof of delivery (E6)

A genuinely rich, well documented area:
- **QR check-in at the point of entry**, scanned by the customer, verified by staff or a reader: cult.fit gym entry, cult.fit class attendance (a fresh QR issued 20 minutes before class start, scannable only in a 15-minute window before the class begins), Fitpass gym/studio entry. SOURCED.
- **QR-triggered no-show determination for appointments**: Practo auto-marks "Patient No Show" if the QR is not scanned within 72 hours of the appointment slot, and this single event is what routes payment to the doctor versus back to the patient. SOURCED.
- **Layered anti-fraud verification beyond a bare QR code**: Fitpass's own terms reserve the right to use "QR-code verification, OTP authentication, photograph verification, facial verification, location verification, device verification." SOURCED, [Fitpass: Fair Use Policy](https://fitpass.co.in/fair-use-policy).
- **Facial recognition as an explicit fraud response to QR-sharing**: cult.fit's own engineering blog describes introducing facial-recognition attendance specifically because "QR codes can easily be shared with others." SOURCED, [cult.fit engineering blog: Minimizing Attendance Fraud Through Facial Recognition](https://blog.cult.fit/posts/facial-attendance).
- **Geofencing**: searched for specifically; no primary source confirms any of the named businesses use geofencing today. It appears only in generic third-party "how gyms could reduce fraud" articles, not in any company's own published material. Not documented publicly as a practice in current use by any named comparator.

---

## 5. SETTLED PRACTICE, SPLIT PRACTICE, NOBODY DOES IT

### Settled practice

- A short free-cancellation window (minutes to low hours) followed by a fee or forfeiture is universal across every booking business studied (cult.fit, Fitpass, ClassPass, Practo, MakeMyTrip). The exact minutes vary; the shape does not.
- Void (pre-settlement) and refund (post-settlement) are treated as structurally different operations by every PSP studied, gated purely by whether money has moved, not by intent or cause.
- Capturing against an expired authorisation is rejected outright by every payments document found. Nobody's documented practice is "accept it and reconcile later."
- Unit-denominated, non-cash balances that convert to money only at the point of consumption (ClassPass credits, cult.fit pack-days) are an established, working pattern, not a novelty WorkPerks would be inventing.
- Where a supplier is at fault for non-delivery (doctor cancels, lab cancels), the customer's money comes back automatically and without a fee, across every case found.

### Split practice

- Whether add-on/restricted value is consumed before or after the base/unrestricted balance is genuinely inconsistent even within the single closest domain analogy (Indian telcos): trade press reports Vi and Airtel run opposite orders for functionally similar bucket types. There is no industry consensus to cite.
- Annual up-front commitment versus incremental monthly billing for recurring memberships are both live, current, commercially successful models (Wellhub runs both simultaneously). Neither is "more standard."
- Whether unused pack value can ever convert back to cash or a pro-rata credit is inconsistent even between sources describing the same company (cult.fit): primary terms say never, secondary sources report exceptions for long packs. This should be read as unresolved even for the comparator, not just for us.
- Incremental authorisation behaviour on expiry differs by network: Mastercard resets the clock, Visa does not (Checkout.com's own documentation, section 2.3). Even within payments, "does raising the amount buy more time" has no single answer.

### Nobody does it

- **No payments document addresses a slow-*confirmation* problem, as opposed to a slow-*final-amount* problem.** Every extended-authorisation and incremental-authorisation rule in Group 1 exists because the merchant doesn't know the price yet, not because the merchant might be slow to say yes or no at all. WorkPerks' WhatsApp-confirmation scenario is structurally different from every documented case. **Reads as a trap, not an opportunity**: it means E2's channel-based TTL model has no borrowed number to lean on, and picking a TTL by analogy to hotel/car-rental windows would be borrowing a rationale that does not actually apply to us.
- **No system studied publishes a rule for splitting one transaction across balances that carry different legal or tax character** (our flexi-head-plus-reward problem, C5). AWS splits across credits with different *service* eligibility, not different *tax treatment*; gift cards split across tenders with no tax dimension at all. **Reads as an opportunity in the narrow sense that nobody has published a wrong answer to copy**, but a trap in the real sense: R-B's own finding (01-research-findings.md, section 2.4) is that this exact combination is tax-adverse, and there is no operational precedent anywhere to say how a mixed-bucket checkout should even be sequenced once the tax objection is accounted for.
- **No documented multi-bucket system anywhere in scope discloses its priority rule to the end user in a way the user is expected to read before transacting**, apart from AWS's after-the-fact billing console. Nobody puts "here is which of your balances will pay, and why" in front of a customer at the moment of spend. **Reads as an opportunity**: an employee who can see and understand the spending order before booking would be doing something none of these comparators do, and D6's "warn, don't just apply" option would be genuinely novel rather than merely borrowed.
- **Geofencing as an actually-deployed proof-of-delivery mechanism could not be confirmed for any named comparator.** It appears in industry commentary, never in a company's own published material. **Reads as a trap if assumed available**: it is not evidenced as proven at scale by anyone in this set, so treating it as a known-good E6 mechanism would be building on an assumption, not evidence.

---

## 6. DECISION MAPPING TABLE

| Decision ID | What the benchmark shows | Verdict |
|---|---|---|
| D1 | AWS's three-step rule (soonest expiry, then fewest eligible uses, then oldest) is the only precise, sourced multi-bucket priority algorithm found anywhere in scope. No benefits-adjacent system has anything comparable | PARTLY INFORM |
| D2 | Split-tender across balances is the default wherever multiple balances coexist (AWS, gift cards). No system found blocks it structurally | PARTLY INFORM |
| D3 | AWS and gift-card split-tender both fall through to an already-authorised second payment source rather than blocking; but WorkPerks has no card on file, so the pattern does not transfer directly | PARTLY INFORM |
| D4 | Same evidence as D3. Telco's "insufficient balance" response (deactivation, not top-up) is the nearest "block" analogue, and it points the opposite way from the e-commerce pattern | PARTLY INFORM |
| D5 | Only Delta addresses residuals directly: carry forward as a new voucher, never sweep, never round away. No paise/cents-level evidence found | PARTLY INFORM |
| D6 | AWS applies its priority order with zero customer selection, fully automatic. No system found lets the end user override a priority order in real time | PARTLY INFORM |
| E1 | Card-network practice makes the authorisation/hold the moment value becomes unavailable elsewhere, not the request and not the final confirmation. This is a structural analogy, not a direct answer, since WorkPerks has no card rail | PARTLY INFORM |
| E2 | Real numbers exist and are strong (7 days Stripe/PayU default, 3 days Razorpay, 28 days Adyen default, up to 30 days extended). The stated reasoning (unknown final amount) does not match WorkPerks' actual problem (unknown confirmation), which limits how directly the numbers transfer | PARTLY INFORM |
| E3 | Every PSP studied rejects capture-after-expiry outright; none documents "honour and go negative." This is the strongest, cleanest finding against that specific E3 option | PARTLY INFORM (strong lean against one option) |
| E4 | Wellhub runs both models (annual commitment vs monthly incremental) as live, named, published products. Direct, comparable evidence that both are viable business patterns | PARTLY INFORM |
| E5 | Consume-per-session with forfeiture at cycle/pack end is the dominant documented pattern (ClassPass, Mindbody). True pro-rata cash conversion of unused sessions was not found documented by any primary source | PARTLY INFORM |
| E6 | Rich evidence: QR check-in, QR-triggered no-show determination, layered verification (OTP, photo, facial, device, location) are all sourced from named comparators' own material. Facial recognition specifically documented as an anti-fraud escalation from bare QR | PARTLY INFORM |
| F1 | Consistent shape (short free window, fee or forfeiture beyond it) across six comparators with specific published numbers. The numbers themselves vary by business and do not point to one answer | PARTLY INFORM |
| F2 | cult.fit publishes a complete no-show and repeat-offender mechanism (day deduction, three-strikes booking block, escalation). This is the single most directly transferable F2 precedent in the whole benchmark | PARTLY INFORM (near-complete precedent for the option itself, not for WorkPerks' exact terms) |
| F3 | Practo and Thyrocare both document unconditional, automatic, fee-free customer remedy when the supplier is at fault. Consistent across both sources | PARTLY INFORM |
| F4 | No comparator addresses a refund landing after a hard annual sweep boundary. Not documented publicly anywhere searched | LEAVE OPEN |
| F5 | Practo's supplier-cancellation policy (full refund regardless of stage) and the void/refund distinction (section 2.5) together suggest industry default favours full release when the supplier is at fault, but no source addresses the specific "already consumed, then supplier cancels" sequence | PARTLY INFORM |
| F6 | No comparator addresses duplicate-booking detection or handling. Not documented publicly anywhere searched | LEAVE OPEN |
| C5 | No system studied splits one transaction across balances with different legal/tax character. AWS and gift cards split across balances with different *scope*, not different *tax treatment*. Directly relevant only insofar as it shows no precedent exists either way | PARTLY INFORM (thin) |
| G7 | AWS's expiry-first ordering is the one documented answer to "which of several time-limited things gets used" anywhere found, and it is fully automatic with no user choice, which is one of G7's three named options made concrete | PARTLY INFORM |
| M1 | Incremental authorisation (Adyen, Checkout.com) and capped overcapture (Stripe's percentage table) together show the payments industry's answer: raise the hold when possible, and where not possible, cap how much more can be captured before a fresh authorisation is required. Nobody's documented answer is "the merchant silently absorbs it" | PARTLY INFORM |
| M2 | ClassPass credits and cult.fit pack-days are both live, working unit-ledger systems that convert to money only at consumption. Strong, direct, current precedent for the mechanism itself | PARTLY INFORM (strong precedent for feasibility, not for the specific conversion rule WorkPerks should use) |
| M8 | Every PSP studied refuses to let a capture succeed past authorisation expiry; none documents an "at risk" or negative-balance state as a designed outcome. This is close to a direct answer for the payments domain, though WorkPerks' no-card, no-live-network context means it cannot be adopted as-is | PARTLY INFORM (strong lean toward "never negative, re-authorise instead") |

No decision in this set reaches full **RESOLVE**. The brief's own framing anticipated this: benchmarking supplies evidence and pattern, not an answer Phase 3 can adopt without a design choice on top of it.

---

## 7. WHAT REMAINS UNKNOWN

- **No documented case anywhere addresses a slow-confirmation problem as distinct from a slow-final-amount problem.** This is the gap that matters most for E2, and it means the borrowed authorisation-validity numbers (7-30 days) carry a rationale (unknown final amount) that does not describe WorkPerks' actual situation (unknown confirmation, known amount). Treat the numbers as an anchor for magnitude, not as evidence the reasoning transfers.
- **No system studied splits a single transaction across balances with different tax or legal character.** C5 remains without operational precedent in either direction.
- **Telco priority order between bucket types (main balance, base plan, add-on pack, promotional credit) has no official, operator-published rule.** What surfaced is trade-press observation, inconsistent between the two largest Indian operators, and should not be relied on as settled fact.
- **Geofencing as a deployed proof-of-delivery mechanism is unconfirmed for any named comparator.** It exists only in third-party commentary about the category, not in any company's own material.
- **Paise/cents-level residual handling (D5) has no documented precedent anywhere searched.** Only Delta's whole-unit voucher-carry-forward practice was found, which does not address sub-rupee amounts.
- **A refund arriving after a hard annual expiry/sweep boundary (F4) and duplicate-booking handling (F6) have no benchmark evidence at all.** These were searched for specifically and nothing surfaced in any of the three subject areas.
- **Mastercard's and Visa's own primary rulebooks were not directly accessible** (they sit behind network-member documentation, not public URLs). Every Visa/Mastercard number in section 2.1 is sourced through a PSP's own restatement of network rules (chiefly Stripe, Checkout.com, Adyen) or through trade-press synthesis explicitly flagged as such. Where this benchmark cites a number as SOURCED to Stripe or Adyen, that is a PSP's documentation of network behaviour, not the network's own primary text. Counsel or a payments specialist should treat this as a one-level-removed source if the exact figure ever becomes load-bearing.
- **Thyrocare's cancellation page could not be directly fetched (403 response)**; the figures used (before/after sample collection, ₹100 fee, ₹200-300 handling charge) come from a search-engine's summary of that page rather than a direct read. Lower confidence than the rest of section 4.1, flagged accordingly.
