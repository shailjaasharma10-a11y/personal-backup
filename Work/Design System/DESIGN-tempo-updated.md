---
version: alpha
name: Tempo-design-analysis
description: An iOS AI health-coach app whose interface reads like a calm, editorial wellness journal. The canvas is not a single color but a set of soft, high-luminance atmospheric gradients that shift by section like times of day — a sky-blue "Today" home (`#4377AD`→`#A5C2E4`), a warm cream Data/Food surface (`#FDF0E9`), and a cool desaturated-blue Timeline (`#98B5D7`). Near-black ink (`#141414`) carries body; a light transitional **serif** carries every heading and the oversized readiness numeral, paired against a neutral SF-class sans for body and data. The single brand voltage is a glossy **orange sphere** (`#EF8611`) — the Tempo mark, rendered as a small sun — while primary CTAs are a full-width **black pill** (`#111111`). The strongest signature is the **live readiness score**: one giant serif number wearing a pulsing green ring that recalculates "as the day unfolds."

colors:
  primary: "#111111"
  primary-active: "#000000"
  primary-disabled: "#8FA6BE"
  brand-sphere-core: "#EF8611"
  brand-sphere-light: "#FFD9A0"
  brand-sphere-deep: "#C4610A"
  ink: "#141414"
  body: "#4A4A48"
  body-soft: "#6E6A64"
  muted: "#9A968E"
  on-primary: "#FFFFFF"
  on-hero: "#FFFFFF"
  on-hero-soft: "#EAF3FB"
  canvas-home-top: "#4377AD"
  canvas-home-mid: "#86A7C2"
  canvas-home-low: "#A5C2E4"
  canvas-data: "#FDF0E9"
  canvas-data-deep: "#E9CCBA"
  canvas-nutrition: "#F0D9CB"
  canvas-timeline: "#98B5D7"
  canvas-timeline-soft: "#C3C9D7"
  surface-card: "#FFFFFFF2"
  surface-card-warm: "#FBF3EC"
  surface-inset: "#F3E7DC"
  surface-dark-inline: "#1A1A1A"
  hairline: "#00000014"
  hairline-warm: "#E6D6C8"
  status-good: "#34C759"
  status-live: "#3DDC7A"
  status-caution: "#E8A13B"
  status-alert: "#E5533D"
  metric-hrv: "#34C759"
  metric-heart: "#E5533D"
  metric-sleep: "#5B8FBF"
  accent-link: "#2F6FB0"

typography:
  score-mega:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 112px
    fontWeight: 300
    lineHeight: 1.0
    letterSpacing: -2px
  display-serif-xl:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: -0.4px
  display-serif-lg:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: -0.3px
  display-serif-md:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.2px
  title-sans:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.2px
  body-md:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: -0.1px
  body-sm:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  metric-value:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.2px
  label-caps:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.9px
    textTransform: uppercase
  button:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: -0.1px
  tab-label:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0

rounded:
  none: 0px
  sm: 8px
  md: 12px
  lg: 18px
  xl: 24px
  card: 22px
  sheet: 28px
  pill: 9999px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  base: 16px
  md: 20px
  lg: 24px
  xl: 32px
  xxl: 44px
  screen-gutter: 20px

components:
  status-bar-safe:
    height: 54px
  score-hero:
    backgroundColor: "{colors.canvas-home-top}"
    textColor: "{colors.on-hero}"
    typography: "{typography.score-mega}"
    rounded: "{rounded.none}"
    padding: 24px
  live-ring:
    color: "{colors.status-live}"
    size: 22px
  ask-tempo-inline:
    backgroundColor: transparent
    textColor: "{colors.on-hero-soft}"
    typography: "{typography.label-caps}"
  section-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-md}"
    rounded: "{rounded.card}"
    padding: 20px
  metric-row:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: 12px 0
  metric-value-block:
    textColor: "{colors.ink}"
    typography: "{typography.metric-value}"
  capacity-bar:
    backgroundColor: "{colors.surface-inset}"
    fillColor: "{colors.status-good}"
    rounded: "{rounded.pill}"
    height: 6px
  insight-card:
    backgroundColor: "{colors.surface-card-warm}"
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 16px
  bodyscan-card:
    backgroundColor: "{colors.surface-dark-inline}"
    textColor: "{colors.on-primary}"
    typography: "{typography.title-sans}"
    rounded: "{rounded.lg}"
    padding: 16px
  checklist-row:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    iconColor: "{colors.status-good}"
    padding: 12px 0
  promo-card:
    backgroundColor: "{colors.surface-card-warm}"
    textColor: "{colors.body}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 16px
  option-row:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 14px 16px
    height: 52px
  option-row-selected:
    backgroundColor: "{colors.accent-link}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
  dropdown-field:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px 16px
    height: 48px
  otp-box:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-md}"
    rounded: "{rounded.md}"
    size: 44px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 17px 24px
    height: 54px
  button-primary-disabled:
    backgroundColor: "{colors.primary-disabled}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.body}"
    typography: "{typography.button}"
  tab-bar:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.muted}"
    activeColor: "{colors.metric-sleep}"
    typography: "{typography.tab-label}"
    rounded: "{rounded.pill}"
    height: 64px
  chat-fab:
    backgroundColor: "{colors.surface-card}"
    iconColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: 52px
  timeline-row:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 14px 16px
  day-selector-pill:
    backgroundColor: transparent
    textColor: "{colors.body}"
    activeColor: "{colors.brand-sphere-core}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    size: 40px
  macro-row:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
  add-meal-sheet:
    backgroundColor: "{colors.surface-card-warm}"
    textColor: "{colors.ink}"
    typography: "{typography.title-sans}"
    rounded: "{rounded.sheet}"
    padding: 20px
  imessage-contact-card:
    backgroundColor: "{colors.brand-sphere-core}"
    textColor: "{colors.on-primary}"
    typography: "{typography.display-serif-lg}"
    rounded: "{rounded.xl}"
    padding: 24px
  suggestion-chip:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: 10px 14px
  settings-row:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: 14px 16px
  toggle:
    trackOn: "{colors.status-good}"
    trackOff: "{colors.surface-inset}"
    thumb: "{colors.on-primary}"
  privacy-footnote:
    backgroundColor: transparent
    textColor: "{colors.muted}"
    typography: "{typography.body-sm}"
---

## Overview

Tempo is an iOS **AI health coach**: it ingests Apple Health, wearables (Whoop, Garmin, Fitbit) and bloodwork, and resolves all of it into a single daily **readiness score** plus one plain-language next action. The interface is built to feel like a calm, editorial wellness journal rather than a dashboard.

The base is not one canvas color but a family of **soft, high-luminance atmospheric gradients that change by section like times of day**. The Home / "Today" screen sits on a clear sky-blue gradient (`{colors.canvas-home-top}` → `{colors.canvas-home-low}`). The Data and Food surfaces warm to cream (`{colors.canvas-data}`). The Timeline cools to a desaturated blue (`{colors.canvas-timeline}`). This time-of-day metaphor is the brand's atmospheric system.

Type is a deliberate **two-voice pairing**: a light transitional **serif** (`{typography.display-serif-xl}` and the oversized `{typography.score-mega}`) carries every heading and the readiness numeral, giving the app its editorial, un-app-like character; a neutral **SF-class sans** carries body, list rows, metric values and controls. The serif is the personality; the sans is the plumbing.

The single brand voltage is the glossy **orange sphere** (`{colors.brand-sphere-core}` — #EF8611) — the Tempo mark, rendered as a small radial-gradient sun. It anchors the iMessage identity and app icon but is used sparingly inside the app. Primary CTAs are a full-width **black pill** (`{colors.primary}`).

**Key Characteristics:**
- Section-tinted atmospheric gradients (sky Home, cream Data/Food, cool-blue Timeline) — the canvas changes as you navigate.
- Editorial light **serif** for all headings + the giant score numeral; SF-class sans for body and data.
- One giant, **live** readiness number wearing a pulsing green ring (`{component.live-ring}`) — the hero of the whole product.
- Primary CTA is a full-width **black pill** at `{rounded.pill}`; disabled state is a muted sky-blue.
- Warm cream cards (`{colors.surface-card-warm}`) float on the tinted backgrounds at `{rounded.card}` (22px).
- Conversational AI is a first-class surface — inline "Ask Tempo" and a full **iMessage extension**.
- Reassuring privacy microcopy ("Encrypted and visible only to you") closes sensitive screens.

## Colors

### Brand & Accent
- **Sphere Core** (`{colors.brand-sphere-core}` — #EF8611): The Tempo mark — a glossy radial sphere from `{colors.brand-sphere-light}` (#FFD9A0) through core to `{colors.brand-sphere-deep}` (#C4610A). Used for the app/iMessage identity, not as a UI fill.
- **Accent Link** (`{colors.accent-link}` — #2F6FB0): Selected option rows, inline emphasis. Scoped narrowly.

### Action
- **Primary Black** (`{colors.primary}` — #111111): Full-width primary CTA fill ("Connect Apple Health", "Continue", "Join Tempo").
- **Primary Active** (`{colors.primary-active}` — #000000): Press state.
- **Primary Disabled** (`{colors.primary-disabled}` — #8FA6BE): Muted sky-blue used while an onboarding CTA is not yet valid, then resolves to black.

### Atmospheric Canvas
- **Home Gradient** (`{colors.canvas-home-top}` #4377AD → `{colors.canvas-home-mid}` #86A7C2 → `{colors.canvas-home-low}` #A5C2E4): The "Today" sky — darker at top, lightening downward.
- **Data Canvas** (`{colors.canvas-data}` #FDF0E9 / `{colors.canvas-data-deep}` #E9CCBA): Warm cream for Insights/Data.
- **Nutrition Canvas** (`{colors.canvas-nutrition}` — #F0D9CB): Slightly pinker cream for Food.
- **Timeline Canvas** (`{colors.canvas-timeline}` #98B5D7 / `{colors.canvas-timeline-soft}` #C3C9D7): Cool desaturated blue for activity history.

### Surface
- **Card** (`{colors.surface-card}` — #FFFFFF at ~95% opacity): Translucent white card on the gradient.
- **Card Warm** (`{colors.surface-card-warm}` — #FBF3EC): Cream card on Data/Food surfaces.
- **Inset** (`{colors.surface-inset}` — #F3E7DC): Progress-bar troughs, inset wells.
- **Dark Inline** (`{colors.surface-dark-inline}` — #1A1A1A): The "Body Scan / Capture" call-to-action tile — the one dark object on a light screen.

### Text
- **Ink** (`{colors.ink}` — #141414): Body emphasis on light surfaces.
- **Body** (`{colors.body}` — #4A4A48) / **Body Soft** (`{colors.body-soft}` — #6E6A64): Running copy and secondary text.
- **Muted** (`{colors.muted}` — #9A968E): Captions, metadata, inactive tabs.
- **On Hero** (`{colors.on-hero}` — #FFFFFF) / **On Hero Soft** (`{colors.on-hero-soft}` — #EAF3FB): White and softened-white text over the sky gradient.

### Status & Metric
- **Good** (`{colors.status-good}` — #34C759): In-range metrics, checklist checks, toggles.
- **Live** (`{colors.status-live}` — #3DDC7A): The pulsing ring on the recalculating score.
- **Caution** (`{colors.status-caution}` — #E8A13B) / **Alert** (`{colors.status-alert}` — #E5533D): Below/above-baseline metric states.
- **Metric hues** — HRV green (`{colors.metric-hrv}`), Heart red (`{colors.metric-heart}`), Sleep blue (`{colors.metric-sleep}`): Small colored icons that tag each metric row.

## Typography

### Font Family
The display voice is a **light transitional serif** (Tiempos Headline / Newsreader-class — high stroke contrast, elegant terminals). The UI voice is the system **SF Pro** sans. Numerics inside data cards are SF Pro at semibold. Fallback: `Georgia, serif` for display, `-apple-system, sans-serif` for UI.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.score-mega}` | 112px | 300 | 1.0 | -2px | The readiness score numeral (serif) |
| `{typography.display-serif-xl}` | 34px | 400 | 1.1 | -0.4px | Onboarding questions, screen titles ("Nutrition") |
| `{typography.display-serif-lg}` | 28px | 400 | 1.15 | -0.3px | "Complete Your Health Profile", contact-card name |
| `{typography.display-serif-md}` | 22px | 400 | 1.2 | -0.2px | Section-card titles ("Metabolic Health") |
| `{typography.title-sans}` | 17px | 600 | 1.3 | -0.2px | Row titles, sheet headers |
| `{typography.body-md}` | 15px | 400 | 1.45 | -0.1px | Default body, list rows, interpretive copy |
| `{typography.body-sm}` | 13px | 400 | 1.4 | 0 | Captions, chips, footnotes |
| `{typography.metric-value}` | 20px | 600 | 1.1 | -0.2px | Metric values (HRV 56, Efficiency 94%) |
| `{typography.label-caps}` | 11px | 600 | 1.3 | 0.9px | "FEATURED", "TEMPO", section labels |
| `{typography.button}` | 16px | 600 | 1.0 | -0.1px | CTA labels |
| `{typography.tab-label}` | 10px | 500 | 1.2 | 0 | Tab-bar labels |

### Principles
- **Serif for meaning, sans for mechanics.** Anything the user should *read and feel* (a question, a title, the score) is serif; anything they *operate or scan* (rows, values, buttons) is sans.
- **The score is the page.** `{typography.score-mega}` is intentionally oversized (~112px) with thin weight — it dominates the hero and everything else defers to it.
- **Small-caps micro-labels** (`{typography.label-caps}`) mark featured content and brand moments without competing with the serif.

### Note on Font Substitutes
The exact serif is not confirmed. Tiempos Headline (commercial), Newsreader (open, Google Fonts), or Fraunces (open, variable) are close substitutes. SF Pro ships with iOS.

## Layout

### Spacing System
- **Base unit:** 4px.
- **Tokens:** `{spacing.xxs}` 4 · `{spacing.xs}` 8 · `{spacing.sm}` 12 · `{spacing.base}` 16 · `{spacing.md}` 20 · `{spacing.lg}` 24 · `{spacing.xl}` 32 · `{spacing.xxl}` 44.
- **Screen gutter:** `{spacing.screen-gutter}` (20px) left/right on all scrollable screens.

### Grid & Container
- Single-column mobile stack (iPhone, ~390px wide).
- Home stacks vertically: score hero → "Up next" strip → Challenges/Featured cards.
- Data/Food screens stack titled `{component.section-card}`s, each holding a group of `{component.metric-row}`s.
- Nutrition uses a 7-across day-selector strip, then full-width meal groups.

### Whitespace Philosophy
Generous, editorial. The score hero is mostly empty gradient with one enormous number — negative space is the point. Cards inside Data sections sit closer (12–16px gaps) because they're scannable data, not hero moments.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| Atmospheric canvas | Section gradient | The page floor — sky, cream, or cool-blue |
| Floating card | `{colors.surface-card}` at ~95% opacity + soft shadow `0 8px 24px rgba(0,0,0,0.08)` | Section cards, timeline rows, sheets |
| Inset well | `{colors.surface-inset}` | Progress troughs, capacity bars |
| Dark inline object | `{colors.surface-dark-inline}` | The single "Body Scan" tile — deliberate contrast |
| Live element | Pulsing `{colors.status-live}` ring | The recalculating score — motion as elevation |

### Decorative Depth
- The **glossy sphere** is the only skeuomorphic object — a rendered sun with a specular highlight.
- Translucent white cards let the gradient bleed through faintly, reinforcing the "atmosphere behind glass" feel.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.sm}` | 8px | Chips-in-rows, small tags |
| `{rounded.md}` | 12px | Option rows, dropdown fields, OTP boxes |
| `{rounded.lg}` | 18px | Timeline rows, insight/promo cards, dark tile |
| `{rounded.xl}` | 24px | iMessage contact card |
| `{rounded.card}` | 22px | Primary section cards |
| `{rounded.sheet}` | 28px | Bottom sheets (Add Meal, Account) |
| `{rounded.pill}` | 9999px | Primary CTA, tab bar, chat FAB, suggestion chips, day pills |

Soft, friendly radii throughout. **Pill geometry is load-bearing here** — unlike developer tools that reserve pills for badges, Tempo uses the full pill for its primary CTA, tab bar, and chips. Nothing in the app has a truly sharp corner.

## Components

### Score Hero

**`score-hero`** — Full-bleed sky gradient (`{colors.canvas-home-top}`), white text. Contains: greeting ("Good morning, Shailja") in `{typography.display-serif-lg}`, the enormous `{typography.score-mega}` numeral, a one-line interpretation in `{typography.body-md}` ("Readiness is elevated, with HRV at 69 ms. Next best move: take a 20-minute easy walk…"), and an inline **`ask-tempo-inline`** launcher in `{typography.label-caps}`.

**`live-ring`** — A 22px pulsing ring in `{colors.status-live}` orbiting the score, signaling "real-time readiness — recalculated as the day unfolds." The score also count-up animates on load.

### Data & Metrics

**`section-card`** — Background `{colors.surface-card}`, title in `{typography.display-serif-md}`, rounded `{rounded.card}` (22px), padding 20px. Groups related `{component.metric-row}`s under a serif heading ("Metabolic Health", "Sleep & Recovery", "Lifestyle", "Daily Actions").

**`metric-row`** — A colored metric icon + label in `{typography.body-md}` + value in `{typography.metric-value}` + a trend delta ("+26% vs your average"). 12px vertical padding, hairline divider between rows.

**`capacity-bar`** — 6px pill-shaped goal-range bar; trough `{colors.surface-inset}`, fill `{colors.status-good}`.

**`bodyscan-card`** — The one dark object on a light screen: background `{colors.surface-dark-inline}`, white "Body Scan / Capture" label, rounded `{rounded.lg}`. High-contrast to pull the eye toward the primary data-capture action.

**`insight-card`** — Warm cream (`{colors.surface-card-warm}`), body copy with a single emoji-as-icon ("Moderate recovery. Take it easy today. 🚶 A walk and some sunlight will help.").

### Onboarding & Forms

**`checklist-row`** — "Complete Your Health Profile" items: a filled green check (`{colors.status-good}`) for done, a hollow circle for pending, label in `{typography.body-md}`.

**`promo-card`** — Inline nudge inside the checklist (e.g. "Skin Profile for Vitamin D") with body copy and a two-button footer ("Set Skin Type" / "Not Now").

**`option-row`** / **`option-row-selected`** — Full-width selectable rows ("How did you hear about us?"). Default white; **selected fills `{colors.accent-link}` with white text**. Macro-preference options carry a "(Recommended)" tag.

**`dropdown-field`** — Rounded profile fields (Age / Sex / Height / Weight / Measurement System), `{rounded.md}`, 48px height.

**`otp-box`** — 6 boxes for the iMessage verification code; the active box shows a serif-caret outline. A green inline check validates the phone field.

### Buttons

**`button-primary`** — Full-width **black pill**. Background `{colors.primary}`, white label in `{typography.button}`, rounded `{rounded.pill}`, 54px height. Sits pinned near the bottom of onboarding screens.

**`button-primary-disabled`** — Muted sky-blue (`{colors.primary-disabled}`) while a step is incomplete; resolves to black when valid.

**`button-ghost`** — Transparent tertiary action ("Not Now"), body-colored label.

### Navigation

**`tab-bar`** — Floating pill bar, `{rounded.pill}`, translucent white. Three primary tabs — **Home / Data / Food** — with `{typography.tab-label}` labels; active tab tints `{colors.metric-sleep}`.

**`chat-fab`** — A separated round chat button to the right of the tab bar (`{component.chat-fab}`, 52px) — the always-available "Ask Tempo" entry.

### Timeline & Nutrition

**`timeline-row`** — Reverse-chronological activity, grouped by date. Each row: activity icon + name + duration/distance + timestamp + "View ›". White card, `{rounded.lg}`.

**`day-selector-pill`** — 7-across week strip (Mon–Sun + date); active day fills `{colors.brand-sphere-core}` — one of the few in-app uses of the orange.

**`macro-row`** — Protein / Carbs / Fat with value and goal ("0 / 91g") plus a thin progress bar. Meals grouped Morning / Afternoon / Evening / Overnight, each with a "+" affordance.

**`add-meal-sheet`** — Bottom sheet (`{rounded.sheet}`) offering two paths: **Capture Meal** (photo → AI analysis) or **Food Description** (free-text → AI analysis).

### iMessage & AI

**`imessage-contact-card`** — "Tempo Health Companion" contact identity on the orange sphere gradient (`{colors.brand-sphere-core}`), name in `{typography.display-serif-lg}`, with message/call/video/mail circular actions.

**`suggestion-chip`** — Rounded prompt chips inside the iMessage/AI surface ("How was my last run?", "How did I sleep last night?"). AI replies stream token-by-token.

### Settings

**`settings-row`** — Grouped account list; right-aligned value or chevron. Sections: Chat with Founder, Tempo iMessage, Share Tempo, Goal, Heart Rate Zones, Metrics that Matter, Widgets.

**`toggle`** — iOS switch; on-track `{colors.status-good}`. Toggles for Notifications / Coaching Messages / Protocols.

**`privacy-footnote`** — Muted, centered "Encrypted and visible only to you" closing sensitive screens.


## Interaction Patterns

Tempo's interaction model is **contextual, progressive, and action-oriented**. The user should not feel like they are navigating a dashboard; they should feel like the app is continuously interpreting their health and helping them decide what to do next.

### Core Interaction Loop

```text
Observe
  ↓
Interpret
  ↓
Recommend
  ↓
Act
  ↓
Reflect
  ↓
Update
```

Every major interaction should move the user through this loop.

A metric should not simply expose a number. It should help the user understand the number and, when relevant, decide what to do next.

### One Next Best Action

A major health state should have one clear recommended next action.

Example:

```text
Readiness
72

Recovery is slightly below your baseline.

Next best move
Take an easy 20-minute walk.

[ Start walk ]
```

Supporting information may be available, but secondary recommendations should not compete visually with the primary action.

### Progressive Disclosure

Do not expose all health detail immediately.

Use:

```text
Summary
  ↓
Interpretation
  ↓
Supporting detail
  ↓
Optional deeper analysis
```

A user should be able to understand the important point without opening a detail view.

### Contextual Expansion

Prefer expanding the current object before navigating away.

- Metric row → expands into metric detail.
- Readiness score → reveals contributing factors.
- Insight → reveals explanation and supporting data.
- Timeline row → reveals activity detail.
- Meal → reveals nutrition breakdown.
- Recommendation → reveals why it was recommended.

Use a new screen only when the user is entering a genuinely different task.

### Metric Interaction

A metric follows:

```text
Reading
  ↓
Tap
  ↓
Expanded context
  ↓
Interpretation
  ↓
Relevant action
```

Example:

```text
HRV
69 ms
+12% vs average

Tap

Your HRV is above your recent baseline.
This suggests better recovery today.

[ What affects HRV? ]
[ Ask Tempo ]
```

### AI Context

AI is a contextual layer over the current health state, not a separate chatbot destination.

The AI should understand:

- Current screen
- Current metric
- Current selected item
- Current day
- Recent health context
- Previous user actions
- Current recommendation

The user should not need to restate context.

Bad:

```text
What is HRV?
```

Better:

```text
Why is my HRV lower today?
```

When the user is viewing HRV, "my HRV" is already understood.

### Ask Tempo

AI entry points should appear where interpretation is useful:

- Inline "Ask Tempo" beside the readiness score.
- Chat FAB for always-available questions.
- Contextual "Ask Tempo" on metric details.
- Suggestion chips in AI surfaces.
- AI analysis after a capture or health input.

Do not add an AI button to every card.

### Suggestion Chips

Suggestions should be contextual to the current state.

Examples:

On readiness:

```text
Why is my score low?
What should I do today?
How can I improve recovery?
```

After a run:

```text
How was my run?
How should I recover?
Was this a hard effort?
```

After food capture:

```text
How does this fit my goal?
What should I eat next?
```

### AI Response → Action

AI responses should resolve into useful actions rather than ending as text.

```text
Question
  ↓
AI interpretation
  ↓
Recommendation
  ↓
Action
```

Example:

```text
Your recovery is slightly below baseline.

A lighter session would be better today.

[ Start easy walk ]
```

### Streaming

AI replies may stream progressively, but streaming should feel calm.

Use:

- Progressive text reveal.
- Stable layout while text arrives.
- Action controls appearing after the relevant recommendation is available.
- No large typing animation.

### Selection

Selectable objects should have a clear selected state without introducing heavy borders or developer-tool styling.

Selection should feel native to iOS:

- Subtle tint.
- Slight surface change.
- Contextual action reveal.
- Haptic feedback where appropriate.

### Sheets

Use bottom sheets for contextual tasks:

- Add meal.
- View account.
- Edit a profile value.
- Choose an option.
- View supporting detail.

Sheets should preserve the underlying context and feel like an extension of the current screen.

### Inline Editing

Small changes should happen in place.

Example:

```text
Goal
Improve recovery       ›
```

Tap:

```text
Goal
[ Improve recovery ▼ ]
```

Save should return the row to its normal presentation without taking the user to another screen.

### Navigation Principle

Navigation should represent a change in task, not merely a change in information density.

Prefer:

```text
Tap → Expand
```

over:

```text
Tap → New screen
```

when the user is simply asking for more context about the current object.

### State Persistence

Preserve user context when moving through the product:

- Selected day.
- Selected metric.
- Selected meal.
- Form values.
- Current health goal.
- Current AI conversation context.
- Scroll position where appropriate.

Back navigation should return the user to the previous state, not reset the experience.

---

## State Model

Every meaningful interactive component should have an explicit state model.

### Universal State Set

```text
DEFAULT
  ↓
PRESSED / ACTIVE
  ↓
SELECTED
  ↓
PROCESSING
  ↓
SUCCESS / RESULT
  ↓
COMPLETED
```

Alternative paths:

```text
PROCESSING → ERROR → RETRY
```

```text
DEFAULT → EMPTY
```

```text
DEFAULT → DISABLED
```

### Score Hero States

```text
CALCULATING
  ↓
LIVE
  ↓
UPDATED
```

**Calculating**

- Score may show the previous value or a neutral transition.
- Green live ring is active.
- Avoid blocking the rest of the screen.

**Live**

- Score is stable.
- Ring has a subtle pulse.
- Interpretation is visible.

**Updated**

- Number transitions smoothly to the new value.
- Interpretation updates.
- If the recommended action changes, reveal the new action without disrupting the screen.

### Metric States

```text
NORMAL
CAUTION
ALERT
UPDATING
UNAVAILABLE
```

The existing status colors remain the source of truth:

- Good → green
- Caution → amber
- Alert → red

Do not introduce additional semantic colors.

### Option States

```text
DEFAULT
PRESSED
SELECTED
DISABLED
```

Selected options use the existing accent-link treatment rather than introducing another selection color.

### Button States

```text
DEFAULT
PRESSED
DISABLED
LOADING
SUCCESS
```

Primary CTA remains black.

Pressed state uses primary-active.

Disabled state uses primary-disabled.

Loading should preserve the button's position and dimensions.

### AI States

```text
IDLE
CONTEXTUAL
THINKING
STREAMING
ACTIONABLE
ERROR
```

**Idle**

The AI entry point is available but quiet.

**Contextual**

The interface knows what the user is asking about.

**Thinking**

Show subtle progress without taking over the screen.

**Streaming**

Reveal the answer progressively.

**Actionable**

Expose the next useful action.

**Error**

Explain briefly and provide retry.

### Capture / Analysis States

For Body Scan, Meal Capture and similar AI-powered input:

```text
READY
CAPTURING
UPLOADING
ANALYZING
RESULT
REVIEW
COMPLETE
ERROR
```

Example:

```text
Capture
  ↓
Analyzing
  ↓
Nutrition identified
  ↓
Review
  ↓
Add to Food
```

### Sheet States

```text
CLOSED
OPENING
OPEN
DRAGGING
DISMISSING
```

Sheets should never feel like separate pages.

### Empty States

Empty states should explain:

1. What is missing.
2. Why it matters.
3. The single best next action.

Example:

```text
No meals logged yet.

Add your first meal to start
building today's nutrition picture.

[ Add meal ]
```

### Error States

Use calm, human language.

Avoid technical errors.

Example:

```text
We couldn't update your data.

Try again in a moment.

[ Try again ]
```

---

## Motion

Motion communicates **liveness, continuity and cause-and-effect**. It should never become decoration.

### Motion Principles

1. Motion should explain where something came from.
2. Motion should explain what changed.
3. Motion should preserve context.
4. Motion should be subtle enough to disappear from attention.
5. Motion should never delay a task.

### Timing

Use these as implementation defaults:

```yaml
motion:
  instant: 0ms
  micro: 120ms
  standard: 200ms
  transition: 280ms
  emphasis: 360ms
  sheet: 300ms
```

Use a smooth iOS-like ease rather than bouncy motion.

Recommended:

```css
cubic-bezier(0.22, 0.61, 0.36, 1)
```

### Score Count-Up

On initial load or meaningful recalculation:

```text
68
  ↓
69
  ↓
70
  ↓
71
```

The transition should be short and restrained.

Do not animate every refresh.

Only animate when the underlying score has materially changed.

### Live Ring

The green ring communicates that readiness is actively recalculating.

Use:

- Very subtle opacity/scale pulse.
- Slow rhythm.
- No glow.
- No aggressive expansion.

When calculation completes:

```text
pulse
  ↓
settle
  ↓
score updates
```

### Section Transitions

When switching between Home, Data and Food:

- Preserve the atmospheric identity of the destination.
- Crossfade the content.
- Avoid hard page slides.
- Allow the new section gradient to emerge naturally.

The canvas itself is part of the navigation language.

### Card Expansion

For metric and insight details:

```text
collapsed
  ↓
expand in place
  ↓
detail appears
```

Use height/opacity transition.

Do not scale the entire card dramatically.

### Bottom Sheets

Sheets should rise naturally from the bottom.

```text
300ms
ease-out
```

Use:

- Rounded top corners.
- Underlying screen remains visible.
- Slight background dimming where needed.

Dismiss:

- Swipe down.
- Close control.
- Back gesture.

### AI Streaming

AI text should appear progressively.

Do not animate each individual character.

Use natural chunked text reveal.

The layout should remain stable while content arrives.

### Success

Success should be communicated through a small transition:

```text
pending
  ↓
check
  ↓
completed
```

Use green status color sparingly.

Avoid confetti or large celebration animations.

### Press Feedback

Interactive controls should provide immediate feedback:

- Subtle opacity change.
- Slight scale reduction where appropriate.
- iOS-native haptic feedback on supported devices.

Press feedback should feel tactile, not animated.

### Reduced Motion

Respect iOS Reduce Motion.

When enabled:

- Disable score count-up.
- Replace expansion animation with instant state changes.
- Remove ring pulse.
- Use crossfade instead of movement.
- Keep state changes understandable without animation.

---

## Interaction Do's and Don'ts

### Do

- Make health information progressively understandable.
- Pair important readings with interpretation.
- Give one clear next best action.
- Preserve context between screens.
- Let users expand information in place.
- Use AI where interpretation is valuable.
- Keep AI contextual.
- Use motion to communicate liveness.
- Keep transitions calm and editorial.
- Preserve the atmospheric canvas during navigation.
- Let the user interrupt or dismiss AI processing.
- Make loading states meaningful.

### Don't

- Turn every interaction into a chat.
- Add an AI button to every component.
- Navigate to a new screen for every detail.
- Show every health metric at once.
- Use motion for decoration.
- Use bouncy or gamified animation.
- Flash or pulse the entire screen.
- Replace direct actions with AI prompts.
- Reset context when navigating back.
- Use generic spinners for meaningful AI work.
- Hide the primary next action among multiple recommendations.
- Introduce new colors for interaction states.


## Do's and Don'ts

### Do
- Keep the **score serif and oversized** — it's the product's signal.
- Let the **canvas gradient change by section** (sky Home, cream Data/Food, cool-blue Timeline).
- Use the **serif for anything meant to be read and felt**; sans for controls and data.
- Reserve `{colors.brand-sphere-core}` (orange) for identity moments (iMessage, icon, active day) — not general fills.
- Keep primary CTAs a **full-width black pill** at `{rounded.pill}`.
- Always pair a metric *reading* with an *action* in interpretive copy.
- Close sensitive screens with the privacy footnote.

### Don't
- Don't render headings in sans — the serif is the brand.
- Don't flatten the score into a small stat; it must dominate the hero.
- Don't paint large surfaces orange — the sphere is an accent, not a background.
- Don't put sharp corners anywhere; the softest radius is 8px.
- Don't let the "Body Scan" dark tile logic spread — exactly one dark object per light screen.
- Don't add a second CTA color; black is the only primary fill.

## Responsive Behavior

Tempo is an **iOS-first phone app**; "responsive" here means device sizing, orientation, and dynamic type.

### Breakpoints / Targets

| Target | Behavior |
|---|---|
| Compact iPhone (SE, ~375px) | Score numeral steps ~112→88px; section cards keep 20px padding; day-selector remains 7-across but tighter. |
| Standard iPhone (390–430px) | Reference layout as captured. |
| Large iPhone / Max | Extra vertical breathing room around the hero; cards do not widen past a comfortable measure. |
| Lock Screen / Widgets | Score + one metric render as a Lock-Screen widget (a stated feature). |
| Dynamic Type | Serif titles and body scale with iOS text size; the score numeral is capped to avoid clipping. |

### Touch Targets
- Primary CTA 54px height — comfortably above the 44px iOS minimum.
- Tab bar and chat FAB at ~52–64px.
- OTP boxes 44px.

### Adaptation Strategy
- The **iMessage extension** is a parallel surface — the contact card, suggestion chips and streaming chat must work inside Messages, not just in-app.
- Section gradients should be generated tokens, not baked images, so they scale cleanly across device heights.

## Iteration Guide

1. Treat the **serif/sans split** as the first rule of any new screen: is this text *read* (serif) or *operated* (sans)?
2. New data lives inside a `{component.section-card}` with a serif title and `{component.metric-row}` children.
3. CTAs default to `{component.button-primary}` (black pill). Never introduce a colored CTA.
4. The **score** is a fixed archetype — don't redesign it per screen; reuse `{component.score-hero}` + `{component.live-ring}`.
5. Any AI entry point uses the `ask-tempo` pattern (inline launcher or chat FAB), and mirrors into the iMessage surface.
6. Use `{token.refs}` everywhere; never inline hex — especially for the section gradients.
7. Motion communicates *liveness* (score recalculation, streaming replies) — keep it subtle, never decorative.

## Known Gaps

- Exact **serif typeface** unconfirmed; Newsreader/Fraunces/Tiempos are stand-ins pending the real font.
- Color values are **sampled from compressed screen-recording frames** — re-measure on a device before locking tokens.
- Type sizes, radii and spacing are **inferred visually**, not measured from the source.
- Motion **timings and easing** (score count-up, ring pulse, streaming cadence) are described qualitatively, not specified.
- Dark-mode / "Appearance: Auto" behavior is referenced in settings but was not captured; the in-app palette here is the light rendering.
- Charts/graph surfaces (trends over time) are implied by the data model but not visible in the captured footage.
