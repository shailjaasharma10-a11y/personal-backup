---
target: case study
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 2
target_identity: "file:/Users/shailja.sharma/Desktop/Pre enrolment /case-study.html"
target_fingerprint: "sha256:61c0cdb7d756552e873f2ebd65a1f9aa11fff8bffd6674492a47555e03a95749"
target_path: /Users/shailja.sharma/Desktop/Pre enrolment /case-study.html
timestamp: 2026-09-29T18-22-23Z
slug: case-study-html
---
Method: dual-agent (A: design review · B: detector)

## Design health score: 22/32 (69%, Acceptable), heuristics 7 and 10 n/a. Previous run 21/32.
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Hero fills 1440x900 with no cue of content below |
| 2 | Match with the real world | 3 | Indian number formats unexplained for non-Indian reviewers |
| 3 | User control and freedom | 3 | 8-chapter contents menu unreachable on desktop (burger hidden) |
| 4 | Consistency and standards | 2 | Leaky colour meaning; nav labels differ from h2s; hover lift on non-interactive cards |
| 5 | Error prevention | 3 | Build-mode leak and duplicates fixed |
| 6 | Recognition rather than recall | 3 | Colour code never stated |
| 7 | Flexibility and efficiency | n/a | Portfolio |
| 8 | Aesthetic and minimalist design | 2 | ~16,000px desktop / ~21,700px mobile; four groups of six; parents' rule ~9 times |
| 9 | Error recovery | 3 | Specific inline form errors |
| 10 | Help and documentation | n/a | Narrative page |

## Design specificity
Content product-specific (Ananya, floater slider, demo, one-way door, real pop-up); frame still the umangcreates template; hero h1 is a product name, not an insight. Detector: 3 findings (clipped-overflow-container FP on html overflow-x clip; overused-font Inter, user-requested; repeating-stripes-gradient on empty placeholder slots, which would still show for missing images with BUILD_MODE off).

## Priority issues
- [P1] Colour system not legible: blue on non-price items (callout, −61% tile, Sample pill, hero 92%, UI chrome); pink on "Ananya pays" readout and decision 03; yellow stickers share build-marker yellow. Fix: neutralise non-price blue and non-irreversible pink, neutral stickers, add a pink key line. /impeccable colorize, /impeccable quieter
- [P1] No skim path; decisions ~6,000px down; h2s are labels. Fix: insight headline, problem/decisions/result strip under hero, h2s as claims, Top-up/Flex behind details. /impeccable distill, /impeccable clarify
- [P2] Hover lift on non-interactive cards hides real controls. Fix: hover only on interactive elements. /impeccable polish
- [P2] Mobile before evidence illegible and not enlargeable. Fix: stack before/after under 700px or add Enlarge. /impeccable adapt
- [P3] Stats lead with scale. Fix: lead with 92% and 6 vs 19 min, tie stats to decisions. /impeccable clarify

## Persona red flags
- Jordan: only result is a 16px line; h1 names product; must pass facts and context first; decisions equal weight; nav/h2 name mismatch.
- Sam: skip link skips h1/facts; h1 aria-label drops "for employees"; avatars alt="Avatar"; svg inside ul; desktop menu unreachable; aria-current="false" on every link.
- Casey: ~21,700px scroll; tall tiles; readout orphan; carousel barely discoverable; pop-up illegible.

## Minor observations
Italic grey 13–14px overloaded; steep h1→h2 drop; ant rAF never pauses; strikethrough "also tried" dismissive; hero leaves ~120px dead space at 1440x900.

## Questions
1. Do the 8 headings teach one decision? 2. Do the ant and stickers undercut the calm-for-hurried-people argument? 3. Should Key screens shrink to one strip since the demo proves 02/04/05?
