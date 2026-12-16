---
name: design-rationale
description: "Document the reasoning behind key design decisions — what was chosen, what was considered, and why. Use during or immediately after design decisions to prevent re-litigation in reviews and handoff."
---

# Design Rationale

Connects design decisions to evidence, user needs, and goals. Written during the decision — not reconstructed afterwards. Prevents the same debate happening twice.

## When to Use

During or immediately after any major design decision. Before `handoff-spec` — rationale is part of what developers need to understand the design intent.

## What You Need to Provide
- The specific decision made
- The alternatives that were considered
- The evidence or constraints that informed the choice

## Rationale Structure

### 1. Decision
What was chosen? Be specific — not "we simplified the flow" but "we removed the intermediate confirmation screen between slot selection and payment."

### 2. Context
What problem or constraint prompted this? What were the user needs at stake?

### 3. Options considered
What alternatives were explored? One sentence each.

### 4. Evidence
What informed the decision?
- User research findings
- Analytics data
- Usability test results
- Design system constraints
- Engineering feasibility

### 5. Reasoning
Why this option over the others? Connect to: user need, business goal, design principle, or technical constraint.

### 6. Trade-offs
What was deprioritized? What are the known compromises?

### 7. Validation signal
How will you know if this decision was right? What metric or feedback will confirm?

## Quality Check
- Connects to a user need (not designer preference)
- References evidence or a principle
- Acknowledges alternatives and trade-offs
- Specific enough to be useful 6 months later
- Written for the person who will question it in review

## Output
A rationale document stored alongside the design file, referenced in `handoff-spec`.
