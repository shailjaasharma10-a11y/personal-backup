---
name: user-stories
description: "Write user stories with acceptance criteria following INVEST criteria. Use after job-stories and wireframe-spec to break features into dev-ready backlog items. Each story maps to a screen or screen state."
---

# User Stories

Breaks a feature into independently shippable units of work, each with clear acceptance criteria. Each story maps to one screen or one screen state.

## When to Use

After `job-stories` and `wireframe-spec`. Stories feed into `test-scenarios`.

## What You Need to Provide
- Product and feature name
- Wireframe or design file link
- Job stories or PRD for context

## INVEST Check (every story must pass)

| Letter | Check |
|--------|-------|
| I — Independent | Can ship without depending on another story |
| N — Negotiable | Implementation is flexible, not prescribed |
| V — Valuable | Delivers something a user actually needs |
| E — Estimable | Engineering can size it |
| S — Small | Fits in one sprint |
| T — Testable | Clear pass/fail acceptance criteria |

## Story Template

**Title**: [Screen or feature name]

**Story**: As a [user role], I want to [action], so that [benefit].

**Design**: [Figma / wireframe link]

**Acceptance criteria**:
1. [Visible UI behavior — what the user sees]
2. [System behavior — what happens in the background]
3. [Edge case — invalid or empty input handling]
4. [State transition — what changes after the action]
5. [Error handling — what shows when something fails]
6. [Performance or accessibility consideration]

## Rules
- One story per screen or screen state — not per feature
- Acceptance criteria are observable pass/fail statements
- Never describe the implementation, only the outcome
- Always include the error and empty states — not just the happy path
- Every story needs a Figma link before going to dev

## Output
A complete backlog of stories, each mapped to a screen, ready for sprint planning and `test-scenarios`.
