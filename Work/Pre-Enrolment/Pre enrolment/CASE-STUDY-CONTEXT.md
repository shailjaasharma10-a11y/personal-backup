# Pre-Enrolment Portal: case study context

Everything needed to understand, edit or rebuild the Pre-Enrolment Portal case study: the project facts, the full story section by section, what the page may and may not claim, how it's built, and where the design direction stands. Written 26 Oct 2026. The current build is **v97**, an interactive light-mode story (after uxsiddha's Generative EMR case study); v96 and v94/v95 remain as alternatives.

---

## 1. The project in one paragraph

A redesign of the employee **pre-enrolment portal** for group health insurance. Each year, employees use it to choose health cover, add family members, buy top-ups, optional policies and flex benefits, and submit. The original portal put the rules (lock-ins, member limits, what unlocks what) and the costs away from the choices they governed. The redesign brings each rule, limit and price to the choice it affects, in one guided flow that every client company configures.

| | |
|---|---|
| **Role** | Product designer |
| **Team** | 2 PMs, engineering |
| **Client** | Bajaj Finserv Health · Vidal Health TPA |
| **Scope** | Sign-in to review · 72 client companies |
| **Read time** | 4 min |
| **Audience** | Hiring managers and design leads for senior product design roles, reading closely before or during an interview loop. They judge how the designer reasons from evidence to decisions. |

**The spine of the story:** finding (F1–F3) → design decision (D1–D4) → shipped screen.

---

## 2. Rules the case study must follow

Do not break these when editing copy or layout.

1. **No invented evidence.** There are no user interviews, usability tests, quotes, testimonials or before/after impact figures. Evidence is a **screen-by-screen audit of the original portal, read against the PRD**.
2. **Metrics are observed, not impact.** Submission rates were measured after launch, with no pre-redesign baseline. Never frame them as caused by the redesign.
3. **Keep 72 apart from the client data.** "72 client companies" is overall product reach. Zepto and Everest Group are **two individual implementations**, each read on its own. Never merge them or imply they're platform-wide.
4. **Blur real data.** Personal and corporate details in real portal screenshots stay blurred.
5. **Premiums in design-file screens are placeholders** (₹10,000 rows, ₹14,045 total), and the page says so.
6. **Style, not structure.** Design briefs change the look and motion only. Sections, their order and the copy stay as they are unless the user explicitly asks otherwise. Earlier restructures (v72/v73, v75/v76) were rejected.
7. **Localhost only unless asked.** See §6.

---

## 3. The story, section by section (copy as shipped in v94)

The top nav lists: Overview · Why · How · Design · Experience · Numbers · Learnt. Each section from 02 onwards has a sticky side rail: the section number, its name, and an A/B/C index of its parts.

### 01 · Overview (hero)
- Kicker: `01 Case study · 4 min read`
- Title: **Pre-Enrolment Portal** ("Portal" in the accent colour)
- Lead: *Making employee pre-enrolment easier to navigate.*
- Sub: *A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.*
- Visual: a fan of three redesigned step cards (Base Policy, Optional Policies, Flex Benefits). Clicking a card opens that step in the screen gallery (§05 B). Callout chips: **Lock-in, first** · **Price beside cover** · **Members: 2 of 3**.
- Fact sheet: Role / Team / Client / Scope (see §1).

**Stats summary** (counts up on arrival):
- **Overall product reach: 72 client companies.** *The metrics below are from two individual client implementations.* Link: "Method and caveats →" to §06.
- **Two client implementations:**
  - **Zepto:** 82.9% employee submission rate (5,179 of 6,247 employees); 14,294 people covered, including employees.
  - **Everest Group:** 88.9% employee submission rate (544 of 612 employees); 65 of 68 non-submitters never logged in.

### 02 · The why: *A year of family cover, decided in one sitting*
Sub: *What the original portal asked of employees, and the problem that follows.*

**A · The original portal** (Observed). A full screenshot of the original portal (blurred) with four numbered pins and a matching list:
1. The same wall of tables, per plan
2. Cover and price in separate columns
3. Family re-entered under each plan
4. Lock-in rule buried above Confirm

**B · The problem**
- Problem statement: **Employees found it hard to choose health cover for their family because the rules and costs behind each option were unclear.**
- Three cards, each linking to its finding:
  - 01 · Rules set apart: lock-ins and exit rules sat in a login pop-up and a block of notes, not at the choice they governed. → F1
  - 02 · Cost apart from cover: each premium sat in its own table, and the total appeared once, at the end. → F2
  - 03 · The same family, twice: parents entered under the parental plan had to be entered again under its top-up. → F3
- **How might we** show employees the rules and the cost of each choice at the moment they make it?
- **The approach:** Bring each **rule**, **limit** and **price** to the choice it affects, in one flow that every client company configures.

### 03 · The how: *What the evidence showed, and what it required*
Sub: *A screen-by-screen audit of the original portal, read against the PRD. No interviews or usability tests.*

**A · Findings from the audit** (tabs F1–F3, auto-advancing; each has an evidence crop, "What was happening", "Why it mattered" and "Led to"):

| | Finding | What was happening | Why it mattered | Led to |
|---|---|---|---|---|
| F1 | Rules sat far from the choices | The lock-in rule (leave parental cover, a top-up or flex and you can never re-join) sat in a login pop-up and in notes above Confirm. | The one choice employees can't undo was explained away from it. | D1 |
| F2 | Cost appeared apart from cover | Each plan's premium sat in its own table; one total appeared at the bottom, after every choice. | To judge a top-up, employees need its cover and its price together. | D2 |
| F3 | The same family, entered twice | Parents entered under the parental plan were entered again under its top-up. | A top-up covers the same people, so re-entering them was extra work and a chance to mismatch. | D3 |

**B · Design requirements** (PRD). First a diagram of the five requirements as one system (Base policy → *same members* → Top-up → *unlocks* → Flex; Premium at every step; Review and submit). Then the list:
1. **Eligible relations and member limits.** Only relations a policy covers can be added, up to its limit: self plus 3, 5 or 7. *(Dependants)*
2. **Top-up members.** A top-up covers the base policy's members; they can't be added or removed there. *(Base policy)*
3. **Flex depends on a top-up.** Integrated flex is tied to choosing a top-up. *(Optional & flex)*
4. **Premium changes.** A top-up, policy or flex changes the premium, and the total stays visible. *(Every step)*
5. **Review and submit.** Choices are reviewed before final submission, then confirmed. *(Review)*

Note: *Each company configures these rules, so the design states them on screen rather than assuming them.*

### 04 · The design: *From rules to design decisions*
Sub: *First the process, then each rule and the screen it shaped.*

**A · The design process.** A four-stage stepper: Understand → Investigate → Define → Design.
- Understand: *Several connected choices, each with its own rules.* Cover, family, optional policies and flex are chosen in one sitting. Journey steps: Confirm details, Base policy, Dependants, Optional & flex, Review.
- Investigate: *The same family, entered twice* (audit finding, original portal crop).
- Define: *Each rule becomes something the screen must do.* Policy rule → what it meant for the employee → what the screen must do.
- Design: *Make eligibility clear before adding a member* (final Dependants screen).

**B · Rule → employee decision → design response.** A carousel in journey order:

| Step | Design decision | Employee decision | Policy rule | Design response |
|---|---|---|---|---|
| Confirm details | Confirm the lock-in before any cover is chosen | Whether to keep cover for parents, a choice that can't be undone. | Leaving parental cover is permanent: you can never re-join. *(Original portal notes)* | The lock-in is confirmed on its own, on the welcome page, before any cover. |
| Base policy | Show cover and price together | How much extra cover to buy, and what it will cost. | Choosing a top-up sum insured changes the premium. | Coverage and premium sit beside the top-up slider. |
| Dependants | Offer only the family members a policy covers | Whom to include, and how many members to add. | Only relations the policy covers can be added, up to its limit: self plus 3, 5 or 7 dependants. | Only eligible relations are offered, and "Members: 2 of 3 added" shows the count against the limit. |
| Optional & flex | Say why flex is locked, and how to unlock it | Whether to add flex benefits. | Integrated flex comes with a top-up. | Flex shows as locked, with "Add top up to unlock flex". |

**C · Original and redesign** (Shipped). Tabs, each with a before/after slider and chips that outline the changed element in both screens:

| | Decision | Finding → decision | Why | Original | Redesign |
|---|---|---|---|---|---|
| F1 → D1 · Rules first | Show the lock-in rule before anyone chooses cover | Confirm the lock-in first, on its own. | The rule that can't be undone is read before it matters. | The lock-in, bullet 3 of 6 in a login pop-up | The lock-in, confirmed on its own |
| F2 → D2 · Cost beside cover | Show cover and premium side by side | Cover and price in one panel. | Cost is seen at the moment of choice. | Sum insured and top-up in separate tables, each with its own premium | Sum insured and top-up in one panel, with the total (₹5L base + ₹3L top-up = ₹8L cover, ₹4,500 top-up premium) |
| F3 → D3 · Family limits | Only offer family members the policy covers | One family list, covered relations only, counted against the limit. | No re-typing, and the limit is visible early. | The same parents, entered twice | One dependants list, counted 2 of 3 |
| F1–F3 → D4 · Configuration | One flow that adapts to each company's rules | One set of steps; each company's rules are settings, stated on screen. | The steps stay the same; what differs is written on the card. | Pick a plan option, then a separate block per plan | Each policy lists who it covers (logic: Top-up? Yes → flex unlocks; No → "Add top up to unlock flex") |

### 05 · The final experience: *Experience*
Sub: *The redesigned enrolment flow, from sign-in to review.*
- **A · The whole flow, in motion** (Shipped). An embedded film (`img/portal-film.html`) running from sign-in to review. Its premiums are placeholders.
- **B · Every screen, as designed** (Design file). A self-playing gallery with pause, stage picker and arrows:
  1. Sign-in: Email or phone · Enter the code
  2. Confirm details: details from HR, the policy dates and the parents' lock-in
  3. Base policy: Cover, top-up and dependants · Choose how to pay (3, 6, 9 or 12 months)
  4. Optional policies: parental, parent-in-law and sibling policies · Parental policy added
  5. Flex benefits: Standalone flex (critical illness cover for a chosen member)
  6. Review: Sum insured details

### 06 · The numbers: *How many employees completed enrolment*
Sub: *Enrolment reports from 2 of the 72 client companies on the portal, each read on its own. Dated 30 Sep 2026.*

**A · By company** (Measured)
- **72**, overall product reach: client companies on the portal.
- **Zepto** (6,247 employees): **82.9%** submitted their choices; 5,179 submitted · 1,068 didn't. Family members: 14,294 people covered, employees included; 12,751 in submitted enrolments (2.46 each).
- **Everest Group** (612 employees): **88.9%** submitted; 544 submitted · 68 didn't. Of the 68: 65 never logged in · 3 logged in but didn't submit.

**B · How to read them**
- Two of 72 companies: not platform-wide performance.
- Observed, with no pre-redesign baseline: not the redesign's impact.
- Non-submission shows enrolment wasn't completed, not why.
- Counting: Zepto has one row per employee with no duplicate IDs. Everest Group has one row per member; 117 duplicate rows were removed, then the rows were counted per employee.
- **Measure next:** step-level drop-off, time to complete, eligibility errors, support queries.

Source files (project root): `Zepto_Pre_Enrollment_Premium_Consolidated)_2026-09-30….xlsx`, `Everest_Pre_Enrollment_Report)_2026-09-30….xlsx`. The FIS and SE MIS exports are also there but aren't used on the page.

### 07 · What I learnt: *Four lessons about designing insurance choices*
1. **A rule belongs at the decision it governs.** So the lock-in moved from a login pop-up to its own confirmation, before any cover is chosen.
2. **Price is part of the choice.** So cover, top-up and premium sit in one panel, and the running total stays on screen.
3. **Show limits before they're hit.** So only covered relations are offered, with a live count against the member limit.
4. **Variation is a setting, not a screen.** So one set of steps serves 72 client companies; differences, like flex needing a top-up, are configured.

**Reflection:** *Benefits aren't hard because of too much information, but because it arrives at the wrong moment.*

Footer: Pre-Enrolment Portal · case study · Back to top

---

## 4. Assets

| What | Where |
|---|---|
| Original portal (full, crops) | `img/old-portal.png`, `img/old-*.png`, `img/op16-*.jpg` (popup, notes, total, cost3, family2, elig) |
| Redesign screens (design file) | `img/sc-*.jpg` (gallery: 96–99, 104, 118, 119, 125, 127), `img/fg16-*.jpg` (welcome2, topup2, members, optional), `img/fg-card-*.jpg` (hero cards) |
| Flow film | `img/portal-film.html` (also `Pre-Enrolment Portal Film.html` at the root) |
| PRD | `PRD Pre-Enrolment Portal v2.docx` |
| Older write-ups | `Pre-Enrolment-Case-Study.html` / `.pdf` |
| Product brief for design tools | `PRODUCT.md` |

---

## 5. Build

- Each iteration lives in `source/vNN/`. `build.py` joins the JS parts (`_engine.js`, `_page.js`, `_fmt.js`, `_tail.js`, …, `_smooth.js`) and the CSS layers into one HTML page.
- `_page.js` holds all the section markup and copy. Edit copy there.
- Build: from `source/`, run `python3 vNN/build.py vNN preview/index.html`. Preview at **http://127.0.0.1:8097** (served from `source/preview/`).
- Libraries: motion@11.18.2 and lenis@1.1.13 (jsDelivr). Fonts come from Google Fonts.
- Headless Chrome check scripts live in `source/tools/` (`dbgrun.sh` evaluates JS on a page; `refrun.sh` takes scrolling screenshots and lists the type in use).

### Theme pipeline (v91 onwards)
The older stylesheets hard-code a cream-and-teal palette. `theme.py` (`retheme(css)`) rewrites every colour by the role it plays in its rule, then `theme.css` sets the tokens and overrides. v94 adds `tg.css` as a final layer.

---

## 6. Hosting and deploys

- **Design work is localhost only** unless the user says deploy.
- `staging-watch.mjs` (project root) deploys to Vercel whenever `case-study.html` or `img/` changes, so writing either one is a deploy. The watcher has been stopped since 15 Oct.
- Three Vercel targets, all updated together on a deploy:
  - pre-enrolment-case-study.vercel.app (public) ← `Public site/`. The user checks this one on their phone.
  - pre-enrolment-staging.vercel.app ← `pre-enrolment-staging/`
  - my-portfolio-two-dun-69.vercel.app/casestudy/pre-enrolment/ ← `~/Desktop/my-portfolio`
- Deploy copies are pre-rendered with headless Chrome `--dump-dom` of `source/preview/index.html`.

---

## 7. Design direction: history and current state

| Version | What it was | Outcome |
|---|---|---|
| v72–v73 | Full redesigns | Rejected as "AI slop" |
| v74 | Base layout | Accepted as the structure |
| v75–v76 | Restructures | Rejected; reverted to v74 layout |
| **v85** | Dark teal hero, condensed uppercase Archivo, IBM Plex Mono labels, mint accents, gx layer (hero callouts, requirements diagram, design-process stepper) | **The layout the user prefers** |
| v90–v91 | Viewfolio-inspired retheme (paper, ink, indigo) | Iterated on: "the colour theme can be better" |
| v92 | v91 layout restyled after Tanvi Gera's portfolio (tanvigerawork.online, via wallofportfolios.in) | Theme approved; v91 layout not wanted |
| v93 | v92 with the Tanvi Gera page layout | Abandoned mid-build when the user asked for v85 instead |
| v94 | v85 layout + the v92 colour theme and typography (two ink bands kept) | Alternative |
| v95 | v94, all light: the ink bands become warm-grey bands; v85's big section numbers, offset-block screenshots and hero grid come back in the light palette | Alternative |
| v96 | Ground-up redesign after Viewfolio, light mode, new type (Hanken Grotesk + Newsreader, signal orange) | Alternative |
| **v97 (current)** | **Interactive editorial story after uxsiddha.github.io/generative-emr-case-study, light mode, new identity; built from zero** | In review |

### The v94/v95 visual system (after Tanvi Gera)
- **Paper** #EDECE8 with a faint dot grid. **Ink** #0C0C0E. White surfaces with soft shadows.
- **One accent:** electric indigo **#4B3BFF**. It's used for whole highlighted phrases (not italics), active tabs, pins, chips, rail markers, "Shipped" tags and the title word "Portal".
- **Lime #C9F26A** appears only on the dark bands and in data (the Process and Numbers sections stay deep ink).
- **Type:** Geist (bold, tight tracking: headlines −0.045 to −0.065em) and Geist Mono for labels, set in caps with bracketed section numbers like `[02]`. The hero title is in sentence case, not v85's uppercase.
- **Buttons:** black pills that turn indigo on hover. The active nav item is a black pill.
- **Hero callouts:** ink pills with an indigo dot.

### Reference sites
- Tanvi Gera case study (current reference): https://tanvigerawork.online/work/pushpa (listed at https://www.wallofportfolios.in/portfolios/tanvi-gera/)
- Viewfolio (earlier reference): https://viewfolio.framer.website/

---

## 8. How v85's dark version was built (the "previous approach")

v85 is the v74 layout with three layers on top: `type.css` (v84), `gx.css` (v85's graphic direction) and `_gx.js`.

- **Palette:** cream paper `#FAF7F2`, deep teal ink `#153D3D`, forest green `#41762A`, mint `#B6DEA6` / `#DDEFD4`. Dark moments: the hero (a gradient from `#0D2A29` through `#153D3D` to `#1B4836`, with a radial glow and a fine grid) and two **teal bands** (How, Numbers) that alternate with the cream sections.
- **Type:** Archivo, a variable font with a width axis. The title and section numbers are set at 800 weight, condensed to `wdth 62`, uppercase and very large (up to 150px). Labels and nav are IBM Plex Mono at 11.5px, set in caps, and status tags are plain text in brackets, like `(Shipped)`.
- **Hero (`gx-stack`):** three real redesign screens layered at slight angles (−6°, 0°, 5°) with thin mint outlines. Small mono tags (Lock-in, first · Price beside cover · Members: 2 of 3) point at the decisions. On load the back screens arrive first, then the front one, then the tags. The layers shift with the pointer and drift apart on scroll.
- **Surfaces:** hairlines instead of tinted cards; 8px radii. Screenshots have a thin green outline and sit on an **offset block** (`14px 14px` mint shadow). On teal bands, outlines and accents turn mint.
- **Section anatomy:** a sticky side rail showing the big condensed section number, the section name and an A/B/C index of its parts. The content column has lettered block labels.
- **Requirements diagram:** the five requirements as one system (Base policy → *same members* → Top-up → *unlocks* → Flex; Premium at every step; Review). It's drawn with bordered nodes and mint arrows on the teal band.
- **Nav:** a compact pill with mono caps; the current section is filled mint on teal.
- **Motion:** headlines rise line by line, section numbers roll up, the problem statement inks in word by word, and screenshots open from a clip.

v95 is this approach in light: the same layout and devices, with the teal bands turned into warm-grey bands and every accent in indigo.

---

## 9. v96 design system (ground-up, light; superseded by v97)

Built from zero in `source/v96/`: `page.html` (all markup and copy, static and readable without JS), `style.css` and `app.js`, joined by `build.py`. No libraries.

- **Direction:** after Viewfolio's discipline, not its look. It's light, airy and editorial: light-weight headlines with one italic serif word, split headings ("The *problem*" on the left, a lead and paragraph on the right), big rounded image stages, pill chips and pill buttons with a round arrow.
- **Colour:** paper `#F7F6F2`, white `#FFFFFF`, mist band `#ECEEF3`, sand band `#F1ECE3`; navy ink `#10162B`, body `#3A4157`, muted `#61687C`; one deep green `#1C7C4F` (italic words, pins, bars, the arrow in pills), `#15623E` for small green text, `#DCEFE3` tint. (Orange in the first pass; switched to green on 26 Oct.)
- **v96.1 interactions (trimmed on request):** controls act on click or tap only. Interactions: the portal issues and their pins (scroll the screenshot to the area), "Show the full portal", the decision tabs (arrow keys too), the Original/Redesign switch (a green-edged wipe), the rules-row arrows, the screen viewer (stage pills, prev/next, arrow keys; the screen slides in the direction you move) and the lightbox. The only motion is a single fade-up reveal and a one-time count-up of the figures. The hover-to-switch, tilt, magnetic buttons, word-by-word headlines, image unmasking, card lifts and hero drift were all removed.
- **Type:** Hanken Grotesk, set at weight 300 for display (hero up to 156px, headings up to 88px, tracking −0.045 to −0.06em) and 400–600 for text. The accent face is Newsreader italic (one word per heading, plus finding and lesson numbers). There are no mono labels; small labels are 12.5px semibold in orange.
- **Shape and space:** radii of 28px (stages, panels), 18px (images) and 12px (screens); sections are padded `clamp(96px, 11vw, 168px)`; the wrap is 1240px.
- **Rhythm:** hero (paper) → reach strip (white, ruled) → problem → portal (mist panel) → findings (staggered three-column evidence) → process (**mist band**, numbered track) → requirements (editorial list) → decisions (**sand band**: tabs, an Original/Redesign switch, then a sideways rules row) → experience (film plus a screen viewer in a mist panel) → numbers (**mist band**: a giant 72, then the two client cards) → learnings (2×2) → closing statement → footer wordmark.
- **Interactions:** a top bar with a brand pill and a contents pill (current section name, reading progress, a menu of all 10 sections). The portal issues scroll the full-page screenshot to the area and dim the rest. Decision tabs work with arrow keys. The Original/Redesign switch crossfades. The rules row snaps sideways with arrows, and the screen viewer has stage pills, prev/next and arrow keys. Evidence images open in a lightbox. Elements reveal once on scroll; hero screens drift slightly. Everything is visible with reduced motion or without JS.
- **Sections (10):** Overview · The problem · The original portal · Audit findings · Design process · Five requirements · Original vs redesign · The final experience · The numbers · Learnings. The copy is unchanged except for the new section headings ("The *problem*", "Audit *findings*", "Final *thoughts*" …) and short how-to-use lines.

---

## 10. v97: the current design system (interactive story, light)

Built from zero in `source/v97/` (`page.html`, `style.css` and `app.js`, joined by `build.py`), with no libraries. It takes the reference's storytelling (two-tone headlines, sticky visuals with changing text, timelines, one live demonstration, a moment-by-moment walkthrough) but not its dark look or branding.

- **Colour:** stone paper `#F4F2ED`, a darker stone band `#EAE7E0` on alternate chapters, white screens; ink `#17181C`, body `#3F4148`, muted `#686A72`, a headline second tone `#8D8F97`; one claret accent `#8E2F3C` (soft `#F2E1DF`).
- **Type:** Schibsted Grotesk for headlines, set two-tone (the claim in ink, its continuation in grey) at 600 weight with −0.035em tracking. Source Serif 4 for reading text. JetBrains Mono for labels, chapter numbers ("02 /") and captions.
- **Shape:** 6px radii, hairline-framed screens with a long soft shadow, and ruled rows and columns instead of cards.
- **Navigation:** the site name, numbered chapters 01–10 with the current one marked, a "See the flow" button and a claret reading-progress hairline.
- **Chapters and interactions:**
  1. **Overview:** the three redesigned steps cycle, with a pause button, beside the title and facts. An "At a glance" row keeps the 72 reach apart from Zepto and Everest (each tagged "Client implementation"), with meters and a count-up.
  2. **Problem:** a two-tone claim, the problem statement as a ruled quote and three causes. Then a **pinned scroll diagram**: chips (Lock-in, Premium, Family, Total) sit off the journey where the original kept them (login pop-up, a table per plan, end of the page). As you scroll, each moves onto the step it governs in the redesign. Original/Redesign buttons do the same without scrolling. Then the HMW and the approach.
  3. **Original portal:** the full-page screenshot stays sticky while the four issues scroll beside it. Each issue scrolls the screenshot to its area and dims the rest; clicking an issue does the same.
  4. **Findings → decisions:** a vertical tablist (F1→D1 Rules first, F2→D2 Cost beside cover, F3→D3 Family limits, F1–F3→D4 Configuration) with arrow, Home and End keys. Each panel shows the finding → decision rows (labelled Documented or Shipped) and the original and redesign crops, with the changed area outlined.
  5. **Process:** a timeline (Understand → Investigate → Define → Design) whose line fills to the chosen stage. Each stage shows what it produced: the journey, F1–F3, a rule-to-screen example, D1–D4.
  6. **Requirements:** R1–R5. Picking one lights up where it applies in the journey. A clearly labelled **illustration** (not a product screen) shows one rule configured per company: self + 3 / 5 / 7 → "Members: 2 of N added".
  7. **Compare:** a draggable before/after slider (a range input, so it works with the keyboard and screen readers) with four moments (D1–D4) and synced captions.
  8. **Experience:** a sticky screen with the moments scrolling beside it (Sign-in, Confirm details, Base policy, Dependants, Optional & flex, Review). Each gives the employee decision, the policy rule and how the screen says it, and the screen outlines the relevant area. Then the flow film, with its placeholder-premium note.
  9. **Numbers:** a giant 72 (overall reach), then the two client implementations in ruled columns, each with a 100-dot grid, figures and "How to read them".
  10. **Learnings:** four lessons in a ruled 2×2, a two-tone closing line and the footer.
- **Accessibility and motion:** everything is visible without JS. With reduced motion the scroll diagram doesn't pin, the hero doesn't cycle, and there are no reveals or count-ups. Tabs use roving focus. On phones the pinned and sticky layouts fall back to stacked sections, with screenshots inline.

## 11. v98: previous layout and copy, v96 look (current)
Requested 26 Oct 2026: "the layout has completely changed, the content needs to be same as we had for the previous version, bring the side rail back with the section breakdown".
v98 = a copy of v95 (v85 layout, copy, side rail with section number, name and part list), recoloured and retyped to v96:
paper #F7F6F2, band #ECEEF3, ink #10162B, green #1C7C4F; Hanken Grotesk light headlines with a Newsreader italic phrase; no dot grid.
Colour/font literals were swapped in theme.css, tg.css, theme.py, v10.css and build.py; a final `v98.css` layer sets the type. Build: `python3 v98/build.py v98 preview/v98.html`.

## 12. v99: Varun Khandelwal EMR layout (current)
Brief (26 Oct 2026): layout after https://varunkhandelwal.in/emr, light mode, persistent side rail, chapter breaks, cream #FAF7F2, dark teal #153D3D, restrained green; refactor, don't rebuild; no invented data; local only.
- Built from v98 (same v85/v95 content and components). `source/v99/`, build `python3 v99/build.py v99 preview/v99.html`.
- One fixed contents rail (≥1180px, 248px wide), built in `_page.js` (`.cs-rail`): 01 Overview, 02 The problem, 03 Investigation, 04 Design process, 05 Final experience, 06 Numbers, 07 Learnings. The current chapter gets a green marker and its A/B/C parts fold open beneath it; parts track by scroll position (`_tail.js`). Below 1180px the rail hides and the existing top section bar/hamburger takes over.
- The per-section rails, big numbers and in-section indexes are gone; each chapter keeps its heading with a mono "02 / The why" label. Part headings are numbered tinted bars. Chapters break with space and a hairline; no grey bands.
- Type: Hanken Grotesk (h2 32–46px, weight 400), Newsreader italic phrases, JetBrains Mono for small labels. Surfaces flat with hairlines, radius 8px.
- Removed: Lenis smooth-scroll hijack (native smooth anchor scrolling instead), the curtain wipe on section links, the band clip-in.
- Verified: rail clicks land every chapter at 32px and every part at 24px, active chapter/part correct (including the last part at page end), Original/Redesign tab underline aligned at 1440/834/390, no overflow at 1440/1180/1024/834/390/360, no broken images, no console errors.

### v99.1: bento chapters (same day)
Request: "fix the overall components … all look broken, create bento boxes for the sections".
- `_page.js` section templates rewritten as 12-column bento grids (`.bx` grid, `.bt` tiles, spans `.c3–.c8`, `.r2`; `.bt-tint` green-cream, `.bt-teal` dark teal for the problem statement, 72 reach and reflection). Same copy and data.
- Overview: title tile + screens tile, four meta tiles, then 72 (teal) | Zepto | Everest. Problem: portal (full aspect, pins) + sticky issues tile; teal statement; three finding link tiles; HMW + approach. Investigation: findings tabs tile; five requirement tiles + note. Design: process carousel, rule flow and Original/Redesign tabs each in one tile. Experience: text + film tiles; screen viewer tile. Numbers: tall teal 72 + Zepto/Everest tiles; three caveat tiles + counting. Learnings: 2×2 lesson tiles + teal reflection.
- Part labels are a mono label over a hairline with a teal letter badge (no tinted bars). Old panel chrome is neutralised inside tiles.
- Removed: the JS-injected requirements diagram and numbers intro (their hooks `.x-req` / `.x-num-g` no longer exist), the grey-word ink effect on the statement/reflection, and the #how/#numbers clip-in.
- Verified at 1440/1180/1024/834/390/360: no overflow, no broken images, no console errors; portal issue focus, findings tabs, process and rule-flow arrows, decision tabs and the screen viewer all respond.

## 13. v100: Genie Studio × Rauno, pure white (26 Oct 2026)
Request: "revert to v98", then a brief to redesign after Genie Studio (geniestudio.app, art direction) and rauno.me (interaction craft); clarified "by light I meant background WHITE".
- Built on v98 (same sections, order, copy, side rail). `source/v100/`: final layers `v100.css` and `_v100.js`; build `python3 v100/build.py v100 preview/v100.html`. `preview/index.html` was reset to v98 (previous index kept as `preview/index.before-v98-revert.html`).
- Principles: (1) white is the room, colour is meaning: four pastel threads follow a finding from problem to lesson: rules F1→D1 lilac #F2EAFE/#6A3BD2, cost F2→D2 peach #FFEEE5/#B4471A, family F3→D3 butter #FFF5D1/#8A5A00, configuration D4 mint #E3F6EC/#137247; green #15803D is the only brand accent (was blue #2560E8 until the user asked for green; configuration thread then moved from mint to sky #E8F1FE/#1D5FC9). (2) Artefacts sit on soft stages with long offset shadows. (3) Weight, not ornament: Geist 500 display (−0.04em), 400 text; Geist Mono only for codes and counters; no italics. (4) Motion explains order: masked line rise, blur-in reveals staged only below the fold, press squeeze, ordered tab reveals; Lenis removed (native smooth scroll).
- Bands are white with a faint lilac (How) / sky (Numbers) wash; HMW is a black panel; tabs are segmented pills with thread-coloured codes; status tags are one pill style.
- Verified at 1440/1180/1024/834/390/360: main text identical to v98 (only letter case differs), no overflow, no broken images, no console errors, tabs/steppers respond, every reveal resolves.
- v100.1 fixes (same day, "layout and components look broken"): removed hard 12px offset blocks on `.mk-win`/`.x-pf-q`; gallery stage no longer overflows its card; portal issue list is one frosted floating bar; status pills lose injected brackets; round requirement badges; steppers size to the active step; tighter hero; phone tabs scroll sideways in one row.
- v100.2 motion pass (brief "Visible transitions and motion design", after rauno.me): `_v100.js` rewritten, motion block at the end of `v100.css`. Hero title rises line by line from a mask, then kicker/lead/facts stagger up. Sections: heading rise (existing split, retimed to .6s), sub-line and rail parts follow; text blocks rise (`.m-up`), evidence panels open from a clip (`.m-clip`, clip removed on finish), card lists step in 60 ms apart. Portal pins land one by one as their area scrolls in. Finding/decision tab changes wipe the evidence in from the direction of travel and underline what it led to in green; the before/after handle sweeps 88% → 50% on first view and on decision change, stopping on any touch/key. Steppers ease to the new step's height, content travels by `--dir`, active markers spring in green. Stat labels follow each count. Green active nav pill, focus and press feedback. Reduced motion: no `html.anim`, nothing staged. Kept v100's white + green (the brief's "cream/dark teal" line predates it).
- Verified 1440 and 390: all 75 staged blocks resolve, 9/9 clips finish, tab wipe + sweep run and end at 50, stepper height animates, CLS 0.000–0.001, no overflow, no console errors; reduced-motion run stages nothing and shows everything.

## 14. v101: after Prism Science, light (26 Oct 2026)
Request: "take prismscience.org as a reference … light mode, have the side rails and section breakdowns, keep the sections how they are, the layout can be changed".
- `source/v101/` = v100 + `v101.css` + `_v101.js` (build `python3 v101/build.py v101 preview/v101.html`). Same sections, order and copy (diff vs v98 is only line breaks and the decorative wordmark, which is aria-hidden); v100 motion kept.
- Prism grammar in light: page #F6F6FA with white chapter sheets (rounded top corners); a mint/lavender "atmosphere" gradient behind the hero, the HMW statement, the requirements diagram and the gallery; Geist 500 headlines; Geist Mono uppercase labels with a green square bullet (rail tag, part labels, nav); hairline list rows instead of cards (problem causes, requirements, reach/client stats, numbers); the hero lead and the problem statement ink grey → ink while read; lessons as Prism's four contrasting cards (green, ink, white, mint); a faint outlined "Pre-Enrolment" wordmark signs off. Accent stays green #15803D (Prism's violet role).
- Hero relaid: centred title, screens left + inking lead right, ruled facts row. Rail: mono "02 /", tag chip, ruled parts list with a green tick; folds into the heading ≤1180px.
- Verified 1440/1180/1024/834/390/360: no overflow, no broken images, no console errors, motion tests pass (75 staged blocks resolve, tab wipe and slider sweep run), CLS ≤ 0.01.
- v101.1 (same day, "don't use multiple colours, use green as accent"): one accent only. The four thread colours, hero chips, portal pins, decision/requirement pills, tab codes and the lavender in the atmosphere are now green (#15803D, tint #EAF5EE) or neutral; page #F6F6F4, slate #EEEFEC. A computed-style scan of the page (excluding screenshots) finds no other hue.
- v101.2 ("fix the typography: have single typo"): one typeface, Geist, at two weights (400/500; only those are loaded, font-synthesis off). Geist Mono and a leftover Archivo (via old --display/--mono vars) removed; one id-weighted rule sets the family everywhere. Scale: display 112 · number 72 · heading 56 · statements 44/36 · titles 24 · lead 20 · body 17/15 · caption 13 · labels 12 (500, uppercase, .06em). Desktop scan: only Geist, only scale sizes (plus the decorative 118 wordmark); phones use the same steps fluidly.

## 15. v102: after Google Antigravity, portal colours (27 Oct 2026)
Request: "take antigravity.google as a reference: the transitions, the components layout, typography, but don't change the content; use the pre-enrolment design colour as accent, no multi-colour layout; keep the side rail and the section breakdown".
- `source/v102/` = v101 + `v102.css` + `_v102.js` (build `python3 v102/build.py v102 preview/v102.html`). Main text identical to v101 (case-insensitive; labels now render in their authored sentence case).
- Colour: white page, ink #121317, grey #45474D / #8C8F96 for second tones. Accent = the portal's own green #457628 (buttons, active nav, markers); portal teal #153D3D for the dark stages (hero screens, HMW, 72 reach, the selected tab, lesson 2); #ADD396 only on teal; tint #EEF4E8. A colour scan of the page finds no other hue. The flow film's cream room is retinted to #F5F6F4 at runtime (asset untouched).
- Type: Google Sans Flex only (variable 400–600; display 450). The h2 sub-line is a large grey continuation (Antigravity's two-tone heading). Labels 13px/500, sentence case.
- Components: pill nav, pill chips for finding/decision tabs (selected = teal), round arrow buttons (next = ink, hover green), soft-grey 28px media stages with a green glow from the top edge, white cards with long soft shadows, four tall lesson cards (green, teal, grey, tint).
- Motion: a canvas field of short radial dashes around the hero title and inside the teal stages (turns slowly, parts around the pointer, pauses off-screen, static with reduced motion); the hero stage scales .93 → 1 as scrolling starts; text arrives with blur + rise, stages scale in from .94; a giant "Pre-Enrolment" wordmark fitted to the column whose last two letters lift as it arrives.
- Verified 1440/1180/1024/834/390/360: no horizontal scroll, no broken images, no console errors, font loaded; reduced motion shows everything.

## 16. v103: editorial light, a reusable system (27 Oct 2026)
Brief: master prompt (Drew Hansen case-study layout, Superpower restraint, Rauno motion, Clearpath; light; keep rail and section breakdown; product accent; reusable system; local only).
- `source/v103/` = v102 + `cs/tokens.css` (shared Layer A tokens) + `v103.css` + `_v103.js`. Build `python3 v103/build.py v103 preview/v103.html`. System notes: `source/cs/README.md`.
- `_page.js`: one `CASE.chapters` config now drives the top bar and rail labels (values identical to before).
- Look: warm off-white #FAF9F6; ink #151514; warm grey #64625D; accent = portal green #457628 (teal #153D3D only behind the hero screens). Hero split (title + summary left, product screens right, facts ruled below). Numbers strip ruled, not cards. HMW a plain centred statement between rules. Lessons ruled columns with accent numerals. Rail: outlined numeral + chapter name in accent. Flat stages, shadows replaced by hairlines.
- Removed: v102's particle fields, scroll-scaled hero, lifting wordmark, glows, blur reveals.
- Fixed (existed in v102): rail part clicks landed at 186px and the clicked part often wasn't marked current. Now every part lands at 96px and is current; tracking = last label past 35% of the viewport; one sliding marker.
- Verified: main text identical to v102; 13/13 rail parts land and mark; scroll tracking 13/13; nav, tabs, steppers, slider, screen viewer work; tablet/phone menu works; no overflow at 1440–360; no broken images or console errors; CLS 0.0005; no off-palette hues; reduced motion shows everything.

### v103.1 (27 Oct): "components still look broken, hero needs to be better"
Hero recomposed (title | summary row, three screens rising from one teal stage, facts below); components flattened: one frame per screenshot (mk-plate/mk-win), no card-in-card (.x-panel.x-white/.x-pf/.x-rf transparent), accent-tinted plates (.res, .x-rf-shot, .ed-find > div) to the stage tone, issue strip solid and sticky under the nav (top 84px), old #1C7C4F highlight tints to the accent.

## 17. v104: v85's art direction through the whole page (27 Oct 2026)
Brief: follow "the screenshot" (no image arrived; matched to v85's hero: deep teal + fine grid, bold condensed uppercase title, lime highlight, layered rotated screens with pills, pale pill nav), deep teal throughout, nav Overview · Problem · Approach · Redesign · Experience · Evidence.
- `source/v104/` = v103 (its v103.1 hero block removed) + `v104.css` + `_v104.js`; build `python3 v104/build.py v104 preview/v104.html`.
- Tokens re-pointed for dark: page #0F2B2A + 56px grid at 3.5% white + a soft light-green glow; text white / 86% / 68%; highlight and active states = portal light green #ADD396 (its policy-tag colour; #457628 is too dark on teal and stays for filled buttons/pins/progress). Screenshots stay on white.
- Type: Archivo 800 wdth 62 uppercase for the title, rail numerals, lesson numerals, 72; Archivo 700 for headings and statements; IBM Plex Mono caps for labels, nav and pills; body unchanged (Google Sans Flex).
- Hero: v85 layout (title left, gx.css layered rotated screens right, pills t1/t3 light, t2 light green, slow 4px bob that stops under reduced motion).
- Nav: CASE.chapters `nav` labels; consecutive chapters with the same label merge (Evidence = numbers + learned). Rail chapter names unchanged.
- Verified: main text = v103 (title now on separate lines); 13/13 rail parts land at 96px and mark; scroll tracking 13/13; nav, tabs, steppers, slider work; menu on tablet/phone; no overflow 1440–360; no broken images or console errors; no low-contrast text (scan, ≥3.2:1); CLS 0.09 in the scripted run (font-swap shift reduced from 0.12; the rest also appears in v103's scripted run).

## 18. v105: white page, dark-teal hero only (27 Oct 2026)
Request: "background needs to be white, only the hero can be like that".
- `source/v105/` = v104 with `v104.css` replaced by `v105.css` (build `python3 v105/build.py v105 preview/v105.html`). Below the hero it is v103's light page and components (white #FFFFFF, accent #457628), with v85 type kept (Archivo display, IBM Plex Mono labels) and v104's six-item nav (pale pill, active #ADD396).
- The hero keeps v104's look via tokens scoped on `.x-hero` (dark values, grid, glow). Gotcha: aliases declared on :root (`--g-*`, `--p-*`) resolve at :root, so the hero restates them.
- Secondary grey darkened to #6F7672 (was 2.8:1 on white, now ≥4.5:1).
- Verified: main text = v104; 13/13 rail parts land and mark; tabs, steppers, slider, phone menu work; no overflow 1440–360; no low-contrast text (remaining scan hits are the hero gradient and the bar fill, both checked visually); CLS 0.097 in the scripted run.
