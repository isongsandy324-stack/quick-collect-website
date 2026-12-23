# Quick Collect — Design Taste, Craft & Engineering Rules

> **Source of Truth Hierarchy:**
> - **Brand & Tokens:** [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) (`PP Telegraf`, `#FC4E04`, `#15171E`, `#FFFFFF`, 281 synced Figma variables)
> - **Product Scope & Figma Map:** [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)
> - **Design Taste & Craft Standards (This File):** Distilled from Wise, ElevenLabs, and Cursor craft benchmarks, adapted 100% to Quick Collect's own identity.

---

## 1. Core Design Philosophy (Anti-"AI Slop" Contract)

1. **One Story, One Main Action, One Focal Demonstration per Section**
   - Never bolt two unrelated sections together in one frame or crowd a section with competing headings, multiple strong buttons, eyebrow pill clutter, or decorative progress-rail chrome.
   - Keep text introductions narrower and concise; give the real product demonstration or hero visual most of the visual stage.
   - Explain **one capability or benefit at a time** with calm breathing room.

2. **Flat Surface Authority Over Decorative Drop Shadows**
   - Ordinary page sections, Bento cards, feature tiles, inputs, and buttons remain **flat** (`shadow: none`). Group content using **surface contrast** (`#FFFFFF` canvas, `#FAFAFA` / `#F5F5F5` quiet panels, `#15171E` dark showcase surfaces) and **quiet 1px hairline boundaries** (`#E5E5E5` on light, `rgba(255,255,255,0.10)` on dark).
   - Reserve floating elevation (`Shadow/LG`, `Shadow/XL`) **strictly for actual overlapping layers**: floating Liquid Glass navbar, dropdown panels, Country Selector, Download App QR modal, and iOS push notifications.

3. **Disciplined Brand Color Restraint (`#FC4E04`)**
   - Neutral surfaces (`#FFFFFF`, `#FAFAFA`, `#F5F5F5`, `#15171E`, `#0A0B0E`) do ~90% of the structural work.
   - **`#FC4E04` (`brand/500`) is precious:** reserve it for primary focal CTAs, signature brand moments, and key editorial accents — never spray orange across every icon box, border, badge, and headline.
   - Monochrome actions (`#141414` black pills on light, `#FFF4ED` / `#FFFFFF` pills on dark) carry quiet authority alongside `#FC4E04`.
   - On light surfaces, always use accessible `#D43B00` (`text/brand`, `4.75:1` AA) for orange text — never raw `#FC4E04` on white. On `#FC4E04` fills, pair with `#000000` (`6.23:1` AA) for normal-size text.

4. **Real Product Evidence — Never Drawn Wireframe Boxes**
   - Never fill feature showcases with cramped `11px` drawn checklists or generic SaaS wireframe cards.
   - Pair editorial copy with **real Quick Collect app UI screens**, **high-craft Blender 3D / studio glass renders** (e.g. `assets/qc-virtual-card-esim-3d-transparent.png`), **broad rounded authentic photography** (with real text kept *outside* photos), or **real interactive product components** (Liquid Glass notification, Smoked Glass Currency Converter).
   - If a section would look stronger with an actual Quick Collect mobile app screen, photo, or custom 3D render, ask the user for it or build it in Blender/studio rather than faking a wireframe.
   - Never invent fake awards, fake customer statistics, or unsupported features; clearly distinguish example transfer amounts from live FX quotes.

---

## 2. Typography & Visual Hierarchy Rules

- **Sole Brand Typeface:** `PP Telegraf` across display, headings, UI, body, and fintech numerals (`font-variant-numeric: tabular-nums lining-nums`). *(Exception: `Josefin Sans Bold` on the lowercase `quick collect` wordmark, and native system sans inside iOS push notifications.)*
- **Use Only Named Type Roles:** Stick strictly to Quick Collect's defined scale (`Display/XL`, `Display/LG`, `Heading/H1–H4`, `Body/LG–SM`, `Label/LG–SM`, `Numeric/*`). Never invent ad-hoc micro sizes (`10.5px`, `11.5px`, `12.5px`) in marketing sections.
- **High-Contrast Editorial Rhythm:**
  - Bold, tight display headlines (`PP Telegraf UltraBold`, tight `0.95–1.12` line-height, negative tracking) paired with clean, unhurried `Regular` (`1.45–1.5` line-height) explanations.
  - Reserve `12px` labels strictly for secondary metadata/captions — never essential instructions or primary explanations.
  - Do **not** overuse gradient headlines; keep most section headings crisp solid `#000000` (on light) or `#FFFFFF` (on dark) so signature brand highlights stay special.

---

## 3. Spacing, Geometry & Responsive Cadence

| Role | Desktop (`1440px`) | Tablet (`834px`) | Mobile (`393px`) |
| :--- | :---: | :---: | :---: |
| **Max Content Container** | `1280px` *(or `863–1160px` focused editorial)* | `770px` (`32px` margins) | `353px` (`20px` margins) |
| **Between Major Sections** | `96px` (`64px` related groups) | `64px` | `48px` |
| **Panel / Card Inset** | `24–32px` | `24px` | `16–20px` |
| **Related Element Gap** | `8–16px` (`20–24px` grid cards) | `12–16px` | `12–16px` |
| **Card / Media Radius** | `20–32px` *(clip inner media to match)* | `20–24px` | `20px` |
| **Controls / Buttons / Pills** | `9999px` (full pill), min height `44–50px` | `9999px`, min `44px` | `9999px`, min `44px` |

- **Asymmetry Over Equal Boxes:** Prefer intentional asymmetric proportions (`wide + portrait media`, `copy left + large demonstration right`, `staggered editorial rhythm`) over generic 3-equal-column bordered SaaS cards.
- **Mobile Reading Order:** Always place concise copy **above** its visual demonstration on Mobile (`393px`), keeping explanations and primary actions readable without scrolling past oversized media.

---

## 4. Originality & Competitor Transformation Rule

- Competitor references (Pesa, LemFi, Grey, Wise, ElevenLabs, Cursor) inform **craft quality and UX clarity only** — never copy layouts 1:1.
- Always transform geometry, proportions, visual hierarchy, materials (`#15171E`, `#FC4E04`, Liquid Glass), and copy so every section is unmistakably **Quick Collect**.

---

## 5. Production Interaction, States & WCAG 2.2 AA Standards (Phase 2 Code)

- **Global Section Flow — Full-Viewport Editorial Chapters & Curtain Transitions (LemFi-Inspired · Site-Wide Locked):**
  - Build a shared `<ChapterSection />` wrapper (`motion/react` `useScroll` + `useTransform` + optional subtle Lenis smooth scroll inertia) so every major marketing section behaves like a **self-contained full-viewport chapter (`min-h-[100svh]` on Desktop)** that flows seamlessly into the next:
    - **Layered Curtain Transition:** Single-viewport chapters gently anchor (`sticky top-0`) and subtly recede (`scale: 1 → 0.965`, `opacity: 1 → 0.72`) as the next chapter glides smoothly up over them on a higher `z-index` with a subtle rounded top sheet edge (`rounded-t-[28px] → rounded-t-none` as it settles) — **zero scroll-wheel hijacking or hard scroll traps**.
    - **Tall Multi-Beat & Legal Sections:** Sections taller than `100vh` (e.g., Bento grids, multi-step flows, long-form Resources legal docs) always scroll naturally at their full content height (`min-h-[100svh]`, never clipped inside `100vh`), while keeping the same smooth curtain entrance/exit transition between neighboring chapters.
    - **Persistent Auto-Adaptive Liquid Glass Navbar:** The floating `72px` Liquid Glass Navbar remains **persistently pinned at the top of the viewport (`fixed top-6 z-50`)** on every standalone chapter AND stays sticky as the user scrolls through taller multi-screen sections (never scrolling out of view). Each `<ChapterSection theme="dark" | "light" />` broadcasts its surface theme so the navbar morphs seamlessly between Dark (`264:697`) and Light (`264:738`) as chapters glide beneath it.
    - **Mobile & Reduced-Motion Safety:** On touch mobile (`< 768px`) and under `prefers-reduced-motion: reduce`, fall back cleanly to crisp native vertical scrolling without heavy sticky scaling to guarantee 60fps.
- **Global Motion Activation Rule — Center-Viewport Trigger & Off-Screen Pause (Site-Wide Locked):**
  - **Never play animations off-screen or early at the edge of the viewport.** Every below-the-fold animated section, Blender 4.5 video loop, interactive phone choreography, 3-step auto-advancing showcase, 360° brand orbit, 3D card emergence, numeral counter, and marquee MUST remain cleanly paused in its crisp opening state until the asset reaches the **center focus band of the viewport** (`motion/react` `useInView` / `IntersectionObserver` with centered `rootMargin: "-25% 0px -25% 0px"` or `amount: 0.55`, implemented via a shared `useCenterViewportTrigger()` hook).
  - **Auto-Pause Out of View:** Looping animations & videos automatically pause when scrolled out of the viewport and resume cleanly when scrolled back into center focus so the visitor always witnesses the start of every sequence while preserving 60fps & battery life. *(Above-the-fold Hero sections that load already centered in the viewport start smoothly right after mount.)*
- **Motion (`motion/react` + Motion MCP):**
  - Use physics-based springs (`layout`, `layoutId`, `AnimatePresence`, `useScroll`, `useTransform`) for tactile fintech micro-interactions (Standard/Promo sliding pill, animated currency rates, Liquid Glass scroll morph, FAQ accordions).
  - Always honor `prefers-reduced-motion` and provide controls/no forced intrusive autoplay for media.
- **RareUI (`@rare-ui` via `shadcn` MCP + `components.json`):**
  - Cherry-pick only **2–4 purposeful animated UI primitives** (e.g., tactile pill buttons, interactive cards/accordions, subtle floating toast/popover polish) — never overload pages with gimmicky effects.
  - Restyle every installed `@rare-ui` component 1:1 with [`tokens/tokens.css`](./tokens/tokens.css) (`PP Telegraf`, `#FC4E04`, `#15171E`, flat hairline borders) and [`tokens/motion-presets.ts`](./tokens/motion-presets.ts).
- **Snapicon (`@snapicon` via `shadcn` MCP + `snapicon` MCP — Site-Wide Default Icon Library):**
  - **Use Snapicon animated icons as the default for all UI & marketing icons henceforth** (both pulling exact SVG geometry via `snapicon` MCP into Figma and installing `@snapicon/*` free-tier components in Phase 2). Fall back to Lucide only if a specific icon has no free-tier Snapicon equivalent.
  - Use **Border (outline)** or **Solid** monochrome modes only (`#111319`, `#FFFFFF`, or surgical `#FC4E04` / `#D43B00` accent strokes) — avoid multi-color/emoji variants.
  - Trigger micro-animations strictly on **hover / click / parent-card hover** (`manual` ref) — never continuous `loop` animations across page sections.
- **Liquid Glass UI (`@liquid-glass` via `shadcn` MCP + `components.json`):**
  - Reserve WebGL2 optical refraction strictly for Quick Collect’s **1–2 signature glass surfaces per viewport** (72px Floating Liquid Glass Navbar, Smoked Glass Currency Converter, iOS Push Notification, Standard/Promo lens toggle) — never ordinary flat Bento cards or buttons.
  - Always pair with a crisp CSS `backdrop-filter` + specular hairline fallback on WebGL2-unavailable, low-power mobile, or `prefers-reduced-motion` contexts so scrolling stays at 60fps.
- **Winkfold Avatars (`@winkfold/avatars`):**
  - **Homepage (`WHY QUICK COLLECT`):** Mount the `90×90` Quick Collect-branded `blocks/bright-eyed` squircle (`#FC4E04` block, `#FAFAFA` sclera, `#111319` pupils & smile, `name="FastMoney"`) with **`interactive` cursor eye-tracking enabled** (and `prefers-reduced-motion` fallback).
  - **About Us (`Desktop - About Us · Section 2` `652:1748`):** Mount the `104×104` Quick Collect-branded `stamps/beaming` perforated stamp avatar (`#FC4E04` fill, `#000000` beaming face, `#100E18` halftone dots, saved at `assets/qc-winkfold-stamp.svg`) above **`We are Quick Collect, and our vision...`** with center-viewport motion + interactive hover/press response (`prefers-reduced-motion` static fallback).
- **Referral Program Section Motion (`Desktop - Referral Program` `417:910`):**
  - **Blender 4.5 Looping Hero Video:** Render a seamless 4s looping `.webm` / `.mp4` (`autoplay loop muted playsinline`) of the burnt-orange metallic keycap grid + glowing frosted-glass `Quick Collect Referral Program` center keycap gently pressing down/springing back up with a warm amber light ripple across neighboring keys (`424:911` static image serves as poster + `prefers-reduced-motion` fallback).
  - **Scroll-Zoom & Interactive Depth (`motion/react` + `@snapicon`):** Combine `useScroll` + `useTransform` LemFi-style center iPhone zoom-in on scroll, subtle cursor-driven parallax + diagonal glass light glint across the keycap tile, staggered spring reveal + `$0 → $10` numeral tick on `$10 for you / $10 for them` (dynamically synced to active navbar Country), `@snapicon/zap-icon` inside the `Unlimited invites · Instant credit` pill (triggers on entrance/hover), and `@snapicon/arrow-right-nudge` on **`Learn more →`** (triggers on button hover; navigates directly to **`/referral-program`**).
- **Customer Stories Video Section Motion (`Desktop - Customer Stories` `429:860`):**
  - **Active Chapter Glowing Orbital Stroke:** Animate a smooth GPU-accelerated rotating conic-gradient `#FC4E04 → #FFA266 → #FFEBDC` glowing border beam continuously traveling around the perimeter of the currently playing `#15171E` Story Chapter Card (syncs with playback: pauses when the video is paused and falls back to static glowing border under `prefers-reduced-motion`).
  - **Video Transitions & Lightbox:** Cross-fade muted preview clips between the 4 chapters with `AnimatePresence`, and open **`Watch full story`** inside an accessible native `<dialog>` video lightbox (`motion-modal` pattern) with full sound, captions, and Escape/backdrop dismiss.
- **Security & Protection Flip Cards Motion (`Desktop - Security & Protection`):**
  - Implement tactile 3D flip cards (`transform-style: preserve-3d`, `backface-visibility: hidden`, spring `rotateY(0deg → 180deg)` on hover/focus/click) transitioning cleanly from the dark `#15171F` outlined front face (bold headline + white circle Snapicon badge) to the crisp `#FFFFFF` back face (full security explanation + `#111319` circle icon badge). On touch devices and keyboard focus, support tap/Enter toggle cleanly, with cross-fade fallback under `prefers-reduced-motion`.
  - **Snapicon Animated Card Icons (Free Tier, trigger on card flip/hover):** `@snapicon/shield-check-icon` (Card `01`), `@snapicon/lock-icon` (Card `02`), `@snapicon/eye-icon` (Card `03`), and `@snapicon/globe-icon` (Card `04`), plus `@snapicon/arrow-right-nudge` on `Learn how we protect you →`.
- **Final App Download CTA 3D Kinetic Coin-Dock Motion (`Desktop - Final CTA & Footer` `467:1028`):**
  - **Blender 4.5 Looping 3D Animation:** Build and render a seamless 6s looping `.webm` / `.mp4` (`autoplay loop muted playsinline`) in Blender 4.5 matching `assets/qc-cta-coin-dock-3d-panel.png` (`467:1028`) — 7 machined dark titanium vertical slots where each brushed-chrome currency medallion (`R`, `₵`, `$`, `#FC4E04` Quick Collect Arrow, `₦`, `€`, `£`) glides smoothly up out of its slot, rotates/catches the studio rim light, and settles back down in a continuous hypnotic wave (`qc-cta-coin-dock-3d-panel.png` serves as instant poster + `prefers-reduced-motion` fallback).
  - **CTA Micro-Interaction:** Trigger `@snapicon/arrow-right-nudge` on hover over **`Download the app →`** and open the official Download App & QR Modal (`270:717`) via accessible native `<dialog>` (`motion-modal`).
- **International Transfers — Interactive Backlit Hand-Held Phone Choreography (`Desktop - International Transfers · Section 3` `539:1559`):**
  - **Rock-Steady Frame (Zero Zoom In/Out):** Mount the backlit studio hand base (`assets/international-transfers/it-backlit-hand-base.jpg`, exact OLED screen inset `left: 31.83%, top: 19.88%, width: 36.57%, height: 60.42%`) completely stationary — all motion lives cleanly *inside* the display via live retina `motion/react` DOM layers + real Quick Collect screen assets (`app-screen-home.png`, `app-screen-beneficiaries.png`, `app-screen-send.png`, `app-screen-success.png`).
  - **4-Beat Seamless Loop (~11s, two-way synced with left chapters & bottom pill dock):**
    1. **Beat 1 (App Home):** Translucent iOS touch-tap ripple glides onto **`Send`** → crisp spring press (`scale: 0.95`) → horizontal iOS push (`x: 100% → 0`) into Beneficiaries.
    2. **Beat 2 (Choose Beneficiaries):** Touch ring glides to **`Sandy Isong Oluwatobi`** → row highlight + tap ripple → horizontal iOS push into Send Money.
    3. **Beat 3 (Send Money — Live Typing):** Touch ring taps **`You sending`** → blinking caret types **`1,000.00`** digit-by-digit while **`Receiver gets`** live-ticks in NGN, briefly types narration, then taps `#FC4E04` **`Continue`** (`scale: 0.97`) → pushes into Transfer Successful.
    4. **Beat 4 (Transfer Successful!):** Quick Collect metallic coin wreath settles cleanly with spring physics (`scale: 0.88 → 1`), holds ~2.5s, then loops smoothly back to Beat 1.
  - **Interactivity & Accessibility:** Clicking any chapter or bottom pill immediately jumps to that screen; pairs with `useTactileSound` micro-taps when unmuted; falls back to crisp manual tab-switching under `prefers-reduced-motion`.
- **Accounts Hero — Looping Supported Account Currencies Marquee (`Desktop - Accounts · Section 1` `576:1559`):**
  - Animate all 9 Account Currency pills (`CAD`, `USD`, `GBP`, `EUR`, `NGN`, `GHS`, `ZAR`, `TZS`, `KES` inside the sculpted white bottom-left tab `587:1656`) in a smooth, calm continuous infinite marquee loop with soft `#FFFFFF` left/right edge feather masks, pause-on-hover, and static wrapped fallback under `prefers-reduced-motion`.
- **Accounts Section 2 — 5-Card Fanned Wallet Stack Shuffle (`Desktop - Accounts · Section 2` `591:1743`):**
  - Left-to-right fanned deck of 5 opaque Quick Collect wallet passes (**`CAD` Interac** front-left focal slot, fanning smoothly right into **`USD`**, **`GBP`**, **`EUR`**, and **`NGN`** with right-aligned flag + currency code badges so every peeking card stays legible, and subtle skeleton-loader shimmer on private account numbers).
  - **Interactive Filter & Direct Card Shuffle (`motion/react` + `useTactileSound`):** Clicking any pill in the top **`CAD · USD · GBP · EUR · NGN`** filter (sliding `layoutId` active pill) or clicking directly on any peeking card springs that currency pass smoothly into the front-left focal slot (`scale: 1`, `#FC4E04` active rim, full brightness) while the previous front card tucks cleanly to the far-right rear of the fan and intermediate cards ripple one arc slot forward. Hovering a peeking rear card gently lifts it `~10px` upward; falls back to crisp cross-fade swap under `prefers-reduced-motion`.
- **Accounts Section 2 — 360° Rotating Freelance Brand Orbit (`Benefit 03 · Works Where You Earn` `591:2033`):**
  - Continuously rotate the 6 official freelance & contractor brand medallions (**Upwork**, **Deel**, **Stripe**, **Payoneer**, **Fiverr**, **Toptal**) in a smooth, infinite **360° clockwise circular orbit** (`~24s linear infinite`, no center Quick Collect logo) synced with the `#FC4E04` orbital sweep arc.
  - **Counter-Rotation & Accessibility:** Apply synchronized `-360°` counter-rotation to each individual brand medallion so every logo stays crisp and perfectly upright throughout the full 360° loop; gently slow/pause on hover so users can inspect badges, and render cleanly static under `prefers-reduced-motion`.
- **Accounts Section 3 — Interactive 3-Step Onboarding App Showcase (`Desktop - Accounts · Section 3` `618:1769`):**
  - Auto-advance cleanly across the 3 onboarding steps (**`Verify your identity`** → `app-screen-verification.png`, **`Activate your wallets`** → `app-screen-wallets-list.png`, **`Share details and get paid`** → `app-screen-usd-wallet.png`) every ~5.5s, driven by the active step's `#7FA6ED` bottom progress loader bar.
  - Clicking any step immediately expands its accordion card (`motion/react` `layout` + `AnimatePresence`), updates the dark stage's **`Step 0X of 03`** pill, and smoothly cross-fades/slides the real Quick Collect screen inside the stationary titanium iPhone frame (pauses auto-advance on hover/manual selection, pairs with `useTactileSound`, and switches to manual click-only tabs under `prefers-reduced-motion`).
- **Accounts Section 4 — 3D Stacked Virtual Cards Motion (`Desktop - Accounts · Section 4` `624:1769`, Hybrid Blender 4.5 + Interactive `motion/react` Depth):**
  - **4-Layer Blender 4.5 Studio Pipeline:** Render the machined natural-titanium iPhone base plus 3 isolated anodized Quick Collect metal card layers (**Front:** `#FC4E04` burnt-orange-to-black diagonal gradient, **Middle:** tactile emerald green with glossy tone-on-tone embossed mark, **Back:** royal sapphire blue with raised polished-chrome circuit traces) with matching metallic studio reflections and subtle diagonal specular light-sweep loops (`assets/accounts/qc-virtual-cards-3d-stack.jpg` serves as instant static poster + `prefers-reduced-motion` fallback).
  - **Scroll-Linked 3D Emergence & Staggered Idle Wave:** As Section 4 scrolls into view (`useScroll` + `useTransform`), the titanium iPhone rises gently (`24px → 0`) while the 3 cards glide smoothly outward from the OLED glass into staggered 3D depth (orange → emerald → sapphire), settling into a calm continuous staggered breathing wave with sweeping rim highlights.
  - **Interactive Parallax & Card Peek (`motion/react` + `useTactileSound`):** Cursor movement drives smooth multi-depth parallax across the 3 cards while the iPhone stays grounded; hovering or tapping the **Emerald Green** or **Sapphire Blue** card smoothly lifts/peeks that card slightly upward out of the stack with a quiet metallic micro-tick so visitors can inspect every card finish.
- **Site-Wide Dropdown Standard — Kinetic Scroll-Wheel Selector Modal (`474:1259` Desktop Country · `474:1391` Desktop Language · `474:1459` / `478:1171` Tablet · `474:1591` / `478:1239` Mobile):**
  - **Global Rule (Locked):** **All dropdowns and selection pickers across the entire Quick Collect website** (Region & Language, Rate Calculator currency/country pickers, form/topic dropdowns, etc.) MUST use this signature **Kinetic Magnifying Scroll-Wheel Selector Modal** pattern instead of traditional flat HTML `<select>` or cramped hanging dropdown menus (top navigation mega-menus remain compact Liquid Glass popovers).
  - Implement via a reusable `<KineticWheelModal />` component (`motion-modal` native `<dialog>`, zero nested dropdowns) using `motion/react` (`useScroll` + `useTransform` scale/opacity/blur interpolation + `snap-y snap-mandatory`, `#111319` black `@snapicon/arrow-right-nudge` active indicator, optional `layoutId` sliding segmented tabs like **`Country (CAD)` | `Language (EN)`**, and a paired `AnimatePresence` bottom summary capsule + **`Apply`** CTA).
  - **Country Wheel** optimizes the site's default sending currency, FX rates, corridors, and **dynamic Referral Program reward figures/thresholds** (`Canada: 20 CAD / 250 CAD+`, `UK: £10 / £150+`, `US: 10 USD / 200 USD+`, `Europe: €10 / €150+`, `Nigeria: ₦1,000 / ₦100,000+` across both `/referral-program` and Homepage Section 5 with smooth `AnimatePresence` + `tabular-nums` transitions); **Language Wheel** switches site language across Quick Collect's locked 9-language lineup (`English`, `Français`, `Nigerian Pidgin`, `Twi`, `Yorùbá`, `Kiswahili`, `Igbo`, `Hausa`, `isiZulu`) via structured Next.js i18n JSON files (keeping official FINTRAC / Bank of Canada RPAA compliance notices in English/French, with geometric sans diacritic fallback for tonal marks).
- **Referral Program Page (`/referral-program`) Motion & Interactivity (Phase 2 Locked):**
  - **Section 1 Hero (`699:1790`):** Above-the-fold mount gently illuminates the radial spotlight aperture revealing the burnt-orange shirt pocket & angled iPhone beneath `#0A0B0F` (plus subtle cursor-reactive spotlight glow on desktop pointer devices, static fallback under `prefers-reduced-motion`) while the 4 complementary jewel-tone cards (Cobalt, Marigold, Emerald, Violet) settle in with a gentle spring stagger. Clicking the inline `Showing [Country] rewards · Change ⌄` pill OR the navbar Country Selector opens `<KineticWheelModal />`, smoothly morphing all reward figures, qualifying thresholds, and regional copy (`20 CAD / £10 / 10 USD / €10 / ₦1,000`) with `tabular-nums` + `AnimatePresence` (zero page reload). **`Start earning →`** opens the Download App QR modal (`270:717`).
  - **Section 2 Live Earnings Estimator (`703:1808`):** Interactive `1 → 20 friends` slider & `− / +` stepper inside the Obsidian Black card (`#111319`) computes live `Your instant bonus` + `Your friends also earn [X] combined` using the active navbar country's reward rate, paired with `useTactileSound` micro-ticks on each integer step.
  - **Section 3 How You Earn Deck (`722:1808` + `722:1856`):** Obeys our global Center-Viewport Motion Trigger (`useCenterViewportTrigger()`). Clicking any step pill (`01/02/03`) or scrolling through the section smoothly shuffles the 3 colorful stacked cards (**Marigold `01` → Violet `02` → Burnt Orange `03`** with 3D metallic reward gift box) via `motion/react` spring physics and cross-fades the right-rail country-synced step copy.
  - **Section 4 Qualifying Rules (`735:1808`):** Bottom obsidian 5-region chips (`CAD · GBP · USD · EUR · NGN`) act as instant quick-switchers synced directly to the site-wide Country context.
  - Support **3 input modes seamlessly** across every picker instance: direct click on any visible row, smooth touch/trackpad/wheel + `↑`/`↓` keyboard navigation, and instant header `🔍` search filtering (`@snapicon/search-icon`), with a crisp non-blurred list fallback under `prefers-reduced-motion`.
- **Web Audio Tactile Sound & Haptic Engine (`useTactileSound` hook — Phase 2):**
  - Build a zero-dependency **Web Audio API (`AudioContext`)** micro-sound synthesizer (zero external audio files, `<1ms` latency) initialized safely on first user gesture:
    - **Scroll-Wheel Crown Tick:** Ultra-short (~4ms) high-pass filtered mechanical click at whisper-quiet gain (`~6–10%`) fired whenever an item snaps past the center focal line in `<KineticWheelModal />`, rate-limited cleanly during fast scroll flings.
    - **Inputs & Tactile Controls:** Softer, warmer micro-tap on input focus/interaction (Rate Calculator amounts, search inputs), `⇅` currency swap, and sliding segmented pill switches (`Standard / Promo`, `Country / Language`).
    - **Mobile Haptics:** Pair with `navigator.vibrate(4)` on supported mobile browsers (graceful no-op on iOS Safari).
    - **Respectful Guardrails:** Automatically muted when `prefers-reduced-motion` is enabled or when toggled off via a subtle persisted `localStorage` sound preference.
- **Intercom Live Support Integration (Phase 2 — Site-Wide Locked):**
  - Integrate **Intercom** (`@intercom/messenger-js-sdk` / Intercom Web Messenger) site-wide during Phase 2 via a deferred, non-blocking client loader (`afterInteractive` / idle hydration) so Core Web Vitals (LCP / INP) stay unaffected.
  - Style/configure the Intercom Messenger accent to Quick Collect's brand palette (`#FC4E04` / `#15171E`). **Locked Triggers:** Clicking **`Report now →`** in Help Center Section 2's **`Something doesn't look right?`** bar (`692:1825`) AND clicking **`Open live chat →`** in Help Center Section 3's **`24/7 LIVE CHAT`** card (`693:1778`) MUST open the **Intercom chat UI** directly (`Intercom('show')` / `Intercom('showNewMessage', ...)` for urgent fraud/security triage).
  - Ensure Intercom's floating launcher respects mobile safe areas, keyboard focus order, and never collides with open `<KineticWheelModal />`, Download App QR modal, or mobile navigation overlays (hide/suppress launcher cleanly while fullscreen modals are open).
- **SEO & Cookie Consent Standards (Phase 2 — Locked):**
  - **SSR-First SEO:** Render all marketing and all 5 Resources/Legal pages server-side (zero client-only `"Loading..."` screens). Ship per-route `generateMetadata()` (canonical URLs, unique titles/descriptions, branded Open Graph/X cards), dynamic `app/sitemap.ts` + `app/robots.ts`, `hreflang` alternates for the 9 locales, and `JSON-LD` structured data (`Organization`, `FinancialService` with FINTRAC MSB `M20573040` & Toronto/London offices, `FAQPage`, and `BreadcrumbList`). Target LCP `< 1.8s` and CLS `= 0`.
  - **Privacy-First Cookie Consent (`<CookieConsent />` — PIPEDA / UK PECR / EU GDPR / NDPA):** Strictly Necessary cookies only by default (`Country`, `Language`, sound preference, `qc_cookie_consent` with `SameSite=Lax; Secure`). Block Analytics & Marketing scripts (with **Google Consent Mode v2** defaulting `analytics_storage` & `ad_storage` to `'denied'`) until explicit opt-in. Position the non-blocking floating consent card at **bottom-left** (never colliding with Intercom's bottom-right launcher) with equal-weight **`Accept all`**, **`Reject non-essential`**, and **`Manage preferences`** (native `<dialog>` toggle sheet + `/privacy-and-policy` link), plus a persistent **`Cookie Preferences`** link in the Footer so users can update or withdraw consent anytime.
- **Complete Interactive States:**
  - **Buttons:** Default, hover (surface shift, no heavy shadow), active/pressed, visible keyboard focus (`2px` `#FC4E04` / strong ring with `2–3px` offset — never hidden on hover or behind sticky nav), disabled (`40%` opacity + native `disabled`), and stable-width loading (`aria-busy="true"`).
  - **Inputs:** Persistent labels, clear subtle borders strengthened on hover/focus, inline error validation after blur/submit wired with `aria-invalid` and `aria-describedby` that preserves user input on failure.
- **Accessibility Baseline (WCAG 2.2 AA):**
  - `≥ 4.5:1` contrast for normal text, `≥ 3:1` for large text, icons, and interactive boundaries (evaluated on actual rendered backgrounds).
  - One semantic `<h1>` per page, logical heading order, semantic landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`), `≥ 44px` preferred touch targets (`24×24px` hard floor), and meaningful `alt` text / `aria-label` on icon-only controls.

---

## 6. Figma & Project Guardrails

- **Figma Page Scope:** All design edits occur strictly on `02. Website Screens - AI Assisted` (`0:1`). Never mutate `03. Website Screens ` (`41:1331`) or original `Desktop -Hero Section` (`3:2`).
- **Site-Wide Navbar Source of Truth (`264:684` — `Navigation — Glass Pill Exploration (Pesa-Inspired · v1.0)`):** All page navbars match `264:684` 1:1 — floating Liquid Glass pill capsule, active link dark frosted pill (`#000000@44%` + `1px #FFFFFF@10%` on dark, subtle light pill on light), and **clean text-only nav labels (`Product`, `Company`, `Rewards`, `Resources`) with zero dropdown chevron arrows**.
- **Site-Wide Shared Closing Bookends (Locked):** Reuse Quick Collect's exact Homepage **`Interactive FAQs`** (`457:1028` Desktop · `493:1467` Tablet · `493:1655` Mobile) and **`Unified Final CTA & Structured Dark Footer`** (`467:1028` Desktop · `493:1539` Tablet · `493:1727` Mobile) verbatim as the closing sections across product pages (e.g., International Transfers `538:3049` & `538:3129`) — never rebuild alternate FAQ/Footer variants.
- **Content Guardrails:** Dual-audience copy (global diaspora senders + freelancers/remote workers/creators), 8 Multi-Currency Virtual Accounts (`USD, GBP, EUR, NGN, GHS, ZAR, TZS, KES`), Virtual Cards & Global eSIM (Coming Soon), FINTRAC MSB `Reg. No. M20573040`. Never mention Bulk Transfers or School Fees.
- **Desktop Is the Single Source of Truth (Phase 2 Rule — Locked):** Across the entire Quick Collect website, the **Desktop (`1440px`) Figma screens are the canonical source of truth**. Whenever any disparity exists between Desktop, Tablet (`834px`), and Mobile (`393px`) artboards (copy, visuals, icons, components, colors, or structure), **always follow Desktop** and adapt it responsively to Tablet and Mobile breakpoints.
- **Design Workflow:** Build **Desktop (`1440px`) first** per section for review; create **Tablet (`834px`)** and **Mobile (`393px`)** once Desktop is approved.
