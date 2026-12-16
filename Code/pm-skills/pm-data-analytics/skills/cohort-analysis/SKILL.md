---
name: cohort-analysis
description: "Analyze user retention and engagement by cohort to identify drop-off patterns and segment differences. Use post-launch to understand whether the product is working for different user groups."
---

# Cohort Analysis

Groups users by a shared trait and tracks their behavior over time. Tells you whether the product is retaining users and where the experience is breaking down.

## When to Use

Post-launch, after users have completed at least one full cycle. Use alongside `metrics-dashboard`.

## What You Need to Provide
- User data: cohort identifier, time periods, engagement metrics
- Format: CSV, Excel, or JSON
- Context: product changes or events during the period

## Process

### 1. Define cohorts
Group by: sign-up date, onboarding path, persona label, feature first used, or acquisition channel.

### 2. Define the retention metric
What action proves a user got value? Return on Day 7/30, task completion, purchase, milestone hit.

### 3. Analyze

**Retention curve**: What % returned at Day 1, 7, 14, 30? Where does the curve drop fastest?

**Cohort comparison**: Do early cohorts retain better? Does one persona outperform another by 2×?

**Adoption analysis**: What do high-retention cohorts use that low-retention cohorts don't?

**Drop-off points**: At which step or day does the biggest chunk leave?

### 4. Generate insights
2–3 significant patterns — not a data dump. Flag anomalies and their likely cause.

### 5. Recommend follow-up
- Which cohort deserves a qualitative interview?
- What experiment tests the most promising insight?
- What should change in the product or onboarding?

## Output
Retention table + 2–3 insights in plain language + recommended next actions. Python scripts available if requested.
