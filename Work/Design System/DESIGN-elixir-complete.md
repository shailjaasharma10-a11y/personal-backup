---
version: alpha
name: Elixir-design-analysis
description: An iOS "AI health concierge" that is really a gamified rewards marketplace — you earn redeemable Elixir coins (in ₹) for being active. The interface is a true **dark theme**: a near-black canvas (`#18181A`) with slightly-raised charcoal cards (`#252527`), one electric **mint accent** (`#22D8BC`) for active/reward states, a rendered **gold coin** as the currency object, and retail **sale-red** (`#D26C3D`) discount tags on a dense product grid. Type pairs a light editorial **serif** for emotional headings ("Your health has a new perk") with an **uppercase, letter-spaced technical sans** for utility labels ("LOG 10 WORKOUTS · EARN 500") — a performance/membership-card dialect. Primary CTAs invert the theme: a full-width **cream pill** (`#FCFCFC`) with dark text. The strongest signatures are the **active-days capsule tracker** and the **3D reward trophies** (pentagon tier badges) that dramatize the earn-loop.

colors:
  primary: "#FCFCFC"
  primary-text: "#141416"
  primary-pressed: "#E4E4E6"
  accent-mint: "#22D8BC"
  accent-mint-bright: "#26DFC4"
  accent-mint-deep: "#2B9C86"
  coin-gold-light: "#FFE9A8"
  coin-gold: "#E8B24B"
  coin-gold-deep: "#A9772A"
  sale-badge: "#D26C3D"
  sale-badge-alt: "#CB6166"
  system-blue: "#0092FD"
  canvas: "#18181A"
  canvas-pure: "#0B0B0C"
  surface-card: "#252527"
  surface-elevated: "#1F1F21"
  surface-input: "#232326"
  surface-product-tile: "#EEE9E3"
  rewards-header-a: "#0E3B33"
  rewards-header-b: "#123F38"
  hairline: "#FFFFFF12"
  hairline-strong: "#FFFFFF24"
  ink: "#F4F4F6"
  body: "#C9C9D0"
  body-soft: "#9A9AA2"
  muted: "#6C6C74"
  label-caps: "#8A8A92"
  on-mint: "#08110F"
  on-sale: "#FFFFFF"
  semantic-success: "#22D8BC"
  semantic-error: "#E5674F"

typography:
  display-serif-xl:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: -0.3px
  display-serif-lg:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: -0.2px
  display-serif-md:
    fontFamily: "'Tiempos Headline','Newsreader',Georgia,serif"
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: -0.1px
  title-sans:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.1px
  body-md:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0
  body-sm:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  label-caps:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 1.4px
    textTransform: uppercase
  label-caps-sm:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 9px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 1.2px
    textTransform: uppercase
  price:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0
  price-strike:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0
    textDecoration: line-through
  stat-mono:
    fontFamily: "'SF Mono',ui-monospace,'JetBrains Mono',monospace"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: 0
  button:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: 0
  tab-label:
    fontFamily: "-apple-system,'SF Pro Text',Inter,sans-serif"
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.2px

rounded:
  none: 0px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  card: 16px
  sheet: 24px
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
  xxl: 40px
  screen-gutter: 16px

components:
  status-bar-safe:
    height: 54px
  top-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.title-sans}"
    height: 52px
  coin-counter:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.coin-gold}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  active-days-tracker:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-lg}"
    capsuleOn: "{colors.ink}"
    capsuleOff: "{colors.hairline-strong}"
  active-days-capsule:
    backgroundColor: "{colors.hairline-strong}"
    activeColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: 10px 22px
  recent-activity-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.title-sans}"
    rounded: "{rounded.card}"
    padding: 16px
  section-header:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-lg}"
  reward-gate-ribbon:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.label-caps}"
    accentColor: "{colors.coin-gold}"
    typography: "{typography.label-caps-sm}"
    rounded: "{rounded.sm}"
    padding: 8px 12px
  product-card:
    backgroundColor: "{colors.surface-card}"
    tileColor: "{colors.surface-product-tile}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px
    width: 132px
  sale-badge:
    backgroundColor: "{colors.sale-badge}"
    textColor: "{colors.on-sale}"
    typography: "{typography.label-caps-sm}"
    rounded: "{rounded.sm}"
    padding: 2px 6px
  price-block:
    textColor: "{colors.ink}"
    typography: "{typography.price}"
    strikeColor: "{colors.muted}"
  concierge-prompt-bar:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    iconColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: 12px 16px
    height: 48px
  concierge-modal:
    backgroundColor: "{colors.canvas-pure}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sheet}"
  chat-bubble-user:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 10px 14px
  chat-input:
    backgroundColor: "{colors.surface-input}"
    textColor: "{colors.body}"
    sendColor: "{colors.system-blue}"
    typography: "{typography.body-md}"
    rounded: "{rounded.pill}"
    height: 44px
  rewards-panel:
    backgroundColor: "{colors.rewards-header-a}"
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-lg}"
    rounded: "{rounded.card}"
    padding: 24px
  coin-object:
    fillColor: "{colors.coin-gold}"
    size: 64px
  balance-figure:
    textColor: "{colors.ink}"
    typography: "{typography.title-sans}"
  filter-chip:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.body-soft}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: 6px 12px
  filter-chip-active:
    backgroundColor: "{colors.accent-mint}"
    textColor: "{colors.on-mint}"
    rounded: "{rounded.pill}"
  reward-trophy:
    backgroundColor: "{colors.surface-card}"
    accentColor: "{colors.coin-gold}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.lg}"
  tier-badge:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.stat-mono}"
    rounded: "{rounded.lg}"
  target-dial:
    trackColor: "{colors.hairline-strong}"
    fillColor: "{colors.coin-gold}"
    thumbColor: "{colors.ink}"
  stat-readout:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.stat-mono}"
    rounded: "{rounded.card}"
    padding: 16px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-text}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 16px 24px
    height: 52px
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
    textColor: "{colors.primary-text}"
    rounded: "{rounded.pill}"
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.body-soft}"
    typography: "{typography.button}"
  numeric-keypad-key:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.title-sans}"
    rounded: "{rounded.sm}"
  otp-underline:
    backgroundColor: transparent
    caretColor: "{colors.ink}"
    borderColor: "{colors.hairline-strong}"
  name-field:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.display-serif-lg}"
    placeholderColor: "{colors.muted}"
  tab-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    activeColor: "{colors.ink}"
    typography: "{typography.tab-label}"
    height: 60px
  empty-state:
    backgroundColor: transparent
    textColor: "{colors.body-soft}"
    typography: "{typography.body-md}"
  support-row:
    backgroundColor: transparent
    textColor: "{colors.body-soft}"
    typography: "{typography.body-sm}"
---

## Overview

Elixir markets itself as an "AI Health Concierge," but the product is a **gamified rewards marketplace**: members earn **Elixir coins** — redeemable in Indian rupees against 20k+ health products — for staying active, with an AI "Concierge" attached for questions. The design is engineered to feel like a premium athlete's club, and it does the opposite of Tempo at almost every turn.

The interface is a true **dark theme**. The canvas is a near-black, faintly-warm charcoal (`{colors.canvas}` — #18181A); cards are a single step lighter (`{colors.surface-card}` — #252527). Against that darkness runs one **electric mint accent** (`{colors.accent-mint}` — #22D8BC) for active, selected and reward states, a rendered **gold coin** as the currency object, and retail **sale-red** (`{colors.sale-badge}`) discount tags across a dense, horizontally-scrolling product grid.

Type is a **two-register system**. A light editorial **serif** carries emotional and hero moments ("Your health has a new perk", "Unlock higher rewards", the user's own name, section titles). An **uppercase, letter-spaced technical sans** carries utility and gamification labels ("LOG 10 WORKOUTS · EARN 500", "YOUR PHONE NUMBER", "1X REWARDS ON ALL EXPENSES"). The serif makes it feel luxe; the tracked caps make it feel like a performance card. Stats read near-monospace ("7h 49m", "3.0 / wk").

Primary CTAs **invert the theme**: a full-width **cream pill** (`{colors.primary}` — #FCFCFC) with dark text — the exact opposite polarity of Tempo's black pill, the correct high-contrast choice on a dark canvas. The strongest visual signatures are the **active-days capsule tracker** (progress toward a reward multiplier) and the **3D reward trophies** — rendered pentagon "tier" badges and floating coin objects — that dramatize the earn-loop.

**Key Characteristics:**
- True **dark theme**: near-black canvas `{colors.canvas}`, charcoal cards `{colors.surface-card}`.
- One **mint accent** `{colors.accent-mint}` for active/selected/reward; a rendered **gold coin** as currency.
- Retail commerce grid — product cards with **sale-red badges** and **strikethrough ₹ pricing**, in horizontal carousels.
- Serif for emotion + **UPPERCASE letter-spaced sans** for utility/gamification.
- Primary CTA is an **inverted cream pill** with dark text.
- Gamification objects are 3D-rendered — pentagon **tier badges**, **coin trophies**, capsule **active-day** tallies.
- Reward-gating: content locked behind a workout count ("Complete workouts to unlock these picks").
- The **Concierge** is a dark chat modal, launched from inline prompts under product rows.

## Colors

### Brand & Accent
- **Mint** (`{colors.accent-mint}` — #22D8BC): The single brand voltage. Selected filter chips, toggles, "active" states, reward confirmations. Bright variant `{colors.accent-mint-bright}` (#26DFC4), deep `{colors.accent-mint-deep}` (#2B9C86).
- **Coin Gold** (`{colors.coin-gold}` — #E8B24B): The currency object — a rendered coin from `{colors.coin-gold-light}` (#FFE9A8) to `{colors.coin-gold-deep}` (#A9772A). Also the accent in "EARN 500" ribbons.

### Action
- **Primary Cream** (`{colors.primary}` — #FCFCFC): Full-width CTA fill ("Continue", "Join Waitlist", "I don't have one", "See what I can do this month"), dark text `{colors.primary-text}` (#141416).
- **Primary Pressed** (`{colors.primary-pressed}` — #E4E4E6): Press state.
- **System Blue** (`{colors.system-blue}` — #0092FD): The Concierge send arrow and native iOS "Allow" — system-level actions only, never a brand fill.

### Retail
- **Sale Badge** (`{colors.sale-badge}` — #D26C3D): "10% off" discount tags on product tiles. Alt reddish `{colors.sale-badge-alt}` (#CB6166).
- **Product Tile** (`{colors.surface-product-tile}` — #EEE9E3): The light photo plate inside an otherwise-dark product card (product shots sit on near-white).

### Surface
- **Canvas** (`{colors.canvas}` — #18181A): Near-black page floor, faintly warm.
- **Canvas Pure** (`{colors.canvas-pure}` — #0B0B0C): Deepest black — the Concierge modal, onboarding.
- **Card** (`{colors.surface-card}` — #252527): Raised content card.
- **Elevated** (`{colors.surface-elevated}` — #1F1F21): Ribbons, chips, keypad keys, coin counter.
- **Input** (`{colors.surface-input}` — #232326): Chat input, form fields.
- **Rewards Panel** (`{colors.rewards-header-a}` #0E3B33 → `{colors.rewards-header-b}` #123F38): Dark teal-green gradient behind the coin balance — the one place green goes atmospheric.

### Hairlines
- **Hairline** (`{colors.hairline}` — #FFFFFF at ~7%): Default divider on dark.
- **Hairline Strong** (`{colors.hairline-strong}` — #FFFFFF at ~14%): Inactive capsule fills, dial tracks, field underlines.

### Text
- **Ink** (`{colors.ink}` — #F4F4F6): Headings, values on dark.
- **Body** (`{colors.body}` — #C9C9D0): Running copy.
- **Body Soft** (`{colors.body-soft}` — #9A9AA2): Secondary text, inactive chips.
- **Muted** (`{colors.muted}` — #6C6C74): Placeholders, disabled, inactive tabs.
- **Label Caps** (`{colors.label-caps}` — #8A8A92): The uppercase utility labels.
- **On Mint** (`{colors.on-mint}` — #08110F): Near-black text on the mint chip.
- **On Sale** (`{colors.on-sale}` — #FFFFFF): White text on the sale badge.

### Semantic
- **Success** (`{colors.semantic-success}` — #22D8BC): Reuses mint.
- **Error** (`{colors.semantic-error}` — #E5674F): Validation.

## Typography

### Font Family
Display is a light **editorial serif** (Tiempos Headline / Newsreader-class). UI is **SF Pro** sans, used in two registers: normal for body, and **UPPERCASE + wide letter-spacing** for utility/gamification labels. Stats render near-monospace (SF Mono / JetBrains Mono). Fallback: `Georgia, serif` and `-apple-system, sans-serif`.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.display-serif-xl}` | 30px | 400 | 1.12 | -0.3px | Emotional headlines ("Your health has a new perk") |
| `{typography.display-serif-lg}` | 24px | 400 | 1.18 | -0.2px | Section titles, "Rewards", the user's name |
| `{typography.display-serif-md}` | 19px | 400 | 1.25 | -0.1px | Card group titles ("Your Daily Health Stack") |
| `{typography.title-sans}` | 16px | 600 | 1.3 | -0.1px | Row titles, balances |
| `{typography.body-md}` | 14px | 400 | 1.45 | 0 | Default body, descriptions |
| `{typography.body-sm}` | 12px | 400 | 1.4 | 0 | Captions, product meta |
| `{typography.label-caps}` | 11px | 600 | 1.3 | 1.4px | "LOG 10 WORKOUTS", "YOUR PHONE NUMBER" |
| `{typography.label-caps-sm}` | 9px | 600 | 1.3 | 1.2px | Sale badges, micro-labels |
| `{typography.price}` | 14px | 700 | 1.2 | 0 | Product price (₹) |
| `{typography.price-strike}` | 12px | 400 | 1.2 | 0 | Struck-through original price |
| `{typography.stat-mono}` | 20px | 500 | 1.1 | 0 | Onboarding stats, tier numbers ("7h 49m", "2x") |
| `{typography.button}` | 15px | 600 | 1.0 | 0 | CTA labels |
| `{typography.tab-label}` | 10px | 500 | 1.2 | 0.2px | Tab-bar labels |

### Principles
- **Serif = feeling, caps = performance.** Aspiration lines are serif; anything transactional or gamified is uppercase tracked sans.
- **Wide tracking on caps** (1.2–1.4px) is what produces the "membership card / athletic" register.
- **Stats read monospace** to feel like readouts, not prose.

### Note on Font Substitutes
Exact faces unconfirmed. Newsreader/Fraunces (open) or Tiempos (commercial) for the serif; SF Pro + SF Mono ship with iOS.

## Layout

### Spacing System
- **Base unit:** 4px.
- **Tokens:** `{spacing.xxs}` 4 · `{spacing.xs}` 8 · `{spacing.sm}` 12 · `{spacing.base}` 16 · `{spacing.md}` 20 · `{spacing.lg}` 24 · `{spacing.xl}` 32 · `{spacing.xxl}` 40.
- **Screen gutter:** `{spacing.screen-gutter}` (16px) — tighter than Tempo's 20px, reinforcing the denser commerce feel.

### Grid & Container
- Single-column iPhone scroll with **horizontal product carousels** (2–3 tiles peeking) nested inside vertical sections.
- Home is a long earn-loop scroll: active-days tracker → recent activity → locked "picks" gate → "Your Daily Health Stack" (supplements) → "Your Fitness Upgrade Picks" (gear).
- Product tiles are fixed-width (~132px) so carousels page predictably.

### Whitespace Philosophy
Denser and more retail than Tempo. Hero/aspiration screens (onboarding, "new perk", rewards) get real breathing room; the shopping home is deliberately packed with earnable/purchasable modules to drive the loop.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| Canvas | `{colors.canvas}` (#18181A) | Page floor |
| Deep canvas | `{colors.canvas-pure}` (#0B0B0C) | Concierge modal, onboarding immersion |
| Card | `{colors.surface-card}` (#252527) + 1px `{colors.hairline}` | Content/product cards |
| Elevated chip | `{colors.surface-elevated}` (#1F1F21) | Ribbons, chips, keypad |
| Light inset | `{colors.surface-product-tile}` (#EEE9E3) | Product photo plate inside dark card |
| Rewards atmosphere | teal-green gradient | The coin-balance panel only |
| 3D object | Rendered coin / pentagon trophy | Reward moments — the tactile payoff |

### Decorative Depth
- **3D-rendered gamification objects** — the gold coin, pentagon tier badges, floating "Unlocked 2x rewards" cards — are the brand's skeuomorphic signature; they read as trophies.
- **Light-on-dark product plates** create a "storefront window" effect, separating merchandise from chrome.

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `{rounded.sm}` | 8px | Sale badges, reward ribbons, keypad keys |
| `{rounded.md}` | 12px | Product cards |
| `{rounded.lg}` | 16px | Chat bubbles, trophies, tier badges |
| `{rounded.xl}` | 20px | Larger feature cards |
| `{rounded.card}` | 16px | Content cards, rewards panel, stat readouts |
| `{rounded.sheet}` | 24px | Concierge modal, bottom sheets |
| `{rounded.pill}` | 9999px | Cream CTA, filter chips, coin counter, chat input, capsule tallies |

Slightly tighter radii than Tempo (12–16px cards vs. 22px) — more product-catalog than journal. Pills are used for the CTA, chips, and the capsule day-markers.

## Components

### Top Bar & Currency

**`top-bar`** — "Home" title left in `{typography.title-sans}`, a **`coin-counter`** pill top-right (`{component.coin-counter}`: elevated surface, gold coin glyph + balance in `{typography.label-caps}`).

### The Earn Loop (Home)

**`active-days-tracker`** — The signature module: a serif line "3 of 20 active days done" (`{typography.display-serif-lg}`) with a caption "17 more active days to 2x rewards", above a row of **`active-days-capsule`** markers — small pill glyphs, filled `{colors.ink}` for earned, `{colors.hairline-strong}` for remaining. Visual progress toward a reward multiplier.

**`recent-activity-card`** — `{colors.surface-card}`, shows "Your recent activity · APPLE HEALTH · 29 MIN" with a count badge.

**`section-header`** — Serif group titles in `{typography.display-serif-lg}` ("Your Daily Health Stack", "Your Fitness Upgrade Picks") with a body-soft descriptor beneath ("Personalised by Elixir AI based on your workouts, goals and lifestyle.").

**`reward-gate-ribbon`** — A thin uppercase ribbon over locked carousels: "LOG 10 WORKOUTS ⟶ EARN 500" in `{typography.label-caps-sm}`, gold accent, `{colors.surface-elevated}`. Paired with "Complete workouts to unlock these picks."

### Commerce

**`product-card`** — Fixed ~132px width. Light photo plate (`{colors.surface-product-tile}`) with a **`sale-badge`** ("10% off") pinned top-left, then brand + product name in `{typography.body-sm}` and a **`price-block`** — bold ₹ price (`{typography.price}`) beside a struck-through original (`{typography.price-strike}`, `{colors.muted}`). Laid out in horizontal carousels.

**`sale-badge`** — `{colors.sale-badge}` fill, white uppercase `{typography.label-caps-sm}`, `{rounded.sm}`.

### Concierge (AI)

**`concierge-prompt-bar`** — Inline entry under product rows: pill bar (`{rounded.pill}`) reading "What can I add to these? →" — the AI is prompted contextually from merchandise, not a global tab.

**`concierge-modal`** — Deep-black modal (`{colors.canvas-pure}`, `{rounded.sheet}`) titled "Concierge" with an X close. Right-aligned **`chat-bubble-user`** (charcoal, `{rounded.lg}`), a "thinking…" indicator, then a streamed reply.

**`chat-input`** — `{colors.surface-input}` pill, placeholder "have a message…", circular **send arrow in `{colors.system-blue}`**.

### Rewards

**`rewards-panel`** — Teal-green gradient panel (`{colors.rewards-header-a}`), a large 3D **`coin-object`** (64px), and two balances in `{typography.title-sans}` — "₹0 Available Elixir coins" / "₹0 Lifetime Elixir coins".

**`filter-chip`** / **`filter-chip-active`** — History filters (All / Last 30 days / Last 3 months). Inactive = `{colors.surface-elevated}` with body-soft text; **active fills `{colors.accent-mint}` with near-black text** — the clearest expression of the mint accent.

**`empty-state`** — "No rewards history found" in `{colors.body-soft}`.

**`support-row`** — Footer contact ("+91…", "support@joinelixir.club") in `{typography.body-sm}`.

### Gamification Objects

**`reward-trophy`** — Floating 3D cards during onboarding ("Unlocked 2x rewards", "Unlocked 20 Active Days") — dark cards with a gold accent, presented as prizes.

**`tier-badge`** — A rendered pentagon "1x / 2x" tier medallion with the multiplier in `{typography.stat-mono}`; captioned "1X REWARDS ON ALL EXPENSES".

**`target-dial`** — Weekly-workout goal setter: a dotted dial/slider (track `{colors.hairline-strong}`, fill `{colors.coin-gold}`, ink thumb) → "5 days/week", "Set my target to 2x".

**`stat-readout`** — Onboarding calibration ("Reading your last 7 days"): device card + stats in `{typography.stat-mono}` ("29m Walking", "BEST NIGHT 7h 49m", "3.0 / wk").

### Buttons

**`button-primary`** — Full-width **cream pill**. Background `{colors.primary}`, dark text `{colors.primary-text}` in `{typography.button}`, `{rounded.pill}`, 52px height.

**`button-primary-pressed`** — `{colors.primary-pressed}`.

**`button-ghost`** — Transparent, body-soft label (secondary onboarding options).

### Onboarding & Forms

**`numeric-keypad-key`** — Dark custom keypad on `{colors.canvas}`; keys `{colors.surface-elevated}`, `{rounded.sm}`. Used for phone entry and OTP.

**`otp-underline`** — Underline-style code entry with an ink caret; "ENTER THE CODE WE SENT TO" in `{typography.label-caps}`.

**`name-field`** — Large serif input ("First name" / "Last name") in `{typography.display-serif-lg}` with muted placeholder — the name is treated as a hero moment.

### Navigation

**`tab-bar`** — Dark bar (`{colors.canvas}`), three tabs — **Home / Shop / Card** (Card = the Elixir rewards-card product). Active tab brightens to `{colors.ink}`; inactive `{colors.muted}`.


## Interaction Architecture

Elixir's interaction model is built around one continuous loop:

```text
ACTIVITY
  ↓
EARN
  ↓
UNLOCK
  ↓
DISCOVER
  ↓
SHOP
  ↓
REDEEM
  ↓
RETURN TO ACTIVITY
```

The AI Concierge sits across this loop as a contextual interpretation and recommendation layer. It should not become the primary navigation model.

### Core Product Interaction

Every major interaction should answer one of these questions:

- What did I earn?
- What am I close to unlocking?
- What can I unlock next?
- What can I buy with my benefits?
- What does Elixir recommend for me?
- What is my current reward balance?
- What should I do to increase my rewards?

The interface should continuously connect **activity → reward → benefit**.

### Interaction Hierarchy

Elixir has four interaction levels:

```text
LEVEL 1 — DIRECT
Tap, select, scroll, filter, enter, swipe.

LEVEL 2 — PROGRESSIVE
Unlock, expand, reveal, change target, update balance.

LEVEL 3 — TRANSACTIONAL
Shop, view product, apply reward, redeem, confirm.

LEVEL 4 — INTELLIGENT
Ask Concierge, receive recommendation, act on recommendation.
```

AI should sit at Level 4 rather than replacing Levels 1–3.

---

## Primary User Journey

### 1. Onboarding

The onboarding experience establishes the user's identity, activity baseline and reward target.

```text
Welcome
  ↓
Phone number
  ↓
OTP
  ↓
Name
  ↓
Health / activity calibration
  ↓
Read recent activity
  ↓
Set weekly target
  ↓
Reveal reward tier
  ↓
Unlock first reward
  ↓
Home
```

### Onboarding Interaction Principles

- One question or decision at a time.
- Large serif questions create the emotional layer.
- Utility instructions remain uppercase tracked sans.
- Inputs feel like part of the dark canvas rather than conventional form cards.
- Progress is demonstrated through reward objects rather than a generic progress bar.
- The final calibration should visibly connect the user's activity to their reward multiplier.

### Calibration

The "Reading your last 7 days" state should feel like the product is interpreting the user's activity.

```text
Reading your last 7 days
        ↓
29m Walking
BEST NIGHT 7h 49m
3.0 / wk
        ↓
Set your target
        ↓
5 days/week
        ↓
2X rewards
```

The interaction should feel like **calibration**, not form completion.

### Target Dial

The target dial converts a numeric activity goal into a reward consequence.

```text
Drag target
  ↓
Activity target changes
  ↓
Reward multiplier changes
  ↓
User confirms
```

The reward multiplier should update immediately as the target changes.

---

## Home Interaction Model

Home is the main **earn-loop surface**.

### Order of Interaction

```text
Top Bar
  ↓
Active Days
  ↓
Recent Activity
  ↓
Locked / Unlockable Picks
  ↓
Daily Health Stack
  ↓
Fitness Upgrade Picks
  ↓
Contextual Concierge
```

The home screen should make progress toward rewards visible before merchandise.

### Active Days Tracker

The tracker is not decorative. It is the primary progress mechanism.

State:

```text
0 / 20
  ↓
1 / 20
  ↓
3 / 20
  ↓
10 / 20
  ↓
20 / 20
  ↓
2X REWARDS UNLOCKED
```

Each active-day capsule represents a completed qualifying day.

Interaction:

- Completed capsules use ink.
- Remaining capsules use hairline-strong.
- The count updates when qualifying activity is detected.
- Crossing a reward threshold triggers a reward reveal.
- The user should understand how many days remain without opening another screen.

### Reward Gate

Locked commerce should communicate **why it is locked** and **what action unlocks it**.

```text
LOG 10 WORKOUTS → EARN 500

Complete workouts to unlock these picks.
```

The gate is an interaction opportunity, not merely a disabled state.

When the requirement is met:

```text
LOCKED
  ↓
UNLOCKING
  ↓
UNLOCKED
  ↓
PRODUCTS REVEALED
```

The gate should disappear or transform rather than remain as obsolete UI.

### Recent Activity

Recent activity is evidence that the earn loop is working.

Interaction:

```text
Recent activity
APPLE HEALTH · 29 MIN
```

Tapping opens the relevant activity context or detail.

The activity should never be presented as an isolated health metric; its relationship to earning should remain understandable.

---

## Commerce Interaction Model

Elixir is a rewards marketplace, so commerce is a first-class interaction system.

### Product Discovery

Products are organized into horizontally scrolling carousels inside vertical sections.

```text
Section
  ↓
Horizontal carousel
  ↓
Product card
  ↓
Product detail
  ↓
Purchase / redemption path
```

Product cards should expose enough information to decide whether to explore:

- Product image
- Sale badge
- Brand
- Product name
- Current ₹ price
- Original ₹ price

### Product Card States

```text
DEFAULT
PRESSED
SOLD / UNAVAILABLE
LOCKED
UNLOCKING
AVAILABLE
```

The normal product card is tappable as a whole.

### Sale State

Sale pricing is a deliberate commerce interaction:

```text
10% OFF
₹899   ₹999
```

The sale badge and price relationship should be understood together.

### Horizontal Carousel

Interaction:

- Swipe horizontally.
- Preserve tile width.
- Allow the next tile to peek into view.
- Snap naturally by product tile.
- Do not use a full-screen carousel unless entering product detail.

---

## Rewards Interaction Model

Rewards are the emotional payoff of the system.

### Rewards Balance

The rewards panel contains:

- Available Elixir coins.
- Lifetime Elixir coins.
- 3D gold coin.
- Teal-green reward atmosphere.

The coin object is both currency representation and brand object.

### Balance Update

When a reward is earned:

```text
Previous balance
  ↓
Activity completes
  ↓
Coin reward appears
  ↓
Balance increments
  ↓
Lifetime balance updates
```

The balance should animate only when value changes.

### Reward History

Filters:

```text
All
Last 30 days
Last 3 months
```

Interaction:

```text
DEFAULT
  ↓
FILTER SELECTED
  ↓
LIST UPDATES
```

Selected filter uses mint.

If no results:

```text
No rewards history found
```

### Reward Trophies

Trophies represent milestones, not generic illustrations.

Examples:

```text
Unlocked 2X rewards
Unlocked 20 Active Days
```

A trophy reveal should connect:

```text
Milestone reached
  ↓
3D reward object appears
  ↓
Reward tier explained
  ↓
New benefit exposed
```

### Tier Badge

The tier badge communicates the user's multiplier.

```text
1X
  ↓
2X
```

The multiplier must always be paired with its consequence:

```text
2X REWARDS ON ALL EXPENSES
```

---

## Concierge Interaction Model

The Concierge is a **contextual AI layer**.

### Entry Point

The primary pattern is:

```text
Product context
  ↓
Concierge prompt bar
  ↓
Concierge modal
```

Example:

```text
What can I add to these? →
```

The prompt should inherit the user's current context.

### Concierge States

```text
IDLE
  ↓
OPENING
  ↓
CONTEXTUAL
  ↓
THINKING
  ↓
STREAMING
  ↓
ACTIONABLE
  ↓
IDLE
```

### Contextual AI

The Concierge should know:

- Which product row the user came from.
- Which products are visible.
- User activity context.
- User reward state.
- Current reward tier.
- Current shopping context.
- Previous messages in the open Concierge conversation.

The user should not have to repeat the context.

### AI Response Structure

Prefer:

```text
Question
  ↓
Interpretation
  ↓
Recommendation
  ↓
Useful next action
```

Example:

```text
You have been more active this week.

For your current routine,
a recovery-focused supplement makes more sense.

[ View recovery picks ]
```

The AI should not end every response with a generic conversational question.

### Concierge Modal

The modal should feel like a focused layer over the marketplace:

```text
Product context remains conceptually present
          ↓
Deep-black Concierge surface
          ↓
Conversation
          ↓
Recommendation
```

Use the X close control and preserve the user's previous shopping position.

### Chat States

```text
EMPTY
USER MESSAGE
THINKING
STREAMING
RESULT
ERROR
```

User bubbles are charcoal.

The AI response remains readable on the deep-black surface.

### Chat Input

The input remains anchored visually to the conversation.

- Dark input surface.
- Pill geometry.
- System-blue send action only.
- No mint send button.
- Enter/send should feel immediate.
- Preserve typed text if a response fails.

---

## Interaction State Model

Every Elixir component should have an explicit state.

### Universal Model

```text
DEFAULT
  ↓
PRESSED
  ↓
ACTIVE / SELECTED
  ↓
PROCESSING
  ↓
RESULT
  ↓
COMPLETED
```

Additional branches:

```text
DEFAULT → DISABLED
DEFAULT → LOCKED
PROCESSING → ERROR → RETRY
DEFAULT → EMPTY
```

### Onboarding State Model

```text
NOT_STARTED
IN_PROGRESS
VALIDATING
COMPLETE
ERROR
```

### OTP State Model

```text
EMPTY
PARTIAL
COMPLETE
VALIDATING
VALID
INVALID
```

Invalid OTP should communicate the problem without destroying entered context.

### Name Field

```text
EMPTY
FOCUSED
FILLED
VALID
```

The large serif treatment should remain consistent across these states.

### Target Dial

```text
DEFAULT
DRAGGING
VALUE_UPDATED
CONFIRMING
CONFIRMED
```

The reward multiplier should update continuously while dragging.

### Active-Day State

Each capsule:

```text
INACTIVE
ACTIVE
CURRENT
REWARD_THRESHOLD
```

At threshold:

```text
CURRENT
  ↓
THRESHOLD REACHED
  ↓
REWARD REVEAL
```

### Reward Gate State

```text
LOCKED
ALMOST_UNLOCKED
UNLOCKING
UNLOCKED
```

"Almost unlocked" is useful when the remaining workout count is low enough to motivate action.

### Product State

```text
AVAILABLE
SALE
LOCKED
PRESSED
UNAVAILABLE
```

### Filter State

```text
INACTIVE
PRESSED
ACTIVE
```

### Rewards State

```text
NO_BALANCE
BALANCE_AVAILABLE
BALANCE_UPDATING
REWARD_RECEIVED
HISTORY_EMPTY
HISTORY_FILTERED
```

### Concierge State

```text
CLOSED
OPENING
EMPTY
THINKING
STREAMING
ACTIONABLE
ERROR
CLOSING
```

---

## Motion System

Motion in Elixir should communicate **earning, unlocking, currency movement and AI activity**.

It should feel premium and tactile, not like a fitness game.

### Motion Principles

1. Reward motion should have the strongest emphasis.
2. Commerce motion should be restrained.
3. AI motion should feel intelligent and calm.
4. Navigation should remain fast.
5. Motion must communicate cause and effect.
6. Never animate purely for decoration.

### Motion Timing

Recommended implementation defaults:

```yaml
motion:
  instant: 0ms
  micro: 120ms
  standard: 200ms
  transition: 280ms
  reward: 420ms
  modal: 300ms
```

Use smooth iOS-like easing.

Avoid springy, arcade-style bounce.

### Active-Day Completion

When a qualifying activity arrives:

```text
inactive capsule
      ↓
fill
      ↓
count increments
      ↓
tracker settles
```

Use a short fill transition.

Do not animate all capsules.

Only the newly earned day should move.

### Reward Threshold

When a milestone is reached:

```text
10 / 20
  ↓
20 / 20
  ↓
capsules settle
  ↓
tier badge / trophy reveal
  ↓
"2X rewards unlocked"
```

This is one of the few moments where a stronger motion treatment is justified.

### Coin Animation

When coins are earned:

```text
activity complete
  ↓
coin appears
  ↓
coin moves toward balance
  ↓
balance increments
```

The motion should make the relationship between action and currency visually obvious.

Avoid excessive particle effects.

### Trophy Reveal

For reward milestones:

```text
hidden
  ↓
fade + rise
  ↓
3D trophy settles
  ↓
reward label appears
```

The object should feel like a physical prize.

### Tier Upgrade

When moving from 1X → 2X:

```text
1X
  ↓
transition
  ↓
2X
```

The numeric multiplier should update before or simultaneously with the supporting label.

### Product Carousel Motion

- Native-feeling horizontal scrolling.
- Tile snapping should be subtle.
- Do not auto-scroll.
- Product cards should not animate independently while scrolling.

### Product Press

On touch:

- Small opacity change.
- Very subtle scale reduction if needed.
- Immediate tactile response.

Do not use large lift animations.

### Filter Motion

Changing filters should update the product/history list in place.

Use:

```text
old content
  ↓
short crossfade
  ↓
new content
```

Avoid full-screen transitions.

### Concierge Modal

Opening:

```text
prompt bar
  ↓
modal rises
  ↓
content becomes active
```

Closing reverses the transition.

The underlying screen should remain visually connected to the modal.

### Concierge Thinking

Do not use a generic spinning loader.

Use a restrained:

```text
thinking…
```

or subtle animated indicator.

### Concierge Streaming

Stream response in natural chunks.

Do not animate every character.

The response area should remain stable while content arrives.

### Reward Confirmation

Reward confirmation should be visible but short-lived.

```text
Reward earned
+500 Elixir coins
```

Then settle into the normal balance state.

### Reduced Motion

Respect iOS Reduce Motion.

When enabled:

- Disable coin travel animation.
- Disable trophy movement.
- Replace carousel motion with instant settling where possible.
- Replace count animations with direct value changes.
- Replace modal movement with crossfade.
- Preserve all state information without relying on motion.

---

## Loading, Empty & Error Patterns

### Loading

Loading should explain what is happening.

Prefer:

```text
Reading your activity…
```

over:

```text
Loading…
```

For Concierge:

```text
Thinking…
```

For reward calculation:

```text
Updating your rewards…
```

### Empty

Every empty state should answer:

1. What is empty?
2. Why does it matter?
3. What can I do?

Example:

```text
No rewards history found.

Your earned rewards will appear here.

[ Explore rewards ]
```

### Error

Keep error language human.

```text
We couldn't update your rewards.

Try again in a moment.

[ Try again ]
```

Never expose API, sync or technical terminology to the user.

### Offline / Delayed Activity

If activity data has not synced:

```text
Your latest activity hasn't arrived yet.

We'll update your rewards when it syncs.
```

Do not imply that the user failed to earn when data is simply delayed.

---

## Navigation Interaction

Primary navigation is:

```text
Home
Shop
Card
```

### Home

Purpose:

- Earn loop.
- Activity progress.
- Unlockable products.
- Personalized recommendations.
- Concierge entry.

### Shop

Purpose:

- Browse marketplace.
- Filter.
- Product discovery.
- Product detail.
- Reward-aware commerce.

### Card

Purpose:

- Elixir rewards-card product.
- Benefit / reward-card relationship.

The source material only captures this tab at a high level; detailed Card interactions are not specified.

### Navigation Rule

Navigation should preserve:

- Scroll position.
- Selected filter.
- Reward state.
- Current product context where possible.

Do not reset the shopping experience unnecessarily when returning from Concierge.

---

## Design System Mapping

### Surface Hierarchy

```text
LEVEL 0
Near-black canvas #18181A

LEVEL 1
Charcoal card #252527

LEVEL 2
Elevated surface #1F1F21

LEVEL 3
Input surface #232326

SPECIAL
Deep black #0B0B0C
```

The hierarchy must remain dark throughout the product.

### Color Roles

```text
MINT
Active / selected / reward / success

GOLD
Currency / tier / reward object

SALE RED
Commerce discount only

SYSTEM BLUE
Concierge send + native iOS system actions only

CREAM
Primary CTA

WHITE / INK
Primary text and values
```

No additional brand accent should be introduced.

### Typography Roles

```text
SERIF
Aspiration / emotion / reward headlines

UPPERCASE TRACKED SANS
Utility / performance / gamification / labels

NORMAL SANS
Body / descriptions / product metadata

MONOSPACE
Stats / tiers / performance readouts

PRICE
Commerce pricing
```

### Component Interaction Map

| Component | Primary interaction | State change | Motion |
|---|---|---|---|
| Coin Counter | Tap / view balance | Balance | Numeric update |
| Active Days | Activity completion | Capsule fills | Fill + count |
| Reward Gate | Reach threshold | Locked → unlocked | Reveal |
| Product Card | Tap | Detail context | Press |
| Filter Chip | Tap | Active filter | Crossfade |
| Concierge Bar | Tap | Closed → open | Sheet/modal rise |
| Chat Input | Type/send | Message state | Streaming |
| Rewards Panel | View | Balance | Coin/balance update |
| Trophy | Milestone | Locked → earned | Trophy reveal |
| Tier Badge | Reward upgrade | 1X → 2X | Tier transition |
| Target Dial | Drag | Target + multiplier | Continuous update |
| Primary CTA | Tap | Action processing | Press/loading |
| OTP | Type | Validation | Caret/validation |
| Name Field | Type | Empty → filled | Focus state |
| Tab Bar | Tap | Active tab | Content transition |

---

## Earn-to-Reward System Map

The complete product system should remain traceable as:

```text
USER ACTIVITY
     │
     ▼
APPLE HEALTH / ACTIVITY DATA
     │
     ▼
QUALIFYING ACTIVITY
     │
     ▼
ACTIVE DAY
     │
     ▼
ACTIVE-DAY TRACKER
     │
     ▼
WORKOUT THRESHOLD
     │
     ├───────────────┐
     ▼               ▼
ELIXIR COINS       REWARD TIER
     │               │
     ▼               ▼
BALANCE          1X → 2X
     │               │
     └───────┬───────┘
             ▼
       REWARD MARKETPLACE
             │
       ┌─────┴─────┐
       ▼           ▼
   HEALTH STACK  FITNESS PICKS
       │           │
       └─────┬─────┘
             ▼
        CONCIERGE
             │
             ▼
       RECOMMENDATION
             │
             ▼
        SHOP / REDEEM
             │
             ▼
      USER RETURNS TO ACTIVITY
```

This is the product's core behavioral loop.

---

## Missing / Previously Underspecified System Areas

The source captures the visual design system comprehensively, but the following interaction details were previously qualitative or only implied:

### 1. Redemption / Checkout

The system identifies a rewards marketplace and product pricing, but the captured material does not specify the complete checkout journey.

Required future states:

```text
Product
  ↓
Detail
  ↓
Reward / ₹ price
  ↓
Checkout
  ↓
Confirmation
  ↓
Order / redemption status
```

Do not invent the visual details until the actual flow is captured.

### 2. Coin-to-₹ Conversion

The source establishes that Elixir coins are redeemable in Indian rupees, but the exact conversion UI is not captured.

The design system should therefore reserve:

```text
Coin balance
₹ equivalent
Redeemable amount
```

without inventing conversion mechanics.

### 3. Partner Voucher / Redemption

The source implies partner rewards but does not show the redemption experience.

Treat this as an unconfirmed flow.

### 4. Product Detail

Product cards are defined, but a full product-detail interaction is not captured.

Required conceptual states:

```text
Product preview
Product detail
Price
Discount
Reward applicability
Action
```

Visual treatment should reuse the existing Elixir system rather than introduce a new design language.

### 5. Card Tab

The Card tab is identified, but the detailed Card-management experience is not captured.

Keep it as a separate system area until source screens are available.

### 6. Activity Sync

The source uses Apple Health activity as evidence of activity, but the complete sync lifecycle is not defined.

Recommended state model:

```text
CONNECTED
SYNCING
SYNCED
STALE
PERMISSION REQUIRED
ERROR
```

### 7. Reward Calculation

The earn model is visually represented, but exact qualification logic is not specified.

Do not invent thresholds beyond the explicitly captured examples such as 10 workouts → 500 and 20 active days → 2X.

### 8. Notification / Reward Arrival

The system would benefit from a reward-arrival state, but notification mechanics are not captured.

Treat notification design as a future system rather than part of the confirmed source.

---

## Responsive & Interaction Adaptation

Elixir remains an iOS-first mobile system.

### Compact iPhone

- Preserve 16px screen gutter.
- Compress active-day capsules when necessary.
- Maintain product carousel peek.
- Reduce headline size before reducing interaction targets.

### Standard iPhone

Use the captured reference proportions:

- ~16px gutter.
- ~2.5 product tiles visible.
- 52px primary CTA.
- ~60px tab bar.

### Large iPhone

Use additional vertical breathing room on reward and onboarding moments rather than widening product cards excessively.

### Touch

Maintain:

- CTA ≥ 44px.
- Generous keypad keys.
- Full product-card tap target.
- Accessible filter chips.
- 60px navigation area.

---

## Implementation Rules

1. Start with the **dark canvas**, not the component.
2. Use **mint only for active / selected / reward states**.
3. Use **gold only for currency and reward objects**.
4. Use **cream for primary CTAs**.
5. Use **serif for aspiration**.
6. Use **tracked uppercase sans for utility and gamification**.
7. Use **monospace for stats and tiers**.
8. Keep commerce dense and horizontally scrollable.
9. Make reward gates visually explain the action required to unlock.
10. Treat 3D coins and trophies as core product assets.
11. Keep Concierge contextual rather than turning it into a persistent primary destination.
12. Preserve shopping context when opening and closing Concierge.
13. Animate cause-and-effect: activity → reward → balance → unlock.
14. Never use decorative motion without a state change.
15. Never introduce a new brand accent to solve a component-state problem.
16. Do not invent checkout, redemption or Card behavior where the captured source is incomplete.
17. Use design tokens everywhere rather than hardcoded values.
18. Preserve the distinction between **health activity**, **reward mechanics**, **commerce**, and **AI Concierge** while making the loop between them obvious.


## Do's and Don'ts

### Do
- Keep the canvas **near-black** and reserve **mint** (`{colors.accent-mint}`) for active/selected/reward states only.
- Render the currency as a **3D gold coin object**, and reward moments as **trophies** (tier badges, floating cards).
- Use the **serif for aspiration**, **UPPERCASE tracked sans for utility/gamification**.
- Make primary CTAs a **cream pill with dark text** (inverted for the dark theme).
- Show pricing as **bold ₹ + strikethrough original**, with a sale badge — this is a store.
- Launch the Concierge **contextually** from product prompts.
- Gate rewards visibly ("Complete workouts to unlock") to drive the earn-loop.

### Don't
- Don't lighten the canvas or introduce a second accent hue — mint is the only voltage.
- Don't use mint as a large background fill; it's for chips, toggles and reward states.
- Don't put the utility labels in mixed-case — they must be UPPERCASE and tracked.
- Don't use a dark CTA on the dark canvas; the primary button is cream.
- Don't flatten the coin or tier badges into flat icons — the 3D render is the reward payoff.
- Don't borrow the `{colors.system-blue}` for brand actions; it's reserved for the chat send + native iOS.

## Responsive Behavior

Elixir is an **iOS-first phone app**; "responsive" means device sizing, carousels, and safe areas.

### Breakpoints / Targets

| Target | Behavior |
|---|---|
| Compact iPhone (~375px) | Product carousels show ~2.2 tiles; active-days capsules wrap or compress; serif headlines step down one size. |
| Standard iPhone (390–430px) | Reference layout as captured (~2.5 tiles peeking). |
| Large iPhone / Max | Slightly larger peek on carousels; hero/reward screens gain vertical breathing room. |
| Dark environments | Already dark-native; no light mode observed — the dark theme is the brand, not a mode. |
| Dynamic Type | Serif and body scale; monospace stats capped to preserve alignment. |

### Touch Targets
- Cream CTA 52px height — above the 44px iOS minimum.
- Filter chips ~32px; keypad keys generous; tab bar ~60px.
- Product cards fully tappable; carousels paginate by tile.

### Adaptation Strategy
- Carousels are the primary horizontal-overflow strategy — fixed tile width, page-by-tile.
- Locked/unlocked states must reflow gracefully as the user earns (gates disappear, picks reveal).

## Iteration Guide

1. Ask first: is this element **aspirational** (serif), **utility/gamified** (UPPERCASE tracked), or **merchandise** (product-card)? That decides its register.
2. Reward and currency states default to **mint + gold coin**; never invent a new reward color.
3. CTAs default to `{component.button-primary}` (cream pill). Never a dark CTA on dark.
4. New shoppable rows reuse `{component.product-card}` inside a serif `{component.section-header}`, optionally gated by a `{component.reward-gate-ribbon}`.
5. Any AI touchpoint uses the **contextual prompt bar → Concierge modal** pattern, not a persistent tab.
6. Use `{token.refs}` everywhere; never inline hex — especially the mint and the gradient.
7. Gamification objects (coins, tiers) are **3D renders**, treated as assets, not icon-font glyphs.

## Known Gaps

- Color values are **sampled from compressed screen-recording frames** — the mint, coin gold and sale-red should be re-measured on a device before locking.
- Exact **serif typeface** and the monospace face are unconfirmed; substitutes listed above.
- Type sizes, radii and spacing are **inferred visually**, not measured from source.
- The **Shop** and **Card** tabs were only glimpsed; a full product-detail / checkout / card-management flow was not captured and is out of scope here.
- **Motion** (calibration read-in, trophy reveals, coin animation, Concierge streaming cadence) is described qualitatively, not timed.
- Redemption/checkout, coin-to-₹ conversion UI, and partner-voucher screens are implied by the model but not visible in footage.
- The app iterates frequently (release notes: "a whole new us. new colours, fresh look") — this reflects the specific build captured 2026-08-10.
