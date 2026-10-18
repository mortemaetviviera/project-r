# Product State: LYCORIS (Project R)

## Overview
**LYCORIS** is a personalized romantic study companion and college resource hub created for a significant other ("luv"). The app blends an elegant dark aesthetic (inspired by modern outdoor/cinematic landing pages) with practical study tools for design and computer engineering coursework, powered by a 100% zero-dependency **2026 Advanced Motion Suite**.

## Current Pages & Functionality

1. **Home Page (`/`)**:
   - Staggered entrance reveal (`heroStaggerReveal`) with kinetic blur resolution and initial hero background zoom-in settle.
   - Ambient floating romantic embers (`hero-ambient-particles`) drifting upward with soft radial glow.
   - Infinite marquee ribbon with feathered edge gradient masks (`mask-image`).
   - Scroll-driven storyline narrative rail (`--rail-progress`) that fills dynamically as the user scrolls, paired with `IntersectionObserver` section reveal and node dot ignition (`01`, `02`, `03`).
   - Dual-layer depth parallax on giant background section numbers (`--num-offset`) and 3D specular tilt glass cards (`mntn-image-card`) with gyroscope & scroll inertia support.
   - Magnetic CTA buttons (`magnetic-btn`) with spring-physics attraction and romantic footer with breathing ambient aura.

2. **Rules & Preparation Page (`/rules`)**:
   - Hero banner with romantic welcome ("Hi Luvvv").
   - Tool readiness guide with direct links to Figma Education and Adobe Creative Cloud, featuring a **Diagnostic Laser Scanner Beam** (`rule-scanner-beam`) sweeping across the glassmorphic surface.
   - 3 core rules: "TANYA AKU", "Waktunya 10 MINGGU", and "Kalo bingung atau revisi" with cascading stagger reveal, 3D holographic micro-depth (`12px` icon elevation, `6px` heading elevation), and desktop sibling focus dimming.
   - Magnetic CTA button leading to `/modules`.

3. **Design Modules Page (`/modules`)**:
   - **Dual Progress Dashboard**: Separated live progress tracking for:
     - **Figma Track**: Modul 1 – 5 with individual progress bar, count (`X/5`), and percentage.
     - **Photoshop Track**: Modul 6 – 10 with individual progress bar, count (`X/5`), and percentage.
   - **Liquid Wave Shimmer Progress**: Progress bars (`progress-fill`) feature a continuous diagonal light stream (`progressShimmerWave`) across the bar surface.
   - **Full-Width Stacked Actions**: Ergonomic magnetic button layout ("Modul Disini" primary lavender button + "Kumpul Sini" secondary translucent button) with zero clipping on any screen size.
   - **Completion Toggle with Spring Pop & Ripple**: Interactive `✓ Selesai` / `Belum` badges that persist in `localStorage` and trigger an elastic `completionSpringBounce` scale overshoot plus expanding aura ring when marked complete.
   - **Encouragement Engine**: Dynamic motivational messages based on progress milestones.

4. **Masteran Archive Page (`/masteran`)**:
   - **Live Search with Kinetic Lens**: Instant course keyword search with matching keyword pill highlights, elastic search lens rotation/bounce on focus or typing, and spinning clear button.
   - **Category Filter Tabs**: `Semua`, `Tahun 1 (Semester 1-2)`, `Tahun 2 (Semester 3-4)`, `Tahun 3 (Semester 5-6)`, `Tahun 4 (Semester 7-8)`, `KP & Capstone` with magnetic hover attraction and re-staggered grid cascades on filter switch.
   - **Quick Actions**: Magnetic "Buka Drive" button and "📋 Salin Link" copy-to-clipboard button.
   - Empty state message if search finds no matching subjects.

5. **Wakanit Leadership Hub (`/leader`)**:
   - **GDU Infokom Blueprint**: Direct comparison and Google Drive access for GDU 2025 (Sinergi Pradipa) and GDU 2026 (Eskalasi Karya).
   - **4 Pillars of Culture & Cabinet Evolution**: Visual matrix of 2026 core values and 2-generation leadership comparison.
   - **3-Division Playbook**: Responsibilities and operational bottlenecks for Divisi Media, Divisi Informasi, and Divisi Humas with subtle 3D holographic micro-depth.
   - **Publication Pipeline with Traveling Energy Pulse**: 4-stage workflow relay featuring a live glowing data packet (`pipeline-energy-packet`) and sequential step border relay (`pipelineStepRelay`), plus interactive toggleable catalog of 2026 (11 programs) vs 2025 (12 programs) work programs.
   - **5 Tactical Leadership Pillars**: Practical field management guide for leading 20+ staff members.

6. **404 Catch-All Page (`*`)**:
   - Branded error state for broken or mistyped URLs with smooth return button to `/`.

7. **Global UI, Motion & Ergonomics**:
   - **Floating Navigation Dock (`FloatingNav`)**: Glassmorphic pill at top (desktop) / bottom dock (mobile) with **Liquid Elastic Pill Stretch** (`jelly-forward` / `jelly-backward`), magnetic logo & sound buttons, and **Audio-Visual Synesthesia** (`audio-pulse-active`) synced with synthetic Web Audio chimes.
   - **PWA Horizontal Edge-Swipe Gestures (`useSwipeNavigation`)**: Native-app horizontal swipe navigation across `/` ⇄ `/rules` ⇄ `/modules` ⇄ `/masteran` ⇄ `/leader` on mobile touchscreens with table/input exclusion guards and 12ms haptics.
   - **Mobile Gyroscope Specular Glare (`gyroscope.js`)**: Tilts cards and shifts specular glare on mobile/PWA devices based on `DeviceOrientationEvent` (`beta`/`gamma`).
   - **Velocity-Aware Scroll Inertia**: Subtle `--scroll-inertia` pitch (`±2.5deg`) on cards proportional to scroll speed with exponential decay.
   - **Desktop Sibling Card Focus Dimming**: CSS `:has()` spotlight effect dimming unhovered sibling cards to `0.62` opacity on desktop hover devices.
   - **Back to Top Button (`BackToTop`)**: Floating action button appearing on scroll past 350px with smooth return to top.

8. **Progressive Web App (PWA)**:
   - Full Web App Manifest (`manifest.json`) for home-screen installation on Android/iOS/Desktop.
   - High-resolution branded Lycoris flower PWA icon (`pwa-icon.svg`).
   - Service Worker (`sw.js`) for offline shell loading and fast caching.

## Technical Foundation
- **Framework**: React 19.2 + Vite 8.1
- **Router**: React Router DOM 7.18 + Native View Transitions API
- **Linter**: Oxlint
- **Hosting**: Netlify (with SPA redirect rules configured in `netlify.toml` and `public/_redirects`)
- **Styling**: Vanilla CSS (CSS variables, 3D specular cursor & gyroscope lighting, holographic micro-depth, `:has()` focus dimming, glassmorphism, responsive media queries)
