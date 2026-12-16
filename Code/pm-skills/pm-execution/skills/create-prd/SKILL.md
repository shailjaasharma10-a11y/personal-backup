---
name: create-prd
description: "Write a Product Requirements Document (PRD) that aligns engineering, design, and stakeholders on what to build and why. Use after opportunity-solution-tree and identify-assumptions-new. Output feeds into user-stories, wireframe-spec, and state-machine."
---

# Product Requirements Document (PRD)

The single source of truth for a product or feature. Everything downstream — stories, wireframes, screens — references this document.

## When to Use

After `opportunity-solution-tree` and `identify-assumptions-new`. Before `user-stories`, `job-stories`, `wireframe-spec`, and `state-machine`.

## What You Need to Provide
- Product or feature name and one-line description
- The problem being solved and who it's for
- Any research, briefs, OKRs, or analytics you have

## PRD Structure

### 1. Summary (2–3 sentences)
What is this, why does it matter, who is it for.

### 2. Contacts
| Name | Role | Responsibility |
|------|------|---------------|
| [Name] | PM | Owner |
| [Name] | Design | UX lead |
| [Name] | Engineering | Tech lead |

### 3. Background
- What changed or was discovered that triggered this?
- What is the cost of not solving this?
- Why now?

### 4. Objective & Key Results
- **Objective**: What we're trying to achieve
- **KR1**: Measurable outcome with target and timeline
- **KR2**: Measurable outcome with target and timeline

### 5. Who We're Building For
- Primary user segment and their core job-to-be-done
- What they currently do instead (the workaround)

### 6. Value Proposition
- What pain does this remove?
- What gain does this create?
- Why is this better than the alternative?

### 7. Solution
- **7.1 User flow summary**: Key screens and steps
- **7.2 Features**: Each with description, priority (must/should/could), acceptance signal
- **7.3 Assumptions**: Top 3 still to validate
- **7.4 Out of scope**: What we are explicitly not building

### 8. Release Plan
- MVP (ships first)
- Fast-follow (next sprint)
- Future (backlog)
- No hard dates — use relative timeframes

## Rules
- Plain language — no jargon
- Every feature tied to a user need
- Assumptions flagged clearly
- Save as `PRD-[product-name].md`
