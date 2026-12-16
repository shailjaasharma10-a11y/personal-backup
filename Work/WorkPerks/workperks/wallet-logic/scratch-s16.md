# 16. WORKED SCENARIOS

Four employees of one pilot employer, followed across the tax year 1 April 2026 to 31 March 2027, from first entitlement to the year end sweep.

This section is not illustration. It is a test. Running the rules in Sections 3 to 15 against four fact patterns is the fastest way to find where they contradict each other, and it found nineteen places. Each one is marked in the timeline where it fires, gathered at 16.7, and carried forward into "What this specification does not decide" or into "Challenges to the register" rather than being smoothed over here.

**Every rupee figure, date, name and day count in this section is illustrative and labelled ASSUMPTION.** None is a product default. The rules being exercised are real. The numbers pushed through them are invented for the purpose.

## 16.1 The employer configuration these scenarios run on

| Setting | Value | Decision | Label |
|---|---|---|---|
| Tax year | 1 Apr 2026 to 31 Mar 2027 | Statutory | SOURCED, R-B |
| Sweep date, the employer's final payroll run | 20 March 2027 | G1. That the date is per employer is SOURCED, D-011 | The date itself is ASSUMPTION |
| Flexi freeze on new reservations | 6 March 2027, fourteen days before the sweep | G1 | ASSUMPTION |
| Flexi warnings | 19 Jan 2027 (T-60), 18 Feb 2027 (T-30), 13 Mar 2027 (T-7) | G3 | ASSUMPTION |
| Payroll batch | Monthly, expected on the 5th | B1 | ASSUMPTION |
| Freshness thresholds | Fresh inside one cycle, stale past one, expired feed past two | B2 | ASSUMPTION |
| Reward clock | 90 days from clock start | G2 build placeholder, explicitly not a decision | ASSUMPTION |
| Reward warnings | T-30, T-7, T-1 | G3 | SOURCED, B-A (Empuls) |
| Reservation TTL | API 24h, portal 48h, WhatsApp or email 72h | E2 | ASSUMPTION |
| Reward approval threshold | Rs 7,500 | K2 | ASSUMPTION |
| Sl. No. 4 band | Ends at Rs 14,999. Crossing taxes the whole aggregate, not the excess | C6 | SOURCED, R-B |

**One modelling assumption these scenarios had to make, because the register does not supply it.** C6 says to track the Sl. No. 4 aggregate per employee per tax year including household bookings. It never says which bookings enter that aggregate. These scenarios treat every reward funded booking as inside the aggregate and every flexi funded booking as outside it, on the reasoning that Sl. No. 4 is a gift and voucher entry and a flexi head is valued under its own Table IV entry. That reasoning is mine, labelled ASSUMPTION, and it is finding 5 at 16.7. If counsel answers Q-22 differently, every cliff figure in this section moves.

## 16.2 Employee 1. Meera Iyer, the straightforward case

Joins in April, declares flexi, receives one reward mid year, books and consumes normally, and ends the year with unused value that sweeps. This is the happy path.

The happy path ends with Meera taxed on Rs 18,000 of her own CTC allowance that she was never able to spend, Rs 10,000 of which she could not have spent anywhere because nothing in that category was bookable in her city all year, and with Rs 1,500 of her employer's money returned as our miss.

**Her declared flexi, read from the 5 April batch (all ASSUMPTION):**

| Sub balance | Employer's head name | Declared |
|---|---|---|
| Table IV Sl. No. 6 | Gym and health club | Rs 24,000 |
| Table IV Sl. No. 9, residuary | Learning and books, one balance under two head names (C1) | Rs 15,000 |
| Table IV Sl. No. 7 | Gadgets, laptop, computer, tablet | Rs 10,000 |

| Date | Event | Rule fired | Balance effect | What Meera saw | What ops did |
|---|---|---|---|---|---|
| 1 Apr 2026 | Joins. HRMS carries her as active. No payroll record yet | B8, HRMS wins cohort, payroll wins entitlement | None. No flexi entitlement exists yet | "We are waiting for your first payroll file" | Nothing |
| 5 Apr 2026 | First payroll batch carries her declaration | B1 sole source, C1 tax rule keying, B3 no proration, B2 fresh | Three sub balances created as above. Freshness fresh, as at 5 Apr 2026 | "A right to book against your declared allowance, as at 5 April 2026" (A4), shown under her employer's own head names over the tax rule keys (3.2) | Nothing |
| 5 Apr 2026 | Her Sl. No. 7 gadget balance has no bookable supply in her city. It stays that way all year | M3, show and explain, never hide value the employee holds. A supply gap signal is emitted to the catalogue | None. Rs 10,000 remains available and unspendable | "Rs 10,000 available. Nothing in this category is bookable near you right now" | Nothing in the wallet. The supply gap signal is the catalogue's to act on |
| 20 Apr 2026 | Takes a gym membership at Rs 2,000 a month. Portal channel. Each instalment reserves on the 25th of the preceding month and delivers on the 1st | E4 month by month, never the full term. E1 value unavailable at reservation. M2 converted to rupees at reservation | May instalment reserved from Sl. No. 6. Available Rs 22,000, reserved Rs 2,000 | "Rs 2,000 from your Gym balance. Available Rs 22,000. This balance closes on 20 March 2027" | Nothing |
| 20 Apr 2026 | She taps the booking button twice | F6, detect and block on employee, SKU and slot | Nothing. The second attempt is refused before any reservation is placed | "You already have a booking for this" | Nothing |
| 21 Apr 2026 | Studio confirms in the portal, inside the 48 hour TTL | E2 | No further effect. The TTL stops applying | Confirmation | Nothing |
| 1 May 2026 | Membership month activates. Portal marks it delivered | E6, supplier confirmation suffices on the portal channel | Rs 2,000 converts from reserved to consumed | History entry, reason code `CONSUMED` (L1) | Nothing |
| 1 May 2026 | The studio's invoice comes in at Rs 2,100 against the Rs 2,000 she reserved at | M1, the reserved price is honoured. Variance inside the tolerance is absorbed by WorkPerks | None. Her balance moves by Rs 2,000, not Rs 2,100 | Nothing. She is never shown a price she did not agree to | Nothing, but **the tolerance has no value anywhere in the register, so nobody can say whether Rs 100 is inside it. Unknown, not in pack.** Finding 22 |
| 25 May 2026 to 25 Feb 2027 | Ten further instalments on the same path, June to March | E4, E6 | Sl. No. 6 consumed Rs 22,000 in total by 1 Mar 2027 | Ten history entries | Nothing |
| 12 Aug 2026 | Books a certification, Rs 9,000, tagged Sl. No. 9 | Section 7. Only flexi is eligible and one sub balance covers it | Sl. No. 9 available Rs 6,000, reserved Rs 9,000 | Disclosure of the draw, the new available amount and the closing date (D6) | Nothing |
| 20 Aug 2026 | Delivered | E6 | Rs 9,000 consumed. Sl. No. 9 available Rs 6,000 | History entry | Nothing |
| 10 Sep 2026 | Her employer runs a festival bulk grant of 4,000 rows. Twelve rows fail because the employee id does not resolve against the current feed | K8 partial success with a per row report, never all or nothing. K10 reject and queue for the twelve | 3,988 grants created. The twelve create nothing | Nothing. She is not one of the twelve | Queue 8, grant to unknown employee. Ops notifies each named grantor to correct and resubmit |
| 10 Sep 2026 | Her row succeeds. Grant R-1, Rs 4,000, fungible, from her line manager, below the Rs 7,500 approval threshold, all eleven mandatory fields present including a budget authority reference | K1 grantor type, K2 no approval below threshold, K3 and D-004 the budget check happens in the engagement budget module, K4 complete record, C3 one balance per grant, C4 fungible by default, K7 notified at grant, D-013 grant event timestamped | Reward balance R-1 created, Rs 4,000, clock start 10 Sep 2026, expiry 9 Dec 2026 | "A right to book, granted by [manager], expiring 9 December 2026" (A4) | Nothing |
| 11 Sep 2026 | The grantor realises the amount should have been Rs 4,000 and not the Rs 40,000 he first typed into a row he had already submitted and Meera had already seen | K6, never reduce a grant the employee has already seen | The Rs 40,000 grant is cancelled in full. A new Rs 4,000 grant is issued in its place, with a new grant id and a new clock start | Two notifications, one for the cancellation and one for the new grant, each saying which is which | Nothing automatic. **The register does not say what the employee is owed when a grant they saw is cancelled and reissued smaller.** Both events are in her history, and that is all K6 gives her |
| 18 Sep 2026 | Books an annual preventive health check, Rs 2,500. No flexi sub balance she holds is tagged for it, so R-1 is the only eligible balance. WhatsApp channel, TTL 72 hours | Section 7 steps 2 to 5. C7 eligibility checked at booking. C6 aggregate updated | R-1 available Rs 1,500, reserved Rs 2,500 | Disclosure, including "your gift and voucher total for the tax year is now Rs 2,500 of the Rs 14,999 band" (C6, I1) | Nothing |
| 19 Sep 2026 | Lab confirms on WhatsApp, inside the 72 hour TTL | E2 | No further effect | Confirmation | Nothing |
| 26 Sep 2026 | Lab delivers. She reads her check-in code back at the desk | E6, a manual channel requires an employee check-in code in addition to supplier confirmation | Rs 2,500 consumed. R-1 available Rs 1,500 | History entry | Nothing |
| 9 Nov, 2 Dec, 8 Dec 2026 | R-1 expiry warnings at T-30, T-7 and T-1 | G3 reward cadence, SOURCED, Empuls. G6 caps messaging at exactly this cadence and permits no ad hoc push | None | Three notifications, and no fourth | Nothing |
| 9 Dec 2026 | R-1 expires with Rs 1,500 unused | G2 clock, constraint 2, I3 | R-1 closes. Rs 1,500 returns to the employer's engagement budget across Seam 5 | "Your reward has expired. Rs 1,500 has gone back to your employer" | The Rs 1,500 appears in the employer's unused reward, our miss report, split from flexi. It is never WorkPerks revenue |
| 19 Jan 2027 | Flexi T-60 warning | G3 | None | "Rs 20,000 unused across three balances. 60 days until your employer's final payroll run" | Nothing |
| 15 Feb 2027 | She cancels the March gym instalment, two days after the studio's free cancel window closed, then changes her mind and rebooks it the same day | F1, cancel outside the supplier's window, inside the per employee annual absorption cap | Rs 2,000 releases in full. WorkPerks absorbs the studio's fee. The rebooking reserves Rs 2,000 again | "Cancelled, no charge. This used part of your annual protection allowance" | Tracks her running cap usage. **The cap has no rupee value anywhere in the register, so she cannot be told how much protection is left. Unknown, not in pack.** Finding 21 |
| 18 Feb 2027 | Flexi T-30 warning | G3 | None | Same message, updated | Nothing |
| 1 Mar 2027 | March instalment delivered | E4, E6 | Sl. No. 6 consumed Rs 22,000 in total. Available Rs 2,000 | History entry | Nothing |
| 3 Mar 2027 | Tries to book a two day residential course delivering on 25 March, five days after the sweep | G5, a reservation crossing an expiry boundary is honoured only where delivery falls inside a grace window | Nothing. The reservation is blocked at the point of booking | A refusal explaining that delivery falls after her allowance closes | Nothing. **The grace window has no length anywhere in the register, so this rule cannot actually be run as written. Unknown, not in pack.** Finding 14 |
| 6 Mar 2027 | Flexi freeze | G1, freeze fourteen days before the sweep | Balances unchanged. All new flexi reservations refused | "Your employer's payroll year closes on 20 March. New bookings against your allowance are now closed" | Nothing |
| 13 Mar 2027 | Flexi T-7 warning fires, seven days inside the freeze | **G3 and G1 collide.** Both stand as decided | None | The only honest message is that the value can no longer be booked against and will be swept. Telling her to use it would be false | Nothing. Finding 1 |
| 20 Mar 2027 | Sweep, at the employer's final payroll run | G1, G4 flexi limb no rollover, constraint 2, I3 | Sl. No. 6 Rs 2,000, Sl. No. 9 Rs 6,000 and Sl. No. 7 Rs 10,000, **Rs 18,000 in total**, swept | "Rs 18,000 of your declared allowance was not used. It has gone back to payroll and will be taxed as salary" | Rs 18,000 in the employer's unused flexi, our miss report, split from reward |
| 25 Mar 2027 | The studio issues a Rs 2,000 credit for a February instalment it never actually delivered. It lands five days after the sweep | **F4, DEFERRED to tax counsel, Q-04.** Interim rule D-026 | The Rs 2,000 goes to a clearing balance. It does not go to Meera, which constraint 1 forbids as a cash route. It does not silently go to the employer either | Nothing. From her side the booking closed in February | Queue 7, refund after boundary. The value sits in the clearing balance, visible and reported, until counsel answers. **This queue has no resolution path and structurally cannot have one yet.** Finding 23 |

**What this scenario shows.** The ledger ties out and every rule ran. It also shows that the happy path is not a good outcome for the employee. Rs 10,000 of the Rs 18,000 she lost was in a category with no bookable supply near her, which M3 made her look at all year and then swept. Her final warning arrived seven days after the freeze that made it unactionable. And a genuine Rs 2,000 refund of her own money is sitting in a clearing balance with no owner and no date.

## 16.3 Employee 2. Rehan Qureshi, the messy case

Joins mid year, takes a grade change in his sixth month, hits a restated payroll file that lowers a sub balance below what he has already consumed, has a supplier confirm after the reservation timed out, and records one no show that he disputes.

Exercises B3, B4, B6, E3 and F2, and finds seven places where the rules do not agree with each other.

**His declared flexi, read from the 5 July batch (all ASSUMPTION):** Sl. No. 6, gym and health club, Rs 18,000. Sl. No. 9, residuary, Rs 12,000. Both are full year figures declared against nine months of service.

| Date | Event | Rule fired | Balance effect | What Rehan saw | What ops did |
|---|---|---|---|---|---|
| 1 Jul 2026 | Joins, three months into the employer's tax year | B8 | None yet | "We are waiting for your first payroll file" | Nothing |
| 5 Jul 2026 | First payroll batch. Payroll declares full year figures against nine months of service | **B3, the wallet does not prorate.** It takes whatever payroll declares, whenever payroll declares it | Sl. No. 6 Rs 18,000, Sl. No. 9 Rs 12,000. Fresh, as at 5 Jul | Two balances, both closing 20 March 2027 | Nothing. **The wallet can tell on day one that a full year figure against nine months will very probably end in a large sweep, and no rule anywhere gives it permission to say so.** Finding 6 |
| 15 Jul 2026, 10:00 | Reserves a six session studio pack, Rs 4,000 for six sessions, tagged Sl. No. 6. WhatsApp channel, TTL 72 hours | E5 pack reserved in full and consumed per session. M2 the pack is converted to rupees at reservation and the wallet holds rupees, never session units. E2 TTL by channel | Sl. No. 6 available Rs 14,000, reserved Rs 4,000. Per session share Rs 667, Rs 667, Rs 667, Rs 667, Rs 667, Rs 665, the residual carried on the last session and never rounded away (D5) | Disclosure of the draw and the closing date | Nothing |
| 18 Jul 2026, 10:00 | The 72 hour TTL expires with no confirmation. Auto release | E2, and D-006, the wallet releases the value and tells booking, it never cancels the booking itself | Reserved returns to available. Sl. No. 6 available Rs 18,000 | "The studio has not confirmed. Your Rs 4,000 is back in your Gym balance", reason code `RELEASED_TTL_EXPIRED` | Queue 4 opened, late supplier confirmation |
| 18 Jul 2026, 19:00 | The studio confirms on WhatsApp, nine hours after the release | E3, reserve again if the value is available. It is | Sl. No. 6 available Rs 14,000, reserved Rs 4,000 | A second message saying the studio confirmed late and the booking is back on. **The register's own phrasing, that the employee is not told anything went wrong, cannot hold once the release message has already been sent, and L1 requires both events in his history.** Finding 11 | Closes queue 4 |
| 25 Jul, 8 Aug, 22 Aug, 5 Sep 2026 | Sessions 1 to 4 delivered. Check-in code read back each time | E5 consume per session, E6 manual channel | Rs 667 consumed per session. After session 4: consumed Rs 2,668, reserved Rs 1,332, available Rs 14,000 | Four history entries | Nothing |
| 20 Aug 2026 | Books a certification course, Rs 10,000, tagged Sl. No. 9 | Section 7 | Sl. No. 9 available Rs 2,000, reserved Rs 10,000 | Disclosure | Nothing |
| 30 Aug 2026 | Course delivered | E6 | Rs 10,000 consumed. Sl. No. 9 available Rs 2,000 | History entry | Nothing |
| 5 Dec 2026 | Payroll batch carries a grade change effective 1 December, his sixth month. Sl. No. 6 is declared at Rs 26,000 instead of Rs 18,000 | **B4, follow payroll, prospectively only, never retroactively** | Sl. No. 6: declared Rs 26,000, consumed Rs 2,668, reserved Rs 1,332, available Rs 22,000 | "Your Gym allowance is now Rs 26,000, effective 1 December" | Nothing. **B4 says prospective only, but the wallet holds one annual figure per sub balance and no time slicing. Raising the annual figure enlarges the whole year's envelope retroactively, and the wallet has no way to hold Rs 18,000 for July to November and Rs 26,000 from December.** Finding 7 |
| 6 Feb 2027 | The 5 February payroll batch never arrived | B1, hold last known good, marked stale, for two expected cycles. B2 stale state | No change to any amount. Both sub balances move to stale | Every screen showing a balance now carries "last confirmed 5 January 2027". He can still book | Queue 1 is not opened. Feed silence alone is not a mismatch. Ops watches for the next cycle |
| 15 Feb 2027 | Books a book bundle, Rs 2,000, tagged Sl. No. 9. Email channel, TTL 72 hours | Section 7 against a stale balance, which B2 permits | Sl. No. 9 available Rs 0, reserved Rs 2,000 | Disclosure, carrying the stale label | Nothing |
| 17 Feb 2027 | A restated payroll file arrives. Payroll restates Sl. No. 9 from Rs 12,000 down to Rs 7,000, **which is below the Rs 10,000 he has already consumed** | **B6.** New available equals the greater of zero and the restated amount minus consumed. max(0, 7,000 minus 10,000) equals Rs 0. Nothing consumed is clawed back. B2 returns both balances to fresh | Sl. No. 9 available stays Rs 0. The Rs 2,000 reservation is left standing, **which the register does not address either way** | "Payroll has restated your Learning allowance. It is now Rs 0 available", in plain words with the date (L1) | Queue 2, restated file. Every restated file queues even where the arithmetic resolves cleanly. **Nobody has decided who owns the Rs 3,000 he consumed above the restated declaration, or whether he is told.** Findings 8 and 9 |
| 18 Feb 2027, 10:00 | The 72 hour TTL on the book bundle expires. Auto release | E2, then B6's recomputation | The Rs 2,000 releases, but available recomputes to max(0, 7,000 minus 10,000) equals Rs 0. There is nowhere for the released value to land. Available stays Rs 0. M8 forbids going negative | "The bookseller has not confirmed. Your Learning balance is Rs 0" | Nothing yet. **A release into a restated sub balance evaporates. He loses the booking and gets nothing back, and no rule in this specification describes that outcome.** Finding 9 |
| 18 Feb 2027, 15:00 | The bookseller confirms, five hours after the release | **E3 hard limb.** Reserve again if available. It is not | Nothing moves. M8 holds | The booking cannot be reinstated | Queue 4, with a make good. **E3 and H2 meet head on here. E3 says arrange a make good, H2 says no adjustment may create value without referencing a funding source, and his Sl. No. 9 entitlement no longer exists.** Resolved editorially at 9.4: the make good is a re-issued booking carried on WorkPerks' own cost line, never a credit into his wallet. **The register does not say this.** Finding 10 |
| 20 Feb 2027 | Session 5 of the studio pack. He does not attend | **F2**, release by default. Ambiguity releases, it never consumes (constraint 5) | **Only that session's Rs 667 releases.** Session 6's Rs 665 stays reserved. The Section 8 event table says a no show releases the reservation in full, which for a six session pack would end the pack. **E5's per session rule wins.** Finding 12 | "Marked as not attended. Rs 667 is back in your Gym balance. This is 1 of 3 in a rolling month" | Strike counter incremented to 1 |
| 21 Feb 2027 | He disputes it. He says the coach cancelled and nobody told him | **L2, release pending resolution.** The default on ambiguity is release, and a dispute is ambiguity | Nothing further. The value was already released | "We are looking into it. Your Rs 667 is already back" | Queue 5, no show dispute. Ops checks for a check-in code and a supplier confirmation, finds neither, resolves it as a fulfilment failure rather than a no show. **The strike is withdrawn** |
| 6 Mar 2027 | Flexi freeze | G1 | New flexi reservations refused | Freeze notice | Nothing |
| 13 Mar 2027 | Flexi T-7 warning, inside the freeze | G3 and G1 collide, as with Employee 1 | None | The same honest and useless message | Nothing. Finding 1 |
| 20 Mar 2027 | Sweep. Session 6 of the pack was never delivered and was never scheduled to a date | 9.2 row 7a, the undelivered portion releases to available and then follows ordinary expiry. Then G1 | Session 6's Rs 665 releases and is swept in the same movement. Sl. No. 6 swept Rs 23,332. Sl. No. 9 swept Rs 0 | "Rs 23,332 of your declared allowance was not used" | Rs 23,332 in the employer's unused flexi report. **G5 is supposed to stop a reservation crossing an expiry boundary, but G5 tests a delivery date and an unscheduled session in a pack has none, so G5 cannot fire and the session is simply lost.** Finding 13 |

**What this scenario shows.** Seven things, and none of them is a rounding detail.

1. **B3's refusal to prorate produces a foreseeable, silent loss.** Rehan joined with nine months left, payroll declared full year figures, and Rs 23,332 was swept and taxed to him. B3 is right that the wallet must not become a second entitlement calculator. It is also true that the wallet knew on 5 July what would happen on 20 March and had no rule permitting it to say so.
2. **B4's "prospective only" cannot be implemented against a single annual figure.** The wallet has no time sliced entitlement, so a mid year increase is applied to the whole year whether that is intended or not.
3. **B6 protects the balance and leaves a tax exposure unspoken.** He consumed Rs 10,000 against a declaration payroll later restated to Rs 7,000. Nothing is clawed back, correctly. Nobody has decided what happens to the Rs 3,000 difference or who tells him.
4. **A release into a restated sub balance evaporates.** The Rs 2,000 had nowhere to go.
5. **E3's make good has no funding source once the entitlement is gone**, and H2 forbids inventing one.
6. **F2 and E5 disagree** about what a no show releases inside a multi session pack.
7. **G5 cannot protect a pack session with no scheduled date.**

## 16.4 Employee 3. Sneha Kulkarni, the priority case

Holds two flexi sub balances and two reward grants on different clocks, and makes bookings that force the priority algorithm to choose. One booking shows a reward correctly paying before flexi because it expires sooner. Another walks her to the Sl. No. 4 cliff and then over it.

Exercises D1, D2, C5, C6 and D6, and produces the sharpest challenge to the register in this document.

**Her declared flexi, read from the 5 April batch (all ASSUMPTION):** Sl. No. 9, residuary, Rs 20,000. Sl. No. 7, gadgets, Rs 20,000. Both close at the 20 March 2027 sweep.

**Her grants (all ASSUMPTION):**

| Grant | Date | Amount | Scope | Clock start | Expiry |
|---|---|---|---|---|---|
| R-A | 12 May 2026 | Rs 9,000 | Earmarked to the Wellness category (C4) | 12 May 2026 | 10 Aug 2026 |
| R-B | 1 Jul 2026 | Rs 10,000 | Fungible across the catalogue, the default (C4, D-002) | 1 Jul 2026 | 29 Sep 2026 |

| Date | Event | Rule fired | Balance effect | What Sneha saw | What ops did |
|---|---|---|---|---|---|
| 5 Apr 2026 | Payroll batch | B1, C1, B2 fresh | Sl. No. 9 Rs 20,000, Sl. No. 7 Rs 20,000 | Two balances, both closing 20 March 2027 | Nothing |
| 12 May 2026 | Grant R-A, Rs 9,000, earmarked Wellness, above the Rs 7,500 threshold so a single named approver signed it | K1, K2 approval above threshold, K4, C3 one balance per grant, **C4 earmark**, **C7 the earmark is recorded at issuance and checked at booking, never at consumption** | R-A created, Rs 9,000, expiring 10 Aug 2026 | "A right to book, granted by [name], expiring 10 August 2026. Usable on Wellness" | Nothing |
| 1 Jul 2026 | Grant R-B, Rs 10,000, fungible | K1, K2, K4, C3, C4 default | R-B created, Rs 10,000, expiring 29 Sep 2026 | The same wording, usable across the catalogue | Nothing |
| 18 Jul 2026 | Books a wellness retreat, Rs 6,000, Wellness category. Eligible against R-A (Rs 9,000, 23 days left) and R-B (Rs 10,000, 73 days left). No flexi sub balance she holds is tagged for it | **D1 step 1**, soonest expiry first, ranks R-A ahead of R-B. Step 2 would also pick R-A as the more restricted. Coverage test at 7.3 step 5: the reward class covers Rs 6,000 | Rs 6,000 from R-A. R-A Rs 3,000, R-B Rs 10,000 | **D6 disclosure**: which balance paid, its new amount, its expiry, and "your gift and voucher total for the tax year is now Rs 6,000 of the Rs 14,999 band" (C6) | Nothing |
| 2 Aug 2026 | Books a therapy block, Rs 5,000, Wellness category. Eligible against R-A (Rs 3,000, 8 days) and R-B (Rs 10,000, 58 days) | **D2, a split inside one class is allowed**, here across two reward grants. D1 orders them | Rs 3,000 from R-A, then Rs 2,000 from R-B. R-A Rs 0, R-B Rs 8,000 | Disclosure of both draws, both expiry dates, and the aggregate now at Rs 11,000 | Nothing |
| 10 Aug 2026 | R-A's clock ends at Rs 0 | G2 clock | R-A closes, fully consumed | History entry | Nothing. There is nothing to report as a miss, which is the outcome D1 exists to produce |
| 25 Aug 2026 | Books an online certification, Rs 3,500, Learning category. Eligible against her Sl. No. 9 flexi sub balance (Rs 20,000, 207 days to the sweep) and R-B (Rs 8,000, 35 days) | **D1 step 1 sends this to the reward.** A reward pays before flexi because it expires sooner, which is exactly what D-021 supersedes "flexi first" to achieve. **C5 and D2**: the reward class is fixed for the whole booking and the flexi sub balance is dropped | Rs 3,500 from R-B. R-B Rs 4,500. Sl. No. 9 untouched at Rs 20,000 | Disclosure, and the aggregate now at Rs 14,500. **`sl_no_4_cliff_risk_flag` turns true** (I1) | Nothing. Had flexi paid, R-B's Rs 8,000 would have carried a live risk of expiring unused on 29 September. **D1 is doing its job here and this is the case that justifies it** |
| 8 Sep 2026 | Books a short professional course, Rs 1,000, Learning category. Eligible against R-B (Rs 4,500, 21 days) and Sl. No. 9 (Rs 20,000, 193 days). Both classes cover the price | **D1 step 1 sends it to the reward again** | Rs 1,000 from R-B. R-B Rs 3,500. Sl. No. 9 still Rs 20,000 | **D6 disclosure with the cliff warning**: "this booking takes your gift and voucher total from Rs 14,500 to Rs 15,500, which is above the Rs 14,999 band. Crossing the band taxes the whole aggregate, not the excess." **D6 offers no control. Her only two options are to confirm or to abandon the booking. She confirms** | Nothing. **Had the flexi sub balance paid the Rs 1,000, the aggregate would not have moved at all. The algorithm, running exactly as the register specifies, chose the option that crossed the cliff, and D6 removed the only control that could have avoided it.** Finding 3 |
| 20 Sep 2026 | Her spouse books a health check, Rs 1,200, on R-B | **M4**, household value is always attributed to the employee and consumes her own thresholds (SOURCED, Rule 15(1) and 15(8)(f)) | Rs 1,200 from R-B. R-B Rs 2,300 | Her aggregate moves to Rs 16,700, from a booking she did not make and could not have blocked | Nothing. **She has no control over a number that governs her own tax position.** Finding 4 |
| 30 Aug, 22 Sep, 28 Sep 2026 | R-B expiry warnings at T-30, T-7 and T-1 | G3, G6 cap | None | Three notifications, and no fourth | Nothing |
| 29 Sep 2026 | R-B expires with Rs 2,300 unused | G2 clock, constraint 2, I3 | Rs 2,300 returns to the employer's engagement budget | History entry | Rs 2,300 in the employer's unused reward, our miss report |
| 12 Oct 2026 | Tries to book a laptop, Rs 30,000, tagged Sl. No. 7, which holds Rs 20,000. No reward remains | **7.3 step 8**, the paying class cannot cover the price. **D4**, block the booking for wallet value. No partial draw and no top up leg inside the wallet flow | Nothing. No reservation is placed and no balance is touched | Refusal, reason code `INSUFFICIENT_WALLET_VALUE`, with an explanation | Nothing. **D3**: she may buy it through the marketplace at full price with her own money, as a wholly separate transaction that never touches the wallet ledger (D-025) |
| 12 Oct 2026 | Books a tablet instead, Rs 12,000, tagged Sl. No. 7 | Section 7. One eligible class, one eligible sub balance | Sl. No. 7 available Rs 8,000, reserved Rs 12,000 | Disclosure | Nothing |
| 15 Oct 2026 | Delivered | E6 | Rs 12,000 consumed | History entry | Nothing |
| 20 Oct 2026 | The supplier recalls the tablet as a defective batch, five days after delivery and consumption | **F5, supplier fault is unconditional.** Full release plus make good. No window, no fee, at any stage (D-019) | Rs 12,000 releases in full to Sl. No. 7. Available back to Rs 20,000 | An unprompted notice, value restored, a replacement offered. She declines the replacement | Queue 6, make good, only to confirm the replacement offer. No employee action was required |
| 5 Nov 2026 | Books a bundled certification and reader, Rs 4,000, tagged eligible against **both** Sl. No. 9 and Sl. No. 7 | **D2, a split inside the flexi class.** D1 then has to order two flexi sub balances | Rs 4,000 drawn. Sl. No. 7 falls to Rs 16,000, Sl. No. 9 stays Rs 20,000 | Disclosure of the draw | Nothing. **D1 ties at all three steps here and cannot break it.** Both sub balances share the 20 March sweep date, so step 1 ties. Each flexi sub balance counts as one category, so step 2 ties. Step 3 is flexi before reward, which cannot separate two flexi balances. The outcome is decided by the deterministic balance id tiebreak at 7.3 step 4, which is an implementation necessity and not a register decision. Finding 19 |
| 19 Jan, 18 Feb 2027 | Flexi warnings at T-60 and T-30 | G3 | None | "Rs 36,000 unused across two balances" | Nothing |
| 6 Mar 2027 | Freeze | G1 | New flexi reservations refused | Freeze notice | Nothing |
| 13 Mar 2027 | T-7 warning inside the freeze | G3 and G1 collide | None | The same honest and useless message | Nothing. Finding 1 |
| 20 Mar 2027 | Sweep | G1, G4 flexi limb, constraint 2, I3 | Sl. No. 9 Rs 20,000 and Sl. No. 7 Rs 16,000, **Rs 36,000 in total**, swept and taxed to her as salary | "Rs 36,000 of your declared allowance was not used" | Rs 36,000 in the employer's unused flexi report |

**What this scenario shows, and it is not comfortable.**

Every booking Sneha made all year was eligible against a reward that expired sooner than her flexi. D1's first step therefore sent every rupee it could to the reward class, and her own money was touched only when no reward was left. At the end of the year she lost Rs 36,000 of her own CTC allowance to a sweep and was taxed on it, while Rs 2,300 of her employer's money returned to her employer at no cost to her at all.

**The two losses are not equal and D1 treats them as if they were.** Losing a rupee of flexi costs the employee the benefit **and** a tax charge on that rupee, because the sweep returns it to payroll as salary. Losing a rupee of reward costs the employee the benefit only, and the register's own answer to that loss is to report it to the employer as our miss. D1 ranks purely by date and is blind to that asymmetry. In any year with regular grants, the balance that gets starved is always the employee's own money.

And on 8 September the rules did something worse than starve it. Given a choice between a reward that sat inside the Sl. No. 4 aggregate and a flexi sub balance that did not, D1 chose the reward, pushed her over the cliff, and D6 gave her a warning with no control attached to it. Both decisions are implemented exactly as the register resolved them. Together they cost her the nil valuation on the whole Rs 16,700, not on the Rs 1,501 of excess, if counsel answers Q-22 the way C6 anticipates.

## 16.5 Employee 4. Farhan Shaikh, the leaver

Leaves in month eight of the tax year with an active reservation, a confirmed future booking falling after his last working day, and an unspent reward grant.

Shows B5, and the difference between what happens to flexi and what happens to a reward at the same moment.

**His declared flexi, read from the 5 April batch (all ASSUMPTION):** Sl. No. 6, gym and health club, Rs 24,000. Sl. No. 9, residuary, Rs 10,000.

| Date | Event | Rule fired | Balance effect | What Farhan saw | What ops did |
|---|---|---|---|---|---|
| 5 Apr 2026 | Payroll batch | B1, C1, B2 fresh | Sl. No. 6 Rs 24,000, Sl. No. 9 Rs 10,000 | Two balances, both closing 20 March 2027 | Nothing |
| 25 Apr 2026 to 25 Oct 2026 | Gym membership at Rs 2,000 a month, reserved on the 25th of the preceding month, delivered on the 1st. May to November, seven instalments | E4 month by month, E1, E6 | Sl. No. 6 consumed Rs 14,000 by 1 Nov. Available Rs 10,000 | Seven history entries | Nothing |
| 15 Oct 2026 | Grant R-C, Rs 6,000, fungible, from HR, above the threshold and approved | K1, K2, K3, K4, C3, C4, K7 | R-C created, Rs 6,000, clock start 15 Oct 2026, expiry 13 Jan 2027 | "A right to book, granted by [name], expiring 13 January 2027" | Nothing. **Nothing at grant tells him that leaving would void it.** K7 governs notification at grant and says nothing about it. Finding 16 |
| 20 Nov 2026 | He resigns. Last working day set at 30 November 2026 | Out of wallet scope. The HRMS carries the event | None yet | Nothing from the wallet | Nothing |
| 21 Nov 2026 | The HRMS delta reaches the wallet | B8, HRMS wins cohort. Constraint 6, the wallet learns from a feed and the feed has a lag | Leaver event recorded with a last working day of 30 Nov 2026. **Nothing freezes yet.** B5 freezes at the last working day, not at the event | "Your allowance closes on 30 November" | Nothing. **The gap between the event happening and the feed reporting it is leakage vector 1 in Section 13, and it is a freshness limitation rather than a design failure** |
| 24 Nov 2026 | His grantor attempts to revoke R-C, on the grounds that he is leaving | **K5**, revocation is blocked once any part of the grant has been redeemed. Nothing has been consumed yet, so on the face of it the revocation is permitted, with named grounds, a single named authority and dual notification | Nothing yet, pending 28 November below | Nothing while it is open | The revocation is held and queued. **K5's word "redeemed" is undefined against this specification's own split between a reservation and a consumption.** Finding 18 |
| 25 Nov 2026 | The December gym instalment reserves | E4 | Sl. No. 6 available Rs 8,000, reserved Rs 2,000. Delivery scheduled 1 Dec 2026, **after his last working day** | Disclosure | Nothing |
| 26 Nov 2026 | The studio confirms it in the portal. This is now a **confirmed future booking** | E2, E6 | No further effect | Confirmation | Nothing |
| 28 Nov 2026 | He reserves a diagnostics package, Rs 2,500, on R-C. WhatsApp channel, TTL 72 hours. This is now an **active, unconfirmed reservation** | Section 7, C7, E1, E2 | R-C available Rs 3,500, reserved Rs 2,500. His Sl. No. 4 aggregate moves to Rs 2,500 | Disclosure | The pending revocation from 24 November is refused. **Resolved editorially: a reservation blocks revocation of the reserved portion, because releasing a promised booking in order to revoke it is the trust event K5 exists to prevent. The unreserved Rs 3,500 could still have been revoked. The register says none of this** |
| 30 Nov 2026, close of business | **Last working day. B5 fires** | **B5, freeze at the last working day** | Three separate effects, below | Three separate messages | See below |
| 30 Nov 2026 | Limb 1. The active diagnostics reservation | B5, active reservations are released | Rs 2,500 releases from reserved back to R-C available. R-C available Rs 6,000 | "Your diagnostics booking has been cancelled" | Nothing |
| 30 Nov 2026 | Limb 2. The confirmed December gym instalment, delivering 1 December | B5, a confirmed booking is honoured only where delivery falls on or before the last working day. 1 December does not | The booking is cancelled. Rs 2,000 releases to Sl. No. 6. Available Rs 10,000. **B5 admits no grace window, so G5's grace window does not apply to a leaver** | "Your December gym month has been cancelled" | Nothing |
| 30 Nov 2026 | Limb 3. The unspent reward | **B5, unspent rewards void** | R-C's full Rs 6,000, including the Rs 2,500 released moments earlier, is voided. The grant closes with 44 days still on its 90 day clock | "Your reward has been closed because you are leaving" | **B5 says "void". I3 and constraint 2 say unused reward value returns to the employer and is reported as our miss. Void and return are not the same word and the register never reconciles them.** Resolved editorially at 10.3: voided reward value returns across Seam 5 and is reported in the unused reward, our miss figure, because constraint 2 admits no third destination and it is never WorkPerks revenue. Finding 15 |
| 30 Nov 2026 | Limb 4. The flexi balances | B5 freeze. R-D found unclaimed flexi value is processed as taxable in the leaver's final payroll rather than deferred to the year end sweep | Sl. No. 6 Rs 10,000 and Sl. No. 9 Rs 10,000, **Rs 20,000 in total**, frozen and reported to payroll for his final run | "Rs 20,000 of your declared allowance was not used. It goes back to payroll and will be taxed as salary in your final payslip" | Rs 20,000 in the employer's unused flexi report |
| 2 Dec 2026 | The diagnostics supplier confirms on WhatsApp, two days after the release and after B5 voided the grant | **E3**, reserve again if available. The grant is void and the employee has left | Nothing moves. M8 holds | Nothing. He no longer has an account with a live balance | Queue 4. **E3 says arrange a make good. There is no longer anybody to make good to.** Resolved editorially: the booking is cancelled, the supplier is settled under the supplier contract at Seam 3, and no make good is issued to a former employee. **The register does not contemplate this.** Finding 17 |
| 5 Dec 2026 | He is absent from the December payroll batch | B7 would freeze and hold for two cycles, but B5 has already frozen him | No further effect | Nothing | Queue 3 is not opened. A confirmed leaver is not a missing employee, and ops closes the reconciliation against the B5 event |

**The difference between flexi and reward at exit, stated plainly.**

| | Flexi | Reward |
|---|---|---|
| What it was | His own CTC allowance | His employer's money, granted to him |
| What happened at the last working day | Frozen. Unused value reported to payroll | Voided. Unused value returns to the engagement budget |
| Who bears the loss | Farhan. He is taxed on Rs 20,000 he could not spend | The employer, and it is reported to them as our miss |
| Is there a grace window | No. B5 admits none, and G5's grace window does not reach a leaver | No |
| Does the clock matter | No. The sweep date is irrelevant once B5 fires | No. 44 days of R-C's clock were still unused |

**What this scenario shows.** B5 runs cleanly and produces one bad outcome and one unanswered question. The bad outcome is Rs 20,000 of Farhan's own money taxed to him at exit, four months before the sweep date the wallet had been showing him all year. The unanswered question is what "void" means for reporting, which the register never says, and which decides whether the employer ever learns that Rs 6,000 of their own engagement budget failed to reach an employee they chose to reward six weeks earlier.

## 16.6 Decision coverage

### 16.6.1 Decisions these four scenarios exercise

| Decision | Where it fired |
|---|---|
| A1 | Every consumption. No employer cash moves before delivery, in all four scenarios |
| A4 | Balance wording at first entitlement and at every grant, all four |
| B1 | First batch, all four. Feed silence, Employee 2, 6 Feb |
| B2 | Fresh at 16.2, 16.4, 16.5. Stale and back to fresh, Employee 2 |
| B3 | Employee 2, 5 Jul |
| B4 | Employee 2, 5 Dec |
| B5 | Employee 4, 30 Nov, all four limbs |
| B6 | Employee 2, 17 Feb |
| B8 | Employee 1, 1 Apr. Employee 4, 21 Nov |
| C1 | Sub balance creation, all four. Learning and books sharing Sl. No. 9, Employee 1 |
| C3 | Employee 3, two grants on two clocks |
| C4 | Employee 3, R-A earmarked and R-B fungible |
| C5 | Employee 3, 25 Aug and 8 Sep, the flexi sub balance dropped once the class is fixed |
| C6 | Employee 1 and Employee 3, running aggregate on every reward funded booking |
| C7 | Employee 3, earmark recorded at issuance and checked at booking |
| D1 | Employee 3 throughout. All three steps, and the tie they cannot break on 5 Nov |
| D2 | Employee 3, 2 Aug across grants and 5 Nov across flexi sub balances |
| D3 | Employee 3, 12 Oct |
| D4 | Employee 3, 12 Oct |
| D5 | Employee 2, the Rs 665 residual on session six |
| D6 | Employee 3, 18 Jul, 25 Aug and 8 Sep. Every booking in every scenario carries the disclosure |
| E1 | Every reservation |
| E2 | Employee 2, TTL expiry and late confirmation. Employee 4, 28 Nov |
| E3 | Employee 2, twice, one success and one failure. Employee 4, 2 Dec |
| E4 | Employee 1 and Employee 4, monthly gym instalments |
| E5 | Employee 2, six session pack consumed per session |
| E6 | Portal confirmation at 16.2, check in code on manual channels at 16.2 and 16.3 |
| F1 | Employee 1, 15 Feb |
| F2 | Employee 2, 20 Feb |
| F3 | Employee 2, 18 Feb, the make good beyond the automatic path |
| F4 | Employee 1, 25 Mar |
| F5 | Employee 3, 20 Oct |
| F6 | Employee 1, 20 Apr |
| G1 | Freeze and sweep, Employees 1, 2 and 3 |
| G2 | Every grant clock, all four |
| G3 | Reward warnings at 16.2 and 16.4. Flexi warnings at 16.2, 16.3 and 16.4 |
| G4 | The sweep, flexi limb. No rollover in any scenario |
| G5 | Employee 1, 3 Mar. Employee 2, 20 Mar, where it fails to fire |
| G6 | Three reward notifications and no fourth, 16.2 and 16.4 |
| G7 | Inherited from D1. Employee 3, 25 Aug is the same situation one step removed |
| H2 | Employee 2, 18 Feb, against E3 |
| H3 | Every ops action in every scenario carries actor, reason code and a log entry |
| H4 | Queues 2, 3, 4, 5, 6, 7 and 8 all opened across the four |
| I1 | The cliff risk flag turning true, Employee 3, 25 Aug |
| I3 | Every sweep and every reward return |
| J2 | Vector 1, the leaver gap, Employee 4, 21 Nov |
| K1 | Manager grant at 16.2, HR grant at 16.5, approved grants at 16.4 |
| K2 | Below threshold at 16.2, above threshold at 16.4 and 16.5 |
| K3 | Budget authority reference present on every grant |
| K4 | Eleven mandatory fields on every grant. Twelve rejected rows at 16.2 |
| K5 | Employee 4, 24 Nov |
| K6 | Employee 1, 11 Sep |
| K7 | Notification at every grant |
| K8 | Employee 1, 10 Sep, the bulk festival grant |
| K9 | Grant event and consumption event both timestamped, every grant. Timing still deferred |
| K10 | Employee 1, 10 Sep, the twelve unresolved rows |
| L1 | Every history entry in every scenario |
| L2 | Employee 2, 21 Feb |
| M1 | Employee 1, 1 May |
| M2 | Employee 2, the six session pack converted to rupees at reservation |
| M3 | Employee 1, the Sl. No. 7 balance with no bookable supply |
| M4 | Employee 3, 20 Sep, the spouse's booking |
| M8 | Employee 2, 18 Feb, twice |

### 16.6.2 Decisions no scenario exercises, and why

| Decision | Why not |
|---|---|
| A2 | Rewards in arrears is a settlement fact between WorkPerks and the employer. No employee facing event turns on it |
| A3 | The absence of an operation cannot be shown by running one |
| A5 | The engagement budget running out sits on the far side of Seam 5 and is DEFERRED |
| A6 | DEFERRED to finance. There is nothing to run |
| A7 | Moot while A2 holds. Only a prefunding decision makes it live |
| A8 | Principal or agent is a contract and invoice fact. No wallet event changes with the answer |
| B7 | A genuinely missing employee, as opposed to a confirmed leaver, is not in any of the four fact patterns. **This is a coverage gap and a fifth scenario should carry it** |
| C2 | Same as A3. There is no operation to invoke |
| H1 | The matrix is the whole of Section 12 rather than a rule that fires |
| I2 | The denominator is a reporting rule at employer grain. Four employees cannot exercise it |
| I4 | DEFERRED to counsel |
| J1 | No scenario attempts a cash out, a peer to peer transfer or an out of network debit, because none of those operations exists to attempt |
| J3 | Two bookings racing one sub balance is a concurrency case and needs a load test, not a timeline |
| L3, L4, L5, L6, L7 | All DEFERRED to counsel. Nothing to run |
| M5 | An intra group move is not in any of the four fact patterns. **Coverage gap** |
| M6 | A leaver returning is not in any of the four. **Coverage gap.** Employee 4 is the natural carrier for it |
| M7 | Sandbox tenancy is an environment question, not an employee timeline |

**Three coverage gaps worth closing before build: B7, M5 and M6.** All three are ordinary employer events, not exotic ones, and none of the four scenarios reaches them.

## 16.7 The nineteen findings these scenarios produced

Listed in the order they first fire. Each is either carried into "What this specification does not decide" as a named hole, or into "Challenges to the register" as a decision that produces a wrong outcome, or resolved editorially in the section named.

| # | Finding | First seen | Disposition |
|---|---|---|---|
| 1 | G1's freeze at T-14 and G3's flexi warning at T-7 collide. The final warning lands seven days inside the freeze and tells the employee to use value they can no longer book against | 16.2, 13 Mar | Challenge 1 |
| 2 | D1 ranks by date and is blind to the flexi and reward asymmetry. A lost flexi rupee costs the employee the benefit and a tax charge. A lost reward rupee costs the benefit only | 16.4, whole year | Challenge 2 |
| 3 | D1 and D6 together can force an employee across the Sl. No. 4 cliff, choosing the balance inside the aggregate over the one outside it, and then removing the only control that could avoid it | 16.4, 8 Sep | Challenge 3 |
| 4 | M4 lets a household member's booking push the employee over the cliff with no consent step, no cap and no notification to the household member | 16.4, 20 Sep | Challenge 4 |
| 5 | C6 never defines which bookings enter the Sl. No. 4 aggregate | 16.1 | Hole, tax counsel, Q-22 |
| 6 | B3's refusal to prorate produces a foreseeable loss the wallet can see on day one and has no rule permitting it to mention | 16.3, 5 Jul | Challenge 5 |
| 7 | B4's "prospective only" cannot be implemented against a single annual figure per sub balance | 16.3, 5 Dec | Challenge 6 |
| 8 | B6 says nothing about consumption that exceeds a restated declaration. Nobody owns the difference and nobody tells the employee | 16.3, 17 Feb | Hole, product owner with payroll |
| 9 | A release into a restated sub balance evaporates. The employee loses a booking and gets nothing back | 16.3, 18 Feb | Resolved at 5.5.4, flagged |
| 10 | E3's make good and H2's funding source requirement conflict when the funding entitlement no longer exists | 16.3, 18 Feb | Resolved at 9.4, flagged |
| 11 | E3's "the employee is not told anything went wrong" cannot hold once the release message has been sent, and L1 requires both events | 16.3, 18 Jul | Resolved at 8.4, flagged |
| 12 | The Section 8 event table's "a no show releases in full" contradicts E5's per session consumption inside a multi session pack | 16.3, 20 Feb | Resolved at 8.6 and 8.10, flagged |
| 13 | G5 tests a delivery date. An unscheduled session inside a pack has none, so G5 cannot protect it | 16.3, 20 Mar | Hole, product owner |
| 14 | G5's grace window has no length anywhere in the register or the research | 16.2, 3 Mar | Hole, product owner, same owner as G1's freeze window |
| 15 | B5 says unspent rewards are "void". I3 and constraint 2 say unused reward returns to the employer and is reported as our miss. The register never reconciles them | 16.5, 30 Nov | Resolved at 10.3, flagged |
| 16 | Nothing at grant tells an employee that leaving voids an unspent reward. K7 does not cover it | 16.5, 15 Oct | Challenge 7 |
| 17 | E3's make good has no recipient after a leaver freeze | 16.5, 2 Dec | Resolved at 9.4, flagged |
| 18 | K5's word "redeemed" is undefined against this specification's split between a reservation and a consumption | 16.5, 24 Nov | Hole, product owner |
| 19 | D1 ties at all three steps for any split across flexi sub balances, which is every flexi split, because they share one sweep date and each counts as one category | 16.4, 5 Nov | Challenge 8 |

Three further gaps came out of the coverage table rather than a timeline: B7, M5 and M6 are unexercised by any scenario and each is an ordinary employer event.
