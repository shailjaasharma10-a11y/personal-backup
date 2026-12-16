---
name: identify-assumptions-new
description: "Surface and rate the riskiest assumptions in a new product or feature before building. Use after opportunity-solution-tree and before create-prd to stress-test what you're betting on."
---

# Identify Assumptions

Surfaces what you're assuming to be true before a single screen is designed. Every untested assumption is a risk. This skill makes them visible so you can test the dangerous ones first.

## When to Use

After `opportunity-solution-tree`, before `create-prd`. Also useful before major feature decisions or when a pre-mortem surfaces unknown risks.

## What You Need to Provide
- The product or feature concept
- The target user and context
- Any existing research, business plan, or brief

## Process

### 1. Think from three angles
- **PM lens**: Will anyone want this? Will they pay for it?
- **Design lens**: Will users understand it? Can they complete the flow without help?
- **Engineering lens**: Can we actually build it? Will it scale?

### 2. Map assumptions across 6 risk categories

| Category | Key question |
|----------|-------------|
| **Value** | Will this create enough value that users keep coming back? |
| **Usability** | Can users figure it out without training? |
| **Viability** | Can we build, support, and monetize it sustainably? |
| **Feasibility** | Can we build it with current tech and team? |
| **Go-to-Market** | Can we reach the right users at the right time? |
| **Ethics** | Should we build this? Any harm or privacy risks? |

### 3. Rate each assumption

| Assumption | Confidence | Risk if wrong | Test method |
|------------|-----------|--------------|-------------|
| [Assumption] | High/Med/Low | High/Med/Low | [How to validate cheaply] |

Prioritize: Low confidence + High risk = test immediately.

## Output
A ranked assumption list with the top 3 flagged as "must validate before building." Feeds into `create-prd` assumptions section and `pre-mortem`.
