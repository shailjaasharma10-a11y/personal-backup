---
name: test-scenario
description: "Write design-focused usability test scenarios with tasks, success criteria, and observation guides. Use after wireframe-spec to validate that the design works for real users before dev build."
---

# Test Scenario (Design / Usability)

Writes test scenarios that reveal whether the design actually works — before engineering builds it. Different from QA test-scenarios (which test code) — this tests the design.

## When to Use

After `wireframe-spec` and `heuristic-evaluation`. Before committing to build. Use to validate that the flow, copy, and layout work for real users.

## What You Need to Provide
- Screens or flow to test
- User persona and context
- Key tasks the user must accomplish

## Scenario Structure

### Context setting
A brief, realistic backstory that gives the participant a reason to act — without telling them what to do or where to look.

### Task
Specific goal in user language. Action-oriented, not question-based. Never uses UI terminology that hints at the answer.

✓ "You need to book a health check for next week. Go ahead."
✗ "Click the 'Book Now' button to schedule an appointment."

### Success criteria
- Task completed without assistance: yes / no
- Time to complete
- Number of wrong paths taken
- Assistance requests
- Self-reported difficulty (1–5)

### Observation guide
What to watch for: hesitations, re-reads, wrong taps, facial expressions, verbal comments, recovery behavior after errors.

## Task Types

| Type | Use when |
|------|---------|
| Exploratory | Finding information or understanding what a screen does |
| Specific | Completing a defined goal with one correct path |
| Open-ended | Achieving a goal with multiple valid paths |
| Error recovery | Deliberately triggering an error and observing recovery |

## Scenario Writing Rules
- Use participant's language, not product jargon
- Give motivation, not instructions
- One goal per task
- Never reveal the UI path in the task wording
- Order: easy → hard
- Include a warm-up task first

## Output
A test plan: context + tasks + success criteria + observation guide, ready to run with 3–5 participants.
