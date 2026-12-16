# Bajaj Design System — Full UI Construction Blueprint

> **Version**: 2.0  
> **Last Updated**: 2026-04-07  
> **Purpose**: Complete visual style guide, token reference, and component construction spec. Use this document to faithfully reproduce the Bajaj brand UI in any tool, framework, or AI-assisted design system.

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Typography](#2-typography)
3. [Color System](#3-color-system)
4. [Spacing & Layout](#4-spacing--layout)
5. [Elevation & Shadows](#5-elevation--shadows)
6. [Border & Radius](#6-border--radius)
7. [Iconography](#7-iconography)
8. [Atoms](#8-atoms)
9. [Components](#9-components)
10. [Patterns & Blocks](#10-patterns--blocks)

---

## 1. Design Principles

| Principle | Description |
|-----------|-------------|
| **Trust & Clarity** | Blue-dominant palette conveys reliability. Clean layouts with ample whitespace. |
| **Hierarchy** | Orange and YellowishOrange accent colors draw attention to key actions and alerts. |
| **Consistency** | Every component shares the same radius scale, spacing grid, and color tokens. |
| **Accessibility** | Primary blue (#005DAC) on white exceeds WCAG AA contrast (4.65:1). All interactive targets are minimum 44px. |
| **Light-First** | Design primarily for light mode — white surfaces, subtle gray borders, minimal shadows. |

---

## 2. Typography

### 2.1 Font Family

| Token | Value |
|-------|-------|
| `font-family` | **Rubik** |
| Fallback stack | `'Rubik', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` |
| Source | Google Fonts |

> **Rule**: Rubik is the ONLY permitted typeface. Never substitute with Inter, Manrope, system fonts, or any other family.

### 2.2 Type Scale

| Token Name | Font Size | Font Weight | Line Height | Letter Spacing | Usage |
|------------|-----------|-------------|-------------|----------------|-------|
| `display-lg` | 56px | 500 (Medium) | 1.15 (64px) | -0.02em | Hero banners, splash screens |
| `display-md` | 44px | 700 (Bold) | 1.2 (53px) | -0.02em | Page-level feature headers |
| `header-lg` | 32px | 700 (Bold) | 1.25 (40px) | -0.01em | Section titles, page headers |
| `header-md` | 24px | 700 (Bold) | 1.3 (31px) | -0.01em | Card group headers, modal titles |
| `header-sm` | 20px | 600 (SemiBold) | 1.4 (28px) | 0 | Sub-section headers |
| `header-xs` | 18px | 600 (SemiBold) | 1.4 (25px) | 0 | App bar titles, navigation headers |
| `subheading-lg` | 16px | 600 (SemiBold) | 1.5 (24px) | 0 | Card titles, list item primary text |
| `subheading-md` | 14px | 600 (SemiBold) | 1.5 (21px) | 0 | Inline headings, form section labels |
| `subheading-sm` | 12px | 600 (SemiBold) | 1.5 (18px) | 0.01em | Overline text, section labels |
| `body-lg` | 16px | 400 (Regular) | 1.5 (24px) | 0 | Primary body copy |
| `body-md` | 14px | 400 (Regular) | 1.5 (21px) | 0 | Secondary body copy, descriptions |
| `body-sm` | 12px | 400 (Regular) | 1.5 (18px) | 0.01em | Captions, helper text, timestamps |
| `body-xs` | 10px | 400 (Regular) | 1.4 (14px) | 0.02em | Fine print, disclaimer text |
| `label-lg` | 14px | 500 (Medium) | 1.4 (20px) | 0.01em | Button text, form labels |
| `label-md` | 12px | 500 (Medium) | 1.4 (17px) | 0.02em | Chip text, tag text, tab labels |
| `label-sm` | 10px | 500 (Medium) | 1.4 (14px) | 0.03em | Badge text, micro-labels |
| `label-xs` | 8px | 500 (Medium) | 1.4 (11px) | 0.04em | Superscript, annotation marks |

### 2.3 Typography Color Tokens

| Token | Color | Hex | Usage |
|-------|-------|-----|-------|
| `text-primary` | Blue-400 | `#005DAC` | Links, brand-colored headings |
| `text-dark` | Gray-500 | `#2B2B2B` | Primary body text, headings |
| `text-default` | Gray-400 | `#575756` | Secondary text, subtitles |
| `text-muted` | Gray-300 | `#B3B3B3` | Placeholder text, disabled, helper text |
| `text-white` | White | `#FFFFFF` | On dark/primary backgrounds |
| `text-error` | Red-500 | `#B31921` | Error messages |
| `text-success` | Green-600 | `#3C6407` | Success messages |
| `text-warning` | YellowOrange-500 | `#CF8612` | Warning text |
| `text-blush` | BlushGray-100 | `#EFF2F4` | On dark surfaces |
| `text-jet` | Gray-500 | `#2B2B2B` | Maximum contrast text |

---

## 3. Color System

### 3.1 Brand Colors

| Role | Swatch Name | Hex | Usage |
|------|-------------|-----|-------|
| **Primary** | Blue-400 | `#005DAC` | CTAs, active states, links, primary actions, icon highlights |
| **Secondary** | Orange-400 | `#FF5500` | Secondary accents, highlights, promotional badges |
| **Tertiary** | YellowOrange-400 | `#FDA416` | Warnings, caution states, star ratings, warm accents |

### 3.2 Full Color Scales

#### Blue (Primary)

| Step | Hex | Usage |
|------|-----|-------|
| Blue-100 | `#F0F9FF` | ExtraLight primary bg, info tag bg, distance badge bg |
| Blue-200 | `#C9E2F8` | Light blue tint, hover state bg, icon tint |
| Blue-300 | `#9AC2E4` | Secondary blue icon color |
| Blue-400 | `#005DAC` | **Primary brand color** — buttons, links, active states |
| Blue-500 | `#00437A` | Hover state for primary buttons, dark blue text |
| Blue-600 | `#002747` | Pressed state, deep blue backgrounds |

#### Orange (Secondary)

| Step | Hex | Usage |
|------|-----|-------|
| Orange-100 | `#FFEEE5` | ExtraLight orange bg, orange tag bg |
| Orange-200 | `#FFB899` | Light orange tint, ExtraLight secondary bg |
| Orange-300 | `#FF7733` | Medium orange accent |
| Orange-400 | `#FF5500` | **Secondary brand color** — secondary CTAs, highlights |
| Orange-500 | `#CC4400` | Dark orange for hover/pressed |
| Orange-600 | `#993300` | Deepest orange |

#### YellowishOrange (Tertiary / Caution)

| Step | Hex | Usage |
|------|-----|-------|
| YellowOrange-100 | `#FFF3E0` | ExtraLight tertiary bg, caution tag bg |
| YellowOrange-200 | `#FEEDAE` | Warm accent tint |
| YellowOrange-300 | `#FDB848` | Medium warm accent, dark yellowish text |
| YellowOrange-400 | `#FDA416` | **Tertiary color** — star ratings, warning icons |
| YellowOrange-500 | `#CF8612` | ExtraDark yellowish text |
| YellowOrange-600 | `#9F680E` | Deepest warm accent |

#### Green (Success)

| Step | Hex | Usage |
|------|-----|-------|
| Green-100 | `#E8FCCF` | ExtraLight success bg, success tag bg, availability slot bg |
| Green-200 | `#87B069` | Medium green tint |
| Green-300 | `#95C950` | Light success accent |
| Green-400 | `#64A70B` | Success icon, success badge text |
| Green-500 | `#568F0A` | Success icon (dark variant) |
| Green-600 | `#3C6407` | ExtraDark green text |

#### Red (Error / Destructive)

| Step | Hex | Usage |
|------|-----|-------|
| Red-100 | `#FCEDEE` | ExtraLight error bg, error tag bg |
| Red-200 | `#F08F94` | Light red tint |
| Red-300 | `#E96269` | Medium error accent |
| Red-400 | `#DA1E28` | Error icons, error borders, destructive actions |
| Red-500 | `#B31921` | Error text, notification badge bg |
| Red-600 | `#861319` | Deepest error |

#### Gray (Neutral)

| Step | Hex | Usage |
|------|-----|-------|
| Gray-100 | `#F2F2F2` | ExtraLight gray bg, dividers, progress track |
| Gray-200 | `#DADADA` | Light gray bg, empty star rating, disabled border |
| Gray-300 | `#B3B3B3` | Muted text, placeholder icons, disabled text |
| Gray-400 | `#575756` | **Default text**, secondary text, default icons |
| Gray-500 | `#2B2B2B` | **Primary text**, headings, high-contrast body |
| Gray-600 | `#1A1A1A` | Tooltip/snackbar bg, near-black |

#### BlushGray

| Step | Hex | Usage |
|------|-----|-------|
| BlushGray-100 | `#EFF2F4` | Card borders, surface bg, chip unselected bg, avatar border |
| BlushGray-200 | `#D2DAE0` | Input borders, search bar border |
| BlushGray-300 | `#B3C2CB` | Stronger border variant |
| BlushGray-500 | `#9AA8B6` | Muted icon, secondary element |
| BlushGray-600 | `#495D6A` | Dark blush text |

#### Neutrals

| Token | Hex | Usage |
|-------|-----|-------|
| White | `#FFFFFF` | Page bg, card bg, surface, button text on primary |
| Black | `#000000` | Overlay base (use at 40% opacity) |

### 3.3 Semantic Token Map

| Semantic Token | Resolved Color | Hex |
|----------------|---------------|-----|
| `bg-page` | White | `#FFFFFF` |
| `bg-card` | White | `#FFFFFF` |
| `bg-surface` | BlushGray-100 | `#EFF2F4` |
| `bg-extralight-primary` | Blue-100 | `#F0F9FF` |
| `bg-extralight-success` | Green-100 | `#E8FCCF` |
| `bg-extralight-error` | Red-100 | `#FCEDEE` |
| `bg-extralight-secondary` | Orange-200 | `#FFB899` |
| `bg-extralight-tertiary` | YellowOrange-100 | `#FFF3E0` |
| `bg-extralight-gray` | Gray-100 | `#F2F2F2` |
| `bg-light-gray` | Gray-200 | `#DADADA` |
| `bg-ash-gray` | Gray-300 | `#B3B3B3` |
| `bg-dark-gray` | Gray-400 | `#575756` |
| `bg-overlay` | Black @ 40% | `rgba(0,0,0,0.4)` |
| `border-card` | BlushGray-100 | `#EFF2F4` |
| `border-divider` | Gray-100 | `#F2F2F2` |
| `border-input` | BlushGray-200 | `#D2DAE0` |
| `border-input-focus` | Blue-400 | `#005DAC` |
| `border-input-error` | Red-400 | `#DA1E28` |

### 3.4 Icon Color Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `icon-primary` | `#005DAC` | Primary actions, brand icon |
| `icon-light-blue` | `#C9E2F8` | Decorative blue |
| `icon-blue` | `#9AC2E4` | Secondary blue icons |
| `icon-secondary-orange` | `#FF5500` | Orange accent icons |
| `icon-white` | `#FFFFFF` | On dark/primary backgrounds |
| `icon-ash-gray` | `#B3B3B3` | Muted/disabled icons |
| `icon-gray` | `#575756` | Default icon color |
| `icon-jet-gray` | `#2B2B2B` | High-emphasis icons |
| `icon-warning` | `#FDA416` | Warning, star rating |
| `icon-success` | `#568F0A` | Success state |
| `icon-error` | `#B31921` | Error state |

---

## 4. Spacing & Layout

### 4.1 Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `space-xs` | 4px | Inline icon-to-text gap, tight internal padding |
| `space-sm` | 8px | Chip gap, compact list spacing, tag padding-y |
| `space-md` | 12px | Input internal padding, small card padding |
| `space-lg` | 16px | Standard card padding, section spacing, screen horizontal margin |
| `space-xl` | 24px | Section separation, larger component gaps |
| `space-2xl` | 32px | Major section breaks |
| `space-3xl` | 48px | Page-level vertical spacing |
| `space-4xl` | 64px | Maximum whitespace blocks |

### 4.2 Grid & Layout Tokens

| Token | Value | Notes |
|-------|-------|-------|
| `screen-margin` | 16px | Left/right page padding on mobile |
| `card-gap` | 12px | Vertical gap between stacked cards |
| `list-item-gap` | 0px | List items separated by dividers, not gaps |
| `inline-gap` | 8px | Horizontal gap between inline elements |
| `section-gap` | 24px | Vertical space between major sections |
| `input-height` | 44px | Minimum interactive element height (accessibility) |
| `touch-target` | 44px | Minimum tappable area |

### 4.3 Container Widths

| Context | Max Width |
|---------|-----------|
| Mobile (App/MWeb) | 100% (full width with 16px margins) |
| Tablet | 768px centered |
| Desktop | 1200px centered |

---

## 5. Elevation & Shadows

| Level | Value | Usage |
|-------|-------|-------|
| `elevation-0` | none | Flat elements, inline components |
| `elevation-1` | `0 1px 3px rgba(0,0,0,0.08)` | Cards, raised surfaces |
| `elevation-2` | `0 4px 12px rgba(0,0,0,0.12)` | Dropdowns, popovers, floating elements |
| `elevation-3` | `0 8px 24px rgba(0,0,0,0.16)` | Modals, bottom sheets, dialogs |
| `elevation-4` | `0 12px 32px rgba(0,0,0,0.20)` | Tooltips, toasts on dark bg |

> **Rule**: Shadows are always subtle. Never use colored shadows or hard drop shadows. Keep opacity low.

---

## 6. Border & Radius

### 6.1 Border Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `border-width-default` | 1px | Cards, inputs, dividers |
| `border-width-thick` | 2px | Avatar borders, focus rings, active tab underline |
| `border-style` | solid | Always solid — no dashed/dotted |

### 6.2 Radius Scale

| Token | Value | Usage |
|-------|-------|-------|
| `radius-xs` | 4px | Tags, chips, small buttons (S), badges, micro elements |
| `radius-sm` | 8px | Medium/Large buttons, inputs, dropdowns, search bar, small cards |
| `radius-md` | 12px | Bottom sheet top corners, doctor listing cards, carousel cards |
| `radius-lg` | 16px | Avatars, segmented buttons |
| `radius-full` | 50% / 9999px | Circular avatars, dot badges, FABs |

---

## 7. Iconography

| Property | Value |
|----------|-------|
| Style | Outlined (not filled, not two-tone) |
| Default size | 24px |
| Small size | 20px |
| Large size | 32px |
| Stroke width | 1.5px |
| Default color | `#575756` (Gray-400) |
| Active/Primary color | `#005DAC` (Blue-400) |
| Padding within touch target | Centered in 44px touch area |

---

## 8. Atoms

Atoms are the smallest building blocks. They cannot be broken down further.

### 8.1 Dividers

#### Horizontal Divider

| Property | Value |
|----------|-------|
| Height | 1px |
| Color | Gray-100 `#F2F2F2` |
| Width | Full container width OR Geometry minus padding |
| Margin | 0px vertical (sits flush between items) |

#### Inset Divider

| Property | Value |
|----------|-------|
| Height | 1px |
| Color | Gray-100 `#F2F2F2` |
| Left inset | Aligns with content start (typically 16px or 64px if after avatar) |

#### Vertical Divider

| Property | Value |
|----------|-------|
| Width | 1px |
| Color | Gray-100 `#F2F2F2` |
| Height | Matches parent container |

### 8.2 Avatar

```
┌──────────────────┐
│   ┌──────────┐   │
│   │          │   │  Circle: radius-full
│   │  Image   │   │  Border: 2px solid #EFF2F4
│   │          │   │  Sizes: 32px | 40px | 48px | 56px | 64px
│   └──────────┘   │
│    Touch: 44px    │  Fallback: Initials on Blue-100 bg, Blue-400 text
└──────────────────┘
```

| Size Token | Diameter | Use Case |
|------------|----------|----------|
| `avatar-xs` | 32px | Inline mentions, comment threads |
| `avatar-sm` | 40px | List items, compact cards |
| `avatar-md` | 48px | Profile cards, doctor cards |
| `avatar-lg` | 56px | Profile headers |
| `avatar-xl` | 64px | Profile pages, large features |

### 8.3 Badge

#### Dot Badge
```
     ┌────┐
     │ 8px│  Circle: 8px diameter
     └────┘  Color: Red-400 #DA1E28
             Position: top-right of parent, offset -2px,-2px
             Border: 2px solid White (to separate from bg)
```

#### Count Badge
```
     ┌────────┐
     │  12    │  Min-width: 16px, height: 16px
     └────────┘  Padding: 0 4px
                 Background: Red-400 #DA1E28 (or Red-500 #B31921)
                 Text: White, Rubik 10px/700
                 Radius: radius-full
                 Position: top-right of parent
                 Border: 2px solid White
```

### 8.4 Star Rating

```
 ★ ★ ★ ★ ☆   4.0
 ↑ filled    ↑ empty
```

| Property | Value |
|----------|-------|
| Filled star color | `#FDA416` (YellowOrange-400) |
| Empty star color | `#DADADA` (Gray-200) |
| Star size | 16px (in cards) or 20px (in detail views) |
| Gap between stars | 2px |
| Rating text | Rubik 12px/500 `#2B2B2B`, 4px after last star |
| Review count | Rubik 12px/400 `#B3B3B3`, in parentheses |

### 8.5 Status Dot

```
  ● Active     ← 8px circle + 8px gap + label
```

| Variant | Dot Color | Label Color |
|---------|-----------|-------------|
| Success/Active | Green-400 `#64A70B` | `#2B2B2B` |
| Error/Inactive | Red-400 `#DA1E28` | `#2B2B2B` |
| Warning | YellowOrange-400 `#FDA416` | `#2B2B2B` |
| Info | Blue-400 `#005DAC` | `#2B2B2B` |
| Neutral | Gray-300 `#B3B3B3` | `#575756` |

---

## 9. Components

### 9.1 Buttons

#### Types
1. **Filled Button** (Primary) — solid background, highest emphasis
2. **Outline Button** (Secondary) — border only, medium emphasis
3. **Ghost Button** — no bg, no border, medium-low emphasis
4. **Text Button** — inline text-only, low emphasis
5. **Text Link Button** — underlined text, navigational
6. **Circular Filled Button** — round icon button with bg
7. **Circular Ghost Button** — round icon button without bg

#### Size Table (from documentation)

| Size | Container Height | Radius | Font Style |
|------|-----------------|--------|------------|
| **S (Small)** | 24px | 4px | B2_Medium (body-sm 12px/500) |
| **M (Medium)** | 40px | 8px | H4 (header-xs 18px/600) |
| **L (Large)** | 48px | 8px | H4 (header-xs 18px/600) |

#### Platform-Specific Defaults

**Banners:**
- Default button height: **24px**, Icon size: **NIL**
- Padding: Horizontal 8px, Vertical 4px

**App/MWeb:**
- Default button height: **40px**, Icon size: **16px**
- Horizontal padding: **12px**
- Gap between icon and label: **8px**
- Gap between button and text (e.g. "Add to Favourites"): **8px**
- Min width: **84px**, Max width: **320px**

**DWeb:**
- Default button height: **48px**, Icon size: **24px**
- Horizontal padding: **12px**
- Gap between icon and label: **8px**
- Gap between icon in button and text: **0px**
- Min width: **84px**, Max width: **320px**

#### Construction Anatomy (MWeb Default — 40px)

```
┌─────────────────────────────────┐
│ 12px │ [Icon 16px] 8px [Label] │ 12px │   height: 40px
│      │         centered         │      │   radius: 8px
└─────────────────────────────────┘       min-w: 84px, max-w: 320px
```

#### Variants (icon placement: No Icon / Left Icon / Right Icon)

| Variant | Background | Border | Text Color | Icon Color |
|---------|-----------|--------|------------|------------|
| **Filled (Primary)** | `#005DAC` | none | `#FFFFFF` | `#FFFFFF` |
| **Filled Hover** | `#00437A` | none | `#FFFFFF` | `#FFFFFF` |
| **Filled Pressed** | `#002747` | none | `#FFFFFF` | `#FFFFFF` |
| **Filled Disabled** | `#B3B3B3` | none | `#FFFFFF` | `#FFFFFF` |
| **Outline (Secondary)** | transparent | 1px `#005DAC` | `#005DAC` | `#005DAC` |
| **Outline Hover** | `#F0F9FF` | 1px `#005DAC` | `#005DAC` | `#005DAC` |
| **Outline Disabled** | transparent | 1px `#B3B3B3` | `#B3B3B3` | `#B3B3B3` |
| **Ghost** | transparent | none | `#005DAC` | `#005DAC` |
| **Ghost Hover** | `#F0F9FF` | none | `#005DAC` | `#005DAC` |
| **Text** | transparent | none | `#005DAC` | `#005DAC` |
| **Text Link** | transparent | none | `#005DAC` (underlined) | `#005DAC` |
| **Destructive** | `#DA1E28` | none | `#FFFFFF` | `#FFFFFF` |

#### Circular Buttons

| Type | Size | Background | Icon/Text Color |
|------|------|-----------|----------------|
| **Circular Filled** | 40px circle | `#005DAC` | `#FFFFFF` |
| **Circular Ghost** | 40px circle | transparent | `#005DAC` |

#### Rules
- Buttons use `border-radius: 4px` at S size, `8px` at M and L — **never pill-shaped**
- Full-width variant: `width: 100%` (used in bottom sheets, modals, sticky footers)
- Icon-only: Use Circular Filled or Circular Ghost variants
- Minimum width: 84px, Maximum width: 320px
- Icon placement: Left Icon (← Button), Right Icon (Button →), or No Icon
- Loading state: Replace label with 20px spinner, maintain button width

---

### 9.2 Chips

#### Construction Anatomy (App/MWeb)

```
┌──────────────────────────────────────────────────┐
│ [Filter 16px] [Icon 16px] 4px [Text] 4px [▼ 16px] │   height: Fixed 32px
│                    centered                        │   padding: 8px
└──────────────────────────────────────────────────┘   radius: 4px
                                                       gap: 4px (between elements)
```

**Internal element sizes (from Figma specs):**
- Filter icon: Fixed 16px × 16px
- Arrow-chevron-down: Fixed 16px × 16px
- Chip icon (left): 16px
- Cross/dismiss icon (active state): shown on active chips

#### Default State

| Property | Value |
|----------|-------|
| Width | Hug (auto) |
| Height | Fixed **32px** |
| Fill | Surface/White (`#FFFFFF`) |
| Stroke | Borders/Dividers (`#F2F2F2`) |
| Direction | Horizontal |
| Align children | Center |
| Padding | **8px** (all sides) |
| Gap (between internal elements) | **4px** |
| Corner radius | **4px** |

#### Active State

| Property | Value |
|----------|-------|
| Width | Hug (auto) |
| Height | Fixed **32px** |
| Fill | Background/ExtraLight Primary (`#F0F9FF`) |
| Stroke | Brand/Primary (`#005DAC`) |
| Direction | Horizontal |
| Align children | Center |
| Padding | **8px** |
| Gap | **4px** |
| Corner radius | **4px** |

#### Properties (configurable)
- **Cross** (dismiss icon): true/false
- **Text**: true/false (can be icon-only)
- **Icon Left**: true/false
- **Platform**: Mweb / Dweb
- **State**: Default / Active / Hover
- **Badge**: None / Single Digit / Double Digit

#### Layout Rules
- Horizontal scroll container, no wrapping
- Gap between chips: 8px
- Container horizontal padding: 16px (screen margin)
- Overflow: scroll with hidden scrollbar
- Chips have **stroke/border** — NOT solid fill backgrounds in default state
- Active chips change to light blue fill with blue border

---

### 9.3 Tags

Tags are small inline labels used for status, categories, and metadata. They appear inside cards (e.g., "RECOMMENDED", "QUICK CONFIRMATION", "TREATMENTS COVERED").

#### Construction Anatomy (App/MWeb)

```
┌──────────────────────────────────────┐
│ [Icon 16px] 2px [LABEL 10px/500]    │   height: 20px (App/MWeb)
│              centered               │   padding: 4px 8px (h), 4px (v)
└──────────────────────────────────────┘   radius: 4px
                                           gap: 2px (between elements)
```

#### Tag Text Style (from documentation)

| Property | Value |
|----------|-------|
| Style token | App_MWeb/Labels/L4 |
| Font | Rubik Medium |
| Weight | 500 |
| Size | **10px** |
| Line height | **12px** |
| Case | **UPPERCASE** |
| Letter spacing | **1%** |

#### Tag Container (from documentation)

| Property | Value |
|----------|-------|
| Direction | Horizontal |
| Align children | Center |
| Padding | **4px 8px** |
| Gap | **2px** |
| Corner radius | **4px** |

#### Platform Sizes

| Platform | Container Height |
|----------|-----------------|
| App/MWeb | **20px** |
| DWeb | **24px** |
| DWeb Padding | 8px horizontal, 4px vertical |

#### Semantic Variants

| Variant | Background | Text Color | Icon Color | Use Case |
|---------|-----------|------------|------------|----------|
| **Blue / Info** | `#F0F9FF` | `#005DAC` | `#005DAC` | Distance, info |
| **Green / Success** | `#E8FCCF` | `#64A70B` | `#64A70B` | Availability, confirmed |
| **Orange / Warning** | `#FFEEE5` | `#FF5500` | `#FF5500` | Promotions, highlights |
| **Yellow / Caution** | `#FFF3E0` | `#CF8612` | `#CF8612` | Pending, caution |
| **Red / Error** | `#FCEDEE` | `#DA1E28` | `#DA1E28` | Expired, critical |
| **Gray / Neutral** | `#F2F2F2` | `#575756` | `#575756` | Metadata, counts |

#### Behaviour
- Tags in cards are non-interactive (display only)
- Tags in filters can have a dismiss (×) icon
- Multiple tags in a row: 8px gap between tags
- Text is always UPPERCASE

---

### 9.4 Search Bar

#### Construction Anatomy (from documentation)

```
┌──────────────────────────────────────────────────────────────────┐
│ 12px │ 🔍 │ [Search placeholder 14px/400] │ ... │ 🎤 │ Filter │ 12px │
│      │    │        #B3B3B3                │     │    │  icon  │      │
└──────────────────────────────────────────────────────────────────┘
  ↑ padding: 12px 12px 12px 12px (all sides)
  ↑ gap: 4px between internal elements
  ↑ radius: 8px
  ↑ height: 44px (container)
```

#### Search Bar Container (from Figma specs)

| Property | Value |
|----------|-------|
| Direction | Horizontal |
| Align | Left |
| Padding | **12px 12px 12px 12px** (all sides) |
| Gap | **4px** |
| Corner radius | **8px** |

#### Text Style

| Property | Value |
|----------|-------|
| Style token | App_MWeb/Sub-Header/SH1 |
| Font | Rubik Regular |
| Weight | 400 |
| Size | **14px** |
| Line height | **18px** |
| Text Color | Typography/Ash Gray (`#B3B3B3`) |

#### Right-Side Icons
- Between two icons: Direction Horizontal, Align Left, Gap 8px
- Divider between icons: Height 20px, Width 1px, Color Gray-200 (`#DADADA`)

#### Surface Variants

| Context | Search Bar Fill |
|---------|----------------|
| **On white surface** | Surface/ExtraLight BlushGray (`#EFF2F4`) |
| **On ExtraLight BlushGray surface** | Surface/White (`#FFFFFF`) |

> **Rule**: Search bar fill contrasts with its parent surface — gray on white, white on gray. It does NOT float inside a colored container.

---

### 9.5 Text Input

#### Construction Anatomy

```
          Label (12px/500 #575756)
          ↓
┌─────────────────────────────────────────────────┐
│ 12px │ Value text 14px/400 #2B2B2B              │   height: 44px
│      │                                           │   radius: 8px
└─────────────────────────────────────────────────┘
          ↓
          Helper text (12px/400 #B3B3B3)
```

#### States

| State | Border | Label Color | Helper Color |
|-------|--------|-------------|-------------|
| **Default** | 1px `#D2DAE0` | `#575756` | `#B3B3B3` |
| **Focus** | 1px `#005DAC` | `#005DAC` | `#B3B3B3` |
| **Error** | 1px `#DA1E28` | `#DA1E28` | `#DA1E28` |
| **Disabled** | 1px `#DADADA` | `#B3B3B3` | `#B3B3B3` |
| **Filled** | 1px `#D2DAE0` | `#575756` | `#B3B3B3` |

#### Spacing
- Label to input: 4px
- Input to helper text: 4px
- Between stacked inputs: 16px
- Internal padding: 12px horizontal
- With right icon/action: icon 20px, 12px from right edge

---

### 9.6 Text Area

#### Construction Anatomy

Same as Text Input but multi-line:

| Property | Value |
|----------|-------|
| Min height | 88px (3 lines) |
| Max height | As needed or scrollable |
| Resize | Vertical only |
| Character count | Rubik 12px/400 `#B3B3B3`, bottom-right aligned, 4px below border |
| All other properties | Same as Text Input |

---

### 9.7 Checkbox

#### Construction Anatomy

```
┌────┐
│ ✓  │  4px gap  Label text
└────┘
 20px              Rubik 14px/400 #2B2B2B
```

| State | Box Border | Box Fill | Check Color |
|-------|-----------|----------|-------------|
| **Unchecked** | 2px `#D2DAE0` | transparent | — |
| **Checked** | none | `#005DAC` | `#FFFFFF` |
| **Indeterminate** | none | `#005DAC` | `#FFFFFF` (dash) |
| **Disabled Unchecked** | 2px `#DADADA` | transparent | — |
| **Disabled Checked** | none | `#B3B3B3` | `#FFFFFF` |

| Property | Value |
|----------|-------|
| Box size | 20px × 20px |
| Border radius | 4px |
| Touch target | 44px × 44px |
| Spacing between checkbox items | 8px |
| Label gap (box to text) | 8px |
| Container height per row | 44px |

---

### 9.8 Radio Button

#### Construction Anatomy

```
 ◉  8px gap  Label text
20px          Rubik 14px/400 #2B2B2B
```

| State | Outer Ring | Inner Dot |
|-------|-----------|-----------|
| **Unselected** | 2px `#D2DAE0`, 20px | none |
| **Selected** | 2px `#005DAC`, 20px | 10px solid `#005DAC` |
| **Disabled Unselected** | 2px `#DADADA`, 20px | none |
| **Disabled Selected** | 2px `#B3B3B3`, 20px | 10px solid `#B3B3B3` |

| Property | Value |
|----------|-------|
| Outer circle | 20px diameter |
| Inner dot | 10px diameter, centered |
| Touch target | 44px |
| Spacing between radio items | 8px |
| Label gap | 8px |

---

### 9.9 Dropdown / Select

#### Trigger (Closed)

```
┌─────────────────────────────────────────────────┐
│ 12px │ Selected value 14px/400     │ ▼ 20px│12px│   height: 44px
│      │ #2B2B2B                     │ #575756│   │   border: 1px #D2DAE0
└─────────────────────────────────────────────────┘   radius: 8px
```

#### Menu (Open)

```
┌─────────────────────────────────────┐  border: 1px #EFF2F4
│  Option 1  ✓                        │  radius: 8px
├─────────────────────────────────────┤  shadow: elevation-2
│  Option 2                           │  bg: #FFFFFF
├─────────────────────────────────────┤  each row: 44px height
│  Option 3                           │  text: Rubik 14px/400 #2B2B2B
└─────────────────────────────────────┘  selected: #005DAC text + ✓
```

| Property | Value |
|----------|-------|
| Menu offset from trigger | 4px below |
| Option padding | 12px horizontal |
| Selected option text | `#005DAC` with checkmark icon right-aligned |
| Hover option bg | `#F0F9FF` |
| Max visible options | 5 (then scroll) |
| Scroll indicator | Subtle fade at bottom edge |

---

### 9.10 Tabs

#### Construction Anatomy

```
┌──────────┬──────────┬──────────┬──────────┐
│  Tab 1   │  Tab 2   │  Tab 3   │  Tab 4   │    height: 44px
│  Active  │          │          │          │    text: Rubik 14px/500
├──────────┼──────────┴──────────┴──────────┤
│ 2px blue │         1px #F2F2F2            │    underline
└──────────┴────────────────────────────────┘
```

| State | Text Color | Underline |
|-------|-----------|-----------|
| **Active** | `#005DAC` | 2px solid `#005DAC`, full tab width |
| **Inactive** | `#575756` | none |
| **Disabled** | `#B3B3B3` | none |

| Property | Value |
|----------|-------|
| Tab height | 44px |
| Text | Rubik 14px/500, centered |
| Bottom border (container) | 1px solid `#F2F2F2` |
| Active underline | 2px solid `#005DAC` |
| Padding per tab | 16px horizontal |
| Scrollable variant | Horizontal scroll, tabs don't compress |
| Badge on tab | Count badge, top-right of label, -4px offset |

#### App/Mweb Variants
- **Fixed tabs**: Equal-width, fill container
- **Scrollable tabs**: Intrinsic width, horizontally scrollable
- **Icon tabs**: 24px icon above label, 4px gap
- **Icon-only tabs**: 24px icon centered, no label

---

### 9.11 Segmented Buttons

#### Construction Anatomy

```
┌──────────────┬──────────────┬──────────────┐
│   Option A   │   Option B   │   Option C   │   height: 36px (App), 40px (DWeb)
│   Selected   │              │              │   radius: 8px outer container
└──────────────┴──────────────┴──────────────┘   radius: 6px inner segments
```

| State | Background | Text Color | Border |
|-------|-----------|------------|--------|
| **Selected** | `#005DAC` | `#FFFFFF` | none |
| **Unselected** | `#FFFFFF` | `#575756` | none |
| **Container** | `#EFF2F4` | — | none |

| Property | Value |
|----------|-------|
| Container bg | `#EFF2F4` |
| Container padding | 2px |
| Container radius | 8px |
| Segment radius | 6px |
| Text | Rubik 12px/500 |
| Min segment width | 80px |

---

### 9.12 Cards

Profile Cards (in Bajaj context = **Doctor Cards**) are the primary card type. They display doctor information and are a critical step in the doctor-booking journey.

#### Card Anatomy — Sections (from documentation)

The Doctor Card is composed of these **ordered sections** (Platform: App):

| # | Section | Description |
|---|---------|-------------|
| 1 | **Doctor Details** | Avatar + Name + Speciality + Degree + Experience + Positive % |
| 2 | **Location/Language** | Clinic name + Distance |
| 3 | **Price** | Consultation fee + Strikethrough MRP + Discount |
| 4 | **Availability and CTA** | Next available slot + "Book Appointment" button |
| 5 | **Taggings** | Tags like "QUICK CONFIRMATION", "TREATMENTS COVERED" |

> **Note**: "Do not use any shadows as a signifier" (from documentation). Cards rely on borders only.

---

#### Card Type 1: Full Width Card (Listing Page)

**When to use**: On listing pages. Maximum information displayed. Only use secondary CTA (outlined).

**Container specs (Doctor Card/Listing — from documentation):**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | **Middle** |
| Padding | **12px 0px 12px 0px** |
| Gap (between sections) | **12px** |
| Corner radius | **12px** |
| Background | `#FFFFFF` |
| Border | 1px solid `#EFF2F4` |
| Shadow | **none** (no shadows per documentation) |

**Full construction — section by section:**

```
┌──────────────────────────────────────────────────────────────────┐
│ padding: 12px top                                                │
│                                                                  │
│  SECTION 1: Doctor Details                                    ♡  │
│  ┌──────┐  Dr. Arvind Hiranandani                   (wishlist)   │
│  │Avatar│  Gynaecologist & Obstetrician                          │
│  │      │  MBBS & Diploma is Obstetrician &...                   │
│  └──────┘  ⏱ 2 yrs exp.  👍 90% positive                        │
│                                                                  │
│  ─────── 12px gap ───────                                        │
│                                                                  │
│  SECTION 2: Location/Language                                    │
│  🏥 Arvind Hiranandani Clinic          ₹900  ← SECTION 3: Price │
│  📍 Kharadi – 2 Kms                   50% OFF ₹1800 (struck)    │
│                                                                  │
│  ─────── 12px gap ───────                                        │
│                                                                  │
│  SECTION 4: Availability and CTA                                 │
│  Available next:                                                 │
│  12:30 PM, Tomorrow            ┌── Book Appointment ──┐         │
│                                │    (Outline Button)    │         │
│                                └────────────────────────┘         │
│                                                                  │
│  ─────── 12px gap ───────                                        │
│                                                                  │
│  SECTION 5: Taggings                                             │
│  ⚡ QUICK CONFIRMATION    🏥 TREATMENTS COVERED                  │
│                                                                  │
│ padding: 12px bottom                                             │
└──────────────────────────────────────────────────────────────────┘
```

**Section 1 — Doctor Details (element placement):**

| Element | Type | Position | Style |
|---------|------|----------|-------|
| Avatar | Circular image | Left, top-aligned with name | 48-56px, no border in listing |
| Wishlist heart | Icon | Top-right corner of card | 24px, `#575756` (unfilled) |
| Doctor Name | Text | Right of avatar, row 1 | Rubik SemiBold (subheading-lg 16px/600) `#2B2B2B` |
| Speciality | Text | Right of avatar, row 2 | Rubik Regular (body-md 14px/400) `#575756` |
| Degree | Text | Right of avatar, row 3 | Rubik Regular (body-sm 12px/400) `#575756`, truncated with "..." |
| Experience | Inline | Below degree | Icon ⏱ + "2 yrs exp." Rubik 12px/400 `#575756` |
| Positive % | Tag-like | Inline after experience | 👍 icon + "90% positive" in green tint |

**Section 2 — Location/Language:**

| Element | Type | Style |
|---------|------|-------|
| Clinic icon | Icon 16px | `#575756` (hospital icon) |
| Clinic name | Text | Rubik 12px/400 `#575756` |
| Location icon | Icon 16px | `#575756` (pin icon) |
| Distance | Text | Rubik 12px/400 `#575756` (e.g., "Kharadi – 2 Kms") |

**Section 3 — Price (positioned right-aligned with Section 2):**

| Element | Type | Style |
|---------|------|-------|
| Fee | Text | Rubik 16px/600 `#2B2B2B` (e.g., "₹900") |
| Discount | Text | Rubik 12px/500 Green-400 (e.g., "50% OFF") |
| MRP (strikethrough) | Text | Rubik 12px/400 `#B3B3B3`, line-through (e.g., "~~₹1800~~") |

**Section 4 — Availability and CTA:**

| Element | Type | Style |
|---------|------|-------|
| "Available next:" | Label | Rubik 12px/400 `#B3B3B3` |
| Time/Date | Text | Rubik 12px/500 `#2B2B2B` (e.g., "12:30 PM, Tomorrow") |
| CTA Button | **Outline Button** (M) | Height 40px, "Book Appointment", `#005DAC` border+text |

> **Rule**: Full-width listing cards use only the **secondary (outline) CTA**. Never use filled/primary button here.

**Section 5 — Taggings:**

| Element | Type | Style |
|---------|------|-------|
| Tag items | Tag component | As per Tag spec (Section 9.3): 20px height, UPPERCASE, 10px/500 |
| Tag gap | Horizontal | 8px between tags |
| Tag examples | Content | "⚡ QUICK CONFIRMATION", "🏥 TREATMENTS COVERED" |

---

#### Card Type 2: Medium Carousel Card

**When to use**: In page sections (carousel), recommendations. No more than 2 actions.

**Container specs (Doctor Card/Carousel Medium — from documentation):**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | **Top** |
| Padding | **12px 0px 12px 0px** |
| Gap | **16px** |
| Corner radius | **12px** |
| Width | ~260px (card in carousel) |

```
┌────────────────────────────────────┐
│  ┌──────┐                          │
│  │Avatar│  Dr. Arvind Hiranandani  │
│  │ large│  Gynaecologist & Obst... │
│  └──────┘  MBBS & Diploma is O...  │
│            ⏱ 16 yrs+              │
│            🏥 Apollo Hospital      │
│            📍 Viman Nagar –2.3km   │
│                                    │
│  ──── 16px gap ────                │
│                                    │
│  ₹900                             │
│  50% OFF  ₹1800 (struck)          │
│  ┌── Book Now ──┐                 │
│  │ (Outline Btn) │                 │
│  └───────────────┘                 │
└────────────────────────────────────┘
```

> **Note**: "If price is there then it should come along with CTAs" — Price + CTA are in the same section.

---

#### Card Type 3: Small Carousel Card

**When to use**: In page sections. Usage is just to show information. Do not use any shadows as a signifier.

**Container specs (Doctor Cards / Carousel Small — from documentation):**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | **Middle** |
| Padding | **12px 0px 12px 0px** |
| Gap | **8px** |
| Corner radius | **8px** |
| Width | ~160px |

```
┌────────────────────┐
│    ┌──────────┐    │
│    │  Avatar  │    │
│    │  (large) │    │
│    └──────────┘    │
│  Dr. Arvind        │
│  Hiranandani       │
│  Gynaecologist...  │
│  MBBS & Diploma... │
│  ⏱ 16 yrs+        │
└────────────────────┘
```

> **No CTA, no price, no actions.** Information display only.

---

#### General Card Rules (from documentation)

| Rule | Detail |
|------|--------|
| **No shadows** | "Do not use any shadows as a signifier" — cards use border only |
| **Full-width listing** | Only secondary (outline) CTA |
| **Medium carousel** | Only secondary CTA. No more than 2 actions |
| **Small cards** | No actions, display info only |
| **Vertical scrolls (listing)** | Use Full Width Cards — NOT carousel cards |
| **Horizontal scroll (carousel)** | Use Medium or Small Carousel Cards — NOT full width |

---

#### Service Card

```
┌─────────────────────────────────────────────────────────┐
│  ┌──────┐  Title ───────────── subheading-md #2B2B2B    │
│  │ Icon │  Description ──────── body-sm #575756     ▸   │
│  │ 40px │                                          chevron
│  └──────┘                                               │
└─────────────────────────────────────────────────────────┘
```

| Element | Spec |
|---------|------|
| Icon container | 40px circle, bg `#F0F9FF`, icon 20px `#005DAC` |
| Icon-to-text gap | 12px |
| Chevron | 20px, `#B3B3B3`, right-aligned, vertically centered |
| Card padding | 16px |

---

### 9.13 Bottom Sheet

#### Construction Anatomy

```
═══════════════════════════════════════════  ← overlay: black 40%
                                            
┌─────────────────────────────────────────┐ ← radius: 12px top-left/right
│              Handle bar                 │    Handle: 32px × 4px, #DADADA, centered
│  4px gap                                │    radius-full on handle
├─────────────────────────────────────────┤
│  Title ─── header-xs #2B2B2B    ✕ 24px  │    Close icon: #575756
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┤    Divider: 1px #F2F2F2
│                                         │
│           Scrollable Content            │    padding: 16px
│                                         │
├─────────────────────────────────────────┤    Divider above footer
│  [Ghost Btn]          [Primary Btn]     │    Footer: 16px padding
│   Clear All            Apply            │    Buttons: flex, 8px gap
└─────────────────────────────────────────┘
```

| Property | Value |
|----------|-------|
| Overlay | `rgba(0,0,0,0.4)` |
| Sheet bg | `#FFFFFF` |
| Top radius | 12px |
| Handle bar | 32px × 4px, `#DADADA`, centered, 8px from top |
| Header padding | 16px |
| Content max-height | 70vh (then scroll) |
| Footer divider | 1px `#F2F2F2` |
| Footer padding | 16px |

---

### 9.14 Pop-up / Dialog / Modal

#### Construction Anatomy

```
═══════════════════════════════════════════  ← overlay: black 40%
            ┌─────────────────────┐
            │      Icon 48px      │         ← Optional: centered icon/illustration
            │      16px gap       │
            │   Title (header-sm) │         ← Rubik 20px/600 #2B2B2B, centered
            │      8px gap        │
            │  Body (body-md)     │         ← Rubik 14px/400 #575756, centered
            │      24px gap       │
            │ ┌─────┐  ┌────────┐│         ← Buttons: side by side or stacked
            │ │Ghost│  │Primary ││
            │ └─────┘  └────────┘│
            └─────────────────────┘
```

| Property | Value |
|----------|-------|
| Overlay | `rgba(0,0,0,0.4)` |
| Dialog bg | `#FFFFFF` |
| Border radius | 8px |
| Shadow | elevation-3 |
| Padding | 24px |
| Max width | 320px (mobile), 480px (desktop) |
| Icon (optional) | 48px, centered above title, success/error/info themed |
| Title | Rubik 20px/600 `#2B2B2B`, center-aligned |
| Title-to-body gap | 8px |
| Body | Rubik 14px/400 `#575756`, center-aligned |
| Body-to-buttons gap | 24px |
| Button layout | Side by side (8px gap) or stacked (full-width, 8px gap) |
| Close icon | Optional, 24px `#575756`, top-right, 16px from edges |

---

### 9.15 Snackbar / Toast

#### Construction Anatomy

```
┌───────────────────────────────────────────────────────┐
│  [Icon 20px]  Message text          [Action] [✕]      │
│   semantic    Rubik 14px/400        Rubik 14px/500    │
└───────────────────────────────────────────────────────┘
```

| Property | Value |
|----------|-------|
| Background | `#1A1A1A` (Gray-600) |
| Text color | `#FFFFFF` |
| Border radius | 8px |
| Shadow | elevation-2 |
| Height | Auto (min 48px) |
| Padding | 12px 16px |
| Position | Bottom of screen, 16px from edges, 16px from bottom |
| Icon | 20px, semantic color (green/red/yellow/blue) |
| Icon-to-text gap | 12px |
| Action button | Rubik 14px/500, `#C9E2F8` (light blue text), no bg |
| Dismiss icon | 20px `#B3B3B3`, right-aligned |
| Duration | 4 seconds default auto-dismiss |
| Animation | Slide up 300ms ease-out |

#### Semantic Variants

| Type | Icon Color | Left accent |
|------|-----------|-------------|
| **Success** | `#64A70B` | Optional 4px left border `#64A70B` |
| **Error** | `#DA1E28` | Optional 4px left border `#DA1E28` |
| **Warning** | `#FDA416` | Optional 4px left border `#FDA416` |
| **Info** | `#005DAC` | Optional 4px left border `#005DAC` |

---

### 9.16 Tooltip / Nudge

#### Construction Anatomy

```
          ▲ pointer (8px)
    ┌─────────────────────────┐
    │  Tooltip text           │   bg: #1A1A1A (or #002747)
    │  Rubik 12px/400 #FFF    │   radius: 8px
    │                         │   padding: 8px 12px
    └─────────────────────────┘   shadow: elevation-4
                                  max-width: 240px
```

| Property | Value |
|----------|-------|
| Background | `#1A1A1A` or `#002747` (dark blue variant) |
| Text | Rubik 12px/400 `#FFFFFF` |
| Padding | 8px 12px |
| Border radius | 8px |
| Max width | 240px |
| Pointer/Arrow | 8px, same color as bg |
| Placement | Top, Bottom, Left, Right (auto-flip at edges) |
| Spacing from trigger | 8px |

#### Nudge (Informational) Variant

| Property | Value |
|----------|-------|
| Background | `#005DAC` |
| Title | Rubik 14px/600 `#FFFFFF` |
| Body | Rubik 12px/400 `#C9E2F8` |
| CTA text | Rubik 12px/500 `#FFFFFF`, underlined |
| Dismiss | ✕ icon 16px `#FFFFFF` |
| Max width | 280px |

---

### 9.17 Accordion

#### Construction Anatomy

```
┌─────────────────────────────────────────────────┐
│  Title ─── subheading-lg #2B2B2B     ▼ chevron  │  height: 52px
├─────────────────────────────────────────────────┤  divider: 1px #F2F2F2
│  Expanded content area                          │  padding: 16px
│  body-md #575756                                │  bg: #FFFFFF or #F0F9FF
│                                                 │
└─────────────────────────────────────────────────┘
```

| Property | Value |
|----------|-------|
| Header height | 52px |
| Header padding | 16px horizontal |
| Title | Rubik 16px/600 `#2B2B2B` |
| Chevron icon | 20px `#575756`, rotates 180deg when open |
| Divider | 1px `#F2F2F2` between items |
| Content padding | 16px |
| Content text | Rubik 14px/400 `#575756` |
| Animation | Height expand 200ms ease-in-out |
| Expanded bg (optional) | `#FFFFFF` or `#F0F9FF` (subtle tint) |

---

### 9.18 Progress Bar

#### Linear Progress Bar

```
┌─────────────────────────────────────────┐
│████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░│   height: 4px (thin) or 8px (default)
└─────────────────────────────────────────┘   radius: radius-full
```

| Property | Value |
|----------|-------|
| Track bg | `#F2F2F2` (Gray-100) |
| Fill bg | `#005DAC` (Blue-400) |
| Height | 4px (thin) / 8px (default) |
| Border radius | radius-full (pill) |
| Label (optional) | Rubik 12px/500 `#2B2B2B`, right-aligned above bar |

#### Circular Progress Bar

| Property | Value |
|----------|-------|
| Sizes | 40px / 56px / 80px |
| Track stroke | 4px `#F2F2F2` |
| Fill stroke | 4px `#005DAC` |
| Center text | Rubik 14px/600 `#2B2B2B` (percentage) |
| Stroke cap | Round |

#### Segmented Progress (Stepper)

```
  ●─────●─────○─────○
  1     2     3     4
  Done  Done  Active Pending
```

| Element | Complete | Active | Pending |
|---------|---------|--------|---------|
| Circle (24px) | `#005DAC` fill, ✓ white | `#005DAC` border, `#FFFFFF` fill | `#D2DAE0` border |
| Connector (2px) | `#005DAC` | `#005DAC` left, `#D2DAE0` right | `#D2DAE0` |
| Label (12px/500) | `#005DAC` | `#005DAC` | `#B3B3B3` |

---

### 9.19 Slider

#### Construction Anatomy

```
                    ┌─────┐
                    │Value│  Tooltip above thumb
                    └──┬──┘
  ────────────────────●───────────────────
  ████████████████████○░░░░░░░░░░░░░░░░░░
  filled track        thumb    empty track
```

| Property | Value |
|----------|-------|
| Track height | 4px |
| Filled track | `#005DAC` |
| Empty track | `#D2DAE0` |
| Thumb | 20px circle, `#005DAC`, elevation-1 |
| Thumb (pressed) | 24px circle, `#005DAC`, elevation-2 |
| Value tooltip | Rubik 12px/500 `#FFFFFF` on `#005DAC` bg, 8px above thumb |
| Track radius | radius-full |
| Min/Max labels | Rubik 12px/400 `#B3B3B3`, below track ends |
| Range variant | Two thumbs, filled between them |

---

### 9.20 Stepper (Interactive)

#### Mobile Anatomy

```
  ┌──────┐         ┌──────┐         ┌──────┐
  │  ✓   │─────────│  2   │─────────│  3   │
  │  24px│         │  24px│         │  24px│
  └──────┘         └──────┘         └──────┘
  Complete          Active           Inactive
   Label            Label            Label
  body-sm           body-sm          body-sm
  #005DAC           #005DAC          #B3B3B3
```

#### Step Indicator Specs

| State | Circle | Text/Icon | Connector | Label |
|-------|--------|-----------|-----------|-------|
| **Complete** | 24px, bg `#005DAC` | ✓ white 14px | 2px `#005DAC` | Rubik 12px/500 `#005DAC` |
| **Active** | 24px, bg `#005DAC` | Number white 12px/600 | 2px left `#005DAC`, right `#D2DAE0` | Rubik 12px/600 `#005DAC` |
| **Inactive** | 24px, border 2px `#D2DAE0` | Number `#B3B3B3` 12px/400 | 2px `#D2DAE0` | Rubik 12px/400 `#B3B3B3` |
| **Error** | 24px, bg `#DA1E28` | ! white 14px | 2px `#DA1E28` | Rubik 12px/500 `#DA1E28` |

| Property | Value |
|----------|-------|
| Connector height | 2px |
| Connector gap from circle | 4px |
| Label gap below circle | 8px |
| Horizontal padding | 16px |

---

### 9.21 PIN Input / OTP

#### Construction Anatomy

```
  ┌────┐  8px  ┌────┐  8px  ┌────┐  8px  ┌────┐
  │ 4  │       │ 7  │       │ •  │       │    │
  │44px│       │44px│       │44px│       │44px│
  └────┘       └────┘       └────┘       └────┘
  filled       filled       masked       empty
```

| Property | Value |
|----------|-------|
| Cell size | 44px × 44px |
| Border | 1px `#D2DAE0` (default), 1px `#005DAC` (focused) |
| Border radius | 8px |
| Text | Rubik 20px/600 `#2B2B2B`, centered |
| Masked character | `•` (bullet), same size |
| Gap between cells | 8px |
| Error state | Border 1px `#DA1E28` |
| Number of cells | 4 or 6 |
| Auto-advance | Focus moves to next cell on input |

---

### 9.22 Pagination

#### Mobile (Dot Indicators)

```
  ○  ○  ●  ○  ○
```

| Property | Value |
|----------|-------|
| Dot size | 8px (inactive), 8px (active) |
| Active color | `#005DAC` |
| Inactive color | `#D2DAE0` |
| Active shape | 8px circle or 16px pill (animated variant) |
| Gap between dots | 8px |

#### Desktop (Numbered)

```
  ◁  1  2  [3]  4  5  ...  12  ▷
```

| Property | Value |
|----------|-------|
| Page number | Rubik 14px/400 `#575756` |
| Active page | Rubik 14px/600 `#FFFFFF` on `#005DAC` bg, 32px circle |
| Arrow buttons | 32px circle, `#EFF2F4` bg, icon `#575756` |
| Disabled arrow | `#F2F2F2` bg, icon `#B3B3B3` |
| Gap | 4px between numbers |

---

### 9.23 Header / App Bar

#### Construction Anatomy

```
┌─────────────────────────────────────────────────┐
│  ← Back   Title (header-xs)        🔔  👤      │   height: 56px
│  24px     #2B2B2B centered         24px 24px    │   bg: #FFFFFF
│           or left-aligned                       │   border-bottom: 1px #F2F2F2
└─────────────────────────────────────────────────┘   padding: 0 16px
```

| Property | Value |
|----------|-------|
| Height | 56px |
| Background | `#FFFFFF` |
| Bottom border | 1px solid `#F2F2F2` |
| Horizontal padding | 16px |
| Title | Rubik 18px/600 `#2B2B2B` |
| Back arrow | 24px icon `#2B2B2B`, left-aligned |
| Right actions | 24px icons, 16px gap between icons |
| Touch targets | 44px for all interactive elements |

#### Branded Header Variant
| Property | Value |
|----------|-------|
| Background | `#005DAC` |
| Title color | `#FFFFFF` |
| Icon color | `#FFFFFF` |
| Bottom border | none |

---

### 9.24 Empty State

#### Construction Anatomy

```
┌─────────────────────────────────────────┐
│                                         │
│           [Illustration]                │  illustration: 120-160px
│              64px/80px                  │  centered
│              24px gap                   │
│         Title (header-sm)               │  Rubik 20px/600 #2B2B2B
│              8px gap                    │  centered
│       Description (body-md)             │  Rubik 14px/400 #575756
│              24px gap                   │  centered, max 280px
│         ┌── CTA Button ──┐             │  Primary or Outlined
│         └─────────────────┘             │
│                                         │
└─────────────────────────────────────────┘
```

---

### 9.25 Filter Bar

#### Construction Anatomy

```
┌────────────────────────────────────────────────┐
│ 🔽 Filters (2)  │  Sort: Relevance ▼  │ 128   │  height: 40px
│  label-md #575756│  label-md #575756   │results│  bg: #FFFFFF
└────────────────────────────────────────────────┘  border-bottom: 1px #F2F2F2
```

| Element | Spec |
|---------|------|
| Filter button | Icon 16px + "Filters" Rubik 12px/500 `#575756`, 4px gap |
| Active filter count | Count badge (Red-400 bg, white text, 16px circle) |
| Sort trigger | Text + chevron, Rubik 12px/500 `#575756` |
| Results count | Rubik 12px/400 `#B3B3B3`, right-aligned |
| Separator | 1px vertical `#F2F2F2` between sections |
| Row padding | 16px horizontal, 8px vertical |

---

## 10. Patterns & Blocks

### 10.1 List Item Pattern

```
┌─────────────────────────────────────────────────────────┐
│  [Avatar/Icon]  Primary text ──── subheading-md #2B2B2B │
│     40-48px     Secondary text ── body-sm #575756   ▸   │
│                 Tertiary text ─── body-xs #B3B3B3       │
├─────────────────────────────────────────────────────────┤  ← inset divider
│  Next item...                                           │
```

| Property | Value |
|----------|-------|
| Row height | Min 56px (single line) / 72px (two-line) / 88px (three-line) |
| Left element | Avatar (40-48px) or Icon container (40px circle) |
| Left gap | 12px |
| Right element | Chevron (20px `#B3B3B3`) or action icon or metadata text |
| Divider | Inset, aligned to text start |
| Padding | 16px horizontal |
| Vertical padding | 12px top/bottom |

### 10.2 Form Section Pattern

```
  Section Label ─── subheading-sm #575756, UPPERCASE optional
  4px gap
  ┌── Input 1 ──┐
  └──────────────┘
  16px gap
  ┌── Input 2 ──┐
  └──────────────┘
  24px gap
  Section Label 2
  ...
```

### 10.3 Screen Layout Template

```
┌────────────── Status Bar ──────────────┐  system
├────────────── App Bar (56px) ──────────┤  fixed top
├────────────────────────────────────────┤
│                                        │
│  16px margin                           │
│  ┌── Section 1 ─────────────────────┐  │
│  │  Content...                      │  │
│  └──────────────────────────────────┘  │
│  24px gap                              │
│  ┌── Section 2 ─────────────────────┐  │
│  │  Content...                      │  │
│  └──────────────────────────────────┘  │
│                                        │
│  16px margin                           │
├────────────────────────────────────────┤
│  Bottom CTA bar (optional, 72px)       │  fixed bottom
│  padding: 16px, shadow: elevation-2    │  bg: #FFFFFF
│  ┌── Full-width Primary Button ────┐   │
│  └─────────────────────────────────┘   │
└────────────────────────────────────────┘
```

### 10.4 Sticky Bottom CTA Bar

| Property | Value |
|----------|-------|
| Height | 72px |
| Background | `#FFFFFF` |
| Top border | 1px `#F2F2F2` or shadow elevation-2 |
| Padding | 16px |
| Button | Full-width Primary, 44px height |
| Safe area | Respect bottom safe area inset on iOS |

---

## Appendix: Quick Reference Cheat Sheet

### Do's
- Use Rubik for ALL text
- Use correct radius per component: 4px (tags, chips, small buttons), 8px (medium/large buttons, inputs, search bar, small carousel cards), 12px (listing cards, medium carousel cards)
- Use borders only on cards — **no shadows** on cards (per documentation)
- Use semantic colors from the defined scales
- Maintain 44px minimum touch targets (40px for MWeb buttons)
- Use 16px screen margins
- Use UPPERCASE for tag text
- Use outline (secondary) buttons only inside listing cards
- Chips default state has white fill with border stroke — active state has light blue fill with blue stroke

### Don'ts
- Never use Inter, Manrope, or system fonts
- Never use pill-shaped buttons (radius is 4px or 8px, never full)
- Never use drop shadows on cards — documentation explicitly says "Do not use any shadows as a signifier"
- Never use colors outside the defined palette
- Never place search bars inside colored containers — search bar fill contrasts with parent surface
- Never use solid-fill chips without stroke in default state — default chips have white fill + border
- Never go below 10px font size (body-xs minimum)
- Never use filled (primary) CTA buttons inside full-width listing cards — only outline buttons
- Never use small carousel cards with actions/CTAs — they are info-display only
- Never use horizontal carousel cards in vertical scroll listings — use full-width cards instead

---

*This blueprint is machine-readable and designed to be consumed by AI design tools, code generators, and human designers alike. All values are production-ready tokens.*
