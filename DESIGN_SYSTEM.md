# Quick Collect — Web Design System (Foundations v1.0)

> **Status:** Foundations Locked (`v1.0`) · **UI Components:** Reserved for Phase 2 (intentionally excluded until designer components are finalized)
> **Figma Source of Truth:** [Quick-Collect-Website (`BqgpkdWFZkzAqaYxYiRkGg`)](https://www.figma.com/design/BqgpkdWFZkzAqaYxYiRkGg/Quick-Collect-Website) — Page `01 · Foundations` (`10:2`)
> **Audience:** Frontend Engineers & AI Coding Agents building the Quick Collect marketing and web platform (`quickcollects.com`).

---

## 1. Brand Identity & Product Context

- **Company:** Quick Collect — a cross-border fintech & remittance platform (FINTRAC-registered Money Services Business, Reg. No. `M20573040`) connecting North America with Africa for international money transfers, multi-currency accounts, and referral rewards.
- **Core Brand Inputs:**
  - **Primary Brand Color:** `#FC4E04` (`brand/500`) — Electric Vermilion Orange
  - **Secondary / Accent Colors:** `#000000` (`neutral/1000`, Pure Black) and `#FFFFFF` (`neutral/0`, Pure White)
  - **Neutral Undertone:** Pure Monochrome Neutral (zero blue/warm cast so `#FC4E04`, `#000000`, and `#FFFFFF` remain razor-sharp)
  - **Canonical Typeface:** `PP Telegraf` *(all headings, UI, body, and numerals with `tabular-nums`)*
- **Visual Direction:**
  - **Tone:** Trustworthy, High-Velocity, Modern, and Approachable.
  - **Theme Strategy:** Light-first canvas (`#FFFFFF`) paired with high-contrast **Inverse Dark bands** (`#000000` / `#141414`) for live FX rate banners, security/FINTRAC trust strips, and footer sections.
  - **Surface Hierarchy:** Clean `1px` border-driven static surfaces (`--qc-color-border-subtle`) paired with subtle layered elevation shadows reserved strictly for floating/interactive layers (sticky header, mega-menus, Country Selector popover, floating app-install QR widget, mobile drawer, and modals).
- **Site Navigation Architecture (Target Revamp IA):**
  1. **Product** → *International Transfers*, *Accounts*
  2. **Company** → *About Us*, *Blog*, *Help Center*
  3. **Rewards** → *Referral Program*
  4. **Resources** → *AML/KYC Policy*, *Terms and Conditions*, *Privacy Policy*, *Referral Terms*, *Security / Fraud Prevention*
  5. **Country Selector** *(header switcher with circular flags)*
  6. **Download App** *(primary CTA)*

---

## 2. Color System (Two-Tier Token Architecture)

> **Hard Rule for Agents:** Never use raw hex codes or `--qc-primitive-*` variables directly inside UI styles. Always bind UI properties to **`--qc-color-*` semantic tokens**.

### 2.1 Primitive Color Scales (`Primitives / Color`)

| Scale | 0 | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 | 1000 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`brand`** | — | `#FFF4ED` | `#FFE6D5` | `#FECCAA` | `#FD9F6B` | `#FC6E2D` | **`#FC4E04`** | `#D43B00` | `#B83200` | `#942900` | `#772306` | `#410F02` | — |
| **`neutral`** | **`#FFFFFF`** | `#FAFAFA` | `#F5F5F5` | `#E5E5E5` | `#D4D4D4` | `#A3A3A3` | `#737373` | `#525252` | `#404040` | `#262626` | `#141414` | `#0A0A0A` | **`#000000`** |

**Extended Dark Neutral Primitives:**
- `neutral/725` (`--qc-primitive-neutral-725`): **`#353535`** *(Elevated monochrome dark neutral for Desktop & Tablet FX calculator panels)*
- `neutral/750` (`--qc-primitive-neutral-750`): **`#333030`** *(Warm charcoal dark surface for FX conversion fields & elevated dark inputs)*
| **`success`** | — | `#ECFDF3` | `#D1FADF` | `#A6F4C5` | `#6CE9A6` | `#32D583` | `#12B76A` | `#079455` | `#067647` | `#085D3A` | `#054F31` | `#053321` | — |
| **`warning`** | — | `#FFFAEB` | `#FEF0C7` | `#FEDF89` | `#FEC84B` | `#FDB022` | `#F79009` | `#DC6803` | `#B54708` | `#93370D` | `#7A2E0E` | `#4E1D09` | — |
| **`error`** | — | `#FEF3F2` | `#FEE4E2` | `#FECDCA` | `#FDA29B` | `#F97066` | `#F04438` | `#D92D20` | `#B42318` | `#912018` | `#7A271A` | `#55160C` | — |
| **`info`** | — | `#EFF8FF` | `#D1E9FF` | `#B2DDFF` | `#84CAFF` | `#53B1FD` | `#2E90FA` | `#1570EF` | `#175CD3` | `#1849A9` | `#194185` | `#102A56` | — |

**Alpha / Overlay Primitives:**
- `alpha/transparent`: `rgba(0, 0, 0, 0)`
- `alpha/black-5`: `rgba(0, 0, 0, 0.05)` · `alpha/black-10`: `rgba(0, 0, 0, 0.10)` · `alpha/black-20`: `rgba(0, 0, 0, 0.20)` · `alpha/black-40`: `rgba(0, 0, 0, 0.40)` · `alpha/black-60`: `rgba(0, 0, 0, 0.60)`
- `alpha/white-10`: `rgba(255, 255, 255, 0.10)` · `alpha/white-20`: `rgba(255, 255, 255, 0.20)` · `alpha/white-40`: `rgba(255, 255, 255, 0.40)` · `alpha/white-80`: `rgba(255, 255, 255, 0.80)`
- `alpha/brand-12`: `rgba(252, 78, 4, 0.12)` · `alpha/brand-25`: `rgba(252, 78, 4, 0.25)`

### 2.2 Semantic Color Tokens (`Semantic / Color`) — 1:1 Figma ↔ CSS Mapping

| Figma Variable (`Semantic / Color`) | CSS Custom Property | Alias Target | Resolved Hex / RGBA | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `bg/canvas` | `--qc-color-bg-canvas` | `neutral/0` | `#FFFFFF` | Main page canvas |
| `bg/subtle` | `--qc-color-bg-subtle` | `neutral/50` | `#FAFAFA` | Alternating section bands, subtle panels |
| `bg/muted` | `--qc-color-bg-muted` | `neutral/100` | `#F5F5F5` | Table headers, calculator input wells |
| `bg/inverse` | `--qc-color-bg-inverse` | `neutral/1000` | `#000000` | Dark hero FX headers, trust strips, footer |
| `bg/brand-tint` | `--qc-color-bg-brand-tint` | `brand/50` | `#FFF4ED` | Eyebrow pills, soft highlight callouts |
| `surface/default` | `--qc-color-surface-default` | `neutral/0` | `#FFFFFF` | Cards, inputs, nav bar |
| `surface/raised` | `--qc-color-surface-raised` | `neutral/0` | `#FFFFFF` | Dropdowns, popovers, modals (with shadow) |
| `surface/sunken` | `--qc-color-surface-sunken` | `neutral/100` | `#F5F5F5` | Inset wells, disabled input surfaces |
| `surface/inverse` | `--qc-color-surface-inverse` | `neutral/900` | `#141414` | Cards sitting on `#000000` inverse bands |
| `surface/inverse-elevated` | `--qc-color-surface-inverse-elevated` | `neutral/725` | `#353535` | Elevated dark widget container (Desktop & Tablet FX calculator panel) |
| `surface/inverse-input` | `--qc-color-surface-inverse-input` | `neutral/750` | `#333030` | Conversion field & elevated dark input backgrounds |
| `surface/overlay` | `--qc-color-surface-overlay` | `alpha/black-60` | `rgba(0,0,0,0.60)` | Modal & mobile drawer backdrop scrim |
| `text/primary` | `--qc-color-text-primary` | `neutral/1000` | `#000000` | Headings, primary copy |
| `text/secondary` | `--qc-color-text-secondary` | `neutral/600` | `#525252` | Supporting copy, descriptions |
| `text/tertiary` | `--qc-color-text-tertiary` | `neutral/500` | `#737373` | Captions, placeholders, metadata |
| `text/disabled` | `--qc-color-text-disabled` | `neutral/400` | `#A3A3A3` | Disabled text |
| `text/inverse` | `--qc-color-text-inverse` | `neutral/0` | `#FFFFFF` | Primary text on dark `#000000`/`#141414` bands |
| `text/inverse-muted` | `--qc-color-text-inverse-muted` | `neutral/400` | `#A3A3A3` | Secondary text on dark bands |
| `text/brand` | `--qc-color-text-brand` | `brand/600` | `#D43B00` | Accessible orange links/eyebrows on light surfaces |
| `text/on-brand` | `--qc-color-text-on-brand` | `neutral/1000` | `#000000` | Primary ink on `#FC4E04` buttons/badges |
| `text/on-brand-light` | `--qc-color-text-on-brand-light` | `neutral/0` | `#FFFFFF` | White text on `#D43B00`+ or large bold brand headings |
| `border/subtle` | `--qc-color-border-subtle` | `neutral/200` | `#E5E5E5` | Card borders, dividers, table rules |
| `border/default` | `--qc-color-border-default` | `neutral/300` | `#D4D4D4` | Form input borders, interactive card edges |
| `border/strong` | `--qc-color-border-strong` | `neutral/1000` | `#000000` | Active tabs, high-contrast outlines |
| `border/focus` | `--qc-color-border-focus` | `brand/500` | `#FC4E04` | Keyboard focus rings |
| `border/inverse` | `--qc-color-border-inverse` | `neutral/800` | `#262626` | Dividers/cards inside dark inverse sections |
| `border/brand` | `--qc-color-border-brand` | `brand/500` | `#FC4E04` | Highlighted promo/referral borders |
| `border/flag-hairline` | `--qc-color-border-flag-hairline` | `alpha/black-10` | `rgba(0,0,0,0.10)` | Mandatory 1px inner border on circular country flags |
| `icon/primary` | `--qc-color-icon-primary` | `neutral/1000` | `#000000` | Default UI icons |
| `icon/secondary` | `--qc-color-icon-secondary` | `neutral/600` | `#525252` | Nav chevrons, subtle icons |
| `icon/muted` | `--qc-color-icon-muted` | `neutral/400` | `#A3A3A3` | Disabled/decorative icons |
| `icon/brand` | `--qc-color-icon-brand` | `brand/500` | `#FC4E04` | Feature accents, active indicators |
| `icon/on-brand` | `--qc-color-icon-on-brand` | `neutral/1000` | `#000000` | Icons inside primary `#FC4E04` CTAs |
| `icon/inverse` | `--qc-color-icon-inverse` | `neutral/0` | `#FFFFFF` | Icons on dark surfaces |
| `action/primary/bg-default` | `--qc-color-action-primary-bg-default` | `brand/500` | `#FC4E04` | Primary CTA background |
| `action/primary/bg-hover` | `--qc-color-action-primary-bg-hover` | `brand/600` | `#D43B00` | Primary CTA hover |
| `action/primary/bg-active` | `--qc-color-action-primary-bg-active` | `brand/700` | `#B83200` | Primary CTA pressed |
| `action/primary/bg-disabled` | `--qc-color-action-primary-bg-disabled` | `neutral/200` | `#E5E5E5` | Primary CTA disabled |
| `action/primary/fg-default` | `--qc-color-action-primary-fg-default` | `neutral/1000` | `#000000` | Primary CTA label/icon (`6.23:1` AA) |
| `action/primary/fg-hover` | `--qc-color-action-primary-fg-hover` | `neutral/0` | `#FFFFFF` | Optional white label on `brand/600` hover (`4.75:1` AA) |
| `action/primary/fg-disabled` | `--qc-color-action-primary-fg-disabled` | `neutral/400` | `#A3A3A3` | Primary CTA disabled label |
| `action/secondary/bg-default` | `--qc-color-action-secondary-bg-default` | `neutral/1000` | `#000000` | Secondary high-contrast black CTA |
| `action/secondary/bg-hover` | `--qc-color-action-secondary-bg-hover` | `neutral/800` | `#262626` | Secondary CTA hover |
| `action/secondary/bg-active` | `--qc-color-action-secondary-bg-active` | `neutral/700` | `#404040` | Secondary CTA pressed |
| `action/secondary/bg-disabled` | `--qc-color-action-secondary-bg-disabled` | `neutral/200` | `#E5E5E5` | Secondary CTA disabled |
| `action/secondary/fg-default` | `--qc-color-action-secondary-fg-default` | `neutral/0` | `#FFFFFF` | Secondary CTA label (`21:1` AAA) |
| `action/secondary/fg-disabled` | `--qc-color-action-secondary-fg-disabled` | `neutral/400` | `#A3A3A3` | Secondary CTA disabled label |
| `action/ghost/bg-default` | `--qc-color-action-ghost-bg-default` | `alpha/transparent` | `transparent` | Ghost/nav item resting bg |
| `action/ghost/bg-hover` | `--qc-color-action-ghost-bg-hover` | `neutral/100` | `#F5F5F5` | Ghost/nav item hover |
| `action/ghost/bg-active` | `--qc-color-action-ghost-bg-active` | `neutral/200` | `#E5E5E5` | Ghost/nav item active |
| `action/ghost/fg-default` | `--qc-color-action-ghost-fg-default` | `neutral/1000` | `#000000` | Ghost/nav item label |
| `action/ghost/fg-disabled` | `--qc-color-action-ghost-fg-disabled` | `neutral/400` | `#A3A3A3` | Ghost/nav item disabled label |
| `status/success/{fg,bg,border,solid}` | `--qc-color-status-success-*` | `success/{700,50,200,600}` | `#067647` / `#ECFDF3` / `#A6F4C5` / `#079455` | Completed transfer, KYC verified, positive rate |
| `status/warning/{fg,bg,border,solid}` | `--qc-color-status-warning-*` | `warning/{700,50,200,600}` | `#B54708` / `#FFFAEB` / `#FEDF89` / `#DC6803` | Pending verification, rate alerts |
| `status/error/{fg,bg,border,solid}` | `--qc-color-status-error-*` | `error/{700,50,200,600}` | `#B42318` / `#FEF3F2` / `#FECDCA` / `#D92D20` | Failed transfer, validation, fraud warning |
| `status/info/{fg,bg,border,solid}` | `--qc-color-status-info-*` | `info/{700,50,200,600}` | `#175CD3` / `#EFF8FF` / `#B2DDFF` / `#1570EF` | FINTRAC notices, informational tips |

### 2.3 WCAG 2.1 AA Contrast Matrix (Verified)

| Pairing | Foreground | Background | Ratio | WCAG 2.1 Level | Rule |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Primary CTA (Default) | `#000000` (`action/primary/fg-default`) | `#FC4E04` (`action/primary/bg-default`) | **6.23:1** | **AA Pass** | Default for all normal-size text on `#FC4E04` |
| Primary CTA (White on Brand 500) | `#FFFFFF` (`text/on-brand-light`) | `#FC4E04` (`brand/500`) | **3.37:1** | **AA Large / UI Only** | **NEVER** use `<18px` white text on `#FC4E04`; use `#000000` or darken bg to `brand/600` (`#D43B00`) |
| Primary Hover (White on Brand 600) | `#FFFFFF` (`action/primary/fg-hover`) | `#D43B00` (`action/primary/bg-hover`) | **4.75:1** | **AA Pass** | Safe for normal text |
| Brand Link / Eyebrow on Canvas | `#D43B00` (`text/brand`) | `#FFFFFF` (`bg/canvas`) | **4.75:1** | **AA Pass** | Always use `text/brand` (`brand/600`), not `brand/500`, for small orange text on white |
| Brand Link / Eyebrow on Subtle | `#D43B00` (`text/brand`) | `#FAFAFA` (`bg/subtle`) | **4.55:1** | **AA Pass** | Passes AA on tinted sections too |
| Secondary CTA (Black + White) | `#FFFFFF` (`action/secondary/fg-default`) | `#000000` (`action/secondary/bg-default`) | **21.00:1** | **AAA Pass** | Maximum fintech legibility |
| Body Text on Canvas | `#000000` (`text/primary`) | `#FFFFFF` (`bg/canvas`) | **21.00:1** | **AAA Pass** | Default reading contrast |
| Secondary Text on Subtle | `#525252` (`text/secondary`) | `#FAFAFA` (`bg/subtle`) | **7.49:1** | **AAA Pass** | Descriptions & legal copy |
| Tertiary Text on Subtle | `#737373` (`text/tertiary`) | `#FAFAFA` (`bg/subtle`) | **4.54:1** | **AA Pass** | Metadata & captions |
| Success Badge | `#067647` (`status/success/fg`) | `#ECFDF3` (`status/success/bg`) | **5.40:1** | **AA Pass** | Transfer completed / verified |
| Warning Badge | `#B54708` (`status/warning/fg`) | `#FFFAEB` (`status/warning/bg`) | **5.20:1** | **AA Pass** | Pending KYC / alert |
| Error Badge | `#B42318` (`status/error/fg`) | `#FEF3F2` (`status/error/bg`) | **6.05:1** | **AA Pass** | Error / fraud warning |
| Info Badge | `#175CD3` (`status/info/fg`) | `#EFF8FF` (`status/info/bg`) | **5.57:1** | **AA Pass** | FINTRAC / info callout |

---

## 3. Responsive Typography System

### 3.1 Font Family Stack
- **Production CSS Stack (`--qc-font-primary`):** `'PP Telegraf', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Figma Note:** Because `PP Telegraf` is a commercial local font not hosted on Figma's cloud font server, the Figma `Typography → font/family/primary` variable currently defaults to `"Plus Jakarta Sans"` for live rendering (while `font/family/brand-target` stores `"PP Telegraf"`). All 19 Figma Text Styles are bound to `font/family/primary` — changing that **one variable** to `PP Telegraf` in Figma Desktop updates every Text Style instantly.

### 3.2 Responsive Type Scale (`Typography` Collection Modes)

| Figma Text Style | Weight | Desktop (`≥ 1024px`) Size / LH / LS | Tablet (`768–1023px`) Size / LH / LS | Mobile (`< 768px`) Size / LH / LS | Fintech Usage |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `Display/XL` | 800 (ExtraBold) | `64px / 72px / -1.5px` | `48px / 56px / -1.2px` | `38px / 44px / -0.8px` | Homepage hero display headline |
| `Display/LG` | 700 (Bold) | `52px / 60px / -1.2px` | `40px / 48px / -0.9px` | `32px / 38px / -0.6px` | Product landing hero (Transfers, Accounts, Rewards) |
| `Heading/H1` | 700 (Bold) | `44px / 52px / -0.9px` | `36px / 44px / -0.7px` | `28px / 34px / -0.5px` | Standard page H1 (About, Contact, Legal) |
| `Heading/H2` | 700 (Bold) | `36px / 44px / -0.7px` | `30px / 38px / -0.5px` | `24px / 30px / -0.3px` | Primary section titles |
| `Heading/H3` | 600 (SemiBold) | `28px / 36px / -0.4px` | `24px / 32px / -0.3px` | `20px / 26px / -0.2px` | Sub-sections & feature groups |
| `Heading/H4` | 600 (SemiBold) | `22px / 30px / -0.2px` | `20px / 28px / -0.1px` | `18px / 24px / 0px` | Card titles & step headings |
| `Heading/H5` | 600 (SemiBold) | `18px / 26px / 0px` | `17px / 24px / 0px` | `16px / 22px / 0px` | Compact card headers, modal/drawer titles |
| `Heading/H6` | 600 (SemiBold) | `16px / 24px / 0px` | `15px / 22px / 0px` | `14px / 20px / 0px` | Footer column headers, sub-labels |
| `Body/LG` | 400 (Regular) | `18px / 28px / 0px` | `17px / 26px / 0px` | `16px / 24px / 0px` | Hero subtitles & lead paragraphs |
| `Body/MD` | 400 (Regular) | `16px / 24px / 0px` | `16px / 24px / 0px` | `15px / 22px / 0px` | Default body text |
| `Body/SM` | 400 (Regular) | `14px / 20px / 0px` | `14px / 20px / 0px` | `14px / 20px / 0px` | Dropdown descriptions, legal body, helper copy |
| `Label/LG` | 600 (SemiBold) | `16px / 20px / 0px` | `15px / 20px / 0px` | `15px / 20px / 0px` | Large primary CTAs |
| `Label/MD` | 500 (Medium) | `14px / 18px / 0.1px` | `14px / 18px / 0.1px` | `14px / 18px / 0.1px` | Top nav items, buttons, form field labels |
| `Label/SM` | 500 (Medium) | `12px / 16px / 0.2px` | `12px / 16px / 0.2px` | `12px / 16px / 0.2px` | Status badges, filter chips |
| `Caption` | 400 (Regular) | `12px / 16px / 0.1px` | `12px / 16px / 0.1px` | `12px / 16px / 0.1px` | FINTRAC footnotes, timestamps, micro-copy |
| `Overline` | 600 (SemiBold, UPPER) | `12px / 16px / 1.2px` | `11px / 16px / 1.1px` | `11px / 16px / 1.0px` | Uppercase section eyebrows |
| `Numeric/Hero Rate` | 700 (Bold, `tnum`) | `40px / 48px / -0.8px` | `34px / 42px / -0.6px` | `28px / 34px / -0.4px` | Live FX exchange rate display (`1 CAD = 1,184.50 NGN`) |
| `Numeric/Amount` | 600 (SemiBold, `tnum`) | `24px / 32px / -0.3px` | `22px / 28px / -0.2px` | `20px / 26px / -0.2px` | Calculator send/receive inputs & amounts |
| `Numeric/Currency Code` | 700 (Bold, UPPER, `tnum`) | `14px / 18px / 0.6px` | `14px / 18px / 0.6px` | `13px / 16px / 0.5px` | ISO 4217 codes (`CAD`, `NGN`, `USD`, `GHS`, `KES`) |

### 3.3 Fintech Numeric Formatting Mandate
Every live exchange rate, transfer fee, calculator input, and monetary figure **MUST** apply:
```css
font-variant-numeric: tabular-nums lining-nums;
font-feature-settings: "tnum" 1, "lnum" 1;
```
This prevents horizontal width jitter when numbers update dynamically during user typing or live FX polling.

---

## 4. Responsive Layout, Grids & Breakpoints

Locked 1:1 to the Figma frames on `Page 1`: `Desktop (3:2)`, `Tablet (3:4)`, and `Mobile (3:5)`.

| Token | Desktop (`≥ 1024px`) | Tablet / iPad (`768px – 1023px`) | Mobile (`< 768px`) | CSS Custom Property |
| :--- | :---: | :---: | :---: | :--- |
| Figma Artboard | `1440 × 1024` | `834 × 1194` | `393 × 852` | `--qc-viewport-width` |
| Grid Columns | `12` (stretch) | `8` (stretch) | `4` (stretch) | `--qc-grid-columns` |
| Outer Margin | `80px` | `32px` | `20px` | `--qc-grid-margin` |
| Column Gutter | `24px` | `20px` | `16px` | `--qc-grid-gutter` |
| Container Max Width | `1280px` | `770px` (fluid) | `353px` (fluid) | `--qc-container-max` |
| Sticky Header Height | `80px` | `72px` | `64px` | `--qc-header-height` |
| Section Padding Y | `96px` | `64px` | `48px` | `--qc-section-py` |
| Section Internal Gap | `48px` | `36px` | `28px` | `--qc-section-gap` |
| Standard Card Padding | `28px` | `24px` | `20px` | `--qc-card-padding` |

**Media Query Breakpoints (Mobile-First in Code):**
- **Base (Mobile):** `< 768px` (target design width `393px`)
- **Tablet (`md`):** `@media (min-width: 768px)` (target design width `834px`)
- **Desktop (`lg`):** `@media (min-width: 1024px)` (target design width `1440px`, centered container capped at `1280px` + `80px` side padding)

---

## 5. Spacing, Border Radius, Elevation & Z-Index

### 5.1 Spacing Scale (`4px` atomic base / `8px` structural rhythm)
- **Primitives (`--qc-space-{n}`):** `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96, 128` (px)
- **Semantic Spacing Aliases:**
  - Inline gaps (icon + label, nav items): `inline-xs (4px)`, `inline-sm (8px)`, `inline-md (12px)`, `inline-lg (16px)`
  - Stack gaps (vertical flows): `stack-xs (8px)`, `stack-sm (16px)`, `stack-md (24px)`, `stack-lg (32px)`, `stack-xl (48px)`
  - Inset padding (cards/popovers): `inset-sm (12px)`, `inset-md (20px)`, `inset-lg (24px)`

### 5.2 Border Radius
| Figma Token | CSS Variable | Value | Intended Usage |
| :--- | :--- | :---: | :--- |
| `radius/none` | `--qc-radius-none` | `0px` | Full-bleed banners, dividers |
| `radius/xs` | `--qc-radius-xs` | `4px` | Micro tags, keyboard shortcut badges |
| `radius/sm` | `--qc-radius-sm` | `8px` | Text inputs, select controls, small buttons |
| `radius/md` | `--qc-radius-md` | `12px` | Standard cards, nav dropdown menus |
| `radius/lg` | `--qc-radius-lg` | `16px` | FX transfer calculator, feature highlight panels |
| `radius/xl` | `--qc-radius-xl` | `20px` | Modals, elevated marketing cards |
| `radius/2xl` | `--qc-radius-2xl` | `24px` | Hero showcase containers |
| `radius/full` | `--qc-radius-full` | `9999px` | Pill buttons, circular country flags, status chips |

### 5.3 Elevation & Focus Ring (Figma Effect Styles)
| Figma Style | CSS Variable | CSS `box-shadow` Value | Usage |
| :--- | :--- | :--- | :--- |
| `Shadow/XS` | `--qc-shadow-xs` | `0 1px 2px 0 rgba(0, 0, 0, 0.04)` | Resting subtle lift |
| `Shadow/SM` | `--qc-shadow-sm` | `0 2px 6px -1px rgba(0, 0, 0, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04)` | Hover cards, active FX calculator |
| `Shadow/MD` | `--qc-shadow-md` | `0 8px 16px -4px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)` | Scrolled sticky header, nav mega-menus |
| `Shadow/LG` | `--qc-shadow-lg` | `0 16px 32px -8px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.05)` | Country Selector popover, floating QR card |
| `Shadow/XL` | `--qc-shadow-xl` | `0 24px 48px -12px rgba(0, 0, 0, 0.18), 0 8px 16px -4px rgba(0, 0, 0, 0.06)` | Modals, mobile navigation drawer |
| `Focus/Ring Brand` | `--qc-focus-ring` | `0 0 0 2px #FFFFFF, 0 0 0 4px #FC4E04` | `:focus-visible` on all interactive controls |
| `Texture/FX Card Noise` | `--qc-texture-noise` | Multitone film grain (`noiseSize: 0.5`, `density: 68%`, `opacity: 15%`, `#FFFFFF @ 12%`) — implement in CSS via inline SVG `feTurbulence` overlay at `opacity: 0.15` | Dark FX conversion showcase card surface (`Rate Calculator Card`) |

### 5.4 Z-Index Layering Hierarchy
| Token | CSS Variable | Value | Layer Owner |
| :--- | :--- | :---: | :--- |
| `z/base` | `--qc-z-base` | `0` | Normal document flow |
| `z/raised` | `--qc-z-raised` | `10` | Elevated cards, sticky FX calculator |
| `z/sticky-header` | `--qc-z-sticky-header` | `100` | Sticky top navigation bar |
| `z/dropdown` | `--qc-z-dropdown` | `200` | `Product`, `Company`, `Rewards`, `Resources` mega-menus & `Country Selector` popover |
| `z/floating-widget` | `--qc-z-floating-widget` | `300` | Floating App QR install widget & Intercom chat launcher |
| `z/modal-drawer` | `--qc-z-modal-drawer` | `400` | Mobile navigation drawer & confirmation dialogs |
| `z/toast` | `--qc-z-toast` | `500` | System alerts & rate-update toasts |

---

## 6. Fintech Visual Standards & Motion

### 6.1 Iconography
- **Library:** `lucide-react` (outline icons, **`strokeWidth={1.75}`**).
- **Sizes:** `--qc-icon-xs (16px)` inline/chevrons · `--qc-icon-sm (20px)` nav/inputs · `--qc-icon-md (24px)` default UI · `--qc-icon-lg (32px)` feature cards · `--qc-icon-xl (48px)` empty states.

### 6.2 Country Flags & Currency Badges
- **Shape:** Strictly circular (`border-radius: var(--qc-radius-full)`, `object-fit: cover`).
- **Mandatory Hairline Border:** Always apply an inner `1px` border (`box-shadow: inset 0 0 0 1px var(--qc-color-border-flag-hairline)`) so white-edged flags (Nigeria, Canada, UK, etc.) stay clearly delineated against `#FFFFFF` surfaces.
- **Sizes:** `--qc-flag-sm (20px)` Header Country Selector & nav · `--qc-flag-md (24px)` FX calculator currency inputs · `--qc-flag-lg (32px)` corridor cards.

### 6.3 Trust Marks & Imagery
- Keep FINTRAC MSB (`Reg. No. M20573040`) and 256-bit SSL badges monochrome (`#000000` on light, `#FFFFFF` on dark) with `border/subtle` framing—avoid low-res multi-color third-party clipart.
- Frame diaspora lifestyle photography in `--qc-radius-lg (16px)` or `--qc-radius-xl (20px)` containers; never place uncontrasted text directly over bright imagery without a `--qc-color-surface-overlay` scrim.

### 6.4 Motion Tokens
- `--qc-duration-instant: 100ms` (color hover shifts, focus rings)
- `--qc-duration-fast: 150ms` (nav dropdowns, Country Selector open/close)
- `--qc-duration-base: 250ms` (FX calculator value transitions, tabs)
- `--qc-duration-slow: 400ms` (mobile nav drawer, modals)
- `--qc-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1)`
- `--qc-ease-decelerate: cubic-bezier(0.16, 1, 0.3, 1)`
- **Accessibility:** Wrap all non-essential animations in `@media (prefers-reduced-motion: reduce) { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }`.

---

## 7. Ready-to-Use CSS Tokens (`tokens.css`)

```css
/* ==========================================================================
   Quick Collect Design System — Foundations v1.0
   1:1 synced with Figma file BqgpkdWFZkzAqaYxYiRkGg
   ========================================================================== */

:root {
  /* --- Primitives: Brand (Anchor #FC4E04) --- */
  --qc-primitive-brand-50:  #FFF4ED;
  --qc-primitive-brand-100: #FFE6D5;
  --qc-primitive-brand-200: #FECCAA;
  --qc-primitive-brand-300: #FD9F6B;
  --qc-primitive-brand-400: #FC6E2D;
  --qc-primitive-brand-500: #FC4E04;
  --qc-primitive-brand-600: #D43B00;
  --qc-primitive-brand-700: #B83200;
  --qc-primitive-brand-800: #942900;
  --qc-primitive-brand-900: #772306;
  --qc-primitive-brand-950: #410F02;

  /* --- Primitives: Neutral (Pure Monochrome) --- */
  --qc-primitive-neutral-0:    #FFFFFF;
  --qc-primitive-neutral-50:   #FAFAFA;
  --qc-primitive-neutral-100:  #F5F5F5;
  --qc-primitive-neutral-200:  #E5E5E5;
  --qc-primitive-neutral-300:  #D4D4D4;
  --qc-primitive-neutral-400:  #A3A3A3;
  --qc-primitive-neutral-500:  #737373;
  --qc-primitive-neutral-600:  #525252;
  --qc-primitive-neutral-700:  #404040;
  --qc-primitive-neutral-725:  #353535;
  --qc-primitive-neutral-750:  #333030;
  --qc-primitive-neutral-800:  #262626;
  --qc-primitive-neutral-900:  #141414;
  --qc-primitive-neutral-950:  #0A0A0A;
  --qc-primitive-neutral-1000: #000000;

  /* --- Primitives: Status --- */
  --qc-primitive-success-50:  #ECFDF3;
  --qc-primitive-success-200: #A6F4C5;
  --qc-primitive-success-500: #12B76A;
  --qc-primitive-success-600: #079455;
  --qc-primitive-success-700: #067647;

  --qc-primitive-warning-50:  #FFFAEB;
  --qc-primitive-warning-200: #FEDF89;
  --qc-primitive-warning-500: #F79009;
  --qc-primitive-warning-600: #DC6803;
  --qc-primitive-warning-700: #B54708;

  --qc-primitive-error-50:  #FEF3F2;
  --qc-primitive-error-200: #FECDCA;
  --qc-primitive-error-500: #F04438;
  --qc-primitive-error-600: #D92D20;
  --qc-primitive-error-700: #B42318;

  --qc-primitive-info-50:  #EFF8FF;
  --qc-primitive-info-200: #B2DDFF;
  --qc-primitive-info-500: #2E90FA;
  --qc-primitive-info-600: #1570EF;
  --qc-primitive-info-700: #175CD3;

  /* --- Primitives: Alpha --- */
  --qc-primitive-alpha-transparent: rgba(0, 0, 0, 0);
  --qc-primitive-alpha-black-5:     rgba(0, 0, 0, 0.05);
  --qc-primitive-alpha-black-10:    rgba(0, 0, 0, 0.10);
  --qc-primitive-alpha-black-20:    rgba(0, 0, 0, 0.20);
  --qc-primitive-alpha-black-40:    rgba(0, 0, 0, 0.40);
  --qc-primitive-alpha-black-60:    rgba(0, 0, 0, 0.60);
  --qc-primitive-alpha-white-10:    rgba(255, 255, 255, 0.10);
  --qc-primitive-alpha-white-20:    rgba(255, 255, 255, 0.20);
  --qc-primitive-alpha-white-40:    rgba(255, 255, 255, 0.40);
  --qc-primitive-alpha-white-80:    rgba(255, 255, 255, 0.80);
  --qc-primitive-alpha-brand-12:    rgba(252, 78, 4, 0.12);
  --qc-primitive-alpha-brand-25:    rgba(252, 78, 4, 0.25);

  /* --- Semantic Colors (USE THESE IN UI) --- */
  --qc-color-bg-canvas:     var(--qc-primitive-neutral-0);
  --qc-color-bg-subtle:     var(--qc-primitive-neutral-50);
  --qc-color-bg-muted:      var(--qc-primitive-neutral-100);
  --qc-color-bg-inverse:    var(--qc-primitive-neutral-1000);
  --qc-color-bg-brand-tint: var(--qc-primitive-brand-50);

  --qc-color-surface-default: var(--qc-primitive-neutral-0);
  --qc-color-surface-raised:  var(--qc-primitive-neutral-0);
  --qc-color-surface-sunken:  var(--qc-primitive-neutral-100);
  --qc-color-surface-inverse:          var(--qc-primitive-neutral-900);
  --qc-color-surface-inverse-elevated: var(--qc-primitive-neutral-725);
  --qc-color-surface-inverse-input:    var(--qc-primitive-neutral-750);
  --qc-color-surface-overlay:          var(--qc-primitive-alpha-black-60);

  --qc-color-text-primary:        var(--qc-primitive-neutral-1000);
  --qc-color-text-secondary:      var(--qc-primitive-neutral-600);
  --qc-color-text-tertiary:       var(--qc-primitive-neutral-500);
  --qc-color-text-disabled:       var(--qc-primitive-neutral-400);
  --qc-color-text-inverse:        var(--qc-primitive-neutral-0);
  --qc-color-text-inverse-muted:  var(--qc-primitive-neutral-400);
  --qc-color-text-brand:          var(--qc-primitive-brand-600);
  --qc-color-text-on-brand:       var(--qc-primitive-neutral-1000);
  --qc-color-text-on-brand-light: var(--qc-primitive-neutral-0);

  --qc-color-border-subtle:        var(--qc-primitive-neutral-200);
  --qc-color-border-default:       var(--qc-primitive-neutral-300);
  --qc-color-border-strong:        var(--qc-primitive-neutral-1000);
  --qc-color-border-focus:         var(--qc-primitive-brand-500);
  --qc-color-border-inverse:       var(--qc-primitive-neutral-800);
  --qc-color-border-brand:         var(--qc-primitive-brand-500);
  --qc-color-border-flag-hairline: var(--qc-primitive-alpha-black-10);

  --qc-color-icon-primary:   var(--qc-primitive-neutral-1000);
  --qc-color-icon-secondary: var(--qc-primitive-neutral-600);
  --qc-color-icon-muted:     var(--qc-primitive-neutral-400);
  --qc-color-icon-brand:     var(--qc-primitive-brand-500);
  --qc-color-icon-on-brand:  var(--qc-primitive-neutral-1000);
  --qc-color-icon-inverse:   var(--qc-primitive-neutral-0);

  --qc-color-action-primary-bg-default:  var(--qc-primitive-brand-500);
  --qc-color-action-primary-bg-hover:    var(--qc-primitive-brand-600);
  --qc-color-action-primary-bg-active:   var(--qc-primitive-brand-700);
  --qc-color-action-primary-bg-disabled: var(--qc-primitive-neutral-200);
  --qc-color-action-primary-fg-default:  var(--qc-primitive-neutral-1000);
  --qc-color-action-primary-fg-hover:    var(--qc-primitive-neutral-0);
  --qc-color-action-primary-fg-disabled: var(--qc-primitive-neutral-400);

  --qc-color-action-secondary-bg-default:  var(--qc-primitive-neutral-1000);
  --qc-color-action-secondary-bg-hover:    var(--qc-primitive-neutral-800);
  --qc-color-action-secondary-bg-active:   var(--qc-primitive-neutral-700);
  --qc-color-action-secondary-bg-disabled: var(--qc-primitive-neutral-200);
  --qc-color-action-secondary-fg-default:  var(--qc-primitive-neutral-0);
  --qc-color-action-secondary-fg-disabled: var(--qc-primitive-neutral-400);

  --qc-color-action-ghost-bg-default:  var(--qc-primitive-alpha-transparent);
  --qc-color-action-ghost-bg-hover:    var(--qc-primitive-neutral-100);
  --qc-color-action-ghost-bg-active:   var(--qc-primitive-neutral-200);
  --qc-color-action-ghost-fg-default:  var(--qc-primitive-neutral-1000);
  --qc-color-action-ghost-fg-disabled: var(--qc-primitive-neutral-400);

  --qc-color-status-success-fg:     var(--qc-primitive-success-700);
  --qc-color-status-success-bg:     var(--qc-primitive-success-50);
  --qc-color-status-success-border: var(--qc-primitive-success-200);
  --qc-color-status-success-solid:  var(--qc-primitive-success-600);

  --qc-color-status-warning-fg:     var(--qc-primitive-warning-700);
  --qc-color-status-warning-bg:     var(--qc-primitive-warning-50);
  --qc-color-status-warning-border: var(--qc-primitive-warning-200);
  --qc-color-status-warning-solid:  var(--qc-primitive-warning-600);

  --qc-color-status-error-fg:     var(--qc-primitive-error-700);
  --qc-color-status-error-bg:     var(--qc-primitive-error-50);
  --qc-color-status-error-border: var(--qc-primitive-error-200);
  --qc-color-status-error-solid:  var(--qc-primitive-error-600);

  --qc-color-status-info-fg:     var(--qc-primitive-info-700);
  --qc-color-status-info-bg:     var(--qc-primitive-info-50);
  --qc-color-status-info-border: var(--qc-primitive-info-200);
  --qc-color-status-info-solid:  var(--qc-primitive-info-600);

  /* --- Typography --- */
  --qc-font-primary: 'PP Telegraf', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  /* Mobile-First Type Scale (< 768px · Target 393px) */
  --qc-text-display-xl-size: 38px; --qc-text-display-xl-lh: 44px; --qc-text-display-xl-ls: -0.8px;
  --qc-text-display-lg-size: 32px; --qc-text-display-lg-lh: 38px; --qc-text-display-lg-ls: -0.6px;
  --qc-text-heading-h1-size: 28px; --qc-text-heading-h1-lh: 34px; --qc-text-heading-h1-ls: -0.5px;
  --qc-text-heading-h2-size: 24px; --qc-text-heading-h2-lh: 30px; --qc-text-heading-h2-ls: -0.3px;
  --qc-text-heading-h3-size: 20px; --qc-text-heading-h3-lh: 26px; --qc-text-heading-h3-ls: -0.2px;
  --qc-text-heading-h4-size: 18px; --qc-text-heading-h4-lh: 24px; --qc-text-heading-h4-ls: 0px;
  --qc-text-heading-h5-size: 16px; --qc-text-heading-h5-lh: 22px; --qc-text-heading-h5-ls: 0px;
  --qc-text-heading-h6-size: 14px; --qc-text-heading-h6-lh: 20px; --qc-text-heading-h6-ls: 0px;
  --qc-text-body-lg-size: 16px;    --qc-text-body-lg-lh: 24px;
  --qc-text-body-md-size: 15px;    --qc-text-body-md-lh: 22px;
  --qc-text-body-sm-size: 14px;    --qc-text-body-sm-lh: 20px;
  --qc-text-label-lg-size: 15px;   --qc-text-label-lg-lh: 20px;
  --qc-text-label-md-size: 14px;   --qc-text-label-md-lh: 18px;
  --qc-text-label-sm-size: 12px;   --qc-text-label-sm-lh: 16px;
  --qc-text-caption-size: 12px;    --qc-text-caption-lh: 16px;
  --qc-text-overline-size: 11px;   --qc-text-overline-lh: 16px;   --qc-text-overline-ls: 1px;
  --qc-text-numeric-hero-rate-size: 28px; --qc-text-numeric-hero-rate-lh: 34px; --qc-text-numeric-hero-rate-ls: -0.4px;
  --qc-text-numeric-amount-size: 20px;    --qc-text-numeric-amount-lh: 26px;    --qc-text-numeric-amount-ls: -0.2px;
  --qc-text-numeric-currency-code-size: 13px; --qc-text-numeric-currency-code-lh: 16px; --qc-text-numeric-currency-code-ls: 0.5px;

  /* Mobile-First Layout (< 768px) */
  --qc-grid-columns: 4;
  --qc-grid-margin: 20px;
  --qc-grid-gutter: 16px;
  --qc-container-max: 100%;
  --qc-header-height: 64px;
  --qc-section-py: 48px;
  --qc-section-gap: 28px;
  --qc-card-padding: 20px;

  /* --- Spacing, Radius, Borders, Sizes --- */
  --qc-space-0: 0px; --qc-space-2: 2px; --qc-space-4: 4px; --qc-space-8: 8px;
  --qc-space-12: 12px; --qc-space-16: 16px; --qc-space-20: 20px; --qc-space-24: 24px;
  --qc-space-32: 32px; --qc-space-40: 40px; --qc-space-48: 48px; --qc-space-56: 56px;
  --qc-space-64: 64px; --qc-space-80: 80px; --qc-space-96: 96px; --qc-space-128: 128px;

  --qc-radius-none: 0px; --qc-radius-xs: 4px; --qc-radius-sm: 8px; --qc-radius-md: 12px;
  --qc-radius-lg: 16px; --qc-radius-xl: 20px; --qc-radius-2xl: 24px; --qc-radius-full: 9999px;

  --qc-border-width-hairline: 1px;
  --qc-border-width-medium: 1.5px;
  --qc-border-width-focus: 2px;

  --qc-icon-xs: 16px; --qc-icon-sm: 20px; --qc-icon-md: 24px; --qc-icon-lg: 32px; --qc-icon-xl: 48px;
  --qc-flag-sm: 20px; --qc-flag-md: 24px; --qc-flag-lg: 32px;

  /* --- Elevation & Focus --- */
  --qc-shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.04);
  --qc-shadow-sm: 0 2px 6px -1px rgba(0, 0, 0, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04);
  --qc-shadow-md: 0 8px 16px -4px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04);
  --qc-shadow-lg: 0 16px 32px -8px rgba(0, 0, 0, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.05);
  --qc-shadow-xl: 0 24px 48px -12px rgba(0, 0, 0, 0.18), 0 8px 16px -4px rgba(0, 0, 0, 0.06);
  --qc-focus-ring: 0 0 0 2px #FFFFFF, 0 0 0 4px #FC4E04;

  /* --- Z-Index & Motion --- */
  --qc-z-base: 0; --qc-z-raised: 10; --qc-z-sticky-header: 100;
  --qc-z-dropdown: 200; --qc-z-floating-widget: 300; --qc-z-modal-drawer: 400; --qc-z-toast: 500;

  --qc-duration-instant: 100ms;
  --qc-duration-fast: 150ms;
  --qc-duration-base: 250ms;
  --qc-duration-slow: 400ms;
  --qc-ease-standard: cubic-bezier(0.2, 0.8, 0.2, 1);
  --qc-ease-decelerate: cubic-bezier(0.16, 1, 0.3, 1);
}

/* Tablet / iPad (768px – 1023px · Target 834px) */
@media (min-width: 768px) {
  :root {
    --qc-text-display-xl-size: 48px; --qc-text-display-xl-lh: 56px; --qc-text-display-xl-ls: -1.2px;
    --qc-text-display-lg-size: 40px; --qc-text-display-lg-lh: 48px; --qc-text-display-lg-ls: -0.9px;
    --qc-text-heading-h1-size: 36px; --qc-text-heading-h1-lh: 44px; --qc-text-heading-h1-ls: -0.7px;
    --qc-text-heading-h2-size: 30px; --qc-text-heading-h2-lh: 38px; --qc-text-heading-h2-ls: -0.5px;
    --qc-text-heading-h3-size: 24px; --qc-text-heading-h3-lh: 32px; --qc-text-heading-h3-ls: -0.3px;
    --qc-text-heading-h4-size: 20px; --qc-text-heading-h4-lh: 28px; --qc-text-heading-h4-ls: -0.1px;
    --qc-text-heading-h5-size: 17px; --qc-text-heading-h5-lh: 24px;
    --qc-text-heading-h6-size: 15px; --qc-text-heading-h6-lh: 22px;
    --qc-text-body-lg-size: 17px;    --qc-text-body-lg-lh: 26px;
    --qc-text-body-md-size: 16px;    --qc-text-body-md-lh: 24px;
    --qc-text-overline-ls: 1.1px;
    --qc-text-numeric-hero-rate-size: 34px; --qc-text-numeric-hero-rate-lh: 42px; --qc-text-numeric-hero-rate-ls: -0.6px;
    --qc-text-numeric-amount-size: 22px;    --qc-text-numeric-amount-lh: 28px;
    --qc-text-numeric-currency-code-size: 14px; --qc-text-numeric-currency-code-lh: 18px; --qc-text-numeric-currency-code-ls: 0.6px;

    --qc-grid-columns: 8;
    --qc-grid-margin: 32px;
    --qc-grid-gutter: 20px;
    --qc-header-height: 72px;
    --qc-section-py: 64px;
    --qc-section-gap: 36px;
    --qc-card-padding: 24px;
  }
}

/* Desktop (≥ 1024px · Target 1440px) */
@media (min-width: 1024px) {
  :root {
    --qc-text-display-xl-size: 64px; --qc-text-display-xl-lh: 72px; --qc-text-display-xl-ls: -1.5px;
    --qc-text-display-lg-size: 52px; --qc-text-display-lg-lh: 60px; --qc-text-display-lg-ls: -1.2px;
    --qc-text-heading-h1-size: 44px; --qc-text-heading-h1-lh: 52px; --qc-text-heading-h1-ls: -0.9px;
    --qc-text-heading-h2-size: 36px; --qc-text-heading-h2-lh: 44px; --qc-text-heading-h2-ls: -0.7px;
    --qc-text-heading-h3-size: 28px; --qc-text-heading-h3-lh: 36px; --qc-text-heading-h3-ls: -0.4px;
    --qc-text-heading-h4-size: 22px; --qc-text-heading-h4-lh: 30px; --qc-text-heading-h4-ls: -0.2px;
    --qc-text-heading-h5-size: 18px; --qc-text-heading-h5-lh: 26px;
    --qc-text-heading-h6-size: 16px; --qc-text-heading-h6-lh: 24px;
    --qc-text-body-lg-size: 18px;    --qc-text-body-lg-lh: 28px;
    --qc-text-label-lg-size: 16px;
    --qc-text-overline-size: 12px;   --qc-text-overline-ls: 1.2px;
    --qc-text-numeric-hero-rate-size: 40px; --qc-text-numeric-hero-rate-lh: 48px; --qc-text-numeric-hero-rate-ls: -0.8px;
    --qc-text-numeric-amount-size: 24px;    --qc-text-numeric-amount-lh: 32px; --qc-text-numeric-amount-ls: -0.3px;

    --qc-grid-columns: 12;
    --qc-grid-margin: 80px;
    --qc-grid-gutter: 24px;
    --qc-container-max: 1280px;
    --qc-header-height: 80px;
    --qc-section-py: 96px;
    --qc-section-gap: 48px;
    --qc-card-padding: 28px;
  }
}
```

### Tailwind CSS v4 `@theme` Mapping
```css
@theme {
  --font-sans: var(--qc-font-primary);
  --color-brand: var(--qc-color-action-primary-bg-default);
  --color-brand-hover: var(--qc-color-action-primary-bg-hover);
  --color-brand-text: var(--qc-color-text-brand);
  --color-brand-tint: var(--qc-color-bg-brand-tint);
  --color-canvas: var(--qc-color-bg-canvas);
  --color-subtle: var(--qc-color-bg-subtle);
  --color-muted: var(--qc-color-bg-muted);
  --color-inverse: var(--qc-color-bg-inverse);
  --color-surface-inverse: var(--qc-color-surface-inverse);
  --color-surface-inverse-elevated: var(--qc-color-surface-inverse-elevated);
  --color-surface-inverse-input: var(--qc-color-surface-inverse-input);
  --color-ink: var(--qc-color-text-primary);
  --color-ink-secondary: var(--qc-color-text-secondary);
  --color-ink-tertiary: var(--qc-color-text-tertiary);
  --color-border-subtle: var(--qc-color-border-subtle);
  --color-border-default: var(--qc-color-border-default);
}
```

---

## 8. Agent Guardrails (Do / Don't)

### DO
- **DO** consume `--qc-color-*`, `--qc-space-*`, `--qc-radius-*`, `--qc-shadow-*`, and `--qc-z-*` tokens exclusively.
- **DO** apply `font-variant-numeric: tabular-nums lining-nums` on every FX rate, currency amount, fee, and calculator input.
- **DO** pair `#FC4E04` (`action/primary/bg-default`) with `#000000` (`action/primary/fg-default`) for normal-size text, or use `#D43B00` (`brand/600`) when white text is required (`4.75:1` AA).
- **DO** use `text/brand` (`#D43B00`) — never `#FC4E04` — for orange text links or eyebrows on `#FFFFFF` / `#FAFAFA`.
- **DO** render circular country flags with a `1px` inner `border/flag-hairline` stroke.
- **DO** test every layout at `393px` (Mobile), `834px` (Tablet), and `1440px` (Desktop) using the exact container/margin/gutter tokens above.
- **DO** implement `:focus-visible { box-shadow: var(--qc-focus-ring); outline: none; }` across all buttons, links, inputs, and dropdown triggers.

### DON'T
- **DON'T** invent ad-hoc hex colors, arbitrary spacing values (e.g. `13px`, `22px`), or random `z-index: 999999` values.
- **DON'T** put normal-size `#FFFFFF` text on `#FC4E04` (only `3.37:1` — fails WCAG AA).
- **DON'T** introduce a second font family; `PP Telegraf` is the sole brand typeface across display, body, and numerals.
- **DON'T** add heavy shadows to static cards — reserve `shadow/md+` strictly for floating layers (sticky header, mega-menus, Country Selector, modals, mobile drawer).

---

## 9. Phase 2 — Components (`v1.0` Populated from Desktop Hero)

> **Figma Source:** Page `02. Website Screens - AI Assisted` (`0:1`) → Board **`Design System — Components (v1.0)`** (`49:126`)

### 9.1 Tier 0 — Atoms (Icons & Circular Flags)
Used via `INSTANCE_SWAP` across Buttons, Navbar, Navigation Dropdowns, Country Selector, and FX Calculator:
- **Core Icons:** `Icon / Arrow Circle Right` (`49:136`), `Icon / Arrow Circle Right Dark` (`49:140`), `Icon / Chevron Down` (`49:144`), `Icon / Swap Vertical` (`49:150`), `Icon / Star` (`49:153`), `Icon / Fee Tag` (`49:156`), `Icon / Lightning` (`49:160`), `Icon / Menu` (`63:243`)
- **Nav Dropdown Icons (`22` × `20×20` Vuesax Bulk duotone components on board `86:362` — 11 Normal `brand/50` `#FFF4ED` + 11 Hover `brand/500` `#FC4E04`):** `Transfers` (`global`), `Accounts` (`card-tick`), `About` (`building`), `Blog` (`buildings-2`), `Contact` (`messages`), `Referral` (`gift`), `AML KYC` (`security-safe`), `Terms` (`document-text`), `Privacy` (`lock`), `Referral Terms` (`book`), `Security` (`shield-search`)
- **Circular Flags (`radius/full`, `1px` `border/flag-hairline`):**
  - `24×24` Hero/Calculator flags (`49:126`): `Flag / Canada` (`49:164`), `Flag / Nigeria` (`49:171`)
  - `28×28` Country Selector flag set (`277:710`, all 9 reusable components): `Flag / Canada` (`277:713`), `Flag / United States` (`277:720`), `Flag / United Kingdom` (`277:749`), `Flag / Europe` (`277:756`), `Flag / Nigeria` (`277:771`), `Flag / South Africa` (`277:776`), `Flag / Ghana` (`277:785`), `Flag / Tanzania` (`277:791`), `Flag / Kenya` (`277:797`)

### 9.2 Tier 1 — Interactive Component Sets & Navigation Overlays
| Component / Set | Figma Node ID | Variants / Items | Exposed Properties / Structure | Token Bindings |
| :--- | :---: | :--- | :--- | :--- |
| **`Button`** | `49:252` | `Style`: `Primary`, `Soft`, `Secondary`, `Ghost` × `State`: `Default`, `Hover`, `Disabled` *(12 variants)* | `Label` (`TEXT`), `Show Trailing Icon` (`BOOLEAN`), `Trailing Icon` (`INSTANCE_SWAP`) | `action/primary/*`, `bg/brand-tint`, `action/secondary/*`, `space/24`, `space/8`, `radius/full` (`50px` height) |
| **`Nav Item`** | `49:273` | `State`: `Default`, `Hover`, `Active` *(3 variants)* | `Label` (`TEXT`), `Has Dropdown` (`BOOLEAN`) | `text/inverse`, `brand/500`, `alpha/white-10`, `space/8`, `space/12`, `radius/sm` |
| **`Navbar / Glass Pill (Desktop, Tablet, Mobile + Light Scroll)`** | `264:684` | Desktop Dark (`264:697`), Desktop Light (`264:738`), Tablet Dark (`264:784`), Mobile Dark (`264:829`) — live on Heroes (`50:255`, `63:247`, `92:3616`) | Floating full-pill liquid-glass capsule (`28px` `backdrop-filter: blur(28px)`, `rgba(18,18,22,0.48)` + vertical sheen, `1px` specular gradient rim, top inner catchlight, concentric right `Download App` pill) | `action/primary/bg-default`, `text/inverse`, `radius/full`, `BACKGROUND_BLUR(28)` |
| **`Nav Dropdown Item`** | `86:430` | `State`: `Default`, `Hover` *(2 variants)* | `40×40` recessed `#141414` icon badge + `15px` bold white title + `12px/16px` `text/inverse-muted` subtitle — **Hover swaps ONLY the icon from `#FFF4ED` to `#FC4E04` duotone** (row, badge, and text remain unchanged) | `surface/inverse`, `brand/50` (`#FFF4ED`), `brand/500` (`#FC4E04`), `alpha/white-10`, `text/inverse`, `text/inverse-muted`, `radius/md`, `radius/sm` |
| **`Nav Dropdown / Product`** | `86:439` | `International Transfers`, `Accounts` *(392px)* | Concentric dark tray (`#141414`) + inner card (`#262626`) + `Shadow/XL` | `surface/inverse`, `neutral/800`, `alpha/white-10`, `radius/lg`, `radius/md`, `Shadow/XL` |
| **`Nav Dropdown / Company`** | `86:462` | `About Us`, `Blog`, `Help Center` *(380px)* | Concentric dark tray (`#141414`) + inner card (`#262626`) + `Shadow/XL` | `surface/inverse`, `neutral/800`, `alpha/white-10`, `radius/lg`, `radius/md`, `Shadow/XL` |
| **`Nav Dropdown / Rewards`** | `86:491` | `Referral Program` *(380px)* | Concentric dark tray (`#141414`) + inner card (`#262626`) + `Shadow/XL` | `surface/inverse`, `neutral/800`, `alpha/white-10`, `radius/lg`, `radius/md`, `Shadow/XL` |
| **`Nav Dropdown / Resources`** | `86:506` | `AML/KYC Policy`, `Terms and Conditions`, `Privacy Policy`, `Referral Terms`, `Security / Fraud Prevention` *(404px)* | Concentric dark tray (`#141414`) + inner card (`#262626`) + `Shadow/XL` | `surface/inverse`, `neutral/800`, `alpha/white-10`, `radius/lg`, `radius/md`, `Shadow/XL` |
| **`Mobile Navigation Menu (5 Full-Page Dark Variants)`** | `258:684` | `Default` (`258:691`), `Product Open` (`258:733`), `Company Open` (`258:808`), `Rewards Open` (`258:901`), `Resources Open` (`258:959`) *(all `393×852`)* | Full-page `#353535` (`surface/inverse-elevated`) overlay, `QC Logo-orange`, `#404040` close `×`, tightly packed `44px/46px` (`0px` gap) accordions with chevrons `6px` right beside each label, background-less sub-menus sitting directly on the page (borderless `#404040` icon badges + Vuesax Bulk icons + `12px` sub-text), centered `#FC4E04` `Download App` pill | `surface/inverse-elevated`, `action/secondary/bg-active`, `alpha/white-10`, `alpha/brand-12`, `brand/500`, `text/inverse`, `text/inverse-muted`, `radius/sm`, `radius/full` |
| **`Download App & Account Modal (Desktop, Tablet, Mobile)`** | `270:710` | Desktop (`270:717`, `500×585`), Tablet (`270:756`, `480×567`), Mobile (`270:795`, `353×584`) | Triggered by `Download App` & `Open a free account` CTAs; soft `#F5F5F5` modal (`32px`/`24px` radius, `Shadow/XL`), floating top-right `×` close button, concise centered copy, official scannable vector QR (`assets/quick-collect-qr.svg`) inside borderless `#FAFAFA` frame, plus `App Store` & `Google Play` buttons (`24×24` store icons) | `bg/muted`, `bg/subtle`, `action/secondary/bg-default`, `text/primary`, `text/secondary`, `text/tertiary`, `Shadow/SM`, `Shadow/XL` |
| **`Country Selector Trigger`** | `49:292` | `State`: `Default`, `Hover` *(2 variants)* | `Flag` (`INSTANCE_SWAP`), `Code` (`TEXT`) | `alpha/white-10/20`, `alpha/white-80`, `border/brand`, `radius/full` (`42px` height) |
| **`Country Selector Dropdown · 9 Countries`** | `277:824` *(in `277:710`)* | 9 country rows (`Canada / CAD`, `United States / USD`, `United Kingdom / GBP`, `Europe / EUR`, `Nigeria / NGN`, `South Africa / ZAR`, `Ghana / GHS`, `Tanzania / TZS`, `Kenya / KES`) | Open dropdown menu (`404px` wide) paired with active `Select Input (Open)` (`1.5px` `#FC4E04` focus border + upward chevron), `28×28` circular flag instances, currency codes, and `#FFF4ED` selected row + `#FC4E04` checkmark | `surface/default`, `bg/brand-tint`, `border/subtle`, `border/focus`, `brand/500`, `text/primary`, `text/tertiary`, `radius/lg`, `radius/md`, `Shadow/XL` |
| **`Currency Selector Pill`** | `49:317` | `State`: `Default`, `Hover` *(2 variants)* | `Flag` (`INSTANCE_SWAP`), `Currency` (`TEXT`) | `surface/default`, `bg/muted`, `text/primary`, `radius/full` (`36px` height) |
| **`Rate Mode Toggle`** | `297:814` | `Mode`: `Standard` *(default, first)*, `Promo` *(2 variants)* | Centered segmented pill toggle at the top of the FX Rate Calculator (`202×44`, `Standard` first / `Promo` second, white active pill + recessed dark `#141414` track with `1px` hairline border) — live on Desktop (`297:815`), Tablet (`297:821`), Mobile (`297:827`) | `surface/inverse`, `surface/default`, `text/primary`, `text/inverse-muted`, `alpha/white-10`, `radius/full`, `Shadow/SM` |
| **`Rate & Fee Breakdown`** | `301:816` | 2-row summary (`By exchange rate` + `Live rates` link, `Transaction fee`) | Reusable dark-adapted FX breakdown placed directly below the compacted currency input fields across Desktop (`301:836`), Tablet (`301:855`), and Mobile (`301:874`); `38×38` circular hairline icon badges (`⇄` swap & fee tag), muted labels, bold white tabular values, right-aligned underlined `Live rates` link | `text/inverse`, `text/inverse-muted`, `alpha/white-10`, `radius/full` |
| **`Swap Button`** | `49:326` | `State`: `Default`, `Hover` *(2 variants)* | — *(embeds `Icon / Swap Vertical`)* | `bg/subtle`, `bg/brand-tint`, `border/inverse`, `border/brand`, `radius/full` (`34×34px`) |

### 9.3 Remaining Components *(Upcoming)*
- [x] Navigation Dropdown Panels (`Product`, `Company`, `Rewards`, `Resources` — board `86:362`)
- [ ] Country Selector Modal (`43:126` Desktop / `43:156` Tablet / `43:186` Mobile — ready to componentize)
- [ ] Multi-Currency Account Cards, Virtual Cards Spotlight, FAQ Accordion & Dark Footer
