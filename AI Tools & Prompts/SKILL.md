---
name: stitch-screen-generator
description: "Translate a wireframe spec or user flow into a structured Stitch prompt that faithfully reproduces the Bajaj Design System. Use when you have a wireframe-spec or user-flow-diagram output and want to generate production-ready screens in Stitch. Always run wireframe-spec or user-flow-diagram skill first, then pipe the output into this skill."
---

# Stitch Screen Generator — Bajaj Design System Bridge

Converts a wireframe spec into a Stitch-ready screen prompt, enforcing Bajaj Design System tokens at every layer.

---

## When to Use

Run this skill **after** one of these skills has produced output:
- `wireframe-spec` — for individual screen specs
- `user-flow-diagram` — for multi-screen flows
- `state-machine` — for state-dependent screens (empty states, error states, loading states)

Do **not** run this skill on a blank brief. It needs a structured wireframe or flow as input.

---

## Design System Token Reference

Pull these values into every prompt. Never deviate.

### Font
- Family: **Rubik** — no substitutions ever
- Min size: **10px**

### Key Colors
| Role | Token | Hex |
|------|-------|-----|
| Primary brand | `brand.primary` | `#005DAC` |
| Secondary | `brand.secondary` | `#FF5500` |
| Tertiary / caution | `brand.tertiary` | `#FDA416` |
| Page background | `bg.page` | `#FFFFFF` |
| Surface | `bg.surface` | `#EFF2F4` |
| Primary text | `text.dark` | `#2B2B2B` |
| Secondary text | `text.default` | `#575756` |
| Muted / placeholder | `text.muted` | `#B3B3B3` |
| Card border | `border.card` | `#EFF2F4` |
| Input border | `border.input` | `#D2DAE0` |
| Divider | `border.divider` | `#F2F2F2` |
| Error | `red.400` | `#DA1E28` |
| Success | `green.400` | `#64A70B` |
| Overlay | — | `rgba(0,0,0,0.4)` |

### Radius
| Use | Value |
|-----|-------|
| Tags, chips, S buttons | `4px` |
| Inputs, M/L buttons, search bar | `8px` |
| Cards (listing + carousel), bottom sheet | `12px` |
| Avatars, FABs | `9999px` |

### Spacing
- Screen horizontal margin: **16px**
- Section gap: **24px**
- Card internal gap: **12px**
- Touch target minimum: **44px**

### Hard Rules (include in every prompt)
1. Font is **Rubik** only
2. Cards use **border only — no shadows**
3. Listing card CTA is **outline button only**, never filled
4. Small carousel cards are **display only — no CTAs**
5. Chip default state: **white fill + border** — not solid color
6. Tags: text is always **UPPERCASE**
7. Search bar fill **contrasts with parent** — gray on white, white on gray
8. Buttons are **never pill-shaped** — radius is 4px or 8px max

---

## Process

### Step 1: Parse the wireframe input

Read the wireframe-spec or flow output and identify for each screen:
- Screen name and purpose
- Key sections and their content
- Components used (buttons, cards, inputs, tags, chips, etc.)
- State variant (default / empty / error / loading / success)
- User action available on this screen

### Step 2: Map components to Bajaj tokens

For every component in the wireframe, resolve:
- Exact color hex values from the token reference above
- Correct radius for this component type
- Correct font size, weight, and color
- Correct button variant (filled vs outline vs ghost)
- Card type (full-width listing vs carousel medium vs carousel small)

### Step 3: Generate the Stitch prompt

Output one prompt block per screen using this structure:

---

**STITCH PROMPT — [Screen Name]**

```
Design a mobile screen for [app name] following the Bajaj Design System.

Platform: Mobile (375px wide, iOS/Android)
Font: Rubik — use no other typeface
Background: #FFFFFF

SCREEN: [Screen Name]
PURPOSE: [One sentence — what this screen does]

LAYOUT:
- App bar: 56px height, white background (#FFFFFF), 1px bottom border (#F2F2F2), 16px horizontal padding
  - Left: back arrow icon, 24px, color #2B2B2B
  - Center: title "[Title]", Rubik 18px/600, color #2B2B2B
  - Right: [icon if any], 24px, color #2B2B2B
- Screen margin: 16px left and right
- Content sections separated by 24px vertical gap

SECTION 1: [Section Name]
[Describe content, exact text, component type, token values]

SECTION 2: [Section Name]
[Describe content, exact text, component type, token values]

[Add sections as needed]

COMPONENTS:
- [Component 1]: [type + all token values explicitly stated]
- [Component 2]: [type + all token values explicitly stated]

RULES TO ENFORCE:
- No shadows on cards — border only: 1px solid #EFF2F4
- No pill-shaped buttons — radius 8px maximum
- All tag text in UPPERCASE
- Rubik font throughout — no substitutions
- Touch targets minimum 44px
- [Any screen-specific rules from wireframe]

STATE: [Default / Empty / Error / Loading / Success]
[If non-default state: describe what changes — text, color, component visibility]
```

---

### Step 4: Add inter-screen connection notes

After all screen prompts, add a short block:

```
FLOW CONNECTIONS:
- [Screen A] → tap "[CTA label]" → [Screen B]
- [Screen B] → tap "Back" → [Screen A]
- [Screen B] → [condition] → [Screen C]
```

This tells Stitch how screens relate so it can build consistent navigation.

---

## Output Format

Produce one **STITCH PROMPT** block per screen. Each block is self-contained — Stitch should be able to generate the screen from that block alone without needing to read the others.

Order prompts in the sequence a user would encounter them (flow order, not alphabetical).

End with the FLOW CONNECTIONS block.

---

## Example Output (HRA Screen — Reset to Rest)

**STITCH PROMPT — Health Risk Assessment: Sleep Questions**

```
Design a mobile screen for Reset-to-Rest following the Bajaj Design System.

Platform: Mobile (375px wide)
Font: Rubik — use no other typeface
Background: #FFFFFF

SCREEN: HRA — Sleep Questions (Step 1 of 2)
PURPOSE: Collect 4 sleep-related answers to calculate the user's health risk profile.

LAYOUT:
- App bar: 56px, white (#FFFFFF), 1px bottom border (#F2F2F2), 16px padding
  - Left: back arrow, 24px, #2B2B2B
  - Center: "Health Check", Rubik 18px/600, #2B2B2B
- Progress indicator: thin bar below app bar, 4px height, filled portion #005DAC, unfilled #F2F2F2
  - Progress: 25% filled (step 1 of 4 sections)
- Screen margin: 16px
- Section gap: 24px

SECTION 1: Section Header
- Label: "SLEEP", Rubik 12px/600, #005DAC, UPPERCASE
- Subtext: "Questions 1–4", Rubik 12px/400, #B3B3B3

SECTION 2: Question 1
- Question text: "How many hours do you sleep on a typical workday?", Rubik 16px/600, #2B2B2B
- 4 radio button options, each in a full-width row:
  - Row height: 44px, padding 12px, border-bottom 1px #F2F2F2
  - Radio: 20px circle, unselected border 2px #D2DAE0, selected border+dot #005DAC
  - Label: Rubik 14px/400, #2B2B2B
  - Options: "Less than 5 hours", "5–6 hours", "6–7 hours", "7 or more hours"
- Skip option: text link below options, "Skip this question", Rubik 12px/400, #005DAC, underlined

[Repeat pattern for Q2, Q3, Q4]

PAGE BREAK (between Sleep and Stress sections):
- Full-width divider: 8px height, background #F2F2F2
- Section transition label centered: "Next: Stress Questions", Rubik 14px/400, #B3B3B3

BOTTOM CTA BAR:
- Fixed bottom, height 72px, white (#FFFFFF), 1px top border (#F2F2F2), 16px padding
- Button: full-width filled, height 44px, radius 8px, bg #005DAC, text "Continue" Rubik 18px/600 #FFFFFF
- Button disabled state: bg #B3B3B3, text #FFFFFF (until at least one answer selected)

COMPONENTS:
- Radio buttons: 20px, selected state #005DAC, touch target 44px
- Progress bar: 4px height, #005DAC fill, #F2F2F2 track, no radius
- CTA button: filled M size, 44px height, radius 8px, #005DAC bg, Rubik 18px/600 white

RULES TO ENFORCE:
- Rubik font only
- No shadows anywhere on this screen
- Touch targets minimum 44px for all radio rows
- Skip option is a text link, not a button component
- Page break is a gray bar (#F2F2F2), not a line divider

STATE: Default (no answers selected)
- CTA button is disabled (#B3B3B3 bg) until minimum 1 answer selected
```

---

## Notes

- Always state hex values explicitly — never use token names alone in the Stitch prompt
- Always specify font weight as a number (400, 500, 600, 700) — not as "regular" or "bold"
- If a screen has a loading state, generate a separate prompt block for it
- If the wireframe references a component not in the Bajaj system, flag it and suggest the closest valid component
