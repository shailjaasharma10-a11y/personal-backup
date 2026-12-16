---
name: test-scenarios
description: "Write QA test scenarios from user stories covering happy path, edge cases, error states, and boundary conditions. Use after user-stories before handoff to engineering."
---

# Test Scenarios (QA)

Turns user stories into executable test cases. Every acceptance criterion becomes a pass/fail test.

## When to Use

After `user-stories`. Before handoff to engineering.

## What You Need to Provide
- User story title and acceptance criteria
- Product name and feature context
- Known edge cases or constraints

## Scenario Template

**Test scenario**: [Clear scenario name]

**Test objective**: [Which acceptance criterion this validates]

**Starting conditions**:
- System state required
- Data or configuration needed
- User role and permissions

**Steps**:
1. [Action] → [Expected result]
2. [Action] → [Expected result]
3. [Action] → [Final state]

**Expected outcomes**:
- [Observable result 1]
- [Observable result 2]
- [Timing or performance expectation if relevant]

## Coverage Checklist

| Scenario type | Description |
|--------------|-------------|
| Happy path | Valid inputs, flow completes successfully |
| Empty state | No data exists yet |
| Error state | Network failure, validation failure, permission denied |
| Edge case | Max length input, zero items, boundary values |
| Partial completion | User starts but doesn't finish |
| Re-entry | User returns after leaving mid-flow |

## Rules
- One scenario per acceptance criterion minimum
- Include at least one error scenario per screen
- Document any test data setup required
- Flag scenarios that need a specific device or network condition

## Output
Complete test plan per feature, organized by user story, ready for QA execution.
