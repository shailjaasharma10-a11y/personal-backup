# WorkPerks Employee App — Claude Handoff

## Purpose

Build the **final WorkPerks Employee App** from the attached WorkPerks product documents, workflows and artifacts.

The work must happen in two clearly separated layers:

### Layer 1 — WorkPerks source material
This is the source of truth for:

- product model
- employee problem
- product requirements
- employee journeys
- workflows
- IA
- navigation
- features
- screen requirements
- business rules
- wallet/entitlement behaviour
- booking behaviour
- notifications
- states
- edge cases
- constraints
- terminology

### Layer 2 — Elixir Cards
Reference: https://www.elixir.cards

**Elixir is ONLY a visual/UI reference.**

Use it to study:
- visual hierarchy
- typography
- spacing
- premium feel
- cards
- value/financial communication
- imagery
- component styling
- mobile composition
- interaction polish

Do **not** use Elixir for:
- product flows
- task flows
- IA
- navigation
- features
- booking logic
- wallet logic
- business rules
- screen inventory
- WorkPerks terminology

The final product must be WorkPerks, not an Elixir clone.

---

# MANDATORY PROCESS

Do NOT start by generating the final UI.

Follow this sequence:

**SOURCE AUDIT**
→ **PRODUCT MODEL**
→ **IA**
→ **NAVIGATION**
→ **TASK FLOWS**
→ **SCREEN INVENTORY**
→ **SCREEN STATES**
→ **DATA / CONTENT MODEL**
→ **COMPONENT ARCHITECTURE**
→ **DESIGN SYSTEM**
→ **VISUAL DIRECTION**
→ **WIREFRAME STRUCTURE**
→ **HIGH-FIDELITY UI**
→ **INTERACTIVE PROTOTYPE**
→ **VALIDATION**

Do not skip the architecture phase.

---

# PHASE 1 — SOURCE AUDIT

Read all attached WorkPerks files before making design decisions.

Create a consolidated source audit:

## Confirmed
Requirements explicitly supported by the WorkPerks source.

## Proposed
Requirements described as proposed/directional.

## Assumptions
Design assumptions required to move forward.

## Open
Unresolved product questions.

## Blocked
Questions that prevent a reliable final design.

## Contradictions
Conflicts between WorkPerks source documents.

Never silently resolve contradictions.

---

# PHASE 2 — PRODUCT EXPERIENCE MODEL

Define:

1. What WorkPerks is for the employee.
2. The employee's primary job.
3. Secondary employee jobs.
4. The core employee loop.
5. The moments that matter most.
6. The moments where the product must remove complexity.

The product should optimise for benefit utilisation.

The employee should not have to understand the underlying HRMS, payroll, ledger, supplier or integration complexity.

---

# PHASE 3 — INFORMATION ARCHITECTURE

Before designing screens, create the complete IA.

Evaluate all existing WorkPerks surfaces.

For each surface determine:

- purpose
- employee need
- entry point
- primary actions
- destination
- whether it is primary navigation, secondary navigation, contextual, flow-only or unresolved

Create a final IA tree.

Do not use Elixir to determine IA.

---

# PHASE 4 — NAVIGATION

Define:

- primary navigation
- secondary navigation
- contextual navigation
- flow navigation
- deep-link destinations

Map all relevant entry points:

- SSO
- first app open
- Home
- recommendations
- notifications
- expiry warnings
- booking state changes
- QR/check-in
- external entry points

If the WorkPerks source does not define something, mark it as unresolved instead of inventing it.

---

# PHASE 5 — TASK FLOWS

Convert the existing WorkPerks workflows into complete employee task flows.

For every major task use:

**Trigger → Entry → Goal → Steps → Decision → System response → Success → Failure → Exit**

At minimum review:

- first-time employee
- discover a benefit
- recommendation → booking
- Discovery → booking
- booking
- booking pending
- booking failure
- cancellation
- supplier cancellation
- expiry/unused balance
- wallet/entitlement
- booking history
- notification
- profile/consent

Do not import flows from Elixir.

---

# PHASE 6 — SCREEN INVENTORY

Create the complete screen inventory.

Include:

- primary screens
- supporting screens
- modal/bottom-sheet states
- loading
- skeleton
- empty
- error
- offline
- no eligibility
- no entitlement
- no availability
- pending
- confirmation
- cancellation
- refund
- expiry
- notification states
- booking states

For each screen document:

| Screen | Purpose | Entry | Primary action | Data | States | Exit | Source |
|---|---|---|---|---|---|---|---|

---

# PHASE 7 — SCREEN HIERARCHY

For every major screen define:

- primary objective
- primary CTA
- secondary actions
- information hierarchy
- what should be visible
- what should be hidden
- what decision the employee needs to make

The interface should hide system complexity.

---

# PHASE 8 — DATA & CONTENT MODEL

Define what each screen needs.

Separate:

- required
- optional
- dynamic
- eligibility-dependent
- location-dependent
- time-sensitive
- financial
- status information

Do not add information simply because another product displays it.

---

# PHASE 9 — STATE ARCHITECTURE

Map WorkPerks backend/business states into employee-facing UI states.

At minimum review:

### Wallet
available / held / depleted / expiring / expired / stale

### Recommendation
available / unavailable / expired / sold out / ineligible

### Booking
Use the WorkPerks-defined booking state machine.

For every state:

**System state → Employee state → Message → CTA → Next state**

Do not invent backend states.

---

# PHASE 10 — EDGE CASES

Explicitly design what happens when:

- payroll data is unavailable
- HRMS data is unavailable
- entitlement is stale
- employee has no entitlement
- employee has no balance
- nothing is bookable
- recommendation becomes unavailable
- slot disappears
- supplier confirmation is delayed
- booking fails
- supplier cancels
- employee cancels
- refund is pending
- employee is offline
- notification opens after state changes
- consent is unavailable/declined

Every edge case needs an employee-facing response.

---

# PHASE 11 — CONTENT / MICROCOPY

Define the voice for:

- Home
- recommendation cards
- benefit detail
- wallet
- booking
- confirmation
- pending
- failure
- cancellation
- expiry
- notifications
- errors
- consent

Keep language:

- simple
- confident
- employee-first
- action-oriented
- trustworthy

Avoid backend terminology.

---

# PHASE 12 — COMPONENT ARCHITECTURE

Before designing individual screens, identify reusable components.

Examples:

- app shell
- navigation
- recommendation card
- benefit card
- wallet/balance
- entitlement row
- category
- location
- availability
- booking CTA
- slot selector
- status
- notification
- history row
- bottom sheet
- modal
- toast
- banner
- skeleton
- empty
- error
- confirmation

For each:

**Purpose → Variants → States → Content → Interaction → Screens used**

---

# PHASE 13 — DESIGN SYSTEM

Create a WorkPerks design system.

Define:

- typography
- colours
- spacing
- grid
- radius
- borders
- elevation
- iconography
- imagery
- buttons
- inputs
- cards
- status styles
- interaction states

Use Elixir as inspiration for quality and visual sophistication only.

Do not copy its brand identity.

---

# PHASE 14 — VISUAL DIRECTION

Create 2–3 possible WorkPerks visual directions.

Evaluate:

- premium vs functional
- density
- typography
- colour
- imagery
- cards
- value presentation
- CTA style
- overall emotional tone

Then choose one.

The visual direction should feel:

**Personal + Relevant + Actionable + Calm + Value-led + Trusted**

---

# PHASE 15 — WIREFRAME STRUCTURE

Before high fidelity, establish the structural layout of every major screen.

Focus on:

- hierarchy
- placement
- CTA
- navigation
- content density
- relationships between screens

Do not start with decorative styling.

---

# PHASE 16 — HIGH-FIDELITY UI

Only after the previous phases are established:

Build the final mobile employee app.

Requirements:

- realistic WorkPerks content
- complete core flows
- complete states
- reusable components
- consistent design system
- responsive mobile behaviour
- polished interaction
- clear hierarchy

Do not design only happy paths.

---

# PHASE 17 — PROTOTYPE

Create a coherent interactive prototype covering the most important employee journey:

**Home → Recommendation → Benefit Detail → Booking → Confirmation**

Also prototype at least one:

- pending state
- failure state
- expiry/notification entry

---

# CEO REVIEW CONTEXT

The CEO review is NOT a pixel-level approval.

The review should establish agreement on:

1. Employee problem
2. Product in one picture
3. Employee persona
4. Employee journey
5. App architecture
6. Booking experience
7. Design philosophy
8. Visual direction
9. Path from architecture to final app

The intended CEO narrative is:

**Problem**
→ benefits exist but usage is difficult

**Product**
→ WorkPerks makes those benefits easier to use

**Persona**
→ employee wants value without administration

**Journey**
→ eligible → see → discover → book → know → use

**Architecture**
→ task-led rather than catalogue-led

**Booking**
→ one clear action with complexity hidden

**Design**
→ premium, personal, relevant, calm, value-led

**Final app**
→ architecture first, high fidelity second

---

# IMPORTANT PRODUCT PRINCIPLES

Do not accidentally introduce:

- search-led catalogue behaviour
- unnecessary checkout
- claim workflows
- receipt uploads
- unnecessary payment steps
- backend terminology
- unnecessary employee administration

The final experience should feel simpler than the underlying WorkPerks system.

---

# FINAL VALIDATION

Before declaring the app finished, validate:

## Product
Does every feature trace back to WorkPerks?

## IA
Can an employee understand where things live?

## Navigation
Can important tasks be reached quickly?

## Task flows
Can all required journeys be completed?

## States
Are happy path + failure + empty + pending + edge cases covered?

## Content
Is the product understandable?

## Components
Are patterns reusable?

## Visual
Does it feel like WorkPerks?

## Elixir separation
Did Elixir influence only visual/UI quality?

## Simplicity
Does the app reduce complexity rather than reproduce it?

---

# REQUIRED OUTPUT

Before coding the final app, return:

1. Product understanding
2. Source audit
3. Employee mental model
4. IA
5. Navigation
6. Task flows
7. Screen inventory
8. State matrix
9. Data/content model
10. Component architecture
11. Design system
12. Elixir visual Borrow / Adapt / Avoid
13. Wireframe structure
14. Visual direction
15. High-fidelity design plan
16. Readiness gate
17. Final implementation plan

Only after this is complete should you build the final UI.
