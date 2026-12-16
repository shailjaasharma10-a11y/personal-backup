# BRIEF TO COUNSEL — WORKPERKS WALLET

Prepared 6 August 2026. For external tax, regulatory and data protection counsel.

**Send this document together with two annexes:**
- Annex A: `research/r-b-tax.md` — tax fact pattern, statutory text, and 24 numbered questions at section 5
- Annex B: `research/r-a-regulatory.md` — closed loop and data protection fact pattern, with the enforcement analysis at section 5

This cover does three things the annexes do not: it prioritises, it states the commercial consequence of each answer, and it adds the regulatory and data protection questions, which are drafted here rather than in the annexes.

---

## 1. WHO WE ARE AND WHAT WE ARE BUILDING

WorkPerks is an employee benefits platform being built at Bajaj Finserv Health. **It has no customers, no revenue and no live product.** Nothing has been launched and no client has been signed. Everything below is a design under review.

**It issues no payment card and no payment instrument of any kind.** That is settled and not under review.

Two kinds of value sit in an employee wallet.

**FLEXI.** The employee's own CTC flexi allowance, read from the employer's payroll feed, held as per benefit head sub balances, spendable only inside the WorkPerks catalogue. The employee never pays retail, never keeps a bill and never files a claim. WorkPerks contracts the supplier and pays the supplier. The employer is invoiced. Unused value is swept at financial year end and taxed as salary.

**REWARD.** A monetary award granted by the employer to a named employee out of its engagement budget. Fungible across the catalogue by default, optionally earmarked to a category at grant. Rolling expiry per grant. Unspent value returns to the employer and never becomes WorkPerks revenue.

**Both balances are closed loop.** They cannot be cashed out, transferred to a third party, transferred to another employee, or spent outside the catalogue. No such route exists in the system, by design rather than by configuration.

A third budget, the employer's engagement budget for programmes and events, is spent by the employer directly and never enters a wallet. Rewards are carved out of it.

**Catalogue at launch.** Gym and fitness, OPD and diagnostics and preventive health, teleconsultation, therapy, learning and certification, LTA and travel, books and periodicals, gadgets, uniform, events and programmes.

**Employee population.** Predominantly metro office workers at large employers and global capability centres, presumed to be on the section 202 default regime unless they opt out.

---

## 2. WHAT WE NEED, IN PRIORITY ORDER

We have ranked these by what they block. If your time is limited, questions 1 to 4 below are worth more to us than everything else combined.

| Priority | Question | Annex ref | What it blocks commercially |
|---|---|---|---|
| **1** | Is a reward perquisite chargeable at **grant** or at **consumption**? | A, Group A, Q1 to Q3 | If at grant, an unspent reward is a tax bill for value the employee never received, and we found no relief provision. That would reshape expiry, reminders, revocation, and possibly whether we offer rewards at all |
| **2** | Can an elective flexi **gym** head ever reach nil value under Table IV Sl. No. 6, given the "provided uniformly to all employees" condition? | A, Group C, Q11 | Gym is the largest head in our model and the first category in our supply plan. If the answer is no, the market's belief that a gym flexi head is tax free is wrong, and our sequencing changes |
| **3** | Can a WorkPerks catalogue booking fall within Table IV Sl. No. 4 and take the Rs 15,000 nil band? | A, Group A Q1, Group B Q6 | Sl. No. 4 is the only large regime neutral nil band left in the basket. Whether it is reachable determines whether the product has a tax story at all |
| **4** | Confirm the effect of **section 202(2)(a)** on the flexi basket for a default regime employee | A, Group D, Q15 | Our reading is that LTA, uniform and the academic and books allowances are worth nothing to that population. If correct, three heads leave the flexi proposition |
| **5** | **Merchant of record** and the GST position on each leg | A, Group F, Q20 to Q24 | Determines invoicing, input credit, registration exposure, and fourteen behaviours in our wallet |
| **6** | Closed loop position under the PPI framework | B, and section 4 below | Determines whether we need RBI authorisation |
| **7** | Data protection allocation and the erasure conflict | B, and section 5 below | Determines what we can show an employer and whether our audit log is lawful |

---

## 3. TAX AND GST QUESTIONS

**24 questions, at section 5 of Annex A**, grouped as: rewards and timing (1 to 5), flexi structure (6 to 10), specific heads (11 to 14), the regime question (15 to 16), rollover, sweep, refunds and family (17 to 19), GST and merchant of record (20 to 24).

Each carries its own fact pattern and cites the provision it turns on. We have stated our own reading wherever we have one, so that you can correct us rather than start from a blank page. Where we found no source we have said so rather than guessed.

**Three things we would ask you to note.**

We worked from the **Income-tax Act 2025 and the Income-tax Rules 2026** throughout. The Rules were quoted from the notified Gazette text directly. We could not fetch the Act from incometaxindia.gov.in, which returned an error, so **sections 15, 17 and 392 are cited from secondary reproductions** and we would like those three verified against the Gazette.

We believe **wp-063 style figures circulating in this market are wrong**. The Rs 15,000 is a gift, voucher and token nil valuation, it reads "below" not "up to", and it appears to be a cliff rather than an allowance. The Rs 1,05,600 meal figure is not in the Rules; the notified figure is Rs 200 per meal. Please confirm or correct.

We found **no relief provision** for a perquisite taxed at grant that later expires, is revoked, or is not consumed. Section 392(5) appears to reach only within the same tax year. If we have missed something, this is the single most useful thing you could tell us.

---

## 4. REGULATORY QUESTIONS, PPI AND PAYMENT SYSTEMS

Fact pattern at Annex B. These are drafted here.

**R1. Is our arrangement a payment system at all?** The employee never presents an instrument to a merchant, never sees a checkout, and never pays. WorkPerks contracts the supplier on its own paper and pays the supplier on its own account. A payment system under the Payment and Settlement Systems Act 2007 requires payment to be effected between a payer and a beneficiary. Is there a payer and a beneficiary here, or is this simply a services entitlement recorded in a ledger?

**R2. If it is a prepaid payment instrument, does it satisfy the closed loop exemption?** The operative limbs are goods and services from that entity only, no cash withdrawal, and no payment or settlement for third party services. We believe the third limb is the exposure: whether a supplier we contract is our vendor or the employee's counterparty. **Is there any RBI test distinguishing principal from intermediary for this purpose?** We found none published.

**R3. Does the answer to R1 and R2 change depending on whether the balance is prefunded?** We are choosing between (a) flexi as an entitlement settled through payroll, where no money is loaded, and (b) prefunding, where the employer transfers money before the employee books. Our reading is that "money is loaded" is constitutive of a prepaid instrument and that option (a) avoids the question entirely. Please confirm, and tell us whether option (b) is workable and on what conditions.

**R4. The Draft PPI Directions 2026.** Issued 22 April 2026, comments closed 22 May 2026, no final instrument published as at 6 August 2026. The draft preserves the closed loop exemption but withdraws it from a "marketplace", defined as an e-commerce entity providing an information technology platform to facilitate transactions between buyers and sellers, aligned to the Payment Aggregator Directions 2025. **Would WorkPerks be a marketplace on that definition?** We do not describe ourselves as one and we resell services we have contracted, but we accept that self description is not the test. **What should we do now, in contracts, invoices and interface language, to stay outside it if the draft is finalised as published?**

**R5. Does a reward balance sit differently from a flexi balance?** A reward is not tied to a benefit head and is fungible across our catalogue, which makes it look more like a gift voucher. Does that change the analysis under R1 or R2, and does earmarking a grant to a category change it in either direction?

**R6. The Companies (Acceptance of Deposits) Rules 2014.** Rule 2(1)(c)(xii) excludes an advance for the supply of services from being a deposit only where it is appropriated against supply within 365 days. **If we prefund, does an unappropriated balance ageing past 365 days become a deposit**, and does expiry of the period reclassify it automatically? Commentary appears divided. This bears on whether we can offer a reward clock longer than a year, and on an unspent flexi year.

**R7. Payment aggregation.** Does WorkPerks paying suppliers on its own account, having invoiced the employer, engage the Payment Aggregator Directions 2025 in any respect? We believe not, because we are buying on our own account rather than collecting and remitting on anyone's instruction, but we would like that confirmed.

**R8. Escheatment and unclaimed value.** We could not find any Indian escheatment or unclaimed property regime applying to closed loop balances, gift cards or vouchers, and we could not find a source affirmatively stating there is none. **Is there any obligation attaching to unspent balances?** Note that our unspent value returns to the employer and never to us.

---

## 5. DATA PROTECTION QUESTIONS

Fact pattern at Annex B section 4. These are drafted here.

**D1. Are we a Data Fiduciary or a Data Processor?** The triangle is employer, platform, employee. The employer instructs us and pays us. The employee is the data principal and uses our interface. We could find no rule, guidance or market standard allocating the roles. This determines who owes the notice, who answers a section 11 request, and who carries penalty exposure.

**D2. What may an employer see about an individual employee?** Our consumption records show that a named employee booked a therapy session, a diagnostic test or a gym visit. We understand that delivering the benefit is covered by section 7(i) without consent, but that reporting individual consumption back to the employer is a separate purpose requiring specific itemised consent. **Is aggregate only reporting required, and if we report aggregates, is there any threshold below which a small cohort is still identifiable and therefore still personal data?** We could find no anonymisation standard in the Act or the Rules.

**D3. The SPDI Rules 2011 window.** We understand health data is not a special category under the DPDP Act but **is** sensitive personal information under the SPDI Rules until 13 May 2027, and that SPDI rule 6(1) requires prior permission or an agreed contract term before disclosure to a third party. Our build and pilot fall entirely inside that window. **What do we need in the client contract template, and does in app consent satisfy SPDI rule 5(1)'s written consent requirement?**

**D4. Erasure against an immutable audit log.** Our wallet requires an append only, immutable log of every movement of value, for financial audit and reconciliation. Section 8(7) gives the data principal an erasure right. **How do these coexist?** Is there a legal obligation basis for retaining a financial record against an erasure request, and if so what is its scope? We could find nothing on point and this is a direct conflict between two things we have already committed to.

**D5. Family bookings.** A household member's booking is that person's data, not the employee's, and children engage section 9. What consent basis do we need, and from whom?

**D6. Therapy and the Mental Healthcare Act.** We do not want clinical content. We want to know a session was delivered so we can pay the supplier and record consumption. **Confirm what a supplier confirmation feed may and may not carry.**

---

## 6. WHAT WE ARE NOT ASKING

We are not asking you to design the product. Where an answer is a commercial choice we will make it. We are asking for the legal position, the authority for it, and a plain statement of whether each answer is settled, arguable or open, so that we can label it correctly in our own documents.

We would rather have "this is genuinely unresolved in Indian law" than a confident answer that turns out to be a reading.
