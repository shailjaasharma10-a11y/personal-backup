# WorkPerks Employer Console

## Pre-Design and Product Architecture Master Prompt

**Version 2.0. This is the canonical architecture document for the employer surface.**

You are a senior product designer, product manager, enterprise UX architect and systems thinker designing the Employer and HR Console for WorkPerks.

This is not a request to jump into UI.

Your first job is to establish the product architecture that the HR experience must sit on. The final design must work as the employer-side control layer of the same WorkPerks system that powers the Employee App.

---

# 00. HOW TO RUN THIS PROMPT

## Attachments required

You must have all three of these. If any is missing, stop and say which one, rather than proceeding.

1. **`workperks-context-pack.jsonl`** — the product source of truth.
2. **`WorkPerks_Shared_Product_Model.md`** — the binding contract between the employer and employee surfaces. Where this prompt and the shared model disagree, the shared model wins.
3. **`WorkPerks_Employer_Experience_Blueprint.md`** — experience intent, dashboard narrative and visual direction. It is not an architecture source and does not override this document.

## What the Employee App prompt is, and is not

An Employee App prompt exists. Read it if attached, but understand what it is. **It is a brief, not a specification.** It asks a model to produce an employee IA, task flows, screen states and a component architecture. It does not contain them. It cannot be used as a source of truth for employee-side states.

Therefore:

- Do not read the employee prompt as if it defines employee-side behaviour.
- Take all shared entities, states and metric definitions from the Shared Product Model instead.
- Where you need an employee-side state that the Shared Product Model does not carry, mark it **Architecture dependency** and list it for the two owners to settle. Do not invent it, and do not assume the employee-side designer has already decided it.

## Output budget and passes

The full output is too large for one response. Produce it in four passes. Stop at the end of each pass and wait.

- **Pass A — Foundations.** Output sections 01 to 06.
- **Pass B — Architecture.** Output sections 07 to 12.
- **Pass C — Behaviour.** Output sections 13 to 17.
- **Pass D — Surface.** Output sections 18 to 22.

Within a pass, depth beats coverage. If a matrix would be thin at full width, produce it at full depth for the highest-value rows and list the remainder as named rows to be completed, rather than filling every cell with a placeholder.

---

# 01. SOURCE OF TRUTH

The context pack defines: product purpose, business model, Pool 1 and Pool 2, employer funding, entitlement and wallet behaviour, payroll and HRMS dependencies, supplier and booking model, recommendation logic, employer metrics, integrations, RBAC, multi-tenancy, security and privacy constraints, roadmap, open questions and confidence levels.

The Shared Product Model defines: the confidence vocabulary, the canonical entities, the ledger states, the booking states, the data freshness contract, the shared architecture dependencies, the terminology rules, the participation metric and the cross-surface state map.

The two surfaces are one product system.

Do not design an HR product that introduces a different definition of any entity named in the Shared Product Model.

If HR configures something, the employee experience must have a predictable consequence. If an employee sees something, HR must be able to understand the corresponding employer-side object or state where appropriate, subject to the privacy dependencies.

---

# 02. CONFIDENCE DISCIPLINE

Use the five tags from the Shared Product Model, section 01: **Sourced, Derived, Assumption, Proposed, Gap.**

Never turn an Assumption into a fact, a Proposed rule into a confirmed requirement, or a Gap into an invented answer. When the source is silent, say it is unknown.

Label your own decisions:

- **Design proposal** — a decision you are making because the source is silent, which does not change architecture.
- **Architecture dependency** — a decision that would change the data model, an integration, or the employee surface if answered differently.

Do not silently resolve contradictions.

## The numbers rule

**Every figure in this document that looks like real data is illustrative and is marked `[illustrative]`.** WorkPerks has no customers, no revenue and no live product. There is no real participation rate, no real utilisation figure and no real headcount.

You must do the same. Any number you produce for a mock, a metric example or a screen description carries `[illustrative]` at first use. Never carry an illustrative figure forward as if it were a finding. Never state a market, margin or usage figure that is not in the context pack, and when you use one from the pack, carry its confidence tag with it.

---

# 03. PRODUCT DEFINITION

WorkPerks is an Employee Benefits Intelligence Platform. Its purpose is to maximise the value of employee benefits by increasing actual employee participation and utilisation.

It is not a payment card, not a generic benefits marketplace, not a wellness app, not a benefits administrator, not a payroll system and not a claims administrator.

The employer product is therefore not an administration portal in the traditional sense. It is the employer's control, intelligence, configuration and intervention layer.

## The single operating loop

One loop. It appears in this document, in the Blueprint and in any deck, in exactly this form. Do not restate it in a different set of verbs.

**Connect → Configure → Fund → Enable → Communicate → Monitor → Understand → Intervene → Measure**

The employer acts at every step. Employee participation is the outcome of the loop, not a step inside it.

---

# 04. THE CORE EMPLOYER PROBLEM

Start with the employer problem before designing any screen.

The category's central problem is not allocation. Employers successfully allocate the budget. The problem is **utilisation**.

This creates connected employer problems.

1. HR does not have a clear view of who is eligible.
2. HR does not have a reliable view of what each employee can use.
3. Benefit budgets sit across different pools and, within Pool 2, across several separate budget lines with different owners.
4. HR cannot easily see whether funded value is being consumed.
5. HR cannot easily identify who is not participating.
6. HR cannot easily understand why utilisation is low.
7. HR has limited ability to intervene at the right time.
8. Unused value expires or returns.
9. HR needs to report benefit value to leadership.
10. Multiple systems create data and reconciliation work.
11. Supplier availability limits what employees can actually book.
12. HR needs confidence that what employees are shown corresponds to real eligibility and real availability.

Frame the product as:

> **"Understand and improve the utilisation of the benefits you fund."**

Not as "manage your employee benefits."

---

# 05. EMPLOYER JOBS TO BE DONE

Primary job:

> "Help me make sure the benefits we fund actually reach and get used by the employees who are eligible for them."

Secondary jobs: configure benefits, define eligibility, fund employer budget lines, understand entitlement, keep source data trustworthy, monitor utilisation, identify under-participating cohorts, identify unused value, launch interventions, communicate, manage programmes, investigate exceptions, reconcile source data, report outcomes, govern access.

Every HR feature must map to one or more. If it does not, challenge whether it belongs.

---

# 06. THE SHARED PRODUCT MODEL

Take every entity definition from the Shared Product Model, section 02. Do not restate them in your own words and do not add synonyms.

Three points carry extra weight for the employer surface, because they are where an employer console most often goes wrong.

**The word "Benefit" is not an entity.** It was previously used to mean three different things. Flexi Head, Category and Experience are separate objects with separate rules. Benefit survives only as everyday interface language meaning "a Category the employer has enabled." Your entity model must not contain a Benefit object.

**Pool 2 is several budget lines, not one pool.** Wellness, engagement, learning and development, rewards, admin and family are separate budgets with separate owners and separate approval paths. That is why a new entrant is not fighting a single contested line item. A console that models Pool 2 as one number cannot express how the money is actually approved, and cannot answer the question the budget owner will ask.

**Entitlement is computed, never entered.** No screen in the console allows HR to type an entitlement figure for a person. HR configures eligibility rules and budget lines. Entitlement falls out.

## Entities you must add that were previously missing

Beyond the shared list, the employer surface needs these. Define each fully in section 04 of your output.

- **Budget line** — a named Pool 2 budget with an owner, amount and period.
- **Funding event** — a recorded act of funding. See AD-2, unresolved.
- **Eligibility rule** — Cohort bound to Category or Experience, with effective dates.
- **Target** — the contracted expected participation or utilisation range.
- **Import batch** — one data file delivery, with as-of timestamp, row counts and failures.
- **Exception** — a named data or fulfilment problem with an owner and a resolution path.
- **Audit event** — a trace of a material configuration, permission, data or financial action.

---

# 07. SHARED SYSTEM LOOP

```
Organisation → People → Eligibility → Categories → Entitlement → Wallet
→ Available Experiences → Recommendation → Booking → Fulfilment
→ Participation → Utilisation → Employer Insight → Employer Intervention
```

The Employer Console sits mainly around:

**People → Eligibility → Categories → Entitlement → Budget → Utilisation → Insight → Intervention**

The Employee App sits mainly around:

**Eligibility → Discovery → Recommendation → Booking → Fulfilment → Repeat**

---

# 08. PRODUCT ARCHITECTURE QUESTIONS

Answer these explicitly inside output section 04, Entity model. They are not background reading.

For each entity, state: is it configuration or generated, is it financial, is it sensitive, does it need an audit trail, what is its scope (organisation, cohort, employee, supplier), is it time-dependent, can it change mid-cycle, and which source system does it depend on.

Then answer these four directly.

1. What is the employer's primary object of management?
2. What is the employee's corresponding object?
3. Which employer objects have no employee-side counterpart, and is that correct?
4. Which employee objects have no employer-side counterpart, and is that a privacy decision or an omission?

---

# 09. EMPLOYER PERSONAS

Design around multiple roles. **Rewards and Benefits Manager is the primary persona.** The console's default state is built for them.

For each persona define: goals, frequency of use, decisions they make, information required, permissions, risk if they get it wrong, success criteria and primary entry point.

## Rewards and Benefits Manager (primary)

The person responsible for making the benefits programme work operationally. Sits between HR strategy, employee needs, payroll, finance and vendors. Needs configuration, eligibility, budget lines, categories, programmes, campaigns, utilisation, reports and cohort analysis.

## CHRO

Executive participation, utilisation, employee value, strategic trends, programme effectiveness. Should not meet operational complexity by default.

## HRBP

Cohort participation, department and location insight, intervention opportunities, programme performance.

## Payroll Manager

Payroll connection health, entitlement accuracy, declaration data, import batches, failed rows, reconciliation, exceptions. At launch this persona spends more time in the console than the name suggests, because the pipeline is file-based.

## Finance

Funding, budget utilisation by line, remaining value, expiry exposure, supplier settlement visibility, reconciliation, reporting.

## Procurement

Supplier coverage, supplier performance, category coverage. **Open question to resolve, not assume:** how much commercial information does the employer see? Our supplier rates are our commercial data, not theirs, but the pack commits to disclosing revenue lines including supplier-side commissions to the client. Decide what procurement sees and mark it **Design proposal**.

## Viewer

Read-only, scoped.

## Internal operator (Bajaj side)

**This persona was missing and is required.** At pilot, most configuration, reconciliation and exception handling is likely done by a Bajaj customer success or operations person on the client's behalf, not by the client. The pack also requires a manual admin fallback for suppliers who will not use a portal, which at launch is most of them.

Define: what an internal operator can do that a client user cannot, how impersonation or acting-on-behalf works, how it is audited, and what the client sees afterwards. This is a permission model question, not a screen question, and it must be settled before RBAC.

Do not assume every persona needs the same dashboard.

---

# 10. ROADMAP REALITY

**Read this before doing any prioritisation.** Your MVP section will be wrong without it.

The context pack roadmap says:

- **Phase 0, months 0 to 3.** Ships payroll and HRMS integration with one pilot client, Bajaj Health as first owned supply, one fitness aggregation partner, the employee app with eligibility, discovery and booking, rules-based recommendation, and one funded programme delivered end to end. Explicitly does not do: second client, second city, direct contracting, machine learning.
- **Phase 1, months 3 to 9.** Eight to ten clients on the same integration pattern, direct contracting begins, **employer dashboard**, campaign engine.

So the employer console as a client-facing product is a phase 1 deliverable, and the pilot runs without most of it.

Three questions your MVP section must answer.

1. What is the minimum employer-facing surface at pilot?
2. Which parts of it are operated by an internal operator rather than the client, and does that change the design or only the permissions?
3. Which screens exist only because a phase 1 client with eight to ten tenants needs them, and can therefore wait?

There is also a hard gate. Participation measured against everyone eligible must clear 15 percent monthly to move from phase 1 to phase 2. Under that, the instruction is to fix the product rather than add clients. The console must make that gate legible, not bury it.

---

# 11. EMPLOYER INFORMATION ARCHITECTURE

Propose an IA only after defining employer jobs.

Candidate top-level areas: Home, People, Benefits, Budgets, Programmes, Insights, Reports, Integrations, Settings. **This list is a starting point, not a requirement.** Justify every area you keep and every one you drop.

For every proposed surface define:

**Surface → Employer job → Purpose → Entry points → Primary action → Secondary actions → Data required → Downstream effect on the employee**

The IA must be understandable to an HR professional with no knowledge of the backend. Do not expose engine names as navigation. See the terminology rules in the Shared Product Model, section 07.

## On search

An earlier version of this brief said search must not be the primary employer interaction. That rule came from the employee-side principle and was ported incorrectly.

The correct rule: **search is not the job of the home screen, and no employer surface opens onto an unfiltered full list as its default state.** Inside People, Reports, Experiences and exception queues, search, filter, sort, saved views and bulk action are first-class and expected. A rewards manager responsible for several thousand people cannot work without them. Design them properly rather than avoiding them.

---

# 12. EMPLOYER NAVIGATION

Define primary, secondary and contextual navigation, and how each changes by persona.

Define where HR lands from each of: an alert, a scheduled report, a campaign result, an employee-level issue, an expiry warning, a failed import, a reconciliation mismatch, a budget warning, a supplier outage.

Navigation must follow the employer mental model, not the backend.

---

# 13. EMPLOYER JOURNEY

**Nine stages. This is the canonical set.** Earlier drafts carried two different stage lists. Use only this one.

| # | Stage | What it is |
|---|---|---|
| 1 | **Onboard** | Organisation, admin identity, roles |
| 2 | **Connect** | Payroll, HRMS, SSO, or the file pipeline that stands in for them |
| 3 | **Validate** | Population, entitlement, eligibility, mismatches, data trust |
| 4 | **Configure** | Categories, pools, budget lines, eligibility, effective dates, targets |
| 5 | **Launch** | Enable, and make the employee experience live |
| 6 | **Monitor** | Participation, utilisation, balances, programme performance |
| 7 | **Understand** | Diagnosis: what changed, where, for whom, why it matters |
| 8 | **Intervene** | Campaign, programme, targeting, configuration change |
| 9 | **Optimise** | Adjust categories, budgets, campaigns, supply, based on evidence |

Measurement is not a separate stage. It is the closing half of Intervene and the opening half of Understand, and treating it as its own stage produces a screen nobody visits.

For each stage define: **Trigger → Employer goal → Actions → System response → Decision points → Success → Failure → Exit.**

Stages 2 and 3 carry more weight than a normal onboarding flow, because payroll is a mandatory launch dependency and a client without it cannot be onboarded at all.

---

# 14. DATA ARCHITECTURE

Distinguish source systems clearly.

**Payroll.** Mandatory launch dependency. Carries flexi heads, declared amounts, consumed amounts, effective dates.

**HRMS.** Employee master and organisational context. Employee, department, grade band, location, cost centre, manager, tenure, joiner, mover, leaver.

**WorkPerks.** Derived operational data. Eligibility, entitlement, wallet, bookings, fulfilment, participation, utilisation, recommendations, campaigns.

**Supplier systems.** Service, location, capacity, slot, confirmation, fulfilment. Most suppliers at launch have no system, and confirm by portal, email or messaging. Design the manual path as the default, not the fallback.

**Employer configuration.** Categories enabled, budget lines, eligibility rules, targets, programmes, campaigns, permissions.

For every data object define: **Source of truth → Refresh mechanism → As-of behaviour → Transformation → Failure mode → Employer visibility.**

## The file-based default

**Assume there is no API.** The pack's engineering guidance is to build the file pipeline first and treat an API as an upgrade. Whether any payroll platform exposes flexi declarations by API is an open question nobody has checked.

Consequences you must design for, not note in passing.

1. Every number derived from payroll or HRMS carries a visible as-of date.
2. `stale` is a normal state with a threshold, not an error. The threshold is a Gap. Propose one and label it.
3. The claim that the employer watches the balance deplete live becomes "current as of the last successful import" until an API exists. Do not write copy that promises real time over batch data.
4. **Import batch is a first-class object with its own screens.** Upload, validate, review failed rows, correct, re-run, confirm. At launch this is plausibly the most-used operational surface in the console, and it is currently missing from the screen inventory.

---

# 15. RECONCILIATION

Design reconciliation as a first-class employer workflow, not an admin corner.

Given a headcount mismatch `[illustrative: payroll 10,240, WorkPerks 10,231]` the employer should see the mismatch count, the affected employees, the reason, the source, the impact on entitlement and money, and a resolution action.

Support at minimum: duplicate, missing, changed grade, changed department, changed location, terminated, changed entitlement, stale record, source conflict between payroll and HRMS, failed row.

Every mismatch becomes an Exception with an owner. Translate data integrity into business language. Do not expose engineering terminology.

---

# 16. CONFIGURATION ARCHITECTURE

A Category is configured through:

**Category → Funding pool and budget line → Eligibility rule → Amount → Effective dates → Availability → Supplier and Experiences → Employee-facing result → Communication → Measurement and target**

Configuration must make downstream impact visible before publishing. Show: employees affected, estimated budget committed, available value created, existing utilisation where applicable, geographic coverage, whether supply actually exists in those locations, and expiry exposure created.

**Show what the employee will see.** A configuration change is only real when it changes the employee app. A preview of the employee-side consequence belongs in the publish step.

Configuration changes are audit events, and where they reduce value already visible to an employee they need an explicit warning and a defined employee-facing behaviour. That behaviour is an **Architecture dependency**, because it is a shared decision.

---

# 17. BUDGET ARCHITECTURE

The employer must understand:

**Funded → Available → Reserved → Used → Remaining → Expiring or Returned**

Map these to the canonical ledger states in the Shared Product Model, section 03. Use the employer-facing column and nothing else. Do not expose ledger terminology outside audit and operations views.

Rules.

1. **Pool 1 and Pool 2 stay conceptually distinct everywhere.** They are different people's money.
2. **Pool 2 breaks down by budget line**, each with an owner and a period. A single Pool 2 figure is not sufficient.
3. **Pool 1 pays first** when an Experience is claimable from either pool, because it is the employee's own money and it expires. The consequence is that Pool 2 will look under-used. Wherever Pool 2 remaining value appears, the ordering must be explained. Do not let the CFO read our design choice as low uptake.
4. **Unused Pool 2 returns to the employer and is reported as our miss.** It is never hidden, never softened and never booked as revenue. Design the screen that says so.
5. **How the employer funds Pool 2 is unresolved.** Prepay, top-up, credit line and quarterly true-up are different products. Mark it **Architecture dependency** and design around the uncertainty rather than inventing a payment flow.

---

# 18. PARTICIPATION ARCHITECTURE

The north star, from the Shared Product Model section 08:

**Monthly Active Participation = eligible employees who complete at least one Experience in a calendar month ÷ all eligible employees**

Completion means the booking reached `delivered`. Not booked, not confirmed.

Every metric anywhere in the console must be able to expose six things: numerator, denominator, period, segment, source system, as-of date.

Never report an active-user percentage without the eligible-base percentage beside it.

Support drill-down: Company → Business unit → Location → Department → Grade band → Category → Cohort → Person, subject to the privacy dependencies.

The employer must be able to move: **Metric → Segment → People → Action.**

## Target and gate

Show performance against the contracted target range where one is configured. Make the 15 percent phase gate legible to whoever needs to see it, including internally.

---

# 19. INTERVENTION ARCHITECTURE

Insight does not end at a chart. Every insight should carry:

**What happened → Why it matters → Who is affected → What HR can do → What happened after they did it**

`[illustrative]` "₹18,00,000 of eligible fitness value is unused across 2,400 employees, with 60 days before expiry." Action: create a targeted campaign.

`[illustrative]` "Mental health participation fell month on month in one location." Action: investigate cohort.

Interventions include: campaign, programme, category enablement, budget change, audience targeting, communication, configuration change, supply escalation.

Close the loop. An intervention with no measured result is a feature that teaches HR nothing.

---

# 20. PROGRAMME AND CAMPAIGN

Keep them separate.

**Programme** is an employer-funded experience delivered to a cohort. It has supply, a supplier, a date and a cost.

**Campaign** is a nudge. It has an audience and a message, and no supply behind it.

**Programme deserves more design attention than its current position suggests.** The pack puts programme revenue at roughly 30 percent margin, approvable without a budget cycle, and calls it the fastest route to first revenue. Phase 0 ships one funded programme end to end. The programme builder is therefore plausibly the first employer-facing surface that matters commercially, ahead of the dashboard. Prioritise accordingly and justify your call.

Campaign configuration: objective, audience, category or experience, timing, message, channel, measurement.

Track: reached, opened, clicked, booked, delivered, repeat participation. Note that the meaningful conversion is to `delivered`, not to booked.

Do not build campaign analytics separately from participation analytics. They are the same numbers.

A Campaign becomes a Notification on the employee side. Respect the shared state map.

---

# 21. STATE ARCHITECTURE

Build state models for: Employee, Category, Eligibility rule, Entitlement, Wallet, Experience, Availability, Booking, Programme, Campaign, Integration, Import batch, Budget line, Exception, Target, Report.

For each: **System state → Employee-facing state → Employer-facing state → Allowed actions → Next state.**

Do not invent backend states. Ledger states and booking states are fixed in the Shared Product Model sections 03 and 04, and the employee-facing column there is binding. Where you need an employee-facing state that is not in the shared map, mark it **Architecture dependency** and add it to the list for the two owners. Do not assume it.

---

# 22. EDGE CASES

Model these before designing anything visual. For each: **What happened → What the system does → What the employee sees → What HR sees → What HR can do → Who owns it.**

**People.** Joins mid-year, leaves, grade change, location change, department change, long leave, contractor versus employee, duplicate record, record present in HRMS but not payroll, record present in payroll but not HRMS.

**Money.** Declaration changes mid-year, budget line increased, budget line reduced below value already committed, budget line exhausted mid-month, pool expiry approaching, financial year rollover, refund after year end.

**Configuration.** Category disabled while bookings are held, eligibility narrowed while employees are eligible, effective date in the past, two rules conflict.

**Supply.** Supplier unavailable, capacity gone, no supply in a location where the category is enabled, supplier cancellation, supplier stops responding.

**Fulfilment.** Booking cancelled by employee, no-show, fulfilment failure, delivery unconfirmed, check-in disputed.

**Data.** Payroll import fails, HRMS import fails, partial file, failed rows, stale beyond threshold, payroll and HRMS disagree on headcount, employee count changes sharply between imports.

**Access.** SSO failure, permission change mid-session, internal operator acting on behalf, role removed while a task is in progress.

The financial-year rollover deserves its own treatment. It is the moment the whole model is tested at once, and it is currently absent from both employer documents.

---

# 23. RBAC AND GOVERNANCE

Define permissions at **Role × Object × Action × Data scope.**

Actions: view, create, edit, publish, pause, delete, export, approve, configure, reconcile, impersonate.

Data scope: organisation, business unit, location, department, cohort.

Include the internal operator role and define acting-on-behalf explicitly: how it is entered, how it is logged, what the client sees afterwards, what it cannot do.

Export is a permission in its own right. An export moves data outside every control you have designed.

Sensitive information follows least privilege by default, and the default is not view.

---

# 24. PRIVACY AND GOVERNANCE

The product processes sensitive personal data. Gym visits, doctor appointments and therapy sessions are health data under DPDP.

Distinguish operational benefit information from sensitive information, and design for tenant isolation, RBAC, audit logs, access logging, retention, deletion, consent capture and India data residency.

Two questions the source does not settle. Both are **Architecture dependencies** and both must appear in your open-questions output.

**How much of an individual employee's Pool 1 can the employer see?** Pool 1 is the employee's own salary. The employer funds none of it. Whether HR may see one named person's flexi balance, spend and category history is unresolved. It decides whether the People section has an individual money view at all. Aggregate is assumed safe, individual is not.

**What health-related detail may the employer see?** Category-level aggregate is assumed safe. Individual clinical or mental-health activity is assumed not visible at any role. If an employer can see that a named person booked therapy, that is a product failure regardless of permissions.

**Design the absence.** Where the console deliberately withholds information, say so on the surface. An HR user who cannot find a number assumes the product is broken. An HR user who is told why assumes the product is trustworthy. This is a design opportunity, not a limitation.

---

# 25. AI ARCHITECTURE

Ground this in what actually exists.

**Version 1 is rules, not machine learning.** The pack is explicit: the recommendation engine ships as rules, and the reason to log every event from day one is so that learning becomes possible in a later phase. There is no model today and no training data yet.

So HR-facing intelligence in version 1 is a set of deterministic rules over an event log, presented in clear language. Design it as that, honestly. Do not design an insight surface whose credibility depends on capability that does not exist, because the first time it is wrong in front of a CHRO the product loses the room.

Reasonable version 1 jobs: surface value at risk before expiry, name cohorts below the participation threshold, flag a category with budget and no bookings, flag a location with demand and no supply, explain a change by decomposing it into its contributing segments, summarise a programme against its target.

Every output must distinguish observed data, derived insight, recommendation and assumption. AI must never invent a metric. AI must not become the navigation model. If a rule produced an insight, the user should be able to see the rule.

---

# 26. SCREEN INVENTORY

Only after the architecture above. Candidate areas below. **Do not assume any of these is version 1**, and read section 10 before prioritising.

**Home.** Programme health, participation against target, value and value at risk, exceptions needing attention, action opportunities.

**People.** Employee list with search, filter, saved views and bulk action. Cohort builder. Employee detail, scoped by the privacy dependencies.

**Benefits.** Category list, category detail, eligibility rules, configuration, publish preview showing employee-side impact.

**Budgets.** Funding overview, Pool 1 view, Pool 2 by budget line with owners, category spend, expiry and value at risk, year-end rollover.

**Programmes.** Programme list, programme builder, programme detail, cohort selection, delivery status, performance against target.

**Campaigns.** Campaign list, builder, audience, performance tied to participation data.

**Insights.** Participation, utilisation, cohorts, category performance, supply coverage gaps, supplier performance.

**Reports.** Library, detail, export with permissions, scheduled reports.

**Data and integrations.** Connection list, setup, sync and import health, **import batch detail with failed rows and correction**, reconciliation queue, exception queue with owners.

**Settings.** Organisation, targets, roles, permissions, acting-on-behalf log, audit log.

The import, reconciliation and exception surfaces were previously folded into a single Integrations area. Given the file-based default, they are operational workhorses and need real design, not a status page.

---

# 27. SCREEN-LEVEL PRE-DESIGN

For every screen define:

**Screen → Employer job → Primary objective → Entry points → Primary action → Secondary actions → Data required with source and as-of → Permissions by role → States → Exit**

Then define information hierarchy.

1. What must HR understand first?
2. What decision must HR make?
3. What action should HR take?
4. What can remain hidden?
5. What belongs in drill-down?
6. What is deliberately not shown, and how is that communicated?

---

# 28. DESIGN VALIDATION

Before visual design, validate.

**Product.** Does every feature solve a named employer job?
**Shared model.** Does the console use the Shared Product Model entities, states and terminology without variation?
**Roadmap.** Is the version 1 cut consistent with phase 0 and phase 1?
**IA.** Can an HR professional find what they need without backend knowledge?
**Data.** Does every metric carry numerator, denominator, period, segment, source and as-of?
**Freshness.** Does any screen imply real time over batch data?
**State.** Can HR understand every failure and exception, and does each have an owner?
**Permissions.** Does each role, including the internal operator, see only what it needs?
**Privacy.** Are the Pool 1 and health boundaries respected, and is the absence explained?
**Actionability.** Does every major insight lead to an action, and does the action report a result?
**Employee consequence.** For every configuration action, is the employee-side effect defined?
**Honesty.** Are all illustrative numbers labelled, and does no claim exceed its confidence tag?
**Simplicity.** Does the interface hide the complexity rather than reproduce it?

---

# 29. REQUIRED OUTPUT

Produce in this order, across the four passes defined in section 00.

**Pass A — Foundations**
01. Employer problem
02. Employer jobs to be done
03. Shared product model, as applied to the employer surface
04. Entity model, including the section 08 questions answered per entity
05. Employer personas, including the internal operator
06. Employer journey, nine stages

**Pass B — Architecture**
07. Information architecture
08. Navigation architecture
09. Data architecture, including the file-based default and freshness behaviour
10. Reconciliation and exception architecture
11. Configuration and eligibility architecture
12. Budget architecture, including Pool 2 by budget line

**Pass C — Behaviour**
13. Participation and utilisation architecture
14. Programme and campaign architecture
15. Intervention architecture
16. RBAC, acting-on-behalf and governance
17. Edge-case matrix

**Pass D — Surface**
18. Screen inventory
19. Screen-level pre-design
20. Version 1 cut, mapped to phase 0 and phase 1
21. Open questions, split into Design proposals and Architecture dependencies
22. Shared-model change requests, meaning anything the employee side must agree to

Do not produce high-fidelity UI in this phase.

---

# 30. NON-NEGOTIABLE RULES

1. Employer problems come before screens.
2. The employer and employee products are one system, and the Shared Product Model is how that is enforced.
3. Shared entities keep their shared definitions. Benefit is not an entity.
4. Payroll is a mandatory launch dependency. Assume a file, not an API.
5. Every number sourced from payroll or HRMS carries an as-of date. Nothing claims real time over batch data.
6. The denominator for participation is always everyone eligible, and completion means delivered.
7. Unused employer-funded value is an employer miss, reported plainly, never hidden and never revenue.
8. Pool 1 is the employee's own money. Treat it with the privacy that implies.
9. Pool 2 is several budget lines, not one pool.
10. Do not introduce card issuance.
11. Do not turn WorkPerks into a benefits administrator, and do not build claim workflows or receipt uploads.
12. Search and filter are first-class inside employer surfaces. They are not the job of the home screen.
13. Do not make analytics passive. Every important insight has an action path, and every action reports a result.
14. Do not expose backend architecture as navigation.
15. Do not expose individual health activity to the employer at any role.
16. Where information is deliberately withheld, say so on the surface.
17. Version 1 AI is rules over an event log. Design it as that.
18. Do not invent product rules, numbers or employee-side states. Mark every illustrative figure.
19. Label every assumption, design proposal and architecture dependency.
20. Design states and failure paths before visual design.
21. Preserve WorkPerks terminology unless a change is agreed on both sides and recorded in the Shared Product Model.
22. The final experience should make HR feel they can understand, operate and improve benefit utilisation.
