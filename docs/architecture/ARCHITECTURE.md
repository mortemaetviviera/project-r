# Architecture Documentation: LYCORIS (Project R)

## Project Overview
LYCORIS is a personalized, high-performance Progressive Web Application (PWA) combining aesthetic dark cinematic storytelling with collegiate academic utility:
1. **Design Study Track (`/rules`, `/modules`)**: 10-week curriculum (5 Figma + 5 Adobe Photoshop) with live dual-track progress tracking stored in `localStorage`.
2. **Masteran Archive (`/masteran`)**: Searchable collegiate course repository across Semesters 1–8, KP (Kerja Praktik), and Capstone Design with real-time keyword search, category filters, and 1-click Drive link copying.
3. **Wakanit Hub (`/leader`)**: Executive leadership dashboard with Grand Design Unit (GDU) comparison (2025 vs 2026), 4 core values, 3-division playbook (Media, Informasi, Humas), publication pipeline, and proker catalog.
4. **2026 Advanced Motion & Sound Engine**: Native Web Audio synthesizer (`audio.js`) with Audio-Visual Synesthesia (`lycoris:audio-pulse`), Web Vibration API (`haptics.js`), native View Transitions API (`viewTransitionNavigate.js`), cascading viewport stagger (`useStaggerReveal.js`), PWA horizontal edge-swipe navigation (`useSwipeNavigation.js`), mobile gyroscope specular tilt (`gyroscope.js`), magnetic button physics (`pointerMove.js`), and circadian time-of-day lighting (`timeLighting.js`).

## Tech Stack
- **Core**: React 19.2.7, React DOM 19.2.7
- **Bundler & Tooling**: Vite 8.1.4, @vitejs/plugin-react 6.0.3, Oxlint 1.71.0
- **Routing**: React Router DOM 7.18.1 + Native View Transitions API
- **Styling**: Vanilla CSS (CSS Custom Properties, Specular Lighting, Holographic 3D Micro-Depth, `:has()` Sibling Spotlight, Glassmorphism, Zero CSS framework overhead)
- **Deployment**: Netlify (SPA rewrite rule configured in `netlify.toml` and `public/_redirects`)
- **PWA**: Service Worker (`sw.js`) with Stale-While-Revalidate caching + Web App Manifest (`manifest.json`)
- **Remote Dev Tooling**: Cloudflare Tunnel runner (`scripts/tunnel.js` via `npm run tunnel`)

## Directory Structure
```
project r/
├── .gemini/               # Agent configuration & rules
├── docs/                  # Project specifications & governance
│   ├── architecture/      # ARCHITECTURE.md (this document)
│   ├── error-solving/     # understood-errors.md
│   ├── implementation/    # todo.md
│   ├── product/           # product.md
│   └── short-term-plan/   # CONTINUITY.md (single source of truth)
├── public/                # Static assets, logos, PWA manifest, service worker
│   ├── logo/              # Brand mark SVG variants (white, red, purple)
│   ├── gambar-[1-7].jpeg  # Cinematic photographic assets
│   ├── manifest.json      # PWA Web App Manifest
│   ├── sw.js              # Offline Stale-While-Revalidate Service Worker
│   └── _redirects         # Netlify SPA client-routing fallback
├── reference-docs/        # Comprehensive engineering specs & audits
│   ├── AUDIT.md           # Architecture audit & remediation findings
│   ├── BUGS_TESTING.md    # Test matrices & failure mode validations
│   ├── DESIGN_SYSTEM.md   # Design tokens, typography & motion specs
│   ├── IMPLEMENTATION_PLAN.md # Architectural roadmap & component breakdown
│   ├── PRD.md             # Product requirements document
│   └── RULES.md           # Engineering conventions & invariants
├── scripts/
│   └── tunnel.js          # Cloudflare Tunnel automated runner for remote mobile testing
├── src/
│   ├── assets/            # Bundled visual assets
│   ├── components/        # Reusable UI primitives
│   │   ├── BackToTop.jsx      # Throttled scroll-to-top floating button
│   │   ├── FloatingNav.jsx    # Glassmorphic adaptive top/bottom navigation pill with jelly physics
│   │   ├── LogoIcon.jsx       # Interactive brand mark triggering theme cycles
│   │   ├── ModuleCard.jsx     # Individual module card with spring-bounce completion badge
│   │   └── ScrollToTop.jsx    # Route change scroll reset handler
│   ├── context/
│   │   └── LogoColorContext.jsx # Global theme accent cycle engine
│   ├── data/
│   │   ├── leadershipData.js  # GDU blueprints, proker catalogs, division playbooks
│   │   ├── masteranData.js    # Semester subjects, categories, Drive links
│   │   └── modulesData.js     # Module Drive URLs & track groupings
│   ├── pages/
│   │   ├── HomePage.jsx       # Parallax hero, marquee, storyline rail
│   │   ├── LeadershipPage.jsx # Wakanit GDU hub, pipeline energy pulse & bento matrix
│   │   ├── MasteranPage.jsx   # Course archive with kinetic search lens & filters
│   │   ├── ModulesPage.jsx    # Dual-track Figma/Photoshop shimmer progress dashboard
│   │   ├── NotFoundPage.jsx   # Branded 404 catch-all
│   │   └── RulesPage.jsx      # Software readiness with scanner beam & 3 core study rules
│   ├── styles/                # Vanilla CSS modular stylesheets
│   ├── utils/
│   │   ├── audio.js           # Synthetic Web Audio oscillator chimes + synesthesia event emitter
│   │   ├── gyroscope.js       # Mobile/PWA DeviceOrientation 3D tilt & specular glare
│   │   ├── haptics.js         # Mobile vibration API safe wrapper
│   │   ├── pointerMove.js     # 3D perspective tilt, specular coordinates & magnetic button pull
│   │   ├── timeLighting.js    # Circadian time-of-day lighting engine
│   │   ├── useStaggerReveal.js # Viewport-aware cascading IntersectionObserver hook
│   │   ├── useSwipeNavigation.js # Mobile/PWA horizontal edge-swipe route navigation hook
│   │   └── viewTransitionNavigate.js # Native View Transitions API navigation hook
│   ├── App.jsx                # Root layout, bloom engine, scroll inertia, synesthesia & router
│   └── main.jsx               # React DOM entry point & SW registration
├── index.html                 # HTML shell, fonts, PWA meta tags
├── netlify.toml               # Netlify hosting configuration & SW headers
├── package.json               # Dependencies and build scripts
└── vite.config.js             # Vite bundler configuration & tunnel HMR proxy
```

## Key Architectural Patterns

1. **Deterministic Local State & Persistence**:
   - Modules progress is serialized as JSON in `localStorage` under `lycoris_modules_progress`.
   - Sound toggle preferences are stored under `lycoris_sound_enabled`.
   - All state initializers use safe `try...catch` guards to prevent app crashes in restricted environments (e.g. Safari Private Browsing).

2. **Native 2026 Motion & Zero-Dependency Physics**:
   - Zero external animation libraries (no GSAP, no Framer Motion, no Lottie).
   - **Additive 3D Perspective Transform**: Cards compose pointer tilt (`--rotate-x`/`--rotate-y`), mobile gyroscope orientation (`--gyro-rotate-x`/`--gyro-rotate-y`), and scroll velocity inertia (`--scroll-inertia`) on the GPU compositor thread.
   - **Subtle Holographic Micro-Depth**: Child layers float forward in 3D space (`translateZ(12px)` on icons, `translateZ(6px)` on headings, `translateZ(3px)` on pills/badges) via `transform-style: preserve-3d`.
   - **Cascading Viewport Stagger (`useStaggerReveal.js`)**: Assigns batch-relative `--stagger-idx` via `IntersectionObserver` and resets `transition-delay: 0s !important` on hover/active for 0ms-latency 3D tilt.
   - **Magnetic Button Physics (`pointerMove.js`)**: Uses independent CSS `translate: var(--mag-x, 0px) var(--mag-y, 0px)` so magnetic pull composes cleanly with `transform: scale(...)`.
   - **PWA Horizontal Edge-Swipe (`useSwipeNavigation.js`)**: Enables swipe left/right navigation across the 5 primary routes on touch devices while guarding horizontally scrollable tables and text inputs.
   - **Native View Transitions API**: Smoothly cross-fades page views and morphs the active nav indicator with directional jelly stretch.

3. **Global Accent Theme Engine**:
   - `LogoColorContext` injects custom properties into `document.documentElement` (`--theme-accent`, `--theme-accent-glow`, `--theme-accent-border`, `--theme-border-gradient`).
   - Clicking or keyboard-triggering (`Enter`/`Space`) on any `LogoIcon` synchronizes all brand marks and UI surfaces simultaneously with haptic and audio feedback.

4. **Synthetic Web Audio, Synesthesia & Lycoris Bloom**:
   - All audio feedback (mechanical ticks, success pops, harmonic bloom chimes) is synthesized dynamically using native `AudioContext` sine/triangle oscillators, ensuring zero audio asset payload.
   - `audio.js` dispatches `lycoris:audio-pulse` events so the floating navigation dock and active indicators briefly glow in micro-sync with every sound.
   - The Bloom Engine listens to custom window event `lycoris:bloom`, spawning an expanding shockwave ring and temporary chromatic resonance flare on typography without virtual DOM remounts.
