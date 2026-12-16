---
name: pre-mortem
description: "Run a structured risk analysis by imagining the product has already failed and working backwards. Use before launch to surface launch-blocking risks while there's still time to fix them."
---

# Pre-Mortem

Imagine it's launch day and the product has failed. What went wrong? Pre-mortems surface hidden risks before they become post-mortems.

## When to Use

After `create-prd` and before `test-scenarios`. Run again 2 weeks before launch to verify mitigations are on track.

## What You Need to Provide
- The PRD or launch plan
- Timeline and launch milestone
- Team structure and known constraints

## Process

### 1. Set the scene
Imagine: it is 14 days after launch. The product has failed. Work backwards from failure.

### 2. Categorize every risk

**Tigers** — Real risks that could derail the launch
- Based on evidence or clear logic
- Require action

**Paper Tigers** — Concerns others worry about but aren't true risks
- Document to align stakeholders, don't invest heavily

**Elephants** — Things nobody is talking about but should be
- Unspoken assumptions, ignored edge cases, unvalidated dependencies

### 3. Classify Tigers by urgency

| Class | Definition | Action |
|-------|-----------|--------|
| Launch-blocking | Must be solved before launch | Assign owner + due date now |
| Fast-follow | Solve within 30 days post-launch | Plan sprint now |
| Track | Monitor — act if it becomes a problem | Add to health metrics |

### 4. Write action plans for every launch-blocking Tiger
- Risk (specific)
- Mitigation (concrete next step)
- Owner (named person)
- Due date

## Output Format

Save as `PreMortem-[product-name]-[date].md`
