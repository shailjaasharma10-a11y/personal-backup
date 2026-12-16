# Case-study system

How the Pre-Enrolment case study is put together, and what a new case study reuses. Each case study is one
self-contained HTML page built from `source/vNN/` by `build.py`, so nothing here can leak into another page.

## Layer A: foundations (shared, `cs/tokens.css`)
Tokens only, no selectors beyond `:root`. Every case-study layer reads them; none hard-codes a colour, size or timing.

| Group | Tokens |
|---|---|
| Colour | `--cs-bg` warm page · `--cs-surface` controls · `--cs-stage` flat ground under screenshots · `--cs-ink` / `--cs-fg` / `--cs-mute` / `--cs-faint` text · `--cs-line`, `--cs-line-strong` · `--cs-ghost` |
| Accent | `--cs-accent`, `--cs-accent-ink`, `--cs-accent-tint`, `--cs-deep` (set per project from the product's own UI) |
| Type | `--cs-font`; weights `--cs-w-text/head/strong`; sizes `--cs-t-display … --cs-t-label`; `--cs-measure` |
| Space | `--cs-s1 … --cs-s9`; `--cs-chapter-pad`; `--cs-part-gap`; `--cs-rail-w`; `--cs-anchor-offset` |
| Shape | `--cs-r-sm`, `--cs-r-md`, `--cs-r-pill` |
| Motion | `--cs-ease`; `--cs-d1/d2/d3`; `--cs-rise`. Staging only runs when `html.anim` is set (never under reduced motion). |

For a new project, override only the accent group (and `--cs-deep` if the product has a dark brand colour).

## Layer B: components (helpers in `_page.js`, behaviour in `_tail.js`)
| Component | Helper / markup | Behaviour |
|---|---|---|
| Chapters | `CASE.chapters` `[{ id, nav, n, rail }]` | Builds the top bar (`#links`) and each chapter's side rail; active chapter tracked in `_tail.js` |
| Side rail + parts | generated from each chapter's part labels | Numeral, chapter name, A/B/C parts; current part = last label past 35% of the viewport; one sliding marker (`_v103.js`) |
| Chapter heading | `H(n, kicker, heading, sub)` | Heading + grey continuation line |
| Part label | `bl(sec, i, label, status)` | Lettered label + status pill (Observed, PRD, Shipped, Measured…) |
| Screenshot | `shot(src, alt, caption, cls, highlights)` | Framed image, optional highlight boxes, caption |
| Tabs | `tabs(id, auto, items)` | Roving-focus tablist (arrows, Home/End) |
| Stepper / process | `.x-pf` markup | Prev/next, counter, eased height |
| Before/after | `.x-cmp` (range input) | Drag, keys, synced captions |
| Screen viewer | `.x-fv` | Stages × screens, pause, full size |
| Metrics | `hsn(value, fmt, text)`, `waffle(sub, den)` | Count-up once; 100-dot share |
| Lessons | `.x-ls` list | Ruled columns with accent numerals |

## Layer C: project content
Copy, images, metrics and the chapter list live in `_page.js` (section templates `s1 … s7` and `CASE`). A new case study
copies the version folder, replaces `CASE` and the section templates, and keeps any component it needs. Section
compositions are free to differ; the rail, chapter rhythm, tokens and motion stay the same.

## Rules that keep it stable
- New styling goes in the newest `vNN.css`, scoped to a component class; read tokens, don't add literals.
- When an older rule wins, check `:is()` lists: they take their most specific argument (see the note in `v103.css`).
- Verify each version: main text identical to the previous one, rail parts land at the anchor offset and are marked
  current, no horizontal overflow at 1440/1180/1024/834/390/360, no console errors, reduced motion shows everything.
