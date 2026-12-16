# R-D — Indian Payroll and FBP Administration Reality

Research stream R-D / R1 / R4, feeding Wallet Utilisation Logic decision group B and open question Q-12.
Agent A3. Compiled 6 August 2026.

Confidence labels used throughout: **SOURCED** (a named, checkable document — vendor docs, developer portal, a real company's own HR policy), **DERIVED** (computed or logically combined from sourced facts), **ASSUMPTION** (a planning choice, not evidence), **GAP** (looked, found nothing). Practitioner blog and marketing-site claims are labelled **SOURCED (practitioner, unverified)** to distinguish them from primary documents. No number in this file is invented; where search returned only vague or aggregated claims, that is stated as a gap rather than smoothed into a fact.

---

## 1. Executive answer

- wp-085's instruction — assume no API, build the SFTP/CSV pipeline first — **survives contact with the evidence and is reinforced, not weakened.** Every developer portal checked (Darwinbox, PeopleStrong, greytHR, Keka) documents employee master, compensation *structure*, and payroll output data. None publicly documents an endpoint for a per-head FBP *declaration* or *consumed* amount. SAP SuccessFactors is the one partial exception: it has a named "Global Benefits" OData entity, but nothing found confirms that entity is used to carry Indian tax-linked FBP components rather than generic (US-style) benefit elections. Treat this as unresolved, not as an API win.
- The clearest primary evidence in this file is a real Indian company's own Flexible Benefit Plan policy document (Allegis Services India, effective 1 April 2019), read in full. It confirms: FY runs 1 April–31 March, declaration is once a year with **no mid-year change** at that company, unclaimed value is paid out as taxable "Other Allowances," and a leaver's freeze point is their **last working day**. This is one company, one year — treat it as an illustrative real instance, not an India-wide norm.
- The financial-year calendar is well corroborated across multiple vendor help-centre sources: declare in April, submit proofs progressively or in a January/February crunch, unclaimed value is swept into the **March** (final) payroll run as taxable special allowance. This is consistent enough across sources to trust for decision G1 and B1.
- **Part 4, the GCC question, remains substantially a gap.** Multiple searches for which India payroll vendors GCCs (Global Capability Centers) actually use turned up only generic vendor marketing (ADP, Ramco, Neeyamo, Excelity/Dayforce, Alight/NGA HR, Adrenalin) with no case study, client list, or named GCC confirming the choice. wp-083's "two-thirds of the market" question is not answered by this research pass. Note also: the search term "GCC" is dangerously overloaded — one apparently relevant LinkedIn post about "GCC payroll" turned out to be about the Gulf Cooperation Council, not Global Capability Centers. Any future research on this must disambiguate explicitly in every query.
- Failure-mode evidence (late/incomplete feeds, missing-from-feed employees, payroll-vs-HRMS mismatches, JML propagation lag) is well documented **in general HRIS/IAM literature** but almost never with an India-specific number attached. The pattern (definitional conflicts, timing cutoffs, duplicate records) is credible and directly usable to inform decisions B6, B7, B8, but no source gives a concrete staleness or lag figure for an Indian FBP context. Treat every number in Part 3 as absent, not assumed.
- The realistic file schema in section 6 is built from actual field names seen in vendor help-centre documentation and the primary-source policy document — it is genuinely evidence-grounded, not invented, but it is still labelled PROPOSED because no single vendor's actual export file was inspected end to end.

---

## 2. Part 1 — the declaration cycle

### How FBP declaration works and who declares what

An FBP (Flexible Benefit Plan) is a portion of an employee's CTC (Cost to Company) that the employee allocates across a basket of components the employer defines. There is no statutory list of components — this matches wp-010's framing exactly. **SOURCED**: the Allegis Services India policy document states "the Company intends to provide following Components to Employees" and lists seven employer-chosen items (HRA, LTA, food vouchers, gift vouchers, books and periodicals, professional development, vehicle running and maintenance), adding "The above list of Components may be changed by the Company at its sole discretion." (Allegis Services (India) Pvt Ltd, *Flexible Benefit Plan and Policy*, Policy No. ASI INDIA/HR-0001, v1.0, effective 1 April 2019.)

The employee, not the employer, chooses the rupee amount against each component within employer-set limits, through an Employee Self-Service (ESS) portal. **SOURCED**: greytHR's own help documentation: "Select the check box against the components you want to declare in FBP and specify the amount under the Preferences column... You can view the Max Allotment amount in rupees, which is the maximum amount for which employees can declare FBP." (greytHR Help Desk / ess-help.greythr.com, "Declare FBP (Flexible Benefits Plan)")

### Declaration windows

The financial year runs **1 April to 31 March**. Declaration opens at the start of the financial year. **SOURCED**: "Employees need to submit their FBPs to their respective Payroll departments at the beginning of each financial year" (greytHR blog, "Plan your Flexible Benefit Allowances for the new financial year"); confirmed independently by the Allegis policy: "All the existing Employees who wish to avail benefits under the FBP shall select the Components... at the beginning of every Financial Year."

### How many times a year can an employee change it, and is mid-year change allowed

This is genuinely company-specific, and the two best sources in this file disagree with each other, which is itself the finding.

- **SOURCED, one real company**: Allegis Services India's own policy states plainly: "The Components under the FBP once selected will hold good for the entire Financial Year and cannot be changed during the Financial Year." Zero mid-year changes, full stop, at this employer.
- **SOURCED (practitioner, unverified)**: aggregator/blog content states "Most employers allow one mid-year revision, typically in October or November," and separately, "many companies allow changes during specific windows, such as at joining, at the start of the financial year, during mid-year revision or after promotion. Some companies lock declarations for the full year." (getswipe.in, "Flexible Benefit Plans (FBP) in Salaries," synthesised search summary; no single citable primary document backs the October/November figure — treat that specific month claim as **unverified**, not sourced fact.)

**DERIVED conclusion for B4**: there is no single India-wide rule. A meaningful fraction of employers lock the declaration for the full year with zero changes (confirmed by a real primary document); another fraction allow one revision window, commonly linked to a life event, promotion, or CTC revision, not on a fixed calendar date. **No source gives a reliable frequency number** ("once or twice a year") that can be trusted as anything more than a rough impression from aggregator content.

### Mid-year joiner (feeds decision B3)

**SOURCED**, Allegis policy, clause 2.2 and 2.17: "New Employees must select the Components and amounts under the FBP at the time of joining the Company," and separately, "For claiming the benefit expenses should be incurred within the Financial Year for which the bill date should also be within the same financial year. For new joiners this will be from the date of joining till end of Financial Year." This confirms the **claim window** is prorated to date-of-joining-to-year-end for a new joiner. It does **not** explicitly confirm whether the annual rupee cap itself is prorated by month (e.g. 8/12ths of the annual limit) or offered in full from the joining date — the document is silent on that specific point. This is a real gap, not an inference either way.

**SOURCED (practitioner, unverified)**: Keka's own glossary states employees can add FBP components "at the start of the financial year, when joining as a new employee, or during salary revisions" — again confirms joining is a declaration trigger but does not state the proration mechanic.

**GAP**: whether the cap is full-year or month-prorated for a joiner is not settled by any source found. Both are plausible; do not assume either.

### Grade or salary change mid-year (feeds decision B4)

**SOURCED (practitioner, unverified)**: "Exceptions [to locked allocations] exist for life events (marriage, child birth), CTC revision (promotion), and city transfer, with some progressive employers allowing mid-year changes once or twice yearly via HRMS portal." This is a search-engine synthesis of multiple blog sources, not a single citable primary document, and is labelled accordingly.

The Allegis policy's own CTC definition ties FBP to "Employee's Offer Letter or Salary Revision Letter (in case of existing Employees)" but the policy document does not separately address what happens to an *already-declared* FBP allocation when a Salary Revision Letter is issued mid-year. **GAP.**

**DERIVED for B4**: the balance of evidence (one hard primary source locking changes entirely, several soft sources naming promotion as a trigger for revision) suggests the honest default is "varies by employer, and where it happens, applies prospectively from the revision date, not retroactively" — this last point ("prospectively, not retrospectively") does appear directly in one aggregator source but again without a primary document behind it. Treat as a reasonable operating assumption, not a settled fact.

### Financial year end — the normal calendar

Corroborated across several vendor help-centre and blog sources, cross-checked against the Allegis primary document:

| Stage | Timing | Confidence |
|---|---|---|
| Declaration window opens | 1 April (start of FY) | SOURCED — Allegis policy + greytHR blog |
| New joiner declares | At time of joining, claim window runs joining date → 31 March | SOURCED — Allegis policy |
| Proof/bill submission | Progressive through the year, OR a lump submission in January/February to claim everything at once | SOURCED — Allegis policy: "Employees may choose to submit all Documents as proof during any time during the year or in the month of January/February to claim the entire amount of reimbursement at once." |
| Investment/proof deadline commonly cited industry-wide | Employer sets a date between January and 31 March; "January 15" and "December–January" both appear in different sources for the *investment declaration* process (a related but distinct process to FBP bill proof) | SOURCED (practitioner, unverified) — bankbazaar.com / multiple tax-advisory sites, no single primary source, and figures conflict between January 15 and later dates |
| Verification / employer review | Not separately documented anywhere found | GAP |
| Unclaimed value added to taxable salary | March payroll (final run of the FY), taxed as "Special Allowance" / "Other Allowances" via TDS | SOURCED — Allegis policy clause 2.3 and 3, corroborated by Paybooks help centre ("On processing the unclaimed FBP amount, it would be paid as taxable components in the March salary") |
| Final tax computation | Coincides with March payroll close | SOURCED (practitioner, unverified) |

### Is there a standard cutoff before year end after which new claims are not accepted (feeds G1)?

**SOURCED**, Allegis policy: the practical cutoff described is the January/February lump-submission window, after which the claim presumably closes so the March payroll run can process unclaimed amounts as taxable income — but the document does not name an exact date, only "the month of January/February."

**SOURCED**, same document, clause 2.16, on leavers specifically: "In case of Employee separation from the company, Employee must submit the document on or before the last working day. Any unclaimed amount will be paid as taxable income." This is a hard, explicit freeze point for a leaver, one real company, one real clause.

**DERIVED for G1**: the pattern across sources is consistent with "there is always some cutoff before year end, but its exact date is set by each employer's payroll calendar, commonly landing in January or February for proofs and at last-working-day for a leaver." No source gives a single India-wide number (e.g. "15 days before year end"). A freeze window is evidenced as a real, near-universal practice; its length is not.

---

## 3. Part 2 — the data: what a payroll system actually holds and exposes

### Platform by platform

| Platform | Public API | Documented | Exposes FLEXI/FBP declarations (not just master data) | Alternative path (evidenced) | Source |
|---|---|---|---|---|---|
| Darwinbox | Yes | Yes, at api-docs.darwinbox.com and a public Postman workspace | **Not confirmed.** Attempts to enumerate the actual endpoint list from the public docs and Postman workspace failed to return substantive content (pages loaded with only a title, or timed out). Darwinbox's own marketing confirms a "Compensation Management" module and configurable salary structures exist in-product, and that the app supports FBP declaration via ESS, but nothing found confirms this is exposed via API vs. only in the UI/reports. Access itself is gated: "The APIs are accessible only to privileged users and access would be provided on a request-only basis." | Access requires a request to integrationsteam@darwinbox.in; scheduled export/report is the plausible fallback but not directly evidenced | apis.io / api-docs.darwinbox.com listing; getknit.dev Darwinbox API guide |
| PeopleStrong | Yes | Yes, at api-docs.peoplestrong.com | **Not confirmed.** Site names "Inbound," "Outbound," and "Transactional" API categories and states payroll integration syncs "payout files and journal entries," which is output data, not declaration input. No FBP-specific endpoint named anywhere found. | Not evidenced directly; general payroll-engine integration described as real-time where connected | peoplestrong.com/integrations/, api-docs.peoplestrong.com |
| SAP SuccessFactors | Yes | Yes, extensively, at api.sap.com (Employee Central and Employee Central Payroll packages) | **Partially.** A named OData entity exists — "SAP SuccessFactors Employee Central Global Benefits OData API" — for benefit elections. **Unconfirmed whether this entity is used to carry India FBP tax components** (its typical use in SF documentation is voluntary/global benefits like medical, dental, life insurance elections, a different concept from India's tax-driven FBP baskets). This distinction was not resolved by this research pass. | Standard OData CRUD if the entity does map; otherwise the same batch/report pattern as everyone else | api.sap.com/package/SuccessFactorsEmployeeCentral; marketplace.informatica.com connector listing |
| Workday | Yes, extensive | Yes | **Not found.** Search results describe Workday's general (non-India-specific) benefits enrollment capability — medical, dental, FSA, retirement — with no mention of Indian FBP structures. Workday's own India benefits page was not distinguishing FBP declarations from generic benefits. | Not evidenced | workday.com/en-in/products/... benefits page; getknit.dev Workday API guide |
| ADP India | Yes (developers.adp.com), but scoped by product | Yes, generally, for ADP Workforce Now / Vantage HCM / GlobalView / Lyric / DECIDIUM | **Not found for India specifically.** ADP's developer portal documents "Payroll Input" and "Payroll Output" APIs generically across products; nothing India-specific or FBP-specific surfaced. India statutory payroll for GCCs reportedly "routes through third-party partners like ADP" per one practitioner source, but no FBP endpoint confirmed. | Payroll Output API pattern (batch pay-data retrieval) is the closest documented mechanism | developers.adp.com; getknit.dev ADP guide |
| greytHR | Yes | Yes, two sources: api-docs.greythr.com and a separate readthedocs mirror | **Not found.** The readthedocs table of contents lists only "Employee API — Add Employee" as a concretely named endpoint in what could be fetched; no compensation or FBP endpoint surfaced. greytHR's own *help centre* (not API docs) confirms FBP is an ESS-portal feature with fields like "Total Considered in payroll," "Special Allowance balance," and per-component "Amount considered in payroll" — this is UI/report data, not confirmed as API-exposed. | greytHR explicitly documents CSV/report exports as a normal admin path (declare-on-behalf and Export to Excel functions both referenced in help docs) | greythr-api-docs.readthedocs.io; ess-help.greythr.com |
| Keka | Yes | Yes, at developers.keka.com / apidocs.keka.com | **Not confirmed either way.** Keka's help centre has detailed end-user articles on how an employee claims FBP components, confirming FBP is a real product feature with employer-configurable components in salary structures. The API reference itself could not be enumerated (fetch attempts returned only a stub or were blocked, HTTP 403 on one help article). | Not evidenced from API docs; help centre implies UI-driven claim/portal flow is primary | developers.keka.com; help.keka.com FBP articles |
| Zoho People | Yes, v3 API | Yes, at zoho.com/people/api/v3 | **Not found.** Zoho People's API overview describes general HR data extraction (employees, forms) in XML/JSON. FBP is documented as a feature of the separate **Zoho Payroll** product ("portal-fbp" help page), and the two products are integration-linked, not the same API surface. No FBP-declaration endpoint named in Zoho People's own API docs. | Zoho Payroll's own "FBP Declaration Report" exists as a named analytic report — a report, not confirmed as an API resource | zoho.com/people/api/v3/overview.html; zoho.com/in/payroll/help/employee/portal-fbp.html; zoho.com/en-in/erp/help/.../fbp-declaration-report.html |

**DERIVED, the headline finding of Part 2**: every platform checked treats FBP/flexi as a **feature of the employee-facing portal and the payroll report layer**, never as a named entity in its public API documentation (with the single ambiguous exception of SuccessFactors' Global Benefits entity, whose applicability to Indian FBP is unconfirmed). This is consistent with, and reinforces, wp-085's engineering guidance. It does not prove no such API exists anywhere (private/partner-tier APIs are common and not fully public — several platforms note access is granted "on request" to privileged partners, which could include undocumented FBP endpoints not surfaced by public search). The honest finding is: **publicly, no evidence of an FBP declaration API on any of the eight platforms. Privately/on partner request, unknown — a genuine gap requiring direct vendor outreach, which is outside what web research can establish.**

### If declarations are not exposed by API, what is the normal alternative?

**SOURCED**, consistently across vendors: the ESS (Employee Self-Service) portal is where the employee declares, and the payroll admin can act "on behalf of" the employee (greytHR: "Declare FBP on behalf of an employee"; Paybooks: "How to declare FBP on behalf of the Employees"). Export-to-Excel functionality is explicitly documented for FBP claims (Paybooks help centre snippet: "FBP claims can be viewed and exported in Excel format by clicking on 'Export to Excel'"). This directly supports wp-085's fallback assumption: **the realistic alternative is a scheduled or on-demand CSV/Excel export run by a payroll administrator, not an SFTP feed engineered for a third party**. No vendor documentation found describes an automated SFTP drop specifically for FBP data; SFTP as a mechanism appears in this file only as an inference from wp-085/wp-110's general engineering guidance, not as something independently evidenced for FBP specifically. Flagging this clearly: **the SFTP half of "SFTP/CSV" is an assumption carried over from the pack, not something this research independently confirmed. The CSV/Excel export half is evidenced.**

### File formats and cadence

**GAP for cadence.** No source found states how often such an export would realistically run (monthly, per payroll cycle, on demand only). The declaration itself is an annual event with a possible mid-year revision (Part 1); *consumption* tracking (bill/proof submission) happens continuously through the year per the Allegis document ("any time during the year"). This implies **the underlying data changes continuously but the export mechanism's cadence is not documented anywhere found** — it is realistically "whenever the payroll admin runs the report," which is a manual, on-demand cadence rather than a fixed schedule, but this is DERIVED reasoning, not a sourced cadence figure.

### What fields would such a file realistically carry

**SOURCED**, from actual field names surfaced in vendor help documentation and the primary policy document (not invented — see section 6 for the full schema built from these):
- "Declared So Far" and "Balance (Special Allowance)" (Balance = FBP Cap Amount − FBP Declared), and "Annual Declaration" (= Prorated Declaration + Declared So Far) — Paybooks help centre, FBP declaration article (search-snippet sourced; full page blocked by login redirect, so treat as SOURCED but with reduced confidence — could not verify in full context).
- "Total Considered in payroll," "FBP status (Locked/Released)," "Amount considered in payroll" per component, "Special Allowance balance" — greytHR ESS help article.
- "Max Allotment" per component — greytHR.
- Component-level annual/monthly caps (e.g. meal card Rs 1,100 or Rs 2,200/month, gift vouchers up to Rs 4,999, books Rs 6,000/year, professional development Rs 30,000/year, vehicle running Rs 900–6,000/month by category) — Allegis policy, real numbers from one real company's 2019 policy, cited as an illustration of what a component-level cap table looks like, not as WorkPerks' numbers.

### How is CONSUMED amount tracked today, before any platform like WorkPerks exists?

**SOURCED**: consumption is tracked as **bill/document submission against a declared component**, reconciled by the payroll team, not as a live spend ledger. The Allegis policy requires "actual documents/records/bills/receipts" self-certified by the employee and reviewed by the company, with the company reserving the right to demand more documents to check authenticity (clause 2.3, 2.9). This is a **manual, document-driven, batch-reconciled process**, current as of whenever the payroll team last processed a submission — there is no evidence anywhere of a real-time "consumed" balance visible to anyone before a claim is processed. **DERIVED**: "who holds that number and how current is it" — the payroll/HR team holds it, and it is only as current as the last processed claim batch, which per the Allegis document can be as infrequent as a single January/February lump submission for many employees.

### Does anything write BACK to payroll?

**GAP, direct evidence.** No vendor documentation found describes a write-back API for spend-against-head from a third-party platform. wp-110's own language ("write back spend against head") is stated as a requirement, not evidenced as existing anywhere today. The manual "declare on behalf of employee" admin functions in greytHR and Paybooks show that a **human with admin rights can manually enter data into the payroll system's FBP module** — this is the closest evidenced mechanism to a "write-back," and it is a manual, portal-based action, not an API call. **DERIVED conclusion**: reconciliation between WorkPerks and payroll on spend-against-head is very likely to be a manual or file-based process at launch, consistent with wp-085's overall guidance, with no evidence of an automated write-back path on any platform checked.

---

## 4. Part 3 — failure modes in practice

**Overall finding**: general HRIS/IAM/payroll-reconciliation literature discusses these failure modes extensively and credibly, but almost nothing found is India-specific or carries a concrete number. Treat this whole section as pattern evidence, not quantified evidence.

### How common is a late, incomplete or restated feed?

**GAP for frequency/commonality.** No source quantifies this. General literature describes the failure pattern qualitively: "new hire records missing from the HRIS or payroll on day one" is named as "one indicator of HRIS-payroll integration problems" (generic source, not India-specific). No description found of what a "restated" FBP file specifically looks like (e.g., whether it's a full reissue or a delta correction) — genuinely unknown.

### Employee missing from a feed but still employed (feeds B7)

**SOURCED (generic, not India-specific)**: exception-handling literature recommends explicitly defining behaviour for "retroactive changes, missing data, and rehired employees," and flags that "duplicate profiles are especially risky, as one profile may receive attendance while another receives payroll, creating missing days or duplicate salary records." No India-specific source or frequency figure found. This validates that the *scenario itself* is a known, named class of problem in HRIS integration generally — it does not tell us how often it happens or what a specific Indian payroll vendor does about it.

### Payroll vs HRMS disagreement — which is authoritative (feeds B8)

**SOURCED (generic, not India-specific)**: "The HRIS doesn't need to be perfect, but it must be authoritative — meaning other systems follow its events, not vice versa" (IAM/lifecycle-management literature, discussing identity/access systems generally, not payroll specifically). Separately, reconciliation literature names common causes of headcount mismatch: "timing mismatches... definitional conflicts... Finance including contractors or temporary staff that HR excludes... duplicate employee records." None of this is India-specific, and none directly addresses the payroll-vs-HRMS split that wp-080/B8 is asking about (payroll for entitlement amount, HRMS for cohort/roster). **DERIVED**: the general principle that "one system must be nominated authoritative and the other follows" is well supported abstractly; which system that should be for an Indian flexi context is not answered by any source found and remains a judgement call, exactly as B8's "Answered by: PO" already assumes.

### Realistic staleness window

**GAP.** No source found gives a concrete number for how out of date a monthly-file balance would be in the worst case. The logical worst case (a change happening the day after a monthly file is generated is ~30 days stale before the next file) is **DERIVED arithmetic from an assumed monthly cadence**, not an evidenced cadence — and Part 2 above found no confirmed cadence for FBP-specific exports at all. Do not treat "30 days" as sourced; it is only what monthly cadence would imply if monthly cadence were true, which is itself unconfirmed for FBP data specifically.

### Joiner, mover, leaver propagation speed

**SOURCED (generic, not India/payroll-specific)**: IAM lifecycle-management literature states that "delays in processing can stretch hours or, dangerously, days, creating windows of risk especially for sudden terminations." This is written about access/identity deprovisioning, not payroll/FBP specifically, and carries no India context. **GAP** for anything India-payroll-specific on JML propagation speed into a downstream benefits platform.

---

## 5. Part 4 — the GCC question

This is the weakest-evidenced part of this file, and that itself is the finding.

**What was found, evidenced:**
- India has 2,117 GCCs per the Zinnov-NASSCOM FY2026 landscape report (already in the pack as wp-061, confirmed independently by search: "India now has 2,117 GCCs, employing about 2.3 million professionals"). **SOURCED**, corroborates existing pack data, adds nothing new about payroll vendors.
- India's payroll services market is described as "highly fragmented, with the top five vendors capturing only a limited share of total revenue in 2024" (Mordor Intelligence market report, search-summarised). **SOURCED (market research firm, summary only, not independently verified in full)**.
- Named vendors appearing repeatedly across multiple independent searches as serving large/enterprise/multinational payroll in India: **ADP India, Ramco Systems (Payce), Neeyamo, Excelity Global (now part of Dayforce), Alight Solutions India / NGA HR, Adrenalin, Quess Corp (Monster Payroll), Aon Hewitt India.** These names recur consistently enough across independent sources (a market-report summary, vendor comparison sites, and general search results) that their existence as India-serving enterprise payroll vendors is credible. **SOURCED for existence; NOT sourced for "GCCs specifically use these."**
- Ramco's own blog names a real practice pattern without naming specific client GCCs: "Most successful GCC in payroll models also partner with international payroll providers, using global payroll software to improve coordination and visibility while handling last-mile statutory filings in countries where in-house expertise is limited." This confirms the *shape* of wp-083's hypothesis (a global platform plus a local/international payroll partner for statutory filings) as a pattern the payroll industry itself describes — but it is marketing content from a vendor with an obvious interest in confirming this pattern, and it names no actual GCC as a client.
- Neeyamo documents a real, named integration: "Neeyamo Goes Live with SAP SuccessFactors Employee Central Service Center in Three Countries" (April 2016, per Neeyamo's own press material) and separately offers a "SuccessFactors Connector" for payroll. This is the single most concrete piece of evidence found of a named vendor building an explicit SF-to-local-payroll bridge, which is exactly the architecture wp-083 hypothesises for GCCs. It is not confirmed to involve India or an actual named GCC client, and it is the vendor's own marketing material.

**What was not found, despite direct search:**
- No case study, client reference, procurement report, or GCC's own public statement naming which payroll vendor it actually uses for India statutory/FBP administration.
- No confirmation that any of the named vendors (ADP, Ramco, Neeyamo, Excelity/Dayforce, Alight, Adrenalin) handle FBP-style flexi declarations specifically, as opposed to core statutory payroll (PF, ESI, TDS, professional tax). These are related but distinct functions, and no source distinguishes them for the GCC context.
- Zero direct evidence for or against ADP being the modal answer, beyond it recurring in every generic top-10 vendor list — recurrence in a generic list is not evidence of GCC-specific dominance.

**DERIVED, honestly stated**: wp-083's own framing (GCC runs a global HR system chosen abroad plus a separate local India payroll vendor because Indian statutory deductions don't run cleanly on a US-configured system) is architecturally plausible and echoed, in general terms, by one payroll vendor's own marketing content (Ramco). It is **not independently confirmed by any named GCC, case study, or procurement record found in this research pass.** wp-083 should remain flagged GAP after this research, not be marked resolved. ADP remains an educated guess, no better supported now than before this research, though it is at minimum one of a small consistent shortlist (ADP, Ramco, Neeyamo, Excelity/Dayforce, Alight) rather than an arbitrary single name.

**A methodological note for whoever continues this thread**: "GCC" collides with "Gulf Cooperation Council" in search results. A LinkedIn post that appeared highly relevant to "GCC payroll" during this research turned out to be about payroll transformation in the Gulf states, not Global Capability Centers in India. Future searches on this topic should always pair "GCC" with "India" and ideally "Global Capability Center" spelled out, and results should be checked for this confusion before being cited.

---

## 6. PROPOSED file schema — a realistic flexi feed

**Label: PROPOSED.** Built from field names actually observed in vendor help documentation and one real company's FBP policy (see citations inline), not invented, but never seen as a single unified file from any one vendor — this is a synthesis, not a captured example.

| Field | Evidence for it | Status |
|---|---|---|
| Employee identifier (employee code) | Every HRIS/payroll API reviewed keys records this way; PeopleStrong's API explicitly filters by "Employee Code" | SOURCED (field exists), synthesised into this schema |
| Head/component code (e.g. LTA, meal, books, professional development) | Component names directly from Allegis policy and greytHR/Zoho FBP help docs | SOURCED |
| Max allotment / cap for the head | greytHR: "Max Allotment amount in rupees" ; Paybooks: "FBP Cap Amount" | SOURCED |
| Declared amount (this head, this year) | greytHR: "Total declared and allocated amounts" ; Paybooks: "Declared So Far" | SOURCED |
| Prorated declaration (for mid-year joiners) | Paybooks: "Prorated Declaration" as a named field, used in "Annual Declaration = Prorated Declaration + Declared So Far" | SOURCED (existence of the field), mechanics of the proration itself is a GAP (see Part 1) |
| Consumed/claimed amount (bills processed to date) | DERIVED — no single field name found, but the claim-against-bills process itself is fully documented (Allegis policy clauses 2.3, 2.7) | INFERRED, not directly named in any source as a discrete field |
| Balance (declared minus consumed) | Paybooks: "Balance (Special Allowance)" = FBP Cap Amount − FBP Declared (note: this source's "Balance" appears to mean undeclared cap, not undeclared-minus-unconsumed — the two concepts may be conflated across vendors, a real ambiguity worth flagging) | SOURCED but ambiguous — do not assume this field means what WorkPerks would want it to mean without vendor confirmation |
| FBP status (Locked / Released) | greytHR: "FBP status (Locked or Released)" | SOURCED |
| Effective start date (joining date, for a new joiner) | Allegis policy: claim window "from the date of joining till end of Financial Year" for new joiners | SOURCED (the concept), field name INFERRED |
| Effective end date / financial year end | Universal 31 March | SOURCED |
| Last working day (for a leaver, freeze point) | Allegis policy clause 2.16, explicit | SOURCED |
| Grade/CTC revision effective date | Allegis policy references "Offer Letter or Salary Revision Letter" as the basis for CTC, implying a revision date exists somewhere in payroll records | INFERRED, not seen as a named export field anywhere |
| File/batch as-of timestamp | Not observed in any vendor documentation | INFERRED — required by wp-085's constraint 6 (every balance needs a freshness state), not evidenced as something any payroll vendor actually stamps on an export |

### Sample row (illustrative only, all values invented for format demonstration, not sourced)

```
employee_id, head_code, head_label, cap_amount, prorated_declaration, declared_so_far, annual_declaration, consumed_to_date, balance, fbp_status, joining_date, fy_start, fy_end, last_working_day, as_of_timestamp
E10432, PROF_DEV, "Professional Development", 30000, 30000, 30000, 30000, 12500, 17500, LOCKED, 2024-06-15, 2026-04-01, 2027-03-31, , 2026-08-01T00:00:00+05:30
```

Every column name above traces to a cited source in the table except `consumed_to_date`, `as_of_timestamp`, and `head_code` (a normalisation convenience, not a vendor term) — those three are DERIVED/INFERRED, not observed literally in any source, and are flagged as such rather than presented as confirmed vendor fields.

---

## 7. Decision mapping table

| Decision | What this research found | Status |
|---|---|---|
| B1 — Source of truth for flexi, what happens when feed is silent | No source describes what happens when a feed goes silent. The general HRIS-authority principle ("HRIS must be authoritative, other systems follow") is evidenced but not payroll-specific, and doesn't address silence, only conflicting data. | LEAVE OPEN |
| B2 — Freshness states, what each surface shows | No vendor documents a freshness/as-of concept on any FBP export. The "as_of_timestamp" field in section 6 is an inference driven by wp-085's constraint, not evidence that such a field exists anywhere today. | LEAVE OPEN |
| B3 — Proration for mid-year joiner | Confirmed (Allegis, primary source): the *claim window* is prorated to joining-date→FY-end. NOT confirmed: whether the annual *cap* itself is prorated by month or offered in full. This is a real, named gap, not a guess either way. | PARTLY INFORM |
| B4 — Grade change mid-cycle | Evidence is thin and conflicting: one real company locks the FBP fully for the year regardless of CTC revision; aggregator sources say promotion is commonly (not universally) a revision trigger, applied prospectively. No primary source confirms the prospective-only rule. | PARTLY INFORM |
| B5 — Leaver freeze point | Confirmed (Allegis, primary source, explicit clause): freeze at **last working day**, unclaimed amount becomes taxable income immediately, not deferred to normal FY-end sweep. This is the strongest single finding in this file for group B. | RESOLVE (for flexi; note this is one company's stated policy, offered as strong illustrative evidence, not a universal statutory rule — no statute mandates this specific mechanism) |
| B6 — Restated file that lowers an already-spent amount | No source describes a restated FBP file at all, let alone how a downward restatement is handled. | LEAVE OPEN |
| B7 — Employee missing from feed, still employed | General HRIS literature names this as a known failure class (missing records, duplicate profiles) with no India-specific or frequency evidence. | PARTLY INFORM (confirms the scenario is real and recognised; gives no mechanism or frequency) |
| B8 — Payroll vs HRMS disagreement | General authority principle evidenced abstractly (nominate one system as authoritative); wp-080's specific split (payroll for entitlement, HRMS for cohort) is not confirmed or contradicted by any source — it remains an untested but reasonable design choice. | PARTLY INFORM |
| G1 — Freeze window before year-end sweep | Confirmed as a real, near-universal practice: proof submission has a practical cutoff (commonly January/February per multiple sources, one real company's document corroborating the pattern) before the March payroll close processes unclaimed value as taxable income. Exact number of days before year-end is not standardised anywhere found. | PARTLY INFORM (existence of a freeze window: yes, well evidenced. A specific day-count: no) |
| Q-12 — Realistic batch cadence and file formats; do any platforms expose declarations at all? | Cadence: no source found gives a real cadence for an FBP-specific export (monthly, per-run, on-demand are all unconfirmed guesses). Formats: no standard format found; CSV/Excel export is the evidenced mechanism, not a documented "format spec." Declarations exposed via public API: no platform of the eight checked publicly documents this; SuccessFactors' Global Benefits entity is the one ambiguous near-miss, unconfirmed for India FBP use. | PARTLY INFORM (the "assume no public API" half of Q-12 is now well evidenced; the cadence/format half remains open) |

---

## 8. What remains unknown

- Whether the annual flexi cap is prorated by month for a mid-year joiner, or offered in full from the joining date (B3). One real policy confirms the *claim window* is prorated; the *cap* proration mechanic itself is unconfirmed either way.
- Any concrete cadence for how often a payroll admin would realistically run/export an FBP file — monthly, per payroll cycle, or purely on demand. No source states this.
- Whether any of the eight platforms studied expose FBP/flexi declarations through a **private or partner-tier** API not visible in public developer documentation. Public search cannot resolve this; it requires direct vendor outreach (a named next step, not something this research pass could complete).
- Whether SAP SuccessFactors' "Global Benefits" OData entity is ever actually used by an Indian employer to carry FBP-style tax-linked components, or whether it is exclusively used for the US-style voluntary benefits (medical/dental/life) it is documented around elsewhere.
- Which India payroll vendor(s) GCCs actually use in practice. This is wp-083's original P1 gap and it is **still a gap** after this research pass — the shortlist of plausible names (ADP, Ramco, Neeyamo, Excelity/Dayforce, Alight/NGA HR, Adrenalin) is somewhat better evidenced as "these are the enterprise-serving India payroll vendors that exist," but none is confirmed as GCC-preferred specifically.
- What a restated (corrected/reissued) payroll file actually looks like in practice — full reissue vs. delta correction — and how common restatement is. No source addresses this at all.
- Any concrete figure for staleness, propagation lag for joiner/mover/leaver events into a downstream benefits platform, or frequency of late/incomplete feeds, in an Indian payroll context specifically. All general-HRIS literature found is not India-specific and carries no numbers.
- Whether a write-back path (spend-against-head reported back into a payroll system) exists anywhere today, even manually, beyond the "declare on behalf of employee" admin function that exists for the declaration side. No evidence of an equivalent for reporting consumption back in.
- What proportion of Indian employers lock FBP for the full year with zero mid-year changes, versus what proportion allow a defined revision window. One data point exists on each side; no aggregate figure exists anywhere found.

---

**Primary source read in full for this report**: Allegis Services (India) Private Limited, *Flexible Benefit Plan and Policy*, Policy Number ASI INDIA/HR-0001, Version 1.0, effective 1 April 2019. Retrieved from https://allegis.ramcocloud.com/RVW/DOCUMENT/HELP/ASI%20Flexible%20Benefit%20Plan%20Policy.PDF — a real, dated, named-company HR policy document, the single strongest piece of primary evidence in this file. Flagged as one company's 2019 policy: illustrative of real practice, not a norm-setting or statistically representative source.
