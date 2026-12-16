# 04. WALLET UTILISATION LOGIC

WorkPerks Wallet Utilisation Logic. Phase 4 of 8. The specification.
Status: **awaiting Checkpoint 4 approval.**

---

## What this specification is

This is the complete rule set for the WorkPerks wallet: how value reaches an employee, what that value may be spent on, in what order it is spent, what happens when a booking goes wrong, and what happens when it is not spent at all. It implements every one of the 84 decisions in `03-decisions-resolved.md`, which is the register. Where the register resolved or recommended something, this document states it as the rule. Where the register deferred, this document writes the hole down with its named owner and does not fill it in.

## What this specification is not

It is not a ledger schema, a chart of accounts, a posting rule set, an API contract or a set of screens. Those belong to the engineering design workflow, to settlement and to design. It is not a booking state machine; it consumes booking's events and defines their money effect. It is not a catalogue; it decides affordability, never visibility. It is not a tax opinion; it carries tax treatment as metadata on a record and never as logic inside the rules. It does not decide the employer engagement budget, only the seam where a reward is carved out of it.

WorkPerks has no customers, no revenue and no live product. Every outcome described here is one this design is meant to make possible, not one anyone has experienced.

## Status and what it rests on

**Awaiting Checkpoint 4 approval.** Thirteen decisions in this specification are deferred to a named owner outside this workflow, and they are collected at the end under "What this specification does not decide". Twelve of those are the register's own deferred set; the thirteenth, L5, is this document's own addition, deferred to the product owner rather than to counsel, and it is flagged as such where it appears. Fourteen more are recommendations chosen with no evidence behind them at all; the register lists them at its section 4 and this document labels each one where it appears. Two legal regimes moved under this project inside four months: the Income-tax Act 2025 and the Income-tax Rules 2026 came into force on 1 April 2026, and the RBI issued draft PPI Directions on 22 April 2026, SOURCED via R-A, that were still draft as at the date of this document, verified 6 August 2026. Nothing here should be read as settled law.

## Reading guide

Read Section 2 first, once, and then hold it. It is the glossary, and every other section uses those exact words in exactly those senses. Sections 3 to 7 build the object: what balances exist, where the money actually is, how a flexi balance and a reward grant come into being, and whether a given rupee may pay for a given thing. Sections 8 to 11 are the engine running: which balance pays, what a reservation does, what happens when something goes wrong, and what happens at the end of a clock. Sections 12 to 15 are what the engine tells the rest of the world and what it costs to run: signals and metrics, the configurability matrix, the leakage model, and the ops queues. Section 16 is four employees followed across a full financial year, and it is the fastest way to see whether the preceding fifteen sections agree with each other. If you have twenty minutes, read Section 2, Section 8, and Section 16.

Every figure and default in this document carries a label: **SOURCED** with a reference, **DERIVED**, **ASSUMPTION**, or **PROPOSED**. Where no figure exists anywhere in the register or the research, the text says "unknown, not in pack" rather than supplying one.

## Contents

| # | Section | What it settles |
|---|---|---|
| 1 | Purpose and stakeholder outcomes | What this has to be true for, for each of the four people who touch it |
| 2 | Glossary | The vocabulary, defined once |
| 3 | The balance model | What a flexi sub balance is, what a reward grant is, and the two boundaries between them |
| 4 | The funding model | Where the money actually is, and what WorkPerks never holds |
| 5 | Entitlement and grant logic | Part A, flexi from the payroll feed. Part B, the reward grant lifecycle |
| 6 | Eligibility logic, entitlement side | Whether a given rupee may pay for a given thing |
| 7 | Priority and split logic | Which balance pays first, and how one booking splits across several |
| 8 | Consumption lifecycle | Reserve, confirm, deliver, consume, and what each does to what is spendable |
| 9 | Reversal logic | Cancellation, no show, make good, supplier fault, refunds after a boundary |
| 10 | Expiry logic | The flexi annual sweep and the reward rolling clock |
| 11 | The urgency signal and the employee's own record | The highest leverage output of the engine, and the plain language history |
| 12 | Configurability matrix | What an employer may change, what nobody may change, and what each costs |
| 13 | Leakage and abuse model | What the logic prevents, what it only detects, what it cannot stop |
| 14 | Ops model | The nine queues, and the manual adjustment controls |
| 15 | Metrics the engine emits | With their denominators, and the denominator trap they exist to avoid |
| 16 | Worked scenarios | Four employees across one financial year |
| . | What this specification does not decide | The thirteen deferred decisions, with owners, plus the holes found in drafting |
| . | Challenges to the register | Where implementing a decision showed it produces a wrong outcome |

---

# 1. PURPOSE AND STAKEHOLDER OUTCOMES

This section states what the wallet has to be true for each of the four people who touch it, in their own words. These are the outcomes the wallet is designed to make possible, not outcomes any employer, employee or supplier has yet experienced.

## 1.1 The employer

1. "I can see whether the money reached someone, not whether it was allocated." Every number this engine reports is divided by everyone eligible, never by whoever happened to log in (wp-013, wp-015, wp-130 rule 1). Vantage Circle reports fewer than one offer redeemed per user, ever, and Plum reports 6 percent of its base ever used its free telehealth benefit, both SOURCED (wp-013). Nothing here is designed to produce a friendlier version of the same kind of number.
2. "If value goes unused, I want to be told, not to find out at renewal." Unused flexi is swept and taxed to the employee. Unused reward returns to me and I am told it is a miss, not folded into a redemption percentage that hides it (wp-033, constraint 2).
3. "I do not want a wallet that quietly becomes a card." Nothing here issues a payment instrument, opens a route to cash, or creates a compliance obligation I did not sign up for (wp-002, constraint 1, constraint 4).
4. "I want the reporting to say when it does not know something, not smooth it over." Where a figure is built from a stale payroll file, or a question is still open with counsel, I want that stated on the screen I am looking at (constraint 6).

## 1.2 The employee

1. "I do not want to have to know the rule exists." Today, using this kind of allowance means knowing a head exists, declaring it in a window, finding a supplier alone, paying retail, keeping the bill, uploading it before cut off, and waiting to be repaid. All seven steps are friction and none of them is made easier for the employee (wp-012). None of that is asked of anyone here.
2. "I never see a bill for this." No payment screen appears for wallet value at any point. Booking something does not turn it into a purchase (wp-042).
3. "I want to know what I am about to lose before I lose it, not after." Given how little of this category is used anywhere it has been measured, wp-013's numbers are the baseline this wallet is answering to.
4. "I do not want to guess why my balance moved." A number that changes with no visible reason behind it is not a number anyone trusts. Section 11.6 is the rule that answers this one.

## 1.3 The supplier

1. "I get paid for what I deliver, at a fair rate, without chasing a claim." Suppliers are paid full market rates. Margin comes from volume and the wrapper, not from squeezing the supplier's price (wp-075).
2. "I do not need to build anything to work with this." A portal, WhatsApp or email confirmation is accepted as readily as an API, because most suppliers at launch have no system to integrate against (wp-112).
3. "I am not the one who absorbs the cost of a booking I did not cause to fail." How that cost is split is Section 9. The outcome the supplier is owed is that fault and cost line up.
4. "I know, in advance, how and when I get paid." That mechanism sits in settlement, outside this document, but the supplier's outcome depends on the wallet handing settlement a clean, unambiguous record of what was actually consumed.

## 1.4 Our own ops team

1. "I have a queue for what I cannot resolve automatically, not a silent failure." Every ambiguity this engine cannot settle on its own lands somewhere visible, rather than being guessed at or dropped (constraint 5, H4, Section 14).
2. "I am not the one deciding what a tax rule means." Tax treatment is carried as metadata I can read on a record, never as logic buried in a rule I have to interpret at 11pm (D-007).
3. "When something is ambiguous, the default protects the employee's balance, not our own reporting." A no show is our fulfilment failure, not a claim against the employee, and the default is to release value back, not to consume it (constraint 5).
4. "I can tell, at a glance, whether a number I am looking at is current." Every balance carries an as of date and a freshness state, so a stale figure never gets read as a live one (constraint 6).

---

# 2. GLOSSARY

Each term below is defined once, in one plain sentence, and used consistently in that sense everywhere else in this specification. Where a neighbouring system uses a different word for the same thing, the mapping is stated here rather than left to context.

| Term | Definition |
|---|---|
| **Employer** | The company that structures flexi into its employees' CTC, funds an engagement budget, and grants rewards out of it. Its payroll and HRMS feeds tell the wallet who is eligible and for how much |
| **Employee** | The person the wallet holds value on behalf of. Nothing the wallet does ever pays cash out to them directly |
| **Grade band** | The level or role tier an employer uses, read from the HRMS feed, to configure who is eligible for what |
| **Benefit head** | The employer's own name for a slice of the flexi basket, such as "gym" or "learning". A head is a label the employer chose, not the unit the wallet actually tracks. See flexi sub balance, and Section 3 |
| **Flexi** | The employee's own CTC allowance, declared through a batch payroll feed, annual, swept at the employer's final payroll run. It is the employee's own money, not the employer's (constraint 2) |
| **Flexi sub balance** | One balance inside flexi, keyed to a single tax rule rather than to a benefit head name, because one tax rule can cover several heads at once (C1, D-022, Section 3). Written as two words throughout. Where the register says "flexi head" it means a flexi sub balance |
| **Reward** | A monetary grant an employer makes to a named employee out of its engagement budget. One balance per grant, each with its own rolling expiry clock (C3) |
| **Grant** | The single event that creates a reward balance. Its amount, its earmark if any, and its expiry clock are all set at this one event and are not reopened later except by cancel and reissue (K4, K6) |
| **Engagement budget** | The employer's own budget for programmes, events and reward money. It sits outside the wallet entirely. Rewards are carved out of it one grant at a time, at Seam 5 |
| **Class** | One of the two fungibility classes: flexi, or reward. Value never moves between classes and one booking never draws on both (constraint 7, C5) |
| **Entitlement** | What the wallet currently says an employee may spend, built from the last validated payroll file or grant record. It is a right to book, not a promise of prefunded money (Section 4) |
| **Wallet** | The record of an employee's flexi sub balances and reward balances together, and the rules for what each may pay for. It is a ledger, not a place cash physically sits |
| **Available balance** | The amount inside a sub balance or a grant that is not currently set aside by an open reservation, and so may still be spent |
| **Reservation** | Value set aside for a booking once the booking has been accepted, before delivery is confirmed. Reserved value is not available to spend on anything else. Booking's own state machine calls the equivalent event `held`; the two words describe the same moment from two sides of Seam 2, and this document says reservation and reserved everywhere except when naming a booking event |
| **Consumption** | Value permanently spent because a booking was delivered. Once consumed, value cannot return to available except through Section 9 |
| **Release** | Value returning to available because a reservation lapsed, was cancelled, or a booking failed for a reason that was not the employee's doing. Release is the default whenever what actually happened is unclear (constraint 5) |
| **Refund** | Value returning to available, or recognised as a stranded value liability if the normal cycle has already closed, because something already delivered has to be undone |
| **Stranded value liability** | A liability WorkPerks owes the employer, tagged to the originating booking, employee and tax year, when a refund arrives after the balance it came from has already been swept or returned. It is a line on WorkPerks' own books, never a wallet balance. Visible and reported, never silently attributed to anyone (F4, D-026, E14, and see 9.3) |
| **Expiry** | The end of a balance's spendable life: the flexi annual sweep, or a reward's rolling clock. After expiry the value can no longer pay for anything |
| **Sweep** | The flexi specific expiry event. Unused flexi value is withdrawn at the employer's final payroll run and taxed to the employee (constraint 2) |
| **Return** | The reward specific expiry event. Unused reward value goes back to the employer's engagement budget and is reported to the employer as our miss. It is never our revenue (constraint 2, wp-033) |
| **Void** | What happens to an unspent reward on a leaver freeze. Void describes the employee's side only. The value itself follows the return path above (B5, constraint 2) |
| **Earmark** | An employer's choice, made at the moment of a grant, to restrict a reward to one catalogue category rather than leaving it fungible across the whole catalogue (C4) |
| **Freshness** | A label on every flexi balance stating how current the underlying payroll data actually is, because a batch feed means the data is often not from today (constraint 6, B2) |
| **Fresh, stale, expired feed** | The three freshness states. Fresh is within one expected feed cycle. Stale is past one cycle and still spendable. Expired feed is past two cycles and view only (B2, Section 5.3) |
| **As of date** | The date a balance figure was actually true. Shown next to every balance so nobody mistakes a stale figure for a live one |
| **Make good** | A replacement booking arranged at WorkPerks' own cost when a booking failed for a reason that was not the employee's doing. A make good is a re-issued booking, never a credit posted into a wallet balance (F3, F5, and see Section 9.4) |
| **No show** | The employee did not present for a booking they held. It is a fulfilment failure, not a claim, and it releases value by default (constraint 5, F2) |
| **Check-in code** | A single use code the employee presents at the point of delivery, required in addition to supplier confirmation on manual channels (E6) |
| **Exception** | Anything the wallet cannot resolve on its own. It goes to an ops queue rather than failing silently or being guessed at (H4, Section 14) |
| **Tax rule key** | The identifier the wallet actually uses to keep flexi sub balances separate, tied to one entry in the Income-tax Rules 2026 Table IV or its equivalent, never to the employer's own head name (C1, D-022) |
| **The cliff** | Rule 15(5)(a) Table IV Sl. No. 4, the nil valuation for gifts, vouchers and tokens. It reads "below Rs 15,000", so the band ends at Rs 14,999, and crossing it taxes the whole aggregate rather than the excess. It aggregates across the tax year and across the employee's household (C6, SOURCED, R-B) |

**A note on retired language.** This project has retired the Pool 1 and Pool 2 language used in the context pack (decision D-000). Those words implied two symmetric annual allocations sitting side by side inside one wallet. Under the model this specification describes they are neither symmetric nor both inside the wallet: flexi is annual and swept, a reward is per grant and rolling, and the engagement budget a reward is carved from sits outside the wallet altogether. Continuing to use the old words would misdescribe the structure. Every section uses flexi, reward and engagement budget instead, and any reference elsewhere in the pack to the retired terms should be read against the table above.

---

# 3. THE BALANCE MODEL

## 3.1 Flexi sub balances are keyed to the tax rule, not the head name

Decision C1, restated in D-022: **flexi sub balances are keyed to the tax rule, not to the employer's benefit head name.** The employer's head names sit on top as a display mapping. RECOMMENDED, labelled SOURCED, on the basis of R-B and B-A.

The reason is concrete, not theoretical. The employer's benefit heads and the entries in the Income-tax Rules 2026 Table IV do not map one to one:

| Employer's head name | Tax rule | What this means for the sub balance |
|---|---|---|
| Learning and certification | Table IV Sl. No. 9, the residuary entry | Shares a sub balance with books |
| Books and periodicals | Table IV Sl. No. 9, the residuary entry | Shares a sub balance with learning |
| Gadgets: laptop, computer, tablet | Table IV Sl. No. 7 | Its own sub balance |
| Gadgets: mobile phone, where structured separately | Table IV Sl. No. 8 | A different sub balance from the rest of "gadgets", despite sharing the employer's head name |
| Gym and health club | Table IV Sl. No. 6 | Alone. No other head shares this sub balance |

If the wallet instead keyed a sub balance to the employer's head name "gadgets", it would be putting two different tax rules, Sl. Nos. 7 and 8, inside one balance. If it keyed one sub balance to "learning" and another to "books", it would be splitting one tax rule, Sl. No. 9, across two balances for no reason the Rules recognise. Neither error is cosmetic. Constraint 7 requires that value never move between two different tax treatments, and a rule cannot be enforced against a boundary the balance model itself has drawn in the wrong place.

**A caveat that belongs here and not in a footnote.** Phase 1 found that the two categories the context pack leads with have the worst flexi tax answers. Gym and health club sits at Table IV Sl. No. 6, which values employer paid club expenditure at full cost unless the facility is "provided uniformly to all employees", and an elective per employee flexi head fails that on its face. Whether an elective head can ever reach nil value under Sl. No. 6 is counsel question Q-21 and it is open. OPD, diagnostics and preventive health have no general exemption either. Wherever this document calls gym the largest head in the catalogue, it is citing wp-021 and wp-056, and Phase 1 flagged wp-021 as needing exactly this caveat. The wallet mechanics do not change either way. What changes is how much the flexi story is worth.

## 3.2 What the employee sees is a computed view, never one number

Because a flexi sub balance is a unit of tax treatment and not a unit of employer language, the balance an employee is shown is a **computed view over one or more sub balances, never a single fungible figure.** The employer's own head name is the label on the screen. Behind that label sits one or more sub balances, and the arithmetic that turns them into a displayed total is a presentation step, not a movement of money. DERIVED from C1, D-022 and constraint 7. A single merged number would misrepresent what the value actually is: several distinct perquisites, each carrying its own valuation rule, shown together for the employee's convenience.

### 3.2.1 The consequence C1 has that nobody has stated: heads merge

DERIVED, not in the register, and it needs to reach the product owner before a client meets it. Recorded at the end of this document.

The mapping in 3.1 is not one to one in both directions. **Learning and certification, and books and periodicals, both key to Sl. No. 9.** So do several other heads with no rule of their own. Where two or more employer head names key to the same tax rule, **they are one sub balance, and the employee may spend the whole of it on either.**

An employer who declares learning Rs 8,000 and books Rs 4,000 has, from the moment the file lands, one Rs 12,000 spendable balance. The employee can put all Rs 12,000 into books. **The employer's per head split is a display artefact the wallet does not enforce, and there is nothing in Section 12 an employer can configure to get that control back.**

This also qualifies constraint 7's own wording. Constraint 7 says flexi value cannot move between heads because each head has its own tax rule. On C1's evidence that premise is only true where the mapping is one to one. Where it is not, the heads never had separate tax rules to keep apart, and there is no movement to prevent because there was only ever one balance. Constraint 7 is intact as a rule about **tax rules**. It is not a rule about employer head names, and the specification should not have implied otherwise.

**A restatement under B6 against a merged balance** applies to the merged sub balance, not to one employer head inside it. If an employer restates books down by Rs 1,000, the wallet reduces the Sl. No. 9 sub balance by Rs 1,000 and cannot attribute the reduction to books rather than learning, because it does not hold that distinction. Ops sees this on queue 2.

**One option for the product owner, not taken here.** A soft per head display cap could warn an employee when they pass their employer's declared split, while the tax rule balance stays authoritative for what may actually be spent. That is a real product decision with a real build cost and it is not in the register, so this specification does not assume it.

## 3.3 Reward: one balance per grant

Decision C3, RESOLVED, labelled SOURCED on the basis of R-A: **a reward is one balance per grant**, not a single pooled reward balance with metadata attached. Rolling expiry is only tractable when tracked per grant, since two grants made in different weeks cannot share one clock. Keeping rewards separate per grant would also make the 365 day appropriation test at A7 tractable, in the event finance ever chooses to prefund rewards (Section 4.6).

A grant may carry an earmark, decision C4, restricting it to one catalogue category rather than leaving it fungible across the whole catalogue. The employer may widen an earmark later. It may never narrow one once the grant is visible to the employee, because narrowing a visible grant is a trust event, the same reasoning decision K6 applies to correcting a grant's amount. RECOMMENDED, labelled PROPOSED, on the basis of B-A (Empuls) and D-012.

Earmarking is not a free option. R-A found it regulatorily neutral, neither closer to nor further from the closed loop line. R-B found it worse on the face of the rules: a fungible grant, if it is a gift or a voucher, can reach the Sl. No. 4 nil band, while every earmark WorkPerks would plausibly offer points somewhere with no nil band at all. It should be sold as a control with a cost, not as a feature (D-012).

## 3.4 Two fungibility classes, and where crossing is prevented

Constraint 7 states there are two fungibility classes and value never moves between them. This balance model gives that constraint two concrete boundaries.

1. **Between flexi sub balances.** Decision C2, RESOLVED, labelled SOURCED on the basis of R-B: this is **structural**. No operation exists anywhere in the model that moves value from one flexi sub balance to another. It is not a rule that validation blocks, it is an operation that was never built, in the same sense that a ledger with no "transfer to a competitor's account" function cannot be tricked into running one.
2. **Between a flexi sub balance and a reward.** The same structural absence applies, in both directions. A booking may draw on flexi, or on reward, but never on both at once. That consumption side rule is Section 7.4, and it exists for the same reason this boundary exists: two different valuation bases, and in some cases two different tax positions, cannot be merged into one transaction without breaking the record either side needs.

## 3.5 The balance structure

```mermaid
graph TD
    subgraph WALLET["WALLET, per employee"]
        subgraph FLEXI["FLEXI. Annual. Swept at the employer's final payroll run."]
            F6["Sub balance: Table IV Sl. No. 6<br/>gym and health club, alone"]
            F7["Sub balance: Table IV Sl. No. 7<br/>gadgets: laptop, computer, tablet"]
            F8["Sub balance: Table IV Sl. No. 8<br/>gadgets: mobile phone"]
            F9["Sub balance: Table IV Sl. No. 9<br/>residuary: learning and books"]
        end
        subgraph REWARD["REWARD. One balance per grant. Rolling clock per grant."]
            G1["Grant 1 balance<br/>fungible or earmarked"]
            G2["Grant 2 balance<br/>fungible or earmarked"]
            GN["Grant N balance ..."]
        end
    end
    PAYROLL["Payroll batch feed"] -->|"declares amount per head"| FLEXI
    BUDGET["Engagement budget<br/>outside the wallet"] -->|"Seam 5, one grant at a time"| REWARD
    F6 -. "no operation exists, C2" .-x F9
    FLEXI -. "no operation exists, constraint 7" .-x REWARD
```

The two dotted, crossed lines are not missing features. They mark the two boundaries this specification requires to be structural rather than merely validated.

---

# 4. THE FUNDING MODEL

This section answers, separately for flexi and reward, where the money actually is at each moment, what WorkPerks holds, and what it never holds. Decisions A1 and A2 are the two most consequential recommendations in this specification and neither has been signed off by finance. That is stated plainly wherever it applies.

## 4.1 What we never hold

Decision A3, RESOLVED, labelled SOURCED on the basis of wp-092 and R-A: **WorkPerks never holds employee money, at any moment.** This follows structurally from the recommendation at 4.2. wp-092 already commits to no float on employee money as a commercial refusal. A3 states the same thing as a wallet fact rather than a promise.

## 4.2 Flexi funding: A1, sign-off needed

**Recommendation: flexi is an entitlement settled through payroll, not prefunded money.** The wallet records a right to book against a declared allowance. No employer cash moves before the employee actually consumes something.

RECOMMENDED, SIGN-OFF NEEDED, labelled PROPOSED, on the basis of R-A and R-B. **Finance has not signed off on this.** Two independent regulatory arguments happen to point at the same structure. The RBI's constitutive test for a regulated prepaid instrument turns on whether money has been loaded, and an entitlement settled through payroll loads none. Separately, if the employee were the contracting party and the employer merely settled the bill, s.17(1)(f) of the Income-tax Act 2025 would treat the whole amount as a perquisite with none of the Table IV reliefs available. Neither argument is a substitute for a finance decision on working capital and credit risk, which remains open at Q-07 and Q-10.

## 4.3 Reward funding: A2, sign-off needed

**Recommendation: a reward is invoiced in arrears, on consumption.** It is not prefunded at the moment of grant.

RECOMMENDED, SIGN-OFF NEEDED, labelled PROPOSED, on the basis of R-A and D-014. **Finance has not signed off on this either.** A grant creates a spendable balance the employee can see and book against, in the same entitlement sense as flexi, but no cash changes hands between the employer and WorkPerks until the employee consumes something. Q-08 and Q-09, whether a reward is prefunded and whether an unconsumed grant is a liability WorkPerks carries, remain unanswered.

## 4.4a Copy rules that follow from A1, and why they are not cosmetic

DERIVED, not in the register. Recorded at the end of this document.

Under A1 flexi is an entitlement settled through payroll. No employer cash moves before consumption and WorkPerks holds nothing. It follows that at a sweep, at a leaver freeze, or at a reward expiry, **nothing moves**. A right to book ends.

Any message telling an employee their money has been "returned", "gone back", "credited back" or "refunded to" payroll describes a movement that did not happen, and it describes it in the ownership framing A4 exists to prevent. It is also the exact framing a regulator testing the "money is loaded" question would seize on, and E11 is the control that whole position rests on.

**The rule.** No employee facing message, in any surface, may use returned, gone back, credited, refunded to, or any equivalent, about flexi or reward value at a sweep, a freeze, a void or an expiry. The permitted framing is that a right to book ended, with the amount that went unused stated as a fact and the payroll consequence attributed to the employer.

Correct: "Your right to book against Rs 12,000 of your declared allowance ended on 20 March. Your employer's payroll will treat the unused amount as salary."

Wrong: "Rs 12,000 has been returned to payroll."

This binds Sections 10 and 16 and every message they specify. **If finance overturns A1 and chooses prefunding, value genuinely does move and this rule needs rewriting**, which is one more reason A1 is not a background question.

## 4.4 What a displayed balance actually promises: A4

RECOMMENDED, labelled PROPOSED, on the basis of A1 and A3. The wording an employee sees must say a right to book, never money they own.

| Balance type | What it is described as |
|---|---|
| Flexi | "A right to book against your declared allowance, as at [date]." |
| Reward | "A right to book, granted by [name], expiring [date]." |

Neither is ever described as money, as a balance the employee owns, or as a wallet they can spend from as though it were a bank account. This wording carries into contracts and into interface copy, not only into this specification.

## 4.5 Two holes, named and left open: A5 and A6

**A5. What happens if the engagement budget is exhausted at the moment of granting?** DEFERRED to the product owner, working with the engagement budget module. This is a design choice on the far side of Seam 5, and no platform studied in either benchmark documents an answer. The hole is stated, not filled. Tracked as Q-32.

The wallet's own obligation is narrower and is not in question: it refuses any grant that arrives without a valid budget authority reference (Section 5.8), and it never runs a budget check itself. That rule is settled. The disposal of an unfunded grant, before it ever reaches the wallet, is not.

**The register is split on A5 and this specification has to say so rather than pick quietly.** `03-decisions-resolved.md` lists A5 in the twelve that cannot be taken, and also lists it among the fourteen chosen without evidence, with a rule attached: reject the grant at source, in the budget module. The first version of this specification took the deferred reading and dropped the rule, without recording that as a deviation the way it records its others. That was a silent override and it is corrected here.

**Carried as a rule, labelled ASSUMPTION, consistent with the other thirteen no evidence recommendations.** The engagement budget module rejects a grant it cannot fund, at source. No unfunded grant is ever offered to the wallet, and the wallet's token verification at 5.8 is the backstop rather than the primary control. **This is a placeholder with no evidence behind it and the product owner may replace it.** What is not open is whether the specification states a rule at all: leaving it blank produced a gap that read as an accident rather than a decision.

**A6. Is a granted but unconsumed reward a liability WorkPerks carries, and from what moment?** DEFERRED to finance. What unblocks it: A2 above, and Q-01 to tax counsel, whether a reward is taxed at the moment of granting or at the moment of consumption. Until both land, this question has no answer here and none is supplied.

## 4.6 A7: the 365 day deposit rule, as a conditional

**A7 is moot if A2 holds as recommended.** If rewards are invoiced in arrears, no money is ever prefunded and the deposit rule never engages.

**Conditional.** If finance overturns A2 and chooses to prefund rewards, then no prefunded clock may run past 365 days from receipt, and appropriation against that money must be tracked per grant. SIGN-OFF NEEDED (finance, counsel), labelled SOURCED, on the basis of R-A and the Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii), which excludes an advance for services from the definition of "deposit" only where it is appropriated within 365 days. The same conditional applies to any unspent flexi year, should flexi ever be prefunded rather than settled through payroll.

## 4.7 A8: principal or agent, and the tension that does not resolve inside the wallet

**Recommendation: WorkPerks contracts the supplier as principal.** The employer is invoiced. The employee is never the contracting party.

RECOMMENDED, SIGN-OFF NEEDED (counsel, commercial), labelled PROPOSED, on the basis of R-B s.17(1)(f) and R-A's enforcement points E4 and E5.

**The tension.** Principal status is what keeps the closed loop position safe and what avoids s.17(1)(f) exposure. But the RBI's 2026 draft PPI Directions define a "marketplace" at clause 4.1.d broadly enough to potentially capture a platform that facilitates transactions between buyers and sellers, and the more visibly WorkPerks brokers a transaction between an employee and a supplier, the closer it sits to that definition. As at the date of this document that draft remains a draft: comments closed 22 May 2026 and no final instrument has been published, so it is a watch item, not a present constraint, and it must be re-checked before any launch decision (Q-30).

**This is not solved by anything in the wallet.** The rules are the same either way. The mitigation lives in contracts, invoices and interface language, per R-A enforcement point E11: nothing in the terms, invoices, interface copy or marketing may describe WorkPerks as facilitating a transaction between an employee as buyer and a supplier as seller. That is a discipline for legal drafting and product copy, not a rule this specification can encode.
---

# 5. ENTITLEMENT AND GRANT LOGIC

Flexi and reward arrive in the wallet by two completely different routes. Flexi is read from a file on a schedule and the wallet is a passive receiver of whatever payroll says. A reward is a single event with an author, an authority and a clock. Part A covers the first, Part B the second.

## PART A. FLEXI ENTITLEMENT

### 5.1 Inputs, and the batch file reality

Flexi entitlement has exactly one recognised source: the payroll batch feed. Constraint 6 states batch is the normal case and an API is a bonus, never a dependency. wp-085 flagged that nobody had confirmed whether Darwinbox, PeopleStrong, SuccessFactors or ADP expose flexi declarations, as opposed to only the employee master, through an API. R-D's Phase 1 pass could not corroborate an API on this point for any of the eight payroll platforms checked. The closest was one ambiguous near miss from SuccessFactors, of unconfirmed applicability to Indian flexi structures.

The engineering consequence, carried forward unchanged: build the SFTP or scheduled CSV pipeline first, and treat any future API as an upgrade to that pipeline, never as something the entitlement model assumes exists.

### 5.2 Validation and quarantine

Decision B1, RECOMMENDED, labelled ASSUMPTION, basis none, because no source describes feed silence in this category at all: **payroll is the sole source of truth for flexi.** On feed silence the wallet holds the last known good figure, marks it stale, for two expected cycles, then stops accepting new reservations against it and raises an exception.

Every incoming file is validated before it is allowed to change a balance. A record that fails validation is not silently dropped and not silently applied. It is quarantined and routed to the exception queue, alongside the specific cases in 5.4: a restated file (B6), a missing employee (B7), and a payroll to HRMS mismatch (B8). This is consistent with H4's nine named queues in Section 14.

### 5.3 The three freshness states

Decision B2, RECOMMENDED, labelled ASSUMPTION for its thresholds, basis wp-085 and constraint 6. No FBP platform anywhere publishes a freshness concept at all. **The thresholds of one cycle and two cycles below carry no source and are stated as ASSUMPTION.**

| State | Trigger | Can the employee book against it | What every surface shows |
|---|---|---|---|
| **Fresh** | Within one expected feed cycle of the last successful payroll batch (threshold ASSUMPTION) | Yes | Balance and as of date. No warning shown |
| **Stale** | Past one cycle, within two (threshold ASSUMPTION) | Yes, still spendable | Balance, as of date, and an explicit "last confirmed [date]" label on every surface that shows the figure |
| **Expired feed** | Past two expected cycles (threshold ASSUMPTION) | No. View only | Balance shown at its last known value, labelled "not current, no new bookings until the feed resumes". New reservations are blocked |

**What the employer dashboard shows.** Any employer facing figure built from flexi data, including an aggregate such as monthly active participation, carries the same as of date as the most stale sub balance contributing to it. If any employee contributing to that aggregate is in the expired feed state, the figure is labelled "as of [date], N employees on last known data" rather than presented as a live number. DERIVED from constraint 6 and B2. No separate source states it. It exists because an aggregate built silently from a mix of fresh and expired feed data would be exactly the kind of number this specification exists to stop the category from producing (Section 1.1, item 1).

### 5.4 Effective dating

**5.4.1 Joiner: B3.** **No proration.** The wallet takes whatever payroll declares, whenever payroll declares it. RECOMMENDED, labelled PROPOSED, basis R-D and B-A (Keka). A mid year joiner therefore receives whatever full year or part year figure payroll chose to declare, and the wallet does not second guess it. Section 16, Employee 2 shows what that produces in practice.

**5.4.2 Grade change: B4.** **Follow payroll, prospectively only, never retroactively.** RECOMMENDED, labelled PROPOSED, basis B-A (greytHR and Zoho lock mechanics). Nothing already consumed is recomputed against a new declaration.

**5.4.3 Leaver: B5.** **Freeze at the last working day.** RECOMMENDED, labelled SOURCED, basis R-D (a named company's own published FBP policy) and B-A (Vantage Circle). The four effects fire in this order:

1. Active reservations are released back to their balance, not consumed.
2. Confirmed bookings are honoured only where delivery falls on or before the last working day. Otherwise the reservation releases, carrying reason code `ENTITLEMENT_FROZEN_LEAVER`, and the employee is told the booking will not proceed. **The wallet does not cancel the booking.** It releases the value and emits the event; booking's own system receives it and decides the state transition, exactly as 8.1 requires for every other release.
3. Unspent rewards are **void**. Void describes the employee's side only. Per constraint 2 and wp-033 the value is reported to the employer as our miss (I3). It is never WorkPerks revenue and it does not simply disappear. **What the wallet actually does is emit a voided event at Seam 5**, carrying amount, timestamp and grant id. Whether and how the engagement budget module re-credits a commitment is on the far side of that seam and is open (Q-15). Under A2, where a reward is invoiced in arrears on consumption, an unconsumed grant never involved any cash, so there is nothing to move back. See 10.1a.
4. Flexi is frozen. The unused figure and its as of date are handed to payroll. The wallet stops spending and does not compute tax. R-D found in one named employer's own published policy that unclaimed flexi on exit is taxed in the final payroll rather than deferred to the year end sweep. That is one employer's practice, offered as strong illustrative evidence, not a statutory rule.

Section 16, Employee 4 walks every one of these four, and sets out the difference between what happens to flexi and what happens to a reward.

**5.4.4 A restated payroll file: B6.** **Never claw back value already consumed.** New available balance equals the greater of zero and the restated amount minus what has already been consumed. Every restated file is routed to the exception queue for visibility, even where the arithmetic resolves cleanly. RECOMMENDED, labelled ASSUMPTION, basis none, plus constraint 2, which cuts against ever taking back value the employee has already legitimately spent.

**5.4.5 An employee missing from a feed: B7.** **Freeze, do not delete.** Route to the exception queue. Restore the balance if the employee reappears within two cycles. RECOMMENDED, labelled ASSUMPTION, basis R-D.

**5.4.6 Payroll and HRMS disagree: B8.** **Payroll wins for entitlement, meaning the amount. HRMS wins for cohort, meaning who the employee is, their grade band and their eligibility inputs.** Every mismatch is routed to the exception queue rather than resolved silently by either source. RECOMMENDED, labelled PROPOSED, basis wp-080. **This decision is untested.** R-D could not corroborate it against any actual case of the two feeds disagreeing. It carries forward wp-080's lean without independent confirmation.

### 5.5 The entitlement record lifecycle

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Quarantined: validation fails
    Received --> Fresh: validated

    Fresh --> Stale: one cycle passes, no new file
    Stale --> Fresh: new file received
    Stale --> ExpiredFeed: second cycle passes
    ExpiredFeed --> Fresh: feed resumes

    Fresh --> FrozenLeaver: leaver event, last working day
    Stale --> FrozenLeaver: leaver event, last working day
    ExpiredFeed --> FrozenLeaver: leaver event, last working day

    Quarantined --> Fresh: exception resolved, record restored
    Quarantined --> Discarded: exception resolved, record rejected

    Fresh --> Swept: employer final payroll run
    Stale --> Swept: employer final payroll run
    ExpiredFeed --> Swept: employer final payroll run
    FrozenLeaver --> Swept: employer final payroll run

    Swept --> [*]
    Discarded --> [*]

    note right of Quarantined
        B6 restated file conflict,
        B7 missing employee, and
        B8 payroll or HRMS mismatch
        all route here
    end note

    note right of FrozenLeaver
        B5. Active reservations released.
        Confirmed bookings honoured only
        where delivery falls on or before
        the last working day. Unspent
        rewards void, and their value
        returns to the employer.
    end note
```

## PART B. REWARD GRANT LOGIC

### 5.6 Who may grant: K1

**A manager, HR or an admin, and an automated rule such as a service anniversary.** RECOMMENDED, labelled SOURCED, basis B-A (Empuls, Vantage Circle). **Peer nomination is non monetary only.** A peer may nominate a colleague for recognition, but a peer nomination never itself creates a reward balance. It can only feed into a grant made by one of the authorised grantor types.

### 5.7 Approval thresholds: K2

**Threshold based, employer configurable.** No approval below the threshold. A single approver above it. RECOMMENDED, labelled SOURCED, basis B-A. The threshold value itself is an employer configuration input, not a figure this specification sets.

### 5.8 Budget authority: K3, and D-004

**Hybrid.** A central engagement budget plus a per grantor allowance, both checked on the engagement budget module's side, never inside the wallet. RECOMMENDED, labelled SOURCED, basis B-A and D-004.

This is D-004 in its strongest form: the wallet must never become a second system of record for a budget it cannot see. Two systems that both believe they own the same money is a worse failure than the wallet refusing a grant that does not carry proof the budget module has already reserved it. The wallet's obligation at this seam is narrow and absolute. Refuse any grant that arrives without a valid budget authority reference. Never run the check itself. Never estimate whether a budget is likely to be sufficient.

**What makes a reference valid, which the first version of this specification did not define.** DERIVED, recorded at the end of this document. Requiring a reference while forbidding a check made the guard satisfiable by any non empty string, so a mis-built integration, a retried job carrying a stale reference, or a grantor with console access could create real, spendable, employer billed reward value with nothing funding it. That is H2's mint-with-no-funding hole arriving through the grant door instead of the ops door.

The budget module issues a **single use authority token**, signed or otherwise verifiable offline, **bound to grant id, employer id, employee id and amount**. The wallet verifies the binding and the signature without knowing anything about the budget, and rejects a token that is expired or bound to different values than the grant carries.

**Single use is a mechanism, not an assertion, and it needs state.** A signature proves a token was issued. It does not prove the token has not been used before, and a signed token replayed by a retried job verifies perfectly every time. **The wallet persists every consumed token identifier and rejects any token whose identifier it has already seen.** That store is the same idempotency surface K4 already requires against grant id, so the two are implemented together: a grant id seen before, or a token id seen before, is a rejection rather than a second credit. Without that persisted state single use would be a property nobody checks, which is the gap that disqualifies the rule from a SAFETY tier. **A syntactically present but unverifiable reference is a rejection, not an acceptance**, and it goes to queue 8.

The wallet still never checks a budget. It checks a signature, which is a different thing and is the only thing that lets the seam carry a SAFETY tier honestly. **Until that token mechanism exists the rule cannot be tiered SAFETY**, because the mechanism does not deliver what the tier claims.

### 5.9 The grant record: K4, and the Seam 5 field table

Decision K4, RESOLVED, labelled PROPOSED, basis Seam 5: **a grant missing any mandatory field is rejected outright, not accepted and queued for later completion.** There is no partial grant state to complete later. An incomplete submission never becomes a grant.

| Field | Mandatory | Note |
|---|---|---|
| Grant id | Yes | Idempotency key. A retried grant submission must never double credit the employee |
| Employer id | Yes | Tenant isolation |
| Employee id | Yes | Must resolve against the current feed. See 5.15 for what happens when it does not |
| Amount and currency | Yes | INR only. R-A enforcement point E12 also prohibits any cross border use of a balance |
| Earmark | No | Null means fungible across the catalogue, which is the default |
| Grantor identity | Yes | A person or a rule. Needed for revocation authority and for audit |
| Grant reason code | Yes | Feeds the employee notification and the employer's own reporting |
| Approval state | Yes | The wallet accepts only approved grants. It never runs the approval itself |
| Budget authority reference | Yes | Proof the engagement budget module has already reserved this money |
| Expiry clock start | Yes | Usually the grant timestamp, but a festival grant may start later |
| Tax treatment flag | Yes, value pending | Pending Q-01 to tax counsel. Present as a field from day one, even while its value is empty, so the record does not need restructuring once the answer lands |

Labelled PROPOSED, sourced from Seam 5 in `00-scope-and-decisions.md`.

**And one requirement that is not a field.** Per D-013, the wallet timestamps **both** the grant event and the consumption event on every reward. One of the two will turn out to be the taxable moment and nobody yet knows which. A wallet that records only one cannot be corrected later.

### 5.10 Revocation: K5

**Blocked once any part of the grant has been redeemed.** Before that point, revocation requires named grounds, a single named revoking authority, and dual notification to the employee and to the original grantor. RECOMMENDED, labelled SOURCED, basis B-A (Empuls). This is the only published revocation policy found anywhere in either benchmark.

**What "redeemed" means against an open reservation is not defined in the register.** This specification's own vocabulary separates reservation from consumption (Section 2), so the consistent reading is that revocation is blocked once value is **consumed**. Labelled DERIVED. It is flagged in "What this specification does not decide" because the register does not say it and a grantor will hit this case.

**A revocation request against a grant with an open reservation is refused. The wallet does not release the reservation to enable it.** DERIVED, and this corrects the first version of this specification, which said the reservation must be released before a revocation can proceed. That reading destroyed the protection K5 exists to give: a grantor who wanted to revoke a grant the employee had already committed simply had the reservation released first, and the consumed cutoff protected nothing. It also drove a booking cancellation from the wallet side, which Seam 2 forbids.

Implemented as:

1. The wallet refuses the revocation and emits a reason code, `GRANT_HAS_OPEN_RESERVATION`, naming the reservation and its expected resolution date.
2. The grantor waits for the reservation to resolve on its own: delivery, cancellation by the employee, supplier cancellation, or TTL expiry.
3. **Only booking may cancel a booking.** If the grantor wants the reservation gone sooner, that is a conversation with the employee through booking's own cancellation path, not a wallet operation, and the employee's cancellation rights under Section 9.2 are unchanged.
4. Once the reservation resolves, the revocation may be attempted again. If it resolved as a consumption, K5's cutoff applies and revocation stays blocked.

**The queue this needs does not exist.** No queue in 14.1 covers a refused revocation waiting on a reservation. Recorded at the end of this document.

### 5.11 Correction: K6

**Never reduce a grant the employee has already seen.** A wrong amount is corrected by cancelling the original grant and issuing a new one, with the employee notified of both events. RECOMMENDED, labelled PROPOSED, basis K5 and the trust reasoning it shares.

### 5.12 Notification: K7

**At the moment of grant, and again on the G3 reminder cadence** set out at Section 10.4. The cadence belongs to expiry. What belongs here is that a grant is never silent. RECOMMENDED, labelled SOURCED, basis B-A.

### 5.13 Bulk grants: K8

**Partial success, with a per row report. Never all or nothing.** A bulk grant, for example a festival award to thousands of employees at once, credits every employee it can and returns a report identifying exactly which rows failed and why. RECOMMENDED, labelled ASSUMPTION, basis none. Not documented by any platform studied, including Empuls, which otherwise has the deepest published policy in this group.

### 5.14 Tax reporting at grant: K9, resolved in part, deferred in part

**Resolved: the actor and the form.** The employer reports, under s.392(1), on Form No. 123, Part B, row 10 or row 15. RESOLVED, labelled SOURCED, basis R-B, s.392(1), Rule 204(2). WorkPerks pays the supplier, not the employee, and cannot be "a person responsible for paying salary", so it cannot be the reporting actor under any reading.

**Deferred, and stated as a hole: the timing, and which of row 10 or row 15 applies.** Both depend entirely on Q-01, whether a reward is taxed at grant or at consumption. This specification does not answer that and does not guess. Until it lands, the wallet's only obligation is the dual timestamp at 5.9, which is a record keeping requirement rather than a decision.

### 5.15 A grant to someone not in the current feed: K10

**Reject, and queue.** The wallet does not hold a grant against an employee it cannot resolve against the current HRMS feed. RECOMMENDED, labelled PROPOSED, basis none. The grantor is notified to correct and resubmit. Queue 8 in Section 14.

---

# 6. ELIGIBILITY LOGIC, ENTITLEMENT SIDE

This section governs a narrower question than it might sound. It decides whether a rupee already sitting inside a flexi sub balance or a reward grant may pay for a specific thing. Whether the employee may see that thing at all is a different question, owned by the catalogue at Seam 1, and addressed only at the boundary in 6.5.

## 6.1 Flexi sub balances

Because a flexi sub balance is keyed to a tax rule rather than a head name (Section 3.1), its eligibility rule follows directly and needs no separate configuration step: **a flexi sub balance may only pay for a SKU tagged as eligible under that same tax rule.** There is nothing an employer configures here beyond how it maps its own catalogue SKUs onto the tax rule keys in the first place. DERIVED from C1 and D-022.

## 6.2 Earmarked rewards

An earmark, decision C4, restricts a specific grant's balance to one catalogue category, chosen by the employer at the moment of granting. The employer may widen an earmark later. It may never narrow one once the grant is visible to the employee, for the same reason a grant amount is never reduced once seen (Section 5.11). A fungible grant, the default, may pay for anything in the catalogue.

## 6.3 C7: enforcement is layered, and never at consumption

Decision C7, RECOMMENDED, labelled DERIVED, basis B-A: **enforcement happens in two places and at two different moments, and never at a third.**

| Stage | What happens |
|---|---|
| **Issuance**, the grant or the payroll declaration | The earmark, or the tax rule key, is attached to the balance. This is where the restriction is recorded. Nothing is checked against a specific SKU yet |
| **Booking** | The wallet checks whether the SKU the employee has selected is eligible against that balance's earmark or tax rule key. This is where a rupee is accepted or refused |
| **Consumption**, delivery | No eligibility check happens here. By this point the booking has already been accepted, and consumption only converts a reservation into permanently spent value |

## 6.4 Why point of spend enforcement does not exist for us

Pluxee and Zaggle both enforce category restriction at the point of spend, through payment network routing: a merchant category code decides what a card is allowed to buy at the moment it is tapped. WorkPerks issues no card (wp-002), so that mechanism does not exist for this product. No comparator studied in either benchmark documents an alternative for a closed loop, no card wallet, which is precisely why C7 had to be added as a new decision in Phase 2 rather than found as a known pattern (D-016). Enforcement therefore has to happen earlier, at issuance and at booking, because there is no later moment left to catch it at.

## 6.5 The seam with catalogue visibility, and the rule that resolves disputes: D-005

At Seam 1 the catalogue owns **visibility**, whether an employee may see a given SKU at all. The wallet owns **affordability**, whether their value may pay for it. Decision D-005 resolves any dispute between the two: **a SKU may be visible and unaffordable. A SKU must never be affordable and invisible**, because that describes money the employee holds and cannot reach, which is the exact failure this product exists to fix.

Whatever a flexi tax rule key or a reward earmark restricts, the catalogue side must still let the employee see what they currently cannot afford, so they know it exists and what it would take to reach it. And the wallet must never treat a SKU as reachable when the catalogue has not made it visible.

## 6.6 Value the employee holds but cannot use: M3

An employee may hold a perfectly valid balance with nothing bookable against it anywhere near them. RECOMMENDED, labelled PROPOSED, basis D-005 and wp-021: **show the balance, explain plainly that nothing in that category is currently bookable nearby, and emit a supply gap signal to the catalogue. Never hide value the employee holds.** Hiding it would be the affordable and invisible failure D-005 forbids, arrived at by a different route.

This section is thin, and deliberately so. What the supply gap signal contains, who consumes it, and what the catalogue is expected to do about it are catalogue and intelligence concerns at Seams 1 and 4, not wallet rules.

---

# 7. PRIORITY AND SPLIT LOGIC

## 7.1 What changed, and why

The context pack proposed that flexi always pays first, because it is the employee's own money and it is the one that expires (wp-111). That reasoning held only while a reward was a simple grant with no clock of its own. Under the current model a reward carries a rolling expiry per grant (C3), and a reward can expire sooner than the flexi sub balance sitting next to it. If flexi always paid first, a reward with six days left could sit untouched while a flexi sub balance with five months left gets spent down, and the reward would then lapse unused. That is a preventable miss, and constraint 2 requires the miss to be reported rather than accepted as normal.

D-021 supersedes flexi first with a three step order: soonest expiry first, then most restricted first, then flexi before reward as the final tiebreak. This is not copied from anywhere in the benefits category, because nothing in that category runs a multi clock, multi tax character wallet. The one piece of real prior art in either research pass is AWS's published rule for spending a mix of Reserved Instance and Savings Plan credits: soonest to expire first, then fewest eligible services, then oldest of what remains. Its second step maps onto the earmarked versus fungible reward problem for a reason that transfers even though AWS never frames it that way. Spend the value with the fewest remaining places to go, because it is likeliest to expire unused.

D1 is a commercial tier rule under H1's configurability matrix, but only its intra class ordering is. **An employer may reorder the balances inside the flexi list and inside the reward list. It may never reorder which class pays.** Class selection at 7.3 step 5 always compares the two class leaders on the fixed Keys 1 to 3, soonest expiry then most restricted then flexi before reward, regardless of any employer configured order applied within each list. This has to be stated explicitly, because which class pays is the tax consequential decision: it decides whether a booking touches the Sl. No. 4 aggregate at all, and an employer reordering their own reward list to change which grant leads it must never be able to move that decision as a side effect. **The class boundary itself is not an ordering rule and is not reachable from the configurability matrix at all.** C5 and C2 are therefore not constraints applied on top of a configurable knob, which would make them policy. They are properties of the shape the algorithm operates on, and step 5's fixed keys are what keeps class selection one of those properties rather than a knob reachable through the back door of intra class reordering.

**Section 16, Employee 3 is this rule run for a full year, and it should be read alongside this section.** It shows the order working exactly as specified and producing an outcome that costs the employee money. That challenge is recorded at the end of this document rather than resolved here, because the register decided D1 and this specification implements it.

## 7.2 The order

| Step | Rule | What it does | Basis | Label |
|---|---|---|---|---|
| 1 | Soonest expiry first | Ranks eligible balances by expiry date, earliest first, **inside each class separately**. Also used to compare the two class leaders when selecting a paying class at 7.3 step 5 | D1, B-B (AWS) | SOURCED |
| 2 | Most restricted first | On a tie at step 1, ranks by how few catalogue categories the balance may still spend on. A flexi sub balance always counts as one category. An earmarked reward counts its earmark's width. A fungible reward counts the whole catalogue | D1, B-B (AWS) | SOURCED for the existence of a fewest eligible destinations pattern in AWS's published rule. **DERIVED for its translation into flexi tax rule key counts and reward earmark widths, which is this specification's own application and not something AWS documents** |
| 3 | Flexi before reward | On a full tie at steps 1 and 2, flexi ranks first | D-021 | PROPOSED |

## 7.3 The algorithm

This runs once per booking, for one SKU at price P. It is a two pass operation: a planning pass that touches no ledger, and a commit that either writes every draw at once or writes nothing.

1. **Read eligibility.** Booking passes the SKU's flexi eligibility tags, meaning which tax rule keys it may draw against, and its reward eligibility, meaning fungible or the earmark categories it matches, per Seam 1.
2. **Build two candidate lists.** FLEXI: every active flexi sub balance whose tax rule key matches one of the SKU's flexi tags, with available amount above zero. REWARD: every active reward grant, fungible or earmarked to a matching category, with available amount above zero.
3. **Empty check.** If both lists are empty, refuse the reservation. Reason code `NO_ELIGIBLE_BALANCE`.
4. **Rank inside each class, separately.** Sort the FLEXI list, and sort the REWARD list, each on its own. Both use the same keys: Key 1, soonest expiry ascending, then Key 2, fewest eligible categories ascending, then Key 3, flexi before reward on a full tie, which can only ever fire inside the reward list where an earmarked and a fungible grant tie. Key 4, not in the register, exists only so the ranking is deterministic when Keys 1 to 3 are still tied: order by balance id ascending. This is an implementation necessity, not a policy choice, and it is flagged as such wherever this document is cited.

   **There is never a combined list.** Flexi and reward balances are not sorted into one sequence at any point in this algorithm. This is the structural change that makes C5 real rather than validated, and it is the reason step 6 can construct a plan that is typed to one class by construction.
5. **Test coverage, then select the paying class.** Sum the available amount of each class separately. A class is a candidate only if its own total covers the full price P, because C5 forbids the two classes combining. Then:
   - If only one class covers P, that class pays.
   - If both classes cover P, compare **the two class leaders only**, meaning the first balance in each ranked list, on Key 1, then Key 2, then Key 3. **This comparison always uses the fixed Keys 1 to 3 defined at step 4, soonest expiry then most restricted then flexi before reward, regardless of any employer configured ordering applied within either list.** An employer may change which balance leads inside its own class's list for the purpose of intra class draw order, but step 5's class selection re-ranks the two leaders on the fixed keys before choosing, so no employer configuration can move which class pays. The class of the winning leader is the paying class. This comparison selects a class. It never merges the lists and never produces a plan containing both.
   - If neither class covers P, refuse the reservation. Reason code `INSUFFICIENT_WALLET_VALUE` (D4). No balance is touched. See 7.5.
   
   **This coverage test is DERIVED from C5, D2 and D4 and is not stated in the register.** It has to be here. Without it, a booking would be refused whenever the top ranked balance's class happened to be short, even though the other class held more than enough, and the employee would be told they cannot afford something they can. That is not a result any decision in the register asks for. It is recorded in "What this specification does not decide" as an addition the register needs to absorb.
6. **Open a draw plan typed to the paying class.** A draw plan carries its class as part of its identity, fixed at the moment it is created and not changeable afterwards. It can only ever accept balances of that class. **A plan containing balances of two classes is not representable in the model.** This is the same shape of control as C2, where cross sub balance movement is absent from the model rather than blocked by a check. Nothing is filtered out here, because nothing of the other class was ever a candidate for this plan.
7. **Plan the draws.** Walk the remaining ranked list in order. For each balance, provisionally draw the lesser of the remaining price and that balance's available amount. Reduce the remaining price by that draw before moving on. Stop when the remaining price reaches zero. Nothing is written to the ledger yet.
8. **Commit atomically.** Write every planned draw in one operation. For each balance in the plan, subtract its draw from available and add it to reserved. Reservations are serialised per sub balance (J3), so a concurrent booking against the same balance cannot draw the same rupee twice. It fails with an insufficient balance reason, not a lock timeout.
9. **Rupee handling.** Every draw is a whole rupee (D5). If the plan's draws do not sum exactly to the price because of upstream rounding in the SKU's own price, carry the one or two rupee residual on the last balance drawn. Never sweep a residual away and never round it off silently.
10. **Disclose before confirming.** Before the booking is confirmed to the employee, show the full draw breakdown: which balance paid, how much, and its new available amount and expiry date, for every balance touched, **including that balance's as of date and freshness state, per constraint 6 and 7.7.1.** No control to change this order is offered (D6). **This is a disclosure, not a price confirmation, and 7.7 states the line between the two and the copy rules that keep it there.** The wallet emits the disclosure payload. It does not specify or own the screen.
11. **Update the cliff tracker.** If this booking is tagged as a gift, voucher or token category, add its value to the employee's running Sl. No. 4 aggregate for the tax year, including household bookings (C6). Track it regardless of whether counsel has confirmed the characterisation applies. If this booking takes the aggregate to or past Rs 14,999, surface that fact in the same disclosure at step 10.

## 7.4 Why a booking never crosses classes: C5, D-023

One booking never draws on both a flexi sub balance and a reward, for three independent reasons, any one of which would be enough on its own.

1. **Two valuation bases.** A flexi draw and a reward draw are two different kinds of perquisite entry with different valuation rules behind them. Splitting one purchase across both means recording two different tax treatments against one supplier invoice.
2. **Possibly two GST recipients.** A single supplier confirmation could end up needing to be treated as two separate supplies for GST purposes, one against each class, from one transaction the employee experienced as one booking.
3. **The cliff calculation would depend on how the split was made.** The Sl. No. 4 aggregate is a reward side, gift and voucher question. If a booking could draw partly from flexi and partly from reward, how much of it counts toward the aggregate would depend on an internal split the employee never sees, which makes the cliff unauditable from the employee's side.

No comparator anywhere splits a single transaction across balances with different legal or tax character. This is as close to a settled question as an unlegislated one gets.

## 7.5 The employee funded remainder: D3, D4, D-025

D3 and D4 answer two different questions about the same moment, a booking whose price is more than the wallet can cover.

**D4 answers the wallet value question.** If step 5 finds neither class can cover the price, the wallet blocks the booking for wallet value. There is no partial draw and no flow where the wallet pays part of the price while the employee pays the rest inside the same checkout. Constraint 3 forbids a payment screen for wallet value, and a mixed tender checkout would require exactly that screen.

**D3 answers what the employee may do next.** If they still want the item they may buy it through the marketplace, as a separate transaction, priced in full, paid with their own money, under the marketplace commission structure (wp-090). That transaction never touches the wallet ledger. The wallet records only its own portion, which in a blocked booking is zero.

**D-025 explains why this is a hard line rather than a convenience trade off.** An employee paying alongside wallet value in one transaction introduces two things at once: a payer element under the Payment and Settlement Systems Act, and the "money is loaded" element the draft PPI Directions use to define an instrument that needs authorisation (R-A). Keeping the two transactions structurally separate is what keeps the closed loop position intact.

### 7.5.1 The surface rule, which the ledger rule does not cover

DERIVED, not in the register, and it corrects a gap in the first version of this specification. Recorded at the end of this document.

D-025 separates the two transactions **in the ledger**. It says nothing about what the employee sees, and a separation the employee cannot perceive is not a separation any regulator will credit. A refusal screen that immediately offers the same SKU at full price, one tap away, is a mixed tender checkout with an internal boundary drawn through the middle of it. The regulatory tests D-025 relies on turn on substance, and the 2026 draft's marketplace definition at clause 4.1.d, which A8 already flags, turns on facilitating a transaction between a buyer and a seller. **A refusal that hands the employee straight to a seller is the most facilitating thing this product could do.**

**What the wallet emits on a refusal.** A reason code and a shortfall amount. Nothing else. The wallet does not know whether a marketplace route exists, does not reference one, and does not carry a call to action.

**The constraint that belongs with E7 and E11, stated here because nowhere else states it.** A marketplace offer must not appear in the same flow as a wallet refusal, must not carry the wallet balance or the shortfall figure, and must not present the wallet refused price as a remainder or a difference. The employee reaches the marketplace as a fresh decision at full price, not as the completion of a booking the wallet just declined.

**Owner: product and legal, jointly.** This is the one place in the whole specification where constraint 3 is defended by copy and flow rather than by structure. The first version defended it by neither, and naming the owner is the honest response, because the wallet cannot enforce this and should not pretend to.

## 7.6 Rounding and residuals: D5

The wallet holds whole rupees only. There is no sub rupee unit anywhere in the ledger. Where a split produces a residual of a rupee or two that arithmetic alone cannot place cleanly, it is carried on the last balance drawn in the plan. It is never swept and it is never rounded away. No evidence anywhere addresses this beyond a single voucher level precedent (Delta, B-B), so this rule is labelled ASSUMPTION.

## 7.7 No override, full disclosure: D6

The employee cannot change the order the algorithm produces. What they get instead is full disclosure, every time, before the booking is confirmed: which balance pays, how much, what expires when, and whether this booking moves them toward the cliff.

The reason not to offer an override is specific, not generic caution. Table IV Sl. No. 4 nils out only below Rs 15,000, so the working ceiling is Rs 14,999. Crossing it does not tax the excess, it taxes the whole aggregate for the tax year, across the employee's own bookings and their household's. An employee who overrode the algorithm without understanding this could, in one booking, convert an entire year of nil valued gift and voucher spending into taxable income. No employee would anticipate that consequence from choosing which balance pays first.

No comparator anywhere discloses spending order before a transaction. AWS discloses it after the fact in a billing console, and every other multi bucket system studied says nothing at all. Disclosing it before the booking is confirmed is the correction, and it is offered instead of an override, not alongside one.

### 7.7.1 Where disclosure stops and payment confirmation starts

Constraint 3 forbids a payment screen for wallet value, and enforcement point E7 states it as an absolute. D6 requires a disclosure the employee sees before the booking completes. Without a stated line between the two, D6 reads as the thing constraint 3 forbids. **This subsection draws the line. It is DERIVED and not in the register**, and it is recorded at the end of this document.

**What is forbidden.** Any step where the employee authorises a payment, enters or selects a tender, sees a rupee figure presented as an amount payable by them, or is asked to accept a price. Any language of payment: pay, payment, total, amount due, checkout, confirm payment, proceed to pay. Any screen whose apparent purpose is settling a bill.

**What is required.** A statement of fact about the employee's own entitlement, shown before the booking completes, describing what will be drawn from which balance, what remains, what expires when, whether this booking moves them toward the Sl. No. 4 cliff, and, per constraint 6, **the as of date and freshness state of every balance named.** Constraint 6 requires every balance to carry an as of timestamp and a freshness state, and 5.3 already requires a "last confirmed [date]" label on any stale figure shown anywhere. The pre booking disclosure is the balance surface an employee sees most often, and it is not exempt from a requirement every other balance surface in this document carries.

**Is the acknowledgement a gate on the booking?** Yes, but the thing being acknowledged is the booking, not a payment. The employee has to press something to book anything, and that action is booking confirmation. It carries the disclosure alongside it rather than being a separate approval step for money. There is no state in which the booking is otherwise complete and waits on a payment approval, because there is no payment.

**Copy rules, testable.** The action reads book, confirm booking or reserve. Never pay or any variant. Amounts appear as balance movements, "Rs 1,800 from your Wellness balance, Rs 3,200 remaining, as of 5 April", never as a total payable. No currency figure appears without a balance named beside it and its as of date. No line item labelled total, subtotal, amount or due. **No remaining balance figure appears without its as of date beside it, and where a balance is stale rather than fresh, the freshness label appears on the same line as the figure**, per 5.3.

**Ownership, and the honest limit of the wallet's half.** The wallet emits the payload: balances, amounts, remaining, expiry dates, cliff flag. The employee platform renders it.

Calling E7 a joint control is only meaningful if the wallet's half is testable, so here is the test. **The disclosure payload has a fixed shape and the wallet emits no other. Every amount in it is bound to a named balance and carries that balance's remaining figure and expiry date. The payload contains no total field, no aggregate sum across balances, no amount payable field, and no price field.** A caller asking for a single summed figure with no balance attached is asking for an invoice line, and the wallet has no endpoint that returns one.

**What that does not achieve, stated plainly.** The employee platform can still sum the amounts itself and label the result Total. Nothing the wallet does prevents that. So the wallet's contribution is a data shape that makes an invoice inconvenient to build, not a control that makes one impossible. **Constraint 3 is enforced by copy and flow discipline at the product surface, and that is the only place in this specification where a hard constraint rests on discipline rather than structure.** Owner: product and legal, per 7.5.1.

**This rule has a failure mode the register did not anticipate**, and Section 16, Employee 3 demonstrates it: the priority order can itself be the thing that pushes an employee over the cliff, and with no override the employee's only options are to confirm or abandon the booking. See "Challenges to the register".

## 7.8 Tracking the cliff: C6

The wallet tracks the Sl. No. 4 aggregate per employee per tax year, including every household booking, from day one. This is tracked whether or not counsel eventually confirms that a WorkPerks catalogue booking is capable of being a gift, voucher or token under Sl. No. 4 (Q-22, open). The reasoning is asymmetric. If counsel says the characterisation does not apply, the wallet has carried a number nobody needed. If counsel says it does apply and the number was not tracked from the start, nobody can be warned before they cross it, and the number cannot be reconstructed retroactively with confidence.

Household attribution follows M4, RECOMMENDED, labelled SOURCED, basis R-B Rule 15(1) and 15(8)(f): **household value is always attributed to the employee and consumes their own thresholds.** A family booking never creates a second exemption. The medical limb of M4 is DEFERRED to tax counsel and is the only part of that rule not answered from the rule text.

## 7.9 Four worked examples

All rupee figures, day counts and names below are illustrative only, labelled ASSUMPTION, and are not product defaults. Section 16 runs the same algorithm across a full year.

**(a) A single flexi sub balance covers it.** Bhavna wants wireless earbuds from the gadget catalogue, priced Rs 3,500. She has one eligible balance, her Sl. No. 7 flexi sub balance, available Rs 8,000, expiring in 200 days. No reward grant is eligible for this SKU.

Step 2: FLEXI list is one balance, REWARD list is empty. Step 5: only flexi covers the price, so flexi pays. Step 7: draw Rs 3,500, remaining price zero. Step 8: commit. Sl. No. 7 moves from Rs 8,000 available to Rs 4,500 available with Rs 3,500 reserved. Step 10: Bhavna sees "Rs 3,500 from your Gadget balance, new balance Rs 4,500, expires in 200 days."

**(b) A split across two flexi sub balances.** Rohan books a certification course bundled with a starter tablet, priced Rs 6,000, tagged eligible against both Sl. No. 9, the course, and Sl. No. 7, the tablet. He has two eligible flexi sub balances and no eligible reward. Sl. No. 9 has Rs 2,500 available, expiring in 90 days. Sl. No. 7 has Rs 5,000 available, expiring in 200 days.

Step 4: Sl. No. 9 at 90 days ranks before Sl. No. 7 at 200 days. Step 5: the flexi class totals Rs 7,500 and covers the price. Step 7: draw Rs 2,500 from Sl. No. 9, then Rs 3,500 from Sl. No. 7. Step 8: commit both in one operation. Sl. No. 9 goes to zero available, Sl. No. 7 to Rs 1,500. Step 10: Rohan sees "Rs 2,500 from your Learning balance, expires in 90 days, plus Rs 3,500 from your Gadget balance, expires in 200 days."

**(c) A reward expiring sooner than a flexi sub balance, so the reward pays first.** Deepa books one physiotherapy session, priced Rs 1,800, eligible against her Sl. No. 9 flexi sub balance, Rs 5,000 available expiring in 150 days, and against a fungible reward grant, Rs 1,800 available expiring in 6 days.

Step 4: the reward at 6 days ranks before the flexi balance at 150 days, purely on Key 1. The flexi before reward tiebreak at Key 3 never fires because there is no tie to break. Step 5: both classes cover Rs 1,800, so the paying class is the class of the top ranked balance, which is reward. Step 6: the flexi balance is dropped for this booking. Step 7: draw Rs 1,800 from the reward. Step 8: commit. The reward goes to zero. The flexi balance is untouched at Rs 5,000.

Had flexi first still applied, the flexi balance would have paid, the reward would have sat unspent for six more days and then expired unused, an irreversible miss reported to the employer under constraint 2, while the flexi balance still had 144 days left to be used on something else. This is the example that shows why D-021 supersedes the pack's original order.

**(d) The price exceeds everything the wallet holds.** Arjun wants a three day wellness retreat, priced Rs 20,000. He has two eligible balances: his Sl. No. 6 flexi sub balance, Rs 4,000 available expiring in 60 days, and a reward grant, Rs 3,500 available expiring in 20 days. Both are eligible for this SKU's category.

Step 5: the flexi class totals Rs 4,000 and the reward class totals Rs 3,500. Neither covers Rs 20,000, and C5 forbids combining them to get to Rs 7,500, which would still fall short anyway. The reservation is refused for wallet value. Reason code `INSUFFICIENT_WALLET_VALUE`. No reservation is placed and both balances are untouched.

Arjun may still buy the retreat through the marketplace, at full price, with his own money, as a wholly separate transaction. He is not offered a screen to pay the Rs 16,500 remainder as part of this booking. That combination is exactly what D-025 rules out.
---

# 8. CONSUMPTION LIFECYCLE

## 8.1 The four business moments

Reserve, confirm, deliver, consume. These are business moments, not ledger postings. The posting rules that implement them belong to the engineering design workflow and are out of scope here. What follows defines what each moment means for what the employee can still spend, and nothing about how it is stored.

Booking owns the state machine. The wallet owns what each transition does to money, and may refuse a reservation. The wallet never changes a booking's state. When a reservation times out the wallet releases the value and tells booking; it does not cancel the booking on booking's behalf (D-006, Seam 2).

## 8.2 When value becomes unavailable: E1

Value becomes unavailable to spend elsewhere **at the moment of reservation**, which booking's state machine calls `held`. Not at the moment the employee first submits a request, and not at the moment the supplier confirms. RECOMMENDED, labelled DERIVED, basis B-B.

Between request and reservation the wallet is only running the affordability check from Section 7. Nothing moves. If that check fails, the employee sees a refusal and no balance has ever changed.

## 8.3 Reservation time to live: E2

A reservation does not stay open forever. It auto releases if no confirmation arrives within a time to live window, set per supplier confirmation channel.

| Channel | TTL | Label |
|---|---|---|
| API | 24 hours | ASSUMPTION |
| Portal | 48 hours | ASSUMPTION |
| WhatsApp or email | 72 hours | ASSUMPTION |

Configurable per supplier. A supplier known to run slow can be given a longer TTL without changing the default for everyone else.

**On the number and the reason, stated plainly because it matters.** These figures borrow their order of magnitude from published payment authorisation windows: Razorpay 3 days, Stripe 7 days default and 30 extended, PayU 7 days, Adyen 28 days, all SOURCED from B-B. But every one of those windows exists because the merchant does not yet know the final amount, as with a hotel folio, a car hire or a fuel fill. Ours is the opposite problem. We know the price exactly, and what we do not know is whether, and how fast, a supplier working over WhatsApp will confirm. That is a slow answer, not a slow amount. Borrowing the magnitude is a reasonable starting point. Citing Stripe or Adyen as the **reason** for these hours is a defect (D-020). These TTLs should be instrumented from the first day of the pilot and replaced with a measured figure as soon as one exists. The register itself calls them the weakest thing in the whole document.

## 8.4 Late confirmation: E3

A supplier can confirm after the reservation has already auto released. RESOLVED, labelled SOURCED, basis B-B and D-017. When it happens:

1. Attempt to reserve **the same balance ids, in the same paying class, as the original reservation**. This is a re-draw, not a new booking. It does not re-run class selection and it cannot change the paying class.
2. If those balance ids still have enough available, the reservation succeeds and the employee's booking proceeds as normal.
3. If they do not, re-run the Section 7 ranking **inside the original paying class only**, across any other eligible balance of that class. The class is fixed for the life of the booking.
4. If the original class as a whole can no longer cover it, the reservation cannot be recreated. The booking goes to the late supplier confirmation queue (queue 4, Section 14). Ops arranges a make good. **It does not re-plan into the other class.** The employee's balance is never forced negative to push the reservation through (M8, D-017).

**Why the class is pinned, and why this is not a detail.** C5's three reasons for refusing a mixed class booking are two valuation bases, possibly two GST recipients, and a cliff calculation that depends on an internal split the employee cannot see. All three bite exactly as hard when the split happens across time as when it happens inside one transaction. A booking consumed from a reward, released, and then re-funded from flexi three weeks later is one booking with two tax characters, which is the thing C5 exists to prevent. The class is therefore an attribute of the booking, fixed when the first reservation is placed, and every subsequent draw against that booking inherits it.

**Effect on the Sl. No. 4 cliff aggregate.** A release reverses the booking's contribution to the running aggregate (C6). A re-draw inside the same class restores it. Because the class cannot change, the aggregate can never be reduced by a release and then fail to be restored on a re-draw into a class that does not count toward it. That path is closed by the pinning rule, not by a separate correction.

**The employee's record is never silent about this.** The register's phrasing, that the employee's outcome does not change, is true of the outcome and not of the record. The auto release at 8.3 has already been shown to them and L1 requires both the release and the subsequent reservation to appear in their history. Implemented as: the outcome is unchanged, the record is complete, and the second message says the supplier confirmed late and the booking is back on.

## 8.5 Recurring memberships: E4

A recurring commitment, of which a monthly gym membership is the largest case in the catalogue (wp-021 and wp-056, and see the tax caveat at Section 3.1), **reserves month by month, not the full term.** RECOMMENDED, labelled PROPOSED, basis B-B, where Wellhub runs an annual commitment plan and a monthly incremental plan simultaneously and neither is presented as best practice.

Monthly wins here for a specific reason. Reserving a full year against a flexi balance that sweeps at year end, or against a reward that expires, creates a trap the employee never agreed to when they signed up for a class.

**A recurring membership is twelve bookings, not one booking paid twelve times.** DERIVED, recorded at the end of this document, because it needs saying explicitly and it is the reason 8.4's class pinning does not apply here.

Each instalment has its own reservation, its own supplier confirmation, its own delivery event and its own consumption record. C5's three reasons all turn on **one** transaction being split: one supplier invoice carrying two valuation bases, one supplier confirmation producing two GST recipients, one internal split the employee cannot see distorting the cliff aggregate. None of that arises across twelve separately confirmed, separately delivered, separately invoiced months. So each instalment runs the Section 7 algorithm fresh, including class selection, and a different, sooner expiring balance appearing since the previous month may pay the next instalment. Section 16, Employee 1 shows exactly this, with a reward paying October and flexi paying November and December.

**The counsel question this raises, and it is not resolved here.** Whether a twelve month membership is twelve monthly perquisites or one annual perquisite delivered in instalments is a characterisation question with the same shape as Q-01, and nobody has asked it. If counsel says it is one annual perquisite, this rule is wrong and the class must be pinned at the first instalment. Added to the open questions with tax counsel as owner. The employee is told the first time a different balance pays, under the same disclosure principle as D6.

## 8.6 Multi session packs: E5

A pack is a different object from a recurring membership. A membership renews and can be stopped. A pack is bought once, for a fixed number of sessions, and the employee has already committed to the whole thing.

**A multi session pack's full value is reserved at purchase, and consumes one session at a time.** RECOMMENDED, labelled SOURCED, basis B-B (ClassPass, Mindbody). Each session converts its share from reserved to consumed only when that specific session's proof of delivery lands. Sessions not yet delivered stay reserved, not consumed, until they are delivered, cancelled, or the funding balance expires under Section 10, at which point the undelivered portion follows ordinary expiry rather than a reversal. Section 9.2 rows 7a and 7b work through both variants.

**Two consequences of per session consumption that the register does not spell out, and this specification does.** A no show on one session of a pack releases only that session's share, not the whole pack (Section 9.2 row 3). And G5's boundary rule, which tests whether delivery falls inside a grace window, cannot be applied to a pack whose sessions have no booked dates. Both are flagged at the end of this document.

## 8.7 Proof of delivery: E6

| Channel | What counts as proof |
|---|---|
| API | A supplier system event tied to this specific reservation id |
| Portal | The supplier marks the reservation delivered inside the portal |
| WhatsApp, email, phone, meaning the manual channels | An employee check-in code shown at the point of delivery, entered or read back by the supplier before delivery is marked |

RECOMMENDED, labelled SOURCED, basis B-B (Practo, cult.fit). Supplier confirmation alone suffices on API and portal channels because those channels attach the confirmation programmatically to the reservation itself. Manual channels, which is most suppliers at launch (wp-112), require the check-in code in addition, because a manual confirmation carries no equivalent system level tie to the specific booking.

**A manual channel delivered event with no matching check-in code does not consume.** DERIVED from constraint 5, and not stated in the register. The reserved value **stays reserved**, the booking is marked delivery unverified, and queue 9 resolves it to either a consumption or a fulfilment failure. It is not consumed and then investigated.

The reason this has to be explicit is that it is the most common case at launch, not an edge. Most suppliers confirm by WhatsApp or email, and a supplier marking a booking delivered is one unverifiable signal from the party with the incentive to send it (13.2 vector 4). Consuming on that signal alone and investigating afterwards is ambiguity consuming, which constraint 5 forbids. Reason code `DELIVERY_UNVERIFIED`, and the corresponding row is in 8.10.

**Why the value stays reserved rather than releasing.** Constraint 5's default is release, and release is the correct behaviour once the wallet concludes the service did not happen. Here it has not concluded anything yet: a supplier has asserted delivery and the employee may well have received the service and simply not shown a code. Releasing immediately would let the employee spend value against a service they have already had. Holding it reserved keeps the value unavailable for other bookings while the question is open, and queue 9 resolves it in one direction or the other. **If queue 9 cannot resolve it, it releases**, because that is the default constraint 5 sets for an outcome the wallet genuinely cannot determine.

**The hold is bounded, and it cannot outlast the funding balance.** DERIVED, recorded at the end of this document, and it corrects a gap the first version of this round left open. A reserved value has no natural end date of its own, and constraint 5's release default is not itself a deadline. Left unbounded, an unresolved `DELIVERY_UNVERIFIED` case could still be sitting reserved when its funding balance reaches a flexi sweep or a reward expiry, and 9.2 row 7a sweeps undelivered reserved value on the ordinary expiry timetable. An outcome the wallet never determined would then end as a loss to the employee, taxed if it was flexi, which is exactly the ambiguity consuming constraint 5 forbids, arriving through the calendar rather than through the ledger.

**The rule.** A `DELIVERY_UNVERIFIED` case must resolve, on queue 9, before the earlier of a resolution window and the funding balance's own freeze or expiry boundary (G1's freeze, or a reward's expiry). **The resolution window's length is unknown, not in pack**, and belongs with ops leadership, the same owner as the other queue response times at Section 14.2. Whichever arrives first, an unresolved case releases at that boundary rather than being swept or expiring still reserved, and it is treated as a fulfilment failure with a make good offered under 9.4, never consumed and never allowed to be swept unverified.

## 8.8 Price variance: M1

**The rule stated in one place, without the contradiction the first version of this round carried.** DERIVED correction, recorded at the end of this document. The register's own wording, "the reserved price is honoured, regardless of what the supplier later quotes", sat next to "above the tolerance the booking is reserved again at the new price", and the second sentence draws more from the employee's balance than the first promises. Both cannot be true of the same reservation. This is what those two sentences actually mean, read as one rule rather than two competing ones.

**Inside the tolerance, the reserved price is honoured absolutely.** The employee is never held to more than they were shown at reservation. Any variance the supplier later quotes, up to the tolerance, is absorbed at WorkPerks' cost and never drawn from the employee's balance. This is the promise D6's disclosure makes and it is not reopened by a supplier's later quote.

**Above the tolerance, the original reservation stands untouched, and the increase is a new, separately disclosed draw.** The wallet does not silently enlarge the existing reservation. It proposes a fresh reservation for the increment only, pinned to the same paying class as the original booking under the 8.4 pinning rule, and discloses it to the employee under the same D6 principle before it commits: which balance, how much more, and what remains. **If the employee's balance in that class cannot cover the increment, the increment is refused, the original reservation stands at its originally disclosed price, and the excess is a WorkPerks cost line item, absorbed the same way an above-tolerance amount inside the cap already is.** No booking is silently stranded between an old price and a new one, and no additional value is ever drawn without its own disclosure.

RECOMMENDED, labelled ASSUMPTION, basis B-B.

**The tolerance threshold is not specified anywhere in the register or the research: unknown, not in pack.** It needs a value before this rule can run, and it belongs with whoever owns supplier contracting, the same owner as F1's absorption cap.

## 8.9 Never negative: M8

Available balance never goes negative. No code path, no ops override, no exception category permits it. RESOLVED, labelled SOURCED, basis B-B and D-017. Every payment service provider studied rejects capture against an expired authorisation outright, and nobody anywhere documents accept and go negative as a designed state.

**M8 is defined over committed value, not only over available.** DERIVED, and not stated in the register, which says only that available never goes negative. Available alone is too weak a test, and B6 is the case that shows why. A restated payroll file can lower an entitlement below what has already been consumed and reserved against it. B6's formula floors available at zero, so available never goes negative and M8 reads as satisfied, while committed value, meaning consumed plus reserved, sits above the entitlement. That is a real hole in rupees whatever the available figure says.

**Committed value = consumed + reserved. M8 requires committed value never to exceed the current entitlement for that sub balance.** Where a restatement breaks that:

1. **Consumed value is never clawed back** (B6, constraint 2). It stays consumed. The excess is carried on a WorkPerks cost line under 9.4's make good rule, and the shortfall is a commercial conversation with the employer, not a debit against the employee.
2. **Standing reservations against the restated sub balance are released**, oldest first, until committed value is back inside the entitlement. **Where consumed value alone already exceeds the restated entitlement, releasing every reservation will not close the gap**, because consumed value is never clawed back under B6 and constraint 2. The residual sits on a WorkPerks cost line under 9.4 and the shortfall becomes a commercial conversation with the employer. Section 16, Employee 2 is exactly this case: Rs 8,000 consumed against a restated entitlement of Rs 6,000, so releasing the Rs 2,000 reservation brings committed value to Rs 8,000 and still leaves Rs 2,000 outstanding. Each released reservation carries reason code `ENTITLEMENT_RESTATED_BELOW_COMMITMENT` and goes to queue 2, so the employee is told rather than discovering it at the venue. **The wallet releases the reservation and tells booking; it does not cancel or refuse the booking itself, consistent with 8.1.**
3. **A confirmed booking whose delivery is imminent is not released automatically.** It goes to queue 2 for a human call, because releasing a booking someone is about to turn up for causes a worse failure than the accounting one it fixes.
4. If a reservation released this way is one the supplier subsequently confirms, 8.4's late confirmation path applies and the re-draw is pinned to the same class as always.

**Section 16, Employee 2 shows this case and resolves it by letting the TTL expire, which dodges the delivery branch rather than exercising it.** That is recorded at the end of this document.

Every other rule in this section, the re-reservation in 8.4, the tolerance in 8.8 and the make good rules in Section 9, is written specifically so a shortfall never needs to be forced through as a negative balance. Where a shortfall would otherwise occur, the correct behaviour is always release, refuse, or route to an ops queue.

## 8.10 Every booking event, its balance effect, and its reason code

Event names in the first column are booking's own, from the T4 state machine at Seam 2.

| Event | Meaning | Balance effect | Reason code | Note |
|---|---|---|---|---|
| requested | Employee or app asks to book. The wallet runs the Section 7 affordability check | None. Balance untouched | not applicable, pre-ledger | If the check fails here the flow ends in a refusal and never reaches a reservation |
| held | The wallet accepts the reservation | The planned draws move from available to reserved, per Section 7 | `RESERVED` | This is the moment value becomes unavailable (E1) |
| confirmed | Supplier confirms it will deliver | No further ledger effect. The TTL clock stops applying | `CONFIRMED_RESERVATION` | The reserved amount is unchanged. Only its release risk changes |
| delivered, proof complete | Proof of delivery received in full for the channel (8.7). On a manual channel that means supplier confirmation **and** a matching check-in code | Reserved converts to consumed, permanently | `CONSUMED` | For a session pack, fires once per session, not once for the whole pack (8.6) |
| delivered, proof incomplete | A manual channel supplier marks delivered with no matching check-in code (8.7) | **No conversion. The value stays reserved**, until the earlier of the resolution window and the funding balance's freeze or expiry boundary. At that boundary an unresolved case releases and is treated as a fulfilment failure, never swept or expired while still unverified | `DELIVERY_UNVERIFIED` | Queue 9 resolves it to a consumption or a fulfilment failure. Consuming here would be ambiguity consuming, which constraint 5 forbids, in the most common case at launch |
| settled | Supplier is paid | No effect on the employee's balance | not applicable | Out of scope. Seam 3, T9 owns the payment cycle |
| cancelled, inside the supplier's window | Employee cancels before the free cancel cutoff | Reserved releases to available in full | `RELEASED_CANCELLED_FREE` | Section 9.2 row 1 |
| cancelled, outside the supplier's window | Employee cancels after the cutoff | Reserved releases. A fee may be drawn per F1 | `RELEASED_CANCELLED_FEE` or `FEE_DEDUCTED` | Section 9.2 row 2 |
| failed | Reservation could not be completed, no fault of the employee | Reserved releases to available in full | `RELEASED_FAILED` | For example a technical failure before confirmation |
| TTL expiry | No confirmation arrived inside the channel TTL | Reserved releases to available in full | `RELEASED_TTL_EXPIRED` | 8.3. The wallet notifies booking and does not cancel the booking itself |
| no show | Employee did not present | Reserved releases to available by default. For a session pack, only that session's share releases | `RELEASED_NO_SHOW` | Section 9.2 row 3. The strike counter increments unless the slot was backfilled |

## 8.11 Reservation lifecycle

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Reserved: wallet accepts, value becomes unavailable (E1)
    Requested --> Refused: no eligible or sufficient balance (D4)
    Refused --> [*]
    Reserved --> Confirmed: supplier confirms. API and portal auto, manual needs a check-in code at delivery (E6)
    Reserved --> AutoReleased: TTL expires, no confirmation arrived (E2)
    AutoReleased --> LateConfirmed: confirmation arrives after the release
    LateConfirmed --> Reserved: reserve again, if the balance still allows it (E3)
    LateConfirmed --> OpsException: not possible, ops exception plus make good (E3)
    Confirmed --> Delivered: proof of delivery received (E6)
    Delivered --> Settled: supplier payment cycle, T9, out of wallet scope
    Settled --> [*]
    Reserved --> Cancelled: employee cancels, Section 9.2 rows 1 and 2
    Confirmed --> Cancelled: employee cancels, Section 9.2 rows 1 and 2
    Confirmed --> NoShow: employee does not present, Section 9.2 row 3
    Confirmed --> SupplierCancelled: supplier cancels, Section 9.2 row 5
    Cancelled --> [*]
    NoShow --> [*]
    SupplierCancelled --> [*]
```

---

# 9. REVERSAL LOGIC

## 9.1 How to read this matrix

One row per scenario from decision group F, plus the two boundary cases the scope contract calls out by name: partial delivery of a session pack, and a refund landing after the year end sweep. Every row answers the same four questions. What happens to the balance, who bears the cost, what the employee sees, what ops does.

The governing default sits above all of it. **Ambiguity releases, it never consumes** (constraint 5). Where the wallet cannot tell what happened, value goes back to available and the question goes to a queue.

## 9.2 The matrix

| Scenario | Balance effect | Who bears the cost | What the employee sees | What ops does |
|---|---|---|---|---|
| **1. Cancel inside the supplier's window** | Reserved releases to available in full, immediately | Nobody. No fee exists inside the window | "Cancelled, no charge." Balance restored | Nothing. Fully automatic |
| **2. Cancel outside the supplier's window** (F1) | The reservation releases **in full, always**. Within a per employee annual absorption cap, WorkPerks absorbs the supplier's fee. **Above the cap the fee is carried on a WorkPerks cost line and recovered commercially. It is never drawn from a wallet balance.** See 9.2a | WorkPerks throughout, with above cap fees a commercial recovery question. **The cap's shape is ASSUMPTION, basis B-B and wp-075. The cap's rupee value is unknown, not in pack, and belongs to commercial** | Inside the cap: "cancelled, no charge, this used part of your annual protection allowance." Above the cap: cancelled, no charge, plus a notice that repeated late cancellation is visible to their employer | Tracks the running annual cap usage per employee and flags a pattern to the employer relationship owner. No M8 dead end, because no balance is debited |
| **3. No show** (F2) | Released by default, in full. For a multi session pack, only that session's share releases and the rest of the pack stays reserved (8.6, DERIVED from E5) | **The supplier, by default, and this has to be said rather than left as "nobody".** Under A1 and A2, settlement pays a supplier on consumption, and Seam 3's own event table has no settlement effect for a released no show. A released reservation converts nothing, so nothing is invoiced for that slot: the supplier held it, turned other custom away for it, and is paid nothing. That is a structural consequence of the pay on consumption model, not a wallet rule, and it sits in tension with 1.3's promise that a supplier is not the one who absorbs a booking they did not cause to fail. **Whether WorkPerks compensates the supplier commercially for an unfilled slot, in the way F1 absorbs an out of window cancellation fee up to a cap, is undecided: unknown, not in pack, and belongs to commercial with the supplier relationship owner.** Repeat employee behaviour costs booking privileges, not money, and that part is unaffected by how the supplier side is eventually resolved | Balance restored. **The strike count, the three strike suspension and the backfill waiver are booking's, not the wallet's**, and appear to the employee from that surface. The cult.fit precedent (SOURCED, B-B) informs the policy but the policy does not live here | Wallet: release the value and emit a no show event. Nothing else. **The wallet holds no strike counter, no slot identity and no backfill feed, and has no seam that would give it any of them.** A dispute goes to queue 5 |
| **4. Quality make good** (F3) | Inside the make good window, a replacement booking of equal value is issued automatically, with no further draw from the employee. Beyond the window, no automatic reversal, and ops decides case by case | WorkPerks or the supplier, per the supplier contract. That allocation is a settlement question at Seam 3, out of scope here | Automatic replacement offer inside the window, with an explanation. Case by case response beyond it | Sources a replacement if one is not automatically available, on queue 6 |
| **5. Supplier cancels, at any stage including after consumption** (F5) | Full release of the reserved or consumed amount, plus a make good, unconditionally. No window, no fee, regardless of how far delivery had progressed. **Where the funding balance no longer exists at full value**, meaning a swept flexi year, an expired reward clock, a grant voided on a leaver freeze, or an entitlement restated down under B6, there is nothing to release into: the value follows the stranded value path at 9.3 and the make good follows 9.4 as a re-issued booking on WorkPerks' cost line | WorkPerks or the supplier, per contract. A settlement question out of scope here | Automatic notification, value restored or a replacement offered, no action required from them | Nothing routine unless a replacement needs manual sourcing, which queues as row 4. Supplier fault is unconditional across every comparator studied, Practo and Thyrocare included (D-019). No comparator anywhere makes it windowed or fee bearing |
| **6. Duplicate bookings** (F6) | **Duplicate detection belongs to booking (T4), not the wallet.** Slot identity is a booking and catalogue concept the wallet does not hold. The wallet's only residual obligation: refuse a second reservation against the same booking reference. Nothing moves | Not applicable | A refusal from the booking surface, not the wallet | Nothing. **This row was a seam violation in the first version of this specification** and F6 is restated as an inbound expectation at Seam 2 rather than a wallet rule. Recorded at the end of this document |
| **7a. Multi session pack, undelivered sessions run out the clock** | Not a reversal. The undelivered portion releases to available and then follows the ordinary expiry rule for whichever balance funded it (Section 10) | Nobody. It is an ordinary expiry | The usual expiry warnings covering the pack's remaining value like any other balance | Standard expiry handling only |
| **7b. Multi session pack, supplier stops delivering** | Treated exactly as row 5. Full release of undelivered value plus a make good, unconditionally | WorkPerks or the supplier, per contract, same as row 5 | An unprompted notice that the supplier has stopped, and what the make good is | Same as row 5, and may need to source an alternative supplier since the original one is gone |
| **8. Employee disputes a delivery** (L2) | **Release pending resolution.** The default on ambiguity is release, and a dispute is ambiguity. The released value returns to the balances it came from, and the booking keeps its paying class | Undetermined until the dispute resolves. If it resolves against the employee the value is drawn again **inside the original paying class only**, per the pinning rule at 8.4. If the original class can no longer cover it, the case stays on the queue and ops resolves it as a make good rather than re-planning into the other class | The value is back in their balance while the dispute is open, with the dispute shown as open in their history | Queue 5. Checks the check-in code and the supplier confirmation, then resolves to either a confirmed delivery or a fulfilment failure. Where the original class can no longer fund a re-draw, resolves as a make good on WorkPerks' cost line (9.4), never by crossing classes |
| **9. Refund lands after the year end sweep** (F4) | **No wallet balance is created.** The value is recognised as a WorkPerks payable to the employer, tagged to the original booking. **DEFERRED** as to where it finally goes. See 9.3 | Undetermined, pending counsel. WorkPerks carries the liability in the meantime | Nothing directly. The booking is already closed from the employee's side, and no balance of theirs changes | Recognises the payable, tags it, reports it as an open item. Queue 7 |

## 9.2a Why a cancellation fee is never a wallet debit

DERIVED, and this corrects the first version of this specification, which drew above cap cancellation fees from the employee's balance. Recorded at the end of this document.

That draw broke three things at once.

1. **J1 enforcement point E3.** Every debit must resolve to a catalogue SKU supplied under a live supplier contract, and a debit that cannot name its SKU and contract is refused, not queued. A cancellation fee names a service that was never delivered. It cannot satisfy E3.
2. **C5.** The fee was run back through the Section 7 algorithm, which would re-select a paying class. A booking reserved against flexi could have its cancellation fee drawn from a reward, which is one booking touching two tax classes by a side door.
3. **The perquisite characterisation.** Under A1 flexi is the employee's own CTC money, carried as an entitlement precisely so it can be a benefit. Spending it on a penalty is not a benefit, and it is the characterisation the whole balance model exists to preserve.

There was also a dead end in the original row: if the fee would breach M8 the case "queues for a manual call", but H2 forbids ops creating value, so nobody was told who pays.

**The rule.** A cancellation fee is a commercial cost between WorkPerks and the supplier. It is carried on a WorkPerks cost line, absorbed within the per employee annual cap, and recovered commercially above it. The employee's balance is never debited for a service they did not receive, at any value, under any cap.

**What "recovered commercially" means, and what it does not.** It means the supplier relationship owner addresses a pattern of late cancellation with the employer, and the employer's contract may address persistent individual behaviour. It does not mean an invoice to the employee and it does not mean a wallet debit. **Who ultimately bears an unrecoverable fee is a commercial decision with no answer in the register: unknown, not in pack**, and it belongs with whoever owns F1's cap value.

## 9.3 F4, the hole, and the interim rule

This is a real hole, not a detail to smooth over. **Owner: tax counsel, via Q-04.** The wallet cannot decide it.

Constraint 1 forbids a cash route to the employee, so paying a late refund out to them is not available regardless of what counsel says. But by the time a late refund arrives the employee's flexi year is already closed and swept, so crediting it back into that year's balance is not available either. Whether the value can legally return to the employer, must be carried into the following tax year, or has some third disposition, is open. It is not a decision this document can make. R-A's enforcement point E8 is relevant and does not settle it: the refund path returns value to the balance it came from, and where that balance no longer exists it returns to the employer, but E8 is a closed loop control and not a tax answer.

**The interim rule, D-026, is not a resolution.** It exists so the position does not get worse while the question is open. But D-026 as the register wrote it says "clearing balance", and a clearing balance holding employee attributed value for an indefinite period is WorkPerks holding employee money. That contradicts A3, which is RESOLVED, tiered SAFETY, and changeable by nobody, and it is float in everything but name. **This specification therefore implements D-026 in a form that does not create that contradiction, and records the change at the end of the document.**

**Implemented as: a WorkPerks payable to the employer, not a wallet balance.** DERIVED from D-026 read against A3 and constraint 2.

1. The value is recognised as a **liability owed by WorkPerks to the employer**, tagged to the originating booking, employee and tax year. It is a line on our own books.
2. **No wallet balance of any kind is created.** No employee attributed spendable value exists anywhere, so there is nothing for A3 to be violated by and nothing an employee could ever be paid from.
3. **The only two permitted exits are settlement to the employer, or a WorkPerks cost line if counsel says the value cannot go to the employer.** Both require the Q-04 answer. There is no third exit and no employee facing exit at any value.
4. The open total is a reported metric (Section 15.2), reported to the employer as an open item rather than netted into their return figure.

**What is still deferred.** Whether the liability settles to the employer, is carried into the following tax year, or has a third disposition, and the GST credit note treatment, which must go to the original recipient of the supply and therefore depends on the merchant of record answer. Owner remains tax counsel via Q-04. What is no longer open is whether WorkPerks holds employee money in the meantime. It does not.

## 9.4 What a make good actually is

Three rows above call for a make good, and one register decision cuts across all of them. H2 says no adjustment may create value without referencing a funding source. A make good frequently arises precisely when the funding source has gone: the entitlement was restated downward, the reward was voided on a leaver freeze, or the boundary has passed.

**Implemented as: a make good is a re-issued booking carried on WorkPerks' own cost line, never a credit posted into a wallet balance.** DERIVED from F3, F5, H2 and M8 together. That keeps H2 intact, keeps M8 intact, and keeps the closed loop position intact, because no spendable value is minted anywhere.

**The register does not say this**, and it does not say what a make good is worth when no equivalent booking can be sourced, nor what a make good means for a person who has already left the employer. Both are recorded at the end of this document with an owner.

---

# 10. EXPIRY LOGIC

## 10.1 Two regimes, and why they cannot share a reminder calendar

| | Flexi | Reward |
|---|---|---|
| Anchor | The employer's tax year, ending at their final payroll run | Each grant's own clock start |
| Clock length | One tax year, per employer configuration (G1) | **DEFERRED.** Build placeholder 90 days (G2), explicitly a placeholder and not a decision |
| Trigger event | Sweep. One calendar date shared by every flexi sub balance every employee of that employer holds | Expiry. A different date for every grant, because every grant started on a different day (C3) |
| Freeze before trigger | New reservations frozen 14 days before the sweep (G1, the 14 is ASSUMPTION) | No freeze window is specified anywhere: unknown, not in pack |
| Warning cadence | T-60, T-30, T-7 days before the sweep (G3, ASSUMPTION) | T-30, T-7, T-1 days before expiry (G3, SOURCED, Empuls) |
| Rollover | Never. Structural, not discretionary (G4, RESOLVED) | **DEFERRED** to tax counsel (G4, reward limb, blocked on Q-01) |
| Unused value | Swept to the employer, taxed to the employee (constraint 2) | Returns to the employer, reported as our miss (constraint 2, wp-033) |

A grant issued in week one of the year and a grant issued in week forty are on two entirely different clocks measured from two entirely different starting points. A single fixed reminder date would land at a wildly different point in each grant's own life. Flexi is the opposite shape: every employee's flexi sub balance shares one sweep date, because the employer sets it once for the whole tax year. So flexi warnings are calendar anchored, counting down to a shared date, and reward warnings are grant anchored, counting down to that grant's own date. This is one reminder engine run off two anchor rules, not two engines.

## 10.2 Flexi, annual

**G1, sweep timing.** The sweep date is per employer configuration, defaulting to their final payroll run. There is no statutory sweep. It is an ordinary consequence of s.15 of the Income-tax Act 2025 charging salary when it falls due, and s.392(5) permitting a catch up adjustment within the same tax year (SOURCED, R-B). R-D corroborates from practice: a proof cutoff commonly in January or February, unclaimed value processed as taxable in the March payroll. **The sweep date is a configuration input, not a constant** (D-011).

New reservations freeze 14 days before the sweep date. **The 14 is an ASSUMPTION.** No source gives a day count. R-D confirms freeze windows exist in practice, not their length. The pilot employer's actual payroll calendar should replace this figure as soon as it exists.

**A collision the register creates and does not resolve.** G1 freezes new reservations at T-14. G3 sends a final flexi warning at T-7, which is seven days inside the freeze. Both are decided in the register and both stand as written here. The only honest implementation is that the T-7 message states the value can no longer be reserved against and will be swept, rather than urging the employee to use it. This is recorded at the end of this document.

**G4, flexi limb, rollover.** Never, and the reason is structural rather than a policy choice. The salary was charged when it fell due under s.15, and every Table IV nil band resets per tax year. Rollover cannot preserve a tax position already fixed by the date the salary fell due. RESOLVED, labelled SOURCED, basis R-B and D-010. Whether an employer carries a commercial balance forward, having already taxed it, is their question and not ours.

## 10.3 Reward, rolling per grant

**G2, clock length.** DEFERRED to the product owner, after tax counsel answers Q-01, whether a reward is taxed at grant or at consumption. No Indian recognition platform discloses a default or a typical clock length. Every one says employer configurable and stops there (Q-31).

The build default is 90 days. **It is a placeholder for engineering to build against, not a decision.** If Q-01 lands on taxed at grant, a long clock becomes actively harmful, because an unspent, already taxed reward is a tax bill for value the employee never received, and the clock would need to shrink rather than grow. There is also no relief anywhere for a perquisite taxed at grant that later expires or is revoked; R-B found no provision, form field or mechanism, and s.392(5) reaches only within the same tax year (Q-23).

**A fourth expiry shape worth carrying forward.** Pluxee moves unspent meal card value into a less restricted internal balance at year end, rather than forfeiting it or returning it to the employer. This cannot work for flexi, where the tax position is fixed at the date the salary fell due. It is a live option for rewards, and it would soften the expiry problem considerably if Q-01 lands on taxed at grant, because a downgrade to a less restricted but still spendable balance is a materially better outcome for an employee who has already been taxed than an outright forfeiture. **Not adopted here.** Recorded as a variant worth putting to counsel alongside Q-01.

## 10.4 Warning cadence: G3

Reward: 30, 7 and 1 days before expiry. SOURCED, from Empuls, and the only concrete cadence figure found anywhere in either benchmark. Flexi: T-60, T-30, T-7 before the sweep, labelled ASSUMPTION, because no source gives a cadence for an annual flexi boundary.

**Grants shorter than 60 days use a percentage of the clock, not fixed day offsets.** The register states this as a rule shape without percentages, and none exist anywhere in the pack or the research. **The exact percentage thresholds are unknown, not in pack.**

For illustration only and not as a spec value, scaling the 30, 7 and 1 day cadence proportionally against the 90 day build placeholder would give roughly 33 percent, 8 percent and 1 percent of the grant's own clock length. Labelled DERIVED, illustrative. This arithmetic combines a SOURCED cadence with an unset placeholder clock, so it must not be read as a resolved rule until G2 itself is decided. It is shown only so an engineer can see the shape of a percentage based cadence.

## 10.5 Bookings across a boundary: G5

A reservation made before an expiry boundary but scheduled to deliver after it is honoured only where delivery falls inside a grace window. Outside that window the reservation is blocked at the point of booking, with an explanation. RECOMMENDED, labelled PROPOSED, basis none.

**The grace window's length is not specified anywhere in the register or the research: unknown, not in pack.** It needs a value from the same owner as the flexi freeze window and the reward clock length before this rule can run.

**And a case G5 cannot decide at all.** G5 tests a delivery date. A multi session pack whose sessions are undated has no delivery date to test, and a recurring membership month straddles the boundary by construction. Section 16 shows both. This gap is recorded at the end of this document.

## 10.6 Two things expiring in the same week: G7

This falls out of Section 7's algorithm and needs no separate rule. RESOLVED, labelled DERIVED, basis D1 and D6. Soonest expiry pays first, so if a reward and a flexi sub balance both expire in the same week and only one can be used for a given booking, the algorithm already picks whichever is closer to expiring, and D6 discloses that choice before the booking is confirmed.

## 10.7 Both timelines

```mermaid
timeline
    title Flexi, annual regime, one tax year
    Year start : Sub balances active and fresh
    T-60 days to sweep : First warning (G3, ASSUMPTION)
    T-30 days to sweep : Second warning (G3, ASSUMPTION)
    T-14 days to sweep : Freeze, no new reservations (G1, ASSUMPTION)
    T-7 days to sweep : Final warning, inside the freeze (G3, ASSUMPTION)
    Sweep, the employer's final payroll run : Unused value swept to the employer and taxed to the employee. Never rolls over, structurally (G4)
```

```mermaid
timeline
    title Reward, rolling regime, per grant, build placeholder 90 days
    Grant issued : Clock starts, from the expiry clock start field (Seam 5)
    T-30 days to expiry : First warning (G3, SOURCED, Empuls)
    T-7 days to expiry : Second warning (G3, SOURCED, Empuls)
    T-1 day to expiry : Final warning (G3, SOURCED, Empuls)
    Expiry : Unused value returns to the employer and is reported as our miss (wp-033, constraint 2). Rollover DEFERRED to tax counsel (G4, reward limb)
```

---

# 11. THE URGENCY SIGNAL AND THE EMPLOYEE'S OWN RECORD

## 11.1 Why this is a product output, not a field

The wallet is the only system in this product that knows, for every rupee, exactly how much is left and exactly how long it has. Every other utilisation lever this project has, meaning discovery, recommendation and campaigns, depends on that fact existing and being accurate, and none of them can manufacture it. Given how this category has performed everywhere it has been measured, fewer than one redemption per user ever at Vantage Circle, 5.5 percent at Reward Gateway, and a 25 percent ceiling even at Wellhub after more than a decade, all SOURCED at wp-013, the urgency signal is not a minor field on a balance object. It is the mechanism through which this product either does better than the rest of the category or does not.

wp-063 is often cited here as the reason the timing is good. It should be cited carefully. Phase 1 established that the Rs 15,000 in wp-063 is Table IV Sl. No. 4, the nil valuation for gifts, vouchers and tokens, that it reads below rather than up to, that it is a cliff rather than an allowance, and that the annual meal figure in the same record is not in the Rules at all. wp-063 carries confidence `sourced` and should not.

## 11.2 The field list: I1

| Field | Applies to | Description | Refresh trigger | Label |
|---|---|---|---|---|
| `balance_id` | Both | Unique id of the sub balance or grant | Structural | Not applicable |
| `balance_type` | Both | `flexi_sub_balance` or `reward_grant` | Static | Not applicable |
| `tax_rule_key` | Flexi | The Table IV entry this sub balance is keyed to (C1, D-022) | Static | SOURCED |
| `earmark` | Reward | The earmark category, null if fungible (C4) | Changes only if the employer widens an earmark | PROPOSED |
| `unused_amount` | Both | Rupees still available to spend | Every ledger movement, plus daily | DERIVED, I1 |
| `expiry_date` | Both | Flexi: the employer's configured sweep date (G1). Reward: this grant's own clock end (G2, placeholder) | On config change, or at grant | SOURCED mechanism, ASSUMPTION magnitude |
| `days_to_expiry` | Both | `expiry_date` minus today | Daily clock, plus every ledger movement | DERIVED, I1 |
| `freshness_state` | Flexi | `fresh`, `stale` or `expired_feed` (B2) | Every payroll feed cycle | ASSUMPTION, B2 |
| `as_of_date` | Both | The date the underlying figure was last confirmed correct | Every feed cycle or grant event | SOURCED, constraint 6 |
| `sl_no_4_aggregate_ytd` | Both | The running cliff total, employee plus household, for the tax year | Every booking touching the aggregate | SOURCED, C6 |
| `sl_no_4_cliff_risk_flag` | Both, where the SKU category is gift, voucher or token tagged | True if the household year to date aggregate is close to Rs 14,999 | Every booking touching the aggregate | SOURCED, C6. **The margin that sets "close" is unknown, not in pack** |
| `last_movement_reason_code` | Both | The reason code from the most recent ledger event (Sections 8 and 9) | Every ledger movement | DERIVED. Supports the history at 11.6 |

## 11.2a Freshness on a reward grant

Constraint 6 requires every balance to carry an as of timestamp and a freshness state. The field list narrows freshness to flexi and never says why. DERIVED clarification, recorded at the end of this document.

**A reward grant is event sourced, not feed sourced.** It comes into existence from a discrete grant event carrying its own timestamp, not from a batch file that can go stale. So a grant's as of date is its grant timestamp and it is always current at that date. It carries no feed derived `freshness_state`, because there is no feed behind it to go stale.

**That is a deliberate narrowing of constraint 6 and it is UNPLACED pending product owner sign-off.** Constraint 6 is SAFETY tiered, so a narrowing of it cannot be presented as settled by this document alone. Until it is signed off, treat reward grant freshness as an open item in Section 12 rather than a decided rule. It, because it is not free. A grant made against an employee whose HRMS record has since gone silent under B7, or whose cohort was read from a stale feed, is a current grant held against a possibly stale person. The grant itself is fresh. The grantee's employment state may not be.

**Implemented as:** a grant carries `grantee_feed_state`, the freshness state of the grantee's own HRMS record at the time the grant is displayed, distinct from the grant's own as of date. A grant held against an employee in expired feed state is shown with that qualification, and the employer console can say a reward figure rests on data two cycles old. Owner for the narrowing: product owner.

## 11.3 Refresh triggers

Two, and only two, per I1. **On every ledger movement**, meaning any reservation, release, consumption, expiry, refund or grant event touching this balance. And **daily on the clock**, a scheduled recomputation of `days_to_expiry` and `freshness_state` even when nothing else has happened, because the passage of time is itself an input that changed.

## 11.4 Who consumes it

Per Seam 4 the wallet emits this signal outbound only. Nothing comes back in and the wallet takes no instruction from anything that reads it. T5, the recommendation engine, is the primary consumer, reading unused amount and days to expiry as a ranking signal (wp-113). The employee app reads it directly for the balance and history views. The employer console reads its aggregate shape for the utilisation dashboard, against everyone eligible, and for the unused as our miss report.

In every case **the wallet owns the fact and the consuming system owns whether, and how, to act on it.** The wallet never ranks anything, never decides what to show an employee, and never decides when to send a message.

Access to this signal at individual employee grain is gated by L3, which is DEFERRED to counsel. See Section 15.4.

## 11.5 The messaging cap: G6, and what the wallet can actually enforce

G6 caps outbound urgency messaging at the same cadence each regime already uses for warnings: T-60, T-30 and T-7 for flexi, and T-30, T-7 and T-1 for a reward grant.

**The wallet cannot enforce that, and the first version of this specification claimed it could.** Seam 4 is one directional. The wallet emits and takes nothing back, so it has no mechanism to stop a message any other system decides to send. A rule tiered SAFETY and marked nobody may change it, sitting in a module with no way to enforce it, is worse than no rule, because it creates a belief in a protection that does not exist. This is exactly the drift the scope contract warns about. DERIVED correction, recorded at the end of this document.

**What the wallet actually does, and it is the only thing it can do.** It emits the urgency warning event **only at the G3 cadence**. There is no wallet sourced trigger for an ad hoc nudge, because the wallet never emits one. Any consumer wanting to message outside the cadence has to originate it from its own analysis of the signal, without a wallet event behind it.

**What is therefore outside the wallet.** Whether T5, the employee app, or anyone else sends an additional message on its own reading of the data. That is a product wide policy with a named owner outside this module, and it is stated here as a requirement on consumers of the Seam 4 signal rather than as a wallet rule. Its tier changes from SAFETY to a cross module policy accordingly.

Labelled ASSUMPTION. No Indian consumer protection rule was found governing reminder frequency for a balance of this kind, so the cap is self imposed rather than a compliance requirement. It exists because urgency messaging that exceeds a predictable cadence reads as pressure, and pressure is a trust cost this document treats as real everywhere else it appears, including behind D6.

## 11.6 The plain language history: L1

**Build it.** A plain language history of every balance change, in the employee's own view. RECOMMENDED, labelled SOURCED as a gap, basis B-A.

Every event in Sections 8 and 9 that moves a balance produces one entry, carrying the date, the amount, the balance it touched, the reason in plain words rather than a code, and the resulting available amount. That includes the events an employee would otherwise never see a reason for: a TTL auto release, a late supplier confirmation, a restated payroll file lowering their available amount, an expiry, and an ops adjustment.

The reason this is worth building is in the benchmark. No FBP platform and no recognition platform publishes such a history. A4's explanation is the useful part: FBP was built as a once a year declaration form, because a salary structure election genuinely only changes a few times a year. **A flexi balance that depletes per booking is a different kind of object and no FBP platform has ever had one.** This is one of only two places in the entire benchmark where doing the obvious thing is differentiating.

It is also the direct answer to the employee outcome at Section 1.2 item 4. The whole model asks an employee to trust a number they cannot verify from any other source.

**This subsection is thinner than it should be.** The register resolves that the history must exist and says nothing about retention or visibility period, which is L4, DEFERRED to counsel on the DPDP s.8(7) purpose test, with a floor of one year and a ceiling set by the purpose. Until L4 lands, how far back this history reaches is undecided.
---

# 12. CONFIGURABILITY MATRIX

This is the enterprise product surface and it is the main driver of build cost in the whole specification. Every rule in this document sits in exactly one of three tiers, per decision H1.

## 12.1 The three tiers

| Tier | Meaning | Who may ever change it |
|---|---|---|
| **TAX DETERMINED** | Fixed by the Income-tax Act 2025 and the Income-tax Rules 2026, or by an adjacent regulatory position such as the RBI closed loop test, the PSS Act or the Companies (Acceptance of Deposits) Rules. Nobody configures these, including WorkPerks, because the rule is not ours to set | Tax counsel or the relevant regulator. Never the employer, never ops |
| **SAFETY** | Fixed for the wallet's own integrity: no negative balance, no cross class movement, no cash route, no value creation without a funding source, no movement of value between employees | Nobody. These are the guarantees H2 exists to protect, and they hold regardless of employer size or contract value |
| **COMMERCIAL** | Employer configurable, within whatever tax and safety rules already bound it: sweep date, reward clock, cancellation absorption cap, priority order, warning cadence and similar | The employer, through the employer console, generally with ops or product sign-off on the range of values offered |

**A note on placement before the matrix.** H1 names two fixed tiers, tax determined and safety, and treats everything else as commercial. In practice a third kind of fixed rule appears repeatedly: rules fixed for a regulatory reason that is not a tax rule at all, such as A1's entitlement rather than prefunded structure, which turns on the RBI money is loaded test, or D3's employee funded remainder sitting outside the wallet, which turns on the PSS Act payer element. H1 did not anticipate this class. Rather than invent a fourth tier the register never approved, this matrix places these rules inside TAX DETERMINED and flags each with the word **regulatory** in the tier cell, so a reader can tell the two apart without the register being reopened. Where a decision is DEFERRED and cannot be tiered yet, the matrix says **UNPLACED** and names the owner.

## 12.2 Group A. Funding and instrument

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| A1. Flexi is an entitlement settled through payroll, never prefunded money | Entitlement model | TAX DETERMINED (regulatory) | Global | Finance and counsel jointly, sign-off pending | High. This is the settlement and tax architecture, not a flag. Changing it reopens A2, A3, A6 and A7 at once |
| A2. Rewards are invoiced in arrears, on consumption | Arrears | TAX DETERMINED (regulatory) | Global | Finance, sign-off pending | High. It decides working capital exposure and whether the 365 day deposit clock at A7 ever starts |
| A3. WorkPerks never holds employee money, at any moment | Never | SAFETY | Global | Nobody | High to relax. It is the structural consequence of A1 and it is what keeps constraint 2's no float rule true |
| A4. Balance language never describes money, ownership or a spendable wallet | "A right to book against your declared allowance" for flexi. "A right to book, granted by [name], expiring [date]" for reward | TAX DETERMINED (regulatory) | Global | Legal and product copy, centrally, never per employer | Low to edit the words, high risk if edited carelessly. Ties to R-A enforcement point E11 on marketplace language |
| A5. What happens when the engagement budget is exhausted at the moment of granting | No default exists | UNPLACED, pending the product owner with the engagement budget module | Not applicable | Product owner, Q-32 | Cannot be assessed. DEFERRED. **The wallet's own rule is separate and is settled:** refuse any grant without a valid budget authority reference (K3, D-004), tier SAFETY, global, nobody may relax it |
| A6. Whether an unconsumed reward is a liability, and from when | No default exists | UNPLACED, pending finance | Not applicable | Finance | Cannot be assessed. DEFERRED |
| A7. 365 day deposit ageing on any prefunded balance | Moot while A1 and A2 hold | TAX DETERMINED | Global | Finance and counsel, only if prefunding is ever chosen | High if it ever becomes live. Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii) |
| A8. WorkPerks contracts every supplier as principal, never as agent | Principal | TAX DETERMINED (regulatory) | Global | Counsel and commercial, sign-off pending | High. Touches every contract, invoice and interface string, not just the ledger |

## 12.3 Group B. Flexi entitlement

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| B1. Payroll is sole source. On feed silence, hold last known good, marked stale, for two expected cycles, then stop new reservations | Hold two cycles | COMMERCIAL | Employer, with the cycle count keyed to that employer's payroll cadence | WorkPerks ops at onboarding, not employer self serve | Medium. The freshness logic already exists. The risk is an employer being given a cycle count that does not match their real payroll calendar |
| B2. Three freshness states: fresh, stale, expired feed. The as of date is shown on every figure | States fixed, thresholds at one and two cycles | SAFETY for the states, COMMERCIAL for the thresholds | Global for the states, employer for the thresholds | Nobody removes a state. Ops may tune thresholds per employer | Low, once the freshness field exists on every balance |
| B3. The wallet never prorates. It takes whatever payroll declares, whenever payroll declares it | No proration | TAX DETERMINED (regulatory) | Global | Nobody | High. Proration would make WorkPerks a second entitlement calculator, duplicating payroll's logic and risking disagreement with it |
| B4. A mid cycle grade change follows payroll, prospectively only, never retroactively | Prospective only | TAX DETERMINED (regulatory) | Global | Nobody | Medium. Retroactive change would reopen a tax position already fixed when salary fell due |
| B5. Leaver: freeze at the last working day. Active reservations release. Confirmed bookings honoured only where delivery falls on or before the last working day. Unspent rewards void, and their value returns to the employer and is reported as our miss | Freeze at last working day | SAFETY | Global for the base rule, employer for any grace extension | Nobody changes the base rule. An employer could request a grace period as a separate, explicitly priced concession | High to relax the base rule, because of post departure overspend risk. Low to medium to add a bounded grace window |
| B6. Never claw back consumed value on a restated payroll file. New available equals the restated amount minus consumed, floored at zero | Never claw back | SAFETY | Global | Nobody | High to change. Clawing back consumed value would violate constraint 2 and would require the negative balance path M8 forbids |
| B7. A missing employee is frozen, not deleted, and restored automatically within two cycles | Freeze, two cycle window | SAFETY for freeze not delete, COMMERCIAL for the cycle count | Global for the freeze, employer for the cycle count | Ops sets the cycle count per employer's cadence | Low |
| B8. Payroll wins entitlement, HRMS wins cohort. Every mismatch queues | Payroll for money, HRMS for cohort | SAFETY | Global | Nobody | High. This is the source of truth allocation between two integrations, and changing it re-litigates which system is authoritative for what |

## 12.4 Group C. Balance structure

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| C1. Flexi sub balances are keyed to the tax rule, not the employer's head name | Tax rule keying | TAX DETERMINED | Global | Tax counsel, only if the Rules change | High. It is the core data model, so changing it is a migration rather than a flag |
| C2. No operation exists that moves value between sub balances. Absent from the model, not blocked by validation | Structurally absent | SAFETY and TAX DETERMINED | Global | Nobody | High. Making it configurable means building the exact capability the design deliberately does not have |
| C3. One reward balance per grant, never pooled | Per grant | SAFETY | Global | Nobody | High. Pooling would break per grant rolling expiry and per grant revocation traceability |
| C4. A reward earmark scopes to one catalogue category, set at grant. Widenable by the employer, never narrowable | Fungible unless earmarked, widen only | COMMERCIAL | Employer, at the point of grant, by whoever holds K1 grant authority | The grantor, within the widen only guard | Low to offer the toggle. The never narrow guard is a cheap validation rule protecting a trust event |
| C5. No booking ever draws on a flexi sub balance and a reward together | Never | TAX DETERMINED | Global | Tax counsel only | High. Reopening this reopens D2's split logic, the GST recipient question and the cliff calculation at once |
| C6. Track the Sl. No. 4 aggregate per employee per tax year, including household bookings, against the Rs 14,999 cliff (SOURCED, R-B) | Always tracked, whether or not counsel confirms Sl. No. 4 applies | TAX DETERMINED | Global | Tax counsel decides whether it is still needed, never whether it is switched off in the meantime | Medium now, since it rides on the existing ledger and M4's household attribution. High to retrofit if skipped now |
| C7. Category eligibility is enforced in layers: earmark recorded at issuance, SKU eligibility checked at booking, never at consumption | Layered, issuance plus booking | SAFETY | Global | Nobody | High. With no card this is the only substitute for the merchant category code routing both Indian incumbents rely on (Section 6.4). Weakening it removes the platform's only category control |

## 12.5 Group D. Priority and split

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| D1. Ordering of balances inside each class: soonest expiry first, then most restricted first, then flexi before reward as a tiebreak. **Class selection at 7.3 step 5, meaning which class pays, is a separate rule and is not this one** | As stated, for intra class ordering | COMMERCIAL, named explicitly in H1, for intra class ordering only. SAFETY for class selection, which always uses the fixed Keys 1 to 3 at step 5 regardless of any employer configured intra class order | Employer, for intra class ordering. Global, nobody, for class selection | Employer, through the console, for intra class ordering only | Medium. The intra class ordering has to be built as a genuine configurable function rather than a hardcoded sequence. Any employer set order still has to respect C5 and C2, which are not open to reconfiguration underneath it, and it can never change which class's leader wins at step 5 |
| D2. A single booking may split across balances only within one class, never across flexi and reward | Within class only | SAFETY | Global | Nobody | High. Relaxing this reopens C5 |
| D3. An employee funded remainder is a separate marketplace transaction, structurally outside the wallet | Outside the wallet | TAX DETERMINED (regulatory) | Global | Counsel | High. An in wallet top up leg would introduce the PSS Act payer element inside a single transaction |
| D4. The wallet blocks a booking it cannot fully cover from one class. No top up leg inside the wallet flow | Block | SAFETY | Global | Nobody | High. A top up leg here is a payment screen behind wallet value, which constraint 3 forbids |
| D5. Rupee granularity. Residuals carried, never swept, never rounded away | Carry residuals | SAFETY | Global | Nobody | Low to keep. Sweeping residuals would be cheap to build but is a small recurring breakage event, which constraint 2 forbids |
| D6. No employee override of spending order. Full disclosure of what pays, in what order, and what expires when, before booking | No override, full disclosure | TAX DETERMINED (regulatory) | Global | Tax counsel, only if Q-01 or Q-22 land favourably | High. An override control is a materially bigger build than disclose and proceed, and the tax risk argues against ever shipping it. See the challenge at the end of this document, where the absence of an override is what costs an employee money |

## 12.6 Group E. Consumption lifecycle

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| E1. Value becomes unavailable at reservation, not at request and not at supplier confirmation | At reservation | SAFETY | Global | Nobody | High. Moving this point changes the whole reservation and consumption model, and it protects against the same double spend risk J3 exists for |
| E2. Reservation TTL by confirmation channel: API 24h, portal 48h, WhatsApp or email 72h | As stated. ASSUMPTION, and the weakest evidenced number in this document (Section 8.3) | COMMERCIAL | Supplier | Ops, at supplier onboarding | Low once the per channel TTL mechanism exists. Instrument real supplier response times from day one of the pilot |
| E3. Late confirmation reserves again if available. If not, ops exception plus a make good. Never negative | Reserve again, never negative | SAFETY | Global | Nobody | High. This is D-017 |
| E4. Recurring memberships reserve month by month, not the full term | Month by month | COMMERCIAL | Category, fitness specifically | Product or category owner, not per employer self serve | Medium. Both models are proven feasible elsewhere. The cost is in choosing wrong for the largest single category in the catalogue |
| E5. Multi session packs reserve their full value at purchase and consume one session at a time | Reserve whole, consume per session | SAFETY | Category, as a catalogue SKU property | Nobody at the employer level | Medium. Per session consumption needs the ledger to track partial delivery against one reservation |
| E6. API and portal supplier confirmation suffices on its own. Manual channels also require an employee check-in code | Layered by channel | SAFETY | Supplier | Ops, at supplier onboarding, deciding which suppliers need the check-in step | Medium. Building the check-in code flow is a real feature. Deciding which suppliers need it, once built, is cheap |

## 12.7 Group F. Reversals

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| F1. We absorb out of window cancellation cost up to a per employee annual cap, then the employee's balance bears it | Absorb up to a cap, cap value unset | COMMERCIAL, named explicitly in H1 | Employer | Commercial, in the employer contract | Medium. The counter is easy for the ledger to support. The cap value is an ASSUMPTION with no evidence behind it and belongs to commercial |
| F2. A no show releases by default. Three no shows in a rolling month suspends booking for that day plus two more, escalating on repeat | Release, three strike escalation | SAFETY for release by default, COMMERCIAL for the strike count | Global for release, employer or category for the strike count | Ops or employer, on the strike count only | Medium. The release default cannot move. The strike threshold is a parameter on top of it |
| F3. Automatic re-issue inside a make good window. Ops discretion beyond it | Automatic, then discretionary | COMMERCIAL | Category or supplier, since make good windows plausibly differ by service type | Ops, per category | Medium |
| F4. A refund landing after the year end sweep | No settled default as to final disposition. Interim rule: recognised as a stranded value liability, a WorkPerks payable to the employer. No wallet balance of any kind is created (9.3, E14) | UNPLACED for the final disposition, pending tax counsel. SAFETY for the interim rule that no wallet balance is created | Not applicable for the disposition. Global for the interim rule | Tax counsel, Q-04, for the disposition. Nobody, for the interim rule | Cannot be assessed for the disposition. DEFERRED |
| F5. Supplier fault is unconditional: full release plus make good, no window, no fee, at any stage | Unconditional | SAFETY | Global | Nobody | High to weaken. Every comparator studied treats supplier fault as unconditional (D-019). A window or fee here shifts cost onto the employee, against constraint 5 |
| F6. Duplicate bookings on employee, SKU and slot are detected and blocked | Detect and block | SAFETY | Global | Nobody | Low. The register calls this cheap and low risk either way |
| L2. A dispute defaults to release pending resolution | Release pending | SAFETY | Global | Nobody | Low to medium. Reuses the same release mechanism as E3 and F2 |

## 12.8 Group G. Expiry

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| G1. Flexi sweep date defaults to the employer's final payroll run. New reservations freeze 14 days before it | The employer's payroll run, with a 14 day freeze | TAX DETERMINED that a sweep exists at all (D-011), COMMERCIAL for the exact date and the freeze window | Employer | Employer, at onboarding, against their real payroll calendar | Low to store as a per employer field. The 14 day figure is an unevidenced ASSUMPTION and should be checked against the pilot employer's actual calendar before being treated as a safe template default |
| G2. Reward expiry clock length | No settled default. 90 days is a build placeholder, explicitly not a decision | UNPLACED, pending the product owner after counsel | Not applicable | Product owner, after Q-01 | Cannot be assessed yet. If it is eventually set it becomes COMMERCIAL, scope employer or grantor |
| G3. Warning cadence: rewards at 30, 7 and 1 days before expiry. Flexi at T-60, T-30, T-7. Grants shorter than 60 days use a percentage of the clock instead of fixed offsets | As stated for rewards. Percentages unknown, not in pack | COMMERCIAL | Employer, within the G6 cap | Employer | Low, once the event log at Seam 4 exists |
| G4. Flexi rollover: never, structurally. Reward rollover: undetermined | Never, for flexi | TAX DETERMINED for the flexi limb, resolved | Global | Nobody, for flexi | High to change the flexi limb, because the reason is structural: the tax position is fixed when the salary falls due. The reward limb cannot be placed. **DEFERRED to tax counsel, blocked on Q-01** |
| G5. A reservation crossing an expiry boundary is honoured only if delivery falls inside a grace window. Otherwise it is blocked at booking, with an explanation | Grace window, unsized | COMMERCIAL | Employer, tied to that employer's G1 sweep date | Employer or ops | Medium. Needs booking and the wallet to agree on the boundary for both clocks at once. Cannot be applied at all to an undated multi session pack (Section 10.5) |
| G6. What the wallet itself does: emit an urgency warning event only at the G3 cadence, never an ad hoc one. **What any other system does with the signal once emitted is a separate, cross module question this row does not govern** (11.5) | Wallet emits only at cadence | SAFETY for the wallet's own emission commitment. UNPLACED for the cap on what a consumer does with the signal after receiving it | Global for the wallet's emission. Not applicable for the consumer side, which sits outside this specification | Nobody changes the wallet's emit-only-at-cadence commitment. The consumer side cap has no owner named in this document; see 11.5 | Low to enforce the wallet's own commitment technically, since it is simply the absence of an ad hoc event. **The wallet cannot enforce a cap on what T5 or any other consumer sends on its own initiative, and the first version of this row implied it could** |
| G7. Falls out of D1 automatically | Inherits D1 | No independent tier | Inherits D1's scope | Inherits D1's owner | Not a separate rule to configure |

## 12.9 Group H. Configurability and governance

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| H1. This matrix itself | Not applicable | Not applicable | Not applicable | Product owner | This section is H1's own output, not a rule inside it |
| H2. Ops may adjust within a per adjustment cap. Above it, two person approval. No adjustment may create value without a funding source. None may move value between employees. No debit may post without a named destination (14.3 control 7) | Cap value unset. The five guarantees fixed | SAFETY | Global for the guarantees. Global for the cap value, set once by WorkPerks ops leadership rather than per employer | WorkPerks ops leadership sets the cap number. Nobody relaxes any of the five guarantees | Low to store the cap as a number. High to relax any guarantee, since that is the entire purpose of H2 |
| H3. Every adjustment carries actor, reason code, approver where applicable, and an immutable log entry | Always | SAFETY | Global | Nobody | Low to build once as a logging requirement. High cost of not having it, because there is then no audit trail. See the erasure tension at 14.3 |
| H4. Nine ops queues exist | Fixed set of nine | SAFETY, operational | Global | Nobody removes a queue. Ops may add SLAs per queue | Detailed in Section 14 |

## 12.10 Group I. Signals and reporting

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| I1. The urgency signal, per employee, per sub balance and per grant. Refreshed on every ledger movement and daily on the clock | Full field set, always computed | SAFETY that it exists and is computed honestly, COMMERCIAL for which fields surface to which console, subject to L3 | Global for the computation, employer for the display | Which fields surface where is a product packaging choice. Who may see per employee detail at all is gated by L3, currently DEFERRED | Low to compute, since it is a read only projection over the ledger. Cannot be exposed at individual level to any consumer until L3 and I4 resolve |
| I2. The denominator is everyone eligible, always, in every metric | Fixed | SAFETY, reporting integrity | Global | Nobody, ever | Not a knob. It is the definition, restated in Section 15 |
| I3. Unused value reported as our miss, per employer, split flexi and reward, never hidden | Always shown | SAFETY, reporting integrity | Employer for the report, global for the rule that it is never suppressed | Nobody may suppress it | Low to compute. High cost of suppressing it, both as a trust breach and as a violation of constraint 2 |
| I4. What the employee is told about what the employer can see | No default exists | UNPLACED, pending counsel | Not applicable | Counsel, after L6 | Cannot be assessed. DEFERRED. See 15.4 |

## 12.11 Group J. Integrity

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| J1. Thirteen closed loop enforcement points, enumerated at 13.1 | Fixed enumeration | SAFETY | Global | Nobody | High. This is constraint 1's entire enforcement surface |
| J2. Prevent, detect and accept split for leakage vectors | Fixed, detailed at 13.2 | SAFETY | Global | Nobody | Covered fully in Section 13 |
| J3. Serialise per sub balance. A second concurrent reservation fails with insufficient balance, not a lock timeout | Serialise | SAFETY | Global | Nobody | Low technically, as a concurrency primitive. The specific failure message is a deliberate choice with no config surface |

## 12.12 Group K. Reward grant lifecycle

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| K1. Grantors: manager, HR, admin, or an automated rule. Peer nomination is non monetary only | Role list configurable, peer cap fixed | COMMERCIAL for the role list, SAFETY for the peer cap | Employer for the role list, global for the peer cap | Employer HR admin sets the role list within the fixed peer nomination guard | Low. It is a role permission table |
| K2. Approval required above an employer set value threshold. None below it | Threshold, employer configurable | COMMERCIAL | Employer | Employer HR admin | Low |
| K3. Budget authority: central budget plus per grantor allowance, both checked on the engagement budget module side | Hybrid | SAFETY that the wallet never checks a budget itself, COMMERCIAL for the split between central and per grantor amounts | Employer | Employer, on the budget module side, outside this specification | Medium. Lives mostly outside the wallet. The wallet's only fixed job is refusing a grant without a valid authority reference |
| K4. The eleven field grant record. Any missing mandatory field is rejected, not queued | Reject on a missing field | SAFETY | Global | Nobody | High to relax. Missing fields at grant cannot be recovered later |
| K5. Revocation blocked once any part of a grant is redeemed. Before that, named grounds, a single named authority, dual notification | Blocked after redemption. Grounds and authority set by the employer | SAFETY for the cutoff, COMMERCIAL for the grounds and authority | Global for the cutoff, employer for the grounds | Employer HR policy sets the grounds and names the authority | Medium. **What "redeemed" means against an open reservation is not defined in the register.** See 5.10 |
| K6. Correction: never reduce a grant the employee has already seen. Cancel and reissue, with both events notified | Never reduce | SAFETY, trust | Global | Nobody | Medium. Cancel and reissue is a real flow to build, but cheaper than the silent reduction the register explicitly rejects |
| K7. Notification at grant, then the G3 cadence | At grant plus cadence | COMMERCIAL | Employer, within the G6 cap | Employer | Low |
| K8. Bulk grants report partial success, per row. Never all or nothing | Partial success | SAFETY, operational default | Global | Nobody. Not a per employer toggle | Low |
| K9. Reporting actor and form: the employer, on Form No. 123, row 10 or row 15. Timing and row still open | Actor and form fixed | TAX DETERMINED for the actor and form, resolved | Global | Nobody, for the actor and form. Timing DEFERRED to counsel, tied to Q-01 | High if the timing answer requires event time tax metadata the wallet is not carrying. D-013's dual timestamp is the hedge |
| K10. A grant to an employee unresolved against the current feed is rejected and queued, never held against them | Reject and queue | SAFETY | Global | Nobody | Low |

## 12.13 Group L. Employee trust and transparency

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| L1. A plain language history of every balance change, in the employee's own view | Must exist | SAFETY, trust | Global that it exists | Nobody removes it | Medium. A real feature to build. No FBP or recognition platform studied has ever had one |
| L3. Can HR or a manager see an individual's balance and consumption | No default exists | UNPLACED, pending counsel | Not applicable | Counsel, after L6, plus the client contract template | Cannot be assessed. DEFERRED |
| L4. Retention and visibility period for consumption history | No default exists | UNPLACED, pending counsel | Not applicable | Counsel, on the DPDP s.8(7) purpose test | Cannot be assessed. DEFERRED. Leaves L1's reach undecided |
| L5. Does the employee see the employer's view of their own unused value | No default exists | UNPLACED, deferred to the product owner. **Not counsel dependent, unlike L3, L4, L6 and L7** | Not applicable | Product owner. `00-scope-and-decisions.md` names this owner directly, at priority P2, and it was never grouped with the counsel blocked items the way this document's earlier draft implied | Cannot be assessed until the product owner decides |
| L6. Data Fiduciary or Data Processor | No default exists | UNPLACED, pending counsel | Not applicable | Counsel. Nothing else unblocks it | Cannot be assessed. DEFERRED. Blocks L3, L4 and I4 |
| L7. The DPDP erasure right against the immutable event log required by H3 and Seam 4 | No default exists | UNPLACED, pending counsel and Platform Architecture | Not applicable | Counsel plus Platform Architecture | Cannot be assessed. DEFERRED. A direct conflict between two commitments this project has already made, with no source reconciling them |

## 12.14 Group M. Boundary and operational realities

| Rule | Default | Tier | Scope | Who may change it | Cost to make configurable |
|---|---|---|---|---|---|
| M1. The original reservation is never silently enlarged. Inside the tolerance, variance is absorbed at WorkPerks' cost. Above it, the increment is a new, separately disclosed reservation pinned to the same class, refused and absorbed as a cost line if the class cannot cover it | Honour the original price, disclose any increment separately. Tolerance unset | SAFETY that the original reservation is never silently enlarged, COMMERCIAL for the tolerance value | Global for the no-silent-enlargement rule, supplier or category for the tolerance | Ops, at supplier onboarding, for the tolerance value only | Medium. Requires a price variance check at confirmation time and a second disclosure step, a real build item |
| M2. Convert to rupees at reservation and store rupees. Unit denominated packs are a catalogue SKU concern, not a wallet currency concern | Convert at reservation | SAFETY | Global | Nobody | High to change. Reopens the whole wallet currency model |
| M3. Show the balance, explain when nothing is bookable nearby, emit a supply gap signal. Never hide value the employee holds | Always show | SAFETY, trust | Global | Nobody | Low, once the ledger and the geo catalogue seam exist |
| M4. Household bookings attributed to the employee, consuming their own thresholds. Medical limb open | Attribute to the employee for every head except medical | TAX DETERMINED | Global | Tax counsel, on the medical limb only | High. Feeds directly into C6's cliff aggregate. Wrong attribution breaks the warning signal |
| M5. A mover between employers in the same group is treated as leaver plus joiner. Flexi never transfers | Leaver plus joiner | TAX DETERMINED (regulatory, follows A1) | Global | Nobody | Medium. An actual transfer path would be a new feature, not a relaxed flag |
| M6. A leaver who returns gets a fresh start. No restoration of swept or expired value | Fresh start | COMMERCIAL, weakly evidenced | Employer, plausibly | Product owner or employer policy | Low. Restoring would mean not deleting the old record, but that is not the default |
| M7. Sandbox and pilot data live in a separate tenant. Never flagged balances inside a live tenant | Separate tenant | SAFETY | Global | Nobody | Low. This is what multi tenancy already has to build for client isolation |
| M8. Available balance never goes negative. No path, no ops override, no exception | Never negative | SAFETY | Global | Nobody, not even ops | High to violate. Underlies E3's behaviour, M1's price variance handling and H2's adjustment guard at once |

---

# 13. LEAKAGE AND ABUSE MODEL

## 13.1 J1: the fourteen closed loop enforcement points

RESOLVED as to the first thirteen, labelled SOURCED, basis R-A section 5. R-A enumerated fourteen points and the register removed its E14 from the list, because that point stated constraint 7, which is a tax and entitlement requirement rather than a closed loop one. Mixing the two lists is how a real control gets traded away for a feature. Thirteen remained.

**A new E14 is added by this specification**, covering value stranded by a boundary. It is DERIVED, it is not in R-A's enumeration and not in the register, and it exists because D-026's clearing balance taken literally would have WorkPerks holding employee attributed value while a question is open, which A3 forbids. It reuses the identifier E14 because R-A's original E14 was withdrawn and the identifier is free. Recorded at the end of this document.

| Ref | Enforcement point | What it prevents | Where it lives | Label |
|---|---|---|---|---|
| E1 | **No operation exists anywhere in the WorkPerks ledger** that converts a balance to cash or to an employee bank credit. Not at expiry, not on leaving, not on refund, not by ops. **Scoped deliberately to our ledger, and 13.1a explains why that scoping is necessary and what it does not cover** | Cash withdrawal by WorkPerks | Wallet | SOURCED for the rule. The scoping is DERIVED |
| E2 | No operation moves value from one employee's balance to another, in any direction, under any authority including ops. **Structural on three counts: the tooling has no from employee, to employee primitive (14.3 control 4); a wallet balance cannot be named as a funding source for any credit, so a debit on one employee cannot fund a credit on another (14.3 control 3 and 5); and an equal value debit and credit pair in the same period is rejected and reversed by reconciliation rather than flagged (14.3 control 6)** | Person to person transfer | Wallet | DERIVED. The three controls that make it structural are also DERIVED and are not in the register |
| E3 | Every debit resolves to a catalogue SKU supplied under a live WorkPerks supplier contract. A debit that cannot name its SKU and its supplier contract is refused, not queued | Acceptance outside our own network | Wallet | SOURCED |
| E4 | Every consumption record names WorkPerks as merchant of record and carries the supplier as WorkPerks' vendor, never as the employee's counterparty | Payment or settlement for third party services | Commercial structure. The wallet can only record it | DERIVED, and dependent on A8, a commercial decision the wallet cannot make |
| E5 | Supplier payment is made by WorkPerks on its own account under its own purchase contract, never as a remittance of employee or employer funds held on their instruction | Payment aggregation | Commercial structure | DERIVED |
| E6 | No employee initiated load of the employee's own money into any wallet balance | The money is loaded element that constitutes a PPI under the 2026 draft | Wallet, and constraint 3 | SOURCED for the definition, DERIVED for the effect |
| E7 | No price confirmation or checkout step presented to the employee for wallet value. **The D6 disclosure is permitted and is not a confirmation. 7.7.1 draws the line and gives testable copy rules: the action reads book or reserve and never pay, amounts appear only as balance movements with a balance named beside them, and no line is labelled total, subtotal, amount or due** | A payment being effected between the employee as payer and a beneficiary | **Joint.** The wallet emits the disclosure payload and can refuse to emit one shaped like an invoice. The employee platform renders it | DERIVED |
| E8 | The reversal and refund path returns value to the balance it came from. Where that balance no longer exists it returns to the employer. It never returns to an employee bank account | Cash out through the refund door, the commonest way a closed loop leaks | Wallet, and see F4 at 9.3 | DERIVED |
| E9 | The expiry return path credits the employer as a settlement between two companies, and produces no employee facing money movement | Cash out at expiry, and breakage as revenue | Wallet | DERIVED |
| E10 | Manual balance adjustment by ops cannot create value, and cannot remove value with no accounting destination. Every credit traces to a payroll entitlement record or an approved grant with a budget authority reference. Every debit names one of four permitted destinations, per 14.3 control 7. Adjustments are capped, two person and audited | An ops route that mints value, an ops route that silently destroys value and understates the employer's unused value report, or an ops route to E1 or E2 by hand | Wallet, and H2 and H3 | DERIVED |
| E11 | Nothing in the terms, invoices, employee interface or marketing describes WorkPerks as facilitating transactions between an employee as buyer and a supplier as seller | Falling inside the 2026 draft's marketplace definition and losing the exemption | Contracts and copy. Not code | SOURCED for the definition, DERIVED for the enforcement point |
| E12 | All balances denominated in INR. No cross border use, no foreign currency balance, no supplier settled outside India from a wallet balance | Cross border payment activity, which also engages FEMA | Wallet, and K4's currency field | SOURCED |
| E13 | Prefunded balances, if A1 or A2 ever resolve to prefunding, are tracked with an appropriation date and an age, and appropriation happens inside 365 days of receipt | An unappropriated customer advance ageing past the deposit exclusion in company law | Conditional. Only live if prefunding is chosen | SOURCED for the rule, DERIVED for the enforcement point |
| E14 | Value stranded by a boundary, meaning a refund arriving after a sweep or an expiry (F4, 9.3), is recognised as a WorkPerks payable to the employer and never as a wallet balance. **No operation exists that pays a stranded value liability to an employee.** Its only permitted exits are settlement to the employer or a WorkPerks cost line, both gated on Q-04 | Cash out through the boundary door, and WorkPerks holding employee attributed value while a question is open, which A3 forbids | Wallet, and 9.3, and queue 7 | DERIVED. Not in R-A's original enumeration and not in the register. Added because D-026's clearing balance, taken literally, contradicts A3 |

**One arithmetic gap in the register, stated rather than papered over.** The register summarises this list as six points enforceable in the wallet and three that are commercial structure the wallet can only record. Six plus three is nine, and there are now fourteen. The register does not name which six or which three. Reading the rows above, E4, E5 and E11 are plainly the commercial structure ones, and E13 is conditional on a decision not yet taken. E7 is a joint control, part product surface and part wallet, discussed at 7.7. E1, E2, E3, E6, E8, E9, E12 and E14 are wallet enforceable. That reading is DERIVED and is offered so the list can be used. **The register's own six and three are not itemised anywhere and five points are unaccounted for in its summary.** Recorded at the end of this document.

### 13.1a The sweep, and the honest limit of E1

DERIVED, recorded at the end of this document. It corrects a claim the first version made too strongly.

E1 says value never becomes cash, including at expiry. But the flexi sweep hands an unused figure to the employer's payroll, and the employer treats it as salary, and salary is paid in cash to the employee's bank account. On the face of it, **not spending is a route by which the value reaches the employee's bank account**: slow, taxed at the marginal rate, and available to every employee every year for their whole unused balance.

**Why that is not a closed loop breach, and why the distinction is real.** The rupees the employee receives as salary are not wallet value converted. They are salary that was always salary. Under A1 flexi is an entitlement to book against a declared portion of the employee's own CTC, and the CTC was always going to be paid one way or another: as a tax advantaged benefit if consumed, or as taxable salary if not. **WorkPerks never held it, never moved it, and has no operation that pays it.** What the sweep ends is a right to book. What payroll then does is pay salary it already owed.

**What this means for E1.** E1 is scoped to the WorkPerks ledger and cannot be scoped wider, because what the employer does with its own payroll is not ours to control and not ours to claim credit for preventing. The unqualified phrasing implied WorkPerks prevents something it does not touch.

**The consequence that has to be stated rather than glossed.** If the answer to A1 ever changes to prefunding, this analysis changes with it, because then WorkPerks would be holding money that later becomes the employee's salary, and the route stops being notional. That is one more item on the list of things A1 decides.

**What is still unknown.** Whether the employer retains swept rupees or pays them out as taxable salary is **the employer's decision and it varies**. R-D found one named employer's published policy treating unclaimed flexi as taxable salary in the final payroll. That is one employer's practice, not a rule, and the register does not decide it: unknown, not in pack. The wallet does not compute tax and does not need the answer to operate, but a reviewer testing constraint 1 will ask, so it is written down here.

## 13.2 J2: what the logic prevents, detects and cannot stop

Nothing in this table is measured. WorkPerks has run no pilot and signed no client, so every likelihood rating is a judgement call, labelled PROPOSED, not an incidence rate. Treat the likelihood column as a prioritisation aid for engineering and ops attention, not as a claim about how often something will happen.

The three outcome columns follow J2's own framing: what the logic **prevents**, meaning structurally impossible, what it only **detects**, meaning visible after the fact but not stopped in the moment, and what it must **accept**, meaning a real gap stated honestly.

| Vector | How it works | Likelihood (PROPOSED) | Prevents | Detects | Cannot stop, accepts |
|---|---|---|---|---|---|
| **1. Leaver retains a booked membership** | An employee books a recurring service before their last working day. If the leaver event reaches the wallet late, a session could still be delivered after departure | Medium to high. Fitness is the largest head in the catalogue and recurring memberships are common | B5 freezes at the last working day, releasing active reservations and voiding unspent reward. E4's month by month reservation means there is no future dated reservation beyond the current month to retain | B8's mismatch queue catches a leaver event that disagrees with an active reservation on reconcile | A session confirmed or delivered inside the gap between the leaver event occurring and the batch feed reporting it. This is a freshness limitation, not a design failure, and it will happen occasionally by construction |
| **2. Household use beyond policy** | An employee books for a household member beyond what a head's family provision allows, or spreads household use across several heads to avoid one limit | Medium. Household use is common and mostly benign. The beyond policy case is the edge | M4 attributes every household booking to the employee's own thresholds. There is no separate family allocation to overdraw, so beyond policy can only mean beyond the employee's own remaining balance, which M8 already blocks | C6's cliff aggregate, which explicitly includes household bookings, surfaces a household member's booking pushing the employee toward the cliff | Whether the person attending is who the booking names. That is an identity check at delivery, a catalogue and booking matter, not something the wallet ledger can verify |
| **3. Employee resells a booked session** | An employee books on their own entitlement then sells the slot or the check-in code | Low to medium. No comparator or pilot data exists to estimate this | Closed loop (constraint 1) is structural only up to the point value becomes a reserved slot. **Beyond that point, transfer to a third party is accepted, not prevented, and the size of what can be moved this way is not bounded anywhere in this specification.** Combined with M4's household attribution, which lets an employee book for any self declared household member with no enumeration or verification, and the check-in code sharing vector 7 describes, an employee could in principle route an entire flexi or reward balance to unrelated third parties, one booking at a time, with the wallet unable to tell a resold slot from an authorised guest. This has to be stated as an accepted structural boundary rather than implied away by describing constraint 1 as preventing cash conversion, which it does only pre-booking | Nothing at the ledger level distinguishes an authorised guest from a resold slot. Detection depends on the supplier's own identity check at delivery, see vector 7 | Once value has legitimately become a reserved slot and a check-in code, what the employee does with it is outside the wallet's authority. J2 explicitly accepts an employee gifting their session informally, and resale is the same act with money changing hands off platform, invisible to the wallet. **Bounding the size of this accepted leak, for example by requiring household members to be named and enumerated once a tax year, which C6's own household aggregate already needs, and capping the number of distinct household beneficiaries, is a real control with a real cost and is not decided anywhere in the register: unknown, not in pack, and it is recorded as a new hole at the end of this document** |
| **4. Supplier confirms a delivery that never happened** | A supplier, especially on a manual channel, marks a booking delivered when the service did not occur | Medium, concentrated on manual channels | Nothing structurally prevents a supplier misreporting delivery. The wallet has no independent means to verify a physical event | E6 requires a check-in code on manual channels in addition to supplier confirmation. A delivered record with confirmation but no check-in code where one was required is a detectable mismatch, routed to queue 9 | Collusion between supplier and employee defeats the two signal check, since both signals can be manufactured together. See vector 8 |
| **5. An ops user mints value with no funding source** | An internal ops user manually credits a balance with no real grant or entitlement behind it | Low if H2 holds, but this is the single highest consequence vector in the model | H2: no adjustment may create value without referencing a funding source. H3: every adjustment carries actor, reason code and an immutable log entry, so an unfunded credit is rejected at the point of entry rather than merely logged afterward | Queue 9 catches any posting whose funding source does not net out | A determined ops user forging a funding source reference to a real but wrongly attributed grant. Two person approval above the cap reduces this without structurally eliminating it. Full elimination is an access control and segregation of duties question, outside this specification |
| **5a. An ops user debits a balance with no accounting destination** | An internal ops user manually reduces a balance with no booking, sweep, return or correction behind the debit, so the value is removed and traces to nowhere | Low if control 7 holds, and it is the inverse of vector 5: instead of minting value, it destroys it silently | 14.3 control 7: a debit must name one of four permitted destinations, consumption, sweep or return, a correction referencing a prior credit's id, or an authorised WorkPerks cost line. A debit naming none of these is rejected, not posted | Queue 9 catches a debit posting that does not tie to any of the four destinations, because the reduction on the source side has nothing to reconcile against on the destination side | A determined ops user forging a destination reference to a real but wrongly attributed booking or credit, which is vector 5's residual risk arriving by the opposite door. An access control and segregation of duties question, outside this specification. **The consequence of this vector succeeding is understated in the employer's unused value report, which is the opposite failure to vector 5's overstated grant** |
| **6. An ops user moves value between employees** | An ops user debits one employee and credits another, disguised as two separate corrections | Low, same control family as vector 5 | Three controls in combination, all at 14.3. No from employee, to employee primitive exists (control 4). A wallet balance is not a valid funding reference, so the debit cannot fund the credit and the credit still has to name a payroll record, an approved grant or a WorkPerks cost line (controls 3 and 5). An equal value debit and credit pair in the same period is rejected and reversed, not logged (control 6). **The paired adjustment route is closed, not merely observed** | H3's immutable log with actor and reason code, for the audit trail on any rejected attempt | A forged funding reference to a real but wrongly attributed payroll record or grant, which is vector 5's residual risk arriving by a different door. That is an access control and segregation of duties question, outside this specification |
| **7. Check-in code sharing at the point of delivery** | An employee shares their check-in code with someone else, who attends in their place | Medium to high. This is the specific reason cult.fit's own engineering blog describes a move to facial recognition | Nothing in the wallet layer prevents code sharing. A check-in code is a token, not an identity check | Reuse patterns, such as the same code on a different device or location, could surface at the supplier or catalogue layer. The wallet only knows a check-in event occurred and value was consumed | The wallet cannot enforce identity at the point of physical delivery. That is a supplier side control, and geofencing appears only in third party commentary and could not be confirmed as deployed by anyone. This is a named boundary of the wallet's authority |
| **8. Collusion between employee and supplier** | Both agree a service was delivered when it was not, or agree a fictitiously inflated booking, splitting the value off platform | Unknown. No comparator data exists, and it is structurally the hardest vector because it defeats every two signal check at once | Nothing at the wallet layer. Collusion by definition defeats any check built on the two parties agreeing with each other | Pattern level signals only, and only downstream: unusual concentration of bookings between one employee and one supplier, or reconciliation breaks accumulating over time. That is intelligence or settlement territory reading the wallet's event log, not wallet logic | This is the honest answer. The wallet supplies the immutable event log that makes a later investigation possible, and it bounds the financial size of any one incident through H2's cap and M8's never negative rule, but it cannot detect collusion in real time, and no research stream claims otherwise |
| **9. Splitting one purchase across flexi and reward to move value across tax treatments** | An attempt, from the employee, a supplier or a badly built integration, to draw one booking partly from flexi and partly from reward, either inside one transaction or by releasing and re-drawing across a class boundary afterwards | Low as intentional abuse, higher as an integration bug | Within one transaction: structural. A draw plan carries its class as part of its identity and a mixed class plan is not representable (7.3 steps 4 and 6). Across re-draws of the same reservation: structural. Every re-draw is pinned to the original paying class (8.4, 9.2 row 8) | An integration attempting to construct a mixed plan gets a rejection at construction. A re-draw that cannot be satisfied inside the original class appears on a queue rather than silently crossing | **Across the separate instalments of a recurring commitment, this is NOT prevented and the specification accepts it, pending a counsel question nobody has asked.** 8.5 reads a twelve month membership as twelve bookings, so each instalment selects its own class and one continuing gym membership can be funded from a reward in October and flexi in November. Section 16, Employee 1 shows exactly that. **Gym is the largest head in the catalogue (wp-021, wp-056), so this is not an edge case.** If counsel says a twelve month membership is one annual perquisite rather than twelve monthly ones, 8.5 is wrong and the class must be pinned across instalments. Until then C5 is weakened for this category without counsel sign-off, and 12.4's TAX DETERMINED tier for C5 should say so. **A structural fix exists and is not taken here: a catalogue supplied continuing engagement id would let the wallet pin the class across instalments the way it pins across re-draws.** Owner: tax counsel for the characterisation, product owner for the engagement id |
| **10. Denominator gaming on the utilisation metric** | An employer, or an internal report author, narrows the eligible population used in a reported utilisation percentage to make it look better than it is | Medium, as a reporting discipline risk rather than a fraud risk | I2 fixes the denominator as everyone eligible in every metric the engine emits. The engine does not expose an alternate denominator to compute against | Nothing further is needed if I2 is enforced at the point of calculation | A report built entirely outside this engine, using its own headcount source, presented alongside or instead of the engine's number. The wallet can guarantee its own output is honest. It cannot guarantee every document an employer produces uses it. **And the register does not say how a mid year leaver counts in the denominator**, which is a live ambiguity rather than a hypothetical one. See Section 16, Employee 4 |

---

# 14. OPS MODEL

At launch most suppliers confirm by portal, WhatsApp or email rather than by API (wp-112). That makes the internal ops console, not any employee facing or employer facing surface, the wallet's real day one interface. Every rule in this section exists because ambiguity has to land somewhere visible rather than resolve itself silently (constraint 5, H4).

## 14.1 The nine queues

| Queue | What lands in it | Trigger | Who works it | Actions available | Target response |
|---|---|---|---|---|---|
| **1. Feed mismatch** | Entitlement records where payroll and HRMS disagree, per B8 | An employee present in one feed and not the other, or a cohort tag conflict, that does not resolve cleanly under payroll wins entitlement, HRMS wins cohort | Ops, entitlement team | Confirm with the payroll or HRMS source system. Manually correct the cohort tag. Escalate to the client's HR contact if the disagreement persists | unknown, not in pack. B1's two expected cycles is a reasonable cadence to inherit but is not a queue specific SLA |
| **2. Restated file** | Any payroll batch that lowers a declared amount already spent, per B6 | A new file arrives with a lower entitlement figure than the prior batch for an employee with consumption history against it | Ops, entitlement and finance adjacent | Apply B6 mechanically: new available equals the restated amount minus consumed, floored at zero. Verify no claw back occurred. Document the restatement, since the correction itself is the employer's payroll record, not ours | unknown, not in pack. B6 is a hard, largely mechanical rule, so this is closer to a review and confirm step than an investigation |
| **3. Missing employee** | Any employee who held a live balance and disappears from a feed, per B7 | Feed reconciliation finds a previously known employee id absent | Ops, entitlement team | Freeze the balance, do not delete it. Restore automatically if the employee reappears within two cycles. Escalate to leaver processing under B5 if it persists past two cycles or a leaver event is separately confirmed | Two expected cycles, per B7. The clearest resolution window anywhere in this queue set |
| **4. Late supplier confirmation** | Any reservation past its channel TTL with no confirmation, or a confirmation arriving after auto release | TTL expiry, or a confirmation timestamped after the reservation already released | Ops, supplier operations. Explicitly the highest volume queue at launch, since most suppliers confirm manually | Reserve again if the value is still available, per E3. Open a make good if not, per 9.4. Contact the supplier directly on manual channels, since there is no API to poll | Bounded by the channel TTL itself as the point of entry. There is no further sourced SLA for how fast ops must act once a case is in the queue: unknown, not in pack |
| **5. No show dispute** | Any no show record the employee disputes, any delivery dispute under L2, or an automatic flag when a no show would trigger F2's third strike | Employee initiated dispute, or an internal flag ahead of a strike being counted | Ops, customer resolution | Apply constraint 5's default posture: release the value pending resolution (L2). Check for a check-in code and supplier confirmation. Resolve to either a confirmed no show, with the strike counted, or a fulfilment failure, with value released and no strike | unknown, not in pack. Given that a confirmed strike has real consequences for the employee's booking privileges, this plausibly warrants a fast resolution, but no sourced number exists |
| **6. Make good** | Quality complaints, re-issue requests outside the automatic window (F3), or a supplier side cancellation needing a make good rather than a simple release (F5) | Employee reports a quality failure, or a supplier cancellation | Ops, customer resolution, category aware | Automatic re-issue inside the window, with no ops involvement. Beyond it, evaluate the complaint and decide whether to re-issue, absorb cost, or escalate to the supplier relationship owner. A make good is always a re-issued booking on WorkPerks' cost line, never a wallet credit (9.4) | unknown, not in pack |
| **7. Refund after boundary** | A refund event arriving after the flexi sweep or a reward's expiry has already returned or swept the underlying balance | Any refund event where the associated balance no longer exists at full value | Ops, but this queue is explicitly interim. F4 is DEFERRED to tax counsel | Recognise the value as a WorkPerks payable to the employer, tagged to the original booking, employee and tax year, per 9.3. **No wallet balance is created and there is no route from this queue to an employee**, which is enforcement point E14. Report it as an open item. Hold the liability until counsel resolves Q-04 | unknown, not in pack, and structurally cannot have one yet. This queue is a holding pattern, not a resolvable one, until counsel answers |
| **8. Grant to unknown employee** | Any reward grant referencing an employee id that does not resolve against the current feed, per K10 | Grant submission fails employee resolution | Ops, grant processing, working with the grantor | Reject the grant per K10, do not hold it against an unresolved employee. Queue it. Notify the grantor to correct and resubmit, or close it if the employee is confirmed to have left before the grant date | unknown, not in pack |
| **9. Reconciliation break** | Any posting where the ledger does not tie out: an adjustment without a valid funding source (H2), a debit adjustment with no named destination (control 7, 14.3), a supplier confirmation without a matching check-in code where one was required (E6), a `DELIVERY_UNVERIFIED` case reaching its funding balance's boundary unresolved (8.7), a settlement figure that does not match consumed value (Seam 3) | Automated reconciliation job, run on a cadence tied to the batch feed | Ops, finance adjacent, likely the same team that handles H2's two person approval | Investigate the break. Use H3's audit trail to trace actor and reason. Correct only through a properly funded, properly approved adjustment, never a shortcut that bypasses H2. **A `DELIVERY_UNVERIFIED` case that reaches its boundary unresolved is released and routed as a fulfilment failure with a make good under 9.4, never swept.** Escalate to settlement or tax counsel where the break touches the merchant of record gap | unknown, not in pack. The catch all queue and the most variable in severity, from a rupee level rounding break to one carrying regulatory exposure |

## 14.2 What the register commits without an SLA

No decision anywhere in `03-decisions-resolved.md` states a target response time for any queue, in hours, in business days, or otherwise. Where a queue's entry point is itself bounded by a decided number, meaning queue 3's two cycles and queue 4's channel TTL, this matrix states that number as the honest bound. Where no such anchor exists the target response is written as **unknown, not in pack**, rather than invented for the sake of completing the table.

## 14.3 Manual adjustment controls

These seven controls, from H2 and H3, apply to every adjustment on every queue above, without exception. Controls 5 and 6 are DERIVED and are not in the register. They exist because without them controls 3 and 4 leave a route straight through constraints 1 and 7, which is recorded at the end of this document as an addition the register needs to absorb. **Control 7 is also DERIVED and is not in the register**, and it exists because controls 1 to 6 all govern a credit, or a paired debit and credit, and none of them names where a lone debit's value goes.

1. **A per adjustment cap.** Ops may adjust a balance without further sign-off only up to this cap. The cap's value is not sourced anywhere in this register. It is set by WorkPerks ops leadership, not by an employer.
2. **Two person approval above the cap.** Any adjustment above the cap requires a second, named approver before it posts.
3. **No adjustment may create value without referencing an externally attested funding source.** The only valid funding references for a credit to a wallet balance are **a payroll entitlement record id, or an approved grant carrying a verified budget authority token**. Both originate outside WorkPerks and can be reconciled against their source. **A wallet balance is not a valid funding reference and the adjustment tooling has no primitive that accepts one.** **Neither is a WorkPerks cost line.** A cost line is opened by WorkPerks and is self attested by definition, so allowing it to fund a wallet credit would let an ops user mint spendable value against a reference they opened themselves, below the cap, with no second approver and nothing external to reconcile against. A cost line funds a re-issued booking (9.4) or a payable (9.3). **It can never fund a credit to a flexi sub balance or a reward grant.** An adjustment that cannot point to one of the three permitted sources is rejected, not merely flagged. This is why a make good is a re-issued booking rather than a credit (9.4).
4. **No adjustment may move value between employees.** The adjustment tooling has no from employee, to employee primitive.
5. **No adjustment may move value between an employee's own balances.** An adjustment may not name a flexi sub balance or a reward grant as the source of a credit to any other sub balance or grant, including one belonging to the same employee. Control 3 already forbids a wallet balance as a funding reference, and this control states the consequence for constraint 7 explicitly, because the cross balance case is the one an operator would otherwise reach for. Combined with control 3, the debit side of a paired adjustment cannot fund the credit side, so the paired adjustment route across C2 and across employees cannot be opened at all.
6. **The reconciliation job rejects, it does not flag.** A same period debit and credit pair of equal value across two employees, or across two balances of one employee, is rejected and reversed rather than logged for review. Queue 9 receives the rejection, not a completed pair to investigate afterwards.
7. **A lone debit must name a destination, and controls 1 to 6 do not cover this case.** Controls 1 to 6 govern a credit, or a paired debit and credit. None of them says where a debit's value goes when it is not paired with a credit, and without this control an ops user could reduce a flexi sub balance or a reward grant within the cap, with no second approver, and the removed value would trace to nowhere. Under constraint 2 every rupee that goes unused has to surface in the employer's unused value report as a sweep, a return, or an equivalent event. A debit with no named destination reduces a balance without ever appearing in that report, which silently understates the employer's own miss figure, the opposite of what constraint 2 requires. **The permitted destinations for a debit are exactly four: consumption against a named booking and reservation record, the ordinary sweep or return path under Section 10, a correction of a prior over credit that names both that credit's id **and an independently sourced justification**, meaning a restated payroll file id or a queue 9 reconciliation break id, because a bare prior credit id lets an operator destroy value by asserting an over credit nobody else recorded, or a WorkPerks cost line already authorised under 9.2a or 9.4.** A debit that cannot name one of these four is rejected, not posted and not queued for later completion. A debit against consumption, a sweep or a return is not a manual adjustment at all; it is the ordinary ledger event those sections already define, and control 7 exists for the residual case, a debit an ops user initiates by hand outside those paths.

Every adjustment, on every queue, at any value, carries an actor, a reason code, an approver where the cap requires one, and an immutable log entry (H3).

**A tension worth stating plainly.** H3's immutable log entry sits inside the same unresolved conflict L7 raises against the DPDP section 8(7) erasure right. Nothing in this specification resolves how an erasure request against an employee named in an adjustment's audit trail is honoured without breaking that trail's immutability. It is DEFERRED to counsel and Platform Architecture, and it is flagged here again because this is where the conflict becomes concrete rather than abstract.

## 14.4 Headcount is not sized

Every queue above needs a person to work it and nobody has sized how many. This is Q-16, and it is stated plainly here rather than assumed away. The nine queues carry a real, recurring headcount cost and that cost has no number attached to it anywhere in this register. Given that most suppliers confirm manually at launch, queue 4 is very likely the highest volume of the nine, but very likely is a judgement, not a measurement, and the register offers no basis for a staffing plan.

---

# 15. METRICS THE ENGINE EMITS

Two rules govern every metric in this section without exception. **I2:** the denominator is everyone eligible, always, in every metric this engine emits, never active users and never whoever logged in. **I3:** unused value is reported to the employer as our miss, per employer, split flexi and reward, and it is reported rather than hidden or netted against anything else. Neither the flexi sweep nor the reward return is ever WorkPerks revenue (constraint 2, wp-033).

## 15.1 What "everyone eligible" means, metric by metric

I2 is easy to state and easy to violate by accident, because eligible means something different for each metric. This table makes that explicit so a denominator is never silently substituted.

| Metric family | What eligible means here |
|---|---|
| Platform wide participation | Every employee the HRMS feed currently reports as active for that employer, per B8's HRMS wins cohort rule, whether or not they have ever booked anything |
| Flexi utilisation | **Every employee who held a declared flexi entitlement at any point in the period**, including those currently frozen under B7, in stale or expired feed state, or absent from the latest batch. Denominating on the current batch alone would let an employee drop out of the denominator by going missing, and the ratio would improve for a reason unrelated to utilisation. The feed state breakdown is disclosed alongside the ratio, the way 5.3 already does for as of dates. B3 still forbids the wallet inventing a prorated figure |
| Reward reach | Every employee the HRMS feed currently reports as active for that employer, the same observable population as the platform wide row above, not only those who received a grant. **"Could have been granted" is a judgement, not a population, and it is not used here for that reason: grade band scoping, grantor allowances and employer policy could all narrow it, which is the adjustable denominator leakage vector 10 exists to prevent.** If an employer genuinely scopes reward eligibility to a named subset, the scoping population is a declared configuration value, disclosed alongside the ratio the same way the category row discloses its own population. See 15.3 for why this distinction matters |
| Category level participation | **The population for whom the category was visible at period start**, snapshotted, per Seam 1. Visibility changes during the period are reported as a separate line rather than moving the denominator, because T3 owns visibility and a catalogue change must not be able to move a wallet metric across a seam the wallet does not control. The size of this population must always be disclosed alongside the ratio. **Category level value utilisation is a value ratio and has no population to denominate on; this row governs the participation figure only** |

**What the register does not define.** How a mid year joiner or a mid year leaver counts in any of these denominators is not decided anywhere. Counting a leaver for the full year depresses every ratio. Not counting them makes the denominator adjustable, which is exactly what I2 exists to prevent. This is recorded at the end of this document.

**Denominator adjustability is broader than the joiner and leaver case**, and the two definitions above were both adjustable before this revision. A denominator that any event outside reporting intent can move is leakage vector 10 whether or not anyone intends it. The test applied to every row above: could a feed failure, a catalogue change, or an employee going missing change this denominator? If yes, the definition is wrong. DERIVED, not in the register, recorded at the end of this document.

## 15.2 The full metric list

| Metric | Definition | Denominator | Numerator or basis | Primary consumers | Label |
|---|---|---|---|---|---|
| Monthly active participation | Share of eligible employees completing at least one delivered experience in the month | Everyone eligible, platform wide, per 15.1 | Distinct employees with at least one delivered booking in the period | Employer console, Commercial Operations | SOURCED, wp-130, the north star |
| Flexi participation | Share of eligible employees who consumed at least one flexi funded booking in the period | Everyone eligible for flexi, per 15.1 | Distinct employees with at least one flexi funded delivered booking, divided by everyone eligible for flexi | Employer console | DERIVED from wp-130 rule 1 and C1. See 15.2a |
| Flexi value utilisation | Value consumed against value declared, per sub balance | Not applicable. A value ratio, not a headcount ratio | Consumed value divided by declared entitlement | Employer console, Commercial Operations | DERIVED from C1. A budget movement figure, see 15.2a |
| Reward reach | Share of the eligible workforce who received at least one grant | Everyone eligible at the employer, per 15.1, not grant recipients only | Distinct employees with at least one grant in the period | Employer console | PROPOSED, to avoid the wp-014 trap at 15.3 |
| Reward consumption rate | Value consumed against value granted | Value granted in the period, not headcount | Consumed value divided by granted value | Commercial Operations | PROPOSED, explicitly labelled a budget movement metric and never a substitute for reach |
| Unused flexi, our miss | Value swept at year end and taxed to the employee, never banked as revenue | Per employer, split from reward | Total swept value | Employer console, Commercial Operations | SOURCED, wp-033, I3 |
| Unused reward, our miss | Value that expired or was voided unconsumed, never banked as revenue. **Under A2 this is uninvoiced value, not a movement of money**, so this is a reporting obligation over what we failed to get used, not a transfer. See 10.1a | Per employer, split from flexi | Total expired and voided value | Employer console, Commercial Operations | SOURCED, wp-033, I3 |
| Category level participation | Share of eligible employees who consumed at least one delivered booking in the category | Everyone eligible for that category, per 15.1, disclosed alongside the ratio | Distinct employees with at least one delivered booking in the category, divided by everyone eligible for it | Employer console, Benefits Intelligence | DERIVED from I2. See 15.2a |
| Category level value utilisation | Value consumed within the category against value declared or granted into eligible balances for it | Not applicable. A value ratio, not a headcount ratio | Consumed value within the category divided by declared or granted value eligible for it | Employer console, Benefits Intelligence | DERIVED from I2. A budget movement figure, see 15.2a |
| Urgency signal snapshot | The Section 11.2 field set, per employee, per sub balance and per grant | Not applicable. An individual level signal, not an aggregate rate | Live ledger state, refreshed on every movement and daily on the clock | Benefits Intelligence | SOURCED, I1. Access gated by L3, currently DEFERRED, see 15.4 |
| Sl. No. 4 cliff exposure | Count and share of employees whose household aggregate has crossed an ops set proximity threshold | **Everyone eligible**, per 15.1. Employees with no tracked aggregate are counted in the denominator and disclosed as a separate figure, never removed from it, because removing them is the narrowing move vector 10 defines | Count above threshold divided by everyone eligible | Employer console, aggregate only pending L3, and Commercial Operations | The aggregate itself is SOURCED, C6. **The proximity threshold value is unknown, not in pack** and must be set operationally rather than invented here |
| Freshness state distribution | Share of **flexi** sub balances currently fresh, stale or expired feed. Reward grants are event sourced and carry an as of date but no feed derived freshness state, see 11.2a | Every flexi sub balance currently held | Count per state divided by total balances | Employer console, ops | SOURCED, B2 |
| Grant lifecycle funnel | Grants issued, revoked, expired unconsumed, voided on a leaver freeze, consumed, by grantor type and reason code | Every grant issued in the period | Count and value at each stage | Commercial Operations, Employer console | DERIVED from K1 to K10 |
| Reservation to consumption funnel | Reservations made, auto released on TTL, confirmed, delivered, no show, cancelled | Every reservation opened in the period | Count at each stage | Benefits Intelligence, ops | SOURCED, Seam 4's full event log requirement |
| Ops queue volume and age | Open item count per queue, and age since landing | Every open item | Count and age | Commercial Operations, ops leadership | Not employer facing. An internal operational health metric |
| Adjustment volume and value | Total ops adjustments, count and value, by reason code | Every adjustment posted in the period | Count and value | Commercial Operations, trust reporting | SOURCED, H2 and H3 |
| Stranded value liability | Value recognised as a WorkPerks payable to the employer under 9.3, awaiting counsel resolution of Q-04. **No wallet balance exists and no employee attributed value is held** | Not applicable. A running total, not a rate | Sum of unresolved post boundary refunds | Commercial Operations, Finance | Explicitly a hole, not a resolved figure. See 9.3 and queue 7 |
| Tax metadata completeness | Share of consumption records carrying both grant event and consumption event timestamps, per D-013 | Every consumption record in the period | Complete records divided by total records | Commercial Operations, Settlement | A readiness metric for whichever way merchant of record and K9's timing eventually land |

## 15.2a Which of these I2 actually governs

I2 says the denominator is always everyone eligible, and 12.10 tiers it SAFETY, changeable by nobody. Read literally against the table above, I2 is broken eight times immediately below itself, because eight of these are not participation rates and have no eligible population to denominate on. **The carve out has to be written down or the SAFETY claim is not true.** DERIVED, not in the register, recorded at the end of this document.

**Participation metrics. I2 governs these absolutely.** Monthly active participation, flexi participation, reward reach, category level participation, Sl. No. 4 cliff exposure. Every one denominates on everyone eligible per 15.1. No consumer may substitute a narrower population, and the engine exposes no alternative denominator to compute against.

**Budget movement metrics. Outside I2, and labelled as such wherever displayed.** Flexi value utilisation, category level value utilisation, reward consumption rate, unused flexi our miss, unused reward our miss. These measure money, not people. **The same substitution the earlier draft made once, between a headcount ratio and a value ratio inside one row called "flexi utilisation percent", is why this list now names flexi participation and flexi value utilisation separately rather than as one metric with two incompatible columns.** 15.3 explains why reward consumption rate in particular must never stand in for reward reach, and that warning applies to this whole group, including flexi value utilisation standing in for flexi participation.

**Operational metrics. Outside I2, internal, and not employer facing as participation figures.** Urgency signal snapshot, freshness state distribution, grant lifecycle funnel, reservation to consumption funnel, ops queue volume and age, adjustment volume and value, stranded value liability, tax metadata completeness. These denominate on internal record counts because that is what they measure.

**The rule that makes the carve out safe.** A metric outside I2 may never be presented, labelled or captioned as a participation, reach, adoption or utilisation figure. That is the substitution wp-014 catalogues against ten other platforms, and the carve out exists to keep the operational metrics honest, not to create a back door for a flattering number.

## 15.3 The wp-014 trap, applied to rewards

wp-014 states the single methodology finding that matters most in the whole research pack. Vendor headlines of near total activation measure points redeemed divided by points allocated, which is budget movement rather than people reached. A reward metric denominated only by grant recipients repeats exactly that mistake, because it silently excludes every employee who never received a grant at all.

That is why this list carries **reward reach**, denominated by everyone eligible at the employer, as a distinct metric from **reward consumption rate**, denominated by value granted, and why the consumption rate is explicitly labelled a budget movement figure rather than allowed to stand in for reach. Reporting only the consumption rate would be the same error wp-014 catalogues against ten other platforms.

## 15.4 I4 and L3, deferred, with owners named

Several metrics above, most obviously the urgency signal snapshot and the cliff exposure count, exist at individual employee level. Whether any consumer other than the wallet engine itself, meaning an employer's HR team, a manager, or Benefits Intelligence at anything below an aggregate, may see that individual level detail is not decided anywhere in this register.

**What the employee is told about what the employer can see is DEFERRED to counsel, pending L6.** This is not a placeholder default and no interim behaviour is assumed. L6, whether WorkPerks is a Data Fiduciary or a Data Processor in the employer, platform, employee triangle, has nothing to unblock it except counsel, because no rule allocates that role. Until L6 lands, L3, who may see an individual's balance and consumption, cannot be answered, and until L3 is answered I4 cannot be either, because what an employee is told about employer visibility depends entirely on what the employer is actually permitted to see.

Two facts bear on this and are worth carrying. DPDP has no sensitive personal data category, so health data is treated the same as a name. But the SPDI Rules 2011 do classify health data as sensitive, remain in force until 13 May 2027, SOURCED via R-A, which covers the entire build and pilot, and SPDI rule 6(1) carries a disclosure rule DPDP lacks. Gym visits, doctor appointments and therapy bookings all sit inside that.

**Owner: counsel. Blocked on: L6, then L3.** No metric in this section, and no console described anywhere in this specification, should expose individual level consumption data to an employer side viewer, including HR or a manager, until that chain resolves. Aggregate metrics, meaning everything in 15.2 expressed as a count, a percentage or a total across a workforce rather than against one named employee, are not blocked by this hole. The urgency signal snapshot and the cliff exposure count, at individual grain, are.
---

# 16. WORKED SCENARIOS

Four employees of one pilot employer, followed across the tax year 1 April 2026 to 31 March 2027, from first entitlement to the year end sweep. The point of this section is not illustration. It is a test. Executing the rules in Sections 3 to 15 against four fact patterns is the fastest way to find out where they contradict each other, and it found several. Every one of those is carried into "What this specification does not decide" and "Challenges to the register" rather than being quietly smoothed over here.

**Every rupee figure, date, name and day count in this section is illustrative and labelled ASSUMPTION.** None is a product default and none should be quoted as one. The rules being exercised are real; the numbers being pushed through them are not.

## 16.1 The employer configuration these scenarios run on

| Setting | Value | Decision | Label |
|---|---|---|---|
| Tax year | 1 Apr 2026 to 31 Mar 2027 | Statutory | SOURCED |
| Sweep date, the employer's final payroll run | 20 March 2027 | G1, mechanism SOURCED (D-011) | The date is ASSUMPTION |
| Flexi freeze, new reservations blocked | 6 March 2027, 14 days before the sweep | G1 | ASSUMPTION |
| Flexi warnings | 19 Jan 2027 (T-60), 18 Feb 2027 (T-30), 13 Mar 2027 (T-7) | G3 | ASSUMPTION |
| Payroll batch | Monthly, arriving on the 5th | B1, B2 | ASSUMPTION |
| Freshness thresholds | Fresh within one cycle, stale past one, expired feed past two | B2 | ASSUMPTION |
| Reward clock | 90 days from clock start | G2, a build placeholder and explicitly not a decision | ASSUMPTION |
| Reward warnings | T-30, T-7, T-1 | G3 | SOURCED, Empuls |
| Reservation TTL | API 24h, portal 48h, WhatsApp or email 72h | E2 | ASSUMPTION |
| Sl. No. 4 band | Ends at Rs 14,999. Crossing taxes the whole aggregate | C6 | SOURCED, R-B |

## 16.2 Employee 1. Priya Nair, the straightforward case

Joins in April, declares flexi, receives one reward mid year, books and consumes normally, and ends the year with unused value that sweeps. This is the happy path, and even the happy path ends with the employee taxed on Rs 13,500 of her own money she was never able to spend, and with Rs 500 of reward value reported to her employer as our miss.

**Her declared flexi, read from the 5 April batch (all ASSUMPTION):** Sl. No. 6, gym and health club, Rs 24,000. Sl. No. 9, residuary, covering learning and books, Rs 12,000. Sl. No. 7, gadgets, Rs 6,000.

| Date | Event | Rule fired | Balance effect | What Priya saw | What ops did |
|---|---|---|---|---|---|
| 1 Apr 2026 | Joins. HRMS carries her as active. No payroll record yet | B8, HRMS wins cohort | None. No flexi entitlement exists yet | "Waiting for your first payroll file" | Nothing |
| 5 Apr 2026 | First payroll batch carries her declaration | B1 sole source, C1 tax rule keying, B3 no proration, B2 fresh | Three sub balances created: Sl. No. 6 Rs 24,000, Sl. No. 9 Rs 12,000, Sl. No. 7 Rs 6,000. Freshness fresh, as of 5 Apr 2026 | "A right to book against your declared allowance, as at 5 April 2026" (A4). Three balances under her employer's own head names, computed over the tax rule keys (3.2) | Nothing |
| 20 Apr 2026 | Signs up for a monthly gym membership at Rs 1,500 a month. Portal channel. Each instalment reserves on the 25th of the preceding month and delivers on the 1st | E4 month by month, E1 value unavailable at reservation, D1 trivially, D6 disclosure | First instalment reserved from Sl. No. 6. Available Rs 22,500, reserved Rs 1,500 | "Rs 1,500 from your Gym balance, new available Rs 22,500, expires 20 March 2027" | Nothing |
| 21 Apr 2026 | Studio confirms in the portal, inside the 48 hour TTL | E2 | No further effect. The TTL clock stops applying | Confirmation | Nothing |
| 1 May 2026 | Membership month activates. Portal marks it delivered | E6, portal confirmation suffices | Rs 1,500 converts from reserved to consumed. Available Rs 22,500 | History entry, reason `CONSUMED` (11.6) | Nothing |
| 25 May to 25 Aug 2026 | Four further instalments on the same path, for June to September. No reward exists yet | E4, E6 | Sl. No. 6 consumed Rs 7,500 in total by 1 Sep. Available Rs 16,500 | Monthly history entries | Nothing |
| 12 Aug 2026 | Books a certification and a book bundle, Rs 9,000, both tagged Sl. No. 9 | Section 7 step 5, only flexi is eligible and it covers the price | Sl. No. 9 available Rs 3,000, reserved Rs 9,000 | Disclosure of the draw and the expiry date | Nothing |
| 20 Aug 2026 | Delivered | E6 | Rs 9,000 consumed. Sl. No. 9 available Rs 3,000 | History entry | Nothing |
| 5 Sep 2026 | Buys a tablet, Rs 6,000, tagged Sl. No. 7 | Section 7. No reward exists yet, so no cross class question arises | Sl. No. 7 reserved Rs 6,000, available Rs 0 | Disclosure | Nothing |
| 12 Sep 2026 | Tablet delivered | E6 | Rs 6,000 consumed. Sl. No. 7 exhausted | History entry | Nothing |
| 15 Sep 2026 | Her line manager grants a reward. Grant G-1, Rs 5,000, fungible, all eleven mandatory fields present, budget authority reference present, below the approval threshold | K1 grantor type, K2 no approval below threshold, K3 and D-004 budget authority, K4 complete record, C3 one balance per grant, C4 fungible by default, K7 notified at grant, D-013 grant event timestamped | New reward balance G-1, Rs 5,000, clock start 15 Sep 2026, expiry 14 Dec 2026 | "A right to book, granted by [manager], expiring 14 December 2026" (A4) | Nothing |
| 25 Sep 2026, first | October gym instalment, Rs 1,500. **Both classes are eligible and both cover it, so the class leaders are compared: G-1 expires 14 Dec, Sl. No. 6 expires 20 Mar 2027. The reward pays.** This is D1 working exactly as Employee 3 demonstrates | Section 7 steps 4 and 5, D1 soonest expiry first, C5 one class only | G-1 available Rs 3,500, reserved Rs 1,500. Sl. No. 6 untouched | "Rs 1,500 from your reward from [manager], expiring 14 December. Your Gym balance is unchanged" | Nothing |
| 25 Sep 2026, second | Books an annual preventive health check, Rs 3,000. No flexi sub balance she holds is tagged for it, so G-1 is the only eligible balance. WhatsApp channel | Section 7 steps 2 to 5, C7 eligibility checked at booking, C6 cliff tracker updated | G-1 available Rs 500, reserved Rs 3,000 | Disclosure, including "your gift and voucher total for the year is now Rs 4,500 of the Rs 14,999 band" | Nothing |
| 30 Sep 2026 | Lab delivers. Check-in code entered, because this is a manual channel | E6 manual channel requires a check-in code, and 8.7 would have held the value reserved without one | Rs 3,000 consumed. G-1 available Rs 500 | History entry | Nothing |
| 1 Oct 2026 | October instalment delivered. Portal marks it delivered | E6, portal confirmation suffices | Rs 1,500 converts from reserved to consumed **on G-1**, not on Sl. No. 6. G-1 available Rs 500, consumed Rs 4,500 | History entry, reason `CONSUMED` | Nothing |
| 25 Oct and 25 Nov 2026 | November and December gym instalments, Rs 1,500 each. **G-1 now holds Rs 500, which does not cover Rs 1,500, so the reward class fails the step 5 coverage test and flexi pays both.** The reward is not partly drawn, because C5 forbids combining | Section 7 step 5 coverage test, C5 | Sl. No. 6 consumed Rs 10,500 in total by 1 Dec. Available Rs 13,500. G-1 still Rs 500 | Monthly history entries | Nothing |
| 14 Nov, 7 Dec, 13 Dec 2026 | G-1 expiry warnings at T-30, T-7 and T-1 | G3, SOURCED, Empuls. G6 caps messaging at this cadence | None | Three notifications, no more than three | Nothing |
| 14 Dec 2026 | G-1 expires with Rs 500 unused | G2 clock, constraint 2, I3 | G-1 closes. An expired event is emitted at Seam 5 carrying Rs 500, the timestamp and the grant id. No cash moves under A2 | History entry explaining the reward has expired and she can no longer book against it | Nothing. The Rs 500 appears in the employer's unused reward, our miss report. It is never WorkPerks revenue |
| 25 Dec 2026 | January instalment reserved. G-1 still cannot cover it | E4, step 5 coverage test | Sl. No. 6 available Rs 12,000, reserved Rs 1,500 | Disclosure | Nothing |
| 30 Dec 2026 | She cancels the January instalment, two days after the studio's 72 hour free cancel window closed | F1, cancel outside the supplier's window, inside the per employee annual absorption cap. **No balance is debited for the fee, per 9.2a** | Rs 1,500 releases in full. Sl. No. 6 available Rs 13,500. WorkPerks absorbs the studio's fee on its own cost line | "Cancelled, no charge. This used part of your annual protection allowance" | Tracks her running annual cap usage. **The cap's rupee value is unknown, not in pack** |
| 19 Jan 2027 | Flexi T-60 warning | G3 | None | "Rs 16,500 unused across three balances, 60 days to your employer's final payroll run". Sl. No. 6 Rs 13,500, Sl. No. 9 Rs 3,000, Sl. No. 7 Rs 0 | Nothing |
| 25 Jan 2027 | February instalment reserved, delivered 1 Feb | E4, E6 | Sl. No. 6 consumed Rs 12,000 in total. Available Rs 12,000 | History entry | Nothing |
| 18 Feb 2027 | Flexi T-30 warning | G3 | None | Same, updated | Nothing |
| 25 Feb 2027 | March instalment reserved and, on 1 March, activated and marked delivered the same day | E4, E6 | Sl. No. 6 consumed Rs 13,500 in total. Available Rs 10,500 | History entry | Nothing |
| 6 Mar 2027 | Flexi freeze. No new reservations against any flexi sub balance | G1, freeze at T-14, ASSUMPTION | Balances unchanged. New reservations refused | "Your employer's payroll year closes on 20 March. New bookings against your allowance are now closed" | Nothing |
| 13 Mar 2027 | Flexi T-7 warning fires, seven days **inside** the freeze | G3 and G1 collide. Both stand as decided | None | The only honest message is that the value can no longer be reserved against and will be swept. Telling her to use it would be false | Nothing |
| 20 Mar 2027 | Sweep, at the employer's final payroll run | G1, G4 flexi limb no rollover, constraint 2, I3 | Sl. No. 6 Rs 10,500 and Sl. No. 9 Rs 3,000, Rs 13,500 in total, swept. Sl. No. 7 already exhausted | "Your right to book against Rs 13,500 of your declared allowance ended on 20 March. Your employer's payroll will treat the unused amount as salary" | The Rs 13,500 appears in the employer's unused flexi, our miss report, split from reward |

**What this scenario shows.** The happy path works and the ledger ties out. Sl. No. 6: Rs 24,000 declared, nine instalments drawn from it at Rs 1,500 each is Rs 13,500 consumed, Rs 10,500 swept. The October instalment was paid by the reward, not by flexi. Sl. No. 9: Rs 12,000 declared, Rs 9,000 consumed, Rs 3,000 swept. Sl. No. 7: Rs 6,000 declared, fully consumed. G-1: Rs 5,000 granted, Rs 4,500 consumed, Rs 500 expired.

It also shows that the happy path is not a good outcome for the employee. Priya lost Rs 13,500 of her own CTC allowance to a sweep, and was taxed on it, and the last three months of the year gave her a freeze on 6 March followed by an urgency warning on 13 March about value she could no longer reach.

**Two things this scenario now demonstrates that the first version did not.** D1 is applied to the October gym instalment, where a reward expiring in 80 days correctly beats a flexi balance expiring in 176. And the step 5 coverage test is shown twice in November and December, where G-1's remaining Rs 500 cannot cover a Rs 1,500 instalment, so the reward class fails coverage and flexi pays the whole thing rather than the two combining.

## 16.3 Employee 2. Kabir Mehta, the messy case

Joins mid year, gets a grade change in month six, hits a restated payroll file that lowers a sub balance below what he had already consumed, has a supplier confirm after the reservation timed out, and records one no show. Exercises B3, B4, B6, E3 and F2, and finds three places where the rules do not agree with each other.

**His declared flexi, read from the 5 September batch (all ASSUMPTION):** Sl. No. 6, gym and health club, Rs 12,000. Sl. No. 9, residuary, Rs 10,000.

| Date | Event | Rule fired | Balance effect | What Kabir saw | What ops did |
|---|---|---|---|---|---|
| 1 Sep 2026 | Joins, in month six of the employer's tax year | B8 | None yet | "Waiting for your first payroll file" | Nothing |
| 5 Sep 2026 | First payroll batch. Payroll declares full year figures against a seven month tenure | **B3, the wallet does not prorate.** It takes whatever payroll declares, whenever payroll declares it | Sl. No. 6 Rs 12,000, Sl. No. 9 Rs 10,000. Fresh, as of 5 Sep | Two balances, both expiring 20 March 2027 | Nothing. **The wallet can see on day one that a full year figure against seven months will very probably end in a large sweep, and no rule gives it anything to say about that** |
| 12 Sep 2026, 10:00 | Reserves a six session studio pack, Rs 3,000, at Rs 500 a session, tagged Sl. No. 6. WhatsApp channel, so the TTL is 72 hours | E5 pack reserved in full and consumed per session, E2 TTL by channel | Sl. No. 6 available Rs 9,000, reserved Rs 3,000 | Disclosure of the draw | Nothing |
| 15 Sep 2026, 10:00 | TTL expires with no confirmation. Auto release | E2, D-006 the wallet tells booking and does not cancel the booking itself | Reserved returns to available. Sl. No. 6 available Rs 12,000 | "The studio has not confirmed. Your Rs 3,000 is back in your Gym balance", reason `RELEASED_TTL_EXPIRED` | Queue 4 opened |
| 15 Sep 2026, 18:00 | The studio confirms on WhatsApp, eight hours after the release | E3, reserve again if available | Sl. No. 6 available Rs 9,000, reserved Rs 3,000 | A second message saying the studio confirmed late and the booking is back on. **The register's phrasing, that the employee is not told anything went wrong, cannot hold. He has already had the release message and L1 requires both events in his history** | Closes queue 4 |
| 20 Sep, 5 Oct, 18 Oct, 2 Nov 2026 | Sessions 1 to 4 delivered. Check-in code entered each time | E5 consume per session, E6 manual channel | Rs 500 consumed per session. After session 4: available Rs 9,000, reserved Rs 1,000, consumed Rs 2,000 | Four history entries | Nothing |
| 10 Nov 2026 | Books a certification course, Rs 8,000, tagged Sl. No. 9 | Section 7 | Sl. No. 9 available Rs 2,000, reserved Rs 8,000 | Disclosure | Nothing |
| 20 Nov 2026 | Course delivered | E6 | Rs 8,000 consumed. Sl. No. 9 available Rs 2,000 | History entry | Nothing |
| 5 Feb 2027 | Payroll batch carries a grade change effective 1 Feb. Sl. No. 6 rises from Rs 12,000 to Rs 18,000 | **B4, follow payroll, prospectively only, never retroactively.** Nothing already consumed is recomputed | Sl. No. 6: declared Rs 18,000, consumed Rs 2,000, reserved Rs 1,000, available Rs 15,000 | "Your Gym allowance increased to Rs 18,000, effective 1 February" | Nothing |
| 18 Feb 2027 | Reserves a book bundle, Rs 2,000, tagged Sl. No. 9. Email channel, TTL 72 hours | Section 7, E2 | Sl. No. 9 available Rs 0, reserved Rs 2,000 | Disclosure | Nothing |
| 20 Feb 2027 | A restated payroll file arrives. Payroll restates Sl. No. 9 from Rs 10,000 down to Rs 6,000, which is **below the Rs 8,000 he has already consumed** | **B6.** New available equals the greater of zero and the restated amount minus consumed: max(0, 6,000 minus 8,000) equals Rs 0. Nothing consumed is clawed back | Sl. No. 9 available Rs 0. **Committed value is Rs 8,000 consumed plus Rs 2,000 reserved, which is Rs 10,000 against an entitlement of Rs 6,000, so M8's committed value test is breached and 8.9 applies.** The Rs 2,000 reservation is released, reason code `ENTITLEMENT_RESTATED_BELOW_COMMITMENT`. The Rs 8,000 consumed is not clawed back and the Rs 2,000 excess goes to a WorkPerks cost line under 9.4 | "Your Learning balance has been restated by payroll and is now Rs 0. Your book order has been cancelled and the supplier notified", in plain words, with the date (L1) | Queue 2, with the released booking attached. **What nobody tells Kabir is that he has consumed Rs 2,000 more than payroll now says he was entitled to, and neither the register nor this specification says who bears the tax on that or whether he is informed** |
| 21 Feb 2027, 18:00 | The book bundle's 72 hour TTL would have expired here | **It does not fire.** The reservation was already released on 20 February under 8.9's committed value rule and the booking was cancelled. A released reservation has no TTL clock left to run | Nothing. No balance moves | Nothing. She has already been told the order was cancelled | Nothing. **DERIVED rule, added because the first version of this scenario released the same reservation twice under two mutually exclusive rules on consecutive days: once a reservation is released and its booking cancelled under 8.9, its TTL clock and its E3 late confirmation path both stop applying** |
| 21 Feb 2027, 21:00 | The bookseller confirms late anyway | **No-op.** E3 does not apply to a booking already cancelled under 8.9. The wallet emits a rejection to booking and does not reopen queue 4 | Nothing. No balance moves. M8 holds | Nothing further. She was told on 20 February | Nothing. **The supplier is told the order was cancelled. Whether a supplier who has already dispatched against a late confirmation is compensated is a supplier contract question: unknown, not in pack** |
| 25 Feb 2027 | Session 5 of the studio pack. He does not attend | **F2**, release by default, ambiguity releases and never consumes (constraint 5) | **Only that session's Rs 500 releases.** The sixth session's Rs 500 stays reserved. The register's own event table says a no show releases the reservation in full, which for a six session pack would end the pack. E5's per session rule has to win (8.6) | "Marked as not attended. Rs 500 is back in your Gym balance. This is 1 of 3 in a rolling month" | Monitors the strike count. No dispute raised, so queue 5 is not opened |
| 6 Mar 2027 | Flexi freeze | G1 | New reservations refused | Freeze notice | Nothing |
| 13 Mar 2027 | Flexi T-7 warning, inside the freeze | G3 and G1 collide, as with Employee 1 | None | Same honest message | Nothing |
| 20 Mar 2027 | Sweep. Session 6 of the pack was never delivered | Section 9.2 row 7a: the undelivered portion releases to available and then follows ordinary expiry. Then G1 | The last Rs 500 releases and is immediately swept. Sl. No. 6 swept Rs 16,000. Sl. No. 9 swept Rs 0 | "Your right to book against Rs 16,000 of your declared allowance ended on 20 March. Your employer's payroll will treat the unused amount as salary" | The Rs 16,000 appears in the employer's unused flexi report |

**What this scenario shows.** Four things, and none of them is a rounding detail.

1. **B3's no proration produces a foreseeable loss.** Kabir joined with seven months left, payroll declared full year figures, and Rs 16,000 was swept and taxed to him. B3 is right that the wallet should not become a second entitlement calculator. It is also true that the wallet knew on 5 September what would happen on 20 March and said nothing.
2. **B6 protects the balance and leaves a tax exposure unspoken.** He consumed Rs 8,000 against a declaration payroll later restated to Rs 6,000. Nothing is clawed back, correctly. Nobody has decided what happens to the Rs 2,000 difference.
3. **E3 and H2 conflict when the funding source disappears.** Resolved here at 9.4, not in the register.
4. **A pack he paid for lost its sixth session to a calendar date.** G5 is supposed to stop a reservation crossing an expiry boundary, but it tests a delivery date and an undated pack has none.

## 16.4 Employee 3. Ananya Rao, the priority case

Holds two flexi sub balances and two reward grants on different clocks, and makes bookings that force the priority algorithm to choose. One booking shows a reward correctly paying before flexi because it expires sooner. Another walks her to the Sl. No. 4 cliff and over it. Exercises D1, D2, C5, C6 and D6, and produces the sharpest challenge to the register in this document.

**Her declared flexi, read from the 5 April batch (all ASSUMPTION):** Sl. No. 9, residuary, Rs 20,000. Sl. No. 7, gadgets, Rs 25,000. Both expire at the 20 March 2027 sweep.

**Her grants (all ASSUMPTION):** G-A, 10 May 2026, Rs 8,000, earmarked to the Wellness category, expiring 8 August 2026. G-B, 1 July 2026, Rs 10,000, fungible, expiring 29 September 2026.

| Date | Event | Rule fired | Balance effect | What Ananya saw | What ops did |
|---|---|---|---|---|---|
| 5 Apr 2026 | Payroll batch | B1, C1, B2 fresh | Sl. No. 9 Rs 20,000, Sl. No. 7 Rs 25,000 | Two balances, both expiring 20 March 2027 | Nothing |
| 10 May 2026 | Grant G-A, Rs 8,000, earmarked Wellness | K1, K4, C3, **C4 earmark**, **C7 the earmark is recorded at issuance** | G-A created, Rs 8,000, expiring 8 Aug 2026 | "A right to book, granted by [name], expiring 8 August 2026. Usable on Wellness" | Nothing |
| 1 Jul 2026 | Grant G-B, Rs 10,000, fungible | K1, K4, C3, C4 default | G-B created, Rs 10,000, expiring 29 Sep 2026 | Same wording, usable across the catalogue | Nothing |
| 20 Jul 2026 | Books a wellness retreat, Rs 6,000, Wellness category. Eligible against G-A and G-B. Neither flexi sub balance is tagged for it | **D1 step 1**: G-A at 19 days ranks before G-B at 71 days. Step 2 would also pick G-A as the more restricted. Coverage test at 7.3 step 5: the reward class covers Rs 6,000 | Rs 6,000 drawn from G-A. G-A Rs 2,000, G-B Rs 10,000 | **D6 disclosure**: which balance paid, its new amount, its expiry, and "your gift and voucher total for the year is now Rs 6,000 of the Rs 14,999 band" (C6) | Nothing |
| 1 Aug 2026 | Books a therapy block, Rs 5,000, Wellness category. Eligible against G-A (Rs 2,000, 7 days) and G-B (Rs 7,000 after nothing, Rs 10,000, 59 days) | **D2, a split within one class is allowed across reward grants.** D1 orders them | Rs 2,000 from G-A, then Rs 3,000 from G-B. G-A Rs 0, G-B Rs 7,000 | Disclosure of both draws, both expiry dates, and the aggregate now at Rs 11,000 | Nothing |
| 8 Aug 2026 | G-A's clock ends at Rs 0 | G2 clock | G-A closes, fully consumed. Nothing returns | History entry | Nothing. Nothing to report as a miss |
| 20 Aug 2026 | Books an online certification, Rs 3,500, Learning category. Eligible against Sl. No. 9 flexi (Rs 20,000, 212 days to the sweep) and G-B (Rs 7,000, 40 days) | **D1 step 1 sends this to the reward.** A reward pays before flexi, which is exactly what D-021 supersedes flexi first to achieve. **C5 and D2**: the reward class is fixed and the flexi sub balance is dropped for this booking | Rs 3,500 from G-B. G-B Rs 3,500. Sl. No. 9 untouched at Rs 20,000 | Disclosure, and the aggregate now at Rs 14,500. **`sl_no_4_cliff_risk_flag` turns true** (I1) | Nothing. Had flexi paid, G-B's Rs 7,000 would have carried a live risk of expiring unused on 29 September. D1 is doing its job here |
| 25 Aug 2026 | Tries to book a laptop, Rs 30,000, tagged Sl. No. 7, which holds Rs 25,000 | **7.3 step 5**: neither class covers the price. **D4**: block for wallet value. No partial draw, no top up leg | Nothing. No reservation is placed and no balance is touched | Refusal, reason `INSUFFICIENT_WALLET_VALUE`, with an explanation | Nothing. **D3**: she may buy it through the marketplace as a wholly separate transaction with her own money. That transaction never touches the wallet ledger (D-025) |
| 10 Sep 2026 | Books a professional certification bundle for herself, Rs 2,000, Learning category. Eligible against G-B (Rs 3,500, 19 days) and Sl. No. 9 (Rs 20,000, 191 days) | **D1 step 1 sends this to the reward again.** Coverage test passes for both classes, so the top ranked balance's class pays | Rs 2,000 from G-B. G-B Rs 1,500. Sl. No. 9 still Rs 20,000 | **D6 disclosure with the cliff warning**: "this booking takes your gift and voucher total for the year from Rs 14,500 to Rs 16,500, which is above the Rs 14,999 band. Crossing the band taxes the whole aggregate, not the excess." Her only two options are to confirm or abandon the booking. **She confirms** | Nothing. **Had the flexi sub balance paid the Rs 2,000, the aggregate would not have moved at all. The algorithm, running exactly as the register specifies, chose the option that crossed the cliff, and D6 removed the only control that could have avoided it** |
| 20 Sep 2026 | Her spouse books a health check, Rs 1,200, on the same fungible grant | **M4**: household value is always attributed to the employee and consumes her own thresholds (SOURCED, Rule 15(1) and 15(8)(f)) | Rs 1,200 from G-B. G-B Rs 300 | Her aggregate moves to Rs 17,700, from a booking she did not make | Nothing. **She has no control over a number that governs her own tax position** |
| 30 Aug, 22 Sep, 28 Sep 2026 | G-B expiry warnings at T-30, T-7 and T-1 | G3, G6 cap | None | Three notifications | Nothing |
| 29 Sep 2026 | G-B expires with Rs 300 unused | G2 clock, constraint 2, I3 | G-B closes. An expired event is emitted at Seam 5 carrying Rs 300 | History entry | Rs 300 in the employer's unused reward, our miss report |
| 19 Jan, 18 Feb 2027 | Flexi warnings at T-60 and T-30 | G3 | None | "Rs 45,000 unused across two balances" | Nothing |
| 6 Mar 2027 | Freeze | G1 | New reservations refused | Freeze notice | Nothing |
| 20 Mar 2027 | Sweep | G1, G4 flexi limb, constraint 2, I3 | Sl. No. 9 Rs 20,000 and Sl. No. 7 Rs 25,000, **Rs 45,000 in total**, swept and taxed to her as salary | "Rs 45,000 of your declared allowance was not used" | Rs 45,000 in the employer's unused flexi report |

**What this scenario shows, and it is not comfortable.**

Every booking Ananya made all year was eligible against a reward that expired sooner than her flexi. D1's first step therefore sent every rupee to the reward class, and her own money was never touched. At the end of the year she lost Rs 45,000 of her own CTC allowance to a sweep and was taxed on it, while Rs 300 of her employer's money returned to her employer at no cost to her at all.

The two losses are not equal and D1 treats them as if they were. Losing a rupee of flexi costs the employee the benefit **and** a tax charge on that rupee, because the sweep returns it to payroll as salary. Losing a rupee of reward costs the employee the benefit only. D1 ranks purely by date and is blind to that asymmetry. Over a year with regular grants, the balance that gets starved is always the employee's own money.

And the cliff booking on 10 September is worse than an inefficiency. D6's stated rationale for removing the override is that an uninformed override could cost an employee Rs 15,000 of taxable value in one booking. On these facts it is the **absence** of the override that costs her exactly that. Both points are carried to "Challenges to the register".

## 16.5 Employee 4. Vikram Shah, the leaver

Leaves in month eight with an active reservation open, a confirmed booking scheduled after his last working day, and an unspent reward grant. Exercises B5, and shows the difference between what happens to flexi and what happens to a reward.

**His declared flexi, read from the 5 April batch (all ASSUMPTION):** Sl. No. 6, gym and health club, Rs 24,000. Sl. No. 7, gadgets, Rs 20,000.

**His grant (ASSUMPTION):** G-D, 1 October 2026, Rs 6,000, earmarked to the Learning category, expiring 30 December 2026.

| Date | Event | Rule fired | Balance effect | What Vikram saw | What ops did |
|---|---|---|---|---|---|
| 5 Apr 2026 | Payroll batch | B1, C1, B2 | Sl. No. 6 Rs 24,000, Sl. No. 7 Rs 20,000 | Two balances | Nothing |
| 25 Apr to 25 Oct 2026 | Monthly gym membership at Rs 2,000, reserved on the 25th and delivered on the 1st. Seven months delivered, May to November | E4, E6 | Sl. No. 6 consumed Rs 14,000, available Rs 10,000 | Monthly history entries | Nothing |
| 1 Oct 2026 | Grant G-D, Rs 6,000, earmarked Learning | K1, K4, C3, C4, C7 | G-D created, expiring 30 Dec 2026 | Grant notification (K7) | Nothing |
| 18 Nov 2026 | He resigns and stops the membership, so no December instalment is reserved | Not a wallet rule. Booking side | None | Membership ends after November | Nothing |
| 20 Nov 2026 | Books a personal training block, Rs 3,000, delivery scheduled 15 December 2026, tagged Sl. No. 6. G-D is earmarked Learning so it is not eligible | Section 7, single eligible balance | Sl. No. 6 available Rs 7,000, reserved Rs 3,000 | Disclosure | Nothing |
| 21 Nov 2026 | Studio confirms in the portal | E2, E6 | No further effect. **Confirmed future booking, delivering after his last working day** | Confirmation | Nothing |
| 26 Nov 2026 | HR raises a leaver event in the HRMS. Last working day 30 November 2026 | B8, HRMS wins cohort | Nothing yet. B5 fires at the last working day, not at the event | Nothing yet | Watches for a payroll and HRMS disagreement on the date. Queue 1 if there is one |
| 29 Nov 2026 | Reserves an online course, Rs 2,500, Learning category, from G-D. Portal channel, TTL 48 hours, so it would auto release on 1 December | Section 7, C7 earmark checked at booking, E2 | G-D available Rs 3,500, reserved Rs 2,500. **Active reservation** | Disclosure | Nothing |
| 30 Nov 2026, morning | The grantor asks to revoke G-D, having seen the leaver event | **K5**: revocation is blocked once any part of a grant has been redeemed. **The register does not define whether an open reservation counts as redemption.** Implemented per 5.10: revocation is blocked once value is **consumed**, and **the wallet does not release an open reservation to enable a revocation**, because that would destroy the protection K5 exists to give | Nothing. The revocation is refused while the reservation is open. The grantor waits for it to resolve on its own | The grantor is told why | Queue 8 is not the right queue for this and no queue covers it. **The register does not name one** |
| 30 Nov 2026, end of day | **B5 fires**, in the order set at 5.4.3 | | | | |
| ... step 1 | Active reservations released | B5.1 | The Rs 2,500 reserved on G-D releases. G-D available Rs 6,000 | "Your course reservation has been released" | Nothing |
| ... step 2 | Confirmed bookings honoured only where delivery falls on or before the last working day. The personal training block delivers on 15 December | B5.2 | Reserved Rs 3,000 releases to Sl. No. 6, taking it to Rs 10,000 available, reason code `ENTITLEMENT_FROZEN_LEAVER`. **The wallet does not cancel the booking.** It releases the value and tells booking, which cancels on its own side | "Your 15 December personal training block will not proceed because it falls after your last working day", shown from the booking surface once booking processes the released event. **No make good is defined for a confirmed booking that cannot proceed because of this rule** | Nothing |
| ... step 3 | Unspent rewards void | B5.3, constraint 2, I3 | G-D voided at Rs 6,000. **Void describes his side only.** A voided event is emitted at Seam 5 carrying Rs 6,000, and it is reported as our miss. No cash moves under A2 | "Your reward has ended because you are leaving" | The Rs 6,000 appears in the employer's unused reward, our miss report |
| ... step 4 | Flexi frozen | B5.4 | Sl. No. 6 Rs 10,000 and Sl. No. 7 Rs 20,000, **Rs 30,000 in total**, stop being spendable. The unused figure and its as of date are handed to payroll | "Your right to book against your declared allowance ended on your last working day. Rs 30,000 was unused. Your employer's payroll will treat it as salary" | Leaver reconciliation. R-D found in one named employer's published policy that unclaimed flexi on exit is taxed in the final payroll rather than deferred to the year end sweep. That is one employer's practice, not a statutory rule, and **the wallet does not compute tax** |
| 2 Dec 2026 | The course supplier confirms late, after both the TTL and the freeze | **E3 hard limb** | Nothing. G-D is void and he is frozen. Re-reservation is impossible. M8 holds | Nothing. He no longer has an account with this employer | Queue 4, with a make good. **But a make good owed to a person who has left has no recipient inside the closed loop, and H2 forbids creating value without a funding source. The value has already returned across Seam 5. The register does not decide this** |
| 30 Dec 2026 | G-D's clock would have ended here anyway | G2 | Moot. Already returned on 30 November | Nothing | Nothing |
| 20 Mar 2027 | The employer's sweep runs. Vikram is not in it | G1 | Nothing. His flexi was frozen and reported on 30 November | Nothing | **Whether he still counts in the everyone eligible denominator for the tax year, and for which months, is not decided anywhere** (I2, and leakage vector 10) |

### The difference between flexi and reward on a leaver freeze

| | Flexi | Reward |
|---|---|---|
| What the freeze does | Frozen at the last working day, still recorded at its unused value | Voided at the same moment |
| Where the value goes | Reported to payroll as unused declared allowance | Returns to the employer's engagement budget across Seam 5 |
| Who bears the loss | **The employee.** It was their own CTC allowance and it is taxed to them as salary | **The employer**, who gets the money back. WorkPerks reports it as our miss |
| Active reservation at the freeze | Released, then frozen | Released, then voided |
| Confirmed booking delivering after the last working day | Cancelled, value released, then frozen | Cancelled, value released, then voided |
| Recoverable if they return | No. M6, fresh start, no restoration of swept or expired value | No. Same rule |
| Recoverable if they move to another company in the same group | No. M5, treat as leaver plus joiner. Flexi cannot transfer, because it is a different employer and a different payroll | No. A new employer means a new engagement budget |

The asymmetry is the point. On the same day, at the same moment, the employer's money goes back to the employer at no cost to anyone, and the employee's own money is taken away and taxed.

## 16.6 Every decision exercised, and by which scenario

| ID | Exercised by | Where |
|---|---|---|
| A4 | 1, 3, 4 | The balance wording shown on first entitlement and at grant |
| B1 | 1, 2, 3, 4 | Payroll as sole source at every batch |
| B2 | 1, 2, 3, 4 | Fresh state and the as of date on every balance |
| B3 | 2 | Full year figures against a seven month tenure, no proration |
| B4 | 2 | Grade change on 5 Feb, prospective only |
| B5 | 4 | The full four step freeze on 30 Nov |
| B6 | 2 | The restated file on 20 Feb |
| B8 | 1, 4 | HRMS as cohort source at joining and at the leaver event |
| C1 | 1, 2, 3, 4 | Every sub balance keyed to a Table IV entry |
| C2 | 1, 2, 3 | Demonstrated by absence. No booking ever moves value between sub balances |
| C3 | 3, 4 | Two grants on separate clocks, and a single grant with its own clock |
| C4 | 3, 4 | G-A and G-D earmarked, G-1 and G-B fungible |
| C5 | 3 | The 20 Aug booking, where the reward class is fixed and flexi is dropped |
| C6 | 1, 3 | The running aggregate, and the crossing on 10 Sep |
| C7 | 3, 4 | Earmark recorded at issuance, eligibility checked at booking |
| D1 | 1, 3, 4 | Every ranking decision, including reward before flexi on 20 Aug |
| D2 | 3 | The 1 Aug split across G-A and G-B |
| D3 | 3 | The blocked laptop, and the marketplace route |
| D4 | 3 | The blocked laptop |
| D6 | 1, 3 | Every disclosure before confirmation, and the cliff warning |
| E1 | 1, 2, 3, 4 | Value unavailable at reservation on every booking |
| E2 | 2, 4 | The TTL expiry on 15 Sep and the open reservation on 29 Nov |
| E3 | 2, 4 | The soft limb on 15 Sep, the hard limb on 21 Feb and 2 Dec |
| E4 | 1, 4 | Month by month membership reservation |
| E5 | 2 | The six session pack, consumed per session |
| E6 | 1, 2 | Portal confirmation, and the check-in code on manual channels |
| F1 | 1 | The 30 Dec cancellation outside the studio's window |
| F2 | 2 | The 25 Feb no show and strike 1 of 3 |
| G1 | 1, 2, 3 | The 6 Mar freeze and the 20 Mar sweep |
| G2 | 1, 3, 4 | Every reward clock, on the 90 day placeholder |
| G3 | 1, 3 | Reward warnings at T-30, T-7, T-1 and flexi warnings at T-60, T-30, T-7 |
| G4 flexi limb | 1, 2, 3 | Nothing rolls over at the sweep |
| G5 | 1, 2 | Both cases where it cannot be applied |
| G6 | 1, 3 | Messaging capped at the G3 cadence |
| G7 | 3 | Falls out of D1 on 1 Aug |
| H2 | 2, 4 | The make good conflict on 21 Feb and 2 Dec |
| H4 | 2, 4 | Queues 2 and 4 |
| I1 | 3 | The cliff risk flag turning true on 20 Aug |
| I3 | 1, 3, 4 | Every unused value reported as our miss |
| K1 | 1, 3, 4 | Manager and HR grants |
| K2 | 1 | Below the approval threshold, no second signature |
| K3 | 1, 3, 4 | Budget authority reference present on every grant |
| K4 | 1, 3, 4 | The eleven field record on every grant |
| K5 | 4 | The refused revocation on 30 Nov |
| K7 | 1, 3, 4 | Notification at grant |
| L1 | 1, 2 | Plain language history entries throughout, and the restatement entry |
| M4 | 3 | The spouse's booking on 20 Sep |
| M5, M6 | 4 | Stated in the leaver comparison table |
| M8 | 2, 4 | Every point where a shortfall could have been forced through |
| D-013 | 1, 3, 4 | Both grant and consumption events timestamped |

## 16.7 Decisions no scenario exercises

Stated honestly rather than padded with contrived events. Where a decision is unexercisable by an employee timeline, that is said.

| ID | Why no scenario reaches it |
|---|---|
| A1, A2, A3, A7, A8 | Structural funding and instrument positions. They govern where the money is and who contracts whom, and no employee facing event turns on them |
| A5, A6 | DEFERRED. Nothing to exercise |
| B7 | No scenario has an employee vanish from a feed while holding a balance |
| C2 | Only demonstrated by absence, which is not the same as being tested |
| D5 | No scenario produced a rupee residual, because every illustrative price divides cleanly. This is exactly why D5 exists and it needs a test case in engineering, not here |
| F3 | No quality complaint is written |
| F4 | No refund lands after a boundary. This is the deferred decision most likely to appear first in a real pilot and it has no worked example anywhere in this document |
| F5 | No supplier cancels after consumption |
| F6 | No duplicate booking is attempted |
| G4 reward limb | DEFERRED |
| H1 | The matrix itself. Section 12 is its output |
| H3 | No ops adjustment is posted in any scenario, so the audit field set is never produced |
| I2 | An aggregate rule. It cannot be exercised by four individual timelines, and Employee 4 shows the one place it is genuinely ambiguous |
| I4, L3, L4, L6, L7 | DEFERRED to counsel |
| L5 | DEFERRED to the product owner, not counsel. See 12.13 |
| J1 | Enforced by nothing happening. No scenario attempts a cash out, a transfer or an unfunded credit |
| J2 | No abuse scenario is written. Section 13 stands on its own and is untested here |
| J3 | No two bookings race the same sub balance |
| K6 | No grant is corrected |
| K8 | No bulk grant is issued |
| K9 timing | DEFERRED |
| K10 | No grant is made to an unresolved employee |
| L2 | No delivery is disputed. Employee 2's no show is accepted rather than contested, so the release pending resolution path is never walked |
| M1 | No supplier quotes a different price at confirmation |
| M2 | No unit denominated SKU is booked |
| M3 | No employee holds value with nothing bookable nearby |
| M7 | No sandbox tenant appears |

**The three most worth writing next.** F4, a refund landing after a boundary, because the interim stranded value liability rule has never been walked end to end. L2, a disputed delivery, because it is the only place constraint 5's release default is genuinely contested rather than automatic. And J3, two bookings racing one sub balance, because it is the cheapest of the three to get wrong.

---

# WHAT THIS SPECIFICATION DOES NOT DECIDE

## The thirteen deferred decisions, with owners

Every one of these is a hole with a name on it. None is filled in anywhere in this document and none should be inferred from a default that appears nearby. Twelve are the register's own deferred set. The thirteenth, L5, is this document's own addition: `00-scope-and-decisions.md` names it a product owner decision at priority P2, not a counsel dependent one, and it was left out of the register's own twelve for that reason. An earlier draft of this document grouped it with the counsel blocked L cluster anyway, which left it with no owner anyone could act on. That is corrected here.

| ID | What is undecided | Owner | What unblocks it |
|---|---|---|---|
| **A5** | What happens when the engagement budget is exhausted at the moment of granting | Product owner, with the engagement budget module | Nothing external. It is a design choice on the far side of Seam 5, and no platform anywhere documents an answer. Q-32 |
| **A6** | Whether a granted but unconsumed reward is a liability WorkPerks carries, and from what moment | Finance | A2, and Q-01. Q-09 |
| **F4** | Where a refund landing after the year end sweep may legally go | Tax counsel | Q-04. Two limbs, income tax and the GST credit note, which must go to the original recipient. Interim rule at 9.3 is a holding position, not a solution |
| **G2** | The reward expiry clock **length** | Product owner, after counsel | Q-01. If a reward is taxed at grant, a long clock is actively harmful. The 90 day build default in this document is a placeholder, not a decision. Q-31 |
| **G4, reward limb** | Whether reward rollover is permitted at all | Tax counsel | Q-01. The flexi limb is resolved and structural |
| **I4** | What the employee is told about what the employer can see | Counsel, after L6 | L6, then L3 |
| **K9, timing** | **When** a reward is reported to payroll, and in which Form No. 123 row | Tax counsel | Q-01. The actor and the form are resolved. Only the moment and the row are open |
| **L3** | Whether HR or a manager may see an individual's balance and consumption | Counsel | L6, plus the client contract template. SPDI rule 6(1) governs until 13 May 2027 |
| **L4** | Retention and visibility period for consumption history | Counsel | The DPDP s.8(7) purpose test. Floor is one year, ceiling is the purpose. Leaves the reach of the history at 11.6 undecided |
| **L5** | Whether the employee sees the employer's own view of their unused value | Product owner. **Not counsel dependent**, unlike every other row in this table | Nothing external. `00-scope-and-decisions.md` names the product owner directly, at priority P2 |
| **L6** | Whether WorkPerks is a Data Fiduciary or a Data Processor | Counsel | Nothing else. No rule allocates it. Q-25 |
| **L7** | How the DPDP erasure right coexists with an immutable event log | Counsel plus Platform Architecture | Whether a financial record has a legal obligation basis for retention. Q-26 |
| **M4, medical limb** | Whether a family booking may draw on a medical flexi head | Tax counsel | Counsel question 19. Every other head is answered from the rule text |

## Figures that have no value anywhere in the register or the research

Each of these is required before the rule it belongs to can run. All are written in the body of this document as "unknown, not in pack".

| Figure | Rule it blocks | Owner |
|---|---|---|
| The per employee annual cancellation absorption cap | F1, Section 9.2 row 2 | Commercial |
| The supplier price variance tolerance | M1, Section 8.8 | Whoever owns supplier contracting |
| The G5 grace window length | G5, Section 10.5 | Same owner as the flexi freeze window |
| The percentage thresholds for warning grants shorter than 60 days | G3, Section 10.4 | Product owner, after G2 |
| The proximity margin that sets "close to the cliff" | I1's `sl_no_4_cliff_risk_flag`, Section 11.2 | Product owner, with tax counsel |
| The per adjustment ops cap | H2, Section 14.3 | WorkPerks ops leadership |
| Target response times for all nine ops queues | H4, Section 14.1 and 14.2 | Ops leadership, Q-16 |
| Ops headcount at launch | Section 14.4 | Product owner, Q-16 |
| The reward expiry freeze window, if any | Section 10.1 | Product owner, after G2 |
| The `DELIVERY_UNVERIFIED` resolution window, before an unresolved case releases at the funding balance's boundary | E6, Section 8.7, queue 9 at Section 14 | Ops leadership |

## Holes this drafting found that the register does not contain

These are not deferred decisions. They are questions nobody has asked yet, each surfaced by writing Section 16 or by making two sections agree.

| # | The hole | Where it bites | Suggested owner |
|---|---|---|---|
| 1 | **Class selection when the top ranked balance's class cannot cover the price.** The register fixes the paying class and forbids combining classes, but never says what happens when the chosen class is short and the other class is not | 7.3 step 5. Resolved here with a coverage test labelled DERIVED, which the register needs to absorb or overturn | Product owner |
| 2 | **What a make good actually is when the funding source has gone.** E3 says arrange one, H2 forbids creating value without a funding source | 9.4, Employee 2 on 21 Feb, Employee 4 on 2 Dec. Resolved here as a re-issued booking on WorkPerks' cost line, labelled DERIVED | Product owner, with finance |
| 3 | **A make good owed to a person who has left the employer.** There is no recipient inside the closed loop and the value has already returned across Seam 5 | Employee 4, 2 Dec | Product owner, with the engagement budget module |
| 4 | **Whether an open reservation counts as redemption for K5's revocation cutoff** | 5.10, Employee 4 on 30 Nov. Resolved here as consumption, not reservation, labelled DERIVED | Product owner |
| 5 | **No ops queue covers a refused revocation.** H4's nine queues have no home for it | Employee 4, 30 Nov | Ops, with the product owner |
| 6 | **No make good or compensation is defined for a confirmed booking cancelled by B5's leaver rule.** The employee did nothing wrong and loses a booking | Employee 4, 30 Nov | Product owner |
| 7 | **G5 cannot be applied to an undated multi session pack or to a membership month straddling the boundary.** It tests a delivery date that does not exist | 10.5, Employee 1 on 25 Feb, Employee 2 on 20 Mar | Product owner |
| 8 | **What a restated file does to value currently reserved, as opposed to consumed.** B6 addresses available and consumed only | 5.4.4, Employee 2 on 20 Feb | Product owner |
| 9 | **Who bears the tax on value consumed above a later restated declaration, and whether the employee is told** | Employee 2, 20 Feb | Payroll and tax counsel |
| 10 | **How a mid year joiner or leaver counts in the everyone eligible denominator** | 15.1, Employee 4 on 20 Mar, leakage vector 10 | Product owner. I2 is otherwise settled and this is the one place it is adjustable |
| 11 | **Whether the wallet may block or defer a booking that crosses the Sl. No. 4 cliff.** C6 says track and emit, D6 says disclose and do not override, and nothing says the wallet may refuse | Employee 3, 10 Sep | Product owner, after Q-22 |
| 12 | **Whether the T-7 flexi warning should exist at all**, given that G1's freeze has already closed new reservations seven days earlier | 10.2, every scenario | Product owner |
| 13 | **The register's own J1 arithmetic.** It states six wallet enforceable points and three commercial structure points out of thirteen, does not itemise which, and leaves four unaccounted for | 13.1 | Product owner, with R-A's author |
| 14 | **The size of the accepted third party transfer leak downstream of a booking is unbounded.** Constraint 1 is structural only up to the point value becomes a reserved slot. Beyond that, M4's household attribution with no enumeration or verification, plus check-in code sharing, means an employee could in principle route an entire balance to unrelated third parties, one booking at a time, with nothing in this specification bounding how much | 13.2 vector 3, and M4 at 7.8 | Product owner, with legal, on household member enumeration and a distinct beneficiary cap. **No number is proposed here: unknown, not in pack** |
| 15 | **Who bears the cost of a no show is not decided.** Under A1 and A2, settlement pays a supplier on consumption, and a released no show consumes nothing, so by default the supplier is unpaid for a slot it held. That sits in tension with 1.3's promise that a supplier does not absorb a booking it did not cause to fail | 9.2 row 3 | Commercial, with the supplier relationship owner |

---

# CHALLENGES TO THE REGISTER

Each of these implements the register's decision as written, in the body of this specification. Each is recorded here because writing Section 16 showed the decision produces an outcome that is wrong, unfair, or internally inconsistent. None is a silent deviation.

## 1. D1 systematically starves the employee's own money, and D-021's reasoning does not survive the fact pattern

**The decision.** D1 and D-021: soonest expiry first, then most restricted first, then flexi before reward as a tiebreak. It supersedes the pack's flexi first proposal on the grounds that a reward with a short clock could otherwise expire unused, which is a preventable miss.

**What it produces.** Section 16, Employee 3. Every booking she made in the year was eligible against a reward expiring sooner than her flexi. D1 sent every rupee to the reward class. She ended the year having lost Rs 45,000 of her own CTC allowance to a sweep and having been taxed on it, while Rs 300 of her employer's money went back to her employer at no cost to her.

**Why the reasoning is incomplete.** D1 ranks by date and treats a rupee of flexi and a rupee of reward as equally valuable to preserve. They are not. Losing a rupee of flexi costs the employee the benefit **and** the tax on that rupee, because the sweep returns it to payroll as salary. Losing a rupee of reward costs the employee the benefit only, and costs the employer the rupee. Soonest expiry first maximises total value consumed. It does not maximise the employee's outcome, and where the two conflict D1 currently resolves against the employee.

**What I am not doing.** Reopening the decision. The implementation at Section 7 is D1 exactly as decided.

**What would fix it if the product owner agrees it needs fixing.** A loss weighting ahead of the date test, so that flexi ranks first unless the reward will actually expire before the employee could plausibly use it. That is a real design problem and it is not one this specification can take on its own.

## 2. D6's removal of the override is what costs the employee the cliff, not what protects them from it

**The decision.** D6: no employee override of spending order, full disclosure before booking. The stated rationale is that an uninformed override could cost an employee Rs 15,000 of taxable value in one booking.

**What it produces.** Section 16, Employee 3, 10 September. A Rs 2,000 booking eligible against both a reward and a flexi sub balance. D1 sends it to the reward. C6's aggregate goes from Rs 14,500 to Rs 16,500 and crosses the Rs 14,999 band, which taxes the whole aggregate rather than the excess. Had the flexi sub balance paid the same Rs 2,000, the aggregate would not have moved at all. She is shown a full and accurate warning and given no way to act on it.

**Why this matters more than a hypothetical.** D6's rationale is stated in the register in exactly the opposite direction. On this fact pattern the override is the safe action and its absence is the harmful one. The register's own reasoning, that spending order can carry a tax consequence the employee will not understand, is what argues for a controlled, warned, tax aware override rather than none.

**Related.** M4 means the aggregate also moves when a household member books, as Employee 3's spouse did on 20 September. The employee cannot control a number that governs her own tax position, cannot influence which balance pays, and can only abandon the booking.

## 3. B5's word "void" and constraint 2 say different things about the same rupee

**The decision.** B5: unspent rewards void on a leaver freeze. Constraint 2 and wp-033: unused reward returns to the employer and is reported as our miss, and is never our revenue.

**The conflict.** Void, read literally, means the value ceases. Constraint 2 requires it to go somewhere and be reported.

**How this document resolves it.** Void describes the employee's side. The wallet emits a voided event at Seam 5 and the value is reported as our miss, exactly as an expiry does. That is the only reading consistent with constraint 2 and it is written that way at 5.4.3, in the glossary, and in Employee 4. If the register meant something else, it needs to say so, because the difference is a real rupee in a real report.

## 4. The register's freeze and its final warning contradict each other

**The decisions.** G1: freeze new flexi reservations 14 days before the sweep. G3: final flexi warning at T-7.

**The conflict.** The final warning lands seven days after new bookings have been closed. An urgency message about value the employee can no longer reach is either useless or actively misleading.

**How this document resolves it.** Both stand as decided. The T-7 message is written to say the value can no longer be reserved and will be swept, rather than urging use. That is the only honest implementation, and it is arguably an argument for deleting the T-7 flexi warning entirely, or for moving the freeze inside it.

## 5. E3's promise that the employee is not told anything went wrong cannot coexist with E2 and L1

**The decisions.** E2: a reservation auto releases at the TTL and the wallet notifies booking. E3: on late confirmation, reserve again if available, and the employee's outcome does not change. L1: a plain language history of every balance change.

**The conflict.** By the time the supplier confirms late, the employee has already been told the value came back. L1 requires both events in their history.

**How this document resolves it.** The outcome is unchanged. The record is not silent. Two messages, both true, are shown, at 8.4 and in Employee 2 on 15 September. The register's phrasing should be corrected rather than implemented literally.

## 6. F2 and E5 disagree about what a no show does to a multi session pack

**The decisions.** F2 and the register's event table: a no show releases the reservation in full. E5: a multi session pack consumes per session.

**The conflict.** Read literally, one missed session of a six session pack would release the entire remaining pack and end it.

**How this document resolves it.** Only that session's share releases and the rest of the pack stays reserved, at 8.6, 9.2 row 3 and in Employee 2 on 25 February. Labelled DERIVED. The register's event table describes a single booking and was not written with packs in mind.

## 7. B3's no proration is right in principle and expensive in practice, and nothing mitigates it

**The decision.** B3: the wallet does not prorate. It takes whatever payroll declares, whenever payroll declares it.

**The reasoning is sound.** Proration would make the wallet a second entitlement calculator, duplicating payroll's logic and inviting disagreement with it.

**What it produces.** Section 16, Employee 2. A seven month tenure against full year declarations, ending in Rs 16,000 swept and taxed to him. The wallet knew on 5 September exactly what would happen on 20 March.

**The challenge is not to B3 itself.** It is that the register gives the wallet nothing to say. A joiner side signal, telling the employee at the point of first entitlement roughly how much of the declared figure a realistic booking rate would actually reach, would cost almost nothing and would be entirely consistent with I1's urgency signal. It is not in the register anywhere.

## 8. H1's three tiers do not cover every fixed rule

**The decision.** H1 names three tiers: tax determined, safety, and commercial.

**The problem.** A number of rules, A1, A3, A8, B3, B4, D3, D6, M2, M4 and M5 among them, are fixed for a regulatory reason that is not a tax rule at all: the RBI money is loaded test, the PSS Act payer element, the Companies (Acceptance of Deposits) Rules.

**How this document resolves it.** Section 12.1 extends TAX DETERMINED to cover regulatory determined rules and flags each with the word regulatory in the tier cell, rather than inventing a fourth tier the register never approved. If the product owner would prefer a fourth tier, the matrix supports it and the flags are already in place.

---

## 9. Eight blockers found by adversarial review, and what changed

An adversarial review of the first version of this specification returned eight blockers. All eight are fixed above. Five of them shared one root cause: **the document claimed a constraint was structural when the mechanism was actually a filter, a validation, or an absent button.** That is the exact shape constraints 1 and 7 forbid, and it is worth recording how it happened, because the same mistake is easy to repeat.

The changes below are DERIVED. **None of them is in `03-decisions-resolved.md` and the register needs to absorb all nine.**

| # | What was wrong | What changed | Where |
|---|---|---|---|
| 1 | C5 was a filtering step inside a ranking function that an employer could reconfigure. A validation on top of a knob is policy, not structure | Flexi and reward are never sorted into one list. Each class ranks separately, the class leaders are compared only to select a paying class, and a draw plan carries its class as part of its identity. A mixed class plan is not representable | 7.1, 7.2, 7.3 steps 4 to 6 |
| 2 | Manual adjustment control 3 named "another already funded balance" as a valid funding source, which licenses funding a credit on one balance from a debit on another | Only three funding references are valid: a payroll entitlement record, an approved grant with a budget authority reference, or a WorkPerks cost line. A wallet balance is not one, and the tooling has no primitive that accepts one. Two new controls added | 14.3 controls 3, 5 and 6 |
| 3 | E2 claimed person to person transfer was impossible while the leakage table conceded that a paired adjustment was "a detection and audit question rather than a structurally preventable one". The document contradicted itself inside two pages | The fix to blocker 2 closes the paired route, because the debit can no longer fund the credit. E2 now names the three controls that make it structural, and the leakage table agrees with it | 13.1 E2, 13.2 vector 6 |
| 4 | Re-draws after a dispute or a late confirmation re-ran the algorithm "as if this were a new booking", so one booking could be funded from a different tax class weeks later. C5's three reasons bite as hard across time as within one transaction | The paying class is an attribute of the booking, fixed at first reservation. Every re-draw is pinned to it. If the original class cannot cover it, the case queues as a make good rather than crossing | 8.4, 9.2 row 8, 13.2 vector 9 |
| 5 | The F4 clearing balance held employee attributed value for an indefinite period with no exit. That contradicts A3, which is RESOLVED, tiered SAFETY, changeable by nobody, and it is float in everything but name | Stranded value is recognised as a WorkPerks payable to the employer. No wallet balance is created, so there is no employee attributed value being held. A new enforcement point E14 states that no operation pays it to an employee | 9.2 row 9, 9.3, 14.1 queue 7, 13.1 E14 |
| 6 | A manual channel delivery with no check-in code consumed the balance and then went to a queue. That is ambiguity consuming, which constraint 5 forbids, in the most common case at launch | A delivered event without a matching check-in code does not convert. The value stays reserved under `DELIVERY_UNVERIFIED`, queue 9 resolves it, and it releases if unresolved | 8.7, 8.10 |
| 7 | M8 was defined over available balance only, so B6's restatement case could leave committed value above the entitlement while M8 read as satisfied | M8 is defined over committed value, meaning consumed plus reserved. The restatement case now has a stated rule: consumed is never clawed back, standing reservations release oldest first, imminent deliveries go to a human | 8.9 |
| 8 | D6's disclosure step showed amounts and required the employee to accept, which reads as a price confirmation for wallet value. Constraint 3 forbids that and the document never drew the line | 7.7.1 states what is forbidden, what is required, whether the acknowledgement is a gate, and testable copy rules. E7 becomes a joint control rather than a pure product surface one | 7.3 step 10, 7.7.1, 13.1 E7 |

**The ninth addition**, not from a blocker: 13.1 now carries fourteen enforcement points rather than thirteen, and the register's summary of "six in the wallet, three commercial" is now five points short rather than four.

**What this says about the register.** Seven of the eight were places where a decision was correct and its implementation was not, which is the failure mode a decision register is least able to catch on its own. Blocker 8 is different: it is a genuine conflict between two register decisions, D6 and constraint 3, that nobody noticed when D6 was taken. The product owner should look at that one specifically.


---

## 10. Fourteen majors from the same review, and what changed

The same adversarial review returned fourteen majors alongside the eight blockers. All fourteen are fixed above. Four clustered as **seam drift**, where the wallet had quietly taken on work belonging to another module, which is the failure the scope contract exists to prevent and the one hardest to see from inside a single document.

| # | What was wrong | What changed | Where |
|---|---|---|---|
| 1 | Unused reward value was said to "return to the employer's engagement budget" in five places, and a rupee figure was reported for it. Seam 5's outbound contract is a notification, not a value movement, and under A2 an unconsumed grant never involved cash at all | The wallet emits an expired or voided event at Seam 5 carrying amount, timestamp and grant id. Whether the budget module re-credits a commitment is out of scope and open (Q-15). "Our miss" is a reporting obligation over uninvoiced value | 5.4.3, 10.1a, 15.2, 16.2, 16.5 |
| 2 | G6 capped outbound messaging globally, tiered itself SAFETY, and named T5 as the party it overrode. Seam 4 is one directional, so the wallet had no way to enforce any of it | G6 is recast as a cross module policy owned outside the wallet. The one thing the wallet can do, and now the only thing it claims, is emit the warning event solely at the G3 cadence so an ad hoc nudge has no wallet sourced trigger | 11.5, 12.8 |
| 3 | Two reversal rows put the wallet inside booking's state machine: duplicate detection keyed on slot, and a three day booking suspension after a third no show, with knowledge of whether a slot was backfilled | Both move to booking (T4). The wallet's residual obligations are to refuse a second reservation against the same booking reference, and to release value and emit a no show event. Slot and backfill leave the wallet's data requirements entirely | 9.2 rows 3 and 6 |
| 4 | Above the absorption cap, a supplier cancellation fee was debited from the employee's balance. That breaks E3, which requires every debit to name a delivered SKU, re-ranks across classes contrary to C5, and spends the employee's own CTC money on a penalty. It also dead ended at M8 with nobody named as payer | A cancellation fee is never a wallet debit. It is carried on a WorkPerks cost line, absorbed within the cap and recovered commercially above it. Who bears an unrecoverable fee is unknown, not in pack, and named as commercial's | 9.2 row 2, 9.2a |
| 5 | Freshness was narrowed to flexi with no explanation, so a grant held against an employee whose HRMS record had gone silent showed no freshness signal at all | A grant is event sourced and always current at its own as of date, which is the deliberate narrowing. It additionally carries `grantee_feed_state`, so a grant against a stale person is qualified as such. Needs a named approver for the narrowing | 11.2a, 15.2 |
| 6 | Two denominators were adjustable by events outside anyone's reporting intent. Flexi utilisation dropped frozen employees out of the denominator, and category utilisation let T3 move a wallet metric by changing a visibility rule | Flexi utilisation denominates on everyone who held an entitlement at any point in the period. Category utilisation snapshots the population at period start and reports visibility changes separately. The general test is stated: if a feed failure or a catalogue change can move it, the definition is wrong | 15.1 |
| 7 | I2 was tiered SAFETY and changeable by nobody, then broken eight times in the table immediately below it | 15.2a splits the metrics into participation, which I2 governs absolutely, budget movement, and operational. The carve out is written down so the SAFETY claim is true, with a rule that no metric outside I2 may be captioned as participation, reach, adoption or utilisation | 15.2a, 12.10 |
| 8 | C1's tax rule keying silently merges heads that share a rule, so an employer declaring learning Rs 8,000 and books Rs 4,000 gets one Rs 12,000 pot. The specification never said so, and constraint 7's own wording rests on a premise C1 disproved | 3.2.1 states the merge, says the employer's per head split is a display artefact the wallet does not enforce, explains what a B6 restatement does to a merged balance, and offers the soft per head display cap as an option the register has not taken | 3.2.1 |
| 9 | K5's derived reading required an open reservation to be released before a revocation could proceed, which let a grantor bypass the very protection K5 exists to give, and drove a booking cancellation from the wallet side | A revocation against a grant with an open reservation is refused outright with a reason code. The grantor waits for the reservation to resolve on its own. Only booking may cancel a booking | 5.10 |
| 10 | Row 5 promised an unconditional full release when a supplier cancels, with no rule for the case where the funding balance no longer exists. M8 then blocked it and the promise failed silently | Qualified and routed: where the funding balance is gone, the value follows the stranded value path at 9.3, broadened beyond the flexi sweep to reward expiry, leaver void and B6 restatement, and the make good follows 9.4 | 9.2 row 5 |
| 11 | Sweep and freeze copy told employees their money had been "returned to payroll". Under A1 nothing at WorkPerks ever held it, so the message describes a movement that did not happen, in the ownership framing A4 exists to prevent | 4.4a states the copy rule: no employee facing message may use returned, gone back, credited or refunded to about flexi or reward value at a sweep, freeze, void or expiry. Every affected message in Sections 10 and 16 is rewritten to describe a right ending | 4.4a, 16.2, 16.5 |
| 12 | D-025 separated the marketplace leg in the ledger only. Nothing stopped a wallet refusal from carrying a marketplace call to action with the full price attached, which is a mixed tender checkout with an invisible internal boundary | 7.5.1 adds the surface rule: the refusal emits a reason code and a shortfall and nothing else, and a marketplace offer must not appear in the same flow, carry the shortfall figure, or present the price as a remainder. Owner named as product and legal jointly | 7.5.1 |
| 13 | Employee 1's gym instalments drew from flexi for three months while a fungible reward expiring sooner sat unused, contradicting D1, which Employee 3 demonstrates for an identical fact pattern | Recomputed. The October instalment is paid by the reward. November and December fail the step 5 coverage test because the reward's remaining Rs 500 cannot cover Rs 1,500, so flexi pays those in full. Every downstream figure moved: swept flexi Rs 13,500, reward miss Rs 500 | 16.2 |
| 14 | The T-60 warning said Rs 13,500 where the narrated balances summed to Rs 15,000, and the 25 February row asserted a consumed total Rs 1,500 above its own arithmetic. One month's instalment was missing from the table entirely | The February instalment row is added, and every figure in the scenario is recomputed end to end against the corrected D1 application | 16.2 |

**What the two review passes together say about this document.** Twenty two findings, and only one of them was a wrong decision. Blocker 8 is a genuine conflict between D6 and constraint 3 that nobody caught when D6 was taken. Every other finding was a correct decision implemented wrongly, a claim stronger than the mechanism behind it, or a seam crossed without noticing. That is worth knowing for the next phase: the register is in better shape than its implementation was, and the risk is not in deciding things, it is in writing them down.


---

## 11. Second review round: six more blockers, and the one that was already fixed

The two reviewers ran again against the blocker-fixed specification and returned seven blockers. **One of them, the out of window cancellation fee drawn from the employee's balance, had already been fixed by the majors pass** at 9.2a, which the reviewers had not yet seen. The other six were new and are fixed above.

Three of the six were **created by the first round of fixes**, which is worth recording plainly.

| # | What was wrong | What changed | Where |
|---|---|---|---|
| 1 | Control 3 listed "a WorkPerks cost line" as a valid funding reference for an adjustment that creates wallet value, in a control whose own first sentence demands the source be externally attested. A cost line is opened by WorkPerks and is self attested. Below the cap there is no second approver, so an ops user could mint spendable value against a reference they opened themselves. **This was introduced by my own blocker 2 fix** | A cost line can fund a re-issued booking or a payable. It can never fund a credit to a flexi sub balance or a reward grant. Only a payroll entitlement record id or a verified budget authority token may create wallet value | 14.3 control 3 |
| 2 | The wallet had to refuse any grant without "a valid budget authority reference" while being forbidden to check anything. Validity cannot be established without a check, so the guard was satisfied by any non empty string. H2's mint-with-no-funding hole, arriving through the grant door | The budget module issues a single use token, signed and bound to grant id, employer id, employee id and amount. The wallet verifies the binding and signature offline, never the budget. A present but unverifiable reference is a rejection. Until the token exists the rule cannot be tiered SAFETY | 5.8, 12.2 |
| 3 | The restated file rule was decided three different ways in one document: 8.9 said release the standing reservation, Employee 2 left it standing, and the holes table called the question open. **The scenario is what an engineer reads for behaviour, so the version that would have been built was the wrong one.** This was created by my blocker 7 fix, which changed 8.9 and did not propagate | 8.9 stands. Employee 2's 20 February row now releases the Rs 2,000 reservation with reason code `ENTITLEMENT_RESTATED_BELOW_COMMITMENT`, and the excess consumption goes to a cost line under 9.4 | 8.9, 16.3 |
| 4 | E1 said value never becomes cash, "not at expiry", without ever analysing the sweep. But the sweep hands an unused figure to payroll, payroll treats it as salary, and salary is paid in cash. Not spending was an undocumented route to an employee's bank account | 13.1a scopes E1 to the WorkPerks ledger and explains why: the rupees are salary that was always salary, WorkPerks never held them and has no operation that pays them. **If A1 ever changes to prefunding this analysis changes with it** | 13.1 E1, 13.1a |
| 5 | Every monthly instalment of a recurring membership re-ran class selection with no pinning, so a twelve month gym membership could be funded from flexi one month and a reward the next, which 8.4 argues at length that C5 forbids | Stated explicitly: a recurring membership is twelve bookings, not one booking paid twelve times. C5's three reasons all turn on one transaction being split, and none arises across twelve separately confirmed, separately delivered months. **The counsel question this raises, whether a twelve month membership is twelve perquisites or one, is new and nobody has asked it** | 8.5 |
| 6 | The register is split on A5, listing it both as undecidable and as a recommendation with a rule attached. The specification took the deferred reading and dropped the rule, without recording the deviation the way it records its others. A silent override | A5 is carried as a rule labelled ASSUMPTION, consistent with the other thirteen no evidence recommendations, and the split in the register is stated | 4.5 |

**What this round says that the first did not.** Three of six were caused by the previous round of fixes. A fix that changes a rule in one place and does not chase it into the worked scenario, the enforcement table and the configurability matrix creates a document that contradicts itself in a way that is harder to spot than the original error, because every individual statement now looks deliberate. **Thirteen majors and six minors from this round are still outstanding**, including the glossary and configurability matrix still describing the clearing balance that 9.3 repudiated, an unbounded hold on `DELIVERY_UNVERIFIED` value, and three more places where the wallet changes a booking's state contrary to Seam 2.

---

## 11a. The SAFETY tier caveat that A1 forces

DERIVED, added after round three review. Recorded here because it qualifies a claim made in several places.

**A tier is only as permanent as the decision under it.** Several rows in Section 12 are tiered SAFETY or TAX DETERMINED (regulatory) and marked changeable by nobody. Some of those rest on A1, that flexi is an entitlement settled through payroll and not prefunded money. **A1 is RECOMMENDED, SIGN-OFF NEEDED, and finance has not approved it.**

The clearest case is 13.1a's argument that the sweep does not breach constraint 1. That argument works because WorkPerks never held the money. If finance chooses prefunding, WorkPerks does hold it, the argument fails, and a row tiered SAFETY turns out to have been provisional all along.

**The rule.** Any tier inherited from A1, A2 or A8 is **provisional pending finance and counsel sign-off**, and must not be read with the same permanence as a tier resting on a settled constraint. Affected rows include A3 at 12.2, the sweep analysis at 13.1a, and the E14 stranded value path at 13.1. This is stated once here rather than repeated on every row.

---

## 12. Round three: majors and minors

Two analysts worked independently from `review-round2-outstanding.md`, the document that named the thirteen majors and six minors left outstanding at the end of section 11 above. Each wrote a full patch list. Where the two agreed, that verdict is used without further comment below. Where they disagreed, or where a patch itself needed checking against the current text rather than against the reviewer's quoted evidence, this section says which reading was taken and why. Two verdicts below were reached independently of both analysts, by checking the finding against the file as it now stands rather than against either patch list: MAJOR 6 and MAJOR 12.

### Majors

| # | Finding | Verdict | What changed, or why nothing did | Where |
|---|---|---|---|---|
| 1 | Glossary and 12.7 still described a clearing balance after 9.3 replaced it with a WorkPerks payable. Implementing from the glossary alone would rebuild the float 9.3 exists to prevent | REAL | Glossary "Clearing balance" replaced with "Stranded value liability", defined as a payable never a wallet balance. "Refund" reworded to match. 12.7's F4 default now states the interim rule and cites 9.3 and E14 rather than the retired term | Section 2, 12.7 |
| 2 | A `DELIVERY_UNVERIFIED` reservation had no bound on how long it could stay reserved. If a sweep or expiry arrived first, an outcome the wallet never resolved would be swept and taxed, which is ambiguity consuming | REAL | The case must now resolve or release before the earlier of a resolution window and the funding balance's freeze or expiry boundary. An unresolved case at that boundary releases and becomes a fulfilment failure with a make good, never swept unverified. The window's length is unknown, not in pack, owner ops leadership | 8.7, 8.10, 14.1 queue 9, unknowns table |
| 3 | Constraint 6 requires an as of date and a freshness state on every balance. The reward class appeared to carry only the first | ALREADY FIXED | 11.2a already states why a grant is event sourced rather than feed sourced, and already adds `grantee_feed_state` to qualify a grant held against a stale HRMS record. No patch needed |  |
| 4 | Three places had the wallet cancelling or refusing a booking, contrary to 8.1's rule that only booking changes a booking's state: B5 step 2, 8.9 step 2, and 9.2 row 6 | MIXED. 5.4.3 and 8.9 REAL, 9.2 row 6 ALREADY FIXED | B5 step 2 rewritten: the wallet releases the reservation and emits a reason code, booking decides the cancellation. 8.9 step 2 reworded from "released booking is refused" to "released reservation", with an explicit line that the wallet does not cancel or refuse the booking. 9.2 row 6 already read "refuse a second reservation against the same booking reference", keyed to a reference booking supplies, not a wallet performed slot check, and already carried the 8.1 correction note; nothing there restates the seam violation the finding quoted, and no live text matches the finding's cited evidence | 5.4.3, 8.9, 16.5 (knock-on) |
| 5 | 8.8 said the reserved price is honoured "regardless of what the supplier later quotes", then said an above tolerance variance is reserved again at the new price, which draws more. The two sentences cannot both be true of one reservation, and no disclosure step covered the increase | REAL | Rewritten as one rule: inside the tolerance the original reservation is untouched and any variance is absorbed at WorkPerks' cost. Above it, the original reservation stands and the increment is a new, separately disclosed draw pinned to the same class; if the class cannot cover it, the increment is refused and the excess is a cost line, never a silent enlargement of what the employee already agreed to | 8.8, 12.14 M1 row |
| 6 | "Flexi utilisation percent" gave "everyone eligible" as its denominator and "consumed value divided by declared entitlement", a value ratio, as its basis. The two cannot be the same figure | REAL. **One analyst marked this ALREADY FIXED, citing 15.2a. On inspection that was wrong**: 15.2a classifies the row as governed by I2 and denominating on everyone eligible, but never touches the row's own basis column, so the contradiction the finding names was still present in the row itself after 15.2a was written. Verified independently against the current table rather than taken on either analyst's word | Split into "Flexi participation" (headcount ratio, governed by I2) and "Flexi value utilisation" (value ratio, budget movement, outside I2). The same conflation existed in "Category level utilisation" though no finding named it; split the same way for consistency, since leaving one instance fixed and its sibling not would be exactly the kind of stale-elsewhere patch the house rules warn about | 15.2, 15.1, 15.2a |
| 7 | "Reward reach" denominated on everyone who "could have been granted a reward", a judgement that varies with grade band scoping and grantor allowances, reopening the adjustable denominator I2 exists to close | REAL | Reworded to the same observable population as the platform wide row: everyone the HRMS feed reports active. Any genuine narrowing must be a declared configuration value disclosed alongside the ratio | 15.1 |
| 8 | 7.1 said class selection was "not reachable from the configurability matrix at all", but step 5 chooses the paying class by comparing the two class leaders, and the leader of each list depends on whatever order is applied inside it | REAL | 7.1 and step 5 both now say explicitly that the class leader comparison always uses the fixed Keys 1 to 3, regardless of any employer configured intra class order. The D1 row in 12.5 is split the same way: intra class ordering is COMMERCIAL, class selection is SAFETY and not reachable by any configuration | 7.1, 7.3 step 5, 12.5 |
| 9 | 13.2 described constraint 1 as preventing cash conversion while accepting, in the same vector, that a booked slot can be resold undetectably, with no enumeration or cap on household beneficiaries bounding how much value this could move | MIXED. The narrow reading (9.2 row 6 carries stale household exemption language) is ALREADY FIXED, confirmed against the live text, which has no such language. The broader reading (13.2 vector 3's boundary is not stated honestly, and the leak is unbounded) is REAL | Vector 3 now states the boundary explicitly: structural pre booking, accepted and unbounded post booking. **No cap or enumeration requirement is invented here**, consistent with the house rule against supplying a number nobody sourced. Added as a new hole with product owner and legal as joint owner | 13.2 vector 3, new hole 14 |
| 10 | 9.2 row 3 said no show cost falls on "nobody, financially", which cannot be true once A1 and A2's pay on consumption structure is applied: a released no show is never invoiced, so the supplier holds an unpaid slot by default | REAL. **The two analysts proposed different resolutions and neither is used as written.** One left the cost bearer fully open with a named owner. The other stated outright that the supplier absorbs it and wove strike counter language into the cost column, which reopens the exact scope drift 9.2 row 3 was already careful to close two sentences later, where it says the wallet holds no strike counter | Cost column now names the supplier as the structural default bearer, explains why from A1, A2 and Seam 3, and states plainly that whether WorkPerks compensates the supplier commercially, the way F1 absorbs a cancellation fee, is undecided: unknown, not in pack, owner commercial. No strike mechanics added to the wallet's side | 9.2 row 3, new hole 15 |
| 11 | Controls 1 to 6 in 14.3 all govern a credit or a paired debit and credit. A lone ops debit had no rule at all: no destination, no report, and it would silently understate the employer's own unused value figure | REAL | New control 7: a debit must name one of four destinations, consumption, sweep or return, a correction referencing a prior credit's id, or an authorised cost line, or it is rejected. "Six controls" becomes "seven" in the intro sentence, H2's guarantee count in 12.9 goes from four to five, E10 in 13.1 states the debit side explicitly, and a new vector 5a in 13.2 names the silent understatement risk this closes | 14.3, 12.9, 13.1 E10, 13.2 |
| 12 | Employee 1's gym instalment consumption was said to jump by Rs 3,000 with only one instalment shown, an unaccounted for Rs 1,500 | ALREADY FIXED. **One analyst's proposed patch is REJECTED as WRONG** | The current table already carries the February instalment row, reserved 25 Jan and delivered 1 Feb, and every downstream figure, Rs 13,500 consumed, Rs 10,500 swept from Sl. No. 6, Rs 13,500 total swept, ties out and matches the headline stated three times in the section. This was fixed in the round recorded at item 14 of section 10 above. One analyst's patch recomputed the scenario to a Rs 32,500 sweep total; checked line by line against the actual instalment trail, that recomputation does not reconcile and would have introduced a new arithmetic error into a table that is currently correct | No change to the figures. See MINOR 4 below for the real defect this scenario still had |
| 13 | L5 is marked DEFERRED in 12.13 but absent from the closing "twelve deferred decisions" table, and `00-scope-and-decisions.md` names the product owner, not counsel, as its actual owner | REAL | Added as the thirteenth entry in the closing table, with the product owner named directly. 12.13's own row updated to say "not counsel dependent". The 16.7 row that had grouped L5 with the counsel blocked cluster is split. Every "twelve deferred decisions" reference in the document is now "thirteen", with a note explaining the split from the register's own twelve | 12.13, closing table, 16.7, and the status section at the top of the document |

### Minors

| # | Finding | Verdict | What changed | Where |
|---|---|---|---|---|
| 1 | 11.5 says G6's cap on ad hoc messaging cannot be enforced by the wallet and recast its tier to a cross module policy. 12.8 still tiered the whole rule SAFETY, global, nobody may raise it | REAL | Split the row: the wallet's own commitment to emit only at the G3 cadence stays SAFETY. The cap on what a consumer does with the signal after receiving it is UNPLACED, with no owner named in this document, matching 11.5 exactly | 12.8 |
| 2 | Control 5's closing clause said the paired adjustment route "does not close", the opposite of what the control achieves | REAL | Reworded to "cannot be opened at all" | 14.3 control 5 |
| 3 | 7.7.1's required disclosure content omitted the as of date and freshness state constraint 6 makes mandatory everywhere else | REAL | Added to the required content list and to the testable copy rules, and referenced from 7.3 step 10 | 7.7.1, 7.3 step 10 |
| 4 | Employee 1's table was out of date order: the December instalment and cancellation rows sat before the reward's own T-30/T-7/T-1 warnings and expiry, which are earlier dates | REAL, and a second instance of the same defect was found in the same table beyond what the finding named: the 18 Feb warning also sat before the 25 Jan instalment row | Both blocks re-sorted strictly by date | 16.2 |
| 5 | The document title was said to carry an em dash | **NOT FOUND** | A full scan of the file for the em dash character returned zero matches, before this round and after it. The "--" sequences present are all markdown table separators or mermaid arrows, not prose dashes. Either this was fixed in an earlier round or the finding was checked against a different working copy | Verified, no change needed |
| 6 | Step 2 of the priority order, "most restricted first", was labelled SOURCED in full, when only the underlying AWS pattern is sourced and the specific translation into flexi tax rule counts and reward earmark widths is this specification's own | REAL | Label split: SOURCED for the AWS pattern, DERIVED for its application here | 7.2 |

### Conflicts between the two analysts, and how each was resolved

Both patch lists are in `patches/a.md` and `patches/b.md`. `a.md` covered only MAJOR 4, 9, 10 and 11; `b.md` covered all thirteen majors and all six minors. Four findings needed a call beyond simply picking one list over the other.

**MAJOR 4, location 2 (9.2 row 6).** `a.md` treated the row as REAL and proposed a wording change. `b.md` treated it as ALREADY FIXED. The current row reads "refuse a second reservation against the same booking reference", which is an idempotency check keyed to a reference booking already supplies, not a slot level duplicate check the wallet performs itself, and the row already carries the 8.1 correction note from an earlier round. Taken as ALREADY FIXED. `a.md`'s proposed rewording was not applied, because there was no live defect for it to correct.

**MAJOR 6.** `b.md` marked this ALREADY FIXED, citing 15.2a. Checked independently against the actual "Flexi utilisation percent" row rather than against either analyst's characterisation: 15.2a classifies the row, it does not correct it, and the row's own denominator and basis columns still described two different kinds of ratio. Taken as REAL, against both analysts' apparent reading, and patched.

**MAJOR 9.** `a.md` marked this ALREADY FIXED on the narrow claim about 9.2 row 6. `b.md` marked it REAL on the broader claim about 13.2 vector 3's honesty and the unbounded household leak. Both were right about their own scope. 9.2 row 6 was clean, confirming `a.md`. Vector 3's framing was still incomplete, confirming `b.md`. Patched only 13.2.

**MAJOR 10.** Both analysts called this REAL, but proposed opposite resolutions: `a.md` left the cost bearer fully open with a named commercial owner; `b.md` decided outright that the supplier absorbs it, and in doing so folded strike counter mechanics into the wallet's cost column, which reopens ground 9.2 row 3 itself closes two sentences later. Neither was used unmodified. The structural default, that the supplier is unpaid absent a consumption event, follows necessarily from A1 and A2 and needed stating regardless of any commercial decision. Whether WorkPerks steps in to compensate the supplier is a real, unevidenced commercial choice and was left open, following the house rule against inventing a decision nobody has taken, closer to `a.md`'s posture than `b.md`'s.

**MAJOR 12.** `b.md` called this REAL and supplied a recomputed sweep total of Rs 32,500. Checked line by line against the current instalment trail: the February row already exists, and the totals already tie out at Rs 13,500 throughout, matching the section's own headline three times over. `b.md`'s recomputation does not reconcile against the table as it stands and was rejected as WRONG rather than applied. Taken as ALREADY FIXED for the arithmetic; the chronological ordering defect in the same table, which neither analyst's MAJOR 12 patch addressed, is the separate, real issue at MINOR 4.

### Knock-ons found beyond what either analyst listed

The instruction for this round was to chase every patch into Section 2, Section 12, 13.1, 13.2, Section 15 and all four Section 16 scenarios regardless of whether an analyst named the location. Four were found this way.

1. **MAJOR 6's fix, extended to "Category level utilisation".** Neither analyst's patch touched this row, but it carried the identical defect, a denominator described as a headcount population next to a basis described as "consumed value or participation", an unresolved either-or. Split into "Category level participation" and "Category level value utilisation" for the same reason and by the same method as the flexi row, and 15.1's population definition row renamed to match.
2. **MAJOR 11's control 7, chased into H2's own guarantee count.** 12.9 described H2 as "the four guarantees fixed". Adding a seventh control to 14.3 without updating this line would have left the configurability matrix asserting a stale count the moment a reader compared the two sections, exactly the failure mode this round exists to prevent. Now reads "the five guarantees".
3. **MAJOR 2's bounded resolution window, chased into queue 9's own description.** 14.1's queue 9 row did not mention `DELIVERY_UNVERIFIED` at all before this round, despite 8.7 sending unresolved cases there. Added to the trigger and action columns, alongside the new debit-without-destination case from MAJOR 11, so an ops reader working from Section 14 alone sees both new paths into the queue.
4. **MAJOR 13's L5 fix, chased into 16.7.** The "Decisions no scenario exercises" table had L5 folded into a combined "I4, L3, L4, L5, L6, L7, DEFERRED to counsel" row. Left unchanged, that row would have kept asserting counsel dependency for L5 in one place while the closing table now says product owner in another. Split into two rows.

### Em dash count

Before this round: 0. After this round: 0. A full scan of the file for the em dash character found none at either point; every double hyphen sequence in the file is a markdown table rule or a mermaid arrow, not a prose dash. MINOR 5's cited defect could not be reproduced against the current file and is recorded above as NOT FOUND rather than fixed, so the absence is stated rather than assumed.
