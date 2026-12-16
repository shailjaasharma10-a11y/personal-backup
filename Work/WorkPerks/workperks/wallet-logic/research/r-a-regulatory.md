# R-A — REGULATORY RESEARCH: CLOSED LOOP, REWARD BALANCES, DPDP

WorkPerks Wallet Utilisation Logic. Phase 1 research stream A.
Researched 6 August 2026. Feeds decisions J1, A1, A2, A3, A6, C3, C4, C5, D3, D4, F4, G2, G4, H2, I4, K9, L3, L4, M4.

**What this document is.** A fact pattern with citations. Not a legal opinion. Not a design. Every finding carries a label: SOURCED (primary or secondary text says it), DERIVED (I reasoned from a sourced text, the source does not say it directly), or ASSUMPTION (no source, stated as a guess and flagged as such). Where I found nothing, I have written "unknown, no source found" rather than filling the gap.

**Primary sources used.** RBI Master Directions on Prepaid Payment Instruments 2021, RBI Draft Prepaid Payment Instruments Directions 2026, RBI PPI FAQs, RBI list of authorised payment system operators, Payment and Settlement Systems Act 2007, CGST Act 2017 with CBIC Circular 243/37/2024, Companies (Acceptance of Deposits) Rules 2014, Digital Personal Data Protection Act 2023, Digital Personal Data Protection Rules 2025, IT SPDI Rules 2011, Mental Healthcare Act 2017.

---

## 1. EXECUTIVE ANSWER

- **The closed loop exemption is real, narrow, and it turns on one sentence.** RBI's operative test is "purchase of goods and services from that entity only", no cash withdrawal, and no "payment or settlement for third party services". Nothing about funding source, fungibility, expiry or amount. SOURCED. ([RBI PPI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812))

- **The single biggest live risk is not cash-out. It is merchant of record.** If WorkPerks buys the gym session from the gym and resells it as its own service, the balance buys goods and services "from that entity only" and the exemption holds. If WorkPerks facilitates the employee buying from the gym, the balance settles a third party service and the exemption is in doubt. RBI publishes no principal-versus-agent test. This is the same unresolved question already logged as wp-115 and Seam 3. DERIVED.

- **A draft 2026 direction sharpens that risk.** RBI's Draft PPI Directions of 22 April 2026 keep the exemption but withdraw it from a "marketplace", defined as "an e-commerce entity which provides an information technology platform on a digital or electronic network to facilitate transactions between buyer(s) and seller(s)". A benefits platform that describes itself as connecting employees to suppliers reads uncomfortably close to that definition. Consultation closed 22 May 2026. Whether the draft has been finalised is unknown, no source found. SOURCED for the text, DERIVED for the risk. ([Draft, clause 4.1.f Explanation (ii) and 4.1.d](https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4987))

- **The question may be moot before it is reached, and that is the strongest position available.** A payment system under the PSS Act requires "payment to be effected between a payer and a beneficiary". A PPI under the 2026 draft is a "payment instrument in which money is loaded". If flexi is an entitlement rather than prefunded money, and if WorkPerks pays suppliers as principal on its own account, then no money is loaded and no payment is effected between the employee and the supplier. Both hinges are decisions A1 and A2, which are currently open. SOURCED for the statutory elements, DERIVED for the conclusion. ([PSS Act s.2(1)(i)](https://indiankanoon.org/doc/124418638/))

- **Reward and flexi are not treated differently by RBI, only by tax.** The closed loop test does not care where the money came from or whether it is fungible across a catalogue. Earmarking a grant to a category changes nothing under the RBI test. What does change the analysis is prefunding: a prefunded reward is money loaded, a reward invoiced in arrears is not. SOURCED for the test, DERIVED for the application.

- **DPDP treats health consumption exactly like any other personal data, and that is the surprise.** The DPDP Act 2023 has no sensitive personal data category. The old category still exists under the SPDI Rules 2011, which stay in force until 13 May 2027, so both regimes cover the entire WorkPerks build and pilot. There is no rule anywhere saying an employer may see only aggregates. That constraint, if WorkPerks wants it, has to come from purpose limitation, notice and consent, not from a prohibition. SOURCED. ([DPDP Rules 2025 G.S.R. 846(E)](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf))

**What is settled.** The words of the closed loop test. That cash-out, third-party merchant acceptance and third-party service settlement each break it. That reloadability and grant amount do not. That there is no RBI threshold on a closed loop balance. That DPDP has no special health category and no general data localisation rule.

**What is not settled.** Whether WorkPerks is principal or intermediary, which decides everything. Whether the 2026 draft is final and whether WorkPerks is a "marketplace" under it. Whether prefunded balances are advances or deposits after 365 days. Whether an employer may be shown individual consumption. All four need counsel.

---

## 2. PART 1 FINDINGS — THE CLOSED LOOP BOUNDARY UNDER RBI RULES

### 1.1 What makes an instrument closed loop. The operative language

**SOURCED.** RBI's PPI FAQ, question 7, states the test in full:

> "These PPIs are issued by an entity for facilitating the purchase of goods and services from that entity only. Cash withdrawals are not permitted. These instruments cannot be used for payment or settlement for third party services. The issuance or operation of such instruments is not classified as a payment system requiring approval / authorisation by RBI and are, therefore, not regulated or supervised by RBI."

Source: [RBI, Prepaid Payment Instruments FAQs, Q7, updated 22 November 2022](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812)

**SOURCED.** The same wording appears in the Master Directions on Prepaid Payment Instruments dated 27 August 2021, at paragraph 2.1 and carried in a footnote to paragraph 2.8 after the 2021 restructuring collapsed the PPI categories into Small PPIs and Full-KYC PPIs. Source: [RBI, Master Directions on Prepaid Payment Instruments](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156). Vinod Kothari Consultants, a secondary source citing that paragraph directly, records it as "see Para 2.1 of PPI Directions" ([The law of Prepaid Payment Instruments (PPIs), October 2025](https://vinodkothari.com/wp-content/uploads/2025/10/The-law-of-Prepaid-Payment-Instruments-PPIs-1-1.pdf)).

**SOURCED.** The applicability clause of MD-PPI 2021, paragraph 1.3, reads: "The provisions of MD-PPIs shall apply to all Prepaid Payment Instrument (PPI) Issuers and System Participants." A closed system instrument is outside that population because its issuance is not a payment system at all. Same source.

**Three elements, and only three.** Read literally the test has three limbs: goods and services from the issuing entity only, no cash withdrawal, no payment or settlement for third party services. It says nothing about who funded the balance, whether the balance is fungible, whether it expires, how large it is, or whether it can be reloaded.

### 1.2 The 2026 draft, and the new marketplace carve-out

**SOURCED.** On 22 April 2026 RBI published the Draft Reserve Bank of India (Prepaid Payment Instruments) Directions, 2026 for comment, comments closing 22 May 2026. The draft removes the formal "Closed System PPI" label but preserves the exemption in an Explanation to the PPI definition:

> "Issuance of a prepaid instrument by an entity, other than a marketplace, only for the purpose of facilitating purchase of goods or services from the entity itself, is not considered as a payment system, and does not require authorisation from RBI."

Located at clause 4.1.f, Explanation (ii). Source: [RBI, Draft for Comments, Master Direction on Prepaid Payment Instruments (PPIs), 2026](https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4987), text reproduced at [TaxGuru](https://taxguru.in/rbi/rbi-issues-draft-ppi-rules-strengthen-digital-payment-security-framework.html).

**SOURCED.** The draft defines the new term at clause 4.1.d:

> "Marketplace" means "an e-commerce entity which provides an information technology platform on a digital or electronic network to facilitate transactions between buyer(s) and seller(s)."

Same source. Khaitan & Co records that this definition is aligned with the one in the RBI (Regulation of Payment Aggregators) Directions, 2025, and comments that "marketplace issued PPIs have been excluded from the scope of the closed system exemption, and hence, PPIs utilised for purchases made on marketplace platforms will now need to be issued by a licensed PPI issuer" ([Khaitan & Co ERGO, 12 May 2026](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf), secondary, citing the draft).

**SOURCED.** The draft also narrows the PPI definition itself, at clause 4.1.f: a PPI is a "payment instrument in which money is loaded and which facilitates subsequent transactions utilising this money", denominated in INR, excluding digital currency. Same sources.

**Status.** Whether the draft has been finalised, amended or withdrawn as at 6 August 2026 is **unknown, no source found**. Everything below treats the 2021 Master Directions as the operative law and the 2026 draft as a signalled direction of travel.

### 1.3 What specifically breaks closed loop status

Worked through each item in the brief.

| # | Feature | Does it break closed loop? | Label | Source |
|---|---|---|---|---|
| 1 | **Cash out or cash withdrawal** | **Yes, directly.** "Cash withdrawals are not permitted" is one of the three limbs. | SOURCED | [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812) |
| 2 | **Acceptance at merchants outside the issuer's own network** | **Yes, directly.** "from that entity only". | SOURCED | Same |
| 3 | **Third party fulfilment where a supplier other than the issuer delivers the service** | **It depends on who supplies whom, and this is the crux.** "cannot be used for payment or settlement for third party services". If the supplier supplies WorkPerks and WorkPerks supplies the employee, the employee is buying from WorkPerks. If the supplier supplies the employee and WorkPerks pays for it, the balance is settling a third party service. RBI publishes no test to distinguish the two. | SOURCED for the words, DERIVED for the split, and **unknown, no source found** for the test | Same, plus draft 4.1.d |
| 4 | **The issuer paying a supplier on the user's behalf** | **"On the user's behalf" is the dangerous framing and should never be used.** If WorkPerks pays as principal on its own account under its own supply contract, there is no payment effected between the employee as payer and the supplier as beneficiary, so the PSS Act elements are not met. If WorkPerks collects value from the employee and remits it to a merchant, that is aggregation. | DERIVED | [PSS Act s.2(1)(i)](https://indiankanoon.org/doc/124418638/); [Vinod Kothari, secondary](https://vinodkothari.com/wp-content/uploads/2025/10/The-law-of-Prepaid-Payment-Instruments-PPIs-1-1.pdf) |
| 5 | **Transfer between users** | **Almost certainly yes, but not by the words of the closed loop test.** The test says "from that entity only", which describes acceptance, not transfer. Person-to-person transfer is a feature RBI permits only on Full-KYC PPIs, with monthly caps. A closed loop balance that can move between people is doing something the framework only allows authorised issuers to do. | DERIVED. No source states this directly for closed system instruments | [MD-PPI 2021 para 9.2](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156); draft P2P cap of INR 25,000 per month per [Khaitan](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) |
| 6 | **Refunds routed to a bank account** | **Not addressed for closed loop instruments.** The nearest signal is on the authorised track. Gift PPIs at MD-PPI para 10.1(3) prohibit cash-out and funds transfer "except returning funds back to source account" with holder consent. The 2026 draft goes further and mandates that on closure, outstanding balances "must be credited back to the source account or a verified bank account of the holder". For WorkPerks the source account is the employer, not the employee, so a return to the employer is consistent with that pattern. A refund to an **employee's** bank account is cash-out under a different name. | DERIVED. For closed loop specifically, **unknown, no source found** | [MD-PPI 2021 para 10.1](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156); [Khaitan on the draft](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) |
| 7 | **Reloadability** | **No.** Reloadability is not a limb of the closed loop test. It is a constraint on Gift PPIs, which are authorised instruments, not closed loop ones. A closed loop balance may be topped up by the issuer without losing the exemption on the sources found. | SOURCED, in the negative sense that no source makes it a criterion | [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812) |

**One caution on item 7.** If the *employee* loads their own money onto the balance, that is a different problem. The 2026 draft's PPI definition turns on "money is loaded". Employee-funded loading also collides with constraint 3 (no payment screen) from wp-042. DERIVED.

### 1.4 Is a WorkPerks balance a payment instrument at all?

This is the question the brief flags as potentially making everything else moot. The answer is: it can be made moot, but it is not moot yet, because it depends on two decisions that are open.

**SOURCED. The statutory elements.** Section 2(1)(i) of the Payment and Settlement Systems Act, 2007 defines a payment system as "a system that enables payment to be effected between a payer and a beneficiary, involving clearing, payment or settlement service or all of them, but does not include a stock exchange". Section 4 provides that no person may commence or operate a payment system without RBI authorisation. Source: [Payment and Settlement Systems Act, 2007, s.2(1)(i)](https://indiankanoon.org/doc/124418638/), [India Code](https://www.indiacode.nic.in/handle/123456789/2082).

**SOURCED, secondary.** Vinod Kothari Consultants, writing on exactly this boundary and citing PSS Act paragraph 2(i) and PPI MD paragraph 2.1, argue that where a store issues reward points that merely recognise a discount, "there is at the outset no 'payment' being effected per se (there is merely a discount provided, and a subsequent recognition of that discount), and hence the question of it being a 'payment system' ... may not arise." They add that this is "ultimately very fact-sensitive and would need to be vetted on a case-by-case basis." They contrast this with a gift card where INR 500 is paid and "loaded" onto an instrument, which they classify as a closed system PPI. Source: [The law of Prepaid Payment Instruments (PPIs), Vinod Kothari Consultants, October 2025](https://vinodkothari.com/wp-content/uploads/2025/10/The-law-of-Prepaid-Payment-Instruments-PPIs-1-1.pdf), pages 4 to 5.

**DERIVED. The two hinges for WorkPerks.**

1. **Is money loaded?** The 2026 draft defines a PPI as an instrument "in which money is loaded". If flexi is an entitlement to spend that settles through payroll after the fact (option 2 of decision A1), nothing is loaded and there is no instrument. If flexi is prefunded by the employer into a per-employee balance held by WorkPerks (option 1 of A1), money is loaded. Same fork for rewards at decision A2.
2. **Is a payment effected between a payer and a beneficiary?** If WorkPerks contracts the supplier as principal, buys capacity, and sells a service to the employee against a depleting entitlement, the employee is not a payer to the supplier. If WorkPerks introduces the employee to the supplier and settles the employee's obligation, the employee is a payer and the supplier a beneficiary.

**DERIVED. Consequence.** The most defensible construction available to WorkPerks is: no money loaded, no instrument issued, WorkPerks is the merchant of record and the principal, the balance is a services entitlement recorded in a ledger, and the RBI question does not arise. That construction is achievable but it is not automatic. It requires A1, A2 and the merchant of record question at wp-115 to be answered a specific way, and it requires the contracts, invoices and user interface to say the same thing the ledger says. It is not a wallet design choice, it is a commercial structure choice.

**SOURCED. A tax classification that supports the entitlement reading.** CBIC Circular 243/37/2024-GST of 31 December 2024 walks the same fork. At paragraph 3.4 it holds that where a voucher "is covered as a pre-paid instrument recognized by the RBI and is used as a consideration to settle an obligation", it falls within "money" under CGST section 2(75) and is therefore neither a supply of goods nor services. At paragraph 3.5 it holds that where the voucher is **not** an RBI-recognised prepaid instrument, "the voucher can be considered as an 'actionable claim' within the meaning of section 2(1) of the CGST Act, read with section 3 of the Transfer of Property Act, 1882", and by paragraph 3.6 and entry 6 of Schedule III, transactions in actionable claims are likewise neither a supply of goods nor services. Source: [Circular No. 243/37/2024-GST](https://gstcouncil.gov.in/sites/default/files/2025-01/circular-no-243-2024.pdf).

**DERIVED.** So on either branch, the movement of the balance itself is outside GST. What is taxed is the underlying service when it is delivered. That does not answer wp-115's merchant of record question, it just confirms the balance itself is not a taxable supply.

### 1.5 Indian precedents

**SOURCED. The licence line is visible in RBI's own published list.** RBI publishes the list of entities authorised to operate payment systems under the PSS Act. In the version dated 3 August 2026:

- **Pluxee India Private Limited (formerly Sodexo SVC India Pvt. Ltd.)** appears as an authorised PPI issuer, authorisation dated 25 August 2009, and separately as a Payment Aggregator - Online.
- **Edenred (India) Private Limited** appears only in the cancelled authorisations section, its certificate cancelled on 30 April 2021, having operated meal vouchers and gift cards under the Ticket brand.
- **Zaggle, Zeta, Advantage Club, Xoxoday and Vantage Circle do not appear** in the active PPI issuer list.

Source: [RBI, Certificates of Authorisation issued by the Reserve Bank of India under the Payment and Settlement Systems Act, 2007](https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=12043).

**Conflict flagged, not resolved.** Secondary commentary on Zaggle asserts that "the company is licensed by the Reserve Bank of India (RBI) as a prepaid payment instrument issuer". That is inconsistent with the RBI list above. Other commentary on the same company describes revenue "generated by Program Fees through arrangements with its banking partners" and "19 banking and card network partnerships with banks providing the regulatory and underwriting infrastructure". Sources: [CARE Ratings press release](https://www.careratings.com/upload/CompanyFiles/PR/202507130758_Zaggle_Prepaid_Ocean_Services_Limited.pdf), [Mintra FinServ](https://www.mintrafinserv.com/insights/wealth/zaggle-prepaid-ocean-services-equity-research-2026). Treat the RBI list as authoritative and the secondary claim as unverified. Counsel should check Zaggle's own filings before this is used in a security review.

**DERIVED. What the pattern shows.** Every named benefits company on the RBI list got there because it issues an instrument accepted at third-party merchants. Pluxee cards are accepted at restaurants and stores Pluxee does not own. That is exactly the third-party acceptance limb. The employee benefits companies that stay off the list are the ones whose value never reaches a third-party merchant as a payment instrument. This is consistent with, and directly supports, the wp-002 no-card decision.

**SOURCED, secondary, citing the primary rule.** For reward points specifically: "For transactions undertaken where there are no third parties involved and the reward points issued can be redeemed only on the platform of the issuing entity, this would amount to a 'Closed System PPI' and will neither be regulated by the Regulations nor shall require any authorization from the RBI." Source: [LexStart Partners, Are reward points legal in India?](https://www.lexstartpartners.com/post/are-reward-points-legal-in-india), citing the Master Directions on Prepaid Payment Instruments.

**SOURCED. The comparison model that has no instrument at all.** Indian flexible benefit plan administration has for years worked on declaration plus reimbursement against bills, with unclaimed amounts added back to taxable salary in the March payroll. No balance is held, no instrument is issued, and no PPI question arises. Sources: [ClearTax, Flexible Benefit Plan](https://cleartax.in/s/flexible-benefit-plan-fbp), [RazorpayX Payroll](https://razorpay.com/payroll/learn/flexible-benefit-plan-fbp-component/). Both are secondary and neither cites a regulator, because there is no regulator to cite. That absence is itself the point.

**What I could not find.** A named Indian employer-funded, non-cashable, catalogue-restricted benefit balance with a **published** regulatory position stating it operates without a PPI licence. Companies operating in this space (Advantage Club, Xoxoday, Nova Benefits) publish product marketing, not regulatory analysis. Their absence from the RBI authorisation list is evidence, but it is negative evidence and it does not tell you what structure they use. **Unknown, no source found.**

### 1.6 A related licence that is worth checking off

**SOURCED.** Under the RBI (Regulation of Payment Aggregators) Directions, 2025, a payment aggregator is "an entity that facilitates aggregation of payments made by customers to the merchants through one or more payment channels through the merchant's interface (physical/virtual) for purchase of goods, services or investment products, and subsequently settles the collected funds to such merchants". Source: [AZB & Partners on the consolidated PA Directions 2025](https://www.azbpartners.com/bank/rbi-issues-consolidated-reserve-bank-of-india-regulation-of-payment-aggregators-directions-2025/), secondary, quoting the Directions. The 2025 Directions also prohibit a PA from running a marketplace and require a PA to aggregate funds only for merchants with which it has a contractual relationship.

**DERIVED.** If WorkPerks buys from suppliers as principal with its own funds, it is not collecting customer payments and settling them to merchants, so it is not aggregating. If WorkPerks holds employer or employee money and remits it to suppliers on their instruction, that starts to look like aggregation. Same fork, same hinge. Worth naming in the counsel brief so it is closed off explicitly rather than assumed away.

---

## 3. PART 2 FINDINGS — THE REWARD BALANCE SPECIFICALLY

### 2.1 Does an employer granted reward sit differently from flexi under the same rules?

**SOURCED, in the negative.** The RBI closed loop test has three limbs and none of them is funding source, fungibility, grant mechanism or expiry. Under the 2021 test, flexi and reward are indistinguishable: both are balances spendable only on WorkPerks goods and services, with no cash withdrawal and no third-party service settlement. No RBI source found distinguishes an employer-funded balance from an employee-funded one for the purpose of the exemption. Source: [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812).

**DERIVED. Where they do diverge, and it is not where the brief expects.** The divergence is not fungibility, it is loading. Under the 2026 draft PPI definition, "money is loaded" is constitutive. A flexi head that is an entitlement read from payroll and settled through payroll has no money loaded into it. A reward that the employer prefunds into WorkPerks at grant does have money loaded into it. On that reading the reward sits closer to the line **only if it is prefunded**, which is decision A2, and not because it is fungible across a catalogue.

**DERIVED, and this is a caution.** The intuition in the brief, that a flexi head is safer because it is tied to a tax rule, is not supported by anything in the RBI framework. RBI does not read the Income Tax Act. The tax rule makes flexi *easier to explain*, not more exempt. Do not build the regulatory argument on it. The tax argument belongs to R-B.

### 2.2 Gift voucher and gift card treatment in India

**SOURCED. Definition.** CGST section 2(118): "'voucher' means an instrument where there is an obligation to accept it as consideration or part consideration for a supply of goods or services or both and where the goods or services or both to be supplied or the identities of their potential suppliers are either indicated on the instrument itself or in related documentation, including the terms and conditions of use of such instrument." Source: [Circular 243/37/2024-GST, para 3.1(iii)](https://gstcouncil.gov.in/sites/default/files/2025-01/circular-no-243-2024.pdf).

**SOURCED. Both branches are outside GST.** Paragraph 3.4 (RBI-recognised prepaid instrument, therefore "money", therefore excluded from goods at s.2(52) and services at s.2(102)). Paragraph 3.5 and 3.6 (not RBI-recognised, therefore an actionable claim, therefore covered by entry 6 of Schedule III and neither a supply of goods nor services). Same source.

**SOURCED. Gift PPI rules do not reach a closed loop balance.** MD-PPI 2021 paragraph 10.1 caps a Gift PPI at INR 10,000 per instrument, makes it non-reloadable, and prohibits cash-out or funds transfer except return to source account with holder consent. The 2026 draft adds a maximum validity of one year from issuance and prohibits cash purchase. Sources: [MD-PPI 2021 para 10.1](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156), [Draft clause 11.2.a via TaxGuru](https://taxguru.in/rbi/rbi-issues-draft-ppi-rules-strengthen-digital-payment-security-framework.html), [Khaitan & Co](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf).

**DERIVED, and important.** Gift PPIs are a category of **authorised** PPI. A closed loop reward balance is not a Gift PPI and the INR 10,000 cap and the one-year validity limit **do not apply to it**. Nothing found imports them. Do not adopt those numbers as if they were binding. If the product wants a cap or a rolling clock, it needs a product reason, not a regulatory one. Decision G2 is a product decision, not a compliance decision, on the sources found.

### 2.3 Does earmarking a grant move it closer to or further from the line?

**DERIVED. Neither, under RBI rules.** The closed loop test asks whose goods and services the balance buys, not how many of them. A reward earmarked to "wellness" and a reward fungible across the whole catalogue are equally inside or equally outside the exemption, because in both cases the goods and services come from the same entity. No RBI source found treats breadth of redemption inside a single issuer's own catalogue as a criterion.

**DERIVED, presentationally.** Earmarking does make the balance easier to characterise as an entitlement to a specific service rather than as general stored value, which helps the argument at 1.4 that no payment instrument exists. That is a narrative advantage, not a legal one. Label it as such in the counsel brief so nobody mistakes it for a defence.

**Unknown, no source found.** Any Indian regulatory source that treats fungibility within a single issuer's catalogue as relevant to PPI classification.

### 2.4 Thresholds by amount or by aggregate outstanding value

**SOURCED, in the negative, on the RBI side.** No RBI threshold applies to a closed loop instrument, because such an instrument is outside the framework entirely. Every number in the PPI framework is an authorisation-track number and none of them attaches to an exempt instrument:

| Number | What it actually governs | Source |
|---|---|---|
| INR 10,000 per Gift PPI | Authorised Gift PPIs | MD-PPI 2021 para 10.1(1) |
| INR 2,00,000 monthly debit limit; INR 25,000 monthly P2P cap | Full-KYC PPIs under the 2026 draft | [Khaitan](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) |
| INR 5 crore net worth at application, rising to INR 15 crore by end of third year | Non-bank applicants for PPI authorisation | Same |
| Escrow day-end balance not less than outstanding PPI value | Authorised non-bank PPI issuers | [Draft PPI Directions 2026](https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4987) |

**SOURCED. There is one real threshold, and it is company law, not RBI.** Rule 2(1)(c)(xii) of the Companies (Acceptance of Deposits) Rules, 2014 excludes from the definition of deposit "any amount received in the course of, or for the purposes of, the business of the company, as an advance for the supply of goods or provision of services, provided that such advance is appropriated against supply of goods or provision of services within 365 days from the date of acceptance of such advance." Sources: [TaxGuru, quoting the rule](https://taxguru.in/company-law/customer-advance-365-days-deposit-company-law.html), [Vinod Kothari Consultants, Advances received against goods are not Deposit](https://vinodkothari.com/wp-content/uploads/2017/03/Advances_received_agaist_goods_not_Deposit.pdf). Both are secondary and both quote the rule.

**DERIVED. Why this bites WorkPerks and nothing else in this document does.** If the employer prefunds a reward or a flexi balance and WorkPerks holds it against future redemption, WorkPerks has received an advance for the provision of services. A reward with a rolling clock longer than 365 days, or a flexi balance funded in April and unspent by the following April, sits on the wrong side of that 365-day line. Whether expiry of the period automatically converts the advance into a deposit is disputed in the commentary: the TaxGuru author argues appropriation means linking the advance to identified services through documentation, not physical delivery, and that delay alone does not trigger automatic reclassification. That dispute is exactly the kind of thing counsel resolves in one pass. It is a direct input to A2 and A6.

**DERIVED. This is the strongest argument against prefunding**, and it is a company law argument, not an RBI one. Nobody was looking there.

### 2.5 Escheatment, unclaimed value and consumer protection on unspent balances

**SOURCED, secondary.** For closed loop instruments there is no specific Indian regulation of breakage. Commentary states that "as closed-loop PPIs lack specific regulations on gift card breakage, the issuer can dictate its expiry terms and conditions regarding unspent value". Source: [Navigating Hotel Gift Card Laws and Regulations in India, Commercial Law Blog, November 2023](https://agamalaw.in/2023/11/30/navigating-hotel-gift-card-laws-and-regulations-in-india/), secondary, citing MD-PPI 2021.

**SOURCED. On the authorised track only, the position is changing.** Under MD-PPI 2021, PPI issuers could transfer outstanding balances on expired PPIs to their profit and loss accounts after three years from expiry. The 2026 draft removes that and requires outstanding balances from closed PPIs to be credited back to the source account or a verified bank account of the holder. Khaitan's comment: "PPI issuers will also no longer earn 'breakage revenue' from unspent balances." Source: [Khaitan & Co ERGO, 12 May 2026](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf).

**DERIVED.** The regulatory direction of travel is squarely toward the position WorkPerks has already taken at wp-033 and wp-092. Not banking breakage is not a competitive handicap in 2026, it is where the rules are heading for licensed issuers. That is a useful line for an enterprise buyer conversation, and it is sourced.

**SOURCED, in the negative.** Under GST, unredeemed value is not a taxable event. Circular 243/37/2024 paragraph 6.2: "In the case of breakage, there is no redemption of voucher and there is no supply of underlying goods and/or services. Therefore, there is no supply of goods and/or services on account of such unredeemed vouchers (breakage) ... the amount retained for unredeemed vouchers by the voucher issuer cannot be construed as consideration for any supply." Source: [Circular 243/37/2024-GST](https://gstcouncil.gov.in/sites/default/files/2025-01/circular-no-243-2024.pdf).

**Unknown, no source found.** An Indian escheatment or unclaimed property law applying to gift cards, vouchers or closed loop balances. Searches returned only United States and Irish law. India appears to have no equivalent regime, but I cannot prove a negative from search results and I am not asserting it. Counsel should confirm.

**Unknown, no source found.** Any Indian consumer protection rule specifically governing expiry of an employer-funded benefit balance, or treating short expiry as an unfair trade practice. The Consumer Protection Act 2019 and the e-commerce rules made under it were not found to address this.

### 2.6 Does unspent value returning to the employer rather than the employee change anything?

**DERIVED. Not for the RBI test.** The closed loop limbs are about what the holder can do with the balance, not about where residual value goes when the balance dies. No RBI source found makes the destination of unspent value a criterion for the exemption.

**DERIVED. It helps in two other ways.**

1. It closes the cash-out vector completely. A return to the employer is a settlement between two companies. It never touches an employee bank account and therefore never creates the route that item 6 in the table at 1.3 warns about.
2. It aligns with the source-account principle that the 2026 draft is imposing on licensed issuers. The employer is the source. Returning to source is what the draft requires of a licensed issuer on closure. Source as above.

**SOURCED. It is also a GST non-event**, per Circular 243 paragraph 6.2 above.

**Out of my scope, flagged.** The employee-side tax consequence of a flexi sweep, and the timing of tax on a reward at grant versus at consumption, belong to R-B and to decision K9. Nothing in this document answers them. The pack itself records at wp-140 that written tax counsel on employer-funded budgets is an open blocker.

---

## 4. PART 3 FINDINGS — DPDP AND CONSUMPTION DATA

### 3.1 The law in force, and when

**SOURCED.** The Digital Personal Data Protection Rules, 2025 were notified by MeitY vide G.S.R. 846(E) dated 13 November 2025. Rule 1 sets the commencement, verbatim:

> "(2) Rules 1, 2 and 17 to 21 shall come into force on the date of their publication in the Official Gazette.
> (3) Rule 4 shall come into force one year after the date of publication of this Gazette.
> (4) Rules 3, 5 to 16, 22 and 23 shall come into force eighteen months after the date of publication of this Gazette."

Source: [Digital Personal Data Protection Rules, 2025, G.S.R. 846(E)](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf), reproducing the Gazette of India Extraordinary Part II Section 3(i).

**SOURCED, secondary.** The corresponding Act commencement is phased the same way. Phase 1 on 13 November 2025 brings in sections 1(2), 2, 18 to 26, 35, 38 to 43 and 44(1) and (3). Phase 2, twelve months later, brings in sections 6(9) and 27(1)(d). Phase 3, eighteen months later, brings in sections 3 to 5, 6(1) to (8) and (10), 7 to 17, 27 except 27(1)(d), 28 to 34, 36 to 37, and 44(2). Source: [AZB & Partners, India's Digital Personal Data Protection Act: Phased Rollout and Key Compliance Milestones](https://www.azbpartners.com/bank/indias-digital-personal-data-protection-act-phased-rollout-and-key-compliance-milestones/).

**DERIVED. What that means for a launch in 2026 or early 2027.** The substantive obligations, notice, consent, purpose limitation, erasure, security safeguards and breach notification, do not bind until around 13 May 2027. The old regime does bind now. Building to the DPDP standard early is a choice, not yet a requirement. But see 3.2, because the interim regime is stricter about health data, not looser.

### 3.2 How health related personal data is treated

**SOURCED. Under DPDP: no special category.** The DPDP Act 2023 contains no definition of sensitive personal data and no elevated category for health data. Health data is personal data and is treated identically to a name or an employee ID. Commentary confirms: "Unlike its initial draft, the DPDP Act does not provide a separate category for health data" and "Unlike GDPR, DPDPA does not have a separate category for 'sensitive personal data' - all personal data is treated similarly." Sources: [KPMG India, DPDP Rules 2025](https://kpmg.com/in/en/insights/2025/11/dpdp-rules-2025-guidance-to-dpdp-act-implementation.html), [EY India](https://www.ey.com/en_in/insights/cybersecurity/decoding-the-digital-personal-data-protection-act-2023). I also read the Act text and found no such category. Source: [DPDP Act 2023, Act 22 of 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf).

**This corrects wp-115.** The pack records "health-data handling (gym visits, doctor appointments and therapy are sensitive personal data)" as a DPDP compliance item. Under DPDP it is not a distinct legal category. It remains a distinct **trust** category, and it remains a legal category under the interim regime below, but the compliance obligation does not come from DPDP calling it sensitive.

**SOURCED. Under the interim regime it is sensitive, and that regime runs until 13 May 2027.** Rule 3 of the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 defines sensitive personal data or information to include "physical, physiological and mental health condition" and "medical records and history". Source: [SPDI Rules 2011, rule 3](https://indiankanoon.org/doc/101774797/).

**SOURCED.** Section 44(2) of the DPDP Act omits section 43A of the IT Act 2000 and clause (ob) of section 87(2), which are the enabling provisions for the SPDI Rules. Source: [DPDP Act 2023, s.44(2)](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf). Section 44(2) has been notified into force with effect from 13 May 2027, so sections 43A and 87(2)(ob) and the SPDI Rules stand omitted from that date. Source: [S&R Associates, India's Digital Personal Data Protection Regime Takes Effect](https://www.snrlaw.in/indias-digital-personal-data-protection-regime-takes-effect/), secondary, and consistent with the phasing at 3.1.

**SOURCED. The interim regime has an explicit disclosure rule that DPDP does not.** Rule 6(1) of the SPDI Rules: "Disclosure of sensitive personal data or information by body corporate to any third party shall require prior permission from the provider of such information, who has provided such information under lawful contract or otherwise, unless such disclosure has been agreed to in the contract between the body corporate and provider of information, or where the disclosure is necessary for compliance of a legal obligation." Rule 6(3): "The body corporate or any person on its behalf shall not publish the sensitive personal data or information." Rule 5(1) requires consent in writing, by letter, fax or email, from the provider of sensitive personal data. Source: [SPDI Rules 2011, as published in the Gazette](https://www.dataguidance.com/sites/default/files/in098en.pdf).

**DERIVED.** Until 13 May 2027, disclosing an individual employee's therapy or diagnostic booking to their employer needs either the employee's prior permission or a contractual term the employee agreed to. That is a harder requirement than anything DPDP imposes afterwards. The interim regime, not DPDP, is what an enterprise security review in 2026 should actually be answered against.

**SOURCED. A third statute reaches the supplier leg.** Section 23 of the Mental Healthcare Act, 2017 gives a person with mental illness the right to confidentiality in respect of mental health, mental healthcare, treatment and physical healthcare, and binds health professionals, with narrow exceptions at section 23(2) for other treating professionals, protection from harm or threat to life, and orders of a Mental Health Review Board or court. Sources: [Mental Healthcare Act, 2017, India Code](https://www.indiacode.nic.in/bitstream/123456789/2249/1/A2017-10.pdf), [Nyaaya, Confidentiality of Health Related Information](https://nyaaya.org/legal-explainer/confidentiality-of-health-related-information/).

**DERIVED.** Section 23 binds the therapist, not WorkPerks. It constrains what a supplier may tell the platform, not what the platform may tell the employer. But it means a supplier confirmation feed for therapy sessions cannot carry clinical content, only that a booked slot was delivered. That is a constraint on the Seam 2 event payload, and it is worth stating before a supplier integration is designed.

### 3.3 Can the employer be shown an individual employee's consumption history? Decision L3

**The direct answer: there is no rule that says no, and no rule that says only aggregates. Unknown, no source found** for any Indian provision prohibiting an employer from being shown individual employee benefit consumption. What exists is a set of conditions that make individual disclosure lawful or unlawful depending on how it is set up.

**SOURCED. Consent standard.** DPDP section 6(1): "The consent given by the Data Principal shall be free, specific, informed, unconditional and unambiguous with a clear affirmative action, and shall signify an agreement to the processing of her personal data for the specified purpose and be limited to such personal data as is necessary for such specified purpose." Section 6(2) invalidates any part of a consent that infringes the Act. Section 6(4) gives a right to withdraw consent at any time, with the ease of withdrawal comparable to the ease of giving it. Source: [DPDP Act 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf).

**SOURCED. The employment carve-out, and its exact words.** DPDP section 7(i) permits processing without consent "for the purposes of employment or those related to safeguarding the employer from loss or liability, such as prevention of corporate espionage, maintenance of confidentiality of trade secrets, intellectual property, classified information or provision of any service or benefit sought by a Data Principal who is an employee." Same source.

**DERIVED, and this is the L3 fault line.** Section 7(i) plainly covers processing needed to **deliver** the benefit the employee asked for. It does not obviously cover disclosing that employee's individual consumption back to the employer for reporting or engagement analytics, which is a different purpose serving the employer, not the employee. Two purposes, two treatments:

| Purpose | Likely basis | Label |
|---|---|---|
| Process a booking, debit a balance, pay the supplier | s.7(i), "provision of any service or benefit sought by a Data Principal who is an employee" | DERIVED, reading of s.7(i) |
| Show HR or a manager that this named employee booked three therapy sessions | Not obviously within s.7(i). Needs s.4 consent, specified and informed, under s.6(1). Until 13 May 2027, also needs SPDI rule 6(1) prior permission or an agreed contractual term | DERIVED |
| Show the employer aggregate utilisation with no individual attribution | Outside the Act if genuinely non-identifying. But small cohorts re-identify, and DPDP has no defined anonymisation standard | DERIVED, and the anonymisation standard is **unknown, no source found** |

**SOURCED. The employee can always find out.** DPDP section 11(1)(b) gives the Data Principal the right to obtain "the identities of all other Data Fiduciaries and Data Processors with whom the personal data has been shared by such Data Fiduciary, along with a description of the personal data so shared". Same source. So any individual-level employer reporting is discoverable by the employee on request, regardless of what the product tells them. That makes decision I4 (what the employee is told about what the employer can see) a compliance matter, not only a trust matter.

**SOURCED. Notice content.** Rule 3 of the DPDP Rules 2025 requires the notice to be understandable independently of any other information, and to give in clear and plain language at minimum "(i) an itemised description of such personal data; and (ii) the specified purpose or purposes of, and specific description of the goods or services to be provided or uses to be enabled by, such processing", plus the link and means to withdraw consent, exercise rights and complain to the Board. Source: [DPDP Rules 2025, rule 3](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf).

**DERIVED.** "Itemised" and "specific" mean a single blanket consent covering all processing will not do. If individual consumption goes to the employer, that has to be its own itemised purpose in the notice.

**SOURCED. Who is the fiduciary here is not settled by the Act.** DPDP distinguishes Data Fiduciary from Data Processor but contains no rule allocating those roles in an employer, platform, employee triangle. **Unknown, no source found.** In practice the employer will assert it is the fiduciary and WorkPerks is its processor, and enterprise security reviews will ask. That allocation determines who owes the notice at 3.5, and it needs to be settled in the client contract, not in the wallet.

### 3.4 Retention and deletion. Decision L4

**SOURCED. The general obligation.** DPDP section 8(7): a Data Fiduciary shall, unless retention is necessary for compliance with any law in force, "(a) erase personal data, upon the Data Principal withdrawing her consent or as soon as it is reasonable to assume that the specified purpose is no longer being served, whichever is earlier; and (b) cause its Data Processor to erase any personal data that was made available by the Data Fiduciary for processing to such Data Processor." Source: [DPDP Act 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf).

**SOURCED. There is a one-year floor, twice over.** Rule 8(3) of the DPDP Rules 2025: a Data Fiduciary "shall retain, in respect of any processing of personal data undertaken by it or on its behalf by a Data Processor, such personal data, associated traffic data and other logs of the processing for a minimum period of one year from the date of such processing, for the purposes as specified in the Seventh Schedule, after which the Data Fiduciary shall cause such personal data and logs to be erased, unless further retention is required for compliance with any other law". Rule 6(1)(e) separately requires retention of logs and personal data for one year for detection, investigation and remediation of unauthorised access. Source: [DPDP Rules 2025](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf).

The illustration to rule 8(3) is directly on point: "X, a Data Principal purchases an e-book on an e-book platform Y. Once delivery is completed, the specified purpose of processing is served. The platform Y must retain the order details, personal data, and logs of the processing (such as order confirmation, payment, and delivery events) for at least one year from the date of the transaction, even if X deletes her account."

**SOURCED. The three-year erasure rule does not apply to WorkPerks.** Rule 8(1) applies only to the classes in the Third Schedule. Those are: an e-commerce entity with not less than two crore registered users in India; an online gaming intermediary with not less than fifty lakh registered users in India; a social media intermediary with not less than two crore registered users in India. Each has a three-year period running from the date the Data Principal last approached the fiduciary or the commencement of the Rules, whichever is later. Each carries an exception for data needed to let the principal access her user account or "any virtual token that is issued by or on behalf of the Data Fiduciary, is stored on the digital facility or platform of such Data Fiduciary, and may be used to get money, goods or services". Same source.

**DERIVED, three consequences.**
1. WorkPerks is nowhere near two crore users and may not be an e-commerce entity at all, so no fixed statutory retention ceiling applies. L4 is governed by the section 8(7) purpose test, with a one-year floor from rule 8(3).
2. If WorkPerks ever did fall in scope, the "virtual token ... may be used to get money, goods or services" carve-out is a close description of a wallet balance, and it would let balance data survive the three-year cut. Worth noting, not worth planning for.
3. Rule 8(2) requires at least forty-eight hours notice to the Data Principal before erasure under rule 8. If WorkPerks builds an automatic purge, it owes the employee a warning first.

**SOURCED. Retention tension with the wallet's own requirements.** The wallet is required by Seam 4 and wp-113 to log every event from day one. Rule 8(3) requires a one-year minimum retention of exactly that kind of log, which is compatible. Section 8(7) requires erasure once the purpose is served, which is in tension with an immutable audit trail. Nothing in the sources resolves that tension. **Unknown, no source found** for how DPDP treats immutable ledgers and hash chains.

**SOURCED. Interim regime.** Until 13 May 2027, SPDI rule 5 also applies. It requires consent in writing for collection of sensitive personal data, and separately restricts retention. Source: [SPDI Rules 2011](https://www.dataguidance.com/sites/default/files/in098en.pdf).

### 3.5 What consent must be captured, and when

**SOURCED.**
- **Before or at the time of processing.** Section 5 requires a notice, and section 6(1) requires the consent to be specific to the purpose and limited to the data necessary for it. The notice content is set by rule 3, quoted at 3.3.
- **Itemised, per purpose.** Rule 3(b)(i) and (ii), quoted at 3.3.
- **Withdrawable as easily as it was given.** Section 6(4), and rule 3(c)(i) requires the notice to give the means of withdrawal "with the ease of doing so being comparable to that with which such consent was given".
- **In English or any Eighth Schedule language, at the principal's option.** Sections 5(3) and 6(3).
- **Contact point published.** Rule 9 requires the business contact information of the Data Protection Officer, if applicable, or a person able to answer questions, to be published on the website or app and repeated in every response to a rights request.
- **Consent Manager route exists but is optional and later.** Rule 4 and the First Schedule govern Consent Manager registration, in force from 13 November 2026.

Sources: [DPDP Act 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf), [DPDP Rules 2025](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf).

**SOURCED. Interim regime, and it is stricter on form.** SPDI rule 5(1) requires consent "in writing through letter or Fax or email from the provider of the sensitive personal data or information". Source: [SPDI Rules 2011](https://www.dataguidance.com/sites/default/files/in098en.pdf). **DERIVED.** In-app tick-box consent for a therapy booking may not satisfy rule 5(1) as literally worded before 13 May 2027. Flag for counsel. This is the sort of thing an enterprise security review at a bank or a GCC will raise.

### 3.6 Two related points the pack gets wrong or leaves open

**SOURCED. There is no general India data residency requirement under DPDP.** Section 16(1) empowers the Central Government to restrict transfers to notified countries, a blacklist model, not a localisation model. Rule 15 states that personal data may be transferred outside India "subject to the restriction that the Data Fiduciary shall meet such requirements as the Central Government may, by general or special order, specify in respect of making such personal data available to any foreign State". Localisation appears only at rule 13(4), and only for a Significant Data Fiduciary, and only for personal data the Central Government specifies on a committee's recommendation. Sources: [DPDP Act s.16](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf), [DPDP Rules 2025 rules 13 and 15](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf).

**DERIVED.** wp-115 lists "India data residency" as a DPDP compliance item. On the sources found that is not a DPDP requirement for a non-SDF. It may still be a customer contract requirement, which is a different thing and should be labelled as such.

**SOURCED. Significant Data Fiduciary status is not automatic.** Section 10(1) makes it a Central Government notification based on volume and sensitivity of data, risk to rights, and other listed factors. Only if notified do the section 10(2) obligations (DPO based in India, independent data auditor, periodic DPIA and audit) and rule 13 obligations (annual DPIA and audit, report to the Board, algorithmic due diligence, localisation of specified data) apply. Same sources. WorkPerks is not notified and has no users, so this is not live. It becomes live if the Government notifies a class covering health-adjacent platforms, which is **unknown, no source found**.

**SOURCED. Penalty exposure, for the security review answer.** The Schedule to the DPDP Act, read with section 33(1), sets maximum penalties: up to INR 250 crore for breach of the section 8(5) obligation to take reasonable security safeguards; up to INR 200 crore for breach of the section 8(6) breach-notification obligation; up to INR 200 crore for breach of the section 9 children's obligations; up to INR 150 crore for breach of section 10 SDF obligations; up to INR 10,000 for breach of a Data Principal's section 15 duties; and up to INR 50 crore for breach of any other provision. Source: [DPDP Act 2023, the Schedule](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf).

**SOURCED. Breach notification timing.** Rule 7 requires intimation to each affected Data Principal without delay, and to the Board without delay in outline plus detailed information within seventy-two hours of becoming aware, extendable on written request. Source: [DPDP Rules 2025, rule 7](https://www.dpdpa.com/DPDP_Rules_2025_English_only.pdf).

---

## 5. ENFORCEMENT POINTS TABLE

Every place the closed loop constraint has to be enforced in the wallet logic, derived from Part 1 and Part 2. This is decision J1's enumeration. It is a constraint list, not a design. Where a row is DERIVED it means no source names that enforcement point, the source names the outcome it prevents.

| # | Enforcement point | What it prevents | What breaks if it is missing | Source | Label |
|---|---|---|---|---|---|
| E1 | No operation exists anywhere in the ledger that converts a balance to cash or to an employee bank credit. Not at expiry, not on leaving, not on refund, not by ops | Cash withdrawal | The instrument fails the "no cash withdrawals" limb outright. It is then a PPI requiring RBI authorisation under PSS Act s.4 | [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812); [PSS Act s.4](https://www.indiacode.nic.in/handle/123456789/2082) | SOURCED |
| E2 | No operation exists that moves value from one employee's balance to another employee's balance, in any direction, under any authority including ops | Person to person transfer | P2P transfer is a Full-KYC PPI feature with an RBI monthly cap. A closed loop balance doing it is performing a licensed activity | [MD-PPI 2021 para 9.2](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156); draft P2P cap per [Khaitan](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) | DERIVED |
| E3 | Every debit resolves to a catalogue SKU supplied under a live WorkPerks supplier contract. A debit that cannot name its SKU and its supplier contract is refused, not queued | Acceptance outside the issuer's own network | Fails the "from that entity only" limb | [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812) | SOURCED |
| E4 | Every consumption record names WorkPerks as merchant of record and carries the supplier as WorkPerks' vendor, not as the employee's counterparty | "Payment or settlement for third party services" | This is the limb most likely to be argued against WorkPerks. If the supplier is the employee's counterparty, the balance settles a third-party service | [RBI FAQ Q7](https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=2812); wp-115 records this as unresolved | DERIVED, and depends on a commercial decision the wallet cannot make |
| E5 | Supplier payment is made by WorkPerks on its own account under its own purchase contract, never as a remittance of employee or employer funds held on their instruction | Payment aggregation, and the "on the user's behalf" characterisation | If WorkPerks collects and remits, it is aggregating payments to merchants and needs a PA authorisation | [PA Directions 2025 definition via AZB](https://www.azbpartners.com/bank/rbi-issues-consolidated-reserve-bank-of-india-regulation-of-payment-aggregators-directions-2025/) | DERIVED |
| E6 | No employee-initiated load of the employee's own money into any wallet balance | "Money is loaded" by the holder, which is the 2026 draft's constitutive element of a PPI | The balance becomes a prepaid instrument on the draft definition, and it also becomes a payment screen, breaking constraint 3 (wp-042) | [Draft clause 4.1.f via TaxGuru](https://taxguru.in/rbi/rbi-issues-draft-ppi-rules-strengthen-digital-payment-security-framework.html) | SOURCED for the definition, DERIVED for the effect |
| E7 | No price confirmation or checkout step presented to the employee for wallet value | A payment being effected between the employee as payer and a beneficiary | Supplies the missing element of the PSS Act payment system definition and destroys the argument at 1.4 that no payment system exists | [PSS Act s.2(1)(i)](https://indiankanoon.org/doc/124418638/); [Vinod Kothari](https://vinodkothari.com/wp-content/uploads/2025/10/The-law-of-Prepaid-Payment-Instruments-PPIs-1-1.pdf) | DERIVED |
| E8 | The reversal and refund path returns value to the balance it came from. Where that balance no longer exists, it returns to the employer. It never returns to an employee bank account | Cash-out through the refund door, which is the commonest way a closed loop leaks | Same failure as E1, arrived at from a direction nobody audits. This is decision F4, refund after the year end sweep | [MD-PPI 2021 para 10.1(3)](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12156) source-account principle; 2026 draft closure refund per [Khaitan](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) | DERIVED |
| E9 | The expiry return path credits the employer, as a settlement between two companies, and produces no employee-facing money movement | Cash-out at expiry; also breakage as revenue | wp-033 and wp-092 breached, and the direction of travel for licensed issuers reversed | [Khaitan on the 2026 draft closure refund](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf); wp-033 | DERIVED |
| E10 | Manual balance adjustment by ops cannot create value. Every credit traces to a payroll entitlement record or an approved grant with a budget authority reference. Adjustments are capped, two-person and audited | An ops route that creates spendable value with no funding source, and an ops route to E1 or E2 by hand | Decisions H2 and H3. Every manual adjustment is a closed loop hole if it can mint or move value | wp-032; Seam 5 grant field table in `00-scope-and-decisions.md` | DERIVED |
| E11 | Nothing in the terms, invoices, employee interface or marketing describes WorkPerks as facilitating transactions between an employee as buyer and a supplier as seller | Falling inside the 2026 draft's "marketplace" definition and losing the exemption | If the draft is finalised as published, a marketplace cannot rely on the closed loop exemption at all and must use a licensed PPI issuer | [Draft clause 4.1.d via TaxGuru](https://taxguru.in/rbi/rbi-issues-draft-ppi-rules-strengthen-digital-payment-security-framework.html); [Khaitan](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf) | SOURCED for the definition, DERIVED for the enforcement point |
| E12 | All balances denominated in INR. No cross-border use, no foreign currency balance, no supplier settled outside India from a wallet balance | Cross-border payment activity | The 2026 draft prohibits use of PPIs for any cross-border transaction. Cross-border also engages FEMA and PA-CB, which are separate authorisations | [Khaitan on draft cross-border prohibition](https://www.khaitanco.com/sites/default/files/2026-05/ERGO_RBI_PPI_12May2026.pdf); Seam 5 field table already mandates INR only | SOURCED |
| E13 | Prefunded balances, if A1 or A2 resolve to prefunding, are tracked with an appropriation date and an age, and appropriation against a named service happens inside 365 days of receipt | An unappropriated customer advance ageing past the deposit exclusion in company law | The advance may fall outside rule 2(1)(c)(xii) and be argued to be a deposit, which is a Companies Act problem, not an RBI one | [Companies (Acceptance of Deposits) Rules 2014 r.2(1)(c)(xii), quoted](https://taxguru.in/company-law/customer-advance-365-days-deposit-company-law.html) | SOURCED for the rule, DERIVED for the enforcement point |
| E14 | Value never crosses between a flexi head and a reward, and never between flexi heads. Structurally, not by validation | Not a closed loop requirement. This is a tax and entitlement requirement, constraint 7 | Listed here so it is not confused with a closed loop control during review. Mixing the two lists is how a real control gets traded away for a feature | wp-010, wp-021, constraint 7 in `00-scope-and-decisions.md` | Not a regulatory control. Flagged to keep the J1 list clean |

**One warning about this table.** E1, E2, E3, E6, E7 and E12 are controls the wallet can enforce by itself, because they are about operations that either exist in code or do not. E4, E5 and E11 are not. They are consequences of a commercial structure and of what the contracts and invoices say. The wallet can record them and refuse records that contradict them, but it cannot make them true. If the merchant of record answer comes back the wrong way, no amount of wallet logic saves the closed loop position.

---

## 6. DECISION MAPPING TABLE

| Decision | What the finding says | Effect |
|---|---|---|
| **J1** — every point where closed loop is enforced | The enumeration is at section 5, fourteen rows, each with a source and a label. Six are enforceable inside the wallet, three are commercial structure and cannot be enforced by the wallet, one (E14) is not a closed loop control at all and should be removed from the J1 list to keep it honest | **RESOLVES**, subject to review of the three commercial rows |
| **A1** — is flexi real prefunded money or an entitlement | This is not only a settlement and tax question, it is the regulatory question. "Money is loaded" is the constitutive element of a PPI under the 2026 draft (clause 4.1.f). An entitlement settled through payroll loads no money and issues no instrument. Prefunding loads money and creates one, which then has to survive the closed loop test. Prefunding also engages the 365-day deposit exclusion at E13 | **PARTLY INFORMS.** Gives the regulatory argument for the entitlement option. Does not answer the finance or payroll side, which stays with finance and R-B |
| **A2** — is a reward prefunded at grant or invoiced in arrears | Same analysis as A1. Arrears loads no money. Prefunding does, and starts the 365-day clock at E13 against a rolling reward expiry that may exceed it | **PARTLY INFORMS** |
| **A3** — do we ever hold employee money | Flexi is the employee's own CTC money. If it is prefunded to WorkPerks, WorkPerks holds employee money, which is float, which wp-092 forbids, and which is also the fact pattern that turns the arrangement into a stored value proposition. If flexi is an entitlement, the answer is never and the conflict does not arise. There is no RBI rule requiring escrow for a closed loop balance, because closed loop is outside the framework. The escrow requirement in the 2026 draft applies to authorised non-bank issuers only | **PARTLY INFORMS.** Confirms there is no regulatory escrow obligation on a closed loop issuer, and confirms the answer is dictated by A1 rather than being independent of it |
| **A6** — is a granted unconsumed reward a liability, and from when | Nothing in RBI, GST or DPDP answers this. It is an accounting question. What the research adds: if the employer prefunds, the receipt is a customer advance for the provision of services and the Companies (Acceptance of Deposits) Rules 365-day exclusion applies to it. That is the only regulatory hook found on this decision | **PARTLY INFORMS.** Adds the deposit-rules dimension that was not on the decision's radar. Accounting treatment stays with finance |
| **C3** — reward balance structure, per grant or pooled | No regulatory constraint found either way. RBI does not care how a closed loop balance is partitioned. The INR 10,000 Gift PPI cap does not apply, so per-grant sizing has no regulatory ceiling. If prefunded, per-grant structure makes the 365-day appropriation test at E13 tractable and pooled structure makes it hard | **PARTLY INFORMS.** Removes a false constraint (the 10,000 cap) and adds one weak argument for per-grant |
| **C4** — an earmarked reward, what the earmark scopes to and whether it can widen | No regulatory constraint. Earmarking does not move the balance closer to or further from the closed loop line under any source found. Widening an earmark later is not a regulatory event. Earmarking helps only presentationally, as an entitlement rather than stored value | **LEAVES OPEN.** Confirms it is a pure product decision, which is itself useful because it removes a compliance objection from the debate |
| **C5** — can one booking draw on a flexi head and a reward together | No RBI constraint. Under GST the movement of the balance is not a supply on either branch of Circular 243, so splitting a payment across balances is not a GST event. The tax treatment of the split is an income tax question for R-B, not a GST or RBI one | **PARTLY INFORMS.** Clears the GST and RBI objections. The income tax question stays with R-B |
| **D3, D4** — employee funded remainder, and top up legs | An employee paying their own money into or alongside a wallet transaction is the single change most likely to create a payment being effected between an employee as payer and a beneficiary, which is the PSS Act element at E7, and to introduce "money is loaded" at E6. It is also constraint 3 | **PARTLY INFORMS.** Supplies a regulatory reason for the answer constraint 3 already implies. If a marketplace leg is wanted, it has to be structurally outside the wallet, not a second tender inside one transaction |
| **F4** — a refund landing after the year end sweep | The option "cash to employee" is not merely forbidden by constraint 1, it is the clearest possible breach of the no-cash-withdrawal limb. Enforcement point E8. Return to employer is consistent with the source-account principle the 2026 draft is imposing on licensed issuers | **RESOLVES the elimination of one option.** Choice between return to employer and reissue into the new year stays with PO and R-B |
| **G2** — reward expiry clock length | No regulatory source sets or caps it for a closed loop balance. The one-year Gift PPI validity in the 2026 draft applies to authorised Gift PPIs only and must not be imported. If prefunded, the 365-day deposit exclusion is the only number found anywhere that bears on it | **PARTLY INFORMS.** Removes a false anchor, supplies one real number and its source |
| **G4** — rollover, separately for flexi and rewards | No regulatory constraint found on rollover of a closed loop balance. For flexi the constraint is the tax year, which is R-B and R-D. For rewards, if prefunded, rollover past 365 days from funding runs into E13 | **PARTLY INFORMS** |
| **H2, H3** — who may adjust a balance by hand, and on what authority | Manual adjustment is the enforcement point most likely to be overlooked, because it is the one place a human can create value or move it between people, which is E1, E2 and E10 in one action. Any manual adjustment capability must be incapable of minting an unbacked credit or of moving value between employees | **PARTLY INFORMS.** Supplies the regulatory reason for a control the decision already contemplated |
| **I4** — what the employee is told about what the employer can see | DPDP section 11(1)(b) gives the employee the right to be told the identities of everyone the data was shared with and a description of what was shared. So "nothing" is not an available answer once section 11 is in force on 13 May 2027, and rule 3's itemised notice requirement means the disclosure has to be specific, not general | **PARTLY INFORMS, and removes one option.** The trust and copy decision stays with PO |
| **L3** — can HR or a manager see an individual's balance and consumption | No Indian rule prohibits it and no rule mandates aggregates only. **Unknown, no source found** for either. What the law does require: delivering the benefit is covered by DPDP s.7(i) without consent, but reporting individual consumption to the employer is a separate purpose that needs specific itemised consent under s.6(1) and rule 3, and until 13 May 2027 needs prior permission or an agreed contract term under SPDI rule 6(1). Health data is NOT a special category under DPDP but IS sensitive personal information under SPDI rule 3 until 13 May 2027. Mental Healthcare Act s.23 binds the therapist, so supplier feeds for therapy must not carry clinical content. There is no defined anonymisation standard, so "aggregate only" is not self-executing on small cohorts | **PARTLY INFORMS.** Gives the fact pattern and the two-purpose split that decides it, and corrects the pack's premise at wp-115. Cannot resolve, because the answer depends on who is fiduciary and what the client contract says. Needs counsel plus the client contract template |
| **L4** — how long consumption history is retained and visible | DPDP s.8(7) purpose test governs. Floor of one year from rule 8(3) and rule 6(1)(e). The Third Schedule three-year rule does not apply to WorkPerks, because the classes are e-commerce at two crore users, online gaming at fifty lakh, social media at two crore. Rule 8(2) requires forty-eight hours notice before erasure. Unresolved tension between s.8(7) erasure and an immutable event log, **unknown, no source found** | **PARTLY INFORMS.** Supplies the floor, removes a false ceiling, and identifies one genuine unresolved conflict with the wallet's own audit requirement |
| **M4** — can a booking be for a family member | The family member is a different Data Principal. Nothing in this research answers the tax side, which is R-B. On the data side, processing a family member's health-linked booking is not covered by s.7(i), which is written about "a Data Principal who is an employee". Family bookings need their own consent basis, and children's data engages s.9 and rules 10 and 12 | **PARTLY INFORMS.** Adds a data protection dimension the decision did not carry |
| **K9** — tax reporting at grant, who tells payroll and when | Out of scope for R-A. Circular 243 confirms the balance movement itself is not a GST supply on either branch, and that unredeemed value is not a GST event. Neither touches income tax on the employee | **LEAVES OPEN.** Belongs to R-B and payroll, as already assigned |
| **G6** — how hard we may push urgency | No Indian consumer protection rule found governing urgency messaging on benefit balances. Searched, nothing found | **LEAVES OPEN.** No regulatory constraint located either way |
| **NEW, unallocated** — is WorkPerks a Data Fiduciary or a Data Processor in the employer, platform, employee triangle | DPDP distinguishes the roles but contains no allocation rule for this triangle. **Unknown, no source found.** This determines who owes the notice, who answers a section 11 request, and who carries the Schedule penalty exposure | **A decision that does not currently exist in the 78 and should.** Recommend adding it to group L, blocking L3 and I4 |
| **NEW, unallocated** — do prefunded balances age past 365 days | Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii). Whether expiry of the period automatically converts an advance into a deposit is disputed in the commentary | **A decision that does not currently exist in the 78 and should.** Recommend adding it to group A, alongside A2 and A6 |

---

## 7. WHAT REMAINS UNKNOWN

Listed plainly. Each of these is something I looked for and did not find, not something I chose not to research.

1. **Whether the RBI Draft PPI Directions, 2026 have been finalised, amended or withdrawn.** Consultation closed 22 May 2026. Nothing found dated after that on the final instrument. The whole marketplace carve-out risk is contingent on this. Highest priority to check before any counsel meeting.

2. **Any RBI test for distinguishing a principal from an intermediary for the purpose of the "third party services" limb.** RBI states the limb and does not define it. This is the question the entire closed loop position turns on and there is no published guidance. Counsel will be reasoning by analogy.

3. **Whether WorkPerks would be a "marketplace" under draft clause 4.1.d.** The definition is broad enough to capture a platform that lists supplier services, and narrow enough to exclude a platform that resells its own contracted services. No RBI or judicial guidance found applying it.

4. **Any named Indian employer-funded, non-cashable, catalogue-restricted benefit balance with a published regulatory position.** Absence from the RBI authorisation list is evidence of the outcome but not of the reasoning. No company in this space publishes its structure.

5. **Whether Zaggle holds a PPI authorisation.** The RBI list dated 3 August 2026 does not show it. Secondary commentary asserts it does. Conflict unresolved.

6. **Any Indian escheatment or unclaimed property law applying to gift cards, vouchers or closed loop balances.** Searches returned only United States and Irish regimes. I could not find an Indian equivalent and I could not find a source affirmatively stating there is none.

7. **Any Indian consumer protection rule governing expiry, forfeiture or urgency messaging on employer-funded benefit balances.** Nothing found.

8. **Whether expiry of the 365-day period in Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii) automatically reclassifies an advance as a deposit.** The commentary is split and I found no authority settling it.

9. **How DPDP section 8(7) erasure interacts with an immutable, hash-chained event ledger.** No source found. This is a direct conflict between the wallet's own audit requirement (Seam 4, wp-113) and a statutory erasure duty.

10. **Any anonymisation or aggregation standard under DPDP.** The Act and Rules contain no threshold, no k-anonymity requirement, and no definition of when data ceases to be personal. So "aggregate only" reporting has no legal safe harbour to point at.

11. **Whether WorkPerks would be an "e-commerce entity" for the purposes of the DPDP Rules Third Schedule.** Academic at current scale, but it decides whether the three-year erasure rule ever applies.

12. **Allocation of Data Fiduciary and Data Processor roles between employer and platform.** No rule, no guidance, no market standard found.

13. **Whether the Central Government has notified, or intends to notify, any class of Significant Data Fiduciary that would cover health-adjacent benefits platforms.** Section 10(1) makes this a live possibility and nothing found says either way.

14. **Whether in-app consent satisfies SPDI rule 5(1)'s "in writing through letter or Fax or email" requirement** in the window before 13 May 2027. Widely ignored in practice, no source found confirming it is safe to ignore.

15. **The GST merchant of record question at wp-115.** Untouched by this research and unchanged by it. Circular 243 tells you the balance movement is not a supply. It does not tell you who supplies the gym session.

---

*End of R-A. Compiled 6 August 2026. Not legal advice. Every claim above carries a URL or the words "unknown, no source found".*
