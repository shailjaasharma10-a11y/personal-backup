---
name: prioritization-frameworks
description: "Apply the right prioritization framework to rank opportunities, features, or initiatives. Use when deciding what to build next or when sequencing features from the PRD."
---

# Prioritization Frameworks

Picks the right framework for the decision at hand and applies it. Always prioritize problems before solutions.

## When to Use

After `opportunity-solution-tree` to rank opportunities. After `create-prd` to sequence features.

## What You Need to Provide
- List of opportunities, features, or initiatives to rank
- Any data on user importance or satisfaction
- Team capacity and strategic context

## Framework Selector

| Situation | Use this |
|-----------|----------|
| Ranking customer problems with research data | Opportunity Score |
| Quick triage of ideas with a small team | ICE |
| Larger team needing granularity | RICE |
| Stakeholder alignment on must-haves | MoSCoW |

## The Frameworks

### Opportunity Score ← for problems
**Score = Importance × (1 − Satisfaction)**
Normalize both to 0–1. High importance + low satisfaction = build this first.

### ICE ← for fast idea ranking
**Score = Impact × Confidence × Ease** (each 1–10)

### RICE ← for larger teams
**Score = (Reach × Impact × Confidence) / Effort**

### MoSCoW ← for stakeholder alignment
- **Must**: Non-negotiable for launch
- **Should**: High value, include if possible
- **Could**: Cut if needed
- **Won't**: Explicitly out of scope this cycle

## Output
Ranked list with scores + rationale for top 3 + explicit "not building this cycle" list.
