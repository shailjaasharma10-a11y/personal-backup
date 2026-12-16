---
target: case study
total_score: 21
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 3
target_identity: "file:/Users/shailja.sharma/Desktop/Pre enrolment /case-study.html"
target_fingerprint: "sha256:a51a9af571ea3cb56def5136f0ba3f3678d12d5b68c641868b2da99b6da6f3f1"
target_path: /Users/shailja.sharma/Desktop/Pre enrolment /case-study.html
timestamp: 2026-09-29T17-58-18Z
slug: case-study-html
---
Method: dual-agent (A: design review · B: detector)

## Design health score (21/32, 66%, Acceptable; heuristics 7 and 10 n/a)
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Progress bar, active nav, live demo totals work; "Outcome" lights for Key screens while results sit under Overview |
| 2 | Match with the real world | 3 | Plain copy; hero "Health Tech / A health-tech company" says nothing; "HMW" jargon |
| 3 | User control and freedom | 3 | Skip link, menu Esc/focus trap, back-to-top, reduced motion; Lenis overrides native scroll; ant can't be turned off |
| 4 | Consistency and standards | 2 | Random colour meaning; two navs on desktop; h1→h4 jump; static demo fields look like inputs |
| 5 | Error prevention | 2 | Build-mode text leaks to production; duplicate pop-up image and quote |
| 6 | Recognition rather than recall | 3 | Terms explained early; Ananya absent for 8 panels; "Try it" hides Wording/Edge cases |
| 7 | Flexibility and efficiency | n/a | Portfolio |
| 8 | Aesthetic and minimalist design | 2 | 12 chapters, groups of six, parents' rule stated ~6 times, hover wobble everywhere |
| 9 | Error recovery | 3 | Contact form inline errors with focus |
| 10 | Help and documentation | n/a | Narrative page |

## Design specificity
Content is product-specific (floater explainer, working demo, lakh formatting, one-way door, before/after wording, Ananya). Frame is template-interchangeable (dark stat cards, rainbow tiles, stickers, pastels, ant, Lenis); colour has no semantic meaning. Detector: 4 findings (broken-image FP on lightbox img; clipped-overflow-container FP on body overflow-x; overused-font Inter, user-requested; repeating-stripes-gradient on empty placeholder slots). No browser overlay (no script-injection browser available).

## Priority issues
- [P1] Page too long and repetitive: 12 chapters, ~30 image slots, duplicate quote and pop-up, sticker duplicates principle. Fix: merge Wording + Edge cases, one research quote, pop-up only in compare slider, collapse component sheet and evolution row, target 7–8 panels. /impeccable distill
- [P1] Colour and ornament carry no meaning; irreversible rule gets dark/pink/peach. Fix: reserve one treatment for the irreversible rule, neutral tiles, price = blue, drop hover rotations, decide on ant. /impeccable colorize then /impeccable quieter
- [P1] Contrast fails: white on orange 2.0:1, white on blue #507BE1 3.99:1, white on green 4.29:1, pink chips 4.45:1, muted #767676 on tints 3.7–4.1:1. Fix: blue ~#3A62C9, dark text on orange, muted ~#5E5E5E, drop caption opacity. /impeccable audit then /impeccable harden
- [P2] Build-mode text leaks: results.between "Sample numbers" and overview sub render regardless of R.dummy; "[Test name]" not a placeholder marker. Fix: gate on dummy flag, realistic demo names. /impeccable harden
- [P2] Weak first viewport and ending: empty hero-top pair, 26px back link outweighs h1, 1.1–1.4s blurred entrance, empty tall hero on mobile, page ends on Learnings + form. Fix: Role · Timeline · result in hero-top, 16–18px back link, 400–600ms no-blur entrance, drop mobile 100svh, close with "Ananya, a year later" + one result. /impeccable layout, animate, typeset

## Persona red flags
- Jordan: stats before product explanation; "Sample numbers" pill; "You + 8 family members · Members 2 of 3" contradiction; strikethrough "also tried" reads as errors; HMW starts with "… help someone".
- Sam: Draft tag inside h2; h1→h4; floater readout + output double announce; demo strip + total double announce; compare range invisible focus, no valuetext; aria-label on plain div; switch doesn't announce price; nested clickable upload hint.
- Casey: empty hero then 4 full-width facts (~450px); pop-up illegible, privacy tag covers it; seg-ctl wraps; phones 3-up at ~85px.

## Minor observations
Duplicate "Responsive web"; burger duplicates links on desktop; dashed hero-mock frame looks like a placeholder; spark icon reused; faint italic 13px subheads; compare halves use contain vs cover.

## Questions
1. Should the demo replace the hero mockup?
2. Where does a hiring manager feel the irreversible rule instead of reading it six times?
3. What do the ant, stickers and wobble cost with a design lead who judges restraint?
