---
name: opportunity-solution-tree
description: "Build an Opportunity Solution Tree (OST) to connect a desired outcome to customer opportunities, solutions, and experiments. Use at the start of any product discovery to decide what to build and why before touching wireframes or PRDs."
---

# Opportunity Solution Tree (OST)

Maps the path from a business outcome → customer problems → design solutions → experiments. Prevents jumping to screens before the problem is properly understood.

## When to Use

Run this skill first — before `create-prd`, `wireframe-spec`, or any design work. If you don't know which problem to solve, this is where you start.

## What You Need to Provide
- The outcome or metric you're trying to move (e.g. "reduce booking drop-off by 30%")
- Any research, feedback, or analytics you already have
- Optionally: solution ideas you're already considering

## Process

### 1. Lock the desired outcome
One measurable metric at the top of the tree. Not a feature. Not a vague goal. A number that changes.

### 2. Map opportunities
From your research, extract 4–7 customer problems or unmet needs. Frame each from the user's perspective: "I struggle to..." or "I can't easily...". These are problems, not features.

Prioritize using: **Opportunity Score = Importance × (1 − Satisfaction)**

### 3. Generate solutions per opportunity
For each top opportunity, generate 3+ solutions. Think across PM (what), Design (how it feels), Engineering (how it's built). Don't commit to the first idea.

### 4. Design experiments
For the strongest solutions, define one fast test:
- Hypothesis
- Method (prototype, A/B, interview, fake door)
- Metric + success threshold

### 5. Output the tree

## Rules
- One outcome at a time
- Opportunities are problems, never features
- Always generate 3+ solutions before picking one
- Kill solutions that don't validate — loop back up the tree

## Output
A structured OST ready to feed into `identify-assumptions-new` and then `create-prd`.
