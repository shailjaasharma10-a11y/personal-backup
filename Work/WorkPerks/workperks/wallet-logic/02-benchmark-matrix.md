# 02 — BENCHMARK SYNTHESIS

WorkPerks Wallet Utilisation Logic. Phase 2 of 8.
Two streams: B-A India recognition and FBP, B-B mechanics. Full files in `benchmark/`.
Status: awaiting Checkpoint 2 approval.

---

# 1. THE HEADLINE

**There is no precedent for the thing being built.** That is not a rhetorical flourish, it is the finding, and it arrives from two independent directions.

Every comparator studied is one of two shapes. **Prepaid and spend**: recognition platforms, Pluxee, Zaggle, gift cards. Or **claim and reimburse**: every Indian FBP administration module. Nothing sits in between. WorkPerks is a no card wallet that depletes per transaction, holds balances with different tax character, and has to choose between them at the moment of booking. No comparator in either benchmark runs that model.

This cuts both ways. It means there is very little to copy, so Phase 3 has to originate more than a benchmarking exercise normally leaves it. It also means two of the gaps are genuine product opportunities rather than things everyone already does.

---

# 2. THE FIVE FINDINGS THAT MATTER

## 2.1 The tax silence is now corroborated from three directions

**A4:** no Indian recognition platform anywhere publishes a tax position on reward grants. Not the taxable moment, not the payroll form, not a reporting cadence. Vantage Circle has 700+ clients and Empuls has the deepest published help centre found, and neither says anything.

**A5:** no system studied anywhere splits one transaction across balances with different legal or tax character. AWS splits across credits with different service scope. Gift cards split across tenders with no tax dimension at all.

**Phase 1, R-B:** the statutory verbs point in different directions and no circular, notification or decision addresses a closed loop, non cashable, employer reverting credit.

Three independent sources, one signal. **A4's reading is the right one and I agree with it: this is a trap, not a green light.** If the market leaders in Indian recognition spend have run points programmes at scale for years without publishing a tax answer, the likely explanation is not that the answer is obvious. It is that it is genuinely unsettled and every platform is quietly leaving it to the client's payroll team.

The consequence for us is uncomfortable but clear. There is nothing to copy on K9, and a stated position with counsel sign off would be differentiating rather than table stakes. It also raises the value of the counsel brief, which is now the single highest leverage thing in flight.

## 2.2 Category enforcement has to move, and that is a new constraint

Pluxee India and Zaggle both enforce category restrictions **at the point of spend, through payment network routing**. Merchant category codes decide what a card can buy.

WorkPerks has no card. So that mechanism is unavailable, and it is the mechanism both Indian incumbents rely on.

Enforcement therefore has to move to **issuance** (only grant value that is already restricted correctly) or to **booking** (check eligibility when the SKU is selected). Nobody documents catalogue side enforcement as a primary control, so there is no pattern to follow.

This is not in the decision inventory. Adding it as **C7**.

## 2.3 E2 finally has numbers, and they carry the wrong reason

For the first time there are real, sourced authorisation windows: Razorpay 3 days, Stripe 7 days default and 30 extended, PayU 7 days, Adyen 28 days default.

**But every one of those windows exists because the merchant does not know the final amount yet.** Hotels, car hire, fuel pumps. Our problem is the exact inverse: we know the amount precisely and we do not know whether the supplier will confirm, because they are answering on WhatsApp.

A5 flagged this rather than glossing it, which is the right call. **We can borrow the order of magnitude. We cannot borrow the rationale.** Anyone who later defends a TTL by pointing at Stripe's seven days will be citing a reason that does not apply to us.

## 2.4 Two decisions are close to settled against an option

**E3 and M8.** Every payment service provider studied rejects capture against an expired authorisation outright. Adyen's own words: the rejection is final and you cannot recapture. **Nobody, anywhere, documents "accept it and go negative" as a designed state.** That is the cleanest single finding in the mechanics benchmark and it points hard at: never negative, re-reserve instead.

**F2, no show.** cult.fit publishes a complete mechanism: one day deducted per no show, three no shows in a month blocks booking for that day plus two more, escalating on repeat, and a waiver if someone else takes the slot. That is the most directly transferable single policy in the entire benchmark, and it gives our constraint 5 the repeat offender rule it needs to not be an open door.

## 2.5 D1 has exactly one real precedent, and it is not from this industry

**AWS publishes a three step priority rule:** soonest to expire first, then fewest eligible services (most restricted first), then oldest of what remains. Fully automatic, no customer selection, with a worked example in its own documentation.

Two things make it more useful than it looks. The second step, most restricted first, is conceptually the same problem as our earmarked reward versus fungible reward question, and the reasoning transfers even though AWS never frames it that way: spend the value with the fewest remaining places to go, because it is likeliest to expire unused. And the first step, soonest expiry, is the answer Phase 1 already suspected once rewards gained rolling clocks.

Against that, the Indian telcos are no help at all. Trade press reports Vi consuming add on packs before the base plan and Airtel doing the opposite. **Two of the three largest Indian operators run opposite priority orders for the same bucket types**, and none of them publishes a rule. There is no consensus to cite.

---

# 3. THE TWO CLEAN OPPORTUNITIES

Most "nobody does it" findings are traps. Two of these are not.

**L1, a plain language history of why a balance changed.** No FBP platform and no recognition platform publishes one. A4's explanation is the good part: FBP was built as a once a year declaration form, because a salary structure election genuinely only changes a few times a year. **A flexi balance that depletes per booking is a different kind of object, and no FBP platform has ever had one.** Building this properly is not catching up, it is building something the category has had no reason to build.

**D6 and D1 disclosure.** No multi bucket system anywhere shows the user which balance will pay, and why, **before** they transact. AWS discloses after the fact in a billing console. Everyone else says nothing. Given that Phase 1 established spending order can cost an employee the entire Rs 15,000 nil band in one booking, showing the order before the booking is both novel and, on our facts, close to necessary.

---

# 4. SMALLER FINDINGS WORTH CARRYING

**Empuls is the only recognition platform with real published depth**, and it supplies most of what group K has. Revocation is Super Admin only, on named grounds, **blocked once any part of a grant has been redeemed**, with dual notification. Expiry reminders at 30, 7 and 1 days, the only concrete cadence figure in the whole benchmark. A complete grant record field list. Bulk grant by CSV plus attribute rules, though partial failure handling is undocumented even there.

**Points void on employee exit**, confirmed by Vantage Circle, with no severance grace window documented anywhere by anyone. Consistent with the leaver freeze at last working day that R-D found.

**Reward value is denominated in rupees or near enough.** Vantage Circle is exactly 1 point to 1 rupee. Zaggle and Pluxee denominate in rupees directly. Empuls allows a floating rate but **freezes it after first redemption to protect reporting integrity**, which is itself evidence that a floating rate is treated as a risk rather than a feature.

**This refines M2 in a way neither file says on its own.** The grant currency should be rupees. But ClassPass credits and cult.fit pack days are live, working unit ledgers that convert to money only at consumption. So the unit denomination problem is real, and it lives in **catalogue SKUs**, not in the reward balance. Those are two different problems that had been running together.

**Both recurring membership models are live.** Wellhub runs an annual commitment plan and a monthly incremental plan simultaneously, both published. Neither is best practice. E4 is a genuine choice, and it matters because fitness is the largest head in the plan.

**Supplier fault is unconditional everywhere.** Practo refunds in full when the doctor cancels. Thyrocare refunds in full or in part when the lab cancels, or offers re-collection. Across every case found, supplier side cancellation is fee free and windowless, unlike customer side cancellation which is windowed and can carry a fee. That asymmetry is settled practice and F3 and F5 should follow it.

**Proof of delivery is a rich, well documented area.** QR check in at entry, with cult.fit issuing a fresh code 20 minutes before class and accepting it only in a 15 minute window. Practo auto marking a no show if the QR is not scanned within 72 hours, and that single event routing the money. Fitpass reserving OTP, photograph, facial, location and device verification. cult.fit's own engineering blog describing a move to facial recognition **specifically because QR codes get shared**. Geofencing appears only in third party commentary and could not be confirmed as deployed by anyone, so it should not be assumed available.

**A third expiry option nobody had listed.** Pluxee moves unspent meal card value into a **less restricted internal wallet** at year end, rather than forfeiting it or returning it. Our G group options were sweep, return, or rollover. Downgrade to a less restricted balance is a fourth shape, and it is worth considering for rewards even if it cannot work for flexi, where the tax position is fixed at the due date.

**Indian FBP modules converge independently.** greytHR, Keka and Zoho Payroll all land on per component declaration inside an employer released window, revision until a lock date, unclaimed proof taxed in the final payroll run. Three unrelated vendors, same shape. That corroborates R-D and firms up group B without adding new mechanism.

---

# 5. DECISION IMPACT

| Effect | Count | Decisions |
|---|---|---|
| **RESOLVED** | 2 | C1 (per head sub balances are the market standard structure, though not the per tax rule refinement Phase 1 added), K1 (grantor types) |
| **PARTLY INFORMED** | 27 | B1, B3, B4, C2, C4, C5, D1 to D6, E1 to E6, F1, F2, F3, F5, G1, G3, G7, K2 to K8, M1, M2, M8 |
| **LEFT OPEN** | 9 | A5, B2, B5, F4, F6, G2, G4, K9, L1 |
| **NEW** | 1 | C7, where category eligibility is enforced |

**No decision reached full resolution on the mechanics side.** That is the expected outcome and both briefs anticipated it. Benchmarking supplies evidence and pattern. The choice is Phase 3's.

**The nine left open matter more than the count suggests.** Four of them (G2 reward expiry clock, G4 rollover, K9 tax reporting, A5 budget exhausted at grant) are all in the reward half of the model, which is the half the pack never specified. Two more (F4 refund after sweep, F6 duplicate bookings) have no comparator anywhere. And L1 is left open only because nobody does it, which is the opportunity above rather than a problem.

---

# 6. ONE DECISION ADDED

| ID | Decision | Why it must exist | Pri |
|---|---|---|---|
| **C7** | Where is category eligibility enforced: at issuance, at booking, or at consumption? | Pluxee and Zaggle both enforce at point of spend through payment network routing. WorkPerks has no card, so that mechanism does not exist for us and there is no documented alternative pattern. Earmarked rewards (C4) and flexi head restrictions both depend on this | P0 |

Inventory goes from 83 to 84. Full entry added to `00-scope-and-decisions.md`.

---

# 7. WHAT REMAINS UNKNOWN AFTER BOTH PHASES

Ranked by what it blocks.

| Unknown | Blocks | Can it be closed? |
|---|---|---|
| Is a reward taxed at grant or at consumption | Q-01, K9, G2, G3, K5 | **Counsel only.** Three research passes have now confirmed it cannot be closed from published material |
| What a typical Indian reward expiry clock actually is | G2 | Every platform says employer configurable, none discloses a default. Not closable by desk research. Needs a client conversation or a design choice |
| What happens when a grantor's budget is exhausted at the moment of granting | A5 | Complete silence across every platform studied. We originate this |
| What happens to the engagement budget when a partially consumed grant is revoked or expires | Seam 5, K5, G2 | No market answer. We originate it, with the engagement budget module |
| Whether a slow confirmation problem has any precedent | E2 | No. Every documented case is a slow amount problem. The numbers transfer, the reasoning does not |
| A refund landing after a hard annual boundary | F4 | No comparator addresses it. Counsel has the tax and GST limbs, the product limb is ours |
| Duplicate bookings, and paise level residuals | F6, D5 | No evidence anywhere. Small, but they will produce endless breaks if left |
| Whether any Indian platform holds an unpublished client only tax document | K9 | Only by asking them. Worth one sales conversation with Empuls or Vantage Circle |

Visa and Mastercard's own rulebooks were never directly reachable, so every authorisation figure routes through a payment service provider's restatement of them. Thyrocare's policy page returned an error and was read from a search summary. Both flagged in the source files.

---

# 8. RECOMMENDATION FOR CHECKPOINT 2

Phase 3 can start immediately. It does not need counsel, because the decisions counsel blocks are already labelled and will stay labelled.

Two things I would do alongside it.

**One sales conversation with Empuls or Vantage Circle.** A4 could not distinguish "has no such feature" from "does not document it" for five of the six recognition platforms. Thirty minutes with a sales engineer would close several K group unknowns and possibly the tax one, which is the only route left to it short of counsel.

**Decide C7 early.** It sits underneath C4, and both incumbents solve it with a mechanism we do not have. It is the kind of thing that is cheap now and structural later.

I will bring Phase 3 with a recommendation on all 84, a confidence label on each, and an explicit list of what I am choosing without evidence.
