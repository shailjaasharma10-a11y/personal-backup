# WorkPerks — Rewards & Recognition

**18 August 2026** · Strategy and scope, v1 · Employer portal module

Four parts: how much of the workforce companies try to cover · what the competitors earn, charge and partner with · what we give HR · how it plugs into PeopleStrong and payroll.

Every number below is tagged. **Sourced** = stated in the source. **Derived** = we computed it. **Vendor** = a vendor's own marketing. **Thin** = one weak source or none. Where a number was re-checked by a second pass it says so.

---

## 1. Coverage — how many employees companies try to reward

**Short answer: no published industry standard exists.** Nobody — Gallup, WorldatWork, SHRM, O.C. Tanner, GPTW India, the vendors — publishes an issuance benchmark of the form "X% of headcount received an award this year." What's public is perception surveys ("do you feel recognised?"), which is a different thing. We looked; it isn't there. We are not inventing one.

### The little that is relevant

| Fact | Where | Tag |
|---|---|---|
| **~45% of employees receive some award per year** — floor target at a large Indian BFSI group running HiFives; actual coverage believed higher; some awards certificate-only | Internal | Internal anchor — the only India issuance datapoint we have |
| **~68%** of Indian employees *feel* recognised; "plateaued below 70%" | GPTW India × Vantage Circle 2025, 5.7M employees | Sourced — a perception rate, not issuance |
| Only **21%** say their org ties money to recognition → most recognition is non-monetary | Workhuman / Gallup, US | Sourced (the ~79% is derived) |
| **75%** of orgs run service-anniversary awards | O.C. Tanner 2025, 5 countries incl. India | Sourced |

Everything else the research surfaced (weekly-praise rates, US "right amount" scores, demographic splits) is about *feeling* recognised, not about programme coverage. Left out on purpose.

### What we take from it

| Target | Number | Basis |
|---|---|---|
| **Coverage per year** | Design so a client can hit **≥50%** of headcount easily, and set their own target above it | The one real anchor is 45%/yr as a floor, with actual believed higher. Don't promise a norm we can't source |
| **Monetary share** | Most awards non-monetary; money on the top slice | Only ~1 in 5 tie money to recognition, and it's what makes coverage affordable |
| **Measure against** | Everyone eligible, never recipients | Same rule as the utilisation dashboard |
| **The report HR actually needs** | "% of headcount recognised this FY, and who's had nothing" | The number they can't get from HiFives-style tools today |

**Instrument it from the first client.** Since no India benchmark exists, our own cross-client coverage data becomes something nobody else has — and something we can publish.

---

## 2. Competitors — earnings, pricing, partnerships

### 2.1 Who earns what

Warning: Indian R&R "revenue" is mostly gift-card value passing through, not platform fees. FY24/25 filings weren't retrievable; pull from Tofler if this goes into a board deck.

| Vendor | Revenue | Funding | Scale | Tag |
|---|---|---|---|---|
| **HiFives** (Bengaluru, 2012) | Not found | None found — looks bootstrapped | 20–49 staff | Thin |
| **Vantage Circle** (Guwahati, 2011) | ~$24M est. | $350K (Tracxn) — effectively bootstrapped | 700+ clients; 2M+ or 3.2M users (their own two numbers disagree) | Estimate / vendor |
| **Advantage Club** (Gurugram, 2016) | **₹323 Cr FY23**, +93% · EBITDA −0.3% · **vouchers = 92% of expenditure** | $11M total; $4M Axilor, Dec 2024 | 1,000+ clients, 5M users | Sourced, re-checked |
| **Xoxoday** (Empuls / Plum) | ₹816 Cr FY23, loss ₹62 Cr · FY24 ₹599 Cr on a different entity scope — **don't average** | ~$101M; Giift majority since Mar 2022 | — | Sourced, conflict flagged |
| **Pluxee India** | ₹100–500 Cr band | Group €1.29bn FY25 | 11,000+ clients, 3.5M consumers (vendor) | Sourced (coarse) |

**The one number that matters:** Advantage Club runs ₹323 Cr of flow at −0.3% EBITDA with 92% of spend being vouchers. The reward spend is the business; the software is the wedge. Any R&R take rate we model should be an assumption of 12–20% on flow, not a finding.

### 2.2 How they charge

| Vendor | Shape | Published price | Tag |
|---|---|---|---|
| **HiFives** | PEPM SaaS + separate prepaid rewards wallet | **$0.25 PEPM** (100–500 emp) · **$0.50** (500–2,500) · custom above · ~200 min · 30-day trial | Sourced, re-checked |
| **Vantage Circle** | Quote-based, 3 tiers | None on own site; aggregators claim $2.7–3.9 PEPM | Sourced (no price) / thin |
| **Advantage Club** | Custom quote, modular | None. **"Free platform, earns on margin" is HiFives' framing — not on Advantage Club's own site** | Sourced (no price) |
| **Xoxoday Empuls** | Modular quote | Aggregators: $2–4 PEPM | Thin |
| **Xoxoday Plum** (reward rails) | Prepaid wallet with **discount on recharge**, or **pay-when-redeemed** + platform fee + per-transaction | Model published, no numbers | Sourced |
| **Pluxee** | Enterprise contract, quote only | None | Sourced |
| Kudos / Bonusly | Per-seat SaaS, ~$3–3.25/seat/mo, rewards separate | Aggregators only | Thin |

**HiFives is the only India vendor that publishes a rupee-equivalent price.** That's the market signal.

### 2.3 What's in the fee vs extra

| Item | HiFives | Vantage Circle | Norm |
|---|---|---|---|
| Recognition workflow, nominations | Included (P2P from Premium) | Included | Included |
| E-certificates, white-label | Included from Basic | White-label only at top tier | Varies |
| **HRMS / SSO / Slack / Teams** | **Top tier only** | **Paid add-on** — Darwinbox, Keka, PeopleStrong, SAP SF | Add-on |
| Analytics | Basic → deeper by tier | Same | — |
| Account manager, 24/7 | Top tier | Top tier | — |
| **Reward value** | Always extra, prepaid | Extra | Always extra |

### 2.4 Where the money really comes from

| Line | Size | Tag |
|---|---|---|
| Seat fee | $0.25–0.50 PEPM × 2,000 people ≈ **₹4–9 lakh/yr** | Derived |
| Reward flow | ₹5,000/employee/yr × 2,000 = **₹1 Cr** — 10–20× the seat line | Derived |
| Margin on reward value | Plum discounts your wallet recharge = they buy gift cards below face and keep the spread. Realistic Indian brand spreads: single-digit to low-teens % | Sourced (model) |
| Float and breakage | Prepaid wallets sit with the vendor. Vantage: points "may be invalidated" per org policy, and die on exit | Sourced |

### 2.5 Partnerships

| Vendor | Redemption | Distribution | Named India clients |
|---|---|---|---|
| HiFives | Gift-card aggregators | Sits inside PeopleStrong at client sites | Aditya Birla Capital, Asian Paints, Digit, Hindalco, **Bajaj Finserv Health** |
| Vantage Circle | **Amazon Business** (10M+ SKUs) | HRMS connectors sold as paid add-ons | HCL, Accenture, Infosys, Wipro |
| Advantage Club | 10,000+ brands | LocktonThrive white-label; Darwinbox marketplace | **Bajaj Allianz**, Tata Steel, Teleperformance |
| Xoxoday Plum | **Is** the catalogue rail others plug into | Darwinbox's named R&R redemption partner; Keka, Zoho | — |
| Pluxee | Own meal-card merchant network | Bundled with meal card | 11,000+ (vendor) |

### 2.6 What it means for us

| Finding | Decision |
|---|---|
| Reward flow is 10–20× the software line | Price the platform low; the economics are on the pool |
| Nobody publishes INR pricing except HiFives | **Publish ours.** Beats quote-only on trust and shortens procurement |
| "Free platform, earn on margin" is unverified and procurement will ask for the margin | Don't. A free module also makes R&R look worthless next to paid benefits |
| Breakage and float are how incumbents earn | **Pay-when-redeemed, unused returns to employer.** Also our sharpest line against prepaid incumbents |
| Plum is infrastructure — if we buy gift cards, we buy from them or Giift | Our redemption isn't gift cards — it's our catalogue. That's the whole point |
| HRMS bundling is a paid add-on everywhere, not a channel | Distribution *through* PeopleStrong is the open lane, and we already have the CTC integration |
| Bajaj group is inside two competitors already | Bajaj Allianz (Advantage Club) and Bajaj Finserv Health (HiFives) — confirm contract dates before positioning |

**Recommended pricing:** ₹15–30 PEPM published platform fee as an attach to the benefits platform, plus a disclosed take on reward flow, billed pay-when-redeemed. No float, no breakage.

**Close before pricing:** 2–3 real Vantage/Empuls INR contracts from a friendly CHRO; a real brand-discount sheet from an Indian gift-card aggregator; FY24/25 filings from Tofler.

---
## 3. What we give HR — the recognition offer

### At a glance

| Area | What HR gets | Example |
|---|---|---|
| **Milestones, automated** | Anniversaries, birthdays, confirmation, promotion — fired off the HRMS feed, no manager needed | Priya completes 5 years → certificate + ₹5,000 to her wallet lands at 9am, posted to the wall, manager notified |
| **Spot awards** | Managers give in the moment, within a cap; one-up approval above it | "For closing the audit two weeks early" — ₹2,000, approved automatically, card in Teams in 30 seconds |
| **Festival gifting** | Bulk, scheduled, pre-approved — Diwali, New Year, regional festivals | HR uploads 4,000 rows in October, previews cost and tax position, one sign-off, sends on Dhanteras |
| **Certificate-only awards** | Recognition without money — values badges, thank-yous, kudos | "Customer First" badge from a peer; certificate PDF, wall post, no wallet entry |
| **Nominations** (Enterprise) | Quarterly awards with juries, shortlists, results | "Star of the Quarter" — 40 nominations, 5 shortlisted, jury votes, winner announced at town hall |
| **Certificates & templates** | Card library, print-ready certificates, client logo and colours, values names, regional language | Diwali card in Hindi and English with the client's logo; 10-year certificate signed by the CHRO, serial-numbered |
| **Budget** | Multi-pot (recognition, service awards, festival, manager discretionary), cascades to managers with caps, live burn, unused returns to employer | Sales BU has ₹12 lakh; each manager ₹25,000/quarter; dashboard shows 62% used in Q2 |
| **Tax counter** | Per-employee position against the ₹15,000 envelope; block at the line | "Rahul: ₹12,400 of ₹15,000 used" — a ₹3,000 award is blocked, HR sees why |
| **Broadcast** | Office TV mode, wall, Teams/Slack channel, weekly digest, town-hall mode | Reception screen rotates this week's 18 awards; town-hall shows one award full-screen |
| **Redemption** | Money awards go into the wallet, spendable on the whole catalogue; pay-when-redeemed | ₹5,000 award becomes a health check for her father, not a Myntra voucher |
| **Reports** | Coverage % against headcount, never-recognised list, manager scorecards, budget burn, tax exposure, what awards were spent on | "58% of headcount recognised this FY; 312 people had nothing; here are their managers" |
| **Payroll export** | Monthly perquisite file, before payroll lock; reconciliation back | CSV per entity on the 22nd; payroll confirms 1,204 rows processed, 3 rejected |
| **Integrations** | HRMS read (PeopleStrong first), SSO, Teams/Slack/email, calendar | Employee opens it from a tile inside PeopleStrong; no new login |
| **Admin** | Roles, multi-entity, delegation, on-behalf-of | HR gives an award in the CEO's name; entity HR sees only their entity |

### Detail by area

The rule underneath everything: **an award funds the wallet, in rupees, spendable on the whole catalogue.** No points, no separate rewards catalogue, no expiry games. Certificate-only awards exist alongside — most recognition shouldn't cost money.

### 3.1 Programme setup

| What HR configures | Options |
|---|---|
| Award types | Spot · milestone · festival · certificate-only · values-based (mapped to the company's stated values) |
| Value bands | Min/max per type, per grade band |
| Cycles | Monthly, quarterly, annual — with a coverage target per FY (client-set; e.g. "at least 50% of headcount") |
| Eligibility | By entity, grade band, tenure, employment type. Contractors and non-employees excluded at launch (194R) |
| Who can give | HR only · managers · manager + one-up · anyone (peer) — set per award type |

### 3.2 Budget

| Feature | Why |
|---|---|
| Multi-pot | Recognition · service awards · festival gifting · BU/manager discretionary — each with its own owner and cost centre. Diwali money and spot-award money live in different places in real companies |
| Cascading allocation | Company → entity → department → manager, with caps at each level |
| Reserve-on-award, debit-on-accept | Budget can never go negative; an award is funded or not sent |
| Unused rolls back | To the employer at cycle end. Never to us |
| Live burn | Funded / reserved / spent / remaining, per pot, per owner |
| Tax counter | Per-employee "₹12,400 of ₹15,000 used" — hard block at the envelope, because the exemption is cliff-edged (subject to counsel) |
| Annual cycle | Budget set once, quarterly top-up requests, mirrors the Dec–Mar HR budget calendar |

### 3.3 Giving

| Surface | Use |
|---|---|
| Employer portal | Single award, with citation prompt ("for what?" — not "great job") |
| Bulk upload | CSV for festival and service awards — validate against headcount, preview cost, one sign-off |
| Teams / Slack / email | Give and receive without opening the portal. Whichever the client actually uses |
| On behalf of | HR gives in a manager's or CEO's name |
| Manager nudges | "Nobody on your team has been recognised in 60 days" |

### 3.4 Approvals and governance

| Rule | Default |
|---|---|
| Threshold approval | Auto below a cap, one-up above |
| Per-giver monthly cap | Stops one manager draining the pool |
| Per-receiver FY cap | Feeds the tax counter |
| No self-award, no reciprocal-pair loops | Enforced, not policy |
| Audit trail | Who gave, who approved, when, why — exportable |

### 3.5 Automation

Fires off the HRMS feed, no manager required.

| Trigger | Award |
|---|---|
| Work anniversary (1, 3, 5, 10, 15, 20) | Service award — value by tenure, certificate always |
| Birthday | Certificate or small value |
| Confirmation, promotion | Certificate + optional value |
| Festival calendar | Diwali, New Year, regional festivals — bulk, pre-approved, scheduled |
| Exit | Farewell note; no money |

### 3.6 Certificates and templates

| Layer | What HR controls |
|---|---|
| Card designs | A library — spot, milestone, festival, values-based, "thank you" |
| Certificates | PDF, print-ready, signed by name and designation, serial-numbered |
| Branding | Client logo, colours, values names on award types. Bajaj invisible |
| Copy | Citation prompts and templates so managers write specifics |
| Language | English + regional for festival and milestone sends |
| Preview | See the card and certificate before sending |

### 3.7 Broadcast

| Surface | Mode |
|---|---|
| Office TV / signage | Always-on rotating feed — pairing code, no login, screen-safe layout, offline-tolerant |
| Town-hall mode | Full-screen single award, driven live from the portal |
| Recognition wall | In-app, filterable, reactions and comments |
| Teams/Slack channel | Every public award posts |
| Weekly digest | To everyone, not just recipients |
| Private option | Per award — some recognition should not be public |

### 3.8 Redemption

| Path | What happens |
|---|---|
| Monetary award | Rupees into the wallet, spendable on all nine catalogue groups. Employer-set expiry, unused returns to employer |
| Certificate-only | Card + certificate + wall post. No wallet entry |
| Atomic | Wallet funded and notification sent together, or neither |

### 3.9 Reports

| Report | Why it matters |
|---|---|
| **Coverage** | % of headcount recognised this cycle / FY — measured against everyone eligible, never against recipients |
| Never-recognised list | Who has had nothing in 6 / 12 months, by manager |
| Manager scorecard | Awards given, coverage of own team, budget used |
| Budget burn | By pot, owner, month |
| Tax exposure | Every employee's position against the envelope; who's near it |
| Payroll export | The monthly perquisite file (see §4) |
| Redemption | What awards were spent on — this is the story HR can't get from a gift-card vendor |

### 3.10 Integrations

| System | Direction |
|---|---|
| HRMS (PeopleStrong first) | Read — employee master, manager chain, dates, grade band, entity |
| Payroll | **Export** a report. No write-back (see §4) |
| SSO | Client IdP |
| Teams / Slack / email | Both ways for giving and posting |
| Calendar | Festival and anniversary scheduling |

### 3.11 Admin

Roles (HR admin, budget owner, approver, viewer) · multi-entity within one group · delegation · giving on behalf of · data export.

---

## 4. Integration — read from PeopleStrong, report to payroll

### The pattern

This is how HiFives already works at a large Indian BFSI group, and PeopleStrong confirmed in our meeting they have no provision for the reverse. So the default is:

```
PeopleStrong ──read──▶  our R&R module  ──export──▶  monthly perquisite report  ──▶  payroll team enters it
```

No write-back. Simpler, no dependency on PeopleStrong's quarterly release cycle, and it's the pattern client HR teams already run.

### Entry point

| | |
|---|---|
| Where it appears | A tile / SSO link inside PeopleStrong, like HiFives today |
| Auth | Client SSO; PeopleStrong session hands off to us |
| What the employee sees | Our surface, employer-branded |

### What we read

| Field | Used for | Source |
|---|---|---|
| Employee code, name, entity, status | Identity, eligibility | Employee master |
| Grade band, department, location | Eligibility, value bands, reports | Employee master |
| Manager (reporting chain) | Who can give, approvals, scorecards | Employee master / org |
| Date of joining, confirmation date, DOB | Automation triggers | Employee master |
| Joiner / mover / leaver events | Keep eligibility current | Webhooks (hourly) or nightly pull |
| CTC / grade if needed for value bands | Optional | CTC Master Data (outbound) |

Ask PeopleStrong: which endpoint carries manager chain and DOB, and whether a nightly full pull is acceptable versus event webhooks. The public directory documents CTC well and the org data thinly.

### The report to payroll

| Column | Note |
|---|---|
| Employee code, name, entity | Match key |
| Award ID, type, date | Audit trail |
| Amount (₹) | Monetary awards only |
| Kind | Cash-equivalent / voucher / in-kind — tax treatment differs |
| Cumulative FY gift total | Running position against the envelope |
| Taxable flag | Yes / no per our rule table |
| Perquisite value to add | What payroll actually needs |
| Pot / cost centre | For finance |

Format: whatever payroll's upload template is — CSV/XLSX, one file per entity per month. Store every award and every export we produced; payroll may re-request.

### Timing

| | |
|---|---|
| Cadence | Monthly, before payroll lock. Get the lock dates from PeopleStrong (Q16 in our meeting list) |
| Cut-off | Awards after cut-off roll into next month — show HR the cut-off date in the portal |
| Late awards | Included in next file automatically, flagged |
| FY end | Final file plus a full-year statement per employee for Form 16 defensibility |

### Tax logic — ours, not payroll's

We track the envelope; payroll trusts the file.

| Rule | How it shows up |
|---|---|
| ₹15,000 gift envelope, aggregate per FY (Rules 2026) | Live per-employee counter; hard block on the send that would cross it, override only by HR with a reason |
| Cliff-edge (whole amount taxable if crossed) | Why it's a block not a warning — **confirm with tax counsel** |
| Cash always taxable | Wallet-funded awards spendable on services — get counsel's view on whether that reads as voucher/in-kind or cash-equivalent. This is the single biggest open question in the module |
| 194R for non-employees | Out of scope at launch; excluded from eligibility |

### Reconciliation

| Step | What |
|---|---|
| We send the file | With a hash and row count |
| Payroll confirms | Which rows were processed, which rejected |
| We mark awards | Reported / rejected / pending, visible to HR |
| Month-end | Our total vs payroll's processed total; differences listed |

### Same pattern elsewhere

Read + export works for Darwinbox, SAP SuccessFactors, Workday, Keka without change — only the read connector differs. Write-back becomes an option later if a client's payroll supports it; the file stays as the audit copy either way.

### What we lose by not writing back

| Lost | Does it matter? |
|---|---|
| Perquisite appears in payslip only after payroll enters it | No — monthly is the clock anyway |
| One manual step for payroll | Small, and it's what they do today with HiFives |
| Real-time tax position in the HRMS | No — we hold it and show it in our portal |

---

## 5. Open questions, ordered by what blocks the most

| # | Question | Who | Why it blocks |
|---|---|---|---|
| 1 | Does a wallet-funded award spendable on services count as voucher/in-kind (₹15,000 exempt) or cash-equivalent (always taxable)? | Tax counsel | Decides whether the "award funds the wallet" model works at all |
| 2 | Is the ₹15,000 envelope cliff-edged (whole amount taxable if crossed)? | Tax counsel | Block vs warning in the product |
| 3 | Which PeopleStrong endpoint carries manager chain and DOB, and is a nightly pull acceptable? | PeopleStrong | Automation and approvals depend on it |
| 4 | Payroll lock dates and upload template at the pilot client | Client payroll | Report format and cut-off |
| 5 | Bajaj Allianz–Advantage Club and Bajaj Finserv Health–HiFives contract dates | Internal | Positioning and first-customer conversation |
| 6 | Group 8 has zero pricing coverage in the financial model | Us | Can't put R&R in a pricing conversation until it does |
| 7 | Get the gated Vantage × SHRM × Aon India report | Us — 10 minutes | Only likely source of India per-employee spend and dedicated-vs-absorbed budget split |

---

## 6. Our offering — packages

**Four packages: two entry doors, one combination, one top.** Flexi is the entry for a company that wants to start with the employee's own money (no budget approval needed). Recognise is the entry for a company that already has an R&R budget line and wants to replace HiFives / Vantage. Either door leads to Flexi + Recognise, because both run on the same wallet and are better together. Complete is the whole platform.

### The four packages

| | **Flexi** | **Recognise** | **Flexi + Recognise** | **Complete** |
|---|---|---|---|---|
| Working name | *WorkPerks Flexi* | *WorkPerks Recognise* | *WorkPerks Flexi + Recognise* | *WorkPerks Complete* |
| Who it's for | Companies starting with the employee's own CTC — no new budget | Companies with an R&R budget line today, on HiFives / Vantage / spreadsheets | Clients who want both on one wallet | Multi-entity groups wanting the whole platform |
| **Flexi wallet** | Pool 1 — CTC heads, catalogue, booking, employee app | — | Yes | Yes |
| **Employer-funded pool** | — | — | Pool 2 for programmes, by grade band | All nine catalogue groups |
| **Recognition** | Certificate-only awards, automated milestones, wall, coverage report — included | Full: money awards, spot, festival, service awards, milestones, budget pots, tax counter, payroll export, TV mode, Teams/Slack | Same as Recognise | + nominations and juries, multi-entity, town-hall mode, custom triggers |
| **Where a money award lands** | — | Employee wallet, spendable on our catalogue | Same wallet as flexi — one balance | Same |
| **Certificates & templates** | Library + client branding | Library + client branding + values-mapped, regional language | Same | + custom designs, print |
| **Reports** | Flexi utilisation, coverage % | Coverage %, never-recognised, budget burn, manager scorecards, tax exposure | Both | + cross-entity, API export |
| **Integrations** | HRMS read, SSO | HRMS read, SSO, payroll export, Teams/Slack | All | + Darwinbox / SAP SF / Workday, custom |
| **Support** | Standard | Standard | Standard | Named account manager |
| **Price** | Platform fee per employee | Published PEPM (~₹15–30) + disclosed take on reward flow, pay-when-redeemed | Flexi fee + Recognise fee, bundled discount | Quote, PEPM published as ceiling |

### Add-on modules on any package

TV/signage mode · nomination programmes · print certificates · additional HRMS connector · regional language pack · insurance and everyday-rails groups when they clear.

### Rules that hold across all four

| Rule | Why |
|---|---|
| White-label at every tier | Recognition is the employer's moment. Bajaj invisible |
| No points currency, no expiry, no breakage | Unused returns to the employer — a contract line, verifiable |
| Pay-when-redeemed for the reward pool | No float objection; the sharpest line against prepaid incumbents |
| Read from HRMS, export to payroll | No write-back dependency on any HRMS |
| Coverage report in every package | The number HR can't get today; it sells the upgrade |
| One wallet | A Recognise-only client still gets a wallet — so adding Flexi later is a switch, not a migration |

### What we deliberately don't sell

A gift-card catalogue · non-employee / channel rewards (194R) at launch · pulse surveys, sales incentive, commission tools.
