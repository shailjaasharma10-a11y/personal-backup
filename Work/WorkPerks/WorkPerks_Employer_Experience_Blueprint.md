# WorkPerks Employer Experience

## Employer Operating Model → Product in One Picture → Persona → Journey → Dashboard → Experience → Design → Final Deliverable

You are a senior product designer and product manager responsible for
defining the **Employer / HR experience of WorkPerks**.

This document is not the detailed technical architecture.

It is the **employer experience blueprint** that should guide the design
of the HR product from business problem through final UI.

Use the WorkPerks context pack and the Employee App UX Architecture as
source material.

The Employee App and Employer Console are two surfaces of the same
WorkPerks system. The employer experience must therefore remain
synchronised with employee-facing eligibility, benefits, wallet,
availability, booking, fulfilment, and participation states.

------------------------------------------------------------------------

# 01. EMPLOYER OPERATING MODEL

## The employer's reality

An employer funds employee benefits because it wants to create value for
employees.

But funding a benefit does not guarantee that employees use it.

The employer therefore has an operating problem:

**Fund → Make available → Communicate → Drive participation → Measure →
Improve**

Today, this can become fragmented across:

-   HRMS
-   payroll
-   benefits providers
-   suppliers
-   spreadsheets
-   communication channels
-   separate wellness/programme vendors
-   manual reporting

The result is that HR may know what was allocated without knowing what
was actually experienced.

------------------------------------------------------------------------

# THE EMPLOYER PROBLEM

WorkPerks should solve five connected employer problems.

## 1. Visibility

HR needs to know:

-   who is eligible
-   what they are entitled to
-   what is funded
-   what has been used
-   what remains

## 2. Utilisation

HR needs to know:

-   how many eligible employees participate
-   which benefits are used
-   which cohorts participate
-   which benefits are under-used

## 3. Timing

HR needs to know:

-   what value is approaching expiry
-   where participation is falling
-   when intervention matters

## 4. Action

HR needs to be able to:

-   enable benefits
-   configure eligibility
-   launch programmes
-   target cohorts
-   communicate
-   intervene

## 5. Proof

HR needs to prove:

-   benefit value
-   participation
-   utilisation
-   programme effectiveness
-   budget performance

------------------------------------------------------------------------

# THE ONE-LINE EMPLOYER PROBLEM

> **"We fund benefits, but we do not have a simple operating system for
> making sure eligible employees actually use them."**

------------------------------------------------------------------------

# THE ONE-LINE PRODUCT PROMISE

> **WorkPerks gives employers the control and intelligence to turn
> funded benefits into actual employee participation.**

------------------------------------------------------------------------

# 02. THE PRODUCT IN ONE PICTURE

Use this as the central mental model for the entire employer experience.

``` text
                    EMPLOYER
                       │
                 FUNDS / CONFIGURES
                       │
                       ▼
              ┌──────────────────┐
              │     WORKPERKS    │
              │                  │
              │  PEOPLE          │
              │  BENEFITS        │
              │  ENTITLEMENTS    │
              │  WALLETS         │
              │  EXPERIENCES     │
              │  SUPPLIERS       │
              │  PROGRAMMES      │
              └────────┬─────────┘
                       │
                 PERSONALISES
                       │
                       ▼
              ┌──────────────────┐
              │  EMPLOYEE APP    │
              │                  │
              │ Discover         │
              │ Recommend        │
              │ Book             │
              │ Experience       │
              │ Repeat           │
              └────────┬─────────┘
                       │
                  PARTICIPATION
                       │
                       ▼
              ┌──────────────────┐
              │   INTELLIGENCE   │
              │                  │
              │ Utilisation      │
              │ Cohorts          │
              │ Value at risk    │
              │ Trends           │
              │ Programme impact │
              └────────┬─────────┘
                       │
                    HR ACTS
                       │
             ┌─────────┴──────────┐
             ▼                    ▼
        INTERVENE             OPTIMISE
       Campaigns              Benefits
       Programmes             Budgets
       Communication          Supply
```

The employer product therefore follows a closed loop:

**Configure → Enable → Employee participates → Measure → Learn →
Intervene → Participate more**

------------------------------------------------------------------------

# 03. THE EMPLOYER PERSONA

Do not design "for HR" as a single persona.

The primary user is the **Rewards & Benefits Manager**.

Other users include:

-   CHRO
-   HRBP
-   Payroll Manager
-   Finance
-   Procurement
-   Viewer

------------------------------------------------------------------------

# PRIMARY PERSONA --- REWARDS & BENEFITS MANAGER

## Who they are

The person responsible for making the employee benefits programme work
operationally.

They sit between:

-   HR strategy
-   employee needs
-   payroll
-   finance
-   vendors
-   internal stakeholders

## What they care about

They want to know:

> "Are employees actually using what we are funding?"

## Their recurring questions

-   Who is eligible?
-   What do they get?
-   How much have we funded?
-   How much has been used?
-   Which benefits are working?
-   Which benefits are not?
-   Who is not participating?
-   Why?
-   What is about to expire?
-   What can I do about it?
-   Can I explain this to the CHRO?

## Their biggest frustration

They should not need to assemble this answer across five systems.

## Their desired WorkPerks experience

> Open WorkPerks → understand the state of benefits → spot an
> opportunity → act → measure the result.

------------------------------------------------------------------------

# SECONDARY PERSONAS

## CHRO

Needs:

**"Is the programme delivering employee value?"**

Focus:

-   participation
-   utilisation
-   strategic trends
-   programme outcomes

## HRBP

Needs:

**"Which teams or cohorts need attention?"**

Focus:

-   department
-   location
-   cohort
-   interventions

## Payroll Manager

Needs:

**"Is entitlement data correct?"**

Focus:

-   sync
-   declarations
-   changes
-   reconciliation

## Finance

Needs:

**"Where did the money go?"**

Focus:

-   funding
-   utilisation
-   remaining value
-   reconciliation

## Procurement

Needs:

**"Are suppliers and categories performing?"**

Focus:

-   suppliers
-   rates
-   coverage
-   performance

------------------------------------------------------------------------

# 04. EMPLOYER JOURNEY

The employer journey should be understood as a continuous operating loop
rather than a one-time onboarding flow.

``` text
ONBOARD
   ↓
CONNECT
   ↓
VALIDATE
   ↓
CONFIGURE
   ↓
LAUNCH
   ↓
MONITOR
   ↓
UNDERSTAND
   ↓
INTERVENE
   ↓
MEASURE
   ↓
OPTIMISE
   ↺
```

------------------------------------------------------------------------

## STAGE 01 --- ONBOARD

Employer establishes the organisation.

Needs:

-   organisation details
-   admin identity
-   roles
-   basic configuration

Success:

HR understands what WorkPerks needs to go live.

------------------------------------------------------------------------

## STAGE 02 --- CONNECT

Connect:

-   payroll
-   HRMS
-   SSO
-   relevant data sources

Success:

WorkPerks can understand the employee population and entitlement.

------------------------------------------------------------------------

## STAGE 03 --- VALIDATE

Check:

-   employee count
-   employee records
-   eligibility
-   entitlement
-   data freshness
-   mismatches

Success:

HR trusts the data.

------------------------------------------------------------------------

## STAGE 04 --- CONFIGURE

HR defines:

-   benefits
-   pools
-   budgets
-   eligibility
-   effective dates
-   categories
-   availability

Success:

The employee experience is correctly configured.

------------------------------------------------------------------------

## STAGE 05 --- LAUNCH

Benefits become available to employees.

HR needs confidence that:

-   eligible employees are correctly identified
-   benefits are available
-   supplier supply exists
-   employee-facing experience is ready

------------------------------------------------------------------------

## STAGE 06 --- MONITOR

HR watches:

-   participation
-   utilisation
-   balances
-   categories
-   cohorts
-   programmes

Success:

HR understands what is happening.

------------------------------------------------------------------------

## STAGE 07 --- UNDERSTAND

The product explains:

-   what changed
-   where
-   for whom
-   why it matters

Success:

HR moves from reporting to diagnosis.

------------------------------------------------------------------------

## STAGE 08 --- INTERVENE

HR can:

-   create campaign
-   launch programme
-   target cohort
-   communicate
-   adjust configuration where appropriate

Success:

HR takes a measurable action.

------------------------------------------------------------------------

## STAGE 09 --- MEASURE

HR sees:

-   participation change
-   utilisation change
-   campaign performance
-   repeat usage

Success:

HR knows whether intervention worked.

------------------------------------------------------------------------

## STAGE 10 --- OPTIMISE

HR adjusts:

-   benefits
-   budgets
-   campaigns
-   programmes
-   supplier mix

The loop begins again.

------------------------------------------------------------------------

# 05. THE DASHBOARD ARCHITECTURE

The dashboard is not a BI report.

It is the **HR decision surface**.

The first question it should answer is:

> **"Is our benefits programme working?"**

The second is:

> **"What needs my attention?"**

The third is:

> **"What should I do next?"**

------------------------------------------------------------------------

# DASHBOARD STRUCTURE

## Layer 1 --- Programme health

The first viewport should show:

### Monthly Active Participation

**18.4%**

1,549 of 8,420 eligible employees

Show:

-   current
-   previous period
-   trend
-   target where configured

This is the primary metric.

------------------------------------------------------------------------

## Layer 2 --- Value

Show:

### Funded

₹X

### Utilised

₹X

### Remaining

₹X

### At risk

₹X

Do not hide unused value.

------------------------------------------------------------------------

## Layer 3 --- Participation

Show:

-   eligible employees
-   participating employees
-   participation rate
-   repeat participation

------------------------------------------------------------------------

## Layer 4 --- What is working

Examples:

-   top benefits
-   top cohorts
-   highest participation locations
-   growing categories

------------------------------------------------------------------------

## Layer 5 --- What is not working

Examples:

-   high budget / low participation
-   declining categories
-   low-participation cohorts
-   unavailable experiences
-   high remaining balances

------------------------------------------------------------------------

## Layer 6 --- What needs action

Examples:

**₹8.2L expires in 45 days**

→ Target employees

**Mumbai participation dropped 14%**

→ Investigate cohort

**Fitness is under-utilised**

→ Create campaign

**Payroll sync failed for 18 employees**

→ Resolve

------------------------------------------------------------------------

# DASHBOARD DESIGN RULE

Every insight should answer:

**What happened?**

**Why does it matter?**

**What can I do?**

The dashboard should not make HR interpret raw charts without an action
path.

------------------------------------------------------------------------

# 06. THE HR EXPERIENCE

The HR experience should feel like operating a living programme, not
filling out an admin form.

The core interaction model is:

**See → Understand → Decide → Act → Measure**

------------------------------------------------------------------------

# THE EXPERIENCE MODEL

## SEE

Surface the most important current state.

Examples:

-   participation
-   utilisation
-   value at risk
-   exceptions

## UNDERSTAND

Allow drill-down.

Company → Cohort → Benefit → Employee group → Detail

## DECIDE

Help HR determine:

-   what is underperforming
-   what is at risk
-   who needs attention

## ACT

Give an immediate action:

-   campaign
-   programme
-   configuration
-   investigation
-   report

## MEASURE

Close the loop.

Show whether the action changed:

-   participation
-   utilisation
-   repeat use

------------------------------------------------------------------------

# 07. THE EMPLOYER MENTAL MODEL

HR should not think in backend concepts.

Avoid:

"Entitlement engine"

"Wallet engine"

"Recommendation engine"

"Settlement"

Instead use:

**People**

**Benefits**

**Budget**

**Programmes**

**Participation**

**Insights**

**Actions**

The system should absorb technical complexity.

------------------------------------------------------------------------

# 08. INFORMATION ARCHITECTURE

A proposed employer navigation model:

``` text
WORKPERKS
│
├── Home
│
├── People
│   ├── Employees
│   ├── Cohorts
│   └── Employee detail
│
├── Benefits
│   ├── All benefits
│   ├── Benefit detail
│   ├── Eligibility
│   └── Configuration
│
├── Budgets
│   ├── Overview
│   ├── Pool 1
│   ├── Pool 2
│   └── Expiry / value at risk
│
├── Programmes
│   ├── Programmes
│   ├── Campaigns
│   └── Performance
│
├── Insights
│   ├── Participation
│   ├── Utilisation
│   ├── Cohorts
│   ├── Benefits
│   └── Suppliers
│
├── Reports
│
├── Integrations
│   ├── Payroll
│   ├── HRMS
│   ├── SSO
│   └── Reconciliation
│
└── Settings
    ├── Organisation
    ├── Roles
    ├── Permissions
    └── Audit
```

Treat this as a design proposal, not a confirmed requirement.

------------------------------------------------------------------------

# 09. DESIGN PHILOSOPHY

## 1. Intelligence over administration

The system should do the heavy lifting.

HR should make decisions, not manage data manually.

## 2. Action over analytics

Do not stop at:

"Participation is low."

Continue to:

"Participation is low among this cohort."

Then:

"Here is what you can do."

## 3. Context over complexity

Show information when it is relevant.

## 4. Progressive disclosure

The first view should be simple.

Depth should appear through drill-down.

## 5. One source of truth

The employee and employer products must share the same:

-   eligibility
-   benefit
-   entitlement
-   wallet
-   experience
-   booking
-   participation

model.

## 6. Financial clarity

Make value visible.

HR should understand:

-   funded
-   used
-   remaining
-   at risk

without accounting jargon.

## 7. Trust through explainability

Every important number should be traceable.

## 8. Privacy by default

Sensitive information should never be shown merely because it exists.

## 9. Calm enterprise UX

The product should feel intelligent without feeling noisy.

## 10. Hide operational complexity

WorkPerks can be complex underneath.

The HR experience should not be.

------------------------------------------------------------------------

# 10. VISUAL DIRECTION

The Employer Console should feel:

**calm + intelligent + premium + trustworthy + operational**

It should not look like:

-   a generic HRMS
-   a finance dashboard
-   a wellness app
-   a consumer marketplace

------------------------------------------------------------------------

# VISUAL PERSONALITY

Think:

**modern enterprise operating system**

rather than:

**traditional enterprise admin panel**

------------------------------------------------------------------------

# TYPOGRAPHY

Prioritise:

-   strong hierarchy
-   readable data
-   concise labels
-   large primary metrics
-   restrained supporting copy

Numbers should be visually important.

------------------------------------------------------------------------

# COLOUR

Use colour primarily to communicate meaning.

Examples:

-   positive participation
-   warning / expiry
-   issue / failed integration
-   neutral system status
-   brand identity

Do not turn every category into a different bright colour.

------------------------------------------------------------------------

# CARDS

Use cards selectively.

Do not build a dashboard from dozens of floating cards.

Use strong page hierarchy and sections.

Cards should represent meaningful units such as:

-   a KPI
-   an action
-   an alert
-   a benefit
-   a cohort

------------------------------------------------------------------------

# DATA VISUALISATION

Prefer:

-   simple trend lines
-   comparison bars
-   progress
-   cohort tables
-   ranked lists
-   distribution views

Avoid decorative charts.

Every visualisation must support a decision.

------------------------------------------------------------------------

# TABLES

Use tables when HR needs:

-   comparison
-   filtering
-   sorting
-   investigation
-   bulk action

Do not force everything into cards.

------------------------------------------------------------------------

# STATUS DESIGN

Status should be immediately understandable.

Examples:

Connected

Needs attention

Syncing

Failed

Active

Paused

Expired

At risk

Available

Unavailable

------------------------------------------------------------------------

# AI VISUAL LANGUAGE

AI should feel like an intelligent layer, not a chatbot pasted onto
every page.

Use AI for:

-   insight
-   explanation
-   recommendation
-   anomaly detection

Keep the core navigation and data architecture deterministic.

------------------------------------------------------------------------

# 11. FROM ARCHITECTURE TO FINAL DELIVERABLE

The design process should follow this sequence.

``` text
EMPLOYER PROBLEM
       ↓
EMPLOYER JOBS
       ↓
PERSONAS
       ↓
EMPLOYER JOURNEY
       ↓
SHARED PRODUCT MODEL
       ↓
INFORMATION ARCHITECTURE
       ↓
NAVIGATION
       ↓
DATA MODEL
       ↓
STATE MODEL
       ↓
DASHBOARD ARCHITECTURE
       ↓
TASK FLOWS
       ↓
SCREEN INVENTORY
       ↓
SCREEN HIERARCHY
       ↓
COMPONENT ARCHITECTURE
       ↓
DESIGN SYSTEM
       ↓
VISUAL DIRECTION
       ↓
WIREFRAMES
       ↓
HIGH-FIDELITY UI
       ↓
PROTOTYPE
       ↓
VALIDATION
       ↓
FINAL EMPLOYER CONSOLE
```

Do not skip stages.

------------------------------------------------------------------------

# 12. REQUIRED PRE-DESIGN DELIVERABLES

Before visual UI, produce:

## Product

-   employer problem
-   employer jobs
-   product promise
-   shared product model

## People

-   personas
-   responsibilities
-   permissions
-   decisions

## Journey

-   employer lifecycle
-   critical moments
-   failure moments
-   recurring operating loop

## Architecture

-   IA
-   navigation
-   entities
-   data sources
-   state models
-   permissions

## Experience

-   dashboard
-   benefit configuration
-   budget
-   people
-   programmes
-   insights
-   intervention
-   reporting

## Validation

-   edge cases
-   privacy
-   data integrity
-   employee/employer synchronisation

------------------------------------------------------------------------

# 13. FINAL SCREEN INVENTORY

After architecture, define the final screen inventory.

At minimum:

### Home

-   overview
-   participation
-   value
-   action opportunities

### People

-   employees
-   cohorts
-   employee detail

### Benefits

-   benefit list
-   benefit detail
-   configuration
-   eligibility

### Budgets

-   overview
-   pool detail
-   category detail
-   expiry

### Programmes

-   programme list
-   programme creation
-   programme detail
-   campaign creation
-   performance

### Insights

-   participation
-   utilisation
-   cohort
-   benefit
-   supplier

### Reports

-   report library
-   report detail
-   export
-   scheduled reporting

### Integrations

-   integration list
-   setup
-   sync health
-   reconciliation

### Settings

-   organisation
-   roles
-   permissions
-   audit

Do not assume every screen is V1.

Prioritise based on employer jobs and roadmap.

------------------------------------------------------------------------

# 14. SCREEN DESIGN RULE

Every screen must have one primary employer objective.

Define:

**What does HR need to understand?**

**What decision does HR need to make?**

**What action should HR take?**

**What can remain hidden?**

**What happens after the action?**

Avoid screens that exist only because the backend has a feature.

------------------------------------------------------------------------

# 15. THE IDEAL HR MOMENT

Design toward this moment:

HR opens WorkPerks.

They immediately see:

> **Participation is 18.4%.**
>
> **It increased 3.2% this month.**
>
> **₹18.4L remains unused.**
>
> **₹6.2L is at risk of expiry.**
>
> **Fitness is driving participation.**
>
> **Mental health participation is falling in Mumbai.**
>
> **2,140 employees have never used an eligible benefit.**

Then the product says:

> **Here are the three actions most likely to improve utilisation.**

That is the experience WorkPerks should aim for.

------------------------------------------------------------------------

# 16. FINAL DESIGN PRINCIPLES

1.  Start with the employer problem.
2.  Design for employer decisions, not backend modules.
3.  Treat the Employer Console and Employee App as one product.
4.  Keep the shared entity model consistent.
5.  Make utilisation the centre of the experience.
6.  Always use all eligible employees as the participation denominator.
7.  Make unused value visible.
8.  Turn insights into interventions.
9.  Make every important metric explainable.
10. Hide system complexity.
11. Keep sensitive data private.
12. Design operational exceptions, not only happy paths.
13. Use AI to explain and recommend, not to replace IA.
14. Use visual hierarchy to communicate importance.
15. Keep the experience calm and premium.
16. Do not turn the dashboard into a wall of charts.
17. Do not make HR manually operate what the platform can automate.
18. Do not introduce product behaviour that is unsupported by WorkPerks
    source material.
19. Clearly label assumptions and unresolved questions.
20. The final product should make HR feel:

> **"I know what is happening, I know why it is happening, and I know
> what to do next."**
