---
name: metrics-dashboard
description: "Define the metrics framework for a product or feature — north star, input metrics, health metrics, and alert thresholds. Use after create-prd to define what success looks like before you ship."
---

# Metrics Dashboard

Defines what success looks like before you build. A metric that won't change how you behave is a bad metric.

## When to Use

After `create-prd`. Before launch. Revisit after `cohort-analysis` post-launch.

## What You Need to Provide
- Product objective from the PRD
- User segment and core job-to-be-done
- Available analytics tools

## Metrics Framework

### North Star Metric
Single metric that best captures value delivered. Must be a leading indicator, not a vanity number.

### Input Metrics (3–5)
The levers your team's daily work moves.

### Health Metrics
Guardrails — latency, error rate, support tickets, unsubscribe rate.

### Business Metrics
Revenue, retention, LTV. Reviewed monthly, not daily.

## Metric Definition Table

| Metric | Definition | Data source | Visualization | Target | Alert threshold |
|--------|-----------|-------------|---------------|--------|----------------|
| [Name] | [Formula: numerator/denominator, time window] | [Tool/event] | [Chart type] | [Goal] | [When to act] |

## Review Cadence

| Frequency | What to review |
|-----------|---------------|
| Daily | Health — errors, latency, critical flows |
| Weekly | Input metrics — engagement, activation |
| Monthly | North star, business metrics, OKR progress |
| Quarterly | Metric recalibration |

## Output
Metrics spec ready for engineering instrumentation and leadership OKR alignment.
