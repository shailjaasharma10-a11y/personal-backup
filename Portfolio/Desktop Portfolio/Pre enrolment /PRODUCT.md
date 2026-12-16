# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Hiring managers and design leads for senior product design roles, reading the case study closely before or during an interview loop (confirmed). They are judging how the designer reasons from evidence to decisions, not skimming for visuals.

## Product Purpose
A portfolio case study of the Pre-Enrolment Portal redesign: how employees choose health cover, add family members and understand the rules and costs behind each option. Success is a reader who can follow the problem, the evidence, the decisions and the shipped flow from start to end, and trusts every claim.

## Positioning
The case study's distinct substance is a rule-heavy insurance flow redesigned from a screen-by-screen audit of the original portal read against the PRD: each finding (F1–F3) leads to a named decision (D1–D4) and a shipped screen, configured per client company.

## Operating Context
- Read on desktop and laptop in depth; must also hold up on phones and tablets.
- Built from `source/vNN/` (build.py concatenates JS and CSS into one page); previewed locally at http://127.0.0.1:8097 from `source/preview/`.
- Hosted copies exist on Vercel (public, staging, portfolio). Design work stays local unless the user asks to deploy.

## Capabilities and Constraints
- Role: product designer; team: 2 PMs and engineering; client: Bajaj Finserv Health · Vidal Health TPA; scope: sign-in to review, 72 client companies.
- Limits the case study states about itself (stated on the page; not separately re-confirmed in the interview):
  - Submission rates are observed after launch with no pre-redesign baseline; never framed as the redesign's impact.
  - Evidence is an audit against the PRD; no interviews or usability tests.
  - Only 2 of 72 client companies' reports (Zepto, Everest Group, dated 30 Sep 2026) are shown; never implied as platform-wide, and the two datasets stay separate.
  - Personal and corporate details in real portal screenshots stay blurred.
- Premiums in the design-file screens (₹10,000 rows, ₹14,045 total) are placeholders.

## Evidence on Hand
- Original portal screenshots and crops: `img/old-portal.png`, `img/old-notes.png`, `img/old-cost.png`, `img/old-family.png`, `img/old-total.png`, `img/old-dup.png`, `img/op16-*.jpg`.
- Redesign screens from the design file: `img/sc-*.jpg`, `img/fg-*.jpg`, `img/j-*.jpg`, `img/pr-*.jpg`, `img/real-*.png`; portal film `img/portal-film.html`.
- Metrics: Zepto 82.9% submission (5,179 of 6,247), 14,294 people covered, 12,751 enrolments (2.46 each); Everest Group 88.9% (544 of 612), 65 of 68 non-submitters never logged in, 117 duplicate rows removed.
- Absent and not to be fabricated: user quotes, testimonials, usability results, before/after impact figures, platform-wide metrics.

## Product Principles
1. Every claim traces to evidence on the page; the reader never has to take a number or decision on trust.
2. Finding → decision → screen is the spine; anything that does not serve it is secondary.
3. Show the real artefacts (portal screens, design-file screens) rather than illustrations of them.
4. Respect the reader's time and attention: content is never held back behind motion.

## Accessibility & Inclusion
Keyboard operable, respects reduced-motion preferences, readable on phones; no content hidden behind animation.
