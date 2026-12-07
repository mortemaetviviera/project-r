# Architecture Documentation: LYCORIS (Project Higanbana)

## Project Overview

LYCORIS is a personalized, high-performance Progressive Web Application (PWA) built with React 19, Vite 8, Vanilla CSS, and Netlify Functions v2 (`@netlify/blobs`). Each primary route uses a tailored layout archetype while sharing a unified theme engine, sound/haptic feedback, and automatic cross-device sync:

1. **Home (`/`)**: Editorial parallax storytelling with scroll-driven narrative rail (`01`–`03`) and magnetic CTAs.
2. **Rules (`/rules`)**: Multi-band software readiness tracker (`Figma`, `Adobe`) and 3 interactive stamped rule cards.
3. **Design Modules (`/modules`)**: Split Learning Studio (sticky left Glass Cockpit, 10-pip interactive jump strip, track filter, revision notebook drawer, and vertical Figma/Photoshop milestone timeline rails).
4. **Masteran Archive (`/masteran`)**: Finder-Style Master-Detail Vault across 10 folders (`Sem 1–8`, `KP`, `CP`, 82 entries) with sticky command bar, type filters, upgraded Semester Dock, and smart match-only cross-folder search.
5. **Wakanit Hub (`/leader`)**: Executive Glass Playbook with sticky scroll-spy Chapter Dock (`01`–`05`), 3-tier tonal depth glass cards, GDU comparison toggle, 8-role INFOKOM Tupoksi filter, color-coded divisions, and Proker Intelligence Bar.
6. **Zero-Friction Cloud Auto-Sync (`/api/sync`)**: Conflict-safe state synchronization across devices via Netlify Blobs (`modules`, `masteran`, `rules`).

## Tech Stack

- **Core**: React 19.3.1, React DOM 19.3.1
- **Bundler & Tooling**: Vite 8.3.8, `@vitejs/plugin-react` 6.3.0, Oxlint 1.94.0
- **Routing**: React Router DOM 7.18.6 + Native View Transitions API
- **Backend Sync**: Netlify Functions v2 (`netlify/functions/sync.mjs`) + `@netlify/blobs` 11.1.12
- **Styling**: Vanilla CSS (CSS custom properties, 3-tier Glassmorphism, desktop optical Liquid Glass, solid 60fps mobile fallback, zero CSS framework overhead)
- **Deployment**: Netlify (`netlify.toml` SPA fallback, `noindex` / `noarchive` headers, asset `Cache-Control` rules)
- **PWA**: Service Worker (`public/sw.js`, cache `lycoris-cache-v14`) + Web App Manifest (`public/manifest.json`)
- **Remote Dev Tooling**: Cloudflare Tunnel runner (`scripts/tunnel.js` via `npm run tunnel`)

## Directory Structure

```text
project higanbana/
├── .gemini/               # Agent configuration & rules
├── docs/                  # Project specifications & governance
│   ├── architecture/      # ARCHITECTURE.md (this document)
│   ├── error-solving/     # understood-errors.md
│   ├── implementation/    # todo.md
│   ├── product/           # product.md
│   └── short-term-plan/   # CONTINUITY.md (single source of truth)
├── netlify/
│   └── functions/
│       └── sync.mjs       # Netlify Functions v2 endpoint (/api/sync) backed by @netlify/blobs
├── public/                # Static assets, logos, PWA manifest, service worker
│   ├── icons/             # Tool icons (figma.png, adobe.png)
│   ├── images/            # Responsive desktop/mobile WebP & fallback backgrounds
│   ├── logo/              # Brand mark SVG variants (white, red, purple)
│   ├── manifest.json      # PWA Web App Manifest
│   ├── og-image.png       # Social share preview image
│   ├── pwa-icon*.png      # PWA install icons (192, 512)
│   └── sw.js              # App-shell precache + SWR media SW (lycoris-cache-v14)
├── scripts/
│   └── tunnel.js          # Cloudflare Tunnel automated runner for mobile testing
├── src/
│   ├── components/        # Reusable UI primitives
│   │   ├── BackToTop.jsx      # Throttled scroll-to-top floating button
│   │   ├── ErrorBoundary.jsx  # Route error boundary with localStorage recovery
│   │   ├── FloatingNav.jsx    # Glassmorphic adaptive top/bottom navigation pill with jelly physics
│   │   ├── LiquidGlassDefs.jsx # Deferred SVG optical refraction filter definitions
│   │   ├── LogoIcon.jsx       # Interactive brand mark triggering theme cycles & bloom
│   │   ├── ModuleCard.jsx     # Milestone timeline row with compact/expanded states & note drawer
│   │   ├── MotionText.jsx     # DecryptText and CountUp display components
│   │   └── ScrollToTop.jsx    # Route change scroll reset handler
│   ├── context/
│   │   └── LogoColorContext.jsx # Global theme accent cycle engine
│   ├── data/
│   │   ├── leadershipData.js  # GDU blueprints, 8-role Tupoksi, divisions, 2025/2026 prokers
│   │   ├── masteranData.js    # Semester subjects (Sem 1–8, KP, CP), categories, Drive links
│   │   └── modulesData.js     # Module Drive URLs, storage helpers, track metadata
│   ├── hooks/             # Custom React hooks
│   │   ├── useGoBack.js              # Safe back navigation (falls back to '/')
│   │   ├── useMotionEffects.js       # useTextDecrypt & useCountUp hooks
│   │   ├── useStaggerReveal.js       # Viewport-aware cascading IntersectionObserver hook
│   │   ├── useSwipeNavigation.js     # Mobile/PWA horizontal edge-swipe route navigation
│   │   └── useViewTransitionNavigate.js # Native View Transitions API navigation hook
│   ├── pages/
│   │   ├── HomePage.jsx       # Parallax hero, marquee, storyline rail
│   │   ├── LeadershipPage.jsx # Executive Glass Playbook (/leader)
│   │   ├── MasteranPage.jsx   # Finder-Style Master-Detail Vault (/masteran)
│   │   ├── ModulesPage.jsx    # Split Learning Studio (/modules)
│   │   ├── NotFoundPage.jsx   # Branded 404 catch-all
│   │   └── RulesPage.jsx      # Software readiness with scanner beam & 3 stamped rules
│   ├── styles/                # Vanilla CSS modular stylesheets + liquidGlass.css
│   ├── utils/             # Pure framework-agnostic browser utilities
│   │   ├── audio.js           # Synthetic Web Audio oscillator chimes + synesthesia event emitter
│   │   ├── clipboard.js       # Async clipboard copy with offscreen textarea fallback
│   │   ├── cloudSync.js       # Debounced push, throttled pull, mergeSyncStates & pagehide flush
│   │   ├── confetti.js        # Milestone celebration burst particles
│   │   ├── haptics.js         # Mobile vibration API safe wrapper
│   │   ├── liquidGlassMaps.js # 256px C1-smooth SDF displacement maps (deferred init)
│   │   ├── pointerMove.js     # rAF-throttled 3D tilt, specular coordinates & magnetic button pull
│   │   ├── routePrefetch.js   # Intent-based lazy route prefetcher (Save-Data/2G guarded)
│   │   ├── timeLighting.js    # Circadian time-of-day lighting engine
│   │   └── viewTransition.js  # View Transitions support check & flushSync runner
│   ├── App.jsx                # Root layout, lazy routes, pull-to-refresh logo, bloom & router
│   └── main.jsx               # React DOM entry point & SW registration
├── index.html                 # HTML shell, font weights, LCP preload, PWA & noindex meta
├── netlify.toml               # Netlify build, SPA redirect, cache & security headers
├── package.json               # Dependencies and build scripts
└── vite.config.js             # Vite bundler config, manualChunks & tunnel HMR proxy
```

## Key Architectural Patterns

1. **Deterministic Local State + Cloud Auto-Sync (`cloudSync.js`, `netlify/functions/sync.mjs`)**:
   - Local persistence keys: `lycoris_modules_progress`, `lycoris_modules_meta`, `lycoris_modules_notes`, `lycoris_masteran_pinned`, `lycoris_rules_stamped`, `lycoris_rules_setup`, `lycoris_sound_enabled`, and `lycoris_sync_client_id`.
   - `cloudSync.js` pushes debounced updates (`1200ms`) for `modules`, `masteran`, and `rules`, pulls on focus/visibility (`15s` throttle) and pull-to-refresh (`force: true`), flushes pending changes via `fetch(..., { keepalive: true })` on `pagehide`, and resolves `409` ETag conflicts using `mergeSyncStates`.
   - `netlify/functions/sync.mjs` uses strong-consistency `@netlify/blobs` with `onlyIfMatch`/`onlyIfNew` optimistic concurrency, `X-Lycoris-Sync: 1` + same-origin guards, `32 KB` payload cap, and `sanitizeSyncState`.

2. **Native Motion & Zero-Dependency Physics**:
   - Zero external animation libraries; uses CSS transitions, `IntersectionObserver` (`useStaggerReveal`), `rAF`-throttled pointer tilt/magnetic pull (`pointerMove.js`), View Transitions API, and horizontal edge-swipe navigation (`useSwipeNavigation.js`).
   - Interactive containers avoid placing `.stagger-item` on dynamically toggled/filtered child tiles so filter switches never strand items at `opacity: 0`.

3. **Global Accent Theme, Audio & Bloom Engine**:
   - `LogoColorContext` injects `--theme-accent`, `--theme-accent-glow`, `--theme-accent-border`, `--theme-border-gradient`, and contrast-aware text tokens (`--theme-accent-text`, `--theme-accent-on-dark`).
   - Synthetic Web Audio (`audio.js`) emits `lycoris:audio-pulse` for synesthesia highlights, while `lycoris:bloom` triggers shockwave & resonance effects on logo clicks and module milestones.

4. **Mode A Optical Liquid Glass & 60fps Mobile Guardrails**:
   - `liquidGlassMaps.js` generates `256x64` (pill) and `256x256` (card) C1-smooth SDF displacement maps via `requestIdleCallback` so Chromium desktop gets optical refraction on key chrome (`.floating-nav-pill`, `.back-to-top-btn`, `.mntn-hero-prompt`, `.search-input`, `.leader-chapter-dock`, `.studio-cockpit-card`, `.pinned-shelf`, `.bento-hero-archive`, `.bento-reading-card`).
   - Touch devices and viewports `<= 768px` disable `backdrop-filter`, SVG filters, and 3D tilt in favor of crisp opaque dark backgrounds to maintain locked 60fps scrolling.
