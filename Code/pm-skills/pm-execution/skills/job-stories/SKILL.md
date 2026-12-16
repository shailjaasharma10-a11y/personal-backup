---
name: job-stories
description: "Write job stories in 'When [situation], I want to [motivation], so I can [outcome]' format. Use to capture user intent before writing user stories or wireframes. Keeps focus on what users are trying to accomplish, not on UI patterns."
---

# Job Stories

Captures the user's situation, motivation, and desired outcome — without prescribing UI solutions. Anchors design decisions to real user intent.

## When to Use

After `opportunity-solution-tree`. Before `user-stories` and `wireframe-spec`.

## What You Need to Provide
- Product or feature name
- User segment or persona
- Key scenarios you're designing for
- Design file link if available

## Format

**When** [specific situation that triggers the need]
**I want to** [motivation — what the user wants to do or know]
**So I can** [outcome — the real goal behind the action]

## Story Template

**Title**: [Job outcome in plain language]

**Story**: When [situation], I want to [motivation], so I can [outcome].

**Design link**: [Figma / Miro URL]

**Acceptance criteria**:
1. The situation is correctly recognized by the system
2. The user can accomplish the motivation with minimal friction
3. Progress or status is visible without asking
4. The outcome is confirmed clearly
5. Edge cases are handled without dead ends
6. Dependent systems (notifications, data) work correctly

## Rules
- Situation must be specific — not "when I want to book" but "when I'm choosing a time slot under time pressure"
- Motivation strips away the UI assumption — not "click the button" but "know my booking is confirmed"
- Outcome describes what changes in the user's life, not what the screen shows

## Output
A complete set of job stories per feature, ready to feed into `user-stories` and `wireframe-spec`.
