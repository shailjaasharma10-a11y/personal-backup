---
name: ux-writing
description: "Write all UI copy for a screen or flow — button labels, headings, empty states, error messages, onboarding text. Use after state-machine and error-handling-ux. Copy feeds directly into wireframe-spec and stitch-screen-generator."
---

# UX Writing

Writes every word in the interface. Write copy before finalizing the wireframe — placeholders become wrong screens.

## When to Use

After `state-machine`, `error-handling-ux`, and `feedback-patterns`. Before `wireframe-spec` is finalized.

## What You Need to Provide
- Screen or flow name
- All states from the state machine
- Brand voice notes if available
- Target user's vocabulary

## Copy by Category

**Button labels**
- Start with a verb: "Book appointment", "View results", "Try again"
- Specific outcome — not "Submit" but "Confirm booking"
- Primary CTA = most common action

**Headings / screen titles**
- What the screen does, from the user's perspective
- Sentence case. Under 5 words.

**Empty states**
- What will appear here + what to do to get there
- Encouraging, not clinical
- "No bookings yet — book your first appointment below"

**Error messages** (one per error state)
Format: [What happened] + [Why if helpful] + [What to do]
- ✓ "We couldn't connect — check your internet and try again"
- ✗ "Error 403" or "Something went wrong"

**Success / confirmation**
- Specific: "Appointment booked for 2pm Tuesday"
- Add next step: "We'll send a reminder the morning before"
- Brief — users don't read long success screens

**Placeholder text**
- Example format only: "e.g. john@email.com"
- Never replace a label with placeholder text

**Onboarding**
- One concept per step
- Action-oriented: what to do, not just what to know
- Always allow skipping

## Voice and Tone
- **Voice** (consistent): clear, human, warm
- **Tone** (adapts): calm for errors, positive for success, direct for instructions

## Rules
- Clear over clever
- Specific over generic
- No jargon or abbreviations
- Minimum 10px font size — if copy doesn't fit, it's too long

## Output
Copy document: [screen] → [state] → [element] → [string]. Ready to paste into `wireframe-spec` and `stitch-screen-generator`.
