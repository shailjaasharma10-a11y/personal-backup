---
name: heuristic-evaluation
description: "Evaluate wireframes or screens against usability heuristics to catch problems before dev build. Use after wireframe-spec and before handoff to surface issues while changes are still free."
---

# Heuristic Evaluation

Catches usability problems in wireframes before they become built screens. Cheaper to fix a wireframe than a shipped feature.

## When to Use

After `wireframe-spec`. Before `handoff-spec` and dev build. Run on every screen or flow that is new or significantly changed.

## What You Need to Provide
- Wireframes or screen specs to evaluate
- The user task or flow being evaluated
- Target user persona

## Nielsen's 10 Heuristics

| # | Heuristic | Key question |
|---|-----------|-------------|
| 1 | Visibility of system status | Does the user always know what is happening? |
| 2 | Match real world | Does the system speak the user's language? |
| 3 | User control and freedom | Can the user easily undo or exit? |
| 4 | Consistency and standards | Does it follow platform conventions? |
| 5 | Error prevention | Does the design prevent mistakes before they happen? |
| 6 | Recognition over recall | Are options visible — not hidden in memory? |
| 7 | Flexibility and efficiency | Can experienced users move faster? |
| 8 | Aesthetic and minimalist design | Is every element earning its place? |
| 9 | Error recovery | Can users recognize and recover from errors? |
| 10 | Help and documentation | Is assistance available when needed? |

## Evaluation Process

1. Walk through as a first-time user
2. Walk through as an experienced user
3. Walk through each error and edge case
4. Document every issue found

## Issue Format

| Heuristic | Screen | Description | Severity | Recommendation |
|-----------|--------|-------------|----------|----------------|
| [#] | [Screen name] | [What the problem is] | [0–4] | [How to fix it] |

## Severity Scale
- **0**: Not a usability problem
- **1**: Cosmetic — fix if time allows
- **2**: Minor — low priority
- **3**: Major — important to fix before launch
- **4**: Critical — must fix before release

## Rules
- Don't just find problems — suggest solutions
- Focus on real user tasks, not hypothetical edge cases
- Every severity 3–4 issue must have an owner and fix before handoff

## Output
Prioritized issue list with recommendations. Severity 3–4 items feed back into `wireframe-spec` for revision before `stitch-screen-generator`.
