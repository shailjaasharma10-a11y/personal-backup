# Round 2 review: outstanding majors and minors

Blockers from this round are already fixed. These are not.

## MAJORS

### MAJOR 1. 2 Glossary ('Refund', 'Clearing balance'); 12.7 row F4

**Problem.** Section 9.3 repudiates the clearing balance as float and an A3 violation, and implements a WorkPerks payable instead. The metric list and queue 7 have been updated to match. The glossary and the configurability matrix have not. The glossary claims to define every term once and to be used in that sense everywhere, and it still defines a clearing balance as a holding place for a refund and defines Refund as returning value 'to a clearing balance'. The configurability matrix, which is the normative tier table, still gives 'Interim clearing balance only' as the F4 default. An implementer working from the glossary and the matrix builds the exact artefact E14 and 9.3 exist to prevent.

**Evidence.** Glossary: "**Clearing balance** | An interim holding place for a refund that arrives after the balance it came from has already been swept or returned." and "**Refund** | Value returning to available, or to a clearing balance if the normal cycle has already closed". 12.7: "| F4. A refund landing after the year end sweep | No settled default. Interim clearing balance only |". Against 9.3: "**No wallet balance of any kind is created.**"

**Suggested fix.** Delete the clearing balance glossary entry, replace it with 'stranded value liability' defined as a WorkPerks payable to the employer, amend the Refund definition to say value returns to available or is recognised as a stranded value liability, and change the 12.7 F4 default to 'stranded value liability, no wallet balance' with a cross reference to E14.

### MAJOR 2. 8.7 Proof of delivery: E6, the DELIVERY_UNVERIFIED path

**Problem.** An unverified manual-channel delivery holds value reserved for an unbounded period, and the specification admits the release window has no value. Reserved value is not released value. If the flexi sweep or a reward clock reaches an unresolved DELIVERY_UNVERIFIED case, the reserved amount is swept and taxed to the employee (9.2 row 7a's treatment of undelivered value, then G1), so an outcome the wallet could not determine ends as a loss to the employee plus a tax charge. That is ambiguity consuming, which constraint 5 forbids, arriving through the calendar rather than through the ledger. Section 8.7 argues correctly that immediate release is wrong; it does not follow that an indefinite hold is right, and no rule stops the hold outlasting the balance.

**Evidence.** 8.7: "**If queue 9 cannot resolve it, it releases**, because that is the default constraint 5 sets for an outcome the wallet genuinely cannot determine. The window before an unresolved case defaults to release is unknown, not in pack."

**Suggested fix.** Give the window a value, or at minimum bind it: state that any DELIVERY_UNVERIFIED case must resolve or release before the earlier of the resolution window and the funding balance's freeze date, and that an unresolved case at a boundary releases and is treated as a fulfilment failure with a make good under 9.4, never swept while still unverified. Add the figure to the 'unknown, not in pack' table with an owner.

### MAJOR 3. 11.2 field list (I1); 5.3 the three freshness states

**Problem.** Constraint 6 requires every balance to carry an as-of timestamp AND a freshness state. Reward grants carry as_of_date but no freshness_state — the field is scoped to flexi only — and the three-state table in 5.3 defines bookability only for flexi. A reward balance depends on the HRMS feed for the cohort that makes it valid (5.15, K10, B8) and on the engagement budget module for the grant itself, and neither dependency has a staleness concept anywhere. The practical consequence is stated nowhere: when an employer's feed reaches expired_feed and flexi becomes view-only, reward bookings continue unimpeded on cohort data the specification has just declared not current, including for employees who may already have left.

**Evidence.** 11.2: "| `freshness_state` | Flexi | `fresh`, `stale` or `expired_feed` (B2) |". 5.3 heading column: "Can the employee book against it" — the table's rows are flexi entitlement states only.

**Suggested fix.** Extend freshness to the reward class: define what fresh, stale and expired mean for a grant given its dependence on the HRMS cohort feed, and state explicitly whether reward bookings are blocked, allowed or allowed-with-a-label in the expired_feed state. If the answer is that rewards are unaffected, say so as a rule with a reason, so constraint 6 is satisfied by a decision rather than by an omission.

### MAJOR 4. 8.1 and Seam 2, against 5.4.3 step 2 (B5), 8.9 step 2, and 9.2 row 6 (F6)

**Problem.** The scope contract's Seam 2 rule and Section 8.1 both state that the wallet never changes a booking's state and never cancels on booking's behalf. Three rules then have the wallet doing exactly that. B5 step 2 cancels confirmed bookings that deliver after the last working day. 8.9 step 2 refuses standing bookings on a restatement. 9.2 row 6 blocks a second booking on employee, SKU and slot — a slot-level duplicate test that requires booking-system state the wallet does not own, and refuses the booking rather than the reservation. This is drift into T4's territory and it will produce two systems disagreeing about whether a booking exists.

**Evidence.** 8.1: "The wallet never changes a booking's state. When a reservation times out the wallet releases the value and tells booking; it does not cancel the booking on booking's behalf (D-006, Seam 2)." Against 5.4.3: "Otherwise the booking is cancelled and the reservation released." Against 9.2 row 6: "The second attempt on the same employee, SKU and slot is refused before any reservation is placed."

**Suggested fix.** Rewrite all three in the wallet's own vocabulary: the wallet releases or refuses value and emits an event; booking decides whether to cancel. For F6, state that the wallet refuses the reservation on an employee-plus-SKU-plus-slot key supplied by booking at Seam 1/2, and that duplicate detection at slot level is booking's control which the wallet mirrors, not originates.

### MAJOR 5. 8.8 Price variance: M1

**Problem.** The rule contradicts itself inside three sentences. Sentence one says the employee is held to the reserved price regardless of what the supplier later quotes. Sentence three says that above the tolerance the booking is reserved again at the new price, which necessarily draws the increase from the employee's balance. There is also no disclosure step: D6's disclosure fires once, before the booking is confirmed (7.3 step 10), so a re-reservation at a higher price happens after the only moment the employee was shown what would be drawn. And nothing says what happens when the balance cannot cover the new price on a booking already confirmed with delivery imminent — the M8-safe answer is refuse, which strands a confirmed booking with no make-good rule.

**Evidence.** 8.8: "The price the employee reserved at is the price they are held to, regardless of what the supplier later quotes... Above the tolerance the booking is reserved again at the new price before delivery, or refused."

**Suggested fix.** Say which one governs. If the reserved price is honoured, an above-tolerance variance is a supplier contract matter and a WorkPerks cost line item, never an additional draw. If the employee's balance bears it, delete the first sentence, require a fresh disclosure pinned to the original paying class before the additional draw, and state the refusal path plus a make good when the class cannot cover the increase.

### MAJOR 6. 15.2 The full metric list, against I2 and constraint 8

**Problem.** I2 is stated as absolute at the head of Section 15, then broken inside the table. 'Reward consumption rate' is denominated by value granted, which is exactly the wp-014 budget-movement error the section itself catalogues two subsections later; labelling it does not make its denominator everyone eligible. Worse, 'Flexi utilisation percent' — the headline employer number — has a denominator column and a basis column that disagree: the denominator says everyone eligible, the basis says consumed value divided by declared entitlement, which is a value ratio with no headcount in it. Whichever an engineer implements, the other is wrong, and the two produce very different numbers for the same employer.

**Evidence.** 15.2: "| Flexi utilisation percent | Value consumed against value declared, per sub balance | Everyone eligible for flexi, per 15.1 | Consumed value divided by declared entitlement |" and "| Reward consumption rate | Value consumed against value granted | Value granted in the period, not headcount |".

**Suggested fix.** Split every value ratio from every people ratio and name them differently. Emit 'flexi participation' (distinct employees with at least one flexi-funded delivered booking, over everyone eligible for flexi) alongside 'flexi value utilisation' (consumed over declared), and state that only the participation figure may be reported as utilisation. Do the same for reward. Then either drop reward consumption rate or bar it from any employer-facing surface unless reward reach is shown beside it.

### MAJOR 7. 15.1 'What everyone eligible means, metric by metric', reward reach row

**Problem.** The denominator for reward reach is defined as everyone who 'could have been granted a reward'. That is a judgement, not a population: it varies with grade-band scoping, grantor allowances and employer policy, and any of those can be narrowed to raise the ratio. This reintroduces precisely the adjustable denominator leakage vector 10 says I2 exists to prevent, inside the table that exists to stop it. Every other row in the same table keys to an observable fact — active in the HRMS feed, declared in the payroll batch, category visible per Seam 1.

**Evidence.** 15.1: "| Reward reach | Every employee at the employer who could have been granted a reward, not only those who received one |". Against 13.2 vector 10: "I2 fixes the denominator as everyone eligible in every metric the engine emits. The engine does not expose an alternate denominator to compute against".

**Suggested fix.** Replace 'could have been granted' with the same observable population the platform-wide row uses: every employee the HRMS feed currently reports as active for that employer. If an employer genuinely scopes rewards to a subset, require the scoping population to be a declared configuration value, disclosed alongside the ratio the way the category row already requires.

### MAJOR 8. 7.1 and 7.3 step 5

**Problem.** 7.1 claims the class boundary is unreachable from the configurability matrix. The boundary is, but the class SELECTION is not. Step 5 chooses the paying class by comparing the two class leaders, and the leader of each list is whichever balance the employer's configured ordering puts first. An employer who reorders the reward list moves a different grant to the front, which changes the leader comparison, which changes which class pays — and which class pays is the tax-consequential decision, because it determines whether a booking touches the Sl. No. 4 aggregate at all (Employee 3, 10 September). Step 5 also does not say whether the leader comparison uses the fixed Keys 1 to 3 or the employer's configured order, so the same booking can resolve two ways.

**Evidence.** 7.1: "**What is configurable is the ordering of balances inside a class. The class boundary itself is not an ordering rule and is not reachable from the configurability matrix at all.**" Against 7.3 step 5: "compare **the two class leaders only**, meaning the first balance in each ranked list, on Key 1, then Key 2, then Key 3."

**Suggested fix.** State explicitly that the class-leader comparison at step 5 always uses the fixed Keys 1 to 3 regardless of any employer-configured ordering, and that employer configuration reorders draws within the chosen class only. Then correct 7.1 to say that class selection is fixed and only intra-class ordering is commercial, or accept that class selection is configurable and re-tier D1 accordingly with the cliff consequence stated.

### MAJOR 9. 13.2 vectors 2, 3 and 7, against 9.2 row 6 (F6) and 7.8 (M4)

**Problem.** Constraint 1 forbids transfer of value to a third party as an architectural matter. The specification accepts the opposite for everything downstream of a booking, and the acceptance is wider than the table admits. M4 lets an employee book for household members; F6 explicitly exempts a second household member's booking from duplicate blocking; nothing anywhere verifies that a named household member exists or is related to the employee; and vector 3 accepts that a booked slot and its check-in code can be sold off platform. Taken together, an employee can convert an entire flexi or reward balance into services delivered to unrelated third parties for cash, at a discount, using a mechanism the specification has deliberately left unpoliced. The document nonetheless describes constraint 1 as prevented rather than accepted.

**Evidence.** 13.2 vector 3: "Closed loop (constraint 1) prevents the underlying value ever converting to cash before a booking exists." Same row, accept column: "resale is the same act with money changing hands off platform, invisible to the wallet". 9.2 row 6: "a second booking for a different household member permitted under M4 is not a duplicate".

**Suggested fix.** State the boundary honestly in Section 13: constraint 1 is structural up to the point value becomes a reserved slot, and beyond that point transfer is accepted and undetectable. Then bound the size of the accepted leak — require household members to be named and enumerated once per tax year (which C6's household aggregate needs anyway), cap the number of distinct household beneficiaries, and emit a concentration signal at Seam 4. Do not leave 'household member' as an unverified free-text assertion at booking time.

### MAJOR 10. 9.2 row 3, No show (F2), against 1.3 and wp-075

**Problem.** The cost column says nobody bears the cost of a no show financially. That cannot be true. Under A2 and A1 the supplier is paid on consumption, and a released no-show consumes nothing, so the supplier holds a slot, turns other custom away, and is paid nothing. The cost lands on the supplier by default. That contradicts the supplier outcome the specification commits to at 1.3 and the wp-075 refusal to push cost onto suppliers, and it is the one place constraint 5's release default has a real bearer that the document does not name. F1's cancellation row is careful to allocate cost; the no-show row, which is the higher-volume case, is not.

**Evidence.** 9.2 row 3: "Nobody, financially. Repeat behaviour costs booking privileges, not money". Against 1.3: "I am not the one who absorbs the cost of a booking I did not cause to fail."

**Suggested fix.** Name the bearer. Either WorkPerks absorbs the supplier's no-show charge on its own cost line (with the per-employee cap mechanism F1 already defines), or the supplier contract states no-shows are unpaid and 1.3's promise is qualified. Whichever, say it in the cost column and cross-reference Seam 3, because settlement cannot pay a supplier for a slot the wallet recorded as consuming nothing.

### MAJOR 11. 14.3 Manual adjustment controls, controls 1 to 6

**Problem.** All six controls govern credits. None governs a lone debit. An ops user can reduce an employee's flexi sub balance or reward grant by hand within the cap with no second approver, and the specification never says where that value goes or that it must be reported. Control 6 catches only an equal-value debit-and-credit pair in the same period, so an unpaired debit passes. Under constraint 2 every rupee that goes unused has to surface in the employer's 'our miss' report; a hand debit removes value without an expiry, a sweep or a return, so it appears in no miss report and reduces the employer's reported miss rather than increasing it. That is breakage by ops action, undetectable in the reporting the constraint depends on.

**Evidence.** 14.3 control 6: "A same period debit and credit pair of equal value across two employees, or across two balances of one employee, is rejected and reversed rather than logged for review." No control addresses an unpaired debit; H2's four guarantees at 12.9 are "no adjustment may create value without a funding source. None may move value between employees."

**Suggested fix.** Add a seventh control: a debit adjustment must name a destination that is one of consumption against a booking, a sweep, a return to the engagement budget, or a correction of a prior over-credit referencing that credit's id. Any other debit is rejected. State that every ops debit not tied to a booking is reported in the employer's unused-value report under its reason code, so it cannot reduce the miss figure silently.

### MAJOR 12. 16.2 Employee 1, rows "25 May to 25 Nov 2026" and "25 Feb 2027", plus the 20 Mar 2027 sweep row and the section's opening and closing summaries

**Problem.** The consumed total on Priya's Sl. No. 6 (gym) balance jumps from Rs 12,000 to Rs 15,000 between 1 Dec 2026 and 1 March 2027, an increase of Rs 3,000 (two Rs 1,500 monthly instalments), but only one instalment (the March one) is shown as reserved and delivered in that window. The January instalment was reserved on 25 Dec and then cancelled on 30 Dec (F1, released in full), and no February instalment appears anywhere in the table. One month's worth of consumption (Rs 1,500) is unaccounted for.

**Evidence.** "Sl. No. 6 consumed Rs 12,000 in total by 1 Dec. Available Rs 12,000" (row for 25 May-25 Nov 2026), then "25 Feb 2027 | March instalment reserved and, on 1 March, activated and marked delivered the same day | ... | Sl. No. 6 consumed Rs 15,000 in total. Available Rs 9,000" -- 12,000 + 1,500 = 13,500, not 15,000. The gap propagates into "Sl. No. 6 Rs 9,000 and Sl. No. 9 Rs 3,000, Rs 12,000 in total, swept" and is repeated three times in the surrounding prose: "the employee taxed on Rs 12,000 of her own money" (16.2 opening) and "Priya lost Rs 12,000 of her own CTC allowance to a sweep" (16.2 closing).

**Suggested fix.** Add the missing February instalment row (reserved ~25 Jan, delivered 1 Feb) to make the trace add up to Rs 15,000 consumed, or correct the 25 Feb row to Rs 13,500 consumed / Rs 10,500 available, which changes the swept total to Rs 13,500 and the headline "Rs 12,000 lost" figure used three times in this section and cited as the flagship happy-path outcome.

### MAJOR 13. 12.13 Group L row L5, vs "What this specification does not decide" closing table, vs 00-scope-and-decisions.md group L

**Problem.** L5 ("does the employee see the employer's view of their unused value") is marked UNPLACED/DEFERRED in the configurability matrix and folded into the counsel-blocked L3-L7 cluster, but 00-scope-and-decisions.md's own decision inventory answers L5 by "PO" (product owner), not counsel, and gives it priority P2 -- it was never one of the counsel-dependent items. Despite being marked DEFERRED in the body, L5 does not appear in the closing "twelve deferred decisions, with owners" table, which lists only L3, L4, L6, L7 from the L group. L5 therefore has no default, no rule, no listed owner in the canonical deferred-decisions registry, and is invisible to anyone reading only the closing section for the full list of holes.

**Evidence.** 04 §12.13: "L5. Does the employee see the employer's view of their own unused value | No default exists | UNPLACED | Not applicable | Product owner, but grouped with L3 to L7 as deferred to counsel in the register | Cannot be assessed. DEFERRED." 00-scope-and-decisions.md: "L5 | Does the employee see the employer's view of their unused value? | Yes / no | Medium... | PO | P2". The closing table at the end of 04 lists exactly A5, A6, F4, G2, G4(reward limb), I4, K9(timing), L3, L4, L6, L7, M4(medical limb) -- L5 is absent.

**Suggested fix.** Either resolve L5 as a product owner judgement call (it was never blocked on counsel per the scope contract) and state a rule, or add it as a thirteenth entry in the closing deferred-decisions table with the product owner as its actual, correct owner rather than leaving it stranded inside a counsel-dependent cluster it does not belong to.

## MINORS

### MINOR 1. 12.8 Group G, row G6, against 11.5

**Problem.** 11.5 has been corrected to say the wallet cannot enforce the messaging cap, that claiming it could was scope drift, and that the rule's tier 'changes from SAFETY to a cross module policy'. The configurability matrix still tiers G6 SAFETY, global, nobody may raise the cap, and rates it 'low to enforce technically'. The matrix is the normative tier table, so as it stands the document both withdraws and asserts the same control.

**Suggested fix.** Change the G6 row to match 11.5: the wallet-enforceable part is that the wallet emits urgency events only at the G3 cadence (tier SAFETY, global); the cap on what consumers do with the signal is a cross-module policy with a named owner outside this specification, and the matrix should say UNPLACED with that owner.

### MINOR 2. 14.3 Manual adjustment controls, control 5, final clause

**Problem.** The sentence that carries the structural claim for constraint 7 says the opposite of what it means. 'the two adjustment route across C2 and across employees does not close' asserts that the route stays open. This is the exact control added to fix blocker 2 and 3 of the previous review, and E2 in 13.1 and vector 6 in 13.2 both cite it as the reason cross-balance and cross-employee movement is structural. A reader applying the text literally concludes the hole is still there.

**Suggested fix.** Rewrite as: 'so the paired adjustment route across C2 and across employees cannot be opened at all.'

### MINOR 3. 7.7.1 'What is required'

**Problem.** The pre-booking disclosure is the balance surface the employee sees most often and the only one specified with testable content rules, and its required content list omits both things constraint 6 makes mandatory: the as-of date and the freshness state. 5.3 requires a 'last confirmed [date]' label on every surface showing a stale figure, so the two rules disagree by omission at exactly the point where the disclosure is meant to be testable.

**Suggested fix.** Add the as-of date and freshness state of every balance named in the disclosure to the required content list, and add a copy rule: no remaining-balance figure appears without its as-of date beside it.

### MINOR 4. 16.2 Employee 1, rows dated 25 Dec 2026 / 30 Dec 2026 / 14 Nov, 7 Dec, 13 Dec 2026 / 14 Dec 2026

**Problem.** The worked-scenario table for Employee 1 is not in chronological order: the 25 Dec 2026 and 30 Dec 2026 rows appear before the 14 Nov 2026, 7 Dec 2026, 13 Dec 2026 and 14 Dec 2026 rows, even though those dates are all earlier. Section 16's stated purpose is to "follow" four employees across the year as an executable trace, and a reader replaying it in table order encounters G-1's expiry warnings and its expiry after events that are dated later, undermining confidence that the sequence was actually walked in order when the numbers were checked.

**Suggested fix.** Re-sort the table strictly by date so G-1's T-30/T-7/T-1 warnings (14 Nov, 7 Dec, 13 Dec) and its expiry (14 Dec) appear before the 25 Dec and 30 Dec gym instalment events.

### MINOR 5. House rules -- em dash

**Problem.** The review brief requires reporting every em dash in prose with its location. The document's title line uses an em dash as a stylistic separator, which is a prose usage and should be flagged even though the other two occurrences in the contents table are placeholder cell markers rather than prose em dashes.

**Suggested fix.** Replace the title separator with a colon or restructure the heading to avoid the em dash, consistent with the house rule that forbids it anywhere in the document.

### MINOR 6. 7.2 The order, Step 2 "Most restricted first"

**Problem.** Step 2 is labelled SOURCED on the basis of D1 and B-B (AWS), but the document's own prose immediately qualifies that the specific mapping onto WorkPerks' earmark-versus-fungible problem is an analogical transfer AWS itself never makes, which is the definition of a DERIVED claim rather than a directly SOURCED one. The underlying AWS pattern (rank ties by fewest eligible services) is genuinely sourced; the application of it to "count catalogue categories, count an earmark's width" is the specification's own invention layered on top.

**Suggested fix.** Split the label: SOURCED for the existence of a three-step, fewest-eligible-destinations pattern in AWS's published rule, DERIVED for its specific translation into flexi tax-rule-key counts and reward earmark widths, so a reader cannot mistake the WorkPerks-specific application for something AWS itself documents.
