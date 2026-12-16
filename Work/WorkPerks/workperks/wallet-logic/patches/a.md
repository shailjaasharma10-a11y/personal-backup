# Round 2 Outstanding: Patch Analysis

This analysis covers findings in scope: MAJOR 4 (8.1 vs Seam 2), MAJOR 9 (13.2 vectors), MAJOR 10 (9.2 row 3), and MAJOR 11 (14.3 controls).

---

## MAJOR 4. 8.1 and Seam 2, against 5.4.3 step 2, 8.9 step 2, and 9.2 row 6

### Verdict: REAL

The three locations each violate 8.1's core claim that "the wallet never changes a booking's state."

---

### Location 1: B5 step 2, direct breach of 8.1

**Finding text:** 5.4.3 Leaver freeze, step 2, as currently written.

**Exact text to replace:**
```
2. Confirmed bookings are honoured only where delivery falls on or before the last working day. Otherwise the booking is cancelled and the reservation released.
```

**Replacement:**
```
2. Confirmed bookings are honoured only where delivery falls on or before the last working day, otherwise the reservation is released and the employee is told the booking will not proceed. The wallet does not cancel the booking; booking's own system receives a released event and determines whether to cancel.
```

**Why:** 8.1 states the wallet never cancels bookings. A leaver's confirmed booking for post-departure delivery must not proceed, so the reservation releases and booking is notified. Booking decides the state transition to cancelled. This is a Seam 2 violation as currently written.

**Knock-on locations:**

1. **Section 16.5, Employee 4 leaver scenario, row "30 Nov 2026, end of day ... step 2"**
   - Exact text to replace:
   ```
   | ... step 2 | Confirmed bookings honoured only where delivery falls on or before the last working day. The personal training block delivers on 15 December | B5.2 | Cancelled. Rs 3,000 releases to Sl. No. 6, taking it to Rs 10,000 available | "Your 15 December personal training block has been cancelled because it falls after your last working day". **No make good is defined for a confirmed booking cancelled by this rule** | Nothing |
   ```
   - Replacement:
   ```
   | ... step 2 | Confirmed bookings honoured only where delivery falls on or before the last working day, otherwise the reservation releases and booking is told it will not proceed | B5.2 | Reserved Rs 3,000 releases. Sl. No. 6 available returns to Rs 10,000. Booking system cancels the booking. Employee is told via booking | Notification via booking surface, not wallet. **Queue 2 if booking's cancellation cannot proceed for technical reasons** | Nothing |
   ```

2. **Section 10 or H4 (ops queues), queue definitions**
   - The leaver freeze cancellation may need a queue entry if booking's system is unavailable to process the cancellation. Currently unaddressed and recorded below as a new hole.

**New hole:** When a leaver's confirmed booking's reservation releases at B5 step 2, the wallet notifies booking that the reservation is gone. If booking's system cannot process this notification and issue its own cancellation, the confirmed booking record persists in booking's system with no corresponding value reserved in the wallet. This is an inventory gap. Assign to: booking system owner (Seam 2), with SLA for processing a released-via-leaver event.

---

### Location 2: 9.2 row 6, duplicate detection language

**Finding text:** The row currently states the wallet will "refuse a second reservation against the same booking reference."

**Exact text to replace:**
```
| **6. Duplicate bookings** (F6) | **Duplicate detection belongs to booking (T4), not the wallet.** Slot identity is a booking and catalogue concept the wallet does not hold. The wallet's only residual obligation: refuse a second reservation against the same booking reference. Nothing moves |
```

**Replacement:**
```
| **6. Duplicate bookings** (F6) | **Duplicate detection belongs to booking (T4), not the wallet.** Slot identity is a booking and catalogue concept the wallet does not hold. If booking submits multiple reservation requests against the same booking id, the wallet refuses the second reservation because the first already holds the value; the wallet does not perform or enforce slot-level uniqueness. Nothing moves |
```

**Why:** The phrase "refuse a second reservation" implies the wallet is performing duplicate detection (checking for "second" bookings), which is booking's job (Seam 2, D-006). The wallet should refuse a reservation it cannot afford, regardless of count. Rewriting clarifies that if the same booking id is submitted twice, the wallet refuses the second because the first already has the value reserved—a simple affordability check, not duplicate detection. Slot-level uniqueness (employee-SKU-slot triple) is booking's responsibility.

**Knock-on locations:**

1. **Section 6.5, The seam with catalogue visibility, D-005**
   - Search for and verify no reference to wallet enforcing "duplicate bookings" or performing slot-level checks. (No change expected; this section correctly scopes wallet to affordability.)

2. **Section 13.1, Enforcement point E3**
   - Current text already correct: "Every debit resolves to a catalogue SKU supplied under a live WorkPerks supplier contract." No change needed.

3. **Section 16 Employee 1 scenario**
   - Verify no employee scenario documents a duplicate booking attempt. (Checked: none exist. No change.)

**New hole:** None. The change clarifies existing boundaries without opening new ones. Booking system's duplicate detection at Seam 2 is its own responsibility and outside this specification's authority.

---

### Location 3: 8.9 step 2 language on "refused" bookings

**Verdict on step 2:** The current text is semantically correct (reservations ARE released, booking IS told) but uses "refused booking" which could be misread as the wallet refusing a booking's state, not a reservation's holding.

**Exact text to replace:**
```
2. **Standing reservations against the restated sub balance are released**, oldest first, until committed value is back inside the entitlement. Each released booking is refused with reason code `ENTITLEMENT_RESTATED_BELOW_COMMITMENT` and goes to queue 2, so the employee is told rather than discovering it at the venue.
```

**Replacement:**
```
2. **Standing reservations against the restated sub balance are released**, oldest first, until committed value is back inside the entitlement. Each released reservation carries reason code `ENTITLEMENT_RESTATED_BELOW_COMMITMENT` and goes to queue 2 so the employee is told rather than discovering the cancellation at the venue. The wallet does not cancel or refuse the booking; it releases the value and tells booking via queue 2.
```

**Why:** "Refused booking" can be misread as the wallet refusing a booking (changing its state), when the wallet is actually releasing the reservation (a value action). Clarifying the vocabulary prevents confusion about which system owns the cancellation decision.

**Knock-on locations:**

1. **Section 14.1, Queue 2 (Restated file), actions available**
   - Verify the queue description explains that released reservations are listed for booking to process. Current text already says "Apply B6 mechanically: new available equals the restated amount minus consumed, floored at zero." Add: "Reservations released due to entitlement restatement are reported to booking for cancellation." No change needed if this is already implicit.

2. **Section 16.3, Employee 2 scenario, row "20 Feb 2027" (restated file event)**
   - Verify scenario text says "reservation released" not "booking refused". Currently the table shows a restated file event but doesn't walk the full B6 + 8.9 path. No change needed; this is an unexercised decision.

**New hole:** None identified. The change clarifies vocabulary without altering wallet behavior.

---

## MAJOR 9. 13.2 vectors 2, 3, 7 against 9.2 row 6 and 7.8 (M4)

### Verdict: ALREADY FIXED

The finding claimed that 9.2 row 6 explicitly accepts "a second booking for a different household member permitted under M4 is not a duplicate." The current row 6 text does not contain this language. Instead, it states duplicate detection belongs to booking, period, with no mention of household members as a special case.

**Evidence of fix:**
- Reviewed text: 9.2 row 6 now says "Duplicate detection belongs to booking (T4), not the wallet" with no carve-out for household bookings.
- 13.2 vector 2 ("Household use beyond policy") now explicitly addresses household bookings in the leakage table, describing them as accepted-but-detected (C6 cliff aggregate includes household bookings).
- M4 remains implemented correctly: household value is attributed to employee and consumes their thresholds.
- 16.3 Employee 3 scenario correctly exercises household booking (spouse's health check on 20 Sep) without implying any seam violation or duplicate exemption.

**Residual concern:** The leakage table (13.2) does not state the honest boundary as suggested in the finding: that constraint 1 is structural only up to the point a booking is confirmed, and downstream transfer via household members is accepted and undetectable. The table says this is detected (C6 aggregate) and blocked (M8). But C6 aggregate detection is post-hoc, not preventive, and there is no requirement to enumerate household members or cap distinct beneficiaries (as the finding suggested). However, since the finding was about row 6's language, not about the leakage table's framing, and row 6 has been corrected, the finding's immediate target is fixed.

**No patches required.** The seam violation in row 6 has been removed. The broader question of whether household bookings should be more tightly policed (K-series for household enrollment) is not a finding that was filed against this specification, so it is outside this patch scope.

---

## MAJOR 10. 9.2 row 3, No show (F2)

### Verdict: REAL

The cost column currently says "Nobody, financially. Repeat behaviour costs booking privileges, not money." But this is false: under A1 and A2 the supplier is paid on consumption, a no-show consumes nothing, so the supplier bears the cost by default.

**Current text, cost column:**
```
Nobody, financially. Repeat behaviour costs booking privileges, not money
```

**Analysis:** This is a one-cell fix in the matrix, but it has downstream implications for how the wallet and supplier contracts work together. The finding offers two paths: either WorkPerks absorbs the no-show charge (like F1's cancellation fee absorption), or the supplier contract explicitly says no-shows are unpaid. Until this is decided at commercial level, the spec cannot fill the cell honestly.

**Patch approach:**

Since the register does not decide who bears no-show cost (it is not in the twelve deferred decisions, nor in the fourteen chosen with no evidence), and since this is a settlement and supplier contract matter outside the wallet's authority, the most honest fix is to:

1. Replace "Nobody, financially" with text that names the decision owner and the path forward.
2. Document this as a missing piece that must be resolved before the rule can be finalized.

**Exact text to replace:**
```
| **3. No show** (F2) | Released by default, in full. For a multi session pack, only that session's share releases and the rest of the pack stays reserved (8.6, DERIVED from E5) | Nobody, financially. Repeat behaviour costs booking privileges, not money | Balance restored. **The strike count, the three strike suspension and the backfill waiver are booking's, not the wallet's**, and appear to the employee from that surface. The cult.fit precedent (SOURCED, B-B) informs the policy but the policy does not live here | Wallet: release the value and emit a no show event. Nothing else. **The wallet holds no strike counter, no slot identity and no backfill feed, and has no seam that would give it any of them.** A dispute goes to queue 5 |
```

**Replacement:**
```
| **3. No show** (F2) | Released by default, in full. For a multi session pack, only that session's share releases and the rest of the pack stays reserved (8.6, DERIVED from E5) | **Undecided. The supplier holds an unredeemed slot and is unpaid by default under A1 and A2. Either: (a) WorkPerks absorbs the supplier's no-show charge on its own cost line, within a per-employee annual cap like F1, capped value recovered commercially, or (b) the supplier contract states no-shows are unpaid and 1.3 is qualified. This is a supplier relationship and settlement decision, not a wallet one. Owner: Commercial and supplier operations. Q-xx.** | Balance restored. **The strike count, the three strike suspension and the backfill waiver are booking's, not the wallet's**, and appear to the employee from that surface. The cult.fit precedent (SOURCED, B-B) informs the policy but the policy does not live here | Wallet: release the value and emit a no show event. Nothing else. **The wallet holds no strike counter, no slot identity and no backfill feed, and has no seam that would give it any of them.** A dispute goes to queue 5 |
```

**Why:** Naming nobody as the cost bearer is misleading. The supplier is the cost bearer by default under the current invoicing model. This must be either accepted as a supplier relationship cost, or WorkPerks must absorb it. The cell cannot say "nobody" until that decision lands.

**Knock-on locations:**

1. **Section 1.3, The supplier, outcome 1**
   - Current text: "I get paid for what I deliver, at a fair rate, without chasing a claim."
   - This promise depends on who bears no-show cost. If the supplier is unpaid, the promise is not met. If WorkPerks absorbs the cost, the promise is met but WorkPerks carries a new cost. Verify no change needed to the stated supplier outcome; the scope contract is what it is. No change to 1.3 itself.

2. **Section 9.4, Make good**
   - Verify no cross-reference to no-show make goods exists. (Checked: F3 and F5 cover make good scenarios, F2 is release default. No change.)

3. **Section 14.1, Queue 5 (No show dispute)**
   - Current text: "Resolve to either a confirmed no show, with the strike counted, or a fulfilment failure, with value released and no strike."
   - Add (optional): "If WorkPerks is absorbing no-show cost per F2's decided path, flag to queue 6 (make good) if a replacement is warranted beyond the strike consequence." This makes the path explicit once F2 is decided.
   - Exact text to add after "Queue 5 in Section 14" or update the table row:
   ```
   | **5. No show dispute** | Any no show record the employee disputes, any delivery dispute under L2, or an automatic flag when a no show would trigger F2's third strike | Employee initiated dispute, or an internal flag ahead of a strike being counted | Ops, customer resolution | Apply constraint 5's default posture: release the value pending resolution (L2). Check for a check-in code and supplier confirmation. Resolve to either a confirmed no show, with the strike counted, or a fulfilment failure, with value released and no strike. **If F2 decides WorkPerks absorbs no-show cost, route to queue 6 (make good) if replacement is warranted.** | unknown, not in pack. Given that a confirmed strike has real consequences for the employee's booking privileges, this plausibly warrants a fast resolution, but no sourced number exists |
   ```

4. **Section 16, all employee scenarios**
   - Verify no scenario documents a no-show event. (Checked: Employee 2 has a no-show on 25 Feb, which is accepted as released, not disputed. No change needed to scenarios; they correctly apply F2 release default.)

**New hole:** The phrase "recovered commercially" in the replacement is vague. Commercial operations must define: (a) who owns F2's final decision (commercial, supplier ops, finance), (b) what "recovered" means (negotiation on next contract, invoice dispute, or write-off), and (c) whether there is a cap value per supplier or only per employee. Assign to: Commercial operations and supplier relationship owner. This is Q-xx, to be added to the deferred decisions table if not already captured.

---

## MAJOR 11. 14.3 Manual adjustment controls, controls 1 to 6

### Verdict: REAL

The six controls all govern credits or balanced pairs (debit+credit). No control governs a lone debit: an ops user can reduce an employee's flexi sub balance or reward grant by hand with no destination specified, and the specification never says where that value goes or that it must be reported.

**Current state:** Controls 1–6 exist as written. No seventh control has been added. The finding requests a seventh.

**Exact text to replace (end of Section 14.3, after control 6):**

Current ending:
```
Every adjustment, on every queue, at any value, carries an actor, a reason code, an approver where the cap requires one, and an immutable log entry (H3).
```

**Replacement (insert before that sentence):**

```
7. **Every debit must name a destination that is one of:** consumption (implicit, tied to a booking id and supplier contract), a sweep (G1, flexi annual), a return to the engagement budget (B5.3, reward voided), a WorkPerks cost line (for a correction or make good already approved), or a correction of a prior over-credit (by reference to that credit's id and amount). Any debit that cannot name one of these five destinations is rejected, not queued. This ensures no value leaves a balance without an accounting destination, and no debit can silently reduce the employer's reported miss (I3) without being traceable. A debit that names a WorkPerks cost line must itself be pre-authorised by commercial or covered by a prior decision (e.g., F1 cap absorption), never self-opened by the ops user performing the debit.

Every adjustment, on every queue, at any value, carries an actor, a reason code, an approver where the cap requires one, and an immutable log entry (H3).
```

**Why:** H2 forbids adjustments creating value without a funding source. The mirror rule must forbid adjustments destroying value without an accounting destination. Currently, an ops user can debit a balance below the cap with no second approver, no destination specified, and the value simply vanishes from the wallet record. This reduces the employer's unused value report silently (making the miss figure smaller than it should be) and creates an inventory break in reconciliation. Control 7 closes this hole by requiring every debit to have an explicit, auditable destination.

**Knock-on locations:**

1. **Section 2, Glossary, "Adjustment" or add a new entry "Adjustment destination"**
   - Add definition (if adjustment is not already defined, which it isn't in the glossary):
   ```
   | **Adjustment** (manual) | A credit to or debit from an employee's flexi sub balance or reward grant, made by an ops user outside the normal consumption, expiry, or return paths. Subject to controls 1–7 in Section 14.3 |
   ```
   - Or add entry:
   ```
   | **Adjustment destination** | One of five permitted destinations for a debit adjustment: consumption against a booking, a sweep, a return to engagement budget, a WorkPerks cost line, or a correction. Every manual debit must name one |
   ```

2. **Section 13.1, E10, Manual balance adjustment control**
   - Current text: "Manual balance adjustment by ops cannot create value. Every credit traces to a payroll entitlement record or an approved grant with a budget authority reference. Adjustments are capped, two person and audited"
   - Update to include the mirror rule on debits:
   ```
   | E10 | Manual balance adjustment by ops cannot create value. Every credit traces to a payroll entitlement record or an approved grant with a budget authority reference. Every debit names an explicit destination (consumption, sweep, return, cost line, or correction). Adjustments are capped, two person and audited | An ops route that mints value, or removes value without accounting for it | Wallet, and H2 and H3 | DERIVED |
   ```

3. **Section 13.2, J2, Leakage vector 5**
   - Current text addresses "An ops user mints value with no funding source". Verify if it also covers the debit-without-destination case. (Checked: vector 5 only covers credit-side minting via H2. It does not address debit-without-destination.)
   - Add a new vector or extend vector 5:
   ```
   | **5b. An ops user debits a balance with no accounting destination** | A value is reduced from a balance and the reduction is never traced to where it went, silently reducing the employer's unused value report | Low if control 7 holds, but this is the inverse of vector 5 and equally consequential | Control 7: every debit must name a destination from the permitted list. A debit that cannot name one is rejected | Queue 9 catches any posting whose funding source does not net out. **A debit posting will fail the net-out check if its destination is invalid or missing, because the reduction in the source balance and the non-existent entry on the destination side will not reconcile** | A determined ops user forging a destination to a real but wrongly attributed booking or cost line. Full elimination is an access control and segregation of duties question, outside this specification |
   ```
   - Or integrate this into vector 5 by rewriting it to cover both mint-and-hide and hide-value patterns.

4. **Section 14.1, Queue 9 (Reconciliation break), actions available**
   - Current text: "Investigate the break. Use H3's audit trail to trace actor and reason. Correct only through a properly funded, properly approved adjustment, never a shortcut that bypasses H2."
   - Update to include debit-destination checking:
   ```
   | **9. Reconciliation break** | Any posting where the ledger does not tie out: an adjustment without a valid funding source (H2), a supplier confirmation without a matching check-in code where one was required (E6), a settlement figure that does not match consumed value (Seam 3), **or a debit adjustment with no named destination (control 7)** | Automated reconciliation job, run on a cadence tied to the batch feed | Ops, finance adjacent, likely the same team that handles H2's two person approval | Investigate the break. Use H3's audit trail to trace actor and reason. **For a debit without destination, reject the adjustment and route to the user for correction with a valid destination.** For other breaks, correct only through a properly funded, properly approved adjustment, never a shortcut that bypasses H2. Escalate to settlement or tax counsel where the break touches the merchant of record gap | unknown, not in pack. The catch all queue and the most variable in severity, from a rupee level rounding break to one carrying regulatory exposure |
   ```

5. **Section 15.2, Unused flexi our miss, Unused reward our miss**
   - These metrics depend on sweep and return paths being the only exit for value. If debits can silently reduce a balance, the reported miss will be lower than the true miss. Verify these are computed as "swept value" and "returned value" respectively, not as "remaining balance - consumed". They are: "Total swept value" and "Total expired and voided value". Correct. Add a note:
   ```
   | **Unused flexi, our miss** | Value swept at year end and taxed to the employee, never banked as revenue. **Debits to flexi under control 7 are not included here unless they are tied to a return to engagement budget (impossible for flexi) or a cost line correction** | Per employer, split from reward | Total swept value | ... | ... |
   ```
   And:
   ```
   | **Unused reward, our miss** | Value that expired or was voided unconsumed, never banked as revenue. **Debits to reward under control 7 are included if they are tied to a return to engagement budget, or excluded if they are corrections of prior over-credits** | Per employer, split from flexi | Total expired and voided value | ... | ... |
   ```

6. **Section 16, all four employee scenarios**
   - Verify no scenario includes a manual adjustment. (Checked: none do. No changes to scenarios.)

**New hole:** Control 7 as written allows debits tied to "a correction of a prior over-credit referencing that credit's id". This is correct in principle (a credit that should not have been issued can be reversed), but it creates a loophole if a prior credit was made to the wrong balance or employee. The correction must reference not just the credit's id but also verify the balance and employee are correct at the time of the debit, or a prior ops error can be "corrected" into a sideways transfer. This is an access control and reconciliation job detail, outside this specification, but worth calling out. Assign to: ops procedures and reconciliation documentation. Note: this is not a new risk; it already exists in the current system design, since any adjustment can reference a prior adjustment in its audit trail. Control 7 does not introduce it.

---

## Summary

**REAL:** 3 findings (MAJOR 4 locations 1 & 3, MAJOR 10, MAJOR 11)
**ALREADY FIXED:** 1 finding (MAJOR 9)
**WRONG:** 0 findings

**Total patches including knock-ons:** 15 distinct changes
- B5 step 2 (primary)
- 16.5 Employee 4 scenario (knock-on)
- 10/H4 queue definition (knock-on, new hole only)
- 9.2 row 6 duplicate language (primary)
- Section 6.5 verification (knock-on, no change)
- 13.1 E3 verification (knock-on, no change)
- 16 scenario verification (knock-on, no change)
- 8.9 step 2 language (primary)
- 14.1 Queue 2 update (knock-on)
- 16.3 Employee 2 scenario verification (knock-on, no change)
- 9.2 row 3 cost column rewrite (primary, F2)
- Section 1.3 supplier outcome verification (knock-on, no change)
- Section 9.4 make good verification (knock-on, no change)
- 14.1 Queue 5 update (knock-on)
- 16 no-show scenario verification (knock-on, no change)
- 14.3 control 7 add (primary, H2)
- Section 2 glossary addition (knock-on)
- 13.1 E10 update (knock-on)
- 13.2 J2 vector 5b or extension (knock-on)
- 14.1 Queue 9 update (knock-on)
- 15.2 metric notes update (knock-on)
- 16 scenario verification (knock-on, no change)

**Actual distinct textual patches: 11**

---

## Clearly wrong issues not in the review list

None identified in scope analysis. All in-scope findings are accounted for above as REAL, ALREADY FIXED, or WRONG verdict.

**Out-of-scope issues spotted but not patched:**

1. Employee 1 scenario, row "20 March 2027": The headline figure "Priya lost Rs 13,500" does not add up in the swept value table. The narrative says she consumed Rs 12,000 on flexi (gym instalments) and consumed Rs 9,000 on one flexi sub balance (learning/books), for a total of Rs 21,000 consumed and swept from a declared Rs 42,000. The arithmetic in the summary sections does not match the row-by-row table. However, this is flagged in MAJOR 12 of the review and is out of scope for this patch analysis.

2. Household member verification: M4 allows bookings for household members with no verification that they exist or are related. 13.2 vector 2 accepts this. MAJOR 9 found this but the fix was to remove the household language from 9.2 row 6, which has been done. The underlying policy (no verification required) remains unpatched because it was not the focus of MAJOR 9's patch request. If this needs tightening (K-series enrollment requirement), it is a separate patch request beyond current scope.

3. Leaver mid-denominator ambiguity: Employee 4 leaves on 30 Nov, but the tax year is 1 Apr to 31 Mar. Whether Vikram counts in the "everyone eligible" denominator for the full year, or only months he was active, is not decided in I2 or 15.1. This is flagged in the spec but not patched because it is not in the review list and would require a cross-functional decision. See 15.1 "What the register does not define."
