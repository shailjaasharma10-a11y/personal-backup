# WorkPerks Employee App
## Visual system and screen prompts — v7

Standalone design system. No Bajaj Design System dependency.

Dark canvas, Satoshi variable, single accent, tint-based depth.
References: Revolut benefits, Ultrahuman X Benefits Store.

---

# PART ONE · THE TOKEN SET

Paste this block at the top of any generation session. Every screen block below assumes it.

```
SYSTEM — WorkPerks

Font: Satoshi variable — no other typeface
Numerals: tabular lining figures
Platform: Mobile, 375px wide

SURFACES — depth is tint, never shadow
Canvas            #0A0A0B
Raised            #141417   cards, tiles, list surfaces
Floating          #1C1C20   sheets, sticky bars, overlays
Recessed          #08080A   inputs, tracks, disabled surfaces
Hairline          rgba(255,255,255,0.08)   dividers only

TEXT
Primary           #FFFFFF
Secondary         rgba(255,255,255,0.64)
Muted             rgba(255,255,255,0.40)
Disabled          rgba(255,255,255,0.24)
Inverse           #0A0A0B   on light fills

ACCENT — one only
Accent            #5CE28E   interaction, active state, covered
Accent tint       rgba(92,226,142,0.16)   gradient card fills
Caution           #F5C451   deadlines only
Error             #FF6B6B   failures only

ACTIONS
Primary button    #FFFFFF fill, #0A0A0B text, full pill
Secondary button  transparent, 1px rgba(255,255,255,0.16), white text
Tertiary          text only, #5CE28E

RADIUS
Cards, tiles      16px
Sheets            20px top corners only
Buttons           full pill (9999px)
Tags, chips       full pill (9999px)
Inputs            12px
Images in cards   16px, shared edges only

TYPE SCALE
Hero              32px / 600 / -0.02em / line-height 1.2
Screen title      28px / 600 / -0.01em
Card title        18px / 600
Body              16px / 400 / line-height 1.5
Support           14px / 400
Eyebrow           12px / 700 / UPPERCASE / +0.08em
Meta              12px / 400

SPACING
Screen margin     20px
Section gap       32px
Card padding      20px
Card gap          12px
Touch target      44px minimum

HARD RULES — every screen
- No shadows anywhere. Depth is tint difference only
- No borders on cards or tiles. Hairlines only as list dividers
- Gradient only three ways: image scrim, tinted card fill,
  product vignette. Never a button fill or screen background
- Glass only two places: sticky action bar, tags overlaid on
  imagery. Never on cards, tiles or the app bar
- Photography and 3D render only. No flat vector illustration
- Maximum 3 type sizes per screen, excluding eyebrow
- Horizontal rows always show a partial next item
- Maximum 3 primary elements above the fold
- No promotional patterns: no strike-through, no % off, no
  countdowns, no "new" or "popular" tags
- Banned words: wallet, balance, points, redeem, offers,
  discount, claim, reimbursement, top up
```

---

# PART TWO · SCREEN PROMPTS

## 01 — Sign in

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Sign in
PURPOSE: Sign in with an existing work account. No new password.

LAYOUT
- No app bar
- Product photography or abstract render occupying the top 45%
  of the screen, bled to all edges
- Vertical gradient scrim over it, transparent at 40% height to
  #0A0A0B fully opaque at 100%, so the image dissolves into
  the canvas
- Content sits in the opaque lower half, 20px margin

SECTION 1: Brand
- WorkPerks wordmark, 24px height, #FFFFFF
- "for Hexaware employees", Satoshi 14px/400
  rgba(255,255,255,0.64), 8px gap

SECTION 2: Statement — 48px above the action
- "Your benefits at Hexaware, in one place"
  Satoshi 32px/600, -0.02em, line-height 1.2, #FFFFFF,
  max 2 lines

SECTION 3: Action
- Primary: "Continue with your Hexaware account"
  #FFFFFF fill, #0A0A0B text, Satoshi 16px/500,
  height 52px, full pill, full width
- Helper, 16px gap: "You don't need a new password. This uses
  your work login." Satoshi 12px/400 rgba(255,255,255,0.40),
  centred
- Text link, 24px gap: "Having trouble signing in"
  Satoshi 14px/400 #5CE28E, centred

RULES
- No email field, no password field, no account creation
- Image dissolves via scrim — no hard edge, no frame
- No shadows

STATE: Default
```

---

## 02 — Consent

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Consent
PURPOSE: Explain what data is used, and state what the employer
can and cannot see.

APP BAR — 56px, transparent, 20px padding
- Centre: "Before we start", Satoshi 16px/500 #FFFFFF

SECTION 1: Title
- "What we use, and what Hexaware sees"
  Satoshi 28px/600, -0.01em, #FFFFFF, 32px bottom margin

SECTION 2: Three consent rows
Each row: 20px vertical padding, 1px bottom hairline
rgba(255,255,255,0.08)
- Title: Satoshi 16px/500 #FFFFFF
- Description: Satoshi 14px/400 rgba(255,255,255,0.64),
  6px gap, line-height 1.5
- Toggle at right: track #08080A off / #5CE28E on,
  knob #FFFFFF, 44px touch target

Row 1 — "Read your details from Hexaware" — REQUIRED
  "Who you are and what's been set aside for you. Without this
  the app can't show you anything."
  Toggle on and non-interactive. Small tag "REQUIRED",
  Satoshi 10px/700 rgba(255,255,255,0.40), UPPERCASE
Row 2 — "Personalise what you see"
  "Use your role, location and past bookings to decide what to
  show first."
Row 3 — "Send you notifications"
  "Tell you before a deadline, when an order changes, and when
  something is due to renew."

SECTION 3: Privacy statement — the most important block
- Container: raised #141417, radius 16px, padding 20px
- Soft diagonal gradient overlay: rgba(92,226,142,0.16) at
  top-left fading to transparent at bottom-right
- Icon 20px #5CE28E, top left
- "Hexaware can see that you used a benefit and how much of an
  allowance is left. Hexaware cannot see which doctor, which
  therapist, or which gym."
  Satoshi 16px/500 #FFFFFF, line-height 1.5, 12px below icon

STICKY BAR — fixed, 88px, floating #1C1C20 with heavy
background blur, 1px top hairline rgba(255,255,255,0.08)
- Button: "Agree and continue", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width

RULES
- The privacy statement is never collapsed or truncated
- The tinted gradient appears on this card only — one per screen
- No shadows, no borders on the card

STATE: Default, optional toggles on
```

---

## ONB — Onboarding, three screens

**Placement.** Between 02 Consent and 03 Home. Shown once, on first run only.

**Why these exist.** Every other rule in this system resists onboarding, and correctly — feature tours are noise. These three are different. They explain a *model* the interface cannot teach on its own: that money reaches a service in five different ways, and that nothing here is a claim. An employee who does not understand the difference between "Hexaware pays" and "money you set aside" will misread the cover line on every screen. Say it once, before anything is at stake, then never again.

**Rules for the set:**
- **HARD — three screens maximum.** No screen is added later without one being removed
- **HARD — no feature demonstration.** No screenshots of the app, no "swipe to browse", no pointing at UI
- Skip is always visible and goes straight to Home
- Progress is three small dots, not a bar
- Shown once. Reachable afterwards only from Me → How this works
- Each screen is one 3D rendered object, one headline, one short body, one action

---

### ONB-1 — What this is

```
Design a mobile onboarding screen for WorkPerks, a corporate
employee benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Onboarding 1 of 3 — What this is
PURPOSE: Establish that these are benefits the employer
arranged, not a shopping app the employee installed.

LAYOUT
- Top bar 56px, transparent
  - Right: "Skip", Satoshi 14px/400 rgba(255,255,255,0.40),
    44px touch target
- Content 20px margin

SECTION 1: Object — occupies the top 45% of the screen
- A single 3D rendered object, 180px, centred, softly lit from
  one side, sitting on nothing
- Radial vignette behind it in rgba(255,255,255,0.06),
  brightest at the object, dissolving into the canvas
- Subject: an abstract layered form suggesting things being
  arranged and set aside. Single material, matte, no branding

SECTION 2: Statement
- Eyebrow: "WHAT THIS IS", Satoshi 12px/700 #5CE28E,
  UPPERCASE, +0.08em
- Headline: "Benefits Hexaware set up for you"
  Satoshi 32px/600, -0.02em, line-height 1.2, #FFFFFF,
  16px gap
- Body: "Not a shopping app. These are services your company
  has arranged, and in most cases already paid for."
  Satoshi 16px/400 rgba(255,255,255,0.64), line-height 1.5,
  16px gap

STICKY BOTTOM — 104px, transparent, 20px padding
- Progress: three dots 6px, 8px gap, centred, 20px above the
  button. Active #FFFFFF, inactive rgba(255,255,255,0.24)
- Button: "Next", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width

RULES
- One object, one headline, one body, one action — nothing else
- No screenshots of the app, no UI shown
- No flat vector illustration — 3D render only
- No shadows

STATE: Step 1 of 3
```

---

### ONB-2 — Where the money comes from

```
Design a mobile onboarding screen for WorkPerks, a corporate
employee benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Onboarding 2 of 3 — Where the money comes from
PURPOSE: Explain the three ways a service gets paid for. This
is the single most important thing the employee needs to
understand.

LAYOUT
- Top bar 56px, "Skip" at right
- Content 20px margin

SECTION 1: Statement — no object on this screen
- Eyebrow: "HOW IT'S PAID FOR", Satoshi 12px/700 #5CE28E,
  UPPERCASE, +0.08em
- Headline: "Three ways something gets paid for"
  Satoshi 32px/600, -0.02em, line-height 1.2, #FFFFFF
- 40px bottom margin

SECTION 2: Three rows — the content of this screen
Each row: raised #141417, radius 16px, padding 20px, 12px gap,
NO BORDER

Row 1 — carries a soft diagonal gradient overlay,
rgba(92,226,142,0.16) top-left fading to transparent
  - Small tag: "COVERED BY HEXAWARE", Satoshi 10px/700 #5CE28E,
    UPPERCASE, +0.08em
  - Title: "Hexaware pays", Satoshi 18px/600 #FFFFFF, 8px gap
  - Body: "Covered in full. Nothing comes out of your salary."
    Satoshi 14px/400 rgba(255,255,255,0.64), 6px gap

Row 2 — flat raised surface, no gradient
  - Tag: "FROM WHAT YOU SET ASIDE", Satoshi 10px/700
    rgba(255,255,255,0.64), UPPERCASE, +0.08em
  - Title: "Money you set aside", Satoshi 18px/600 #FFFFFF
  - Body: "Part of your own salary you allocated before tax,
    back in April. It's yours, and it has a deadline."
    Satoshi 14px/400 rgba(255,255,255,0.64)

Row 3 — flat raised surface
  - Tag: "YOUR CORPORATE RATE", Satoshi 10px/700
    rgba(255,255,255,0.64), UPPERCASE, +0.08em
  - Title: "A cheaper rate", Satoshi 18px/600 #FFFFFF
  - Body: "You pay, but at a price negotiated for Hexaware
    employees." Satoshi 14px/400 rgba(255,255,255,0.64)

SECTION 3: Closing line
- "Every service tells you which of these applies, before you
  do anything." Satoshi 14px/400 rgba(255,255,255,0.40),
  line-height 1.5, 24px above the sticky bar

STICKY BOTTOM — 104px, transparent
- Progress dots, second active
- Button: "Next", #FFFFFF fill, #0A0A0B text, 52px, full pill

RULES
- Only row 1 carries the tinted gradient — one per screen
- No monetary values anywhere on this screen
- No "wallet", "balance", "points" or "claim"
- The three rows use the same wording as the cover lines the
  employee will meet later — this is a glossary, not a pitch
- No shadows

STATE: Step 2 of 3
```

---

### ONB-3 — How it works

```
Design a mobile onboarding screen for WorkPerks, a corporate
employee benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Onboarding 3 of 3 — How it works
PURPOSE: Establish that nothing here is a claim. No bills, no
receipts, no waiting for money back.

LAYOUT
- Top bar 56px, "Skip" at right
- Content 20px margin

SECTION 1: Object — top 35% of the screen
- A single 3D rendered object, 150px, centred, softly lit,
  radial vignette behind it
- Subject: an abstract form suggesting a pass or a key. Single
  material, matte

SECTION 2: Statement
- Eyebrow: "HOW IT WORKS", Satoshi 12px/700 #5CE28E, UPPERCASE,
  +0.08em
- Headline: "No bills. No claims. No waiting."
  Satoshi 32px/600, -0.02em, line-height 1.2, #FFFFFF
- 32px bottom margin

SECTION 3: Three steps
Vertical list on the canvas, no cards.
Each row 64px, 1px bottom hairline rgba(255,255,255,0.08)
- Step number in a 28px circle at left, 1px
  rgba(255,255,255,0.24) border, Satoshi 13px/500
  rgba(255,255,255,0.64)
- Text: Satoshi 16px/400 #FFFFFF, 16px from the circle

1. "Pick what you want to use"
2. "Book or subscribe here, in a couple of taps"
3. "Walk in and show your pass"

SECTION 4: Closing line
- Container: raised #141417, radius 16px, padding 20px
- "You never upload a receipt, and you never wait for a refund."
  Satoshi 16px/500 #FFFFFF, line-height 1.5

STICKY BOTTOM — 104px, transparent
- Progress dots, third active
- Button: "Show me what I have", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width

RULES
- Three steps maximum — no fourth step is added
- No screenshots of the app
- The closing line is the most important sentence in the set
  and is never shortened
- No shadows

STATE: Step 3 of 3, final
```

---

### ONB-4 — How this works, from Me

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: How this works
PURPOSE: The permanent, re-readable version of onboarding.
Reached from Me. Employees return after months and have
forgotten.

APP BAR — 56px, back arrow 24px #FFFFFF, "How this works"
Satoshi 16px/500 #FFFFFF centred

SECTION 1: Where the money comes from
- Header: "WHERE THE MONEY COMES FROM", Satoshi 12px/700
  #5CE28E, UPPERCASE, +0.08em
- The same three rows as ONB-2, identical wording, identical
  treatment

SECTION 2: How it works
- Header: "HOW IT WORKS", Satoshi 12px/700 #5CE28E, UPPERCASE
- The same three numbered steps as ONB-3
- The same closing line on a raised container

SECTION 3: Dates that matter
- Header: "DATES THAT MATTER", Satoshi 12px/700 #5CE28E,
  UPPERCASE
- Two rows, 64px, 1px bottom hairline
  - "Money you set aside ends" / "31 March"
  - "Next chance to set money aside" / "January"
  Label Satoshi 16px/400 rgba(255,255,255,0.64) left,
  value Satoshi 16px/500 #FFFFFF right

SECTION 4: What Hexaware can see
- Container: raised #141417, radius 16px, padding 20px
- Icon 20px #5CE28E
- "Hexaware can see that you used a benefit and how much of an
  allowance is left. Hexaware cannot see which doctor, which
  therapist, or which gym."
  Satoshi 16px/500 #FFFFFF, line-height 1.5

RULES
- This screen is scrollable and complete — it is the reference,
  not a summary
- No onboarding progress, no skip, no "next"
- Wording is identical to the onboarding screens, so an
  employee re-reading recognises it
- No shadows

STATE: Default
```

---

## 03 — Home, default

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.
Numerals: tabular.

SCREEN: Home
PURPOSE: Show an employee the services their employer has
arranged, and let them act on one now.

IDENTITY BAR — 56px, transparent over the hero image,
20px padding
- Left: Hexaware logo 24px + "Hexaware", Satoshi 14px/500
  #FFFFFF
- Below: "Employee benefits", Satoshi 10px/400
  rgba(255,255,255,0.64)
- Right: avatar 32px circular, initials on #1C1C20,
  Satoshi 12px/500 rgba(255,255,255,0.64)

HERO — full bleed, occupying the top 55% of the screen
- Photography of a gym or wellness space, bled to all edges,
  starting behind the identity bar
- Vertical gradient scrim, transparent at 45% height to
  #0A0A0B fully opaque at 100%
- Content sits in the opaque lower portion, 20px margin.
  Exactly 4 elements:
  1. Eyebrow: "AVAILABLE TO YOU", Satoshi 12px/700 #5CE28E,
     UPPERCASE, +0.08em
  2. Headline: "Gym memberships, doctor consultations and
     eye tests", Satoshi 32px/600, -0.02em, line-height 1.2,
     #FFFFFF, max 3 lines
  3. Support: "Arranged and paid for by Hexaware",
     Satoshi 14px/400 rgba(255,255,255,0.64)
  4. Button: "See what's included", #FFFFFF fill, #0A0A0B text,
     Satoshi 16px/500, 52px, full pill, full width

EMPLOYEE STRIP — raised #141417, radius 16px, padding 16px 20px,
20px margin, 24px below hero
- "Shailja Sharma · Employee ID 48213", Satoshi 14px/500 #FFFFFF
- "Senior Engineer · Pune · Benefits year ends 31 March"
  Satoshi 12px/400 rgba(255,255,255,0.40), 4px gap

CHIP ROW — horizontal scroll, 36px height, full pill, gap 8px,
20px left margin, partial chip visible at right edge
- Default: transparent, 1px rgba(255,255,255,0.16),
  Satoshi 13px/500 rgba(255,255,255,0.64)
- Active: #FFFFFF fill, #0A0A0B text
- Labels: "Fitness", "Health", "Learning", "Family", "Devices"

SECTION: Ready for you — 32px above
- Header: "READY FOR YOU", Satoshi 12px/700 #5CE28E, UPPERCASE,
  +0.08em
- 3 cards, full width, raised #141417, radius 16px, NO BORDER,
  NO SHADOW, padding 20px, 12px gap
  - Image 16:9 at top, radius 16px top corners only, bled to
    card edges
  - Tag: "FITNESS", Satoshi 10px/700 rgba(255,255,255,0.40),
    UPPERCASE, +0.08em
  - Title: "Gym memberships", Satoshi 18px/600 #FFFFFF
  - Cover line: "Covered by Hexaware", Satoshi 14px/400 #5CE28E
  - Providers: "Cult.fit, Anytime Fitness and 6 more near you",
    Satoshi 12px/400 rgba(255,255,255,0.40)
  - CTA: "View", secondary style — transparent,
    1px rgba(255,255,255,0.16), #FFFFFF text, Satoshi 14px/500,
    44px, full pill

SECTION: Browse
- Full-width row, 64px, 1px top hairline
  rgba(255,255,255,0.08)
- "Browse all benefits", Satoshi 16px/500 #FFFFFF
- Chevron right 20px rgba(255,255,255,0.40)

BOTTOM NAV — 64px, floating #1C1C20 with background blur,
1px top hairline
- 3 tabs: Today, Benefits, Me
- Active: icon and label #FFFFFF. Inactive:
  rgba(255,255,255,0.40)
- Labels Satoshi 10px/500

RULES
- NO monetary value anywhere on this screen — not in the hero,
  not on chips, not on cards
- The hero holds exactly 4 elements, nothing else
- Cards have no borders — separation is tint against the canvas
- Chip row shows a partial chip at the right edge
- Photography only, never flat vector illustration
- No shadows

STATE: Default — employer-funded services available
```

---

## 04 — Home, nothing set aside

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Home — nothing set aside
PURPOSE: Be honest with an employee who didn't set money aside
and whose employer funds little, while giving two real actions.

IDENTITY BAR — as Home default

HERO — no photography. A single 3D rendered object, 160px,
centred in the upper area, softly lit from one side, with a
radial vignette behind it dissolving into the canvas
- Eyebrow: "THIS YEAR", Satoshi 12px/700
  rgba(255,255,255,0.40), UPPERCASE, +0.08em
- Headline: "There isn't much here for you this year"
  Satoshi 32px/600, -0.02em, #FFFFFF
- Support: "You didn't set money aside, and Hexaware doesn't
  fund these directly yet. The next window opens in January."
  Satoshi 14px/400 rgba(255,255,255,0.64), line-height 1.5
- Primary: "Remind me in January", #FFFFFF fill, #0A0A0B text,
  52px, full pill, full width
- Secondary, 12px gap: "Tell Hexaware what you want",
  transparent, 1px rgba(255,255,255,0.16), #FFFFFF text,
  52px, full pill

EMPLOYEE STRIP — as Home default

SECTION: Still available
- Header: "STILL AVAILABLE", Satoshi 12px/700
  rgba(255,255,255,0.40), UPPERCASE
- 1 card only, same spec as Home default

BOTTOM NAV — as Home default

RULES
- Do NOT pad this screen with categories that contain nothing
- No apology, no blame, no "you missed out"
- Both actions are real and lead somewhere
- The accent colour does not appear on this screen — there is
  nothing active to mark
- 3D render only, never flat illustration

STATE: Empty — nothing set aside, employer funds nothing
```

---

## 05 — Category index

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Benefits — category index
PURPOSE: Show all ten categories with an honest count of what's
in each.

IDENTITY BAR — 56px, Hexaware logo + name, transparent

SECTION 1: Title
- "Your benefits", Satoshi 28px/600, -0.01em, #FFFFFF
- "Everything Hexaware has arranged, by category"
  Satoshi 14px/400 rgba(255,255,255,0.64), 6px gap
- 32px bottom margin

SECTION 2: Category grid
- Two columns, 12px gutter, 20px screen margin, 12px row gap
- Tile: raised #141417, radius 16px, NO BORDER, NO SHADOW,
  padding 20px, aspect ratio roughly 1:1
- 3D rendered object 56px at top, soft single-side lighting,
  soft contact shadow beneath the object only, sitting directly
  on the tile surface with no container
- Name: Satoshi 16px/600 #FFFFFF, 16px gap below object
- Status: Satoshi 12px/400 rgba(255,255,255,0.40), 4px gap

Ten tiles in this order:
1. Fitness & Movement — "3 services included"
2. Health & Clinical — "2 services included"
3. Mind & Wellbeing — "Not part of your benefits"
4. Food & Nutrition — "1 service included"
5. Family & Care — "1 service included"
6. Learning & Growth — "Being set up"
7. Devices & Connectivity — "1 service included"
8. Travel & Time Off — "Being set up"
9. Relocation & Housing — "Not part of your benefits"
10. Experiences & Community — "Being set up"

TILE STATES
- Has services: full emphasis, surface #141417
- Not part of your benefits / Being set up: surface flattened
  toward canvas (#0E0E10), name rgba(255,255,255,0.40),
  status rgba(255,255,255,0.24), 3D object at 40% opacity

BOTTOM NAV — Benefits active

RULES
- No tile hidden, no tile disabled — all tappable
- NO monetary value on any tile
- NO promotional badges, no "new", no "popular"
- 3D rendered objects, never flat vector icons
- No shadows, no borders — depth is tint difference only

STATE: Default — mixed availability
```

---

## 06 — Category page

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Fitness & Movement — category page
PURPOSE: Explain what's in this category before offering
anything, then group services by who pays.

APP BAR — 56px, transparent, back arrow 24px #FFFFFF at left,
"Fitness & Movement" Satoshi 16px/500 #FFFFFF centred

SECTION 1: Purpose
- "Fitness & Movement", Satoshi 28px/600, -0.01em, #FFFFFF
- "Gyms, studio classes, and the tools to track your training"
  Satoshi 16px/400 rgba(255,255,255,0.64), line-height 1.5
- 32px bottom margin

SECTION 2: What's included — orientation only, no cards
- Header: "WHAT'S INCLUDED", Satoshi 12px/700 #5CE28E,
  UPPERCASE, +0.08em
- Plain list on the canvas. Each row 56px, 1px bottom hairline
  rgba(255,255,255,0.08)
  - Name: Satoshi 16px/400 #FFFFFF
  - Chevron right 20px rgba(255,255,255,0.40)
- Rows: "Gym memberships", "Studio classes",
  "Fitness tracking apps"
- NO prices, NO buttons, NO badges in this block

SECTION 3: Grouped services
Three groups in this fixed order. Group header:
Satoshi 12px/700, UPPERCASE, +0.08em, 32px above each

GROUP 1 — "COVERED BY HEXAWARE" in #5CE28E
  2 cards. Each carries a soft diagonal gradient overlay,
  rgba(92,226,142,0.16) at top-left fading to transparent at
  bottom-right. Cover line in #5CE28E.

GROUP 2 — "YOUR CORPORATE RATE" in rgba(255,255,255,0.40)
  1 card, flat raised surface, no gradient.
  Cover line "Your corporate rate" in rgba(255,255,255,0.64)

GROUP 3 — "NOT PART OF YOUR BENEFITS YET" in
rgba(255,255,255,0.40)
  1 card, surface flattened to #0E0E10, image at 40% opacity,
  title rgba(255,255,255,0.40)
  CTA: "Ask Hexaware for this"

CARD SPEC
- Full width, radius 16px, NO BORDER, NO SHADOW, padding 20px
- Image 16:9 at top, radius 16px top corners only
- Title: Satoshi 18px/600 #FFFFFF
- Cover line: Satoshi 14px/400
- Providers: Satoshi 12px/400 rgba(255,255,255,0.40)
- CTA: "View", transparent, 1px rgba(255,255,255,0.16),
  #FFFFFF, 44px, full pill

RULES
- The "What's included" list carries no prices, no buttons,
  no action verbs
- NO monetary values anywhere on this screen
- Group order is fixed and never re-sorted
- Only Group 1 carries the tinted gradient — one group
  per screen
- No shadows, no borders

STATE: Default
```

---

## 07 — Service detail, covered

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.
Numerals: tabular.

SCREEN: Gym memberships — service detail
PURPOSE: Explain one service fully, including what is not
included, and offer the single action.

TOP IMAGE — full bleed, occupying the top 40% of the screen
- Photography of a gym interior, bled to all edges, no radius
- Vertical gradient scrim, transparent at 45% height to
  #0A0A0B fully opaque at 100%
- Back arrow 24px #FFFFFF, top left, 20px inset, sitting on a
  circular glass surface: rgba(255,255,255,0.12) with
  background blur, 40px diameter

SECTION 1: Name and pitch
- "Gym memberships", Satoshi 32px/600, -0.02em, #FFFFFF
- "A full year at a gym near you, paid up front by Hexaware.
  No bills, no reimbursement."
  Satoshi 16px/400 rgba(255,255,255,0.64), line-height 1.5

SECTION 2: Cover line
- Container: raised #141417, radius 16px, padding 20px
- Soft diagonal gradient: rgba(92,226,142,0.16) top-left
  fading to transparent bottom-right
- Icon 20px #5CE28E at left
- "Covered by Hexaware", Satoshi 18px/500 #FFFFFF

SECTION 3: What you can choose from
- Header: "WHAT YOU CAN CHOOSE FROM", Satoshi 12px/700 #5CE28E,
  UPPERCASE, +0.08em
- Horizontal row of provider logos, 56px, on raised #141417
  circles, 12px gap, partial logo visible at right edge
- Below: "8 branches near Baner, Pune", Satoshi 14px/400
  rgba(255,255,255,0.64)

SECTION 4: What's included
- Header: "WHAT'S INCLUDED", Satoshi 12px/700 #5CE28E, UPPERCASE
- Rows 48px, checkmark icon 18px #5CE28E at left,
  Satoshi 16px/400 #FFFFFF
- "Full year membership", "All group classes",
  "Locker access during visits"

SECTION 5: What's NOT included — NEVER collapsed
- Header: "WHAT'S NOT INCLUDED", Satoshi 12px/700
  rgba(255,255,255,0.40), UPPERCASE, +0.08em
- Rows 48px, dash icon 18px rgba(255,255,255,0.24) at left,
  Satoshi 16px/400 rgba(255,255,255,0.64)
- "Joining fee, charged by the gym"
- "Personal training, billed separately"
- "Locker rental beyond visit hours"

SECTION 6: Who provides it
- Provider names and logos, Satoshi 14px/400
  rgba(255,255,255,0.64)

SECTION 7: Hexaware's policy
- Collapsed accordion row, 64px, 1px top hairline
- "Hexaware's policy", Satoshi 16px/400 #FFFFFF,
  chevron down 20px rgba(255,255,255,0.40)

STICKY BAR — fixed, 88px, floating #1C1C20 at 80% opacity with
heavy background blur, 1px top hairline rgba(255,255,255,0.08)
- Cost line above button: "No cost to you", Satoshi 12px/400
  rgba(255,255,255,0.64)
- Button: "Subscribe", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width

RULES
- "What's not included" is fully visible, never behind a tap
- The sticky bar is present from first paint, not revealed
  on scroll
- The action verb "Subscribe" appears only on this button
- Image dissolves via scrim — no hard edge, no frame
- Glass appears twice only: the back arrow and the sticky bar
- No shadows

STATE: Available — covered by employer
```

---

## 08 — Service detail, nothing set aside

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Books & periodicals — service detail, not set aside
PURPOSE: Explain a service the employee can't use this year,
without making it look like an error or their fault.

TOP IMAGE — full bleed, top 40%, at 45% opacity,
gradient scrim to #0A0A0B at base
- Back arrow on a glass circle, as in screen 07

SECTION 1: Name and pitch
- "Books & periodicals", Satoshi 32px/600, -0.02em, #FFFFFF
- Pitch, Satoshi 16px/400 rgba(255,255,255,0.64)

SECTION 2: Status block — replaces the cover line
- Container: raised #141417, radius 16px, padding 20px
- NO gradient overlay — this is not an active benefit
- Icon 20px #F5C451 at left
- Title: "You didn't set money aside for this",
  Satoshi 18px/500 #FFFFFF
- Body: "The next window to set money aside opens in January.
  This becomes available from April."
  Satoshi 14px/400 rgba(255,255,255,0.64), 8px gap,
  line-height 1.5

SECTIONS 3–6: What's included, what's not included, providers —
same structure as screen 07, all text one emphasis step lower:
titles rgba(255,255,255,0.64), body rgba(255,255,255,0.40)

STICKY BAR — 88px, floating #1C1C20 with blur
- Button: "Remind me in January", SECONDARY style — transparent,
  1px rgba(255,255,255,0.16), #FFFFFF text, 52px, full pill

RULES
- This is NOT an error — no red, no warning icon, no error
  styling
- Caution #F5C451 appears once, on the status icon only
- The accent #5CE28E does not appear anywhere on this screen
- The service is still fully described — the employee can see
  what they'd get
- No blame language

STATE: Unavailable — not set aside this cycle
```

---

## 09 — Provider picker, bottom sheet

```
Design a mobile bottom sheet for WorkPerks, a corporate
employee benefits app. Dark, premium.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Choose a gym — bottom sheet
PURPOSE: Pick a provider and branch without leaving the
service page.

SHEET
- Rises from bottom edge, height 75% of screen
- Floating #1C1C20, radius 20px top corners only
- Scrim behind: rgba(0,0,0,0.6)
- Drag handle: 36px wide, 4px tall, full pill,
  rgba(255,255,255,0.24), centred, 12px from top

HEADER — 20px padding, 1px bottom hairline
rgba(255,255,255,0.08)
- "Choose a gym", Satoshi 20px/600 #FFFFFF
- Close icon 24px rgba(255,255,255,0.64) at right,
  44px touch target

LIST — scrollable
Each row: 80px, 20px padding, 1px bottom hairline
rgba(255,255,255,0.08)
- Provider logo 44px at left, radius 12px, on #141417
- Name: "Cult.fit — Baner", Satoshi 16px/500 #FFFFFF
- Distance: "1.2 km from your office", Satoshi 12px/400
  rgba(255,255,255,0.40)
- Radio at right, 22px. Unselected 2px
  rgba(255,255,255,0.24). Selected #5CE28E filled with
  #0A0A0B checkmark
- Selected row surface lifts to #141417

STICKY SHEET FOOTER — 88px, floating #1C1C20, 1px top hairline
- Button: "Choose this gym", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width
- Disabled: rgba(255,255,255,0.16) fill,
  rgba(255,255,255,0.40) text

RULES
- This is a sheet, never a full page
- Dismissible three ways: close icon, downward drag, scrim tap
- The footer button sits in the same position as the underlying
  screen's action
- No search field — the list is under 15 items
- No shadows

STATE: Default, nothing selected
```

---

## 10 — Before you commit

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.
Numerals: tabular.

SCREEN: Before you commit — gym membership
PURPOSE: Show everything needed in order not to regret this,
above the button.

APP BAR — 56px, back arrow 24px #FFFFFF,
"Check and confirm" Satoshi 16px/500 #FFFFFF centred

SECTION 1: What you chose
- Container: raised #141417, radius 16px, padding 20px
- Soft diagonal gradient rgba(92,226,142,0.16) top-left to
  transparent
- Provider logo 48px, radius 12px
- "Cult.fit — Baner", Satoshi 20px/600 #FFFFFF, 12px gap
- "Full year, starting 20 August", Satoshi 14px/400
  rgba(255,255,255,0.64)

SECTION 2: What's not included — restated, never a link
- Header: "WHAT'S NOT INCLUDED", Satoshi 12px/700
  rgba(255,255,255,0.40), UPPERCASE, +0.08em
- Rows, dash icon 18px rgba(255,255,255,0.24),
  Satoshi 14px/400 rgba(255,255,255,0.64)
- "Joining fee, charged by the gym at your first visit"
- "Personal training, billed separately"

SECTION 3: What it costs you
- Row 56px, 1px bottom hairline: "What you pay" left
  Satoshi 16px/400 rgba(255,255,255,0.64), "Nothing" right
  Satoshi 16px/500 #FFFFFF
- Row 56px: "Covered by Hexaware" left, "₹24,000" right
  Satoshi 16px/400 rgba(255,255,255,0.64)

SECTION 4: What this uses up — REQUIRED, never omitted
- Container: raised #141417, radius 16px, padding 20px
- 1px left edge accent, 3px wide, #F5C451, full height
- Icon 20px #F5C451 at left
- "This uses your full gym benefit. You won't be able to book
  studio classes until April."
  Satoshi 16px/500 #FFFFFF, line-height 1.5

SECTION 5: Term
- "Annual term. The corporate rate is only available annually,
  not monthly." Satoshi 14px/400 rgba(255,255,255,0.64)

STICKY BAR — 88px, floating #1C1C20 with heavy blur,
1px top hairline
- Cost line: "No cost to you", Satoshi 12px/400
  rgba(255,255,255,0.64)
- Button: "Confirm membership", #FFFFFF fill, #0A0A0B text,
  Satoshi 16px/500, 52px, full pill, full width

RULES
- Section 4 is mandatory and never collapsed — it warns the
  employee that another benefit becomes unavailable
- Exclusions are restated here, not linked
- Caution #F5C451 used in section 4 only
- No shadows

STATE: Default, ready to confirm
```

---

## 11 — Confirmed

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Membership active
PURPOSE: Confirm in the archetype's own words, and give the one
thing to do next.

LAYOUT — no app bar, content starts 80px from top

SECTION 1: Confirmation
- Checkmark icon 56px #5CE28E, centred, with a soft radial
  vignette behind it in rgba(92,226,142,0.16) dissolving
  into the canvas
- "Your membership is active", Satoshi 32px/600, -0.02em,
  #FFFFFF, centred, 32px gap
- "Cult.fit Baner, until 19 August 2027", Satoshi 16px/400
  rgba(255,255,255,0.64), centred

SECTION 2: What happens next
- Container: raised #141417, radius 16px, padding 20px,
  40px gap above
- Header: "WHAT HAPPENS NEXT", Satoshi 12px/700 #5CE28E,
  UPPERCASE, +0.08em
- Numbered rows, Satoshi 16px/400 #FFFFFF, line-height 1.6,
  number in rgba(255,255,255,0.40)
  1. "Show your pass at the front desk on your first visit"
  2. "Cult.fit will register you as a corporate member"
  3. "Pay the joining fee directly to the gym"

SECTION 3: Notification opt-in — asked here, not at first run
- Row 64px, 1px top hairline rgba(255,255,255,0.08)
- "Tell me when this changes", Satoshi 16px/400 #FFFFFF
- Toggle at right, track #08080A off / #5CE28E on

STICKY BAR — 88px, floating #1C1C20
- Primary: "Show my pass", #FFFFFF fill, #0A0A0B text, 52px,
  full pill, full width
- Text link, 16px gap: "Back to home", Satoshi 14px/400
  rgba(255,255,255,0.64), centred

RULES
- The headline says "Your membership is active" — never
  "Confirmed" alone
- The checkmark draws once over 400ms and does not repeat
- No confetti, no celebratory animation
- The joining fee is named again here
- No shadows

STATE: Success
```

---

## 12 — Order detail

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.
Numerals: tabular.

SCREEN: Order detail — gym membership
PURPOSE: Show status as a timeline, what it used, and the
actions available.

APP BAR — 56px, back arrow 24px #FFFFFF, "Your membership"
Satoshi 16px/500 #FFFFFF centred

SECTION 1: Summary
- Provider logo 56px, radius 16px, on #141417
- "Cult.fit — Baner", Satoshi 20px/600 #FFFFFF, 16px gap
- "Active until 19 August 2027", Satoshi 14px/400
  rgba(255,255,255,0.64)
- Status tag: "ACTIVE", Satoshi 10px/700 #0A0A0B, UPPERCASE,
  +0.08em, #5CE28E fill, full pill, padding 6px 12px

SECTION 2: Timeline
- Vertical timeline, 28px left inset, 32px above
- Node 12px circle. Complete: #5CE28E filled. Current: 2px
  #5CE28E outline with #0A0A0B centre. Future:
  rgba(255,255,255,0.24) filled
- Connector 2px vertical: #5CE28E complete,
  rgba(255,255,255,0.08) future
- Label: Satoshi 16px/500 #FFFFFF
- Date: Satoshi 12px/400 rgba(255,255,255,0.40)
Nodes: "Confirmed · 12 Aug" · "Registered at the gym · 14 Aug" ·
"Active · until 19 Aug 2027" · "Renews · Aug 2027"

SECTION 3: What this used
- Container: raised #141417, radius 16px, padding 20px
- "₹24,000 from your gym benefit", Satoshi 18px/500 #FFFFFF
- "Your gym benefit for this year is now fully used",
  Satoshi 12px/400 rgba(255,255,255,0.40), 6px gap

SECTION 4: Provider contact
- Row 64px, 1px top hairline
- "Cult.fit Baner · 020 4567 8900", Satoshi 14px/400
  rgba(255,255,255,0.64)
- Phone icon 20px #5CE28E at right

STICKY BAR — 88px, floating #1C1C20
- Primary: "Show my pass", #FFFFFF fill, #0A0A0B text, 52px,
  full pill
- Text link: "Cancel this membership", Satoshi 14px/400
  #FF6B6B, centred

RULES
- Timeline, not a receipt
- The value used is always visible
- Cancel is a text link, never a button
- No shadows

STATE: Active
```

---

## 13 — Pass

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app.

Font: Satoshi variable. 375px wide.

SCREEN: Your pass
PURPOSE: The screen an employee holds up at a gym counter.
Readable offline and at arm's length.

IMPORTANT — this screen INVERTS to a light canvas so the QR
code scans reliably under any scanner. Background #FFFFFF.

LAYOUT — no app bar, close icon 24px #0A0A0B top right,
20px inset

SECTION 1: Employer context
- Hexaware logo 32px, centred
- "Corporate membership", Satoshi 12px/400 rgba(10,10,11,0.56),
  centred, 8px gap

SECTION 2: The pass — the largest block on screen
- Container: #0A0A0B, radius 20px, padding 28px, margin 20px
- QR code 200px, centred, on #FFFFFF, radius 12px,
  16px padding
- Code below: "WP-4821-3390", Satoshi 26px/600 #FFFFFF,
  centred, +0.05em, tabular figures, 20px gap
- Divider 1px rgba(255,255,255,0.16), 24px vertical margin
- "Shailja Sharma", Satoshi 20px/600 #FFFFFF, centred
- "Employee ID 48213", Satoshi 14px/400
  rgba(255,255,255,0.64), centred

SECTION 3: Where and when
- "Cult.fit — Baner", Satoshi 18px/500 #0A0A0B, centred
- "Valid until 19 August 2027", Satoshi 14px/400
  rgba(10,10,11,0.56), centred

SECTION 4: Offline marker
- Offline icon 16px + "Works without a connection"
  Satoshi 12px/400 rgba(10,10,11,0.40), centred

RULES
- Screen brightness increases automatically on open
- Fully readable with no network connection
- The code is large enough to read at arm's length
- Employer name visible so the front desk knows the corporate
  account
- No glass, no gradient, no blur on this screen — legibility
  beats style here

STATE: Active pass
```

---

## 14 — Me, your benefits

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.
Numerals: tabular.

SCREEN: Your benefits
PURPOSE: Show what's been set aside, used and remaining, one
benefit per line. Never summed.

APP BAR — 56px, back arrow 24px #FFFFFF, "Your benefits"
Satoshi 16px/500 #FFFFFF centred

SECTION 1: Context
- "Benefits year ends 31 March 2027", Satoshi 14px/400
  rgba(255,255,255,0.64), 32px bottom margin

SECTION 2: Benefit rows
Each: raised #141417, radius 16px, NO BORDER, padding 20px,
12px gap
- Name: Satoshi 18px/600 #FFFFFF
- Progress bar 6px, full pill, track #08080A, fill #5CE28E,
  16px above and below
- Two columns below the bar:
  Left "₹24,000 used", Satoshi 14px/400
  rgba(255,255,255,0.64)
  Right "₹0 left", Satoshi 14px/500 #FFFFFF
- Footer: "Ends 31 March", Satoshi 12px/400
  rgba(255,255,255,0.40), 8px gap

Rows:
1. "Gym & fitness" — ₹24,000 used, ₹0 left, bar 100% filled
2. "Books & periodicals" — no bar. Text "You didn't set money
   aside for this", Satoshi 14px/400 rgba(255,255,255,0.40).
   Surface flattened to #0E0E10
3. "Mobile handset" — same treatment as row 2

RULES
- NEVER show a total across benefits — no sum anywhere
- Each benefit is a separate, independent line
- A benefit with nothing set aside shows no progress bar
- Numerals cross-fade when they change, never count up
- No shadows, no borders

STATE: Default — one used, two not set aside
```

---

## 15 — Orders, empty

```
Design a mobile screen for WorkPerks, a corporate employee
benefits app. Dark, premium, editorial.

Font: Satoshi variable. Canvas #0A0A0B. 375px wide.

SCREEN: Your orders — empty
PURPOSE: The state most employees see at launch. Must not read
as an error.

APP BAR — 56px, "Your orders", Satoshi 16px/500 #FFFFFF centred

TABS — 52px, two tabs "Active" and "Past"
- Active: Satoshi 15px/500 #FFFFFF, 2px bottom indicator
  #FFFFFF
- Inactive: Satoshi 15px/400 rgba(255,255,255,0.40)
- 1px bottom hairline rgba(255,255,255,0.08)

EMPTY STATE — centred, 96px below tabs
- 3D rendered object 120px, softly lit from one side, with a
  radial vignette behind it dissolving into the canvas
- "Nothing here yet", Satoshi 20px/600 #FFFFFF, centred,
  32px gap
- "When you use a benefit it shows up here, with what to do
  next." Satoshi 14px/400 rgba(255,255,255,0.64), centred,
  max 2 lines, line-height 1.5
- Button: "See what's available", secondary — transparent,
  1px rgba(255,255,255,0.16), #FFFFFF text, Satoshi 16px/500,
  52px, full pill, width 220px, centred, 32px gap

BOTTOM NAV — 3 tabs, Me active

RULES
- This is not an error — no red, no warning icon, no apology
- 3D rendered object, never flat vector illustration
- One line of explanation, one action
- The accent colour does not appear — there is nothing active
- No shadows

STATE: Empty
```

---

# PART THREE · FLOW CONNECTIONS

```
01 Sign in → "Continue with your Hexaware account" → 02 Consent
02 Consent → "Agree and continue" → 03 Home
   02 Consent → if declaration window open → Set money aside

03 Home → "See what's included" → 06 Category page
03 Home → card "View" → 07 Service detail
03 Home → "Browse all benefits" → 05 Category index
03 Home → if nothing set aside → 04 Home empty variant

04 Home empty → "Tell Hexaware what you want" → request confirm
04 Home empty → "Remind me in January" → confirmation toast

05 Category index → tile → 06 Category page
06 Category page → included row → 07 Service detail
06 Category page → card "View" → 07 Service detail
06 Category page → if not set aside → 08 Service detail
   unavailable

07 Service detail → "Subscribe" → 09 Provider picker sheet
08 Service detail unavailable → "Remind me in January" → toast

09 Provider picker → "Choose this gym" → dismiss sheet, return
   to 07 with the selection applied
07 Service detail with selection → "Subscribe" →
   10 Before you commit

10 Before you commit → "Confirm membership" → committing →
   11 Confirmed
10 Before you commit → back → 07, selection preserved
   On failure → return to 10 with all selections intact

11 Confirmed → "Show my pass" → 13 Pass
11 Confirmed → "Back to home" → 03 Home

Bottom nav Me → 14 Your benefits
Bottom nav Me → Your orders → 15 Orders empty, or the order list
Order list → row → 12 Order detail
12 Order detail → "Show my pass" → 13 Pass
12 Order detail → "Cancel this membership" → cancel sheet
```
