---
name: wireframe-spec
description: "Produce annotated screen-by-screen specifications covering layout, components, content, and behavior. Use after state-machine, error-handling-ux, feedback-patterns, and ux-writing. Output feeds directly into stitch-screen-generator."
---

# Wireframe Spec

Turns all prior design decisions into a concrete screen-by-screen specification. This is the last step before `stitch-screen-generator` — every screen variant defined here becomes one Stitch prompt.

## When to Use

After `state-machine`, `error-handling-ux`, `feedback-patterns`, `loading-states`, and `ux-writing`. Before `stitch-screen-generator`.

## What You Need to Provide
- All screen states from the state machine
- Copy strings from `ux-writing`
- Error patterns from `error-handling-ux`
- Feedback patterns from `feedback-patterns`
- Loading patterns from `loading-states`

## Spec Block (one per screen/state)

## Coverage Rules
- Every state from the state machine gets a spec block — not just the happy path
- Exact copy strings — no Lorem ipsum or [placeholder] text
- Explicit behavior for every interactive element
- Disabled condition for every CTA
- Empty and error state for every data-driven section

## What This Skill Does NOT Cover
- Colors, font sizes, spacing — handled by design system in `stitch-screen-generator`
- Visual styling — focus on structure and behavior only
- Implementation details — those go in `handoff-spec`

## Output
Complete set of spec blocks, one per screen state, in user flow order. Feed directly into `stitch-screen-generator`.
