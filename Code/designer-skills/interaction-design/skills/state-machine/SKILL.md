---
name: state-machine
description: "Model every state a screen or flow can be in, with the events that trigger transitions. Use before wireframing any screen with complex behavior. Output maps directly to screen variants in wireframe-spec and stitch-screen-generator."
---

# State Machine

Before designing a screen, list every state it can be in. Every state needs a screen. Every transition needs a trigger. Skip this and you'll discover missing states in QA — or production.

## When to Use

After `journey-map`. Before `wireframe-spec`. Run for every screen with more than one visible state.

## What You Need to Provide
- The screen or flow to model
- User actions and system events that affect it
- Known edge cases or failure modes

## Core Concepts

| Concept | Definition |
|---------|-----------|
| **State** | A distinct mode the UI is in (idle, loading, success, error, empty) |
| **Event** | Something that triggers a change (tap, submit, timeout, API response) |
| **Transition** | "On event X in state A, go to state B" |
| **Guard** | Condition that must be true for a transition (isValid, hasPermission) |
| **Action** | Side effect during transition (show toast, fetch data, log event) |

## Common Patterns

**Form**: `idle → editing → validating → submitting → success | error → idle`

**Data screen**: `idle → loading → populated | empty | error → (retry) → loading`

**Multi-step flow**: `step1 → step2 → step3 → review → submitting → complete | error`

## Modeling Process

1. List every possible state
2. List every event or trigger
3. Define valid transitions (and eliminate impossible ones)
4. Add guards to conditional transitions
5. Define what the UI shows in each state
6. Ensure every state has a way out — no dead ends

## Output Format

Each variant feeds into `wireframe-spec` and becomes one Stitch prompt in `stitch-screen-generator`.
