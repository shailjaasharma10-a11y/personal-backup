# OPEN QUESTIONS — WALLET UTILISATION LOGIC

Running log. Grouped by who can answer it. Nothing here is resolved by guessing.

---

## Tax counsel

| Ref | Question | Blocks | Raised |
|---|---|---|---|
| Q-01 | Is a monetary reward taxed at the moment of granting, or at the moment of consumption? Does a closed loop non cashable balance change the treatment? Does an earmark change it? | K9, G2, G3, K5, and possibly the fungible reward default D-002 | Phase 0 |
| Q-02 | Does third party fulfilment invoiced to the employer preserve the flexi exemption, or must the employee incur the expense themselves? | A1, C1, C2, G1, and the whole no-claims promise in wp-042 | Phase 0 |
| Q-03 | Merchant of record for a flexi purchase invoiced to an employer, and the GST position on both legs including section 17(5) input credit | Settlement seam, D-007. Already open in wp-115 and wp-140 | Pack |
| Q-04 | Can a refund land after the financial year end sweep, and where may that value legally go? Constraint 1 forbids cash to the employee | F4 | Phase 0 |
| Q-05 | Is flexi rollover across a financial year permitted at all, or is it not ours to allow? | G4 | Phase 0 |
| Q-06 | Can a booking for a family member draw on an employee's flexi head, and does it vary by head? **Largely answered by R-B from the rule text, except the medical limb.** Household use never creates a second exemption, it consumes the employee's own | M4 | Phase 0 |
| Q-21 | Can an elective flexi gym head ever reach nil value under Rule 15(5)(a) Table IV Sl. No. 6, given the "provided uniformly to all employees" condition? | The largest single head in the pack's model. wp-021, wp-054 | Phase 1 |
| Q-22 | Can a WorkPerks catalogue booking be a "gift, voucher or token (in lieu of gift)" under Table IV Sl. No. 4? | The only large nil band left standing in the basket. Q-01, C6 | Phase 1 |
| Q-23 | Is there any relief for a perquisite taxed at grant that later expires, is revoked or is not consumed? No provision, form field or mechanism found. s.392(5) reaches only within the same tax year | G2, K5, K6 | Phase 1 |
| Q-24 | Can the same instrument be a voucher for GST and not for income tax? The two regimes may land on opposite timing for the same balance and no rule reconciles them | Q-01, Q-03 | Phase 1 |
| Q-25 | Is WorkPerks a Data Fiduciary or a Data Processor in the employer, platform, employee triangle? | L6, and through it L3 and I4 | Phase 1 |
| Q-26 | How does the DPDP section 8(7) erasure right coexist with an immutable, append only event log? | L7, Seam 4, wp-113 | Phase 1 |
| Q-27 | Verbatim text of Income-tax Act 2025 sections 15, 17 and 392. R-B could not fetch the Act from incometaxindia.gov.in, which returned 403, and worked from secondary reproductions. The Rules were quoted from the Gazette directly | Confidence in several R-B findings | Phase 1 |

**Note.** R-B produced 24 questions for counsel with a standing fact pattern, grouped and cross referenced, at section 5 of `research/r-b-tax.md`. R-A produced a fact pattern on the closed loop and DPDP positions. Both are ready to send. The questions above are the ones that block wallet decisions specifically.

## Finance

| Ref | Question | Blocks | Raised |
|---|---|---|---|
| Q-07 | Is flexi prefunded by the employer, or does the employee spend and payroll adjust afterwards? | A1, and everything downstream of it | Phase 0 |
| Q-08 | Is a reward prefunded at grant or invoiced in arrears once consumed? | A2 | Phase 0 |
| Q-09 | Is a granted but unconsumed reward a liability we carry, and from what moment? | A6, A2 | Phase 0 |
| Q-10 | What working capital and employer credit risk is acceptable if any leg runs in arrears? | A1, A2 | Phase 0 |

## Payroll and R-D research

| Ref | Question | Blocks | Raised |
|---|---|---|---|
| Q-11 | Who tells payroll about a reward, when, and in what form? | K9 | Phase 0 |
| Q-12 | Realistic batch cadence and file formats for Indian payroll flexi data. Do any platforms expose declarations at all? Already flagged as a gap in wp-085 | B1 to B8, constraint 6 | Pack |

## Product owner

| Ref | Question | Blocks | Raised |
|---|---|---|---|
| Q-13 | The context pack needs updating. **Phase 1 widened this considerably.** Model change: wp-030, wp-111, wp-023 superseded, wp-031 weakened. Factual errors: wp-063 mislabels the Rs 15,000 and carries a figure not in the Rules; wp-010 repeats both plus a gym head with no statutory basis; wp-021 needs a tax caveat on gym and clinical; wp-115 is wrong on the DPDP sensitive category and on data residency. Everywhere: any citation to the Income-tax Act 1961 or Rules 1962 is citing a repealed provision. See `01-research-findings.md` section 6 | Nothing immediately. It rots if left, and people are quoting the wrong numbers now | Phase 0, widened Phase 1 |
| Q-28 | **Above this workflow.** If fitness and clinical have no flexi tax exemption, the supply build order in wp-054 and the "why now" thesis in wp-063 both need revisiting. This is a commercial model question, not a wallet question | Not the wallet. Flagged upward | Phase 1 |
| ~~Q-29~~ | **ANSWERED 6 Aug 2026. Still a draft.** Comments closed 22 May 2026 and no final instrument has been published. The marketplace carve out is a live proposal, not law. It stays a watch item rather than a present constraint, because the carve out is deliberate policy aligned to the Payment Aggregator Directions 2025 definition. The RBI PDF is behind a CAPTCHA so the clause text remains on secondary citation. **Re-check before any launch decision** | Was blocking A8 | Answered Phase 1 |
| Q-30 | Would WorkPerks be a "marketplace" under draft clause 4.1.d? The definition is broad enough to capture a platform listing supplier services and narrow enough to exclude one reselling its own contracted services. wp-001 and wp-004 say we are not one, but self description is not the test | Closed loop exemption, A8 | Phase 1 |
| Q-14 | wp-031 says the depleting balance is the ROI report. That no longer holds for the engagement budget, which does not deplete per employee. What is the employer proof mechanism for that budget? | Not this workflow. Flagged to the engagement budget spec | Phase 0 |
| Q-15 | What happens to the engagement budget when a partially consumed reward is revoked or expires? Does the unconsumed part return at original value? | Seam 5, K5, G2 | Phase 0 |
| Q-16 | Ops headcount assumption for launch. Most suppliers confirm by portal, WhatsApp or email (wp-112), so the exception queues in H4 have a real cost | H4, E3 | Phase 0 |
| Q-31 | What is a normal reward expiry clock in the Indian market? Every recognition platform says employer configurable, not one discloses a default or a typical value. Not closable by desk research | G2, G3 | Phase 2 |
| Q-32 | What happens when a grantor's budget, or the central engagement budget, is exhausted at the moment of granting? Complete silence across every platform studied. We originate this rule | A5, K3 | Phase 2 |
| Q-33 | Does any Indian recognition platform hold an unpublished, client only tax handling document? Public search cannot distinguish "has no such feature" from "does not document it" for five of six platforms. **One sales conversation with Empuls or Vantage Circle would close several K group unknowns**, and possibly the tax one, which is the only route to it short of counsel | K9, K2, K5, K6, K8 | Phase 2 |
| Q-34 | Duplicate booking handling and paise level residuals. No comparator addresses either. Small individually, but they produce endless reconciliation breaks if left undefined | F6, D5 | Phase 2 |
| Q-20 | The `/workflow` skill at `~/.claude/skills/workflow` encodes the superseded pool model. It puts Pool 2 in the wallet as a per-employer-category budget by grade band, specifies an expire-return posting for it, and defines a `POST Pool 2 config` endpoint. It must be rewritten to the flexi plus reward plus engagement budget model before the engineering design workflow is run, or that workflow will encode a model that no longer exists | Running the T2 engineering workflow | Phase 1 |

## Blocked on other workstreams

| Ref | Question | Owner | Raised |
|---|---|---|---|
| Q-17 | Bajaj Health scope and terms. Owned supply changes the reversal and make good economics in F1 and F5 | Internal, wp-140 q2 | Pack |
| Q-18 | Which India payroll vendors GCCs actually use. Decides the feed reality for group B | R1 and R4 research, wp-083 | Pack |
| Q-19 | Whether supplier APIs exist for confirmation. Determines whether E2 needs one TTL or several | R3 research, wp-112 | Pack |
