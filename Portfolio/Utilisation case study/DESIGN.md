# Case Study Design System

The design approach used in the Utilisation case study (`casestudy.html`). Reuse it for any product-design case study that should read like a senior designer explaining real product work through real interface evidence.

---

## 1. Principles

1. **The screenshot is the evidence; the text is the explanation.** Every claim points to a real screen. Nothing competes with those two things.
2. **Editorial, not dashboard.** Layout reads like a long-form article: strong headlines, short paragraphs, generous but purposeful whitespace, hairline separators. No card grids for their own sake.
3. **One accent, used with restraint.** Product blue marks emphasis (second half of a headline, section numbers, active states). Everything else is ink, grey and warm-bone.
4. **Honest evidence.** Label what is observed vs. measured. Never invent findings, numbers or UI. Mark unknowns as `[TBC]` placeholders.
5. **Less annotation.** Prefer a clear sentence beside an untouched screenshot over markers, overlays and connector lines on top of it.
6. **Motion clarifies, never decorates.** Scroll-led reveals and pinned stories that change one thing at a time. Everything must make sense with motion off.

---

## 2. Tokens

### Colour (single light theme)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#FAF8F3` | Warm-bone page ground |
| `--white` | `#FFFFFF` | Alternate chapter ground |
| `--panel` | `#F3F1EB` | Quiet surfaces (rare) |
| `--ink` | `#17191C` | Headlines, key labels |
| `--fg` | `#565A61` | Body copy |
| `--mute` | `#73777E` | Meta, captions, mono labels |
| `--line` | `#E5E4DF` | Hairline dividers |
| `--accent` | `#005DAC` | The only accent (swap for the new product's brand colour) |
| `--tint` | `#E5EFF8` | Accent wash (chips, highlights) |
| `--tbc` / `--tbc-bg` | `#9A6200` / `#FFF4DD` | `[TBC]` placeholders only |
| `--risk` | `#B5412F` | Problems/errors, sparingly |

Chapter grounds alternate subtly (bone → white → pale blue `#F2F7FC` / `#F7F9FB`) and blend as you scroll, instead of hard-cut section backgrounds.

### Typography

- **Sans:** Geist 400/500/600. **Mono:** Geist Mono 400/500 (labels, numbers, captions).
- Headlines weight **500** (never bold), tight tracking, `text-wrap: balance`.

| Role | Size | Line-height | Tracking |
|---|---|---|---|
| H1 (hero) | `clamp(2.5rem, 4.6vw, 4.3rem)`, max ~15ch | 1.03 | −0.05em |
| H2 (chapter) | `clamp(2rem, 3.8vw, 3.2rem)`, max ~20ch | 1.06 | −0.042em |
| H3 (sub-section) | `clamp(1.6rem, 2.8vw, 2.4rem)` | 1.1 | −0.035em |
| H4 | 1.04rem | 1.3 | −0.012em |
| Lede | 1.05–1.12rem, max ~34rem | 1.6 | — |
| Body | 16.5px | 1.7 | — |
| Small | .92rem | 1.55 | — |
| Mono label | .64–.72rem, UPPERCASE | 1 | +0.12–0.14em |

**Two-tone headline:** first clause in ink, second clause in `<em>` coloured accent (H1) or mute (H2/H3). The headline states the insight, not the topic.
> Tapping Utilize showed amounts, *not whether a benefit could be used.*

### Space, shape, motion

- Page padding is one variable, `--page-padding`, on one container (`.wrap`, max 1920px): **140px** at ≥1440 · `clamp(80px, 6.5vw, 100px)` at 1200–1439 · 56px at 1024–1199 · 40px at 768–1023 · 24px at 480–767 · 20px below 480. Never pad twice through nested containers. Full-bleed grounds sit outside the container. The side rail lives inside the padding and the content starts after it. Set `html, body { overflow-x: clip; }`.
- Chapter rhythm: `clamp(4rem, 8vw, 6rem)` between blocks; hairline `1px rgba(23,25,28,.1)` on top of each sub-section.
- Radii: 6–10px on screenshots, 99px on chips; phone frames are proportional to width.
- Easing `cubic-bezier(.22,1,.36,1)`; reveals = 16px rise + fade, .8–.9s.
- Respect `prefers-reduced-motion`; add a `?static` mode that shows everything for screenshots/print.

---

## 3. Page structure

Sticky chapter bar: brand on the left and a 2px accent progress line. The hero and metadata strip span the full width. Below them, `.cs-body` is a two-column grid: a **sticky Contents rail** (`clamp(196px, 16.5vw, 248px)` wide, gap `clamp(48px, 6vw, 100px)`) beside `<main>`. The rail starts below the metadata, sticks at bar + 32px and stops where the case study ends. It's a quiet list on a hairline track: muted items, and the active chapter gets a 2px accent bar, weight 500 and a blue number. No pill. "Back to top ↑" goes under the list. Below 1024px the rail is removed and a "Contents" dropdown in the bar takes over.

Chapter sequence (numbered `01`–`09`, mono number + name):

1. **Overview** – context and the questions a user needs answered.
2. **The problem** – problem statement, the original journey, a focused deep dive (e.g. "Acting on a benefit").
3. **Why it matters** – the underlying model/rules that make it hard.
4. **Design approach** – 4–5 principles, each tied to a crop of the final UI.
5. **Process** – journeys, PRD as rules, information architecture, checks.
6. **Final solution** – member journey and states.
7. **Before and after** – one device, toggle Before/After.
8. **Numbers** – what I'd measure / what I expect (no invented results).
9. **Learnings** – lessons and what I'd do next.

Each sub-section carries a `data-sub` name so the rail can list it.

---

## 4. Components

**Hero.** Two columns: label (mono, accent) → two-tone H1 → one-sentence lede that starts with "I redesigned…" → 3–4 check chips naming what users can now answer. Right: three phones (centre phone larger, cycling final screens with a live mono caption + progress dots; side phones slightly desaturated) on a soft accent disc. Below: full-width meta strip (Role · Platform · Scope · Timeline) with hairline column dividers.

**Section marker (`.mk`).** `02.2 / Acting on a benefit` – mono accent number, slash, sans label.

**Evidence spread (the 02.2 pattern).** A compact intro, then an open 60/40 spread on a flat white full-bleed ground:
1. Intro row on the same 60/40 grid: marker + confident two-tone H3 (≈1.6–2.3rem, e.g. "The amount was visible. *The conditions weren't.*") on the left; one supporting sentence on the right, bottom-aligned.
2. Left 60%: the complete original screenshot (both tiles, with the section heading above them for context), placed directly on the page with no panel, frame, shadow or labels. Use the native pixels (no resampling) and show at most ~1.6× native width.
3. Right 40%: three observations at equal prominence (mono number, one-word heading, one question), vertically centred against the image and separated by hairlines. No selected states and no fading.
4. Motion: intro and spread reveal once (opacity + small rise). After that the layout stays still. No timers, zooms or carousels on evidence.
Mobile: intro, then the image, then the observations, stacked.
Reads as: *what the user saw → what the interface didn't clarify.*

**Conditions row (the 03 pattern).** Use it in place of node and flow diagrams. Left-aligned H2 + lede, then a row of 3–4 numbered columns (number, one-word heading, one question) with thin vertical dividers. Then a single sentence that names the outcomes in **bold**. It becomes 2×2 on tablet and one column on mobile.

**Pinned story.** A phone held sticky beside narrative steps; the step crossing mid-viewport swaps the phone's screen. Use for multi-screen journeys. Provide a static grid fallback on small screens.

**Phone frame.** CSS-drawn device (gradient bezel, camera dot, side button) sized by `--w`; screens are real exports, aligned top. Use for full screens; use plain crops for details.

**Principle list.** Numbered columns with a cropped strip of the final UI above each title.

**Before/After flip.** One phone, segmented Before/After control, auto-alternates until the reader takes over.

**Measures.** Definition list of metrics with plain-language definitions; expectations phrased as hypotheses.

**Notes and caveats.** Small muted text, e.g. "These are design observations from the screens and requirements, not measured usability findings." Only where needed, never as badges.

---

## 5. Imagery rules

- Use the **actual supplied screenshots**. Never regenerate, redraw, retouch content or approximate UI.
- Crop from the highest-resolution original; don't upscale past ~2–2.5× native. If the only source is low-res, say so instead of faking sharpness.
- No dimming, grey overlays, blur, spotlights, arbitrary highlight borders, floating numbered pins or decorative shadows on evidence images.
- If an annotation is truly needed: outside the image, short text, thin connector to a real visible detail, and never repeating the body copy. Default to none.
- Don't imply something is missing if it exists elsewhere in the flow.
- New-design screens may go in phone frames; old-design evidence is usually better as a clean crop.

---

## 6. Avoid

Box-in-box and nested cards · card per bullet · glassmorphism · decorative gradients on content · dashed borders · decorative icons · floating labels/badges ("PRD", "NEW") · repeated captions · grain/noise over evidence · progress dots that don't map to anything · invented metrics or research · more than one accent colour · bold headlines.

---

## 7. Writing

- Headline = the insight in plain words. Supporting copy = one sentence.
- Lists of findings: question-style headings ("Who can use it?") + one short line each. Three is the default count.
- First person for what *I* did; neutral voice for what the product did.
- Say where evidence comes from; mark unverified figures `[TBC]`.
- Short sentences, no jargon the end user wouldn't use, no marketing adjectives.

---

## 8. Responsive

- **≥1280px:** side rail visible; content shifts right.
- **≤1024px:** hero stacks; meta strip goes 2×2.
- **≤860px:** two-column blocks stack; pinned stories fall back to static sequences.
- **≤640–700px:** observation rows stack with hairlines; side hero phones hidden; screenshots stay full-width and inspectable.
