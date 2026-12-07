# Product State: LYCORIS (Project Higanbana)

## Overview

**LYCORIS** is a personalized romantic study companion, academic archive, and organization leadership hub created for a significant other ("luv"). The app pairs a dark-first aesthetic with zero-dependency motion physics, optical Liquid Glass on desktop Chromium, zero-friction cross-device auto-sync, and **5 distinct page identities** tailored to each screen's workflow.

## Current Pages & Functionality

1. **Home Page (`/`) — Editorial Storytelling Parallax**:
   - Staggered entrance reveal with floating embers (`hero-ambient-particles`), parallax hero background, infinite marquee ribbon with feathered gradient masks, and route prefetching on hover/focus/touch intent.
   - Scroll-driven storyline narrative rail (`--rail-progress`) paired with `IntersectionObserver` section reveals (`01`, `02`, `03`), dual-layer depth parallax numbers, 3D specular tilt cards, and magnetic CTA buttons.

2. **Rules & Preparation Page (`/rules`) — Multi-Band Onboarding**:
   - Hero banner ("Hi Luvvv") and alternating dark bands.
   - Software setup guide (Figma Education + Adobe Creative Cloud) with persistent "Pernah dibuka" status tracking (`lycoris_rules_setup`) and diagnostic scanner beam (`rule-scanner-beam`).
   - 3 interactive study rule cards ("TANYA AKU", "Waktunya 10 MINGGU", "Kalo bingung atau revisi") with persistent stamp progress (`lycoris_rules_stamped`), completion pips, and magnetic CTA to `/modules`.

3. **Design Modules Page (`/modules`) — Split Learning Studio**:
   - **Asymmetric Split Workspace**: Sticky left Glass Cockpit (`340px` on desktop; prioritized at top on mobile) + right Vertical Milestone Timeline (`01`–`10`) connected by a track-colored spine.
   - **Active Focus & 10-Pip Interactive Jump Strip**: Highlights the next incomplete module ("LANJUT DARI SINI") with direct `Buka Modul`, `Kumpul Tugas`, and `✓ Tandai Selesai` actions, plus 10 clickable progress pips (5 Figma + divider + 5 Photoshop) with note-indicator dots for instant scrolling.
   - **Dual Track Visual Hierarchy**: Distinguishes **Figma (`TRACK UTAMA`, Modul 1–5)** with the active theme accent from **Photoshop (`BONUS · OPSIONAL`, Modul 6–10)** in cool blue (`#38BDF8`), with track filter tabs (`Semua`, `Figma · Wajib`, `Photoshop · Opsional`) and milestone celebration banners (`5/5 Figma`, `10/10 Selesai`).
   - **Milestone Rows & Revision Notebook**: Compact 1-row completed state (`Detail` / `✓ Selesai`), expandable 3-row revision note drawer with `0/500` character counter, 1-line note preview, centralized Revision Notebook panel (`Catatan Revisi (N)` + `Salin Semua`), confetti/bloom celebrations, and safe inline 2-step progress reset.

4. **Masteran Archive Page (`/masteran`) — Finder-Style Master-Detail Vault**:
   - **Option 1C Intro Note Card**: Centered title (`MASTERAN PUNYA KU NIEH`) over a top-accent hairline frosted glass note card (zero meta pills).
   - **Sticky Command Bar & Power Keyboard Navigation**: Sticky search bar (`/` and `Ctrl+K` / `Cmd+K` shortcuts, `Esc` clear/blur, `ArrowUp`/`ArrowDown` folder cycling) paired with automatic type filters (`Semua`, `Teori`, `Praktikum`, `Di-pin`).
   - **Laci Matkul (Semester Dock 2.0)**: Shows pinned course count and unique Drive folder count, 1-click `Salin Laci` (copies pinned courses grouped by semester with Drive links), clickable semester chips that jump directly to the folder, and safe 2-step `Reset Pin`.
   - **2-Panel Finder Vault**: Left sidebar separating `Semester 01-08` (with `Berjalan` / `Segera` status indicators) and `Proyek Akhir` (`KP`, `CP`), collapsing into a swipeable horizontal folder strip on mobile. Right inspector displays 2-column subject rows or switches automatically to **Smart Match-Only Cross-Folder Search** with `<mark>` highlighting, `Praktikum` tags, quick folder jump, direct Drive links, and quick-search suggestions on empty results.

5. **Wakanit Leadership Hub (`/leader`) — Executive Glass Playbook**:
   - **Option 1C Intro Note Card & Sticky Scroll-Spy Chapter Dock**: Centered title (`DEMM JADI WAKANIT`) with frosted glass note card, followed by a sticky 5-chapter navigation dock (`01 GDU & Budaya`, `02 Tupoksi`, `03 Divisi`, `04 Proker`, `05 Bacaan`) synced via scroll-spy.
   - **Glassmorphism 2.0 (3-Tier Tonal Depth)**: Tier-1 Luminous Liquid Glass on GDU Hero & Bahan Bacaan, Tier-2 Editorial Glass on 4 Pilar Budaya, BPH Infokom, and 3 Divisions, and Tier-3 Calm Smoked Glass on Tupoksi & Program Kerja.
   - **GDU & Governance**: Full-width GDU comparison card with `Bandingkan` / `2026` / `2025` view toggle and `Salin Link Drive`, paired with balanced `4 Pilar Budaya 2026` (`span-1`) + `BPH Infokom` (`span-2`) cards.
   - **Tupoksi Jabatan INFOKOM**: 8 role cards (`Kepala Unit`, `Wakil Kepala Unit` highlighted with `penerus ku nieh`, `SekBend`, `Kadiv Media/Informasi/Humas`, `Staff Ahli`, `Staff Muda`) with `Semua`/`BPH`/`Kadiv`/`Staff` filter and per-role `Salin` button.
   - **Color-Coded Divisions & Proker Intelligence Bar**: 3 division cards (`Media`, `Informasi`, `Humas`) with color-coded top hairlines and icons, plus interactive 2026 (11 programs) vs 2025 (12 programs) catalog featuring automatic total budget calculation (`Rp 4.600.000` / `Rp 2.600.000`) and scale filter (`Semua`, `Besar`, `Sedang`, `Kecil`).

6. **404 Catch-All Page (`*`)**:
   - Branded error state for unknown routes with smooth return button to `/`.

7. **Global UI, Sync, Motion & PWA**:
   - **Zero-Friction Cross-Device Auto-Sync**: Automatic background sync across devices via Netlify Functions v2 (`/api/sync`) and `@netlify/blobs` for `modules`, `masteran`, and `rules` state (`1200ms` debounced push, `15s` throttled focus/visibility pull, `pagehide` `keepalive` flush, `409` ETag merge recovery, zero extra UI buttons/modals).
   - **Floating Navigation Dock (`FloatingNav`) & Pull-to-Refresh**: Adaptive top/bottom glass pill with jelly stretch transitions, Web Audio synesthesia (`lycoris:audio-pulse`), theme-synced LYCORIS SVG pull-to-refresh indicator that also forces a cloud sync pull, `BackToTop` button, and mobile horizontal edge-swipe navigation (`useSwipeNavigation`).
   - **PWA & Responsive Media**: Web App Manifest (`manifest.json`), PNG icons (`192`/`512`), `og-image.png`, pre-cropped responsive `.webp` backgrounds, and Service Worker (`public/sw.js`, cache `lycoris-cache-v14`) with app-shell-only precache and `/api/*` bypass.

## Technical Foundation

- **Framework**: React 19.3 + Vite 8.3
- **Router**: React Router DOM 7.18 + Native View Transitions API
- **Linter**: Oxlint 1.94
- **Hosting & Backend Sync**: Netlify + Netlify Functions v2 + `@netlify/blobs` (`netlify.toml`)
- **Styling**: Vanilla CSS (CSS custom properties, 3-tier Glassmorphism, optical SVG Liquid Glass on desktop Chromium with solid 60fps mobile fallback)
