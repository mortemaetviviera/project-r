# Understood Errors & Failure Modes

## Error Patterns

### Netlify SPA Direct URL 404
- **Cause**: Using `BrowserRouter` in an SPA without redirecting all routes (`/*`) to `index.html` causes Netlify to look for static `.html` files at nested paths, returning 404 on page refresh or direct navigation.
- **Solution**: Add `_redirects` file in `public/` containing `/*    /index.html   200` or configure `[[redirects]]` in `netlify.toml`.
- **Prevention**: Always configure SPA fallback routing when deploying client-side routed apps to Netlify/Vercel/Cloudflare.

### Dual Vertical Scrollbars (Sliders) from Nested `overflow-x: hidden`
- **Cause**: Under W3C CSS Overflow Module Level 3 (§3.3), setting `overflow-x: hidden` on any non-root DOM element (e.g., `<div className="app-container" style={{ overflowX: 'hidden' }}>`) forces its default `overflow-y: visible` to compute to `auto`. This turns the nested `div` into an independent vertical scroll container, causing both the browser window and the inner `div` to display scrollbars simultaneously on desktop (especially Windows).
- **Solution**: Remove nested container duplications and inline `overflowX: 'hidden'`. Replace with dedicated page container classes (`.rules-page`). Enforce horizontal viewport clipping globally on `html, body { overflow-x: hidden; max-width: 100vw; }`.
- **Prevention**: Never apply `overflow-x: hidden` to top-level route component wrapper `div`s. Restrict global horizontal overflow clipping to `html, body`.

## Known Failure Modes

### Unsynchronized Design Tokens
- **What looks correct**: Defining CSS variables in `index.css` (e.g. `--color-primary: #3b82f6`) but then using hardcoded hex values in component inline styles (`style={{ backgroundColor: '#A47DAB' }}`).
- **Why it's wrong**: Creates visual inconsistency, dead code in tokens, and makes theme changes or dark/light mode maintenance painful.
- **Correct approach**: Consolidate actual brand colors (`#A47DAB`, `#EDB4C7`, `#040B16`) as CSS custom properties or theme constants and consume them uniformly.

### Nested Sub-Container Overflow Trapping
- **What looks correct**: Slapping `overflow-x: hidden` on an inner page component container to quickly fix a rogue element that causes horizontal scrolling.
- **Why it's wrong**: CSS automatically computes `overflow-y: auto`, spawning a duplicate vertical scrollbar right beside the window scrollbar on Windows OS and trapping mouse wheel scrolling.
- **Correct approach**: Apply `overflow-x: hidden; max-width: 100vw;` to `html, body`, and fix the individual overflowing element inside the page using responsive constraints or flex/grid limits.

### Touch PointerMove Sticky State (`pointerleave` Not Firing on Finger Lift)
- **What looks correct**: Attaching `onPointerMove` and `onPointerLeave` to cards and magnetic buttons to drive CSS custom properties (`--mag-x`, `--mag-y`, `--rotate-x`, `--rotate-y`).
- **Why it's wrong**: On touchscreens (`e.pointerType === 'touch'`), tapping or dragging fires `pointermove`, but lifting the finger does not reliably fire `pointerleave` in mobile browsers, leaving buttons stuck off-center and 3D cards permanently tilted.
- **Correct approach**: Guard `pointermove` tilt/magnetic handlers with `if (e.pointerType === 'touch') return;` (since mobile already uses device orientation / gyroscope parallax) and add `@media (hover: none), (pointer: coarse)` CSS resets.

### iOS Safari Auto-Zoom on Sub-16px Form Inputs
- **What looks correct**: Styling search bars or text inputs with `font-size: 0.95rem` (`15.2px`) to match compact card typography.
- **Why it's wrong**: iOS Safari automatically zooms the entire page viewport whenever the user focuses an `<input>` with a computed `font-size` smaller than `16px`, breaking fixed navigation bars and requiring manual pinch-out.
- **Correct approach**: Always enforce `font-size: 1rem` (`16px` minimum) on all `<input>`, `<textarea>`, and `<select>` elements on mobile viewports.

