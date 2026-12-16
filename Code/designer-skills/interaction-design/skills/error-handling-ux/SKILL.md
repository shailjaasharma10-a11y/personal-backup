---
name: error-handling-ux
description: "Design error prevention, detection, and recovery for every screen. Use after state-machine to design all error states before wireframing. Every error state becomes a screen variant in wireframe-spec."
---

# Error Handling UX

Design error states before happy path screens, not after. An error state designed as an afterthought fails users twice.

## When to Use

After `state-machine`. Before `wireframe-spec` and `ux-writing`.

## What You Need to Provide
- Screen or flow name
- Error states from the state machine
- Known failure modes (network, validation, permissions, timeout, empty data)

## Error Hierarchy — Design in This Order

### 1. Prevent first
- Inline validation before submission
- Smart defaults and constrained inputs
- Confirmation dialogs for destructive actions
- Auto-save to prevent data loss

### 2. Detect and surface
- Real-time field validation (on blur, not every keystroke)
- Network error detection
- Timeout handling with retry
- Permission errors with explanation

### 3. Communicate clearly
Every error message answers three questions:
- **What happened?** (plain language, not error codes)
- **Why?** (only if it helps the user act)
- **What do I do now?** (specific next step)

### 4. Enable recovery
- Preserve user input — never clear a form on error
- Offer retry for transient failures
- Provide an alternative path if retry won't work
- Never leave the user on a dead end

## Error Pattern by Screen Type

| Screen type | Pattern |
|-------------|---------|
| Form / input | Inline per-field + summary banner at top |
| Data / content screen | Inline empty/error state with retry CTA |
| Full-page failure | Illustration + description + recovery CTA |
| Network | Toast/banner with retry + auto-retry with backoff |
| Permissions | Explain what's needed and how to grant it |

## Output
For each error state: message copy, component type, recovery action. Feeds into `ux-writing` for copy and `wireframe-spec` for layout.
