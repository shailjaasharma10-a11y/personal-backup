# Research Pack — Employee Life Platform

**What this is.** Everything we found, in one place, short enough to read before a meeting. Four parts: market, competitors, employees, takeaways.

**How to read the tags.** `[SOURCED]` published by a named party · `[DERIVED]` our arithmetic on sourced inputs · `[VENDOR CLAIM]` unaudited marketing number · `[ASSUMPTION]` a bet, not a finding · `[GAP]` we looked and it does not exist.

**One rule.** A number without its caveat is a different and weaker claim. Caveats travel with numbers into every deck.

**Source base.** 12 evidence files, ~660KB of sourced research; 15 narrative sections; two annexes; the strategy spine. Research current to 24 July 2026.

---

## Read this first — what is still open

Seven things are unresolved inside our own material. They are decisions, not typos. Nothing customer-facing should ship before they close.

| # | Open question | Why it matters | Who closes it |
|---|---|---|---|
| 1 | **Is an employer-funded credit taxable in the employee's hands?** Rule 15(5) Table IV Sl.4 (gift/voucher, nil below ₹15,000) or Sl.9 (residual, fully taxable)? Rule 15 is four months old — no case law, no CBDT circular, no AAR ruling. | If Sl.9: delivering ₹10,000 of net value costs the employer ₹14,535 at the 31.2% slab, ₹12,626 at 20.8% [DERIVED]. That is the number the CFO runs. Working assumption is **Sl.9, taxable, until counsel says otherwise**. | Tax counsel — stage-1 gate |
| 2 | **Which exemption head carries the weekly fitness claim?** Sl.4 (gift) or Sl.6 (uniform health-club facility, no monetary ceiling)? They are alternatives, not stackable. | Sl.6 rests on an assumption with **no legal authority behind it** — that uniformity "within a defined class" (a grade band) counts. If it fails, uniformity must be across all employees, which kills the tier-modulated attribution mechanic. | Tax counsel |
| 3 | **The cap: ₹15,000 or ₹5,000?** Both are in our pack. One reading has ₹15,000 under the 2026 rules (software cap ₹14,999 — the statute says "below ₹15,000", so exactly ₹15,000 voids it). Another has ₹5,000 under the old Rule 3(7)(iv), with the *entire* allocation taxable on breach, not just the excess. | Every wallet figure downstream depends on it. | Tax counsel |
| 4 | **Is the credit a prepaid payment instrument?** Draft RBI PPI Directions (22 Apr 2026, comments closed 22 May, **not final**) keep the closed-system exemption only for entities "other than a marketplace." | If it lands as drafted: PPI authorisation, ₹5 Cr net worth at application rising to ₹15 Cr by year three, bank escrow, KYC, RBI supervision, ombudsman. Mitigation on record: build an **entitlement ledger**, not a stored-value wallet — and retire the words "credits" and "wallet" from contracts and copy. The words create the risk, not the design. | RBI counsel — stage-1 gate |
| 5 | **The wedge category — the pack gives three answers.** (a) Weekly fitness, the only category clearing unit economics inside the weekly band. (b) The annual health screening, already budgeted under the uncapped group-health line. (c) Events and races, the strongest attribution per rupee. | These imply different supply builds, different first hires and different first contracts. | Us |
| 6 | **Take rate: 12% blended on flow, or 27.6% gross margin?** Competing claims about the same rupee at the same stage-3 client. | Plan currently uses the conservative 10–15% agency basis pending auditor sign-off. | Auditor + counsel |
| 7 | **Is the flex wallet a route or a trap?** It is funded from the **employee's own CTC**, not employer opex. Selling into the FBP line needs no new employer budget — and destroys employer attribution. | Revenue and attribution point in opposite directions. Must be resolved explicitly, not treated as one more entitlement configuration. | Us |

**One factual correction to carry forward:** the meal exemption went ₹50 → ₹200, which is **4×, not "tripled."** The "tripled" phrasing is in our material and is wrong.

---

# Part 1 — Market insights

## 1.1 Tax decides the product shape

This is the single biggest driver. Not a footnote — an architecture constraint.

**What changed, 1 April 2026** (Income-tax Rules 2026, notified 20 Mar 2026, G.S.R. 198(E)) [SOURCED]:

| Head | Old | New | Change |
|---|---|---|---|
| Meal vouchers | ₹50/meal | ₹200/meal | 4× |
| Gifts / vouchers | ₹5,000/yr | ₹15,000/yr | 3× |
| Children's education | ₹100/mo | ₹3,000/child/mo | 30× |
| Hostel | ₹300/mo | ₹9,000/mo | 30× |
| Medical-treatment loan | ₹20,000 | ₹2,00,000 | 10× |

All now valid under **both** regimes. Previously new-regime employees got nothing.

*Caveat that travels with all of these: rupee amounts are consistent across five independent secondary sources including CA and Deloitte partner quotes. The gazette text itself was not retrieved. Sub-clause numbering is indicative only.*

**What that leaves us with.** Only three tax-free instruments exist for an employee-experience platform:

1. Meal/food vouchers — eating joints only, ≤₹200/meal. Max ₹1,05,600/yr [DERIVED; the 2 meals × 22 days × 12 months convention is industry practice, not statute].
2. Gifts/vouchers/tokens below ₹15,000 aggregate p.a.
3. Health-club/sports facilities **provided uniformly to all employees**, employer-contracted, documented.

Everything else lands on Sl.9 — arm's-length cost to employer, fully taxable.

**The five constraints that follow:**

- **No category exemption exists** for fitness, therapy, nutrition, travel, treks, events or coaching [SOURCED]. A meal-and-fuel wallet competitor plays inside ₹1.20 lakh/employee/year of tax-free headroom. We play inside ₹15,000. That is an **8× structural disadvantage** — ceiling-to-ceiling, not observed spend.
- **Travel is the most tax-hostile category we have.** Employer-funded travel and holidays (Sl.2) are taxed at actual employer expenditure with **no de-minimis** [SOURCED]. The most emotionally resonant category is the one we cannot fund. Travel is a sacrificed category — do not lead with it.
- **Tax law rewards uniformity and punishes personalisation.** Gym (Sl.6) is nil-perquisite only if uniform; an individual membership bought for one employee is fully taxable [SOURCED]. Our defining mechanic is a personalised weekly claim. This is the exposed case, and the resolution — uniform entitlement, individual redemption — has no legal authority behind it yet.
- **Group health is the only uncapped exemption** (s.17(2)(c), both regimes) [SOURCED]. That is why India's benefits market is insurance-shaped. Capital flows down the tax gradient. We are choosing not to walk through that door.
- **Tax-efficiency selling only works above ~₹12.75 lakh gross salary** [DERIVED]. Below the ₹12,00,000 s.156(2) rebate threshold plus ₹75,000 standard deduction, an employee owes zero tax under the default regime, so an exempt benefit is worth exactly ₹0 in cash to them. Cash value of the meal exemption by slab: nil ₹0 · 15% ₹16,474 · 20% ₹21,965 · 30% ₹32,947 · 30% + 25% surcharge ₹41,184.

**GST, two ways it bites.**

- **GST 2.0** (22 Sep 2025, PIB / 56th GST Council) moved gyms, yoga studios and salons (SAC 99972) from 18% *with* ITC to 5% *without* ITC [SOURCED]. Suppliers can no longer credit GST on our commission invoice — so a 25% commission **feels like 29.5%** to them. Supplier-felt cost runs 17.7–29.5% against a 15–25% headline [DERIVED].
- **ITC on benefit spend is largely blocked** by CGST s.17(5)(b) — gyms, health services, food/catering, group health and life insurance, employee vacation travel are all enumerated [SOURCED]. Effectively an ~18% price increase on our launch category. Only the technology/administration fee survives, and only if invoiced separately from pass-through benefit value. *Conflict: one reader grades this A (statute), another grades it C (the CBIC circular could not be verified — TLS error). **Do not price fitness until this closes.***

**Three more regulatory facts worth knowing:**

- **Breakage is GST-free.** CBIC Circular 243/37/2024-GST (31 Dec 2024) ¶6.3: unredeemed voucher value attracts no GST, no underlying supply [SOURCED]. Zero COGS, zero fulfilment, zero tax — the most profitable rupee in the category. We refuse it (see Part 4).
- **Wellbeing spend cannot be booked as CSR.** Companies (CSR Policy) Amendment Rules 2021, Rule 2(1)(d)(iv) excludes "activities benefitting employees of the company" by name [SOURCED]. Correct framing is a deductible business expense under s.34(1). Drop any CSR angle.
- **SEBI BRSR Core hands us a buyer.** Attribute 5 requires listed companies to report wellbeing spend as a % of revenue, substantiated by amount billed and invoices, explicitly including access to mental health, externally assured [SOURCED, July 2023, Grade A]. Glide path: top 150 FY2023-24 → top 250 FY2024-25 → top 500 FY2025-26 → **top 1,000 FY2026-27** [Grade C — post-July-2023 SEBI amendments to assurance rules not verified]. Roughly 65% of Indian orgs cannot produce the artefact their own regulator requires. **This is a compliance wedge, not an experience wedge — and it is the cheapest door we have.**
- **DPDP Rules 2025** (notified 14 Nov 2025): preliminary requirements from Nov 2026, full compliance by 13 May 2027 [SOURCED, Grade A]. Every enterprise deal through May 2027 carries a DPO workstream — it lengthens the cycle, and it is a wedge against incumbents built before the Rules existed.
- **Labour Codes** (effective 21 Nov 2025) cut against us: the uniform wage definition raises statutory PF and gratuity costs inside a fixed CTC, which can **shrink the discretionary pool we depend on** in FY27. State this alongside the opportunity, not instead of it.

## 1.2 How big it is, and why subscription pricing caps us

| Pool | Size | What it is |
|---|---|---|
| **Employer discretionary** — wellness, R&R, gifting, engagement software | **₹40,000 Cr** (range ₹35,000–46,000 Cr) [DERIVED] | Existing approved budget. **Our target.** |
| Flexi / meal envelope | ₹2,06,990 Cr [DERIVED] | Redirected **employee** salary. **Never sum into TAM.** |
| Group health premium | ₹61,435 Cr [SOURCED, IRDAI AR 2024-25] | 52.3% of all health premium, +9% YoY. Out of scope. |
| India engagement **software** | **₹932 Cr** [SOURCED, IMARC 2025] | **43× smaller** than the pool it orchestrates — ~2.3% of it. |

**The 43× gap is the central commercial fact.** A subscription-priced model prices into ₹932 Cr, not the ₹40,000 Cr flow it moves. Revenue must come from a fee on flow.

**But — and this is the correction that matters — flow volume alone earns nothing.** Advantage Club runs ₹297 Cr of voucher revenue against ₹299 Cr of voucher procurement: roughly **0% gross margin** [SOURCED, ROC filings]. Voucher resale is zero-margin pass-through. Only **fulfilled experiences booked against contracted supplier inventory** carry a spread. Argue this on margin, never on market size. Presenting the 43× gap as sufficient justification is a critical error.

**Two holes in the ₹40,000 Cr, both unquantifiable** [SOURCED]: IMARC reports **56% of wellness delivery is onsite** — non-discretionary, non-redirectable. And an unknown share of "gifting" is client/channel gifting, not employee gifting. L&D and offsites are entirely unsized [GAP].

**The base.** 43,868 establishments, 1.96 crore employees in 100+ headcount bands [DERIVED, QES 2021]. *Caveats: five years stale, nine sectors only, counts establishments not companies — it overstates sellable logos by an unknown multiple.* White-collar headcount ≈ 72.5 lakh (1.96 Cr × 37.0% graduate-and-above), explicitly a conservative floor; a true upper bound of 1.0–1.2 crore is possible but unproven.

**Tier split** [DERIVED, QES 2021]: a free tier up to 100 employees gives away **91.7% of establishments but only 36.9% of employment**. Paid tiers address 8.3% of establishments and **63.1% of formal employment**. That is deliberate funnel design, not lost revenue. *Conflict in our own pack: elsewhere the free Starter tier is listed among things deliberately sacrificed, judged a weak conversion engine.*

**The tax-headroom expansion is real but does not mean what it looks like.** Tax-free gift capacity across the 1.96 Cr base rose from ₹9,801 Cr to **₹29,402 Cr** on 1 April 2026 — a ₹19,601 Cr expansion [DERIVED]. But observed gifting is only **₹700–1,100 per employee per year** on like-for-like scope, well under even the old ₹5,000 ceiling. **The binding constraint is budget, not tax headroom.** *The earlier figure of ~₹10,000/employee moving tax-free is formally withdrawn — numerator and denominator covered different populations.*

**SAM and SOM.** Paid tiers = **₹7,000–12,000 Cr/yr of redirectable flow** (planning band; raw range ₹5,800–13,700 Cr) [ASSUMPTION on per-head spend, arithmetic DERIVED]. Revenue SAM on the conservative 10–15% agency basis = ₹700–1,800 Cr; on a 27.6% principal basis = ₹1,600–3,780 Cr. **Plan on the lower band, disclose the upper.** Beachhead (1,000–10,000-employee IT/GCC/BFSI, four metros) = ₹1,350–1,690 Cr of flow.

Year-3 SOM at ₹380 Cr of flow across 460 employers and 380,000 employees would be **4.2% of Pluxee's India book, 13.0% of Zaggle's, 23.0% of Vantage Circle's research base and 30.7% of cult.fit's corporate book** [DERIVED]. That is demanding against the two closest comparators. *A revised SOM re-bases to 150 clients × 2,500 employees at ₹6,500/employee of mature flow — ₹10,000 is a ceiling case only.*

**The share-of-wallet assumption to watch:** a fully-laddered stage-3 client is ₹10,350/employee/year against a redirectable band of ₹8,000–15,000 for white-collar (midpoint ₹10,000). The base case therefore assumes capturing **roughly all** redirectable spend from a standing start.

## 1.3 Money buys enrolment. It does not buy the habit.

This is the finding that constrains the product more than any other.

**Wellhub's price-to-enrolment table** is the only price-to-outcome dataset in the category [SOURCED]:

| Employer spend | Enrolment |
|---|---|
| ~$1 PEPM | 13–35% |
| ~$10 PEPM | 30–60% |
| ~$50 PEPM | 50–80% |

A 50× spend increase moves the midpoint from ~24% to ~65%, with **no product term in the equation**. *Caveat: "average enrolment" is calculated for enterprise clients; pricing varies by org size and package.*

**Then look inside Wellhub's own book.** 20m+ employees with access against 5m+ "engaging regularly" (Dec 2025) = **~25% of eligible** [DERIVED] — the *bottom* of the mid-tier band, not the 65% midpoint. Money bought the door, not the habit. *Caveat: blended-book estimate, likely skewed to entry/mid pricing.*

**And zero price is infinite subsidy.** Plum gives telehealth away free and gets **6%** [DERIVED from Plum's own methodology] — the theoretical right-hand end of the band, producing the category's worst engagement number.

**The counterexample the band cannot explain.** YuLife's FCA fair-value filing — the only engagement number in our entire base produced under a regulatory obligation where overstatement inflates a defensible cost line — reports **70%+ install, 30%+ monthly active**, funded by reward value of only **£3–7 per employee per month** [SOURCED]. Small money, hard mechanics, regulator-grade engagement. *Its own marketing claims "1 in 2 engage daily" — that is a DAU/MAU stickiness ratio among actives; true daily active is ~15–17% of enrolled, roughly a third of what the headline implies [DERIVED].*

**Same vendor, same buyers, same budget, order-of-magnitude difference.** Inside Vantage Circle's own estate: time-boxed social challenges report **59% engagement at Tata Motors and 88% at IBS Software** [VENDOR CLAIM — "engagement" undefined, almost certainly challenge participation], while the always-on discount catalogue records **fewer than one offer availed per registered user, ever** [DERIVED]. The variable is a reason to act now, not money.

> **The law of the category: credit density sets the ceiling on how many employees cross the threshold. Design determines what fraction of that ceiling ever comes back. The two are multiplicative, not substitutable — and the second is currently set near one across the entire market.**

**Our planning band, self-imposed:** 60–70% activation, 25–35% monthly active, 30–40% weekly claim rate among activated employees [ASSUMPTION — no Indian benchmark exists]. Anything above ~40% sustained MAU is claiming to beat YuLife's regulatory disclosure and needs to say how.

## 1.4 The money model

| Company | What it earns | What it tells us |
|---|---|---|
| **Advantage Club** FY23 [SOURCED, ROC via Entrackr] | Operating revenue ₹323 Cr (+93.4%). Voucher sales ₹297 Cr = 91.5% of revenue. Voucher procurement ₹299 Cr = 92% of expenses. EBITDA −0.3%, ROCE −20%. | The voucher line is ~zero gross margin. The real business is the ~₹26 Cr remainder. 92% of topline is pass-through GMV — **do not read it as a large SaaS competitor.** |
| **Zaggle** FY25 [Grade B/C, not independently audited] | Total revenue ₹1,302.65 Cr (+68%). Platform/SaaS fee **₹36.27 Cr = 2.78%**. ≈₹1.05 lakh per client per year; ≈₹110 per employee per year realised. | **Indian employers do not pay meaningful per-seat software fees.** *Figures conflict slightly across readers (₹1,330.5 Cr total income / ₹87.9 Cr PAT in one reading). It is the only India-listed audited comparator — worth a proper follow-up.* |
| **Vantage Circle** FY24 [SOURCED, secondary via Tracxn] | ₹413 Cr revenue, ~USD 350K raised across three rounds, ~262 staff. | Bootstrapped. Cannot fund a supply build. *Third-party estimates of $24.1M and "$201M in 2026" are mutually inconsistent and rejected.* |
| **Plum** [SOURCED] | ₹70 Cr FY25 ÷ 600,000 lives ≈ ₹1,167 per covered life. **93.08% of FY24 revenue is insurance brokerage.** | It gives software away free because commission pays for it. A meaningful per-employee fee competes against free. |
| **Reward Gateway** at acquisition [VENDOR CLAIM] | £95m revenue, £45m EBITDA, **47% margin**, 20× EV/EBITDA, £1.15bn EV (Edenred, May 2023). | **Never benchmark us on this.** That margin exists because it fulfils nothing — no capacity management, no SLA, no safety standard. |

**Price anchors, all of them.** ~₹200–210/employee/year (Vantage Circle "Grow", USD 200/month for ≤1,000 employees) [SOURCED, archived Dec 2023 FAQ — **the only hard published price anchor in the category**] and ~₹110/employee/year realised (Zaggle) [DERIVED]. Both incumbents' pricing pages now resolve to "book a demo." On top of the ₹200 floor: a one-time setup cost applies, contracts are one year or above, and "pricing upon renewal might vary" — **no renewal price protection**.

UK anchors for reference only, never presented as Indian: Reward Gateway £8 PEPM (£6 annual) + £1 EAP, capped at 100 employees before an unpriced enterprise tier = £72–96/employee/year. Public-procurement contract totals imply enterprise pricing materially *below* SMB list. The India-vs-UK gap is 34–96× depending on anchor [DERIVED].

**The perks-directory arithmetic, which is the whole indictment.** Perkbox: an employer pays ~£86/employee/year (one named UK SME) against ~£6.95/employee/year of average employee saving (£27,788,775 ÷ 4m employees) — roughly **12×** [DERIVED; the two figures may use different denominators, but Perkbox presents them side by side as its own proof]. Reward Gateway triangulates independently: £1.2bn GMV ÷ 6m users ≈ £200 spent per user per year at a 5–10% blended discount ≈ **£10–20 saved** per user per year [DERIVED].

**Our own planned economics, and how assumption-heavy they are.** Supplier take rate 15–25% [ASSUMPTION — explicitly called *"the largest unsourced input in this document"*]. Blended stage-3 delivery margin 27.6% [DERIVED], made of Rail A Programmes at 29% [ASSUMPTION, 57% sourced] and Rail B weekly claims at 16% (₹180 billed against ₹151 weighted supplier cost) [ASSUMPTION].

Illustrative: a ₹6,000 wallet at a 35% claim rate = ~₹2,100 of employer spend per employee per year; at 25% fulfilment margin that is ~₹525 of gross profit plus ~₹350 subscription = **₹850–900 per employee per year before the cost of the engagement machine** [ASSUMPTION, labelled illustrative]. This is a volume business.

## 1.5 Supply is thin and metro-concentrated

**Fitness** [SOURCED, Deloitte India × HFA, Sep 2025]: ₹16,200 Cr (2024) → ₹37,700 Cr (2030), 15% CAGR. 46,500 → 65,500 facilities. 12.3m → 23.2m members. Penetration 0.8% → 1.7%. *Excludes free public, hotel and corporate gyms.*

- By tier: Value 37,200 centres / 9.6m members / ARPU ₹781/mo · Premium 5,400 / 2.2m / ₹2,311 · Boutique 3,900 / 0.5m / ₹1,833. *Revenue definition includes personal training, so ARPU sits above pure membership fee.*
- **~27% of organised supply (12,708 of 46,500) already sits inside FITPASS (12,000+) or Cult.fit (708)** [DERIVED]. Non-exclusive listings, so it is a competitive-position problem, not an access problem — but **we arrive third or fourth to fitness supply, not first.**
- **Geography:** top 10 cities = 56% of revenue on 31% of centres. Rest of India = 44% of revenue on 69% of centres. Top-10 ARPU ₹17,843/yr vs ₹10,000 elsewhere — **a rupee buys 1.78× more gym in Nagpur than in Mumbai** [DERIVED]. *This is why entitlements must be denominated in rupees, never units.*
- **Cult.fit draws 90.44% of fitness services revenue from four cities**, up from 85.5% two years earlier, across 708 centres in 77 cities, at only 4–6% national share, after $714m and eleven years [SOURCED, DRHP]. *That is a disclosed risk factor. It is also the entire basis for a four-city launch.*

**Mental health is the binding constraint.** Practo bookable-practitioner density, scraped 24 Jul 2026 (a proxy for digitally-discoverable supply, **not a census**): **Delhi 151 psychologists against Bhubaneswar 2 and Nagpur 6** — 75× and 25× gaps. Seven metros hold 85.3% of psychologist listings, 72.7% of psychiatrist, 63.4% of dietitian [DERIVED].

Median fees: psychologist **₹1,500** (n=147, p25 ₹1,100, p75 ₹2,000) · psychiatrist ₹1,000 (n=165) · dietitian ₹900 (n=150). Metro premium: psychiatrist 1.88×, dietitian 1.67×, psychologist 1.13× — the scarcest supply prices closest to parity.

National context: treatment gap 70–92%; 3,800 psychiatrists against a recommended 11,500; 0.3 per 100,000 vs 6 in high-income countries [SOURCED, NMHS 2015-16 — *dated; establishes the shape of the constraint, not current magnitude*]. **Do not use either psychologist-density figure — 0.07 and 1.5 per 100,000 are both in the record and disagree by an order of magnitude** [GAP].

> **"You cannot procure your way out of a national practitioner shortage."** Mental health is a bet, not an answered problem. Fitness is procurable; this is not.

**The rest of the shelf:**

- **Diagnostics** already runs at **51–74% off stated MRP permanently** on labs' own sites (Metropolis TruHealth, fetched 24 Jul 2026) [SOURCED]. "MRP" is a marketing construct — a corporate discount on a health check is a discount on a fictitious anchor an employee can verify in 30 seconds. Credible value props are only: the employer pays directly, at-home logistics, or genuinely below-D2C bulk rates.
- **Races are the cheapest emotional payload we have.** Marathon entries ₹350–900 (NEB Sports 2026-27 calendar; Wipro Bengaluru Marathon ₹900) [SOURCED]. 100 employees into a marathon ≈ ₹90,000 against ≈ ₹17.7 lakh for a Hampta Pass trek [DERIVED]. **And corporate money in running is already sponsorship** — Wipro, UST and Tata Mumbai Marathon are corporate-titled — which is a *stronger* attribution mechanism than a booking flow.
- **Treks carry live liability.** Indiahikes: Hampta Pass ₹12,950 + 5% GST, Dayara Bugyal ₹11,950 + 5% GST, with explicit published risk language on evacuation difficulty and limited medical access [SOURCED]. Highest liability, lowest participation per rupee.
- **Childcare is the only category with a statutory purchase obligation** — Maternity Benefit Act, crèche mandated for 50+ employee organisations [SOURCED via Footprints' corporate page; **the underlying s.11A statutory text was not fetched — verify the section number before citing**]. Footprints: 232 centres, 30 cities, 63,651 cumulative parents, 110+ corporate partners, adult:child ratios 1:5/1:8/1:10, live CCTV. **Monthly fee is gated behind lead capture on every path — daycare is currently unpriceable** [GAP]. Its corporate-page stats (60% maternity attrition, 150–200% replacement cost, 40% retention uplift) are unattributed marketing — do not use.
- **Nutrition is the natural national-coverage wedge** — most evenly distributed professional service, remotely deliverable, cheapest median (₹900) [DERIVED].

**The spread that breaks flat wallets.** Catalogue unit prices run **₹350 to ₹17,688 — a 50× spread** [DERIVED]. Within wellness alone, ₹781 to ₹10,000 is 12.8×. A flat uncapped wallet gets spent at the cheap end or hoarded toward one expensive item and abandoned. **Category-capped or category-matched entitlements are the structural fix, not a bigger flat wallet.**

## 1.6 The buyer and the calendar

- **The CHRO owns it** in 62% of Indian organisations; ~20% has escalated to CEO, board or comp committee [SOURCED, People Matters × Truworth, 300+ Indian orgs, Jan 2026].
- **This is a displacement sale.** 70%+ of Indian orgs increased wellbeing budgets, yet only **14% achieved high engagement** — a 56-point gap. 71% cite capacity constraints on execution; 52% cite low value perception; **under 20% report high participation in fitness and lifestyle programmes** [SOURCED, same study]. The money is already committed and already failing.
- **The buyer has no hands.** Indian HR ratios: 4.43 staff per 100 employees at 101–250 headcount, 1.34 per 100 at 1,001–9,999 [SOURCED, greytHR, 10,000+ companies, 1.8M+ employees]. A 10,000-employee company has ~134 HR staff. *The 251–1,000 band is not published, so any 500-employee figure is a range.*
- Only ~35% run an integrated wellbeing dashboard beyond participation metrics; only 11% use predictive analytics [SOURCED].
- **The window is October–January** for an April start — fiscal year 1 April–31 March, with December data collection → Jan/Feb presentations → March approval [SOURCED, HRKatha, named CHROs — *Grade C, single named case, four years old*]. A proposal reaching the CHRO in February competes for an already-decided budget. Only a monthly incremental-approval path allows mid-year deals.
- **Budget share, weak evidence:** wellness 4–9% and engagement 10–12% of the Indian HR budget [SOURCED, HRKatha Dec 2022 — trade press, four years old, self-reported]. *Our two readers disagree on the sample — one says five named companies, another says n=2 with the engagement range being n=1. Indicative at best.*
- **Sales cycle:** enterprise ($250K+ ACV) 18.3 months awareness→signature; mid-market 12–15; SMB 6–9. Buying committee **7.2 stakeholders**, 4.7 vendors evaluated, **73% of deals stall during validation**. **89% of HR-tech deals involve both legal counsel and a data-privacy officer**, against 34% for general B2B software [SOURCED, Starr Conspiracy 2025 — *247 deals, 67% enterprise, **78% North American**. Directional only.*]. **No India-specific sales-cycle benchmark exists** [GAP].

**"Why now" — the honest version.** The 1 April 2026 tax change is the trigger, but **the FY2026-27 CTC re-cut it forced has already largely happened. We are late for it.** Two arguments survive: FY2027-28 planning opens **October 2026**, the first cycle in which the ₹15,000 gift head is a deliberate design choice rather than a March surprise; and a mid-year pilot fits inside delegated approval without waiting for a planning cycle. Also concede that CTC restructuring concerns salary-structured heads, not the employer-funded gift head this product uses — the urgency is borrowed from an adjacent workstream.

## 1.7 Do not use these

**Banned figures:**
- **India MICE/offsites market sizes** — estimates span six orders of magnitude across sources. Irreconcilable. Not even for triangulation.
- **"$351bn / 9% of India GDP" engagement loss** — unverifiable, likely a corrupted restatement of Gallup's global number.
- **ONDC transaction figures** — four incompatible sources.
- **"cultpass corp = ₹250/employee/month"** — traces only to AI-generated blog content. Cult.fit corporate pricing is not disclosed anywhere, including the DRHP.
- **₹11,673 top-down corporate-wellness-per-employee** — ceiling check only, never a planning number. (Defensible planning band is ₹3,000–8,000/yr [VENDOR CLAIM, low confidence].)
- **Both psychologist-density figures** (0.07 and 1.5 per 100,000).
- **Indian attrition cost-of-replacement studies** — none exist; only US/UK-derived 50–200% ranges.

**Banned sources, in any form:** checkthat.ai (AI-generated), growjo.com, getlatka.com.

**Do not run the retention/attrition pitch.** India all-industry attrition is **falling** — 18.7% (2023) → 17.7% (2024) → **16.2% (2025)** [SOURCED, Aon, 1,400+ orgs]. IT top-five attrition is ~12.3–14.2% in Q3 FY26 against a ~23–25% FY22 peak. A "retention crisis" framing is factually wrong in 2026.

**Never sum the ₹2,06,990 Cr flexi envelope into TAM** — it is redirected employee salary, not employer budget.

**The four load-bearing numbers we do not have** — each flexes every downstream scenario:

1. **Indian enterprise engagement/events/gifting spend per employee.** No public benchmark exists anywhere in the record. Every price, wallet and Programme figure — the ₹2,000/employee Programme, the ₹10 lakh 500-person cohort — is an unvalidated assumption until Bajaj's own book or a purchased Mercer/Aon/WTW dataset closes it. **This is the largest gross-profit line in the model and task one of the pilot.**
2. **Aggregator take rates in any Indian category.** Nothing in the entire evidence base supports a take-rate assumption. The 15–25% plan is the largest unsourced input we have.
3. **Churn, retention or NRR for any Indian perks/engagement/wellness vendor.** Called *"the single most valuable missing number for the investment case."* PitchBook paywalled; no vendor discloses.
4. **Bajaj's own corporate client base** — count, headcount, buying centre. The primary claimed tailwind, and we have no figure for it.

Also missing: any published utilisation figure for corporate-funded fitness cohorts **anywhere in the world**; Footprints' daycare fee; an Indian sales-cycle benchmark.

**Verification queue before anything customer-facing:** Income-tax Rules 2026 sub-clause numbering · Sl.4 vs Sl.9 [counsel] · Maternity Benefit Act s.11A section number · the CBIC ITC-block circular (Grade C, TLS error) · current GST rate on group insurance (under active review) · post-July-2023 SEBI amendments to BRSR assurance · final vs draft status of the RBI PPI Directions [counsel].

---

# Part 2 — Competitors

## 2.1 Nobody in the category can prove usage

**Not one of ten platforms across three continents publishes repeat usage as a share of the employer-funded eligible base** [SOURCED absence]. No MAU against eligible headcount, no 90-day repeat, no 12-month cohort retention. What they publish instead: activation, registrations, points redeemed, cumulative lifetime counts, and finance ratios wearing engagement labels.

Where you can reconstruct it, it is dire:

| Vendor | Their headline | What it actually is |
|---|---|---|
| **Perkbox** | "89% best-in-class activation rate" — defined nowhere | £27,788,775 saved ÷ ~4m employees = **£6.95 per employee per year**. 106,938 recognitions/year = **0.027 per employee** — one send per 37 employees, annually [DERIVED, medium confidence — denominator likely a subset]. No MAU/DAU figure exists anywhere. |
| **Vantage Circle** | 3.2m+ users, 700+ clients | 2.3m+ offers availed against 3.2m+ users = **fewer than one offer availed per registered user, cumulatively, across the platform's entire life** [DERIVED]. ~310,000 Android installs against 3.2m claimed users = **under 10%**; app had shipped no update in ~2 years at snapshot. |
| **Advantage Club** | **"95% utilization rate"** | Points redeemed ÷ points **allocated** — the inverse of breakage, manufactured by expiry. A company hits 95% with only 20% of employees redeeming if points expire and concentrate on high performers. ~620–671K Android installs against 16m claimed users ≈ **4%**. *User claims are internally inconsistent over time: 4M (Mar 2024) → 15M+ → 16M+ → 5M+ (SoftwareSuggest). 16M over 1,200 clients implies ~13,300 employees per client — not credible.* |
| **Reward Gateway** | M&S: 72% registered, "actively using every day" | **4,637 SmartTech orders across 85,000+ employees = 5.5% who actually transacted** [DERIVED]. That gap is the category's real utilisation story. App: 1.4m *lifetime* installs against 10m+ claimed reach ≈ 25–30% at most. |
| **Plum** | 100,000+ telehealth consultations | = **6% of its user base**; ~36,000 of ~600,000 users at ~2.8 consults each, so **94% of covered lives used no telehealth** [DERIVED from Plum's own methodology]. Also: only 20% of employers offer health screenings and only **38% participate when offered** — 62% skip a free, unambiguously good benefit. |
| **Wellhub** | 20m+ eligible, 1bn cumulative check-ins | 5m+ "engaging regularly" = **~25%** [DERIVED] — the category ceiling, not the average. "Check-in" counts an app-open, a sleep log and an hour of training identically. "Regularly" is defined nowhere. |
| **YuLife** | "1 in 2 engage daily" (marketing) | FCA fair-value filing: **70%+ install, 30%+ MAU, ~15% daily active** [DERIVED] — the only regulator-grade number in the base. *Measured against an insured base, not an employer-attributed one.* |
| **Cult.fit** | 987,020 paid members | 4.31m monthly sessions ÷ 987,020 = **4.4 sessions/member/month**, about weekly. Retention 40.85% (FY24) → **50.88% (FY26)** [SOURCED, DRHP]. *Self-selected consumers paying ~₹800–1,000/month — this is a **ceiling** for an employer-funded cohort, not a floor.* |
| **Cobee** (Pluxee-owned) | Near-100% MAU, 10 redemptions/month | [VENDOR CLAIM, unaudited] Best proxy ceiling for a high-frequency wallet — **and it earns zero employer emotional attribution.** It is attached to lunch. |
| **ClassPass** | 85% say the benefit improves how they see their employer; 80% would view the company more negatively if removed | **The only vendor in the category measuring attribution at all.** *Active users only — at ~30% enrolment this describes about a quarter of the workforce. And 80% is a ratchet: modest credit for providing, heavy blame for withdrawing.* Its only named corporate enrolment figure is 63% at Liquid Death — a small, young, brand-forward company. The most favourable possible case. |

**Review scores are not employee satisfaction.** Vantage Circle's 4.7/5 from 5,123 Capterra reviews is flagged as employee-review-solicitation bias, not buyer satisfaction. Advantage Club scores **4.9/5 on 286 curated Capterra reviews against 4.0/5 on ~3.9K Play Store ratings** — an involuntary end-user population. **Weight app-store ratings.**

**The stated whitespace:** no incumbent has shown high frequency *and* high meaning from the same mechanic. High frequency exists only where money is attached to a low-emotion mechanic (Cobee, Pluxee lunch wallets). High meaning exists only at low participation (Plum, 6–38%).

## 2.2 Pluxee is the real contest — and our pack disagrees with itself about it

*Two framings sit side by side in our material: one treats Pluxee as a benchmark, the other as "the most serious competitive threat and a direct competitor." Keep both on the table — the pack does not resolve it.*

**What Pluxee holds** [SOURCED]: group revenue €1,287m FY2025, €24bn business volume, 36.6% recurring EBITDA margin, blended take rate ≈4.6% of value issued [DERIVED]. India: 11,000+ corporate clients, 3.5m+ consumers, 1,800+ towns and cities, 27–28 years. India revenue bounded above at ~₹2,070 Cr [DERIVED]. India employer pricing is not published anywhere. *Merchant numbers conflict — "50 lakh+ merchant partners" vs "100,000+ meal acceptance points." Both sourced. Do not merge them.*

**What changed.** It acquired 100% of **ProEves**, India's leading corporate childcare benefits player — 7,000+ childcare centres — *(dates conflict: agreed Sep 2025, completed 20 Dec 2025)*. That directly overlaps our Family Care category. It also bought **Cobee** (Spain/Portugal/Mexico life-benefits superapp, 1,500+ clients) and **Skipr** (mobility, Sep 2025).

**Why it is the nearest threat.** It already sells "20+ benefits including meal, fuel, telecom, wellness and learning," has launched Pluxee Café and partners with Zomato. **Its own global strategy document puts 50–70% of the employee benefit market in mobility, wellbeing, leisure/culture, hybrid work and training — not meal cards.** The likely move is not build but **bundle**: fold acquired life-benefits into the annual meal-card renewal at near-zero incremental CAC across 11,000+ India clients. **This threat did not exist 18 months ago.**

**The 2026 tax rewrite made its core instrument 4× stronger**, and expanded its addressable base from old-regime employees only to all salaried employees.

**Where it is weak:**
- Its India homepage lists only five products — **none** wellness, lifestyle, travel, learning, events or community [SOURCED absence]. No programme layer, no marketplace, no discovery surface.
- It earns **€162m of float revenue — 12.6% of group revenue** — on unspent balances. It cannot run an anti-breakage engine without shrinking a disclosed P&L line.
- iOS 3.9/5 from ~18,000 ratings despite 3.5m captive daily users. Captive users rate generously; this signals real friction.
- **Its brand ate the category noun.** Indian tax publishers still title explainers "Sodexo Meal Card Tax Exemption" three years after the rebrand. Employees say "I have Sodexo," never "my company gave me a benefit." **Brand strength became an attribution liability.**
- It markets to employees as *"enhance your take-home salary"* — gratitude toward the employer is structurally impossible in that framing.

**The rest of the field:**

- **Plum** — IRDAI direct broker licence, 6,000+ corporates, 600,000+ lives, **FlexCare already live**, free-to-employer software funded by 93% commission revenue, **₹200 Cr committed to owned care supply**, ₹1,181 Cr post-money. It already owns the wallet mechanic. Its incentive is insurance renewal, not fifty employer-attributed moments — but if it buys an experience operations business, that is the fastest route to a genuine competitor. **Monitored trigger.** *FlexCare is the closest Indian precedent for an entitlement wallet — employer sets budget and guardrails, employee allocates, unused budget spills into OPD/pharmacy/fitness rather than lapsing, and "wallet utilisation" is the first-class HR dashboard metric. **But Plum publishes no FlexCare enrolment or utilisation data** [GAP]. Design precedent only.* Plum has no non-health scope at all — no travel, learning, events, communities or lifestyle. Plum Perks is a bolted-on discount directory with an unverifiable "₹30,000 average saving" claim.
- **Cult.fit** — 708 centres, 987,020 paid members, ~51% retention, the Ninja mechanic already built, a corporate channel, IPO proceeds arriving. **It is an operations business with software bolted on: 6,331 employees at Mar 2026 — 3,529 trainers, 1,665 centre ops, only 125 in technology and product.** Asset-light routes hit 75.86% of new on-app centres in FY26, with the DRHP conceding "limited operational and financial control" over them. **A weekly employer-funded free drop is a smaller lift for Cult.fit than for us.** The restraint is that it cannibalises cultpass and dilutes a consumer brand about to list. *Its corporate arm is a shell in disclosure terms: zero disclosed revenue, no verified client count, no pricing, no utilisation — not even in the DRHP. Client-count claims of "400" / "800+" / "1,500+" are mutually inconsistent.*
- **FITPASS** — 12,000+ gyms, 150+ cities, 225,000+ bookable sessions [VENDOR CLAIM, unverified]. FITPASS 360 at ₹19,999/12 months = ₹1,667/month effective, ~1.5× a single-gym membership against value-gym ARPU of ₹781 — implying it buys marginal off-peak capacity, the ClassPass shape. **It already sells the identical corporate bundle** (fitness + nutrition + doctor + health check) positioned as "India's largest corporate well-being and employee engagement platform." **This directly stresses any "our partner network is a tailwind" assumption.**
- **Vantage Circle** — an R&R system of record, not an engagement platform. The discount catalogue is a paid add-on under a heading literally labelled **"Add Ons."** Will discount, not reinvent. **It publicly lists Bajaj Finance on its own client page** [SOURCED] — confirm internally before any external circulation. Wider logo wall: Accenture, Capgemini, Cognizant, Infosys, Wipro, Tech Mahindra, DXC, LTI, EPAM, HDFC Bank.
- **Advantage Club** — on its own audited numbers, a voucher distribution business with an engagement UI on top. Best India integration stack (Darwinbox, PeopleStrong, ZingHR, SAP, Oracle Fusion, plus WhatsApp). **"Advantage Communities" is the closest existing product to our Programme primitive — and it publishes no usage statistics, has no supply behind it, and has no described link from a community to a bookable experience** [SOURCED absence]. ~USD 11m raised in a decade, venture debt in the last round, M&A approach reported Apr 2025. Can copy the mechanic; cannot fund guarantees at −0.3% EBITDA.
- **Wellhub entering India** — the best supply-aggregation playbook in existence, ~40,000 corporate clients, 100,000 partner venues. **No India presence, brand, book or licence.** And ten of eleven consumer price points are employee-funded. Structurally incompatible with employer attribution.
- **Perkbox / Reward Gateway** — **neither has a dedicated India operation.** Perkbox's India presence is a rewards-catalogue extension only. Transferable value is product and monetisation lessons, not competitive threat. Perkbox merged with Vivup, a public-sector benefits administrator, when it hit its growth ceiling — *"directories do not grow into experience platforms; they grow into benefits administration."* **That is a warning about our own likely drift.**

## 2.3 The incumbent models make money when employees do *not* use the benefit

This is where the moat actually is — in their accounts, not in our code.

- **Pluxee:** ₹20/month inactivity fee after just **90 days** of meal-wallet dormancy; 2.5% to move employer-funded money to the employee's own bank account; ₹2 per online meal transaction; **€162m of float = 12.6% of group revenue.** A major vendor has built a fee schedule around dormancy being routine.
- **Advantage Club** books **"brand breakage" as a named revenue line in ROC filings.** It is paid when employees do not use their benefit.
- **ClassPass** forfeits all unused credits immediately on cancellation, no refund. **Class action pending — *Blackburn v. ClassPass*, No. 3:25-cv-06109, filed 21 Jul 2025**, alleging CARD Act and EFTA violations. Unresolved as of July 2026.
- **Wellhub** per-visitor monthly payout caps mean check-ins past the cap pay the venue **$0.00** while the employee still pays full subscription. It markets *against* breakage in other people's products (citing "47% of FSA holders forfeited an average of $436") while its own P&L profits from non-use.
- **Perkbox** states "Reward points never expire" on its marketing page while its end-user terms expire Flexi Points at 12 months and on termination — with support refusing goodwill gestures. **A direct contradiction inside one vendor's own material.**
- **ClassPass's take rate is disputed and misleading:** publicly "under 15%," an internal 2019 document reported ~5%, but studios receive only 40–50% of their own lowest package rate — so the real spread is **~50–60% of face value**.

**Every one of them can announce an anti-breakage position tomorrow. None can act on it without shrinking a disclosed P&L line.** We can sign that clause for free. It is not a technology moat and it is a real one, and it lasts as long as their reporting cycle does.

## 2.4 Where incumbents actually break: fulfilment, not strategy

**Every recurring complaint across every review population is operational.** Not one is a strategy complaint [DERIVED]. The battleground is platform reliability and supplier management, not positioning.

- **Vantage Circle** [SOURCED, Capterra verbatim]: redemption friction ("clunky… takes a while to load"); **the denomination trap** — employees cannot top up points to reach a higher-value voucher, so residual balances are "going to waste"; **cashback tracking silently fails** — "previously it used to work, but now never any points get credited," larger transactions particularly untracked, "leading to suspicions of unfair practices"; only debit history visible, not credit; stale/expired listings; profile changes reportedly taking over a month; support — *"support is waste of time as it's always same reply, you have not selected the right option."*
- **Advantage Club** [SOURCED]: **the worst failure mode in the category** — "technical glitches during reward redemption, including the app crashing and **points being deducted without the transaction being processed**." The employee loses balance and gets nothing. Plus support latency — *"the customer support is pathetic with more than 10 days of follow-up without actual help"* — and point-expiry opacity. *(A weaker second pass adds app freezing; G2 and Gartner returned HTTP 403 and could not be verified — Grade C/D.)*
- **Reward Gateway** — **the single largest complaint cluster in the entire research**: its help centre asks employees to **disable ad blockers** so cashback can be tracked, and its own docs document the mechanic as unreliable. Trustpilot clusters on cashback that "never gets approved on time," "seems to never be paid unless customers contact them to chase it," support "less than useless."
- **Wellhub** — eligibility limbo: *"I have been charged $16.10 a month for over a year, and I never have used the service. There is absolutely no ability to cancel without the employer email"*; ***"I am caught between two companies, each saying the other controls my eligibility"***; "HR should avoid this corporate offer." Plus check-in enforcement — the app fails to detect the venue while the member stands at reception, and a missed in-app check-in cancels upcoming bookings and blocks service until next month.
- **Pluxee India iOS** — *"you have been waiting to get logged in to pluxee india ios app for almost 6 months now… the app is not usable"*; "Settings suddenly change to default. Need to change settings almost each week"; and an acceptance gap — "you can't use the card because no restaurant accepts it."
- **Plum** — *"Reimbursement request was raised 3 months ago and they are still delaying with zero % clarity."*
- **Cult.fit** — ~1,394 paid members per centre at ~4.4 visits/month ≈ **~200 visits per day per centre** [DERIVED], the structural cause of overcrowding complaints ("like fish market"), plus refused refunds and repeated trainer churn.

**Merchant-funded supply adversely selects, structurally.** Affiliate networks *"solicit and accept any merchant willing to pay a fee"* and end up heavy in *"spas, massage therapists, or tax preparation services, which have a very narrow audience, limited popularity, and low usage"* [SOURCED]. That is a consequence of the funding model, not an execution failure.

**And the supplier squeeze breeds hostile supply.** Named ClassPass cases [SOURCED, Vice]: Reflections Yoga NYC paid **$8/class against a $25 drop-in** — *"She gets paid and we get nothing — maybe we make two or three dollars"*; Yoga Vida averaging under $12 by 2019 with 2020 rates proposed at $7/student; studios paid **$6–8 against $17–25 rack rates (53–72% below)**; *"like being hooked on a drug or something"*; **Jivamukti Yoga Center NYC's closure explicitly attributed in part to ClassPass**; one studio saw +25% reservations year-on-year while revenue fell 30%. Members on Reddit call credit forfeiture "a rip off," "a scam," "unethical."

*The counterweight, and it is a real one:* studios on ClassPass grew bookings **+9.9% YoY against −1.6% off-platform** [SOURCED — single month, Mindbody POS data, **not causal identification**], backed by a **Revenue Guarantee of 2× the difference** if a partner sees no incremental revenue in 90 days. That is a balance-sheet product. Neither Advantage Club (−0.3% EBITDA) nor Vantage Circle (~USD 350K ever raised) can write it. **Bajaj can.**

## 2.5 Credit goes to the vendor, not the employer

- **None of Wellhub, ClassPass, YuLife or Cult.fit gives the employer meaningful emotional attribution.** The daily branded relationship is with the vendor, the app, the trainer. The employer appears once at provisioning and disappears.
- **Wellhub publishes no attribution metric of any kind** [SOURCED absence]. Zero "employees feel their employer cares" statistic anywhere.
- **Reward Gateway has the best attribution mechanics found anywhere** — a white-labelled hub renamed per employer (M&S: "My Choices"), automated milestone awards, Slack/Teams-embedded recognition, no-markup redemption. **But white-labelling stops at the desktop hub.** The consumer app is "Engage (SmartSpending)," filed under **Shopping** by Reward Gateway UK Ltd. *The accurate, narrower claim: every competitor's app icon carries the vendor's name. Never write "every competitor is vendor-branded at the moment of use."*
- Reward Gateway also **sells its own employee base to advertisers** — *"a closed user group where high-intent employees meet your brand — at work, with attention, purpose and trust,"* £1.2bn spent through the affiliate network last year across 6m users. A platform paid by merchants will be optimised for merchants.
- **YuLife has structural attribution with no banner** — *"your YuCoin Power is the rate with which you earn YuCoin, connected to the type of coverage your employer has provided."* Generosity felt continuously as a rate. **Nobody in India has built this.**
- **Cult.fit stages the highest-emotion moment in its entire product under its own brand** — the Ninja "3×4" recognition ceremony, run by Cult trainers, inside a Cult centre, with certificates in front of peers. IPO-bound, no white-label capability found anywhere in its corporate material. **It will not cede that moment.**
- **The post-experience touchpoint is genuinely open ground** — neither Wellhub nor ClassPass uses it [SOURCED].

---

# Part 3 — Employee needs

## 3.1 The root problem is non-usage, not a thin catalogue

Five vendors across three continents all show the same thing: the product is provisioned and unused. **Catalogue breadth does not fix it. The scarce asset is a reason to act this week.**

- Fewer than one offer availed per registered user across Vantage Circle's platform life [DERIVED]. 6% on free telehealth, published by Plum.
- **Even free and unambiguously good benefits get declined.** Only 20% of employers offer health screenings, and only **38% participate when offered** — a 62% pass rate [SOURCED, Plum 2025].
- Under 20% of Indian orgs report high participation in fitness and lifestyle programmes [SOURCED].
- EAP utilisation in Indian corporates runs **3–6% annually**; one vendor says it "rarely crosses 10%" against a cited global healthy benchmark of 10–15% [VENDOR CLAIM/advocacy, Grade C/D — indicative only].
- **Utilisation is a function of what the money is attached to, not app quality.** Lunch and commuting wallets get near-100% monthly usage with zero emotional credit. Discretionary wellbeing gets 6–38% with real emotional potential. **No mechanic gets both.**
- **Drop-off is behavioural, not access.** Per Deloitte CY2024, roughly a third of fitness starts lapse for behavioural reasons — 32% take a temporary break, 32% switch to home workouts. **48% of those who discontinued are willing to rejoin.** Barriers among non-members: 52% affordability, 50% *"do not want to change my daily routine."* Deloitte names retention explicitly as "a major challenge in the fitness industry." **This is the direct mechanical driver of breakage risk in any credit-based design.**
- **Communication will not fix it.** *"Workload pressure, privacy concerns, and perceived relevance shape participation more than messaging"* [SOURCED, People Matters/Truworth Jan 2026].
- **Platforms are pull, not push — HR must manually create demand.** A Perkbox reviewer literally requested *"a feature to auto-promote amongst employees via email"* [SOURCED]. That request is the whole indictment.

**The employer effort/employee experience gap, stated as the conflict it is.** 83% of Indian orgs run structured or fully integrated wellbeing frameworks, 62% CHRO-owned, 38% embedded in ESG strategy [SOURCED, People Matters/Truworth 2026]; 57% intensified wellness post-COVID [SOURCED, FITPASS × ETHRWorld]. **Yet 77% of employees are unhappy with the wellness programmes offered**, 43% say the intensified initiatives need revision, and under 20% of orgs report high participation. **Employers admit an execution gap, not a budget gap.**

**The two mechanics that demonstrably work:**

1. **A recurring free item with zero employee spend.** Perkbox's monthly free Caffè Nero drink — named by an employer as what staff actually use, the only mechanic on Perkbox's surface not requiring the employee to spend first, and **the only one demonstrated to survive a decade** [SOURCED].
2. **Cult Ninja.** A public 3×4 target (three active days a week for four weeks) with trainer-led recognition ceremonies at centres, certificates and goodies in front of peers. Participants report being "significantly more likely to build and sustain a fitness habit." **38.68% of new members came via referral in FY26** [SOURCED]. This exists, in India, today — staged entirely under Cult's brand.

## 3.2 The employer pays and gets no credit — and sometimes gets the blame

**The gap.** Employer spending on gym tie-ups, wellness programmes, health check-ups, engagement events and learning allowances is fragmented across vendors, invisible between moments of use, never experienced as one coherent act of care. **The employer paid for all of them and receives credit for none.**

- Employees say **"I have Sodexo,"** never "my company gave me a meal benefit" [SOURCED]. **A strong platform consumer brand is an attribution competitor at the moment of joy.**
- Both Indian incumbents' employee apps carry the *vendor's* brand — "Vantage Circle" by Bargain Technologies, "AdvantageClub.ai" by Work Advantage. No white-label consumer app found for either.
- **Negative attribution, not neutral, is the category's real output when plumbing fails.** *"A failed cashback claim converts an intended act of employer generosity into an employer-branded grievance"* [DERIVED] — the employee has already spent their own money and receives nothing.
- **Attribution is a ratchet, not a gift.** 80% of ClassPass users would view their company's wellbeing commitment **more negatively** if the benefit were withdrawn — modest credit for providing, heavy blame for removing.
- **Employers are spending and employees are not registering the care.** Over 90% of Indian employees are confident they can afford healthcare for themselves and family, yet there is a "concerning dip in perceived employer care" and explicit demand for personalised rather than generic programmes [SOURCED, Mercer Marsh Health on Demand 2025, 1,030+ India respondents].
- **Making accumulated value visible works.** A NatWest/Trayport employee on a savings tracker: *"When you see that amounts to £300–400 a year — I think that's really impactful"* [SOURCED]. *Caveat: Trayport is a 400-person, high-earning, urban, digitally-native London firm — a ceiling case at 36× the platform-wide average, not representative.* **The mechanic is directly stealable with the credit reversed: not "what you saved" but "what your company gave you."**
- **The post-experience touchpoint is open ground.** No competitor uses it. The measurement is cheap: ask *"Who made this happen for you?"* two hours after completion — five randomised options (Employer / Provider / Platform / I paid myself / Not sure), no free text, no gratitude prompt, no incentive, maximum once a fortnight.

**What employees actually remember about employers they loved:** a company-sponsored marathon, finding a therapist, a weekend trek with colleagues, starting a healthier lifestyle through a gym membership, finding daycare that eased returning to work, travel they got because of where they work. **None of these is an HR process. All happen outside work, on the employee's own time, and all carry the employer's fingerprints.**

## 3.3 What kills these products

**The killer quote of the category**, verbatim from a Capterra review of Perkbox:

> *"The vast majority of the perks required my team to spend money (and receive a small discount), so they didn't feel they were getting really rewarded."*

That grounds the zero-employee-spend constraint. The pattern repeats everywhere employee spend is required.

**The other five killers:**

1. **Relevance failure.** Perkbox's most consistent complaint: *"the offers weren't relevant to me so this seemed a waste of money"*; *"There was no flexibility if you wanted to go outside what Perkbox had to offer."* A static directory has no signal with which to fix it.
2. **Expiring points as resentment.** Reviewers on both Indian platforms ask for "clearer information about point expiry dates." Trustpilot on Perkbox: points expiring **the night before their stated date**, with support saying "this is how their system works" and refusing any goodwill gesture. *The employee is losing something they earned or bought — that is where the rage comes from.*
3. **The denomination trap.** Employees cannot top up to reach a higher-value voucher, so residual points are stranded by design.
4. **Silent plumbing failure.** Cashback that stops crediting for months. Ad blockers that must be disabled. Points deducted without the transaction processing.
5. **Support as a failure surface.** 10+ days without help; canned replies.

**Eligibility limbo is the worst attribution damage in the entire base:** *"I am caught between two companies, each saying the other controls my eligibility."* **This is why single-owner incident resolution with no HR handoff has to be a funded operating commitment, not a principle.**

## 3.4 What employees say vs what they do — unresolved

**Stated** [SOURCED, WTW India]: Indian employees prioritise retirement and long-term finances 33%, short-term financial wellbeing 29%, flexible work 28%. **No experience or lifestyle item is in the top three.** Employers separately rank risk/insurance 51% and health benefits 51% — also no experiences.

**Revealed** [SOURCED, BookMyShow × EY-Parthenon, Mar 2026]: **78% of Indian consumers prefer spending on experiences over physical products.**

**We are selling into the revealed preference, not the stated workplace one. That is a real bet and it should be named as one, not assumed away.**

*The BookMyShow evidence is the closest public proxy for experience-to-sponsor credit transfer — a post-event survey of 7,450 attendees showing 59% brand recall, 55% increased purchase intent, 63% saying brand interaction improved the event, 29% brand-perception uplift. **But it measures consumer brands at events, not employers.***

**What else employees say:**
- **76% of Indian employees would sacrifice existing benefits for a better choice of benefits.** 82% are considering leaving their current employer this year [SOURCED, Grade B, Aon 2025 India].
- Only **34% of companies offer benefits employees actually value**; **70%+ of women say benefits don't meet their real needs** [SOURCED, Plum 2025, 500k+ user base].
- **77% are unhappy with wellness programmes currently offered; 96% believe organisations fail to offer flexible wellness options**; only 24% of employers offer proactive fitness initiatives and 44% of programmes remain reactive [SOURCED, FITPASS × ETHRWorld, 3,000+ employees plus CHROs].
- **The pattern is not India-specific:** 80% of UK/Ireland professionals are not maximising workplace benefits; 62% of UK HR Directors acknowledge misalignment with employee needs; only 53% of UK workers understand their benefits [SOURCED, independent].
- The one India-specific ROI demand signal: **83% of companies prioritise employee gifting as a core engagement strategy**, with a stated shift "from one-time, event-based gifting to long-term engagement strategies" and explicit demand for personalisation and measurable ROI [VENDOR CLAIM, Pluxee study of 430+ orgs — **vendor-commissioned study of its own buyer base. Weight accordingly.**]

## 3.5 Who the employees actually are

- **Early-career metro (22–30)** — fitness, events, social, learning, identity. The paid fitness base is **40% aged 28–35, averaging 3.3 workout activities a week, 31% from households earning ₹10–20 lakh p.a.** — almost exactly the salaried white-collar cohort an employer platform addresses [SOURCED, Deloitte demand funnel CY2024]. **But this cohort is also the least engaged: 18–26 sits at 15% engagement, the lowest of any band** (40–54 highest at 24%; women 22% vs men 17%) [SOURCED, ADP]. And it is the fastest-growing part of the formal workforce — **61.06% of EPFO's July 2025 net payroll additions were aged 18–25**.
- **Mid-career with young children (30–40)** — childcare, family health, at-home delivery. **The only category the employer is statutorily obliged to buy. And [GAP] no published Indian daycare fee card exists — this segment's headline item cannot yet be priced.**
- **Mid-career with ageing parents (35–50)** — eldercare coordination, preventive screening. **Median age at first chronic consult: 32 (heart), 33 (cancer), 34 (diabetes)** [SOURCED, Plum 2025]. 70% of employees face lifestyle-related health risks but only ~20% are screened [SOURCED, Grade B, CII × MediBuddy 2025].
- **Women, cutting across all three life stages** — **70%+ say benefits don't meet real needs against only 34% of companies offering valued benefits: the widest documented mismatch in the Indian evidence.** Over 50% of Indian orgs now offer women's health beyond maternity, but **only 19% have a comprehensive women's health ecosystem**. [GAP] No sourced unit price for a women's-health consult exists.

**Usage is skewed, not flat** [SOURCED, Plum]: men are 46% of telehealth users and 47% of claims; **men aged 30–49 account for 58% of healthcare utilisation**; women aged 50–59 account for 68% of benefit utilisation in that specific cohort. Segmentation is table stakes — over 50% of Indian orgs already use demographic or life-stage segmentation.

**Mental health is live across every segment:** 40% take at least one sick day a month for mental-health reasons; 20% of telehealth consultations are mental-health related; **1 in 5 are considering quitting due to burnout; only 14% of the Indian workforce reports "thriving" against a 34% global average** [SOURCED, Plum 2025]. 80% of India's workforce reported mental health concerns and **39% were prevented by stigma from managing symptoms** [SOURCED, Grade A/B, Deloitte India 2022, n=3,995].

**The backdrop:** India employee engagement is at 23%, a 7-point fall from the prior three-year average; stress 28%, anger 31%, sadness 36%, loneliness 28% [SOURCED, Grade A, Gallup 2025]. ADP separately has India engagement falling **24% → 19%, the steepest drop of any market studied**, with belonging carrying a ~5.2× engagement multiplier (52% engaged when part of a team vs 10% when not).

**Reachability:** India is more hybrid than global — 50% onsite daily vs 56% global; 36% hybrid vs 32%; 14% fully remote vs 12%. **45% of Indian employees report full autonomy over work location, second globally after Egypt.**

**The buyer-side base:** 2,117 GCCs, 3,728 units, **2.36 million employees**, US$98.4bn revenue FY2026 [SOURCED, Zinnov–Nasscom 2026]. Average GCC = 1,115 employees — **sitting exactly in our Enterprise tier** [DERIVED].

**Market context for the fitness funnel** [SOURCED, Deloitte CY2024]: population 1,400m → aged 18–62: 956m (67.3%) → physically active 138m (9.7% of that band) → paid 21m → gym and studio 12m (**0.8% of population**). *Free trials are already a normal, accepted concession — 25% of value facilities give 1–2 weeks of complimentary personal training.*

## 3.6 Hard constraints on serving them

- **Non-metro employees are excluded at launch, and we should say so.** Delhi has 151 bookable psychologists; Bhubaneswar has 2. The weekly mechanic cannot function without contracted density. **Deferral to year two is a stated sacrifice, not a silent omission.** *Nutrition is the likely year-two bridge — metros hold 63.4% of its listings against 85.3% for psychology.*
- **A rupee buys 1.78× more gym outside the top ten cities.** Entitlements must be denominated in rupees, never units, to stay honest across geography.
- **Clinical-safety exposure is real.** "Counsellor," "therapist," "life coach" and "wellness coach" are **not regulated titles in India**. Only "clinical psychologist" is RCI-registered under the statutory Central Rehabilitation Register [SOURCED, RCI Act 1992 as amended 2000]. **Listing "therapists" without distinguishing RCI-registered psychologists from unregulated counsellors is an unsupportable clinical-safety claim.** The RCI qualifying route is also changing — M.A. replaces M.Phil in Clinical Psychology from the 2025–26 academic session, a live licensing-pipeline discontinuity.
- **Underpaying suppliers here is a safety exposure, not a margin one.** A therapy claim at the ₹250 weekly band sits **83% below the ₹1,500 median** [SOURCED, Practo n=147] — **deeper than the ClassPass squeeze (53–72%) that our own strategy explicitly forbids.**
- **Tax is a hard gate on the employee, not just the employer.** At the 30% slab a ₹6,000 taxable claim costs the employee **₹1,872 in TDS** [DERIVED at 31.2% incl. cess]. That is not a smaller win — **it is a loss with the employer's name on it.** Operative rule: **no claim type ships until counsel confirms it does not raise recipient TDS.**
- **What employees give up by design, stated plainly:** privacy (claim-and-decline history, city and cohort drive selection; the employer sees participation — mitigated by cohort-aggregate reporting only) and choice (pushed not browsed; three categories not eighteen; an unclaimed offer dies in seven days).

**Standing failure signal:** if the top five claimed items by volume become commodity or essential-substituting, the currency has drifted from care to income and the design has failed — **regardless of what the claim rate says.** That is YuLife's warning, and it is the failure mode we are most exposed to.

## 3.7 The study that contradicts our premise

**This is the most serious contradiction in the base and it must be attached to any outcome claim we make.**

**Fleming (2024), *Industrial Relations Journal*** — 46,336 UK workers across 233 organisations, peer-reviewed, Grade A: **no evidence that individual-level mental health interventions (mindfulness, resilience training, wellbeing apps) benefit employees.** Some showed a small but measurable *negative* association, likely selection effects. Organisation-level changes — scheduling flexibility, management practices, job design — are more likely to help. *Explicitly: do not cite a volunteering exception. The source article identifies none.*

**What it conflicts with:** poor employee mental health costs Indian employers US$14bn (~₹1.1 lakh crore) a year — absenteeism ₹14,000 Cr, presenteeism ₹51,000 Cr, turnover ₹45,000 Cr [SOURCED, Deloitte India 2022, ~4,000 workers]. *That data is four years old.*

**How we survive it.** Our defensible position is narrow and we should keep it narrow: **we do not claim to fix workload, management or pay. We claim the employer funded something the employee actually did, and can prove it.** Attribution, belonging and reportability are the framing — the one framing Fleming does not test.

---

# Part 4 — Key takeaways

## 4.1 Two legal gates decide whether this is buildable

Nothing ships until both clear. Both are stage-1 gates, not phase-two items.

**Gate 1 — Tax counsel.** The named highest-value legal question: *is an employer-funded, non-transferable, non-refundable balance in "credits," spendable across independent third-party suppliers and settled by the platform, (a) exempt under Sl.4, (b) exempt under Sl.6 as a uniform facility, or (c) fully taxable under Sl.9?* Get it in writing before building the ledger.

**Gate 2 — RBI counsel.** Is the same instrument a PPI? The answer determines whether we need a ₹15 crore net-worth payments licence.

**The mitigation, which is free and should be adopted now:** build and describe an **entitlement ledger** — HR sets cap and eligibility, the employee never owns transferable value, nothing is cashable, unused value lapses to the employer and never to platform P&L. **Retire the words "credits" and "wallet" from contracts and copy. The commercial words create the PPI risk, not the underlying design.**

**The business-model fork the plan is currently missing:** either keep the wallet small and clean (≤₹15,000/employee/year) **or** partner into an insurance/OPD envelope to carry larger uncapped-exempt value, the way Plum's FlexCare does. **There is no third door.** Group health is the only uncapped tax-exempt employer benefit in India.

## 4.2 Attribution is the product — and most revenue lines destroy it

**The thesis:** every incumbent makes the employer the *payer*. None makes the employer a *participant*. **The success metric is the share of employees with an attributed moment** — not credits redeemed, not logins.

**Attribution needs three things, not one:**
1. Employer money — necessary but nowhere near sufficient.
2. **No checkout.** A checkout converts a gift into a purchase. Where money visibly leaves the employee's pocket, the merchant is the felt actor.
3. **Value bound to a named Experience, never fungible.** Fungible value gets read as income, and income produces comparison rather than gratitude.

**Attribute at the moment of joy, not the moment of booking.** None of the four benchmarked competitors does this. The employer must be named in artefacts the employee keeps: the confirmation, the finisher's message, the post-session note, the photo.

**Attribution is a contracted supply term, not a UI layer.** Four rights negotiated in every supply agreement: whose brand is on the booking confirmation, whose brand is at physical check-in, who sends the post-experience message, who owns the utilisation data. **Cult.fit will not cede the Ninja ceremony.** That is a live trade, deal by deal — where a supplier refuses, route the branded moments elsewhere and use them for commodity capacity only.

**Show the maths every time** — *"₹1,800 — your company is paying ₹1,500, you pay ₹300"* — rather than relying on co-branding. Nothing in the evidence suggests logo placement earns attribution credit.

**Employer-authored Programmes are inherently attributed** in a way a discounted membership never is. That is the strategic wedge.

**Brand architecture, decided:** employer-branded at every consumer surface. **Bajaj visible to HR as guarantor of fulfilment, safety and refund — deliberately quiet at the moment of joy.** We knowingly forgo Bajaj consumer brand equity at the point of use to protect attribution. If the group wants that equity, the success metric has to change.

**Three things that would destroy attribution, ruled out:**
- **Never market the entitlement as "increase your take-home" or frame it as salary.** Once it is the employee's own money, gratitude is structurally impossible. That is Pluxee's exact failure mode.
- **Never let the currency become fungible.** YuLife's drift from luxuries to groceries by 2024 is the documented failure.
- **Any employee-facing fee — inactivity, convenience, withdrawal haircut — is a kill criterion, not a monetisation option.** Pluxee's fee schedule is the single most attribution-destroying artefact in the evidence base.

**And two claims to stop making:**
- **Do not claim wellbeing outcomes** — Fleming (2024) contradicts them. Reframe on attribution, belonging and reportability.
- **Do not lead with tax arbitrage.** Advantage Club's FBP wedge is the strongest India-specific hook either incumbent has, and it **structurally decays** as employees migrate to the default new regime under §115BAC.

## 4.3 Breakage: refused, for three different reasons

**No portion of unredeemed value is released to revenue on expiry under any client configuration.** Unspent balances spill to a lower-friction wallet, a team pool, or a company donation.

**The cost of that refusal, stated:** 38% (₹15.7 Cr, net of fulfilment margin) to 190% (₹79.8 Cr, upper bound) of Year-3 base-case gross profit [DERIVED]. That is not a rounding error.

**Why it is unavailable — our pack gives three reasons and all three are worth keeping:**
- **Regulatory.** Draft PPI Directions 2026 would force closure of inactive PPIs after one year and refund balances to source, eliminating issuer breakage entirely (against today's three-years-to-P&L).
- **Commercial.** Under BRSR Core, spend is evidenced by invoices. Unredeemed credits generate no invoice and therefore **reduce the assured wellbeing-spend number the CHRO reports to the board.** Breakage is a churn risk, not margin.
- **Ethical/attribution.** Breakage manufactures resentment and attaches it to the employer's logo.

**One correction to an earlier claim, made explicitly.** "There is nothing to book" was **wrong for the allocated-balance rail.** The weekly release rail carries no liability (it recycles within 7 days, never booked). The allocated-balance rail — flex wallet, life-event grants — **does** carry a contract liability, modelled at 50% of wallet value, spilling into fulfilment at expiry.

**Expiry policy.** Seven days on weekly claims, expiring loudly, with unclaimed value returning to the employer's pool and printed to HR as a claim-rate miss. Allocated balances follow a 60/30/14-day reminder ladder and spill rather than lapse. **Never expire silently. Never forfeit on employee exit without notice** — ClassPass's total-forfeiture clause is currently being litigated.

**Backstop:** an internal ceiling of 15% of gross margin from unredeemed value. Exceeding it triggers a review, not a celebration.

## 4.4 Revenue is redirected flow, not software — and the margin is the biggest unproven bet

**Not subscription-led.** ₹932 Cr of software market against ~₹40,000 Cr of orchestrated flow. Subscription is a land-and-anchor mechanism sized to be trivially approvable, not a revenue line.

**Concede the price floor and change the unit of value.** The Indian anchor is ~₹200/employee/year. Zaggle — the market leader — earns **2.78% of revenue from platform fees**. *Any ARR build assuming meaningful subscription revenue must justify breaking that pattern.*

**THE central bet:** a 10–15% blended take on fulfilled experiences is **unproven**. Advantage Club, the only Indian comparator running flow revenue at scale, earns ~0% gross margin on it. **If the spread does not materialise, the business is Advantage Club with better software.**

Fee-on-flow works *only* because fulfilled flow carries a margin spread from contracted supplier inventory. Voucher and pass-through flow does not.

**Two rails, differently taxed and differently liable:**

| | **Rail A — Programme** | **Rail B — Weekly claim** |
|---|---|---|
| Shape | Uniform, cohort-scale, employer-authored | Individual redemption |
| Margin | 29% [ASSUMPTION, 57% sourced] | 16% (₹180 billed / ₹151 supplier cost) [ASSUMPTION] |
| Tax | Employer-provided facility, not capped by the individual perquisite envelope | Hard-capped ₹14,999 unless routed under Sl.6 |
| Role | **Entry SKU. Leads revenue. 65% of stage-3 gross profit (₹1,160 of ₹1,789)** [DERIVED] | Planned at ₹6,000/employee/FY, claims at ₹150–250 |

**The entitlement wallet is a stage-3 product, not a signature-day inclusion** — contracted only at stage 3, gated on a Day-90 Board Panel and a staggered-rollout incrementality result. **The entry SKU is a single funded Programme sized to fit inside delegated mid-year budget authority.** That is the mechanism for a mid-2026 entry to still land inside FY2026-27 despite missing the main planning cycle.

**The model moved against us in the latest revision.** Stage-3 gross profit per employee ₹2,037 → **₹1,789**. Year-3 base gross profit ₹49.2 Cr → **₹41.8 Cr**. Base LTV:CAC 3.6× → **3.2×**. Driven by corrected weighted claim supplier cost (₹139 → ₹151, claim margin 25% → 16%), reclassified platform cost of service, a fixed stage-2 revenue figure, and **43% of the Programme cost base labelled unsourced.**

**Three numbers to be honest about in the first paragraph of any financial section:**
- **LTV:CAC crosses the 1.0× viability floor at ~51% annual logo retention** with no ladder stall — or falls to **0.78× with a stage-2 stall even at full 85% retention.** Retention risk and ladder risk compound, and **neither has any Indian evidence behind it.**
- **Peak cumulative cash requirement is at least ₹98 crore by end of Year 3, and has not peaked.**
- **Company-level EBITDA break-even is not reached inside three years.** Extrapolation puts it at Year 5 at the earliest, needing roughly 450–500 clients. **The period before that is a capability build and the plan must say so, rather than implying a SaaS ramp.**

**Volume guarantees reverse the anti-breakage architecture.** Every point by which a guaranteed supplier floor exceeds the realised claim rate costs **~₹70 per employee per year against ~₹875 of gross profit** [DERIVED]. A five-point overhang is 40% of gross profit; a twelve-point overhang wipes it out. **Underwrite floors against measured claim rates and ratchet only after two quarters of data.**

**Refused permanently, by policy:** breakage · float and dormancy fees · merchant-funded placement and retail media · per-visit supplier caps that pay effectively nothing · owning the customer relationship away from the supplier · employee-facing fees of any kind · insurance and benefits-administration envelopes unless treated as a full strategy change with a rewritten success metric. **Reason: each one makes the business structurally indifferent to whether the experience actually happened.**

**The costed trade.** Refusing benefits administration and insurance forgoes **~₹2.68 lakh crore** (₹61,435 Cr group health + ₹2,06,990 Cr flexi envelope) to retain a ₹40,000 Cr discretionary pool. **State it as a costed trade-off. Never as an aesthetic preference.**

**Also take zero or near-zero margin on employee-funded spend at launch**, priced at or below best public price. Ten of Wellhub's eleven price points are employee-funded, and that is exactly where its worst complaints and worst attribution outcomes concentrate.

## 4.5 Where to enter — and we do not yet agree

**Locked launch shape:** 1,000–10,000-employee India-delivery IT services, GCCs and BFSI with concentrated metro campuses · **four cities only** (Bengaluru, Mumbai, Delhi-NCR, Hyderabad) · three categories (movement, mind, weekend/family) · **the weekly mechanic launches on one category.**

**Geography is arithmetic, not preference.** 52 fulfilled claims a year is impossible without supply density, and India's best-capitalised wellness operator is still 90.44% concentrated in four cities after $714m and eleven years.

**But the wedge category has three answers in our own material:**

| | The case for | The problem |
|---|---|---|
| **(a) Weekly fitness** | The only category clearing unit economics inside the weekly band | **~27% already aggregated inside FITPASS or Cult.fit, and FITPASS already sells the identical corporate bundle. This is a fourth-mover position, not a first-mover one.** A pre-existing partner network confers no advantage here. |
| **(b) The annual health screening** | Already budgeted under the uncapped group-health line; produces a fulfilled-experience record and a health-outcome baseline on the same day; gives downstream programmes a clinical rather than marketing trigger | Plum already ran free, clinically-flagged care at this population and got 6%. A clinical trigger fires once a year. Clinical targeting carries DPDP sensitive-personal-data obligations. |
| **(c) Events and races** | **Strongest attribution per rupee in the whole catalogue** — ₹350–900 entry, a national 12-month calendar, and title sponsorship puts the employer's name on the bib and the medal | Sponsorship is already how corporate money enters running — so we would be adding a booking flow to a mechanism that already works without us. |

**Ranked buildability, our own synthesis:** Diagnostics easiest (abundant, standardised, already cheap) → Nutrition second (distributed, cheap, remote-deliverable) → **Events/races highest attribution per rupee** → **Daycare strongest commercial position, worst pricing transparency** → Fitness abundant but aggregated and competitive → Mental health scarce and credential-sensitive, **not BD-solvable** → Treks highest liability, lowest participation per rupee.

**Daycare is under-weighted in current scope.** It is the only category with a **statutory purchase obligation** — a budget line that survives cost-cutting — and an existing chain already has 110+ corporate tie-ups and 30-city tier-2 coverage. **But it is unpriceable today** [GAP], **and Pluxee already bought 7,000+ centres.**

**Two things to stop claiming:**
- **"One seamless platform" is not deliverable at uniform national quality.** Cult.fit at 708 centres in 77 cities still draws 90.44% of revenue from four; seven metros hold 85% of bookable psychologists. **Any client with sites outside ~10 cities sees a visibly degraded product — and it will be visible in their own utilisation dashboard.**
- **"Corporate discounts" is dead as a mechanic for diagnostics.** D2C labs run 51–74% off MRP permanently. The only credible value props are: the employer pays directly, at-home logistics, or genuinely below-D2C bulk rates that we can prove.

**Refuse breadth at launch.** Curefit is the empirical proof — it ran fitness, food, mental health and primary care simultaneously, spun out food in 2020, and arrives at IPO as a fitness company **whose two surviving adjacencies still lose ₹18–33 crore a year each.**

**And be honest about what this is:** a **regulated-operations business in at least three of nine categories**, not a pure marketplace. Three liabilities are absorbed by promising suppliers are "handled": RCI registration gaps in clinical psychology, high-altitude trek evacuation risk, and Maternity Benefit Act crèche compliance.

**Fitness contracting reality:** the ~33,800 facilities outside existing aggregators are overwhelmingly single-site value-tier independents in tier-2/3. **There is no long tail of regional chains to buy in bulk.** Reaching them means signing tens of thousands of individual merchants by ground BD — a physical cost, not a software one.

## 4.6 The mechanic

**The non-negotiable:** one fully-funded, personalised, dated, expiring claim per employee per week, **pushed not browsed**, costing the employee exactly zero, on a fixed weekday, permanently. The message states **who paid, how much, and when it dies.**

> *"Your company set aside ₹250 for you this week. Strength class, Indiranagar, Saturday 7am. Free. Gone Sunday night."*

**Form:** always a dated, bookable, named Experience. **Never a voucher, never points, never fungible value.** Justified three ways at once — emotionally (fungible value reads as income), legally (a non-transferable entitlement is outside PPI regulation), fiscally (it is the only shape the exemptions fit).

**Three primitives:** Experience (bookable supply happening to a named person on a date) · Entitlement (payer / value / audience / window / supply scope) · Programme (HR-authored container that supplies urgency). Four of the five entitlement configurations are settings on one configurable object.

**Cadence target: ~58–59 employer-attributed events per year** — 52 weekly + 4 seasonal launches + 2 recurring life-events + 0.5–1.0 non-recurring [ASSUMPTION]. Against a competitor's annual calendar of 4–6.

**Credits are abolished. Entitlement is rupee-denominated — one rupee is one rupee.** Forced by three things: the credit peg was never stated and is uninterpretable; a gym month costs 1.78× more in top-ten cities; and stored value redeemable across suppliers sits outside the closed-system PPI exemption. *(The old peg problem, retained for the record: at 1 credit = ₹1, 1,000 credits does not fund a single median therapy session. At ₹10 it funds a comprehensive health check, six therapy sessions, or eleven race entries. **The peg, not the credit count, was the entire economic decision.**)*

**The unoccupied gap is Programme × Experience.** Vantage Fit has the challenge mechanic with no real-world supply. Advantage Communities has the social container with no supply either. **The wedge is HR-authored programmes with fulfilled, bookable experiences behind them — and the fulfilment liability is the moat, because a voucher reseller at ~0% gross margin with USD 11m raised cannot buy into it quickly.**

**Operating rule:** no Experience joins the shelf without at least one Programme committed to carry it within 12 months. Unlisted at month 12 if no Programme delivered.

**HR value must land in week one**, independent of employee engagement. YuLife gates its HR analytics until 10+ employees have downloaded the app — **making buyer value contingent on adoption the buyer cannot control** is the trap.

**Supplier posture: never compress rates.** Permitted responses to thin fulfilment margin are only: raise the billed claim toward ~₹250 and accept lower cadence; shift mix toward digital and at-home supply; or buy the rate down with **guaranteed volume plus a written revenue guarantee**. In treks, therapy and family care a demoralised supplier is a safety risk, not a margin one.

**Two things to steal outright:**
- **Google Business Profile as a mandatory free supply-onboarding gate** (Wellhub) — the cheapest quality gate in the category, directly applicable to Indian gyms and clinics.
- **A supplier incrementality proof from day one** (ClassPass's +9.9% vs −1.6%, plus a money-back revenue guarantee) — the most persuasive supplier-acquisition asset found anywhere, and worth more in India given low supplier trust in aggregators.

**Mechanics worth stealing, ranked:** (1) a recurring free zero-spend gift on a fixed cadence — the strongest habit driver found; (2) automated milestone and anniversary experiences firing without manager involvement; (3) a cumulative value tracker re-pointed to *"what your company has given you"*; (4) recognition embedded in Slack/Teams, not a destination; (5) seasonal campaigns — Diwali, New Year, monsoon fitness, exam season — which beat feature depth for activation spikes; (6) a white-labelled employer-named hub, Reward Gateway's strongest attribution asset and cheap; (7) 24/7 support from day one, priced in, never left to HR; (8) unbundled clinical pricing.

**Non-defensibility, acknowledged.** The mechanic is copyable within 24 months — it is a quarter of engineering. The real moats are: supply density and category exclusivity in fragmented care (**purchasable now, window closing — Pluxee is already walking through it**); incumbents' own P&L constraints; and claim-and-decline data nobody else is collecting because nobody else pushes anything.

## 4.7 Who buys, when, and who we are actually against

- **"Why now" rests on engagement collapse and unspent budget, not attrition.** Engagement 24% → 19%, the steepest fall of any market. 70%+ increasing budgets while 14% achieve high engagement. **Never use the attrition framing — it is factually wrong in 2026.**
- **Selling window: October–January for an April start.** Zero-based budgeting organisations are more open to new entrants than activity-based ones, which roll the incumbent's line forward.
- **This is a displacement and consolidation sale.** Wellness (4–9% of HR budget) and engagement (10–12%) already exist and are funded — **but the product straddles at minimum four lines** (wellness, engagement, R&R, HR tech), needing either a senior sponsor who can re-pool budgets or a narrow single-line wedge.
- **Entry motion:** land one funded Programme for one cohort, from already-approved engagement/events/gifting money. No new budget line, no CFO conversation. Then Land → Calendar → Wallet → Platform → Displacement, with R&R displacement deferred to year three.
- **GTM segmentation** [working hypothesis, needs customer discovery — **not surveyed fact**]: at ~500 employees there is likely no dedicated Total Rewards function, so the HR Head decides personally and the CEO/CFO signs — fast, with high mortality if that person leaves. At ~10,000, the CHRO sponsors, VP Total Rewards specifies, and CFO/Procurement/IT Security/Legal-DPO gate — slow, but institutionally sticky once embedded.
- **HR leadership churn is high, and a successor CHRO owes nothing to a predecessor's vendor contract** [ASSUMPTION] — a named year-two renewal risk.

**Who we are actually against — the pack gives two readings and both are defensible:**
- **Reading A:** the real contest is **Plum and Pluxee**. The engagement incumbents cannot fund the fulfilment build; the benefits and insurance players can, and are already moving. *Any deck that positions primarily against Vantage Circle is fighting the previous war.*
- **Reading B:** be the second vendor in the room and do not attack Vantage Circle first. The SaaS prize is small (~₹10 lakh/year at a 5,000-employee account), the incumbent will discount to near-zero to protect voucher GMV, and migration risk with no upside makes it the hardest sale in the sequence.

**Nobody in India currently owns "experiences that make employees feel their employer is invested in their life."** Pluxee owns tax-efficient spend; Plum owns health risk and care. Neither's product pages list wellness, lifestyle, travel, learning, events or community. **But the budget is not white space — it is already allocated to meal cards and group health, both with better tax treatment than anything we can offer.**

**And the ROI artefact does not need inventing.** SEBI already specifies it — BRSR Core Attribute 5, invoice-backed spend as a percentage of revenue with coverage. **Roughly 65% of Indian orgs cannot produce the artefact their own regulator requires.** *One consequence, which contradicts our own vision statement: **HR cannot be fully abstracted from suppliers.** BRSR assurance needs invoice-level, category-split, auditable cost data. We can hide supplier management; we must still expose supplier cost data to HR and to assurers.*

**Confirm before circulating externally:** Vantage Circle lists Bajaj Finance on its public client page. That is either our strongest internal displacement reference or the most awkward slide in the deck.

## 4.8 How we measure, and when we stop

**Every denominator is ELIGIBLE headcount, fixed at period start.** Never active, never registered, never completers-only. This is an explicit refusal of the industry's denominator games — Advantage Club's 95% "utilization," Perkbox's 89% "activation," Reward Gateway's 72% "registered."

**The funnel:** Eligible (HRIS extract) → Activated (consented, reachable, **took any action on a release — claim, decline or open; not install, SSO or login**) → First claim (**supplier-confirmed completed experience only**) → Repeat claim (second completion within 90 days) → Sustained (≥1 completion in each of 3 consecutive months) → Laddered (3 claims in a month → Programme participation next quarter).

**What we publish:** weekly and repeat claim rate · repeat-experience rate · employer-attributed moments per employee per year · attribution rate (post-experience, employer correctly named) · **unclaimed value returned, printed as a failure metric on the first dashboard screen.**

**What we refuse to publish, named on the page with the reason:** activation, registration, points redeemed over allocated, login counts, total savings. **That refusal *is* the sales conversation** — it invites the CHRO to ask their incumbent for the same six items, and the incumbent cannot produce four of them.

*One internal tension to settle: one list proposes activation (% completing one fulfilled experience in the first 90 days) as a headline metric; another refuses activation outright as the category's vanity metric. They are not the same definition — the first is completion-based and defensible; the second is install-based and is not.*

**Acceptance criteria for the product:** release cadence ≥50 of 52 weeks · attributed reach floor **25% of eligible headcount by month 12** · attribution question **≥70% correct identification of the employer** on completions · unattributed budget above 40% is a product fault.

**Utilisation anchors, all of them, kept together:**
- Plan at **~25% regular users of eligible headcount** at mid-subsidy, range 15–35%. Not 60–80% — that is an enrolment number from a premium-priced package.
- **6% floor and 38% ceiling for a passive marketplace** (Plum's own disclosed figures). Anything above ~40% repeat utilisation must state a mechanism and attribute it to a deliberate Programme layer, not app quality.
- Anything above ~40% sustained MAU claims to beat YuLife's regulatory disclosure and needs to justify how.

**Seven kill criteria:**

| # | Trigger | What it means |
|---|---|---|
| K1 | Weekly claim rate **<20% of activated at week 12**, or **<15% at month 6** | The cadence mechanic is dead. Revert to credit density, or drop to monthly at higher value. |
| K2 | Attributed reach **<20% of eligible headcount at three quarters** | The north star fails; pivot to owned or white-labelled supply only. |
| K3 | **Claim → Programme → renewal flat at month 12** | **Named the most important of the seven.** |
| K4 | Partner-caused incidents **>2% of completions in a quarter**, or refund/re-provisioning **>5% of fulfilled gross value** | The supply model is wrong, not the support function. *Both thresholds are assumptions with no category benchmark.* |
| K5 | **Blended realised take below 8% after two quarters** | The flow-margin bet is dead. |
| K6 | Losing **more than half** of head-to-head deals where our honest measurement position met a competitor's manufactured metric | The measurement thesis is wrong and the pitch must change. |
| K7 | **Any employee-facing fee** | Not a metric. A line we do not cross. |

**Bet-1 kill criterion:** if after ten pilots the median second purchase is not larger than the first, the consolidation thesis is dead — **"we are an events agency with a dashboard."** Priced at a **73% cut in Year-3 gross profit (₹41.8 Cr → ₹11.3 Cr)** and LTV:CAC to 0.78×.

**One caution about K1.** The P&L is far less sensitive to claim rate than the strategy is — **a drop from 35% to 22% cuts stage-3 gross profit per employee by only 7%.** So the weekly claim rate needs to be a board-level metric with its own criterion, or a strategically fatal decline will pass unnoticed in the financials.

**The biggest risk is not that the mechanic fails. It is that the mechanic works and does not compound** — a healthy claim rate on cheap items that never converts into a Programme moment or a larger wallet at renewal. A very well-engineered coupon of the week. **The single most important thing to measure in the pilot is therefore not claim rate. It is the conversion from three-claims-in-a-month to Programme participation, and from Programme participation to renewal at a larger wallet.**

**And publish the expected reach band against price at sale time, in the contract, before the money is spent.** Wellhub is the only vendor in the category that does this and the evidence calls it disarming. **No Indian competitor does.** An honest 27% measured against a target we set wins a renewal; an honest 27% measured against a manufactured 95% loses one. That difference is the whole difference, and it costs nothing but nerve.

---

## What we are giving up, in one place

All chosen, all real, all with a price.

1. **The most profitable revenue in the category** — breakage, float and dormancy fees. GST-free, zero-COGS, zero-fulfilment. Written into contracts so we cannot quietly take it later. Cost: 38–190% of Year-3 base gross profit.
2. **Directory margins.** Reward Gateway's 47% EBITDA is unreachable and should never be quoted internally as an aspiration.
3. **The meal-card and FBP pool** — the largest, fastest-growing and best-tax-treated rupee in Indian employee benefits, whose exemption just quadrupled. And that growth pulls HR attention *toward* meal cards, raising our hurdle rate.
4. **The insurance envelope, and everything above ₹15,000 at individual level.** ~₹2.68 lakh crore forgone to retain ~₹40,000 crore.
5. **Travel** — the most emotionally resonant category, blocked because it is the most tax-hostile.
6. **Non-metro India in year one.** Forfeits pan-India RFPs for manufacturing, retail branch networks and public sector, and excludes part of Bajaj's own natural customer base.
7. **Every feature-comparison scorecard.** Advantage Club advertises 10,000+ brands. We ship three categories and lose the catalogue column of every RFP matrix in the market.
8. **The R&R system of record for two years.** We choose to be the second vendor in the room.
9. **Cheap supply, and therefore speed.** A directory competitor can be pan-India next quarter; we will look smaller than we are for eighteen months.
10. **The ability to quote a big number.** Our honest first report will land between Plum's 6% and Wellhub's ~25% while a competitor presents 95%. **We will lose deals to that, and we will usually not be told that is why.**
11. **Bajaj consumer brand equity at the point of use.**

---

## The five things to do next

1. **Get the two counsel opinions in writing** — tax (Sl.4 / Sl.6 / Sl.9, and the cap) and RBI (PPI status). Nothing else is safe to build against. Meanwhile, rename "credits" and "wallet" to "entitlement" everywhere.
2. **Close the engagement/events/gifting spend-per-employee number** from Bajaj's own corporate book or a purchased Mercer/Aon/WTW dataset. **Every price and wallet figure in every document is an assumption until it exists.**
3. **Confirm the Bajaj Finance / Vantage Circle relationship internally** before this circulates outside the group.
4. **Pick the wedge.** Fitness, screening or events — the pack currently says all three, and they imply different first hires and first contracts.
5. **Fix the four things that are simply wrong or unverified before anything reaches a deck:** the "tripled meal voucher" phrasing (it is 4×); the ITC-block grade; the Maternity Benefit Act section number; and the Cult.fit FY26 revenue figure (₹1,801.81 Cr vs ₹1,720.6 Cr, unresolved).
