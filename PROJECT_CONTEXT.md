# Quick Collect Website Revamp — Project Context & Master Spec

> **Last Updated:** 2026-11-25
> **Workspace Root:** `/Users/user/Documents/Quick Collect Website Development`
> **Design System Source:** [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) *(Foundations v1.0 locked — 1:1 synced with Figma)*
> **Live Legacy Site (Reference Only):** `https://quickcollects.com/`
> **Figma File:** [Quick-Collect-Website (`BqgpkdWFZkzAqaYxYiRkGg`)](https://www.figma.com/design/BqgpkdWFZkzAqaYxYiRkGg/Quick-Collect-Website)

---

## 1. Company & Brand Positioning

- **Company Name:** Quick Collect
- **Category:** Cross-border fintech — **International Remittance & Global Collections** platform
- **Target Audiences (Dual Core — Homepage & Product Pages MUST speak to both):**
  1. **International Senders / Global Diaspora** *(not limited to Africans)* — individuals abroad sending money home quickly with transparent rates and zero/low transfer fees.
  2. **Freelancers, Remote Workers, Content Creators & Global Earners** — individuals collecting international payments in foreign currencies via **Multi-Currency Virtual Accounts** and converting effortlessly to their home currency.
- **Compliance & Legal Facts (Verified from Live Site & Stakeholder):**
  - **FINTRAC Registration:** Registered Money Services Business (MSB) under the category of transfer of funds with **FINTRAC** (Financial Transactions and Reports Analysis Centre of Canada) — **Registration Number: `M20573040`**
  - **Bank of Canada Registration:** Registered with the **Bank of Canada** as a **Payment Service Provider (PSP)** under Canada’s **Retail Payment Activities Act (RPAA)**.
  - **Canada Head Office:** `3080 Yonge Street, Suite 6060, Toronto, Ontario, M4N 3N1, Canada`
  - **United Kingdom Office:** `71–75 Shelton Street, Covent Garden, London, United Kingdom, WC2H 9JQ`
  - **Support Contact:** `support@quickcollects.com` · Toll-Free `+1 (800) 902-7554` · WhatsApp `+1 (437) 488-2661` (`https://wa.link/6cscf2`) · 24/7 support · **Live Support Widget (Phase 2):** **Intercom** Messenger integrated site-wide (and wired cleanly into Help Center support & escalation CTAs)
  - **Mobile Apps:**
    - Google Play: `https://play.google.com/store/apps/details?id=com.quickcollect.quickcollect`
    - Apple App Store: `https://apps.apple.com/app/id1546734708`
  - **Official Socials:**
    - Instagram: `https://instagram.com/quick_collect`
    - LinkedIn: `https://www.linkedin.com/company/quick-collect/`
    - X (Twitter): `https://twitter.com/quickcollects`
    - Blog subdomain: `https://blog.quickcollects.com`

---

## 2. Brand Identity & Design System Quick Reference

> Full token tables, WCAG AA contrast audit, CSS variables (`--qc-*`), and Tailwind v4 `@theme` block live in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

- **Primary Brand Color:** `#FC4E04` (`brand/500`)
- **Accessible Brand Text / Hover:** `#D43B00` (`brand/600` — `4.75:1` WCAG AA on `#FFFFFF`, `4.55:1` on `#FAFAFA`)
- **Secondary / Accent Colors:** `#000000` (`neutral/1000`, Pure Black) & `#FFFFFF` (`neutral/0`, Pure White)
- **Key Contrast Rule:** On `#FC4E04` buttons/badges, pair with `#000000` (`6.23:1` AA) for normal text — never `<18px` `#FFFFFF` text (`3.37:1`).
- **Canonical Typeface:** `PP Telegraf` *(all display, headings, UI, body, and fintech numerals with `font-variant-numeric: tabular-nums lining-nums`)*
- **Responsive Target Artboards & Breakpoints:**
  - **Desktop:** `1440 × 1024` (`≥ 1024px`) · 12 cols · `80px` margin · `24px` gutter · `1280px` max container · `80px` header
  - **Tablet (iPad):** `834 × 1194` (`768px – 1023px`) · 8 cols · `32px` margin · `20px` gutter · `770px` fluid · `72px` header
  - **Mobile:** `393 × 852` (`< 768px`) · 4 cols · `20px` margin · `16px` gutter · `353px` fluid · `64px` header

---

## 3. Revamped Navigation & Information Architecture (Locked)

### Sticky Header Navigation
1. **Logo** → `/`
2. **Product** *(dropdown)*
   - `International Transfers` (`/international-transfers`)
   - `Accounts` (`/accounts`)
3. **Company** *(dropdown)*
   - `About Us` (`/about`)
   - `Blog` (`https://blog.quickcollects.com`)
   - `Help Center` (`/help-center`)
4. **Rewards** *(dropdown)*
   - `Referral Program` (`/referral-program`)
5. **Resources** *(dropdown)*
   - `AML/KYC Policy` (`/aml-kyc-policy`)
   - `Terms and Conditions` (`/terms-and-condition`)
   - `Privacy Policy` (`/privacy-and-policy`)
   - `Referral Terms` (`/referral-terms`)
   - `Security / Fraud Prevention` (`/prevent-fraud`)
6. **Country Selector** *(header switcher with `20px` circular flag + `1px` `border/flag-hairline`)*
7. **Download App** *(primary CTA / store dropdown)*

### Locked Website Localization (9 Languages — Phase 2 i18n) & Site-Wide Dropdown Standard
- **Site-Wide Dropdown Rule (Locked):** Every dropdown and selection picker across the Quick Collect website (Region & Language, currency/country selectors inside calculators, form selectors, etc.) uses our signature **Kinetic Magnifying Scroll-Wheel Selector Modal** (`<KineticWheelModal />`, zero nested dropdowns, black active `→` arrow, search `🔍`, live bottom summary capsule + `Apply`).
Controlled via the unified **Region & Language Kinetic Scroll-Wheel Modal** (`474:1259` Desktop Country · `474:1391` Desktop Language · `474:1459` / `478:1171` Tablet · `474:1591` / `478:1239` Mobile):
- **`Country`** tab acts as the **site-wide active region context**: switching country in the navbar `<KineticWheelModal />` dynamically updates **every FX Rate Calculator's default sending currency** (Homepage Hero, 2-Step Rate Pop-Up, International Transfers), featured corridors, **AND all Referral Program rewards, invite estimators & qualifying transfer thresholds** across the locked 5 regions (`Canada`, `United Kingdom`, `United States`, `Nigeria`, `Europe`):
  - **Canada (`CAD`):** FX Calculator defaults `You sending` → **`CAD`** · Referral: `20 CAD` each · Qualifying international transfer `250 CAD+` within 90 days (primary wallet · registering from Canada)
  - **United Kingdom (`GBP`):** FX Calculator defaults `You sending` → **`GBP`** · Referral: `£10` each · Qualifying international transfer `£150+` within 90 days (primary wallet · registering from United Kingdom)
  - **United States (`USD`):** FX Calculator defaults `You sending` → **`USD`** · Referral: `10 USD` each · Qualifying international transfer `200 USD+` within 90 days (primary wallet · registering from United States)
  - **Europe (`EUR`):** FX Calculator defaults `You sending` → **`EUR`** · Referral: `€10` each · Qualifying international transfer `€150+` within 90 days (primary wallet · registering from Europe)
  - **Nigeria (`NGN`):** FX Calculator defaults `You sending` → **`NGN`** · Referral: `₦1,000` each · Qualifying international transfer `₦100,000+` within 90 days (primary wallet · registering from Nigeria)
  - *Exclusions (all regions):* Wallet-to-wallet transfers, a first transfer sent into your wallet, currency conversions, and referring someone registering outside the referrer's supported region do not qualify. Paid instantly, once only, after the qualifying transfer completes. *(Users can still manually change currencies inside any FX calculator at any time.)*
  - **Extended Dynamic Site-Wide Personalization (Phase 2 Locked):**
    1. **Geo Auto-Detect on First Visit:** Silently pre-selects matching country via edge geo-headers (`CA / GB / US / EU / NG`, fallback `Canada`) and persists any manual navbar `<KineticWheelModal />` override.
    2. **Smart Default Corridors & Amounts:** Calculators pre-load sensible local pairs & amounts (e.g., `Canada → CAD→NGN`, `UK → GBP→NGN`, `Nigeria → NGN→CAD/GBP/USD`).
    3. **Homepage Referral Spotlight (`417:910`):** Mirrors `/referral-program` dynamically (`20 CAD / £10 / 10 USD / €10 / ₦1,000`).
    4. **Accounts 5-Card Fanned Wallet Stack (`/accounts` Section 2):** Shuffles the user's local pass (`CAD` Interac, `GBP` Sort Code, `USD` ACH/Wire, `EUR` IBAN, `NGN`) to the front-left spotlight by default.
    5. **Example Notifications & Transfer Proof:** Hero/Bento `Account Credited` & example transfer cards reflect the visitor's active currency.
    6. **Context-Aware FAQs:** Funding & referral answers automatically reference local rails (`Interac e-Transfer`, `Faster Payments`, `ACH`, `SEPA`, local bank transfer) and local bonus figures.
    7. **Help Center Office Ordering:** Keeps both offices visible while prioritizing **London** for UK/Europe visitors and **Toronto HQ** for Canada/US visitors. *(FINTRAC `M20573040`, Bank of Canada RPAA disclosures, and verified phone/WhatsApp/email contacts remain fixed.)*
- **`Language`** tab translates the website UI & marketing copy via structured Next.js JSON locale dictionaries (`locales/<code >.json`) across Quick Collect's **locked 9-language lineup**:

| # | Display Label | Locale Code | Badge | Primary Region / Audience |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **English** *(Default)* | `en` | `EN` | Global / Canada / UK / US |
| 2 | **Français** | `fr` | `FR` | Canada (Quebec) & Francophone Africa |
| 3 | **Nigerian Pidgin** | `pcm` | `PCM` | Nigeria & Global Nigerian Diaspora |
| 4 | **Twi** | `tw` | `TW` | Ghana & Global Ghanaian Diaspora |
| 5 | **Yorùbá** | `yo` | `YO` | Nigeria & Diaspora *(geometric sans tonal diacritic fallback)* |
| 6 | **Kiswahili** | `sw` | `SW` | Kenya, Tanzania & East Africa |
| 7 | **Igbo** | `ig` | `IG` | Nigeria & Diaspora |
| 8 | **Hausa** | `ha` | `HA` | Nigeria & West Africa |
| 9 | **isiZulu** | `zu` | `ZU` | South Africa |

- **Regulatory & Font Guardrails:** Official Canadian compliance disclosures (**FINTRAC MSB `M20573040`** and **Bank of Canada PSP under RPAA**) remain strictly in English/French for legal accuracy; all 9 JSON files stay cleanly structured for native-speaker review.

### Strict Scope Additions & Removals (vs. Legacy Site)
- **ADD:**
  - **Multi-Currency Virtual Accounts** supporting **`USD`, `GBP`, `EUR`, `NGN`, `GHS`, `ZAR` (South Africa), `TZS` (Tanzania), and `KES` (Kenya)**
  - **Virtual Cards & Global eSIM (Coming Soon)** — introduced in Bento Card 04 (`137:723`) + dedicated spotlight & waitlist/early-access teaser
  - **Dual-audience copy** targeting both global remittance senders AND freelancers / remote workers / content creators
  - **Referral Program** spotlight on the homepage (`Rewards` menu tie-in)
- **REMOVE:**
  - **Bulk Transfers** — remove completely from Homepage and top navigation
  - **School Fees / Education Payments** — remove completely from Homepage and top navigation *(do not reuse legacy tuition-focused testimonials)*

---

## 4. Approved Homepage Architecture (Complete Across Desktop `1440px` · Tablet `834px` · Mobile `393px`)

| # | Section | Desktop (`1440px`) | Tablet (`834px`) | Mobile (`393px`) | Key Requirements & Content Notes |
| :-: | :--- | :---: | :---: | :---: | :--- |
| 1 | **Sticky Navigation Bar & Dropdowns** | ✅ `50:255` / `264:697` / `86:362` | ✅ `63:247` / `264:784` | ✅ `92:3616` / `258:684` | Floating Liquid Glass capsule, exact 6-group IA, full-page dark mobile accordion menu |
| 2 | **Hero + Live FX Rate Calculator + Press Marquee** | ✅ `50:194` / `486:1171` | ✅ `3:4` / `486:1219` | ✅ `92:3571` / `486:1267` | Harmonized obsidian black (`#0E1016` / `#15171F` / `#0D0F15`) Rate Calculator (`Standard / Promo`) + infinite edge-feathered **`AS FEATURED IN`** marquee (`Newswire`, `TechCrunch`, `BetaKit`, `TechCabal`, `Condia`, `Business Wire`) |
| 3 | **Dual-Audience Product Bento** | ✅ `123:754` | ✅ `361:730` | ✅ `362:740` | Light `#FFFFFF` section + 4 dark `#15171E` Bento cards (`International Transfer`, `8 Multi-Currency Accounts`, `Instant Conversion`, `Virtual Cards & eSIM · Coming Soon`) |
| 4 | **How It Works + Why Quick Collect** | ✅ `398:818` | ✅ `491:1171` | ✅ `491:1387` | Obsidian stage, studio hand cutout holding Home UI, transparent glass `See Live Rates` pill, 4 Bento steps (50% real Send screen, 3D KYC shield, circular flags), `Winkfold` cursor-tracking squircle + 4 Snapicon pillars |
| 5 | **Referral Program (`Share $10. Earn $10.`)** | ✅ `417:910` | ✅ `492:1467` | ✅ `492:1617` | `#FAFAFA` spotlight, brushed Quick Collect orange titanium iPhone + 3D Referral Keycap hero visual (Blender 4.5 looping video + scroll-zoom in Phase 2); **`Learn more`** CTA navigates to **`/referral-program`** *(reward figures dynamically synced to active Country)* |
| 6 | **Customer Stories Video Showcase** | ✅ `429:860` | ✅ `492:1498` | ✅ `492:1648` | Documentary cinema stage with crystal-clear Liquid Glass controls + 4 `#15171E` chapter cards (glowing conic-gradient orbital stroke on active card in Phase 2) |
| 7 | **Security & Protection Flip Cards** | ✅ `439:870` | ✅ `492:1555` | ✅ `492:1703` | Obsidian vault, centered 3D Obsidian + Amber Shield, telemetry chips, 4 interactive 3D flip cards (`shield-check`, `lock`, `eye`, `globe` Snapicon badges) |
| 8 | **Interactive FAQs Accordion** | ✅ `457:1028` | ✅ `493:1467` | ✅ `493:1655` | Centered dark obsidian stage with subtle `#FC4E04` top radial glow, topic filter pills, 6 dark accordion cards (ready for full FAQ doc in Phase 2; zero contact clutter) |
| 9 | **Unified Final CTA & Structured Dark Footer** | ✅ `467:1028` | ✅ `493:1539` | ✅ `493:1727` | Seamless `#0A0B0F` closing stage: `Send Globally. Collect Easily.` + 7-slot **3D Kinetic Coin-Dock** (Blender 4.5 wave loop in Phase 2) + QR App Dock + 5 socials (`IG, LI, X, TikTok, FB`) + Canada & UK offices + **FINTRAC MSB `M20573040`** & **Bank of Canada PSP (RPAA)** + cropped `quick collect` ember horizon |
| M1 | **Region & Language Kinetic Wheel Modal** | ✅ `474:1259` / `474:1391` | ✅ `474:1459` / `478:1171` | ✅ `474:1591` / `478:1239` | Site-wide `<KineticWheelModal />` standard (`Country (CAD)` 5 regions · `Language (EN)` 9 languages + Web Audio tactile sound) |
| M2 | **2-Step Rate Calculator Pop-Up** | ✅ `447:852` | ✅ `491:1599` | ✅ `491:1770` | Triggered by `See Live Rates` (`Step 1` corridor picker → `Step 2` Hero Rate Calculator with right-aligned `● Live rate` pill) |
| M3 | **Download App & QR Modal** | ✅ `270:717` | ✅ `270:756` | ✅ `270:795` | Scannable official Quick Collect QR (`assets/quick-collect-qr.svg`) + App Store & Google Play links |

*(Note: **Blog Highlights** was intentionally excluded from the Homepage to keep conversion focus tight.)*

### Page 2 — International Transfers (`/international-transfers`, Desktop `1440px` Complete · `x=9600`)
- **Site-Wide Closing Reuse Rule (Locked):** Product pages reuse the exact Homepage **`Interactive FAQs`** and **`Unified Final CTA & Structured Dark Footer`** verbatim as their closing sections.

| # | Section | Desktop (`1440px`) | Tablet (`834px`) | Mobile (`393px`) | Key Requirements & Assets |
| :-: | :--- | :---: | :---: | :---: | :--- |
| 1 | **Video Hero + Scrolling Currencies + Live Rate Calculator & 3D Orbital Ring** | ✅ `508:1467` (`1440×1880`) | Pending | Pending | Unified seamless `#0A0B0F` flow: full-bleed background video (user `.mp4` in Phase 2), `264:684` chevron-free navbar (`Product` active), scrolling currency strip (`514:2679`), floating white Rate Calculator (`525:1564`, clickable `#D43B00` `Live rates` link opening `447:852` pop-up, `#FC4E04` `Get the App Now >` CTA) over brushed dark titanium 3D Orbital Ring (`assets/international-transfers/it-3d-orbital-ring.jpg`, Blender loop in Phase 2) |
| 2 | **Peace of Mind Editorial Photos + `How Quick Collect works?` (`01/02/03`)** | ✅ `533:1515` (`1440×2535`) | Pending | Pending | White editorial canvas: `Every Transfer Deserves Peace of Mind. → [Start Sending]`, overlapping flags `40+ Global Currencies`, dual large rounded lifestyle photos (`it-freelancer-editorial.jpg` + `it-family-editorial.jpg`) with layered tilted brand ribbons, flowing into `How Quick Collect works?` (`536:1559`) with monumental `300px` bottom-fading `01 / 02 / 03` zigzag numerals |
| 3 | **Inside the App — Backlit Hand-Held iPhone Interactive Flow** | ✅ `539:1559` (`1440×880`) | Pending | Pending | `#E2E2E4` backlit studio stage + stationary backlit hand-held iPhone (`assets/international-transfers/it-backlit-hand-base.jpg`, exact screen inset `left: 31.83%, top: 19.88%, width: 36.57%, height: 60.42%`) + 3 left chapters + locked **4-Beat Live Click & Typing Choreography** in Phase 2 (`app-screen-home.png` → `app-screen-beneficiaries.png` → `app-screen-send.png` → `app-screen-success.png`, zero zoom in/out) |
| 4 | **Interactive FAQs Accordion (Shared Homepage Reuse)** | ✅ `538:3049` (`1440×1218`) | Reuse `493:1467` | Reuse `493:1655` | Exact Homepage FAQ section duplicated verbatim (locked site-wide closing reuse) |
| 5 | **Unified Final CTA & Structured Dark Footer (Shared Homepage Reuse)** | ✅ `538:3129` (`1440×1543`) | Reuse `493:1539` | Reuse `493:1727` | Exact Homepage Final CTA & Footer duplicated verbatim (locked site-wide closing reuse) |

---

## 5. Figma File Map (`BqgpkdWFZkzAqaYxYiRkGg`)

### Pages & Key Node IDs
- **`01 · Foundations`** (`10:2`) — Complete visual Foundations documentation:
  - `Board 01 · Color System & WCAG Contrast` (`10:3`)
  - `Board 02 · Responsive Typography & Numerals` (`10:478`)
  - `Board 03 · Responsive Grids & Breakpoints` (`11:2`)
  - `Board 04 · Spacing, Radius & Elevation` (`11:118`)
  - `Board 05 · Fintech Visual Standards & Roadmap` (`11:254`)
- **`02. Website Screens - AI Assisted`** (`0:1`) — Active AI-assisted working page *(backup original untouched on `03. Website Screens ` `41:1331`)*:
  - `Desktop -Hero Section` (`3:2`) — Original designer screen (`PP Telegraf`, preserved untouched)
  - `Desktop - Hero Section (Auto-Layout · Componentized)` (`50:194` at `x=3060, y=0`) — Full Auto-Layout, separated locked `Hero BG`, 22 live component instances, Design System token bindings
  - `Tablet - Hero Section` (`3:4`) — `834 × 1487` · `Grid/Tablet (834 · 8 col)` · Full Auto-Layout, locked `Hero BG`, `PP Telegraf`, 1-line iPad navbar + stacked Rate Calculator Showcase (`770px`, FX Calculator Widget above copy, warm orange `SCREEN` vertical card bars + `Card Noise Surface` behind content)
  - `Mobile - Hero Section` (`92:3571`) — `393 × 1566` · Full Auto-Layout, locked `Hero BG`, `PP Telegraf`, floating Liquid Glass mobile navbar (`92:3616`, `369×60`) + full-width CTA + stacked Rate Calculator Showcase (`355px`, flattened without outer `FX Calculator Widget` wrapper so `You sending` / `Receiver gets` span `333px`, `Card Noise Surface` only with vertical card bars removed) + Supported Currencies strip
  - `Navigation — Glass Pill Exploration (Pesa-Inspired · v1.0)` (`264:684` at `x=3234, y=-2320`) — Reusable liquid-glass pill nav components: Desktop Dark (`264:697`), Desktop Light Scroll State (`264:738`), Tablet Dark (`264:784`), Mobile Dark (`264:829`)
  - `Download App & Account Modal — Desktop, Tablet & Mobile (v1.0)` (`270:710` at `x=5120, y=-2420`) — Triggered by `Download App` & `Open a free account` CTAs, soft `#F5F5F5` modal embedding official scannable QR vector (`assets/quick-collect-qr.svg`) in borderless `#FAFAFA` frame + `App Store` & `Google Play` buttons (`24×24` icons): Desktop (`270:717`, `500×585`), Tablet (`270:756`, `480×567`), Mobile (`270:795`, `353×584`)
  - `Desktop - Audience Product Bento (Light Mode)` (`123:754` at `x=3234, y=1930`, `1440×2345`) · `Tablet - Audience Product Bento (Light Mode)` (`361:730` at `x=5356, y=2010`, `834×2100`) · `Mobile - Audience Product Bento (Light Mode)` (`362:740` at `x=6893, y=1705`, `393×2867`) — all 4 Bento cards + `Image/video 1` & `Image/Video 2` media slots
  - `Desktop - How It Works & Why Quick Collect` (`369:750` at `x=3234, y=4335`, `1440×1133`) — Split header, 3-step connected rail + micro-UI step cards, and `#15171E` 4-pillar value anchor band *(awaiting review before Tablet & Mobile)*
  - `Country Selector Modal — Desktop` (`43:126`) · `Tablet` (`43:156`) · `Mobile` (`43:186`)
  - `Country List Dropdown — Open State & Flags (9 Countries)` (`277:710` at `x=4765, y=540`) — 9 reusable `28×28` circular flag components (`Flag / Canada` `277:713`, `United States` `277:720`, `United Kingdom` `277:749`, `Europe` `277:756`, `Nigeria` `277:771`, `South Africa` `277:776`, `Ghana` `277:785`, `Tanzania` `277:791`, `Kenya` `277:797`), active focused `Select Input (Open)` (`#FC4E04` border + upward chevron), and reusable **`Country Selector Dropdown · 9 Countries` (`277:824`, `404px`)** with currency codes (`CAD`–`KES`) and selected `#FFF4ED` row state
  - `Design System — Components (v1.0)` (`49:126` at `x=0, y=2120`) — `Button` (`49:252`), `Nav Item` (`49:273`), `Country Selector Trigger` (`49:292`), `Currency Selector Pill` (`49:317`), `Swap Button` (`49:326`), `Rate Mode Toggle` (`297:814`, `Mode=Standard` & `Mode=Promo`), `Rate & Fee Breakdown` (`301:816`), Icons & Flags
  - `Currency Converter (White Theme)` (`320:876` at `x=7222, y=3633`, `479×502`) — Light-mode standalone exploration placed right next to dark `Currency Converter` (`312:1047`): `#FFFFFF` card (`Shadow/LG`), `#141414`-on-`#F5F5F5` `Standard / Promo` toggle, `#F5F5F5` input cards with `#D43B00` labels & white currency pills, light `Rate & Fee Breakdown` (`Live rates`), and `#FC4E04` `Send money now` CTA
  - `Design System — Navigation Dropdowns (Dark Inverse · v1.0)` (`86:362` at `x=3234, y=-1060`) — 11 `Icon / Nav · *` vector components, `Nav Dropdown Item` (`86:430`, `Default` & `Hover`), and all 4 dark concentric dropdown panels: `Nav Dropdown / Product` (`86:439`), `Company` (`86:462`), `Rewards` (`86:491`), `Resources` (`86:506`)
  - `Mobile Navigation Menu — Full-Page Variants (v1.0)` (`258:684` at `x=5120, y=-1380`) — 5 full-page `393×852` dark-inverse collapsible accordion screens (`#353535` `surface/inverse-elevated` BG, `#404040` close `×`, `0px` gap `44px/46px` headings with chevrons `6px` beside each label, background-less sub-menus sitting directly on the page with borderless `#404040` Vuesax Bulk icon badges, `QC Logo-orange`, `#FC4E04` `Download App` CTA): `Default` (`258:691`), `Product Open` (`258:733`), `Company Open` (`258:808`), `Rewards Open` (`258:901`), `Resources Open` (`258:959`)
  - **`Desktop - International Transfers` (`/international-transfers`, `x=9600` lane — COMPLETE Desktop-only; Tablet/Mobile built in Phase 2):**
    - `Section 1 · Merged Video Hero & Live Rate Calculator` (`508:1467` at `x=9600, y=0`, `1440×1880`) — Video Hero placeholder + scrolling supported currencies strip (`514:2679`) flowing seamlessly into `#0A0B0F` + `Floating Live Rate Calculator Card` (`525:1564`) over 3D Titanium Orbital Ring (`assets/international-transfers/it-3d-orbital-ring.jpg`) + underlined `Live rates` link (`528:1515`) opening 2-Step Rate Calculator modal
    - `Section 2 · Peace of Mind & How It Works` (`533:1515` at `x=9600, y=1940`, `1440×2655`) — Panoramic sunlit walnut desk photo with perspective-composited real Quick Collect `Send money` UI (`559:1559`, `assets/international-transfers/it-peace-of-mind-panoramic.jpg`) + monumental `01 / 02 / 03` zigzag How Quick Collect Works (`536:1559`)
    - `Section 3 · Inside the App Showcase` (`539:1559` at `x=9600, y=4655`, `1440×880`) — Stationary backlit hand-held iPhone (`assets/international-transfers/it-backlit-hand-base.jpg`) + 4-Beat Live Click & Typing Choreography + off-canvas `Section 3 · Rotating App Screens (Real UI Source)` (`539:1604` at `x=11120`) holding all 4 real UIs (`home`, `beneficiaries`, `send`, `success`)
    - `Section 4 · Desktop - Interactive FAQs` (`538:3049`, `1440×1218`) & `Section 5 · Desktop - Final CTA & Footer` (`538:3129`, `1440×1543`) — Exact shared Homepage closing bookends
  - **`Desktop - Accounts` (`/accounts`, `x=12400` lane — COMPLETE Desktop-only; Tablet/Mobile built in Phase 2):**
    - `Desktop - Accounts · Section 1 (Hero)` (`576:1559` at `x=12400, y=0`, `1440×860`) — Light Liquid Glass navbar (`264:738`, chevron-free), `Global accounts for modern professionals.`, raised hand holding iPhone with real `Wallets` UI (`assets/accounts/accounts-hero-hand-wallets.jpg`), subtle warm bottom mist, flush white architectural cutout (`587:1654`), and 9-currency looping marquee strip (`587:1656`: `CAD, USD, GBP, EUR, NGN, GHS, ZAR, TZS, KES`)
    - `Desktop - Accounts · Section 2 (Get Paid Like a Local)` (`591:1743` at `x=12400, y=920`, `1440×1714`) — Upper dark stage (`591:1761`) with 5-card Left-to-Right Fanned Wallet Stack (`CAD` Interac front-left + `USD`, `GBP`, `EUR`, `NGN` with skeleton loaders, top 5-currency filter, transparent Liquid Glass `See Live Rates →` CTA); Lower 3-pillar benefits row: `Benefit 01 · Faster Payouts` (`591:2000`, solid `#15171E` + sculpted twin forward chevrons + stacked `Account Credited` toast), `Benefit 02 · Effortless From Day One` (`608:1769`, `#F5F6F8` pearl + original tactile hardware toggle switch + `$0.00 monthly fees` / `No minimum balance` pills), `Benefit 03 · Works Where You Earn` (`591:2033`, `#15171E` + 6-point 360° circular orbit of official **Upwork, Deel, Stripe, Payoneer, Fiverr, Toptal** marks with no center logo)
    - `Desktop - Accounts · Section 3 (Open Your Global Accounts)` (`618:1769` at `x=12400, y=2694`, `1440×840`) — Left 3-step interactive onboarding accordion (`Verify your identity`, `Activate your wallets`, `Share details and get paid` with `#7FA6ED` loader bar) + Right `#040506` obsidian stage (`618:1808`) with oversized faded Quick Collect logo watermark (`623:1769`) & titanium iPhone displaying real `USD Wallet` UI + off-canvas `Section 3 · Rotating App Screens (Real UI Source)` (`618:1822` at `x=13920, y=2694`) holding all 3 real UIs (`app-screen-verification.png`, `app-screen-wallets-list.png`, `app-screen-usd-wallet.png`)
    - `Desktop - Accounts · Section 4 (Virtual Cards & Global eSIM · Coming Soon)` (`624:1769` at `x=12400, y=3594`, `1440×1400`) — `#111317` dark spotlight stage with left-bleed Quick Collect watermark, `Coming soon to Quick Collect` pill, 6-pill feature cloud, enlarged `590×590` tricolor 3D stacked Quick Collect metal cards (burnt-orange-to-black gradient, emerald green embossed, sapphire blue silver-circuit) emerging from titanium iPhone (`624:1816`, `assets/accounts/qc-virtual-cards-3d-stack.jpg`), early-access CTA, and sculpted white bottom-right corner cutout
    - `Desktop - Interactive FAQs` (`633:4069` at `x=12400, y=5095`, `1440×1218`) & `Desktop - Final CTA & Footer` (`633:4149` at `x=12400, y=6368`, `1440×1543`) — Exact shared Homepage closing bookends (locked)
  - **`Desktop - About Us` (`/about`, `x=15200` lane — COMPLETE Desktop-only; Tablet/Mobile built in Phase 2):**
    - `Desktop - About Us · Section 1 (Hero)` (`640:1769` at `x=15200, y=0`, `1440×860`) — Exact 1:1 mirror of `Navbar / Glass · Desktop (Dark)` (`264:697`) with `Company` active pill (`646:1775`), `A modern cross-border / financial service provider.` (`650:1748`), white `Download the App →` CTA (`647:1748`), and 5-card atmospheric community portrait strip (`640:1817`–`640:1821`, user will swap final photos later)
    - `Desktop - About Us · Section 2 (Our Story & Vision)` (`652:1748` at `x=15200, y=860`, `1440×1060`) — Seamless `#0E1016` flow with left Quick Collect watermark, verified facts rail (Toronto & London offices, `40+` currencies, 24/7 human support), Mission & 3-paragraph Why Quick Collect story, and centered `104×104` `#FC4E04` Winkfold `stamps/beaming` avatar (`672:1760`, `assets/qc-winkfold-stamp.svg`) above `We are Quick Collect, and our vision is making global money feel local for everyone.`
    - `Desktop - About Us · Section 3 (Our Core Values)` (`652:1789` at `x=15200, y=1920`, `1440×1392`) — Centered `#141720` showcase panel with `OUR PRINCIPLES · Our core values`, `1000×456` `Editorial Feature Photo · Review Your Transfer` (`665:1765`, `assets/about/about-values-hero.jpg`), and equal-height `488×210` 2×2 cards (`Radical transparency`, `Speed that respects you`, `Human first empathy`, `Security without compromise`)
    - `Desktop - About Us · Section 4 (Making a Difference Together)` (`652:1843` at `x=15200, y=3312`, `1440×720`) — Light `#FFFFFF` contrast break housing `#F5F6F8` pearl showcase card, verified `Toronto, Canada` & `London, United Kingdom` flag pills, and golden-hour editorial portrait (`652:1872`, `assets/about/about-impact-friends.jpg`)
    - `Desktop - Final CTA & Footer` (`675:1840`, shared Homepage closing bookend)
  - **`Desktop - Help Center` (`/help-center`, `x=18000` lane — COMPLETE Desktop-only; Tablet/Mobile built in Phase 2):**
    - `Desktop - Help Center · Section 1 (Video Hero & Message Hub)` (`683:1760` at `x=18000, y=0`, `1440×1380`) — Full-bleed twilight support video hero (`683:1761`, `assets/help-center/help-hero-video-still.jpg`, ambient BG video loop in Phase 2) + exact 1:1 mirror of `Navbar / Glass · Desktop (Dark)` (`264:697`, `Company` active) + Floating Dual-Surface Support Hub (`683:1805`, `1220×720`): left obsidian rail (3 support-scope items + Toronto & London mini flag pills) + right `#FFFFFF` contact form (`How can we help?` opens `<KineticWheelModal />` in Phase 2)
    - `Desktop - Help Center · Section 2 (24/7 Hotline & Security)` (`687:1778` at `x=18000, y=1400`, `1440×1198`) — Pure `#FFFFFF` canvas with centered `24/7 DIRECT HOTLINE` header, 3 equal `#F5F6F8` verified channel cards (`+1 (800) 902-7554` Toll Free, `+1 (437) 488-2661` WhatsApp, `support@quickcollects.com`), obsidian `Something doesn't look right?` security bar (`692:1825`, **`Report now →`** opens **Intercom** chat UI directly in Phase 2), and standalone glossy `#FC4E04` 3D rotary telephone on matte white plinth (`692:1840`, `assets/help-center/qc-rotary-phone-3d.jpg`) standing below all content with zero backdrop and smooth downward fade (`692:1842`)
    - `Desktop - Help Center · Section 3 (Media, Partnerships & Global Offices)` (`693:1778` at `x=18000, y=2679`, `1440×733`, Light Theme locked) — Seamless `#FFFFFF` asymmetric directory separated by `1px` hairline: left editorial anchor + flush `24/7 LIVE CHAT` card (`Open live chat →` opens **Intercom** chat UI in Phase 2), right hairline-divided `Media & Press` / `Partnerships & Corridors` rows + verified `Toronto, Canada` (HQ) & `London, United Kingdom` (UK Office) circular-flag cards
    - `Desktop - Final CTA & Footer` (`697:1790` at `x=18000, y=3452`, `1440×1543`) — Exact shared Homepage closing bookend *(Interactive FAQs intentionally skipped on `/help-center`)*
  - **`Desktop - Referral Program` (`/referral-program`, `x=20800` lane — COMPLETE Desktop-only; Tablet/Mobile built in Phase 2; 100% Dynamic per Navbar Country Selection):**
    - `Desktop - Referral Program · Section 1 (Hero)` (`699:1790` at `x=20800, y=-140`, `1440×1260`) — Deep obsidian `#0A0B0F` canvas, Light Liquid Glass Navbar (`716:1808`, official orange `QC Logo-orange` `717:1808`, `Rewards` active, `🇬🇧 EN` matching UK screen), white `Showing United Kingdom (GBP) rewards · Change ⌄` `<KineticWheelModal />` pill, `Invite friends. Earn £10 each.`, white `Start earning →` + `Referral Terms apply`, 4 vibrant complementary jewel-tone cards (Royal Cobalt `#1D4ED8` Paid Instantly, Sunburst Marigold `#FBBF24` 5 Supported Regions, Lush Emerald `#047857` 90 Days Window, Electric Violet `#6D28D9` Unlimited Invites), and spotlight-lit **"beneath the black BG"** burnt-orange cotton shirt pocket + angled iPhone displaying real `Refer & Earn Cash (£10)` popup UI (`731:1808`, `assets/referral/referral-hero-pocket-spotlight.jpg`, `assets/referral/app-screen-referral-popup.png`)
    - `Desktop - Referral Program · Section 2 (Live Earnings Estimator & Referral History)` (`703:1808` at `x=20800, y=1260`, `1440×868`) — Pure `#FFFFFF` White Theme contrast break: left Sunburst Marigold eyebrow + `See how fast your rewards add up.` + sleek Obsidian Black (`#111319`) Live Earnings Estimator (`− / 10 friends / +`, `#FC4E04` interactive slider, monumental `£100` + Emerald `£100 combined` badge); right full-bleed cobalt Black-hands editorial campaign mockup (`705:1968`, `assets/referral/referral-stage-cobalt-hands.jpg`) displaying corrected `Refer and Earn` UI (`assets/referral/app-screen-refer-and-earn.png`)
    - `Desktop - Referral Program · Section 3 (How You Earn)` (`722:1808` at `x=20800, y=2176`, `1440×880`) — Deep Obsidian `#0E1016` 3-column showcase: left `How you earn.` + 3-step interactive switcher (`01/02/03`), center sculptural 3-color stacked card deck (peeking Sunburst Marigold `01` & Electric Violet `02` behind front `#F54E07` Burnt Orange `03 · Earn £10 instantly.` card featuring custom 3D matte-obsidian & copper-orange metallic reward gift box `assets/referral/referral-step3-reward-3d.jpg` + `+£10 credited to both wallets`), right country-synced explanation + white `Start earning →` CTA; plus off-canvas `Section 3 · Step 01 & Step 02 Cards (Phase 2 Source)` (`722:1856` at `x=22360`)
    - `Desktop - Referral Program · Section 4 (Qualifying Rules)` (`735:1808` at `x=20800, y=3144`, `1440×1013`) — Pure `#FFFFFF` canvas: `What counts, and what doesn't.` + equal-height `511px` side-by-side panels (`What qualifies` soft mint `#F3FBF7` vs `What does not count` cool slate `#F7F8FA`) + obsidian 5-region circular-flag strip (`CAD · 20 CAD`, `GBP · £10`, `USD · 10 USD`, `EUR · €10`, `NGN · ₦1,000`) + `/referral-terms` link
    - `Desktop - Final CTA & Footer` (`737:1872` at `x=20800, y=4157`, `1440×1543`) — Exact shared Homepage closing bookend *(Interactive FAQs intentionally skipped on `/referral-program`)*
  - **`Desktop - Resources` (Shared Single-Section Legal/Policy Template + Cloned Footer · `x=23600` lane — PHASE 1 COMPLETE; All 5 Pages Archived in `content/legal/` for Phase 2):**
    - **`AML & KYC Policy` (`/aml-kyc-policy`, `x=23600` lane — Master Figma Template):**
      - `Desktop - Resources · AML & KYC Policy` (`738:1872` at `x=23600, y=0`, `1440×10895`) — Light Liquid Glass Navbar (`Resources` active, official orange `QC Logo-orange`), centered header (`Effective Date: May 2, 2026`), 5-tab Resources switcher pill bar, sticky left 24-section TOC + FINTRAC `M20573040` card, and full verbatim 24-section policy + 5 hairline tables + callouts (`content/legal/aml-kyc-policy.md`)
      - `Desktop - Final CTA & Footer` (`738:2526` at `x=23600, y=10895`, `1440×1543`) — Exact shared Homepage closing bookend
    - **Remaining 4 Resources Pages (Built directly in Phase 2 using the exact `738:1872` template):**
      - `Terms and Conditions` (`/terms-and-condition`) → `content/legal/terms-and-condition.md`
      - `Privacy Policy` (`/privacy-and-policy`) → `content/legal/privacy-and-policy.md`
      - `Referral Terms` (`/referral-terms` + dynamic region routes `/referral-terms/[cad|gbp|usd|eur|ngn]`) → `content/legal/referral-terms.md`
      - `Security & Fraud Prevention` (`/prevent-fraud`) → `content/legal/prevent-fraud.md`

### Variable Collections (`281` Total Tokens)
- `Primitives / Color` (`VariableCollectionId:7:2`) — `82` variables (`Value`) *(includes `neutral/725` `#353535` & `neutral/750` `#333030`)*
- `Semantic / Color` (`VariableCollectionId:7:3`) — `68` aliased variables (`Light`) *(includes `surface/inverse-elevated` → `neutral/725` & `surface/inverse-input` → `neutral/750`)*
- `Typography` (`VariableCollectionId:8:2`) — `64` variables (`Desktop (1440)` · `Tablet (834)` · `Mobile (393)`) — *updated by designer to `PP Telegraf` in Figma Desktop*
- `Layout` (`VariableCollectionId:8:67`) — `9` variables (`Desktop (1440)` · `Tablet (834)` · `Mobile (393)`)
- `Spacing & Radius` (`VariableCollectionId:8:77`) — `58` variables (`Value`)

### Styles
- **19 Text Styles** (`Display/XL` → `Numeric/Currency Code`) — variable-bound across all 5 typographic fields
- **7 Effect Styles:** `Shadow/XS`, `Shadow/SM`, `Shadow/MD`, `Shadow/LG`, `Shadow/XL`, `Focus/Ring Brand`, `Texture/FX Card Noise` (`S:04aa184b34d6e1fa63d87e78cb116959980a4cd6,`)
- **3 Grid Styles:** `Grid/Desktop (1440 · 12 col)`, `Grid/Tablet (834 · 8 col)`, `Grid/Mobile (393 · 4 col)`

---

## 6. Workflow State & Build Rules for IDE Agents

- **Current Phase:** **PHASE 1 (FIGMA DESIGN) 100% COMPLETE & LOCKED!** All pages designed and approved in Figma: **Homepage** (Desktop, Tablet, Mobile + all Modals), **International Transfers (`/international-transfers`)**, **Accounts (`/accounts`)**, **About Us (`/about`)**, **Help Center (`/help-center`)**, **Referral Program (`/referral-program`)**, and **Resources Master Template (`AML & KYC Policy` `738:1872`, with all 5 Resources documents archived verbatim in `content/legal/`)**. Ready to kick off **Phase 2 (Next.js + Tailwind v4 + `motion/react` + Blender 4.5 + Intercom + 9-language i18n + dynamic Country Context)**!
- **When Development Begins in IDE:**
  1. Read [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) and this file (`PROJECT_CONTEXT.md`) first.
  2. **Desktop (`1440px`) Is the Single Source of Truth (Locked):** Whenever any disparity exists between Desktop, Tablet (`834px`), and Mobile (`393px`) Figma frames, **always follow Desktop** and adapt it responsively to Tablet and Mobile. Inspect finalized Desktop Figma frames via Figma MCP before coding.
  3. Load local `PP Telegraf` font files (`.woff2` / `.otf` once placed in `public/fonts/`) via `@font-face` / `next/font/local`.
  4. Enforce all CSS token bindings (`--qc-*`), WCAG AA contrast rules, `tabular-nums`, circular flag `1px` hairlines, and exact responsive breakpoints (`393px` / `834px` / `1440px`).
  5. **SEO, Google Sitelinks & Cookie Consent (Locked):**
     - **SSR-First Pages & Clean Metadata:** Render all marketing and all 5 Resources/Legal pages server-side with unique 130–155 char `<meta description>`, canonical URLs, branded OG/X cards, dynamic `sitemap.ts` / `robots.ts`, `hreflang` alternates (9 locales), and crisp high-res orange Quick Collect favicons (`48×48`, `96×96`, `192×192` PNG + `apple-icon.png`).
     - **Google Sitelinks Architecture:** Use real HTML `<a href>` tags in Header `<nav>`, Footer, and Homepage contextual CTAs (`Learn more` → `/referral-program`, Bento → `/international-transfers` & `/accounts`) with concise, non-slogan `<title>` tags:
       - `/` → `Quick Collect: Cross-Border Money Transfers & Global Accounts`
       - `/international-transfers` → `International Transfers | Quick Collect`
       - `/accounts` → `Multi-Currency Accounts | Quick Collect`
       - `/referral-program` → `Referral Program | Quick Collect`
       - `/help-center` → `Help Center | Quick Collect`
       - `/about` → `About Quick Collect`
     - **JSON-LD Schema:** Emit `WebSite` (`name: "Quick Collect"`, `url: "https://quickcollects.com"`), `Organization` + `FinancialService` (FINTRAC MSB `M20573040`, Toronto & London offices), `SiteNavigationElement`, `FAQPage`, and `BreadcrumbList`.
     - **Legacy `301` Redirects (`next.config.ts`):** Permanently redirect retired/renamed legacy URLs (`/contact-us` → `/help-center`, legacy `/bulk-transfer` & `/education` → `/international-transfers`) to preserve domain authority; submit `sitemap.xml` & request indexing for top 6 routes in Google Search Console at launch.
     - **Cookie Consent (`<CookieConsent />`):** Aligned with `content/legal/privacy-and-policy.md` §8 (Strictly Necessary always on; Analytics & Marketing opt-in with Google Consent Mode v2; bottom-left non-blocking card clear of Intercom's bottom-right launcher; persistent Footer `Cookie Preferences` trigger).
  6. Keep `DESIGN_SYSTEM.md` and `PROJECT_CONTEXT.md` updated whenever components or additional pages are finalized.
