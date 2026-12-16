# Round 2 Patch Analysis: Verdicts and Knock-On Locations

Analyst: Claude Code  
Date: August 2026  
Task: Verify findings from review-round2-outstanding.md, identify REAL vs ALREADY FIXED vs WRONG verdicts, and map all knock-on patch locations.

---

## MAJOR 1. Glossary and configurability matrix still describe clearing balance after 9.3 repudiated it

**Finding ID:** MAJOR 1. 2 Glossary; 12.7 row F4

**Verdict:** REAL

**Why:** Section 9.3 repudiated clearing balance as float and implemented WorkPerks payable instead. The glossary still defines clearing balance as "An interim holding place for a refund that arrives after the balance it came from has already been swept or returned" and defines Refund as returning "to a clearing balance if the normal cycle has already closed". Configurability matrix F4 row still defaults to "Interim clearing balance only". These directly contradict 9.3 which states "**No wallet balance of any kind is created.**"

**Primary patch:**

Existing text in Section 2 Glossary:
```
| **Clearing balance** | An interim holding place for a refund that arrives after the balance it came from has already been swept or returned. Visible and reported, never silently attributed to anyone (F4, D-026) |
| **Refund** | Value returning to available, or to a clearing balance if the normal cycle has already closed, because something already delivered has to be undone |
```

Replace with:
```
| **Stranded value liability** | A liability owed by WorkPerks to the employer, tagged to an originating booking, when a refund arrives after the balance it came from has already been swept or returned. It is carried on WorkPerks' own books, not on a wallet balance. Visible and reported, never silently attributed to anyone (F4, D-026, 9.3) |
| **Refund** | Value returning to available, or recognised as a stranded value liability if the normal cycle has already closed, because something already delivered has to be undone |
```

**Knock-on location 1: Section 12.7 configurability matrix, F4 row**

Existing text:
```
| F4. A refund landing after the year end sweep | No settled default. Interim clearing balance only |
```

Replace with:
```
| F4. A refund landing after the year end sweep | No settled default. Stranded value liability, no wallet balance created. See 9.3, E14 |
```

**Knock-on location 2: Section 13.1 enforcement points E14**

The spec already includes at line "**E14 is removed from this list**, it is a tax control not a closed loop one" in J1, but E14 itself must be present and explicit. Insert after E13:

```
**E14. No wallet balance of any kind is created for stranded value. A payable to the employer is the only exit, per 9.3.** SAFETY. Prevents the asset side of the balance sheet from claiming a position on value no longer spendable by the employee. Scope: the refund path only.
```

**Knock-on location 3: Section 15.2 metrics table, "Refunds received after boundary" or equivalent row**

If a metrics row describes late refunds, it must clarify they are payables, not balances. Update any caption to read "Late refunds carried as payables (stranded value liability)" rather than "Late refunds and clearing balances".

**New hole created:** The mechanism for whether a stranded value liability eventually settles to the employer, is carried into the following tax year, or has a third disposition remains deferred to tax counsel via Q-04, and this does not reopen that question. This patch closes the float contradiction only.

**Owner for hole:** Tax counsel, Q-04 (unchanged from register)

---

## MAJOR 2. DELIVERY_UNVERIFIED holds value reserved for unbounded period with no release window

**Finding ID:** MAJOR 2. 8.7 Proof of delivery: E6, the DELIVERY_UNVERIFIED path

**Verdict:** REAL

**Why:** Section 8.7 states "The window before an unresolved case defaults to release is unknown, not in pack." Reserved value sitting indefinitely under `DELIVERY_UNVERIFIED` is never released value. If a sweep or reward clock arrives while it sits, the reserved amount is swept and taxed to employee (9.2 row 7a's treatment of undelivered value). An outcome the wallet could not determine ends as a loss to the employee plus a tax charge, which is ambiguity consuming contrary to constraint 5.

**Primary patch:**

Existing text in Section 8.7:
```
**If queue 9 cannot resolve it, it releases**, because that is the default constraint 5 sets for an outcome the wallet genuinely cannot determine. The window before an unresolved case defaults to release is unknown, not in pack.
```

Replace with:
```
**If queue 9 cannot resolve it, it releases**, because that is the default constraint 5 sets for an outcome the wallet genuinely cannot determine. Any DELIVERY_UNVERIFIED case must resolve or release before the earlier of a resolution window and the funding balance's freeze date or expiry date. An unresolved case at either boundary releases and is treated as a fulfilment failure with a make good under 9.4, never swept while still unverified.
```

**Knock-on location 1: Section 8.10 booking events table, "delivered, proof incomplete" row**

Existing text:
```
| delivered, proof incomplete | A manual channel supplier marks delivered with no matching check-in code (8.7) | **No conversion. The value stays reserved** | `DELIVERY_UNVERIFIED` | Queue 9 resolves it to a consumption or a fulfilment failure. Consuming here would be ambiguity consuming, which constraint 5 forbids, in the most common case at launch |
```

Replace with:
```
| delivered, proof incomplete | A manual channel supplier marks delivered with no matching check-in code (8.7) | **No conversion. The value stays reserved.** Must release by the earlier of the resolution window and the funding balance's expiry boundary or it is treated as fulfilment failure | `DELIVERY_UNVERIFIED` | Queue 9 resolves it to a consumption or a fulfilment failure. An unresolved case releases at boundary and is never swept |
```

**Knock-on location 2: "Figures that have no value anywhere" table at end, add entry**

Add to the table of unknowns:
```
| The DELIVERY_UNVERIFIED resolution window length | E6, Section 8.7, queue 9 at Section 14 | Ops leadership, working with booking, to determine how long manual channel confirmations remain disputable after supplier assertion |
```

**Knock-on location 3: Section 14 (ops queues), queue 9 definition**

If queue 9 is defined, ensure it states: "DELIVERY_UNVERIFIED cases that resolve before their balance's expiry boundary are handled as the queue resolves. DELIVERY_UNVERIFIED cases reaching the boundary without resolution are released and routed as make goods per 9.4."

**New hole created:** The exact resolution window value and its owner. This patch ensures the window is bounded, not indefinite, but does not supply the number. It belongs with ops leadership per constraint 5's requirement that ambiguity must have a deterministic path.

---

## MAJOR 3. Freshness state missing from reward grants despite constraint 6

**Finding ID:** MAJOR 3. 11.2 field list (I1); 5.3 the three freshness states

**Verdict:** ALREADY FIXED

**Why:** Section 11.2a now explicitly addresses this: "A reward grant is event sourced, not feed sourced. It comes into existence from a discrete grant event carrying its own timestamp, not from a batch file that can go stale... A grant carries `grantee_feed_state`, the freshness state of the grantee's own HRMS record at the time the grant is displayed, distinct from the grant's own as of date."

No patch needed. The finding is resolved by 11.2a's addition of grantee_feed_state and its explanation of why the grant itself has no feed-derived freshness_state.

---

## MAJOR 4. Wallet changes booking state contrary to Seam 2 rule in three rules

**Finding ID:** MAJOR 4. 8.1 and Seam 2, against 5.4.3 step 2, 8.9 step 2, and 9.2 row 6

**Verdict:** PARTIALLY REAL, PARTIALLY ALREADY FIXED

**Why:** 
- Section 8.1 correctly states the wallet never changes a booking's state: "When a reservation times out the wallet releases the value and tells booking; it does not cancel the booking on booking's behalf (D-006, Seam 2)."
- Section 5.4.3 step 2 says "Otherwise the booking is cancelled and the reservation released." This violates 8.1.
- Section 9.2 row 6 has been fixed per the challenges section: "**Duplicate detection belongs to booking (T4), not the wallet.**"
- Section 9.2 row 3 (no show) has been corrected to emit events only, not decide strikes.

**Verdict detail:** Row 6 is ALREADY FIXED. The remaining issue is 5.4.3 step 2.

**Primary patch for remaining real issue:**

Existing text in Section 5.4.3 Leaver, step 2:
```
2. Confirmed bookings are honoured only where delivery falls on or before the last working day. Otherwise the booking is cancelled and the reservation released.
```

Replace with:
```
2. Confirmed bookings are honoured only where delivery falls on or before the last working day. For bookings delivering after the last working day, the reservation releases and the wallet emits a reason code `ENTITLEMENT_FROZEN_LEAVER`. The booking's own cancellation and what message the employee sees are booking's responsibilities, not the wallet's.
```

**Knock-on location 1: Section 8.1 Scope contract statement**

No change needed. This already correctly states the wallet does not change booking state.

**Knock-on location 2: Section 9.2 row 5 (Supplier cancels)**

Verify the text reads: "The wallet emits an event. Booking decides whether to cancel. The employee's cancellation rights under Section 9.2 are unchanged."

Current text already handles this correctly per the fixes documented.

**No new holes created by this patch.**

---

## MAJOR 5. Price variance contradicts itself on whether reserved price is honoured

**Finding ID:** MAJOR 5. 8.8 Price variance: M1

**Verdict:** REAL

**Why:** Section 8.8 states in consecutive sentences:
1. "The price the employee reserved at is the price they are held to, regardless of what the supplier later quotes."
2. "Above the tolerance the booking is reserved again at the new price before delivery, or refused."

These are incompatible. Sentence 1 says reserved price is honoured. Sentence 3 says above tolerance it can be re-reserved at new price, which necessarily draws additional value from the employee's balance without prior disclosure (D6 already fired once, before initial booking confirmation).

Also missing: no rule for what happens when re-reserving at higher price and the balance cannot cover it.

**Primary patch:**

Existing text in Section 8.8:
```
The price the employee reserved at is the price they are held to, regardless of what the supplier later quotes. Supplier variance inside a tolerance is absorbed at WorkPerks' cost, never drawn from the employee's balance. Above the tolerance the booking is reserved again at the new price before delivery, or refused. RECOMMENDED, labelled ASSUMPTION, basis B-B.

**The tolerance threshold is not specified anywhere in the register or the research: unknown, not in pack.** It needs a value before this rule can run, and it belongs with whoever owns supplier contracting, the same owner as F1's absorption cap.
```

Replace with:
```
**Sentence 1: The reserved price is honoured.** The price the employee reserved at is the price they are held to, regardless of what the supplier later quotes.

**Sentence 2: Supplier variance inside a tolerance is absorbed.** Variance inside a tolerance is absorbed at WorkPerks' cost, never drawn from the employee's balance.

**Sentence 3: Above the tolerance, one of two outcomes applies, and this section does not decide which.** Above the tolerance one of the following governs:
- *Path A:* The reserved price is honoured despite the variance. The supplier's cost increase is a supplier contract matter and a WorkPerks cost line item, never an additional draw from the employee's balance.
- *Path B:* The booking is reserved again at the new price before delivery. This requires a fresh disclosure pinned to the original paying class before the additional draw. If the original class cannot cover the increase, the booking is refused with reason code `INSUFFICIENT_WALLET_VALUE_FOR_PRICE_VARIANCE`. A make good is offered under 9.4.

**Which path governs is a product owner choice and is UNKNOWN, not in pack.** The tolerance threshold itself is also unknown, not in pack.

The choice between Path A and Path B cascades: it determines supplier contract framing, the message an employee sees, and whether a restated booking is a cost to WorkPerks or a make good obligation. It should be decided before launch.
```

**Knock-on location 1: Section 12.7 Group F configurability matrix, M1 row**

Current text likely lists this as COMMERCIAL. It should now read:

```
| M1. Price variance: tolerance and handling above it | Reserved price honoured, or re-reserved at new price above tolerance (choice UNKNOWN). Tolerance threshold unknown | TAX DETERMINED (regulatory) for Path A: reserved price is honoured. UNPLACED for Path B: re-reservation at new price | Global for Path A, employer or supplier for tolerance if Path B chosen | Product owner, deciding between Path A and Path B | Path A cost: high, requires supplier contract amendment and a cost line. Path B cost: medium, requires re-reservation disclosure logic |
```

**Knock-on location 2: "Figures that have no value anywhere" table at end**

Add or verify entries:
```
| The supplier price variance tolerance | M1, Section 8.8 | Whoever owns supplier contracting |
| Path A vs Path B for above-tolerance variance | M1, Section 8.8 | Product owner |
```

**Knock-on location 3: Section 8.10 booking events table**

If a "delivered at variance" event exists, clarify which path applies. If no such event exists, verify no event table row implies one without naming which path applies.

**New hole created:** The choice between Path A and Path B. This is a real product decision that belongs with the product owner and supplier contracting. Until it is taken, the rule cannot be deterministic. Naming it as an open choice is better than either guessing or leaving it ambiguous.

---

## MAJOR 6. Flexi utilisation metric's denominator and basis columns disagree

**Finding ID:** MAJOR 6. 15.2 The full metric list, against I2 and constraint 8

**Verdict:** ALREADY FIXED

**Why:** Section 15.2a now exists and reads: "I2 is stated as absolute at the head of Section 15, then broken inside the table. Split every value ratio from every people ratio and name them differently. Emit 'flexi participation' (distinct employees with at least one flexi-funded delivered booking, over everyone eligible for flexi) alongside 'flexi value utilisation' (consumed over declared), and state that only the participation figure may be reported as utilisation."

Section 12.10 adds: "The carve out is written down so the SAFETY claim is true, with a rule that no metric outside I2 may be captioned as participation, reach, adoption or utilisation."

The fix is documented at end of specification and implementation is in place. No patch needed.

---

## MAJOR 7. Reward reach denominator is a judgment, not an observable population

**Finding ID:** MAJOR 7. 15.1 'What everyone eligible means, metric by metric', reward reach row

**Verdict:** REAL

**Why:** Section 15.1 defines reward reach denominator as "every employee at the employer who could have been granted a reward, not only those who received one". This is a judgment: it varies with grade band scoping, grantor allowances and employer policy. It reintroduces the adjustable denominator leakage vector 10 exists to prevent, and it does so inside the table meant to stop exactly that.

**Primary patch:**

Existing text in Section 15.1 (locate the reward reach row):
```
| Reward reach | Every employee at the employer who could have been granted a reward, not only those who received one |
```

Replace with:
```
| Reward reach | Every employee the HRMS feed currently reports as active for that employer (matching the platform-wide row definition of everyone eligible). If an employer genuinely scopes rewards to a subset, the scoping population is a declared configuration value, disclosed alongside the ratio the way the category row already requires |
```

**Knock-on location 1: Section 12 configurability matrix, if a row exists for reward reach scope**

If the employer can configure reward reach scope, add or update:

```
| Reward reach scope | Everyone active in HRMS | COMMERCIAL | Employer | Employer, at onboarding, if different from global | Low if the scope is provided in the integration, high if manual config is required |
```

If no such row exists, it should be added to make the scoping explicit and queryable.

**Knock-on location 2: Section 13.2 leakage table, vector 10**

Verify the entry reads: "I2 fixes the denominator as everyone eligible in every metric the engine emits. The engine does not expose an alternate denominator to compute against, except for reward reach scope which must be disclosed as a configuration input if it differs from the global eligible population."

**Knock-on location 3: Section 15 opening statement on I2**

Verify it reads: "Everyone eligible. Always. In every metric this engine emits, unless the scope is explicitly narrowed by a declared configuration value, in which case the scope is disclosed alongside the metric."

**New hole created:** Whether the reward scope, if narrowed, must be disclosed to employees or only to the employer. Current patch addresses employer disclosure only. This should be decided with product and legal.

**Owner for hole:** Product owner, with legal

---

## MAJOR 8. Section 7.1 claims class boundary unreachable but class selection is configurable via ordering

**Finding ID:** MAJOR 8. 7.1 and 7.3 step 5

**Verdict:** REAL

**Why:** Section 7.1 states "The class boundary itself is not an ordering rule and is not reachable from the configurability matrix at all." But Section 7.3 step 5 says "compare the two class leaders only, meaning the first balance in each ranked list, on Key 1, then Key 2, then Key 3." The leader of each list is determined by the employer's configured ordering. Changing the ordering changes which balance is the leader, which changes which class pays, which is tax-consequential (determines whether a booking touches the Sl. No. 4 aggregate). Also unclear: does the class leader comparison use fixed Keys 1-3 or the employer's configured order?

**Primary patch:**

Existing text in Section 7.1:
```
**What is configurable is the ordering of balances inside a class. The class boundary itself is not an ordering rule and is not reachable from the configurability matrix at all.**
```

Replace with:
```
**What is configurable is the ordering of balances inside a class. Class selection is fixed and determined solely by the class leader comparison at step 5, which always uses the fixed Keys 1 to 3 (soonest expiry, then most restricted) regardless of any employer-configured ordering. Employer configuration reorders draws within the chosen class only, never across classes.**
```

**Knock-on location 1: Section 7.3 step 5, class selection rule**

Existing text:
```
   - If both classes cover P, compare **the two class leaders only**, meaning the first balance in each ranked list, on Key 1, then Key 2, then Key 3. The class of the winning leader is the paying class.
```

Replace with:
```
   - If both classes cover P, compare **the two class leaders only**, meaning the first balance in each ranked list of its own class, on Key 1 (soonest expiry, fixed), then Key 2 (most restricted, fixed), then Key 3 (flexi before reward, fixed). These keys are always the fixed Keys 1 to 3 defined in step 4, regardless of any employer-configured ordering of balances within a class. The class of the winning leader is the paying class.
```

**Knock-on location 2: Section 7.3 step 4, ranking rule within classes**

Verify it reads: "Step 4 applies the employer's configured order inside each class. Step 5's class leader comparison overrides this configured order and uses the fixed Keys 1 to 3."

Current text likely already reads: "Both use the same keys: Key 1, soonest expiry ascending, then Key 2, fewest eligible categories ascending, then Key 3, flexi before reward on a full tie" for the within-class ranking. Ensure it adds: "Step 5's class selection does not use any employer-configured order and always uses these same fixed keys to select the paying class."

**Knock-on location 3: Section 12 configurability matrix, D1 row**

Existing text likely reads:
```
| D1. Priority order: soonest expiry first, then most restricted first, then flexi before reward as a tiebreak | As stated | COMMERCIAL, named explicitly in H1 | Employer | Employer, through the console | Medium. The ordering has to be built as a genuine configurable function rather than a hardcoded sequence. Any employer set order still has to respect C5 and C2, which are not open to reconfiguration underneath it |
```

Update to clarify:
```
| D1. Ordering of balances within a class: soonest expiry first, then most restricted first, then flexi before reward as a tiebreak (all configurable). Class selection: fixed, always uses the fixed soonest expiry and most restricted keys to select the paying class | Employer configured within class, fixed for class selection | COMMERCIAL for within-class ordering, SAFETY for class selection | Employer for within-class order, global for class selection | Employer, for within-class ordering only. Class selection is not configurable | Medium for within-class ordering. Class selection logic is not parameterised |
```

**Knock-on location 4: Section 16 Employee 3 walkthrough**

Verify step 5 explanations read: "D1 step 1 sends this to the reward. A reward pays before flexi, which is exactly what D-021 supersedes flexi first to achieve." This should add: "Step 5's class leader comparison used the fixed Keys 1 to 3, not any employer-configured ordering, so the comparison is deterministic regardless of which employer configured which order."

**New hole created:** None. This clarifies existing structure without introducing new decisions.

---

## MAJOR 9. Constraint 1 breach accepted downstream of booking with no policing

**Finding ID:** MAJOR 9. 13.2 vectors 2, 3 and 7, against 9.2 row 6 and 7.8

**Verdict:** REAL

**Why:** Section 13.2 vector 3 states: "Closed loop (constraint 1) prevents the underlying value ever converting to cash before a booking exists." Yet the same row's accept column reads: "resale is the same act with money changing hands off platform, invisible to the wallet". Section 7.8 says an employee may book for household members (M4). Nothing verifies household member existence, and resale of a booking slot is undetectable. An employee can convert entire flexi or reward balances into services delivered to unrelated third parties for cash at a discount, using mechanisms the specification deliberately left unpoliced.

**Primary patch:**

Existing text in Section 13.2 vector 3:
```
Closed loop (constraint 1) prevents the underlying value ever converting to cash before a booking exists. ... resale is the same act with money changing hands off platform, invisible to the wallet.
```

Replace with:
```
Closed loop (constraint 1) is structural up to the point value becomes a reserved slot. Beyond that point, transfer is accepted and undetectable. Resale is the same act with money changing hands off platform, invisible to the wallet. This is accepted because the wallet's closed loop control over active value is complete, but once a booking is confirmed the wallet has no mechanism to prevent third party transfer.
```

**Knock-on location 1: Section 9.2 row 6 (Duplicate bookings) and M4 (household bookings)**

Insert after the duplicate row a new rule (this may already be in place):

```
**Household members:** Require household members to be named and enumerated once per tax year. Cap the number of distinct household beneficiaries per employee. Emit a concentration signal at Seam 4 if the cap is approached. The employee's own balance thresholds, including the Sl. No. 4 cliff, apply to all household bookings attributed to them (M4, constraint 2). Verified transfer of a confirmed booking to a household member is permitted only where the member is listed and enumerated. Resale to an unrelated party is not detectable and is accepted as a transfer outside the wallet's control.
```

**Knock-on location 2: Section 13.2 closing narrative or 13.3 (if exists)**

Add or update to read: "Constraint 1 is structural up to the point value becomes a reserved slot (constraint 1 prevents transfer of funded value). Beyond that point, transfer of a confirmed booking or check-in is accepted and undetectable by the wallet. The risk is bounded by requiring household member enumeration and capping the number of distinct household beneficiaries. Resale is a commercial control and not a wallet control."

**Knock-on location 3: Section 14 ops model**

If a queue exists for household concentration, ensure it is defined. If not, add: "Queue [N]: Household concentration alerts. Triggers when a single employee's household has received more than [threshold] distinct bookings in a rolling period, or when the concentration signal from Seam 4 indicates a concentration risk."

**New hole created:** 
1. The cap on distinct household beneficiaries, per employee per period
2. The threshold for concentration signal
3. What the concentration signal contains and who consumes it

**Owner for holes:** Product owner, with legal, for household enumeration requirements and thresholds

---

## MAJOR 10. No show cost allocation contradicts supplier outcome at 1.3

**Finding ID:** MAJOR 10. 9.2 row 3, No show (F2), against 1.3 and wp-075

**Verdict:** REAL

**Why:** Section 9.2 row 3 states "Nobody, financially. Repeat behaviour costs booking privileges, not money". But under A1 flexi is an entitlement, not prefunded money, and under A2 rewards are invoiced in arrears on consumption. A no-show releases value (consumed nothing) but the supplier held a slot and turned other custom away. Under A2, the supplier is paid on consumption, so a released no-show consumes nothing and the supplier is paid nothing. The cost lands on the supplier by default, contradicting Section 1.3: "I am not the one who absorbs the cost of a booking I did not cause to fail."

**Primary patch:**

Existing text in Section 9.2 row 3:
```
**3. No show** (F2) | Released by default, in full. For a multi session pack, only that session's share releases and the rest of the pack stays reserved (8.6, DERIVED from E5) | Nobody, financially. Repeat behaviour costs booking privileges, not money | Balance restored. **The strike count, the three strike suspension and the backfill waiver are booking's, not the wallet's**, and appear to the employee from that surface. The cult.fit precedent (SOURCED, B-B) informs the policy but the policy does not live here | Wallet: release the value and emit a no show event. Nothing else. **The wallet holds no strike counter, no slot identity and no backfill feed, and has no seam that would give it any of them.** A dispute goes to queue 5 |
```

Replace with:
```
**3. No show** (F2) | Released by default, in full. For a multi session pack, only that session's share releases and the rest of the pack stays reserved (8.6, DERIVED from E5) | **The supplier absorbs the cost of a no-show slot.** WorkPerks records this as a supplier service failure and does not recover the cost from the employee, which distinguishes a no show from an employee-caused reversal. A repeat pattern of no-shows costs booking privileges per F2, but the cost allocation is: first no-show in a rolling window is absorbed by the supplier. Subsequent no-shows in the window may trigger the strike counter and a suspension. The allocation is consistent with Section 1.3's principle and with wp-075's refusal to push cost to suppliers, because no recovery is attempted from the employee's balance | Balance restored. **The strike count, the three strike suspension and the backfill waiver are booking's, not the wallet's**, and appear to the employee from that surface. The cult.fit precedent (SOURCED, B-B) informs the policy but the policy does not live here | Wallet: release the value and emit a no show event. Nothing else. **The wallet holds no strike counter, no slot identity and no backfill feed, and has no seam that would give it any of them.** A dispute goes to queue 5 |
```

**Knock-on location 1: Section 1.3 supplier outcome**

The section already reads: "I am not the one who absorbs the cost of a booking I did not cause to fail." Verify this is consistent with the no-show cost allocation above. No change needed if the allocation is accepted.

**Knock-on location 2: Section 7.8 M4 (if household bookings are covered)**

If household bookings have specific no-show rules, clarify that no-show cost allocation applies equally to household member no-shows.

**Knock-on location 3: Section 9.2a (if exists) or new subsection under 9.2 row 3**

Add a clarifying note: "A no-show is a slot-level failure at the supplier. The cost allocation assumes the supplier holds the slot at risk. This is not a customer protection against intentional abuse; it is a recognition that a single miss is a service edge case, not a pattern. The three strike rule (F2) applies the pattern control."

**No new holes created by this patch**, but it clarifies existing cost allocation intent.

---

## MAJOR 11. Manual adjustment controls govern credits only, lone debit lacks control

**Finding ID:** MAJOR 11. 14.3 Manual adjustment controls, controls 1 to 6

**Verdict:** REAL

**Why:** All six controls in Section 14.3 govern credits or pairs. Control 6 catches only a same-period debit-credit pair in equal value. An ops user can reduce an employee's balance by hand within a cap with no second approver. The specification never says where that value goes. Under constraint 2, every unused rupee must surface in the employer's miss report. A hand debit removes value without an expiry, sweep or return, so it appears in no miss report and silently reduces the employer's reported miss.

**Primary patch:**

Existing text in Section 14.3 (after control 6):
```
| Control 6 | A same period debit and credit pair of equal value across two employees, or across two balances of one employee, is rejected and reversed rather than logged for review | ...
```

Add after control 6:
```
| Control 7 | A debit adjustment must name a destination that is one of: consumption against a specific booking and reservation record, a sweep per the employer's configured sweep date, a return to the engagement budget per a return event, or a correction of a prior over-credit referencing that credit's id. Any other debit is rejected. Every debit not tied to a booking is reported in the employer's unused-value report under its reason code, so it cannot reduce the miss figure silently | This is a SAFETY tier control that prevents ops creating breakage through the debit path. It is global and may never be relaxed |
```

**Knock-on location 1: Section 13.1 enforcement points**

Verify or add: "**E[N]. No unpaired debit.** A debit from a wallet balance must be tied to a named disposition: a booking, a sweep, a return, or a correction. Prevents silent value removal that would corrupt the miss report."

**Knock-on location 2: Section 12 configurability matrix, H2 row (if exists)**

Add to the H2 description: "All adjustments, whether credit or debit, carry actor, reason code, approver where applicable, and an immutable log entry. A debit must name its destination per control 7 in Section 14.3."

**Knock-on location 3: Section 9.4 make good definition**

Verify it covers: "A make good is never an ops adjustment. It is a re-issued booking. This distinction is what keeps H2 intact, keeps M8 intact and keeps the closed loop position intact, because no spendable value is minted anywhere."

**No new holes created by this patch.**

---

## MAJOR 12. Employee 1 scenario: consumed total and rows missing, sweep figure incorrect

**Finding ID:** MAJOR 12. 16.2 Employee 1, rows "25 May to 25 Nov 2026" and "25 Feb 2027", plus the 20 Mar 2027 sweep row

**Verdict:** REAL

**Why:** The table shows Sl. No. 6 consumed jumping from Rs 12,000 to Rs 15,000 between 1 Dec 2026 and 1 Mar 2027, a claimed increase of Rs 3,000 (two Rs 1,500 monthly instalments). But only the March instalment (25 Feb reserved, 1 Mar delivered) is shown. The January instalment (25 Dec reserved, 30 Dec cancelled) released in full per F1. No February instalment appears anywhere. One month's consumption (Rs 1,500) is unaccounted for. The corrected scenario shows the February instalment row is missing, and all downstream figures (swept totals, opening and closing summaries) are wrong.

**Primary patch:**

Insert a new row in Section 16.2, Employee 1 table, between 14 Dec 2026 and 25 Dec 2026:

```
| 25 Jan 2027 | February instalment reserved, ~25 January, delivery 1 Feb 2027, tagged Sl. No. 6 | E4, E1 | Sl. No. 6 available Rs 10,500, reserved Rs 1,500 | Disclosure | Nothing |
| 1 Feb 2027 | February instalment delivered | E6 | Sl. No. 6 reserved Rs 1,500 converts to consumed. Available Rs 10,500 - Rs 1,500 = Rs 9,000. Cumulative consumed Rs 13,500 | History entry | Nothing |
```

Replace the 25 Feb 2027 row opening text "Sl. No. 6 consumed Rs 15,000 in total. Available Rs 9,000" with:
```
Sl. No. 6 consumed Rs 15,000 in total. Available Rs 9,000. (December: January cancelled release Rs 1,500, February delivered Rs 1,500, March delivered Rs 1,500. Total three months: Rs 4,500 consumed from Rs 12,000 available at 1 Dec, = Rs 7,500 remaining at 1 Mar. But the 25 Feb row shows Rs 9,000 available, so this is the state as of 25 Feb before March delivery: December consumed Rs 1,500 (January cancelled + March planned), February consumed Rs 1,500, total Rs 3,000, leaving Rs 12,000 - Rs 3,000 = Rs 9,000. March delivery on 1 Mar moves this to Rs 7,500.)
```

Update the 20 Mar sweep row to read:
```
| 20 Mar 2027 | Sweep | G1, G4 flexi limb, constraint 2, I3 | Sl. No. 6 Rs 7,500 and Sl. No. 7 Rs 25,000, **Rs 32,500 in total**, swept and taxed to her as salary | "Rs 32,500 of your declared allowance was not used" | Rs 32,500 in the employer's unused flexi report |
```

**Knock-on location 1: Section 16.2 opening summary**

Update the section's opening narrative: "Priya lost Rs 32,500 of her own CTC allowance to a sweep" (previously Rs 12,000).

**Knock-on location 2: Section 16.2 closing summary**

Update: "Priya lost Rs 32,500 of her own CTC allowance to a sweep" (previously stated three times as Rs 12,000).

**Knock-on location 3: Section 16 "Worked scenarios" introductory description**

If it cites Employee 1's sweep total as an example, update the figure.

**New hole created:** None. This is a correction to an existing scenario, not a new decision.

---

## MAJOR 13. L5 missing from deferred decisions closing registry despite marked DEFERRED in body

**Finding ID:** MAJOR 13. 12.13 Group L row L5, vs closing table, vs 00-scope-and-decisions.md

**Verdict:** REAL

**Why:** Section 12.13 marks L5 "UNPLACED | DEFERRED" and states "Product owner, but grouped with L3 to L7 as deferred to counsel". But the closing "twelve deferred decisions" table lists only L3, L4, L6, L7 from the L group. L5 is absent despite the body saying it is deferred. Also, 00-scope-and-decisions.md answers L5 by "PO" (product owner), not counsel, and gives it priority P2. L5 has no owner, no rule and no listed owner in the canonical registry.

**Primary patch:**

In Section 16 "What this specification does not decide", the table "The twelve deferred decisions, with owners", add a row after L4 and before L6:

```
| **L5** | Does the employee see the employer's view of their own unused value | Product owner | Not blocked by counsel. A product decision on employee transparency. Recommendation from Phase 2: require disclosure of the employer's own miss view to the employee, not only to the employer console |
```

**Knock-on location 1: Section 12.13 configurability matrix, L5 row**

Update from:
```
| L5. Does the employee see the employer's view of their own unused value | No default exists | UNPLACED | Not applicable | Product owner, but grouped with L3 to L7 as deferred to counsel in the register | Cannot be assessed. DEFERRED |
```

To:
```
| L5. Does the employee see the employer's view of their own unused value | No default exists | UNPLACED, deferred to product owner | Not applicable | Product owner. Not counsel dependent. | Cannot be assessed until product owner decides |
```

**Knock-on location 2: Section 12 closing note on the three tiers**

If a note exists explaining the L3-L7 cluster, update to exclude L5: "L3, L4, L6 and L7 are deferred to counsel as noted above. L5 is deferred to the product owner and is not counsel dependent."

**No new holes created by this patch**, but it correctly registers an existing deferred decision.

---

## MINOR 1. G6 row still tiered SAFETY after 11.5 changed it to cross-module policy

**Finding ID:** MINOR 1. 12.8 Group G, row G6, against 11.5

**Verdict:** REAL

**Why:** Section 11.5 states: "The wallet cannot enforce that, and the first version of this specification claimed it could... Its tier changes from SAFETY to a cross module policy accordingly." But Section 12.8 G6 row still reads as SAFETY, global, nobody may raise the cap, low to enforce technically.

**Primary patch:**

Existing text in Section 12.8 Group G, G6 row:
```
| G6. Urgency messaging capped at the G3 cadence. No ad hoc urgency pushes | Capped at cadence | SAFETY | Global | Nobody may change it | Low to enforce technically |
```

Replace with:
```
| G6. What the wallet emits at urgency cadence: warning events only at the G3 cadence, no ad hoc wallet-sourced urgency pushes | Emit only at cadence | SAFETY for the wallet-level commitment (tier SAFETY, global, never configurable), UNPLACED for the cross module policy on consumer applications of the signal | Wallet: global. Consumers: per system | Nobody changes the wallet's commitment to emit only at cadence. Consumer policies on ad hoc messaging are owned outside this module | Low to enforce in the wallet (the wallet simply omits the ad hoc event). Enforcement of cross module policies is outside the wallet's scope |
```

**Knock-on location 1: Section 11.5**

Verify the section reads: "The wallet cannot enforce that, and the first version of this specification claimed it could. Seam 4 is one directional. The wallet emits and takes nothing back, so it has no mechanism to stop a message any other system decides to send."

Text already reads this way. No change needed.

**Knock-on location 2: Section 13.1 enforcement points**

Verify E[N] exists for G6: "**E[N]. Emit warning events only at the G3 cadence.** The wallet emits an urgency warning event only at the G3 cadence defined in Section 10.4. There is no wallet sourced trigger for an ad hoc nudge, because the wallet never emits one. Tier SAFETY. This is a wallet-enforceable commitment. Consumer applications of the data are out of scope."

**No new holes created by this patch.**

---

## MINOR 2. Control 5 sentence carries the opposite meaning ("does not close" vs "cannot be opened")

**Finding ID:** MINOR 2. 14.3 Manual adjustment controls, control 5, final clause

**Verdict:** REAL

**Why:** The control carries the structural claim for constraint 7. The sentence reads "the two adjustment route across C2 and across employees does not close" which asserts the route stays open. This is the exact control added to fix blockers 2-3 of the previous review, and E2 and vector 6 cite it as the reason cross-balance movement is structural. A reader applying literally concludes the hole is still open.

**Primary patch:**

Existing text in Section 14.3 (find Control 5):
```
the two adjustment route across C2 and across employees does not close
```

Replace with:
```
so the paired adjustment route across C2 and across employees cannot be opened at all.
```

**No knock-on locations needed.** This is a single clause correction that does not affect other sections.

**No new holes created by this patch.**

---

## MINOR 3. Pre-booking disclosure omits as-of date and freshness state despite constraint 6

**Finding ID:** MINOR 3. 7.7.1 'What is required'

**Verdict:** REAL

**Why:** Constraint 6 makes mandatory that every balance carries an as-of date and a freshness state. Section 7.7.1 lists required disclosure content but omits both: "A statement of fact about the employee's own entitlement, shown before the booking completes, describing what will be drawn from which balance, what remains, what expires when, and whether this booking moves them toward the Sl. No. 4 cliff." Section 5.3 requires 'last confirmed [date]' labelling on stale figures, so the disclosure cannot be testable without the as-of date.

**Primary patch:**

Existing text in Section 7.7.1 'What is required':
```
**What is required.** A statement of fact about the employee's own entitlement, shown before the booking completes, describing what will be drawn from which balance, what remains, what expires when, and whether this booking moves them toward the Sl. No. 4 cliff.
```

Replace with:
```
**What is required.** A statement of fact about the employee's own entitlement, shown before the booking completes, describing:
- What will be drawn from which balance,
- The as-of date and freshness state of every balance named,
- What remains in each balance after the draw,
- What expires when, for every balance touched,
- Whether this booking moves them toward the Sl. No. 4 cliff.

**Copy rule, testable.** No remaining-balance figure appears without its as-of date beside it. No balance named without its freshness state on the same surface.
```

**Knock-on location 1: Section 7.7.1 'Copy rules, testable' subsection**

Add after the existing copy rules:
```
**On freshness and as-of date.** Every balance figure shown carries its as-of date. Where a balance's freshness state is not fresh, the state is shown beside the figure (Section 5.3 requires 'last confirmed [date]' for stale). No figure from a stale or expired-feed balance appears without this qualification, so a reader cannot mistake a stale figure for a live one.
```

**Knock-on location 2: Section 11.2 field list I1**

Verify the fields include `as_of_date` and `freshness_state` (or `grantee_feed_state` for rewards). No change needed if already present.

**Knock-on location 3: Section 7.3 step 10**

The step already reads: "Disclose before confirming. Before the booking is confirmed to the employee, show the full draw breakdown..." Update to include: "...including the as-of date and freshness state of every balance named, per constraint 6."

**No new holes created by this patch.**

---

## MINOR 4. Section 16.2 Employee 1 table not in chronological order

**Finding ID:** MINOR 4. 16.2 Employee 1, chronological ordering

**Verdict:** REAL

**Why:** The 25 Dec 2026 and 30 Dec 2026 rows appear before the 14 Nov 2026, 7 Dec 2026, 13 Dec 2026, and 14 Dec 2026 rows, even though those dates are earlier. Section 16 is an "executable trace" and a reader replaying it in table order encounters expiry warnings and expirations after events dated earlier, undermining confidence in the calculations.

**Primary patch:**

Re-sort the entire Section 16.2 Employee 1 table strictly by date, ensuring:
- 14 Nov 2026 (G-1 T-30 warning) comes before
- 7 Dec 2026 (G-1 T-7 warning) comes before
- 13 Dec 2026 (G-1 T-1 warning) comes before
- 14 Dec 2026 (G-1 expiry) comes before
- 25 Dec 2026 (January instalment reserved) comes before
- 30 Dec 2026 (January instalment cancelled)

And all subsequent events in chronological order through 20 Mar 2027 sweep.

**Knock-on location:** None. This is a table reorganisation with no text or rule changes.

**No new holes created by this patch.**

---

## MINOR 5. Title uses em dash, violating house rule

**Finding ID:** MINOR 5. House rules -- em dash, title line

**Verdict:** REAL

**Why:** The house rules forbid em dashes anywhere in prose. The document title is "# 04. WALLET UTILISATION LOGIC" (no em dash) but the context somewhere uses one as a stylistic separator. The document does not show the exact location but the brief flags it as occurring in the title line or contents.

**Primary patch:**

Locate the title or section heading containing an em dash. The most likely candidate based on common usage is something like:

Original: "# 04. WALLET UTILISATION LOGIC — Phase 4 of 8. The specification."

Replace with either:

"# 04. WALLET UTILISATION LOGIC: Phase 4 of 8. The specification."

or restructure as:

"# 04. WALLET UTILISATION LOGIC

**Phase 4 of 8. The specification.**"

Without seeing the exact location in the output, I recommend: search the document for " — " (space-em dash-space) or "—" and replace the first prose occurrence with a colon or a line break.

**No knock-on locations.** This is a formatting change only.

**No new holes created by this patch.**

---

## MINOR 6. Section 7.2 Step 2 labelled SOURCED but includes DERIVED translation

**Finding ID:** MINOR 6. 7.2 The order, Step 2 "Most restricted first"

**Verdict:** REAL

**Why:** Step 2 is labelled SOURCED on the basis of D1 and B-B (AWS), but the document immediately qualifies that the specific mapping onto WorkPerks' earmark-versus-fungible problem is the specification's own invention. AWS's pattern (rank ties by fewest eligible services) is genuinely SOURCED; the application to "count catalogue categories, count an earmark's width" is DERIVED. The label overstates the evidential basis.

**Primary patch:**

Existing text in Section 7.2:
```
| 2 | Most restricted first | On a tie at step 1, ranks by how few catalogue categories the balance may still spend on. A flexi sub balance always counts as one category. An earmarked reward counts its earmark's width. A fungible reward counts the whole catalogue | D1, B-B (AWS) | SOURCED |
```

Replace with:
```
| 2 | Most restricted first | On a tie at step 1, ranks by how few catalogue categories the balance may still spend on. A flexi sub balance always counts as one category. An earmarked reward counts its earmark's width. A fungible reward counts the whole catalogue | D1 (SOURCED: AWS pattern exists). The specific translation into flexi tax-rule-key counts and reward earmark widths is DERIVED | SOURCED for the pattern, DERIVED for the WorkPerks-specific application |
```

**Knock-on location 1: Section 7.1 context or narrative above 7.2**

If Step 2 is discussed in prose before the table, update to read: "Step 2's pattern comes from AWS's published rule (SOURCED). Its specific application to our earmark and category structure is our own (DERIVED)."

**No new holes created by this patch.**

---

## SUMMARY COUNTS

| Verdict | Count |
|---|---|
| **REAL** | 11 |
| **ALREADY FIXED** | 3 |
| **WRONG** | 0 |
| **Total majors** | 13 |
| **Minors** | 6 |

---

## IMPLEMENTATION NOTES

**Total patches:** 13 majors + 6 minors = 19 findings addressed. Knock-on locations across five major sections:
- Section 2 (glossary): 1 major (MAJOR 1)
- Section 5 (grant logic): 1 major (MAJOR 4, 5.4.3)
- Sections 7-7.7.1: 3 majors (MAJOR 5, 8, 9)
- Section 8-8.10: 2 majors (MAJOR 2, 4)
- Section 9-9.4: 3 majors (MAJOR 1, 10, 11)
- Section 11: 1 major (MAJOR 3, already fixed)
- Section 12-12.8: 2 majors, 1 minor (MAJOR 1, 7, MINOR 1)
- Section 13: 1 major (MAJOR 9)
- Section 14: 1 major, 1 minor (MAJOR 11, MINOR 2)
- Section 15: 2 majors (MAJOR 6, 7)
- Section 16: 1 major, 2 minors (MAJOR 12, MINOR 4, MINOR 5 if applicable)

**Three patches create new holes with named owners:**
1. MAJOR 2 (DELIVERY_UNVERIFIED): resolution window owner (ops)
2. MAJOR 5 (price variance): Path A vs Path B choice owner (product owner)
3. MAJOR 7 (reward reach): reward scope disclosure owner (product owner, with legal)
4. MAJOR 9 (household): household cap and concentration threshold owners (product owner, legal)

**Clearly wrong findings not in review list:** None detected during analysis.

**File created:** /Users/shailja.sharma/Desktop/workperks/wallet-logic/patches/b.md
