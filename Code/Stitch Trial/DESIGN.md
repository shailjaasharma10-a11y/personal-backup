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

| Size Token | Diameter | Use Case |
|------------|----------|----------|
| `avatar-xs` | 32px | Inline mentions, comment threads |
| `avatar-sm` | 40px | List items, compact cards |
| `avatar-md` | 48px | Profile cards, doctor cards |
| `avatar-lg` | 56px | Profile headers |
| `avatar-xl` | 64px | Profile pages, large features |

- Circle: `radius-full`
- Border: 2px solid `#EFF2F4`
- Fallback: Initials on Blue-100 bg, Blue-400 text
- Touch target: 44px

### 8.3 Badge

#### Dot Badge

- Circle: 8px diameter
- Color: Red-400 `#DA1E28`
- Position: top-right of parent, offset -2px,-2px
- Border: 2px solid White (to separate from bg)

#### Count Badge

- Min-width: 16px, height: 16px
- Padding: 0 4px
- Background: Red-400 `#DA1E28` (or Red-500 `#B31921`)
- Text: White, Rubik 10px/700
- Radius: `radius-full`
- Position: top-right of parent
- Border: 2px solid White

### 8.4 Star Rating

| Property | Value |
|----------|-------|
| Filled star color | `#FDA416` (YellowOrange-400) |
| Empty star color | `#DADADA` (Gray-200) |
| Star size | 16px (in cards) or 20px (in detail views) |
| Gap between stars | 2px |
| Rating text | Rubik 12px/500 `#2B2B2B`, 4px after last star |
| Review count | Rubik 12px/400 `#B3B3B3`, in parentheses |

### 8.5 Status Dot

8px circle + 8px gap + label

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

#### Size Table

| Size | Container Height | Radius | Font Style |
|------|-----------------|--------|------------|
| **S (Small)** | 24px | 4px | body-sm 12px/500 |
| **M (Medium)** | 40px | 8px | header-xs 18px/600 |
| **L (Large)** | 48px | 8px | header-xs 18px/600 |

#### Platform-Specific Defaults

**Banners:** Height 24px, no icon. Padding: 8px horizontal, 4px vertical.

**App/MWeb:** Height 40px, icon 16px. Padding: 12px horizontal. Icon-to-label gap: 8px. Min width: 84px, max width: 320px.

**DWeb:** Height 48px, icon 24px. Padding: 12px horizontal. Icon-to-label gap: 8px. Min width: 84px, max width: 320px.

#### Variants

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
- Loading state: Replace label with 20px spinner, maintain button width

---

### 9.2 Chips

#### Anatomy (App/MWeb)

- Height: Fixed 32px
- Padding: 8px (all sides)
- Radius: 4px
- Gap between internal elements: 4px
- Internal icons (filter, chevron, chip icon): 16px

#### Default State

| Property | Value |
|----------|-------|
| Fill | `#FFFFFF` |
| Stroke | `#F2F2F2` |
| Height | 32px |
| Padding | 8px |
| Gap | 4px |
| Corner radius | 4px |

#### Active State

| Property | Value |
|----------|-------|
| Fill | `#F0F9FF` |
| Stroke | `#005DAC` |
| Height | 32px |
| Padding | 8px |
| Gap | 4px |
| Corner radius | 4px |

#### Layout Rules
- Horizontal scroll container, no wrapping
- Gap between chips: 8px
- Container horizontal padding: 16px
- Overflow: scroll with hidden scrollbar
- Default state: white fill + border stroke
- Active state: light blue fill + blue border

---

### 9.3 Tags

Tags are small inline labels for status, categories, and metadata (e.g., "RECOMMENDED", "QUICK CONFIRMATION").

#### Anatomy (App/MWeb)

- Height: 20px (App/MWeb), 24px (DWeb)
- Padding: 4px 8px
- Gap: 2px
- Radius: 4px
- Text: Rubik 10px/500, UPPERCASE, 1% letter spacing

#### Semantic Variants

| Variant | Background | Text Color | Icon Color | Use Case |
|---------|-----------|------------|------------|----------|
| **Blue / Info** | `#F0F9FF` | `#005DAC` | `#005DAC` | Distance, info |
| **Green / Success** | `#E8FCCF` | `#64A70B` | `#64A70B` | Availability, confirmed |
| **Orange / Warning** | `#FFEEE5` | `#FF5500` | `#FF5500` | Promotions, highlights |
| **Yellow / Caution** | `#FFF3E0` | `#CF8612` | `#CF8612` | Pending, caution |
| **Red / Error** | `#FCEDEE` | `#DA1E28` | `#DA1E28` | Expired, critical |
| **Gray / Neutral** | `#F2F2F2` | `#575756` | `#575756` | Metadata, counts |

#### Rules
- Tags in cards are non-interactive (display only)
- Tags in filters can have a dismiss (×) icon
- Multiple tags in a row: 8px gap between tags
- Text is always UPPERCASE

---

### 9.4 Search Bar

#### Anatomy

- Height: 44px
- Padding: 12px all sides
- Gap: 4px between internal elements
- Radius: 8px
- Placeholder text: Rubik 14px/400, color `#B3B3B3`
- Icon divider (between right-side icons): 20px × 1px, `#DADADA`

#### Surface Variants

| Context | Fill |
|---------|------|
| On white surface | `#EFF2F4` |
| On ExtraLight BlushGray surface | `#FFFFFF` |

> **Rule**: Search bar fill contrasts with its parent surface — gray on white, white on gray.

---

### 9.5 Text Input

#### States

| State | Border | Label Color | Helper Color |
|-------|--------|-------------|-------------|
| **Default** | 1px `#D2DAE0` | `#575756` | `#B3B3B3` |
| **Focus** | 1px `#005DAC` | `#005DAC` | `#B3B3B3` |
| **Error** | 1px `#DA1E28` | `#DA1E28` | `#DA1E28` |
| **Disabled** | 1px `#DADADA` | `#B3B3B3` | `#B3B3B3` |
| **Filled** | 1px `#D2DAE0` | `#575756` | `#B3B3B3` |

#### Specs
- Height: 44px, Radius: 8px
- Label: Rubik 12px/500 `#575756`, 4px above input
- Value text: Rubik 14px/400 `#2B2B2B`
- Helper text: Rubik 12px/400 `#B3B3B3`, 4px below input
- Internal padding: 12px horizontal
- Between stacked inputs: 16px
- Right icon: 20px, 12px from right edge

---

### 9.6 Text Area

Same as Text Input, multi-line:

| Property | Value |
|----------|-------|
| Min height | 88px (3 lines) |
| Resize | Vertical only |
| Character count | Rubik 12px/400 `#B3B3B3`, bottom-right, 4px below border |

---

### 9.7 Checkbox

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
| Label gap | 8px |
| Label text | Rubik 14px/400 `#2B2B2B` |
| Spacing between items | 8px |
| Container height per row | 44px |

---

### 9.8 Radio Button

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
| Label gap | 8px |
| Label text | Rubik 14px/400 `#2B2B2B` |
| Spacing between items | 8px |

---

### 9.9 Dropdown / Select

#### Trigger (Closed)
- Height: 44px, Radius: 8px, Border: 1px `#D2DAE0`
- Value text: Rubik 14px/400 `#2B2B2B`, padding 12px left
- Chevron: 20px `#575756`, 12px from right

#### Menu (Open)
- Border: 1px `#EFF2F4`, Radius: 8px, Shadow: `elevation-2`, bg: `#FFFFFF`
- Each row: 44px height, Rubik 14px/400 `#2B2B2B`, padding 12px horizontal
- Selected option: `#005DAC` text + checkmark right-aligned
- Hover bg: `#F0F9FF`
- Max visible: 5 rows, then scroll
- Menu offset from trigger: 4px below

---

### 9.10 Tabs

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

#### Variants
- **Fixed tabs**: Equal-width, fill container
- **Scrollable tabs**: Intrinsic width, horizontally scrollable
- **Icon tabs**: 24px icon above label, 4px gap
- **Icon-only tabs**: 24px icon centered, no label

---

### 9.11 Segmented Buttons

| State | Background | Text Color |
|-------|-----------|------------|
| **Selected** | `#005DAC` | `#FFFFFF` |
| **Unselected** | `#FFFFFF` | `#575756` |
| **Container** | `#EFF2F4` | — |

| Property | Value |
|----------|-------|
| Container bg | `#EFF2F4` |
| Container padding | 2px |
| Container radius | 8px |
| Segment radius | 6px |
| Height | 36px (App/MWeb), 40px (DWeb) |
| Text | Rubik 12px/500 |
| Min segment width | 80px |

---

### 9.12 Cards

Doctor Cards are the primary card type in the Bajaj context, used throughout the doctor-booking journey.

#### Doctor Card Sections

| # | Section | Description |
|---|---------|-------------|
| 1 | **Doctor Details** | Avatar + Name + Speciality + Degree + Experience + Positive % |
| 2 | **Location/Language** | Clinic name + Distance |
| 3 | **Price** | Consultation fee + Strikethrough MRP + Discount |
| 4 | **Availability and CTA** | Next available slot + "Book Appointment" button |
| 5 | **Taggings** | Tags like "QUICK CONFIRMATION", "TREATMENTS COVERED" |

> **Rule**: Do not use any shadows on cards. Cards rely on borders only.

#### Card Type 1: Full Width Card (Listing Page)

**Use on listing pages only. Only secondary (outline) CTA.**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | Middle |
| Padding | 12px top/bottom, 0px sides |
| Gap (between sections) | 12px |
| Corner radius | 12px |
| Background | `#FFFFFF` |
| Border | 1px solid `#EFF2F4` |
| Shadow | none |

Section 1 — Doctor Details:

| Element | Style |
|---------|-------|
| Avatar | 48–56px circular, no border in listing |
| Wishlist heart | 24px icon, `#575756` (unfilled), top-right |
| Doctor Name | Rubik 16px/600 `#2B2B2B` |
| Speciality | Rubik 14px/400 `#575756` |
| Degree | Rubik 12px/400 `#575756`, truncated with "..." |
| Experience | Icon + "2 yrs exp." Rubik 12px/400 `#575756` |
| Positive % | Green tint tag |

Section 3 — Price:

| Element | Style |
|---------|-------|
| Fee | Rubik 16px/600 `#2B2B2B` |
| Discount | Rubik 12px/500 `#64A70B` (Green-400) |
| MRP (strikethrough) | Rubik 12px/400 `#B3B3B3`, line-through |

Section 4 — Availability and CTA:

| Element | Style |
|---------|-------|
| "Available next:" label | Rubik 12px/400 `#B3B3B3` |
| Time/Date | Rubik 12px/500 `#2B2B2B` |
| CTA | **Outline Button** (M), height 40px, `#005DAC` |

> **Rule**: Full-width listing cards use only the secondary (outline) CTA. Never use a filled/primary button here.

#### Card Type 2: Medium Carousel Card

**Use in carousel sections. Max 2 actions. Only secondary CTA.**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | Top |
| Padding | 12px top/bottom, 0px sides |
| Gap | 16px |
| Corner radius | 12px |
| Width | ~260px |

> Note: Price + CTA must appear together in the same section.

#### Card Type 3: Small Carousel Card

**Use for information display only. No actions, no price.**

| Property | Value |
|----------|-------|
| Direction | Vertical |
| Align | Middle |
| Padding | 12px top/bottom, 0px sides |
| Gap | 8px |
| Corner radius | 8px |
| Width | ~160px |

#### General Card Rules

| Rule | Detail |
|------|--------|
| No shadows | Cards use border only — never shadows |
| Full-width listing | Only secondary (outline) CTA |
| Medium carousel | Only secondary CTA. Max 2 actions |
| Small cards | No actions, display info only |
| Vertical scroll (listing) | Use Full Width Cards only |
| Horizontal scroll (carousel) | Use Medium or Small Carousel Cards only |

#### Service Card

| Element | Spec |
|---------|------|
| Icon container | 40px circle, bg `#F0F9FF`, icon 20px `#005DAC` |
| Icon-to-text gap | 12px |
| Chevron | 20px `#B3B3B3`, right-aligned, vertically centered |
| Card padding | 16px |
| Title | subheading-md `#2B2B2B` |
| Description | body-sm `#575756` |

---

### 9.13 Bottom Sheet

| Property | Value |
|----------|-------|
| Overlay | `rgba(0,0,0,0.4)` |
| Sheet bg | `#FFFFFF` |
| Top radius | 12px |
| Handle bar | 32px × 4px, `#DADADA`, centered, 8px from top, radius-full |
| Header padding | 16px |
| Title | Rubik 18px/600 `#2B2B2B` |
| Close icon | 24px `#575756` |
| Divider | 1px `#F2F2F2` |
| Content padding | 16px |
| Content max-height | 70vh (then scroll) |
| Footer divider | 1px `#F2F2F2` |
| Footer padding | 16px |
| Footer buttons | Ghost (left) + Primary (right), 8px gap |

---

### 9.14 Pop-up / Dialog / Modal

| Property | Value |
|----------|-------|
| Overlay | `rgba(0,0,0,0.4)` |
| Dialog bg | `#FFFFFF` |
| Border radius | 8px |
| Shadow | elevation-3 |
| Padding | 24px |
| Max width | 320px (mobile), 480px (desktop) |
| Icon (optional) | 48px, centered above title |
| Title | Rubik 20px/600 `#2B2B2B`, center-aligned |
| Title-to-body gap | 8px |
| Body | Rubik 14px/400 `#575756`, center-aligned |
| Body-to-buttons gap | 24px |
| Button layout | Side by side (8px gap) or stacked (full-width, 8px gap) |
| Close icon | Optional, 24px `#575756`, top-right, 16px from edges |

---

### 9.15 Snackbar / Toast

| Property | Value |
|----------|-------|
| Background | `#1A1A1A` (Gray-600) |
| Text color | `#FFFFFF` |
| Border radius | 8px |
| Shadow | elevation-2 |
| Height | Auto (min 48px) |
| Padding | 12px 16px |
| Position | Bottom of screen, 16px from edges and bottom |
| Icon | 20px, semantic color |
| Icon-to-text gap | 12px |
| Action button | Rubik 14px/500, `#C9E2F8`, no bg |
| Dismiss icon | 20px `#B3B3B3`, right-aligned |
| Duration | 4 seconds auto-dismiss |
| Animation | Slide up 300ms ease-out |

#### Semantic Variants

| Type | Icon Color | Optional Left Border |
|------|-----------|----------------------|
| **Success** | `#64A70B` | 4px `#64A70B` |
| **Error** | `#DA1E28` | 4px `#DA1E28` |
| **Warning** | `#FDA416` | 4px `#FDA416` |
| **Info** | `#005DAC` | 4px `#005DAC` |

---

### 9.16 Tooltip / Nudge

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
| Dismiss | × icon 16px `#FFFFFF` |
| Max width | 280px |

---

### 9.17 Accordion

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
| Expanded bg (optional) | `#FFFFFF` or `#F0F9FF` |

> **Rule**: Do not replace the chevron with plus/minus icons. Do not place icons before heading text.

---

### 9.18 Progress Bar

#### Linear

| Property | Value |
|----------|-------|
| Track bg | `#F2F2F2` (Gray-100) |
| Fill bg | `#005DAC` (Blue-400) |
| Height | 4px (thin) / 8px (default) |
| Border radius | radius-full (pill) |
| Label (optional) | Rubik 12px/500 `#2B2B2B`, right-aligned above bar |

#### Circular

| Property | Value |
|----------|-------|
| Sizes | 40px / 56px / 80px |
| Track stroke | 4px `#F2F2F2` |
| Fill stroke | 4px `#005DAC` |
| Center text | Rubik 14px/600 `#2B2B2B` (percentage) |
| Stroke cap | Round |

#### Segmented (Stepper)

| Element | Complete | Active | Pending |
|---------|---------|--------|---------|
| Circle (24px) | `#005DAC` fill, ✓ white | `#005DAC` border, `#FFFFFF` fill | `#D2DAE0` border |
| Connector (2px) | `#005DAC` | `#005DAC` left, `#D2DAE0` right | `#D2DAE0` |
| Label (12px/500) | `#005DAC` | `#005DAC` | `#B3B3B3` |

---

### 9.19 Slider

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

---

### 9.20 Stepper (Interactive)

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

| Property | Value |
|----------|-------|
| Cell size | 44px × 44px |
| Border (default) | 1px `#D2DAE0` |
| Border (focused) | 1px `#005DAC` |
| Border (error) | 1px `#DA1E28` |
| Border radius | 8px |
| Text | Rubik 20px/600 `#2B2B2B`, centered |
| Masked character | • (bullet), same size |
| Gap between cells | 8px |
| Number of cells | 4 or 6 |
| Auto-advance | Focus moves to next cell on input |

---

### 9.22 Pagination

#### Mobile (Dot Indicators)

| Property | Value |
|----------|-------|
| Dot size | 8px (inactive and active) |
| Active color | `#005DAC` |
| Inactive color | `#D2DAE0` |
| Active shape | 8px circle or 16px pill (animated variant) |
| Gap between dots | 8px |

#### Desktop (Numbered)

| Property | Value |
|----------|-------|
| Page number | Rubik 14px/400 `#575756` |
| Active page | Rubik 14px/600 `#FFFFFF` on `#005DAC` bg, 32px circle |
| Arrow buttons | 32px circle, `#EFF2F4` bg, icon `#575756` |
| Disabled arrow | `#F2F2F2` bg, icon `#B3B3B3` |
| Gap | 4px between numbers |

#### Rules
- Truncation (ellipsis) appears when current page is more than 5 pages from first or last page.
- Double truncation when current page is 5+ pages from both ends simultaneously.
- Ellipsis is not clickable.
- Each listing page displays exactly 10 items.
- Pagination must always be placed after the listing ends.

---

### 9.23 Header / App Bar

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
| Title character limit | 4–24 characters |

#### Branded Header Variant

| Property | Value |
|----------|-------|
| Background | `#005DAC` |
| Title color | `#FFFFFF` |
| Icon color | `#FFFFFF` |
| Bottom border | none |

---

### 9.24 Empty State

- Illustration: 120–160px, centered
- Gap below illustration: 24px
- Title: Rubik 20px/600 `#2B2B2B`, centered
- Gap below title: 8px
- Description: Rubik 14px/400 `#575756`, centered, max-width 280px
- Gap below description: 24px
- CTA: Primary or Outlined button

---

### 9.25 Filter Bar

| Element | Spec |
|---------|------|
| Height | 40px |
| Background | `#FFFFFF` |
| Bottom border | 1px `#F2F2F2` |
| Filter button | Icon 16px + "Filters" Rubik 12px/500 `#575756`, 4px gap |
| Active filter count | Count badge, Red-400 bg, white text, 16px circle |
| Sort trigger | Text + chevron, Rubik 12px/500 `#575756` |
| Results count | Rubik 12px/400 `#B3B3B3`, right-aligned |
| Separator | 1px vertical `#F2F2F2` between sections |
| Row padding | 16px horizontal, 8px vertical |

---

## 10. Patterns & Blocks

### 10.1 List Item Pattern

| Property | Value |
|----------|-------|
| Row height | Min 56px (single) / 72px (two-line) / 88px (three-line) |
| Left element | Avatar (40–48px) or Icon container (40px circle) |
| Left gap | 12px |
| Right element | Chevron (20px `#B3B3B3`) or action icon or metadata |
| Divider | Inset, aligned to text start |
| Padding | 16px horizontal, 12px vertical |

Text styles:
- Primary: subheading-md `#2B2B2B`
- Secondary: body-sm `#575756`
- Tertiary: body-xs `#B3B3B3`

### 10.2 Form Section Pattern

- Section label: subheading-sm `#575756`, UPPERCASE optional, 4px above first input
- Between inputs: 16px gap
- Between sections: 24px gap

### 10.3 Screen Layout Template

- Status bar: system
- App bar: 56px, fixed top, bg `#FFFFFF`, bottom border 1px `#F2F2F2`
- Page margin: 16px left/right
- Section gap: 24px vertical
- Bottom CTA bar (optional): 72px, bg `#FFFFFF`, top border 1px `#F2F2F2` or elevation-2, padding 16px, full-width primary button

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

## Appendix: Quick Reference

### Do's
- Use Rubik for ALL text
- Radius: 4px (tags, chips, small buttons), 8px (medium/large buttons, inputs, search bar, small carousel cards), 12px (listing cards, medium carousel cards)
- Borders only on cards — no shadows
- Maintain 44px minimum touch targets (40px for MWeb buttons)
- Use 16px screen margins
- Tag text always UPPERCASE
- Outline (secondary) buttons only inside listing cards
- Chips: white fill + border stroke (default), light blue fill + blue border (active)

### Don'ts
- Never use Inter, Manrope, or system fonts
- Never use pill-shaped buttons (radius is 4px or 8px, never full)
- Never use drop shadows on cards
- Never use colors outside the defined palette
- Never place search bars inside colored containers
- Never use solid-fill chips without stroke in default state
- Never go below 10px font size
- Never use filled (primary) CTA inside full-width listing cards
- Never use small carousel cards with actions/CTAs
- Never use horizontal carousel cards in vertical scroll listings

---

*All values are production-ready tokens. This document is the single source of truth for the Bajaj Finserv Health design system.*
