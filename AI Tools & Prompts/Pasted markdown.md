# WorkPerks Employee App — UX Architecture → UI Design Master Prompt

You are going to design and build the **final WorkPerks Employee App** using the attached WorkPerks product documents, workflows, and artifacts as the **primary and authoritative source**.

There are TWO completely separate inputs you must understand:

### SOURCE 1 — WORKPERKS ATTACHED MATERIAL

The attached WorkPerks files are the source of truth for:

- Product purpose
- Employee problems
- Product capabilities
- Employee journeys
- Workflows
- Task flows
- Information architecture
- Navigation
- Features
- Screen requirements
- Business rules
- Eligibility
- Wallet behaviour
- Booking behaviour
- Notifications
- States
- Edge cases
- Content/data requirements
- Product constraints
- Existing artifacts
- Open questions
- Any existing employee-app decisions

Do not replace, reinterpret, or invent these flows based on another product.

### SOURCE 2 — ELIXIR

Use [https://www.elixir.cards](https://www.elixir.cards/) ONLY as a **visual and UI/UX design reference**.

Elixir must NOT be used as a reference for:

- Product flows
- User journeys
- Information architecture
- Navigation
- Feature hierarchy
- Booking flow
- Wallet logic
- Payment logic
- Rewards logic
- Product structure
- Screen inventory
- Business rules
- WorkPerks functionality

Do NOT copy Elixir's product model.

Study Elixir only for visual/design patterns such as:

- visual hierarchy
- typography
- spacing
- cards
- colour usage
- balance/value presentation
- information density
- imagery
- component styling
- interaction patterns
- visual polish
- mobile UI patterns
- progressive disclosure
- CTA treatment
- overall premium feel

The final product must be unmistakably **WorkPerks**, not a clone of Elixir.

---

# PHASE 0 — UNDERSTAND BEFORE DESIGNING

**Do not create the final UI yet.**

First analyse all attached WorkPerks material and establish exactly what is required to design the app.

The process must be:

**Source Material → Product Understanding → IA → Navigation → Task Flows → Screen Inventory → States → Data/Content → Component Architecture → Design System → Wireframe Structure → Visual Direction → High-Fidelity UI → Final App**

Do NOT skip directly from the product specification to UI screens.

---

# PHASE 1 — SOURCE & PRODUCT AUDIT

Read all attached WorkPerks files before making design decisions.

Create a consolidated understanding of:

### 1. Product purpose

What is WorkPerks trying to achieve for the employee?

### 2. Employee problem

What problem is the employee currently facing?

### 3. Core employee value proposition

Why would an employee use this app?

### 4. Product model

Explain how WorkPerks works end-to-end based ONLY on the attached material.

### 5. Employee capabilities

List everything the employee can do in the product.

### 6. Product constraints

List everything the employee should NOT be asked to do.

### 7. Existing decisions

Identify requirements that are already established.

### 8. Open questions

Identify anything that is still unresolved.

### 9. Contradictions

Identify contradictions across the attached documents.

Do not silently resolve contradictions.

Clearly label:

- Confirmed
- Proposed
- Assumption
- Open
- Blocked

---

# PHASE 2 — PRODUCT EXPERIENCE MODEL

Before creating the IA, define the employee's core experience.

Answer:

### What is the employee trying to accomplish?

Define the primary employee goal.

Then define the core experience loop based on the attached WorkPerks workflows.

For example, if supported by the source:

**Eligibility → Understand benefits → Discover → Evaluate → Book → Confirmation → Experience → Repeat**

Do NOT invent this flow.

Derive it from the attached WorkPerks workflows.

Then identify:

- Primary employee jobs
- Secondary employee jobs
- Frequent tasks
- Occasional tasks
- High-value moments
- Critical moments
- Failure moments
- Repeat-use moments

---

# PHASE 3 — INFORMATION ARCHITECTURE

**This is mandatory before any visual design.**

Create the complete proposed Information Architecture for the Employee App.

Use the attached WorkPerks IA/workflows as the starting point.

Do not use Elixir to determine the IA.

Evaluate every existing surface and determine whether it is:

- Primary destination
- Secondary destination
- Contextual destination
- Part of another screen
- Flow-only screen
- Utility
- Future/unresolved
- Not required

For every surface explain:

**Surface → Purpose → Employee need → Entry point → Key actions → Destination after action**

Then create a final IA tree.

Example structure:

```
Employee App
│
├── Home
│   ├── Recommendations
│   ├── Benefit summary
│   └── ...
│
├── Benefits / Wallet
│   ├── ...
│
├── Discovery
│   ├── ...
│
└── Profile
    ├── ...

```

Do not assume the example above is correct.

Build the actual IA from the WorkPerks source material.

---

# PHASE 4 — NAVIGATION ARCHITECTURE

Once the IA is established, define navigation.

Determine:

### Primary navigation

What should be persistently accessible?

### Secondary navigation

What is accessed through menus, profile, wallet, etc.?

### Contextual navigation

What appears only when relevant?

### Flow navigation

What screens exist only during a task?

### Deep links

Where does the user land when entering through:

- notification
- recommendation
- booking confirmation
- booking failure
- expiry reminder
- QR/check-in
- external entry point
- first login

Every navigation decision must come from the WorkPerks source.

If something is unresolved, mark it as unresolved instead of inventing a solution.

---

# PHASE 5 — EMPLOYEE TASK FLOWS

Now translate the attached WorkPerks workflows into complete employee task flows.

For EVERY major employee task, document:

**Trigger → Entry Point → User Goal → Steps → Decision Points → System Response → Success → Failure → Exit**

Create the task flows already defined in the source material.

Do not introduce flows from Elixir.

Where the attached artifacts already contain workflows, preserve them and improve their clarity rather than replacing them.

Identify:

### Primary flows

The most important tasks the employee must complete.

### Secondary flows

Useful but less frequent tasks.

### Supporting flows

Settings, notifications, profile, history, etc.

### Exception flows

Failure, cancellation, unavailable, no eligibility, etc.

---

# PHASE 6 — SCREEN INVENTORY

Only after the IA and task flows are established, create the complete screen inventory.

Do NOT just list main screens.

Include:

### Core screens

All screens required by the WorkPerks flows.

### Supporting screens

Screens required to complete or support those flows.

### System states

- Loading
- Empty
- Error
- Success
- Pending
- Offline
- No data
- No eligibility
- No availability
- Expired
- Cancelled
- Failed
- etc.

### Contextual states

Any states explicitly required by the workflows.

For every screen define:

| ScreenPurposeEntry PointPrimary ActionSecondary ActionsData RequiredStatesExitSource |
| ------------------------------------------------------------------------------------ |

---

# PHASE 7 — SCREEN HIERARCHY

For every screen determine:

### Primary objective

What is the one thing this screen needs to accomplish?

### Primary CTA

What should the employee do?

### Secondary actions

What else can they do?

### Information hierarchy

What should be:

1. Most prominent
2. Secondary
3. Supporting
4. Optional

### Decision load

What decisions does the employee need to make?

### Information that should be hidden

What complexity belongs to the system rather than the UI?

This should happen before visual design.

---

# PHASE 8 — CONTENT & DATA MODEL

Define what each screen needs to display.

For each screen identify:

- Required content
- Optional content
- Dynamic content
- User-specific content
- Eligibility-dependent content
- Location-dependent content
- Time-sensitive content
- Financial/value information
- Status information

For important components, define their content structure.

For example:

### Recommendation Card

Determine from the WorkPerks source:

- title
- category
- supplier
- location
- availability
- price/value
- wallet contribution
- employee contribution
- expiry/urgency
- CTA
- recommendation reason

Do not add information simply because another app displays it.

---

# PHASE 9 — STATE ARCHITECTURE

Create a state matrix for every important entity.

At minimum analyse the entities defined by the WorkPerks source, such as:

- Benefit
- Wallet
- Entitlement
- Recommendation
- Booking
- Notification
- Redemption/check-in if applicable

For every state define:

**System state → Employee-facing state → UI treatment → Message → CTA → Next state**

This is particularly important for booking.

Do not invent backend states.

Translate the existing WorkPerks state model into employee-facing UI states.

---

# PHASE 10 — EDGE CASES

Identify every edge case required by the attached product/workflows.

For example, where supported by the source:

- no entitlement
- stale entitlement
- unavailable payroll data
- no recommendations
- no nearby benefits
- benefit unavailable
- slot unavailable
- booking pending
- booking failure
- cancellation
- supplier cancellation
- refund
- expiry
- offline
- notification opened after state changed

For every edge case define:

**What happened → What the employee sees → What they can do → What happens next**

---

# PHASE 11 — UX CONTENT & MICROCOPY

Before visual design, define the content strategy.

Create rules for:

- headings
- supporting text
- CTAs
- benefit descriptions
- wallet language
- booking language
- success messages
- pending messages
- errors
- expiry nudges
- cancellation
- notifications

The language should make WorkPerks feel:

- simple
- useful
- trustworthy
- employee-first
- action-oriented

Do not copy Elixir's language.

---

# PHASE 12 — COMPONENT ARCHITECTURE

Before designing individual screens, identify the reusable components required by the WorkPerks app.

Examples:

- App shell
- Navigation
- Recommendation card
- Benefit card
- Wallet/balance component
- Entitlement component
- Category component
- Location component
- Availability indicator
- Booking CTA
- Slot selector
- Status component
- Notification item
- History row
- Bottom sheet
- Modal
- Toast
- Banner
- Empty state
- Error state
- Skeleton
- Confirmation state

For every component define:

**Purpose → Variants → States → Content → Interaction → Screens where used**

Do not create one-off components unless necessary.

---

# PHASE 13 — DESIGN SYSTEM

Only now establish the visual system.

Use WorkPerks as the product identity.

Use Elixir ONLY as visual inspiration.

Analyse Elixir for:

### Visual qualities worth exploring

- typography hierarchy
- spacing
- card treatment
- colour relationships
- imagery
- balance presentation
- financial/value hierarchy
- premium feel
- interaction polish
- mobile composition

Then translate those observations into a **new WorkPerks design language**.

Do NOT copy:

- colours
- logos
- exact layouts
- exact cards
- exact screens
- brand identity
- terminology
- product patterns

Define:

- typography
- colour system
- spacing
- grid
- radius
- elevation
- iconography
- imagery
- buttons
- inputs
- cards
- status styles
- interaction states

---

# PHASE 14 — VISUAL DESIGN DIRECTION

Before creating the full app, establish 2–3 possible visual directions for WorkPerks.

Each direction should describe:

- visual personality
- typography
- colour approach
- card philosophy
- imagery
- density
- interaction style
- how value/balance is communicated

Use Elixir as inspiration for visual quality only.

Then select the strongest direction based on:

- WorkPerks brand fit
- employee usability
- trust
- benefit/value communication
- scalability
- implementation feasibility

---

# PHASE 15 — LOW-FIDELITY STRUCTURE

Before high-fidelity design, create the structural wireframe logic.

For each major screen define:

```
Header
↓
Primary information
↓
Main employee action
↓
Supporting information
↓
Secondary actions
↓
Navigation

```

Focus on:

- hierarchy
- information placement
- CTA placement
- content density
- navigation
- relationships between screens

Do not spend time on colours and decorative styling yet.

---

# PHASE 16 — HIGH-FIDELITY UI

ONLY AFTER ALL PREVIOUS PHASES ARE COMPLETE should you move to final visual design.

The high-fidelity app should include:

### Core experience

All primary employee journeys.

### Complete states

Not only happy paths.

### Realistic content

Use realistic WorkPerks content from the provided source.

### Consistency

Use the defined design system and component architecture.

### Interaction

Make transitions and interactions coherent.

### Mobile-first behaviour

Design for the actual employee mobile experience.

---

# PHASE 17 — FINAL APP VALIDATION

Before considering the app complete, validate it against:

### Product

Does every feature come from WorkPerks requirements?

### IA

Can employees understand where things live?

### Navigation

Can employees reach important tasks quickly?

### Task flows

Can every required employee journey actually be completed?

### States

Are success, loading, empty, pending, error and exception states covered?

### Content

Is the information understandable?

### UI

Is the visual hierarchy clear?

### Design system

Are components consistent?

### Elixir separation

Did Elixir influence only visual/UI quality and NOT WorkPerks product logic?

### Product constraints

Did we accidentally introduce anything WorkPerks explicitly does not want?

### Simplicity

Does the app feel simpler than the underlying product complexity?

---

# FINAL OUTPUT STRUCTURE

Before building the final app, return the following in order:

## 01 — Product Understanding

What WorkPerks is and what the employee needs.

## 02 — Source Audit

Confirmed requirements, assumptions, gaps and contradictions.

## 03 — Experience Model

The employee's core experience.

## 04 — Information Architecture

Complete IA tree.

## 05 — Navigation Architecture

Primary, secondary, contextual and deep-link navigation.

## 06 — Task Flow Architecture

All employee journeys.

## 07 — Screen Inventory

Every required screen.

## 08 — Screen-State Matrix

Every screen and all relevant states.

## 09 — Data & Content Model

What each screen needs to show.

## 10 — Component Architecture

Reusable components and variants.

## 11 — Design System

Visual foundation.

## 12 — Elixir Visual Reference Analysis

Only:
**Borrow → Adapt → Avoid**

Do not include product-flow analysis from Elixir.

## 13 — Wireframe Structure

Structural layout of every major screen.

## 14 — Visual Design Direction

Selected WorkPerks visual language.

## 15 — High-Fidelity Design Plan

How the final app should be produced.

## 16 — Readiness Gate

Identify:

🟢 Ready to design
🟡 Design with assumption
🔴 Blocked

## 17 — Final Design Checklist

Everything that must be completed before declaring the employee app finished.

---

# NON-NEGOTIABLE RULES

1. **Attached WorkPerks files are the source of truth.**
2. **Existing WorkPerks workflows are the source of truth for employee flows.**
3. **Do not derive any WorkPerks flow from Elixir.**
4. **Do not use Elixir to determine IA.**
5. **Do not use Elixir to determine navigation.**
6. **Do not use Elixir to determine features.**
7. **Do not use Elixir to determine screen inventory.**
8. **Do not use Elixir to determine business logic.**
9. **Elixir is ONLY a visual/UI reference.**
10. Before creating the final design, you MUST first establish:
    **IA → Navigation → Task Flows → Screen Inventory → States → Data → Components → Design System.**
11. Do not jump directly into UI.
12. Do not invent requirements that aren't supported by the WorkPerks source material.
13. Do not silently resolve open questions.
14. Preserve existing WorkPerks terminology unless there is a strong UX reason to propose a change.
15. Clearly label assumptions.
16. Design the complete experience, not just the happy path.
17. The final product should feel like **WorkPerks**, with the visual polish and quality bar inspired by modern products such as Elixir.
18. **Do not create the final app until the UX architecture has been established and validated.**