---
name: feedback-patterns
description: "Define the feedback pattern for every user action — confirmations, status, progress, notifications. Use after state-machine and before wireframe-spec to ensure every action has a visible response."
---

# Feedback Patterns

Every user action must produce a visible response. Silence after a tap is broken UX.

## When to Use

After `state-machine` and `error-handling-ux`. Before `wireframe-spec`.

## What You Need to Provide
- Screen or flow name
- All user actions (tap, submit, toggle, upload, etc.)
- Any async operations

## Feedback by Action Type

| Action | Pattern |
|--------|---------|
| Button tap | Immediate pressed state change |
| Form submit | Loading → success or error |
| Toggle / checkbox | Instant visual change |
| Destructive action | Confirmation → success toast with undo |
| Async operation | Progress indicator → completion |
| Achievement / milestone | Celebratory animation, badge, message |

## Feedback Levels — Use the Lowest Effective Level

1. **Inline** — Right where the action happened (preferred)
2. **Component-level** — Within the card or section
3. **Page-level** — Banner or toast
4. **System-level** — Push notification (outside current view)

## Duration Rules

| Type | Duration |
|------|---------|
| Success toast | Auto-dismiss 3–5 seconds |
| Error message | Persist until resolved |
| Progress indicator | Persist until complete |
| Undo window | 5–8 seconds |
| Loading spinner | Replace with content or error — never spin forever |

## Copy Rules
- Confirm what happened specifically: "Booking confirmed" not "Success"
- Include undo for reversible actions
- Match tone to context — celebratory for milestones, neutral for routine

## Accessibility
- Never rely on color alone — pair with icon or text
- Toasts and alerts must be announced to screen readers
- Provide haptic feedback for important confirmations on mobile

## Output
Feedback spec table: [action] → [type] → [component] → [copy] → [duration]. Feeds into `ux-writing` and `wireframe-spec`.
