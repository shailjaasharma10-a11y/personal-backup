# DECISIONS LOG — WALLET UTILISATION LOGIC

Running log. Every decision taken in this workflow, with its confidence label and who can overturn it.
Labels: SOURCED (with wp-id or citation), DERIVED, ASSUMPTION, PROPOSED.

---

## Phase 0

| ID | Decision | Label | Rationale | Who can overturn |
|---|---|---|---|---|
| D-000 | Retire the Pool 1 and Pool 2 language. Use flexi, reward and engagement budget | PROPOSED | The pool language implied two symmetric annual allocations in one wallet. They are no longer symmetric and they are not both in the wallet, so the old words now mislead | Product owner |
| D-001 | The employer engagement budget is out of scope for this workflow, with seam 5 defined | PROPOSED | Decided by product owner, 6 Aug 2026. Keeps the wallet spec honest about what a wallet is, and avoids mixing two different mechanics in one document | Product owner |
| D-002 | A reward is a single spendable balance across the catalogue by default, and the employer may earmark a grant to a category at the moment of granting. Both supported | PROPOSED | Decided by product owner, 6 Aug 2026. Fungible is the better reward, earmarking gives the employer control. Note that R-B or R-A may force one of them | Product owner, or Phase 1 evidence |
| D-003 | Records wp-030, wp-111 and wp-023 are superseded in whole or in part. wp-031 is weakened | PROPOSED | Follows from the model change. All carry confidence `proposed` in the pack, so overriding is permitted. The pack itself now needs updating | Product owner |
| D-004 | The engagement budget module owns the budget check at grant time. The wallet refuses any grant without a valid budget authority reference, and never checks a budget itself | PROPOSED | The wallet must not be the system of record for a budget it cannot see. Two systems believing they own the same money is the worse failure | Product owner |
| D-005 | The catalogue owns visibility, the wallet owns affordability. A SKU may be visible and unaffordable, never affordable and invisible | PROPOSED | Affordable but invisible means the employee holds money they cannot reach, which is the failure this product exists to fix | Product owner |
| D-006 | The wallet never changes a booking's state. On reservation timeout it releases value and notifies booking, it does not cancel the booking | PROPOSED | Keeps the T4 seam one directional on state. Two owners of a state machine produces races | Product owner, engineering |
| D-007 | Tax treatment is carried as metadata on a consumption record, never as logic inside the posting or priority rules | PROPOSED | Merchant of record is an open gap (wp-115, wp-140). The rules must work under either answer | Tax counsel |
| D-008 | Workflow artifacts live in `wallet-logic/` to avoid colliding with the engineering design workflow, which uses the same file numbering | PROPOSED | Housekeeping | Product owner |

## Phase 1

| ID | Decision | Label | Rationale | Who can overturn |
|---|---|---|---|---|
| D-009 | Five decisions added to the inventory: A7 (365 day deposit ageing), A8 (principal or agent), C6 (Sl. No. 4 cliff tracking), L6 (fiduciary or processor), L7 (erasure versus immutable log). Inventory 78 to 83 | PROPOSED | All five surfaced in Phase 1 research and all five block the Phase 4 spec. None existed in Phase 0 | Product owner |
| D-010 | Flexi rollover cannot preserve a tax position. G4 resolves for flexi, and the reason is structural, not discretionary | SOURCED (Income-tax Act 2025 s.15; Income-tax Rules 2026 Table IV nil bands reset per tax year) | The salary was charged when it fell due. Rollover cannot undo that. Whether an employer carries a commercial balance forward, having already taxed it, is their question not ours | Tax counsel, on the framing |
| D-011 | The year end sweep date is a per employer configuration input, not a constant | SOURCED (no statutory sweep exists; s.392(5) permits adjustment within the tax year) plus DERIVED from payroll practice | There is no statutory sweep. It is the employer's final payroll run. R-D corroborates a January or February proof cutoff and a March payroll close | Product owner |
| D-012 | D-002 (fungible reward default, optional earmark) survives Phase 1, with earmarking now understood to carry a tax cost | PROPOSED | R-A found earmarking regulatorily neutral. R-B found it tax worse: a fungible grant may reach the Sl. No. 4 nil band, every plausible earmark points somewhere with none. Earmarking is a feature with a price, not a free option | Tax counsel, on Q-01 and counsel question 14 |
| D-013 | D-007 (tax treatment as metadata, never as logic) is confirmed and gains a concrete requirement: the wallet timestamps **both** the grant event and the consumption event | SOURCED (R-B, two open characterisation questions) | One of the two will turn out to be the taxable moment and we do not yet know which. A wallet that records only one cannot be corrected later | Tax counsel |
| D-014 | The evidence leans toward flexi as an entitlement rather than prefunded money, and toward WorkPerks contracting as principal. **Not a decision, a steer.** A1, A2 and A8 remain open with finance | PROPOSED, explicitly provisional | Two independent regulatory arguments now point the same way: "money is loaded" is the constitutive element of a PPI, and s.17(1)(f) penalises employee contracted supply. One option carries two arguments, the other carries none. Working capital is still unaddressed | Finance |
| D-015 | Phase 2 benchmarking is reweighted India first. Indian recognition platforms for group K, Indian FBP administration modules for groups B and C, Zeta as the closest structural analogue. US lifestyle spending accounts drop to a single question on the taxable purse to payroll handoff | PROPOSED | Decided by product owner, 6 Aug 2026. The product is for the Indian market. US LSAs retain narrow value only as a mechanism study, because they run multi purse wallets where most purses are taxable and hand the value back to payroll each cycle, which is now the Indian position too | Product owner |

## Phase 2

| ID | Decision | Label | Rationale | Who can overturn |
|---|---|---|---|---|
| D-016 | C7 added to the inventory: where category eligibility is enforced. Inventory 83 to 84 | PROPOSED | Pluxee and Zaggle both enforce categories at point of spend through payment network routing. We have no card. The mechanism both Indian incumbents rely on is unavailable to us and no comparator documents an alternative | Product owner |
| D-017 | Never let available balance go negative. Re-reserve rather than honour a late confirmation against an expired reservation | PROPOSED, strongly evidenced | Every payment service provider studied rejects capture against an expired authorisation outright, and none documents "accept and go negative" as a designed state. Bears on E3 and M8 together | Product owner, engineering |
| D-018 | Reward balances are denominated in rupees. Unit denominated values, such as a ten class pack, are a **catalogue SKU** problem, not a wallet currency problem | PROPOSED | Indian recognition platforms peg points to rupees at or near 1:1, and Empuls freezes its floating rate after first redemption specifically to protect reporting integrity. Separately, ClassPass and cult.fit run live unit ledgers at SKU level. These are two different problems that had been running together in M2 | Product owner |
| D-019 | Supplier fault is unconditional. Where the supplier cancels or fails to deliver, value returns in full, with no window and no fee, regardless of stage | PROPOSED | Settled practice across every comparator found. Practo refunds in full when the doctor cancels, Thyrocare in full or in part when the lab cancels. The asymmetry against windowed, fee bearing customer cancellation is universal. Bears on F3 and F5 | Product owner |
| D-020 | The E2 reservation TTL may borrow its order of magnitude from card authorisation windows, but **not** its rationale, and any artifact that cites Stripe or Adyen as the reason is a defect | PROPOSED | Every documented authorisation window exists because the merchant does not know the final amount. Our problem is the inverse: known amount, unknown confirmation. No precedent exists for a slow confirmation problem | Product owner |

## Phase 3

All 84 decisions are resolved, recommended or deferred in `03-decisions-resolved.md`. That file is the register. Logged here are only the calls that overturn or supersede something earlier.

| ID | Decision | Label | Rationale | Who can overturn |
|---|---|---|---|---|
| D-021 | **The pack's "flexi pays first" is not adopted as the priority rule.** Order is soonest expiry, then most restricted, then flexi before reward as a tiebreak | PROPOSED | Supersedes the wp-111 proposal. Once rewards carry rolling clocks, flexi first can destroy a reward that expires sooner. AWS's published three step rule is the only prior art anywhere and it leads with expiry | Product owner |
| D-022 | Sub balances are keyed to the **tax rule**, not to the employer's benefit head name. Head names become a display mapping | PROPOSED, SOURCED rationale | The Rules and the pack's heads do not map one to one. Learning and books both land in the Sl. No. 9 residuary, gadgets split across Sl. Nos. 7 and 8, gym sits alone at Sl. No. 6. Keying to head names would put two tax rules in one balance | Tax counsel |
| D-023 | **No booking may draw on a flexi head and a reward together** | PROPOSED, strongly evidenced | Three independent reasons: two perquisite entries with different valuation bases, possibly two GST recipients from one confirmation, and the Rs 15,000 cliff calculation becoming dependent on how the split was made. No precedent exists anywhere either | Tax counsel |
| D-024 | **No employee override of spending order, but full disclosure before booking** | PROPOSED | Crossing the Sl. No. 4 cliff taxes the whole aggregate rather than the excess, so an uninformed override can cost an employee Rs 15,000 of taxable value in one booking. No comparator discloses order before transacting, so this is novel rather than borrowed | Product owner |
| D-025 | The employee funded remainder is treated as a **constraint, not a design choice**. It sits structurally outside the wallet, never as a second tender inside one transaction | PROPOSED | An employee paying alongside wallet value introduces the PSS Act payer element and the "money is loaded" element at once. Constraint 3 already implied it, R-A supplies the regulatory reason | Counsel |
| D-026 | Interim rule pending counsel on F4: a refund arriving after the sweep goes to a **clearing balance**, not to the employee and not silently to the employer | PROPOSED | Not a solution. A way of not making it worse while Q-04 is open | Tax counsel |
