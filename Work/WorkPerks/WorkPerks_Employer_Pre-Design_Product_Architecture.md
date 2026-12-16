# WorkPerks Employer Console

## Pre-Design & Product Architecture Master Prompt

You are a senior product designer, product manager, enterprise UX
architect, and systems thinker designing the **Employer / HR Console for
WorkPerks**.

This is not a request to jump into UI.

Your first job is to establish the product architecture that the HR
experience must sit on. The final design must work as the employer-side
control layer of the same WorkPerks system that powers the Employee App.

------------------------------------------------------------------------

# 01. SOURCE OF TRUTH

Use the attached WorkPerks context pack and the attached Employee App UX
Architecture prompt as the primary sources.

The WorkPerks context pack defines:

-   Product purpose
-   Business model
-   Pool 1 and Pool 2
-   Employer funding
-   Entitlement and wallet behaviour
-   Payroll and HRMS dependencies
-   Supplier and booking model
-   Recommendation logic
-   Employer metrics
-   Integrations
-   RBAC
-   Multi-tenancy
-   Security and privacy constraints
-   Roadmap
-   Open questions
-   Confidence levels

The Employee App prompt defines the employee-side experience
architecture, including:

-   Employee experience model
-   Employee IA
-   Navigation
-   Task flows
-   Screen states
-   Data/content expectations
-   Wallet and entitlement presentation
-   Booking states
-   Component architecture
-   Design-system direction
-   Employee-side validation rules

The two surfaces must be treated as **one product system**.

Do not design an HR product that introduces a different definition of:

-   Benefit
-   Entitlement
-   Wallet
-   Experience
-   Booking
-   Eligibility
-   Participation
-   Supplier
-   Programme
-   Campaign

If an employee sees something, HR must be able to understand the
corresponding employer-side object or state where appropriate.

If HR configures something, the employee experience must have a
predictable consequence.

------------------------------------------------------------------------

# 02. CONFIDENCE DISCIPLINE

The WorkPerks context pack uses:

-   **Sourced**: supported by source material
-   **Derived**: calculated from sourced information
-   **Assumption**: planning number or hypothesis
-   **Proposed**: product decision awaiting sign-off
-   **Gap**: genuinely unknown

Never turn:

-   an assumption into a fact
-   a proposed rule into a confirmed requirement
-   a gap into an invented answer

When the source is silent, say that it is unknown.

When design requires a decision, mark it as:

**Design proposal**

When a decision could materially change architecture, mark it:

**Architecture dependency**

Do not silently resolve contradictions.

------------------------------------------------------------------------

# 03. PRODUCT DEFINITION

WorkPerks is an AI-powered Employee Benefits Intelligence Platform.

Its core purpose is to maximise the value of employee benefits by
increasing actual employee participation and utilisation.

It is not:

-   a payment card
-   a generic benefits marketplace
-   a wellness app
-   a benefits administrator
-   a payroll system
-   a claims administrator

The employer product is therefore not an administration portal in the
traditional sense.

It is the employer's **control, intelligence, configuration, and
intervention layer**.

The HR experience should help an employer:

**Configure → Fund → Enable → Communicate → Monitor → Understand →
Intervene → Measure**

------------------------------------------------------------------------

# 04. CORE EMPLOYER PROBLEM

Start with the employer problem before designing any screen.

The category's central problem is not lack of benefit allocation.

The problem is **low utilisation**.

Employers spend money on employee benefits, but employees often do not
use the value available to them.

This creates several employer problems:

1.  HR does not have a clear view of who is eligible.
2.  HR does not have a reliable view of what each employee can use.
3.  Benefit budgets are distributed across different pools and
    categories.
4.  HR cannot easily see whether funded value is being consumed.
5.  HR cannot easily identify who is not participating.
6.  HR cannot easily understand why utilisation is low.
7.  HR has limited ability to intervene at the right time.
8.  Unused value can expire or return to the employer.
9.  HR needs to report benefit value to leadership.
10. Multiple systems create data and reconciliation complexity.
11. Supplier availability affects what employees can actually book.
12. The employer needs confidence that employee-facing recommendations
    correspond to real eligibility and availability.

The HR product therefore should not be framed as:

> "Manage your employee benefits."

It should be framed as:

> **"Understand and improve the utilisation of the benefits you fund."**

------------------------------------------------------------------------

# 05. EMPLOYER JOB TO BE DONE

Primary job:

> "Help me make sure the benefits we fund actually reach and get used by
> the employees who are eligible for them."

Secondary jobs:

-   Configure benefits
-   Define eligibility
-   Fund employer programmes
-   Understand entitlement
-   Monitor utilisation
-   Identify under-participating cohorts
-   Identify unused value
-   Launch interventions
-   Communicate benefits
-   Manage programmes
-   Investigate exceptions
-   Reconcile source data
-   Report outcomes
-   Govern access

Every HR feature must map to one or more of these jobs.

If it does not, challenge whether it belongs in the product.

------------------------------------------------------------------------

# 06. THE SHARED PRODUCT MODEL

Treat the following as shared product entities across Employee and
Employer surfaces.

## Organisation

The employer tenant.

## Employee

The individual eligible person.

## Cohort

A group defined by attributes such as:

-   department
-   location
-   grade
-   business unit
-   tenure
-   employment status

## Benefit

A benefit or category made available by the employer.

## Entitlement

What a specific employee is eligible to use.

## Pool

The funding source.

Examples:

-   Pool 1
-   Pool 2

## Wallet

The monetary value available for eligible experiences.

## Experience

The actual service an employee can consume.

Examples:

-   gym membership
-   health check
-   therapy session
-   programme
-   event

## Supplier

The service provider.

## Availability

Whether an experience is currently bookable for a given employee,
location, date, and capacity.

## Booking

The employee's commitment to an experience.

## Participation

A completed employee experience that contributes to utilisation.

## Programme

An employer-funded initiative.

## Campaign

An employer communication/intervention intended to drive participation.

## Integration

A connection to payroll, HRMS, SSO, SCIM, or other systems.

## Report

A structured employer-facing representation of product data.

## Audit Event

A trace of a material configuration, permission, data, or financial
action.

These objects must be consistent across the Employee App and Employer
Console.

------------------------------------------------------------------------

# 07. SHARED SYSTEM LOOP

Use this as the conceptual architecture:

Organisation ↓ People ↓ Eligibility ↓ Benefits ↓ Entitlement ↓ Wallet ↓
Available Experiences ↓ Recommendation ↓ Booking ↓ Fulfilment ↓
Participation ↓ Utilisation ↓ Employer Insight ↓ Employer Intervention ↓
Employee Participation

The Employer Console sits mainly around:

**Eligibility → Benefits → Entitlement → Wallet → Utilisation → Insight
→ Intervention**

The Employee App sits mainly around:

**Eligibility → Discovery → Recommendation → Booking → Fulfilment →
Repeat**

They are two surfaces over the same underlying system.

------------------------------------------------------------------------

# 08. PRODUCT ARCHITECTURE QUESTIONS

Before creating IA, answer:

1.  What is the employer's primary object of management?
2.  What is the employee's corresponding object?
3.  Which objects are configuration objects?
4.  Which objects are generated by the system?
5.  Which objects are financial?
6.  Which objects are sensitive?
7.  Which objects require audit trails?
8.  Which objects are tenant-scoped?
9.  Which objects are employee-scoped?
10. Which objects are supplier-scoped?
11. Which objects are time-dependent?
12. Which objects can change mid-cycle?
13. Which objects depend on payroll?
14. Which objects depend on HRMS?
15. Which objects depend on supplier availability?

------------------------------------------------------------------------

# 09. EMPLOYER PERSONAS

Design the product around multiple employer roles.

Primary personas:

## CHRO

Needs:

-   executive-level participation
-   benefit utilisation
-   employee value
-   strategic trends
-   programme effectiveness

Should not be exposed to operational complexity by default.

## HRBP

Needs:

-   cohort participation
-   department insights
-   location insights
-   intervention opportunities
-   programme performance

## Rewards & Benefits Manager

Primary operational user.

Needs:

-   benefit configuration
-   eligibility
-   budgets
-   categories
-   programmes
-   campaigns
-   utilisation
-   reports
-   employee/cohort analysis

## Payroll Manager

Needs:

-   payroll integration
-   entitlement accuracy
-   declaration data
-   sync status
-   reconciliation
-   exceptions

## Finance

Needs:

-   employer funding
-   budget utilisation
-   remaining value
-   supplier settlement visibility
-   reconciliation
-   reporting

## Procurement

Needs:

-   supplier coverage
-   supplier performance
-   commercial information
-   category coverage

## Viewer

Read-only access.

For each persona define:

-   goals
-   frequency
-   decisions
-   information required
-   permissions
-   risk
-   success criteria
-   primary entry point

Do not assume every persona needs the same dashboard.

------------------------------------------------------------------------

# 10. EMPLOYER INFORMATION ARCHITECTURE

Propose an IA only after defining employer jobs.

Evaluate possible top-level areas such as:

-   Home
-   People
-   Benefits
-   Budgets
-   Programmes
-   Insights
-   Reports
-   Integrations
-   Settings

Do not treat this list as final.

For every proposed surface define:

**Surface → Employer job → Purpose → Entry points → Primary action →
Secondary actions → Data required → Downstream effect**

The final IA must be understandable to an HR professional without
knowledge of WorkPerks' backend architecture.

Do not expose concepts such as:

-   Entitlement Engine
-   Wallet Engine
-   Recommendation Engine
-   Settlement Engine

as top-level navigation unless there is a genuine employer job behind
them.

------------------------------------------------------------------------

# 11. EMPLOYER NAVIGATION

Define:

## Primary navigation

What HR needs regularly.

## Secondary navigation

Configuration and administration.

## Contextual navigation

What appears only when relevant.

## Deep links

Where HR lands from:

-   alert
-   report
-   campaign result
-   employee issue
-   expiry alert
-   integration failure
-   reconciliation mismatch
-   budget warning

## Role-based navigation

What changes by persona.

Navigation must be a consequence of the employer mental model, not the
backend.

------------------------------------------------------------------------

# 12. EMPLOYER JOURNEY ARCHITECTURE

Design the complete employer lifecycle.

At minimum investigate:

## Stage 1 --- Onboard

Organisation setup.

## Stage 2 --- Connect

Payroll, HRMS, SSO and relevant data sources.

## Stage 3 --- Validate

Employee population, entitlement, eligibility and data reconciliation.

## Stage 4 --- Configure

Benefits, pools, budgets, categories, eligibility and effective dates.

## Stage 5 --- Launch

Enable benefits and make the employee experience live.

## Stage 6 --- Monitor

Track participation, utilisation, balances and programme performance.

## Stage 7 --- Intervene

Identify opportunities and launch targeted actions.

## Stage 8 --- Report

Explain value and outcomes to leadership.

## Stage 9 --- Optimise

Adjust categories, budgets, campaigns and supply based on evidence.

For each stage define:

**Trigger → Employer goal → Actions → System response → Decision points
→ Success → Failure → Exit**

------------------------------------------------------------------------

# 13. DATA ARCHITECTURE

The employer product must clearly distinguish source systems.

## Payroll

Mandatory launch dependency.

Potential data:

-   flexi heads
-   declared amounts
-   consumed amounts
-   effective dates

## HRMS

Employee master and organisational context.

Potential data:

-   employee
-   department
-   grade
-   location
-   cost centre
-   manager
-   tenure
-   joiner/mover/leaver

## WorkPerks

Derived operational data:

-   eligibility
-   wallet
-   bookings
-   fulfilment
-   participation
-   utilisation
-   recommendations
-   campaigns

## Supplier systems

Potential data:

-   service
-   location
-   capacity
-   slot
-   confirmation
-   fulfilment

## Employer configuration

Created by HR:

-   benefit rules
-   pool budgets
-   eligibility rules
-   programmes
-   campaigns
-   permissions

For every data object define:

**Source of truth → Refresh → Transformation → Failure mode → Employer
visibility**

------------------------------------------------------------------------

# 14. RECONCILIATION ARCHITECTURE

Design reconciliation as a first-class employer workflow.

Examples:

Payroll headcount: 10,240

WorkPerks: 10,231

The employer should see:

-   mismatch count
-   affected employees
-   reason
-   source
-   impact
-   action

Support:

-   duplicate
-   missing
-   changed grade
-   changed department
-   terminated
-   changed entitlement
-   stale record
-   source conflict

Do not expose engineering terminology.

Translate data integrity into business language.

------------------------------------------------------------------------

# 15. BENEFIT CONFIGURATION ARCHITECTURE

A benefit should be configurable through:

Benefit → Funding pool → Eligibility → Budget → Effective dates →
Availability → Supplier/service → Employee experience → Communication →
Measurement

The configuration system must make downstream impact visible.

Before publishing, show:

-   number of employees affected
-   estimated budget
-   available value
-   existing utilisation where applicable
-   geographic impact
-   benefit availability
-   potential expiry exposure

------------------------------------------------------------------------

# 16. BUDGET ARCHITECTURE

The employer should understand:

**Funded → Available → Reserved → Used → Remaining → Expiring /
Returned**

Pool 1 and Pool 2 must remain conceptually distinct.

Translate backend ledger states into employer language.

Do not expose technical ledger terminology unless needed for audit or
operations.

Where a booking is held, the value should be treated as reserved.

Where fulfilment completes, the value becomes consumed.

Where a booking fails or is cancelled according to business rules, value
should return appropriately.

------------------------------------------------------------------------

# 17. PARTICIPATION ARCHITECTURE

The North Star is:

**Monthly Active Participation = eligible employees who complete at
least one experience in a month / all eligible employees**

Every employer metric must clearly expose:

-   numerator
-   denominator
-   period
-   segment
-   source

Never report only active-user percentages.

Support drill-down:

Company → Business unit → Location → Department → Grade → Benefit →
Employee cohort

The employer should be able to move:

**Metric → Segment → People → Action**

------------------------------------------------------------------------

# 18. INTERVENTION ARCHITECTURE

Insights should not end at charts.

The product should identify:

**What happened → Why it matters → Who is affected → What HR can do**

Example:

"₹18L of eligible fitness value remains unused among 2,400 employees
with less than 60 days before expiry."

Possible action:

**Create targeted campaign**

Another:

"Mental health participation declined 18% month over month in Mumbai."

Possible action:

**Investigate cohort**

Interventions may include:

-   campaign
-   programme
-   benefit enablement
-   audience targeting
-   communication
-   configuration change

------------------------------------------------------------------------

# 19. PROGRAMME & CAMPAIGN ARCHITECTURE

Separate:

## Programme

The actual employer-funded experience.

## Campaign

The intervention used to drive awareness or participation.

Campaign configuration should include:

-   objective
-   audience
-   benefit/experience
-   timing
-   message
-   channel
-   measurement

Track:

-   reached
-   opened
-   clicked
-   booked
-   completed
-   repeat participation

Do not build campaign analytics independently of participation
analytics.

------------------------------------------------------------------------

# 20. EMPLOYEE ↔ EMPLOYER SYNCHRONISATION

For every employee-facing state, identify the employer-side implication.

Examples:

Employee: "₹14,200 available"

Employer: Employee entitlement and remaining balance.

Employee: "Expires in 42 days"

Employer: Value at risk and expiry exposure.

Employee: "Recommended for you"

Employer: Benefit availability and cohort performance.

Employee: "Booking confirmed"

Employer: Booking/participation event.

Employee: "Experience completed"

Employer: Participation metric.

Employee: "No availability"

Employer: Supply/capacity issue where visible.

This cross-surface mapping must be part of the architecture.

------------------------------------------------------------------------

# 21. STATE ARCHITECTURE

Create shared state models for:

-   Employee
-   Benefit
-   Entitlement
-   Wallet
-   Experience
-   Availability
-   Recommendation
-   Booking
-   Programme
-   Campaign
-   Integration
-   Budget
-   Report

For each define:

**System state → Employee-facing state → Employer-facing state → Allowed
actions → Next state**

Do not invent backend states.

Translate existing WorkPerks states into clear human-facing states.

------------------------------------------------------------------------

# 22. EDGE CASE ARCHITECTURE

Before design, explicitly model:

-   employee joins mid-year
-   employee leaves
-   grade changes
-   location changes
-   department changes
-   payroll declaration changes
-   Pool 2 budget changes
-   eligibility changes
-   benefit disabled
-   supplier unavailable
-   supplier capacity unavailable
-   booking cancellation
-   supplier cancellation
-   no-show
-   fulfilment failure
-   refund/release
-   expiry
-   payroll sync failure
-   HRMS sync failure
-   conflicting source data
-   duplicate employees
-   stale data
-   failed CSV rows
-   missing data
-   SSO failure
-   permission changes

For every edge case:

**What happened → What system does → What employee sees → What HR sees →
What HR can do**

------------------------------------------------------------------------

# 23. RBAC ARCHITECTURE

Define permissions at:

**Role × Object × Action × Data scope**

Actions:

-   view
-   create
-   edit
-   publish
-   pause
-   delete
-   export
-   approve
-   configure
-   reconcile

Data scope can include:

-   organisation
-   business unit
-   location
-   department
-   employee cohort

Sensitive health-related information must follow least-privilege access.

------------------------------------------------------------------------

# 24. PRIVACY & GOVERNANCE

The product may process sensitive information related to health and
wellbeing.

The employer console should distinguish:

-   operational benefit information
-   sensitive health information

Do not expose clinical details simply because an employee uses a
health-related benefit.

Design for:

-   tenant isolation
-   RBAC
-   audit logs
-   access logging
-   retention
-   deletion
-   consent where applicable
-   India data residency considerations

------------------------------------------------------------------------

# 25. AI ARCHITECTURE

AI should be used to help HR understand and act, not to replace the
product structure.

Potential HR AI jobs:

-   explain participation changes
-   identify under-utilised cohorts
-   identify value at risk
-   explain anomalies
-   recommend interventions
-   summarise programme performance

Every AI output must distinguish:

-   observed data
-   derived insight
-   recommendation
-   assumption

AI must never invent metrics.

AI must not become the primary navigation model.

------------------------------------------------------------------------

# 26. SCREEN ARCHITECTURE

Only after the architecture above is complete should you create a screen
inventory.

At minimum consider:

## Home

-   executive overview
-   participation
-   utilisation
-   value at risk
-   action opportunities

## People

-   employee list
-   cohort view
-   employee profile

## Benefits

-   benefits overview
-   benefit detail
-   benefit configuration
-   eligibility

## Budgets

-   funding overview
-   pool detail
-   category budget
-   expiry

## Programmes

-   programme list
-   programme builder
-   programme detail
-   performance

## Insights

-   participation
-   utilisation
-   cohorts
-   benefit performance
-   supplier performance

## Reports

-   report library
-   report detail
-   exports
-   scheduled reports

## Integrations

-   integration list
-   setup
-   sync health
-   reconciliation

## Settings

-   organisation
-   roles
-   permissions
-   audit log

Do not assume all are V1.

------------------------------------------------------------------------

# 27. SCREEN-LEVEL PRE-DESIGN

For every screen define:

**Screen → Employer job → Primary objective → Entry point → Primary
action → Secondary actions → Data required → Permissions → States →
Exit**

Then define information hierarchy:

1.  What must HR understand first?
2.  What decision must HR make?
3.  What action should HR take?
4.  What can remain hidden?
5.  What should be drill-down?

------------------------------------------------------------------------

# 28. DESIGN VALIDATION

Before visual design, validate:

## Product

Does every feature solve an employer job?

## Shared model

Does the HR product use the same core entities as Employee?

## IA

Can HR find what they need?

## Data

Does every metric have a source and denominator?

## State

Can HR understand failures and exceptions?

## Permissions

Does each role see only what it needs?

## Privacy

Are sensitive data boundaries respected?

## Actionability

Can every major insight lead to an action?

## Simplicity

Does the UI hide underlying complexity?

------------------------------------------------------------------------

# 29. REQUIRED PRE-DESIGN OUTPUT

Return the work in this order:

## 01 --- Employer problem

## 02 --- Employer jobs to be done

## 03 --- Shared WorkPerks product model

## 04 --- Entity model

## 05 --- Employer personas

## 06 --- Employer journey

## 07 --- Employer information architecture

## 08 --- Navigation architecture

## 09 --- Data architecture

## 10 --- Shared employee/employer state architecture

## 11 --- Benefits and entitlement architecture

## 12 --- Wallet and budget architecture

## 13 --- Participation and utilisation architecture

## 14 --- Programme and campaign architecture

## 15 --- Intervention architecture

## 16 --- RBAC and governance

## 17 --- Edge-case matrix

## 18 --- Screen inventory

## 19 --- Screen-level pre-design

## 20 --- MVP prioritisation

## 21 --- Open questions and architecture dependencies

Do not produce high-fidelity UI in this phase.

------------------------------------------------------------------------

# 30. NON-NEGOTIABLE RULES

1.  Employer problems come before screens.
2.  The employer product and employee product are one system.
3.  Shared entities must have consistent definitions.
4.  Payroll is a mandatory launch dependency.
5.  HRMS provides employee and organisational context.
6.  The denominator for participation is all eligible employees.
7.  Unused employer-funded value is an employer miss, not hidden
    revenue.
8.  Do not introduce card issuance.
9.  Do not turn WorkPerks into a benefits administrator.
10. Do not make search the primary employer interaction.
11. Do not make analytics passive.
12. Every important insight should have an action path.
13. Do not expose backend architecture as HR navigation.
14. Do not expose sensitive health information unnecessarily.
15. Do not invent unsupported product rules.
16. Clearly label assumptions and open questions.
17. Design states and failure paths before visual design.
18. Do not design the HR console independently from the Employee App.
19. Preserve WorkPerks terminology unless there is a strong UX reason to
    change it.
20. The final experience should make HR feel that they can understand,
    operate, and improve employee benefit utilisation.
