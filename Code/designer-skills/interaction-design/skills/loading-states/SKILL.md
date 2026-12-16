---
name: loading-states
description: "Design loading patterns for every async operation — skeleton screens, spinners, progress bars, optimistic UI. Use after state-machine before wireframing. Each loading state becomes a screen variant."
---

# Loading States

Every async operation needs a loading state. A blank screen while data loads is not a loading state — it's a broken experience.

## When to Use

After `state-machine`. Before `wireframe-spec`. Every loading state becomes a screen variant in `stitch-screen-generator`.

## What You Need to Provide
- All async operations in the flow
- Estimated duration for each
- Whether the loaded layout is known in advance

## Pattern Selector

| Duration | Layout known? | Pattern |
|----------|--------------|---------|
| < 100ms | — | No indicator |
| 100ms – 1s | Yes | Skeleton screen |
| 100ms – 1s | No | Subtle pulse / opacity change |
| 1s – 10s | Yes | Skeleton + progress if measurable |
| 1s – 10s | No | Spinner with message |
| > 10s | — | Progress bar + time estimate + cancel option |

## Patterns

**Skeleton screen** ← preferred for content screens
Placeholder blocks match size and position of real content. Left-to-right shimmer animation. Use when content structure is known.

**Spinner**
Small, centered, unobtrusive. Always pair with a message — never a bare spinner. Never use on top of existing visible content.

**Progress bar**
Only when progress is genuinely measurable. Show % or step count. Include cancel for operations over 5 seconds.

**Optimistic UI** ← for immediate-feeling interactions
Show expected result immediately. Sync in background. Roll back gracefully on failure. Use for: toggling, saving, reordering.

**Progressive loading**
Critical content first. Lazy-load below fold. Blur-up images (low-res → full). Never block the entire screen for secondary content.

## Transition Rules
- Fade in — never pop or flash
- Stagger list items (30–50ms intervals)
- No layout shifts when content arrives
- Maintain scroll position on refresh
- Show something immediately — never a blank screen

## Output
For each async operation: pattern + component spec + copy. Feeds into `wireframe-spec` as loading state variants and `stitch-screen-generator` as separate prompt blocks.
