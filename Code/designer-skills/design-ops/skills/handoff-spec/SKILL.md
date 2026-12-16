---
name: handoff-spec
description: "Create the developer handoff specification for a screen or flow — states, interactions, copy, edge cases, and design system references. Use after stitch-screen-generator to give engineering everything needed to build accurately."
---

# Handoff Spec

Gives engineering everything they need to build the design accurately — without needing to interpret, guess, or ask. Written after screens are generated in Stitch, before dev sprint starts.

## When to Use

After `stitch-screen-generator` has produced screens. Before the engineering sprint begins.

## What You Need to Provide
- Final screens from Stitch
- State machine from `state-machine`
- Copy strings from `ux-writing`
- Design rationale from `design-rationale`

## Handoff Contents

### Visual specifications
- Component names from the design system
- Spacing values (use token names: space-lg = 16px, space-xl = 24px)
- Color values (use hex — always explicit)
- Typography (token name + px size + weight)
- Border radius (token: radius-sm = 8px, radius-md = 12px)
- No shadows on cards — border only

### Interaction specifications
Per interactive element:
- Default state
- Hover / pressed state
- Focus state (accessibility)
- Disabled state + condition that triggers it
- Transition behavior (duration, easing)

### State specifications (one section per state)
From the state machine — for each state:
- What triggers entry into this state
- What the UI shows
- What triggers exit from this state
- Any side effects (toast, navigation, data fetch)

### Copy strings
All final copy, ready to implement:
- Screen title
- All body text, labels, placeholders
- All error messages
- All empty state copy
- All CTA labels

### Edge cases
- Minimum content (1 item, 0 items, very short strings)
- Maximum content (long names, many items — truncation behavior)
- Slow network behavior
- Offline behavior

### Implementation notes
- Which components are reusable vs. one-off
- API dependencies and data structure assumptions
- Any platform-specific behavior (iOS vs Android)
- Accessibility requirements (ARIA labels, minimum touch targets)

## Format
One section per screen. Reference Stitch screen names for alignment with design files.

## Output
A complete handoff document per feature. Engineers should be able to build the feature from this document alone without asking design for clarification.
