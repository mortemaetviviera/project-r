import React, { lazy, Suspense, useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ScrollToTop from './components/ScrollToTop'
import FloatingNav from './components/FloatingNav'
import BackToTop from './components/BackToTop'
import ErrorBoundary from './components/ErrorBoundary'
import LiquidGlassDefs from './components/LiquidGlassDefs'
import { LogoColorProvider, useLogoColor } from './context/LogoColorContext'
import { applyTimeLighting } from './utils/timeLighting'
import { playBloomChime } from './utils/audio'
import { triggerHaptic } from './utils/haptics'
import { initCloudSync, pullFromCloud } from './utils/cloudSync'
import { routeLoaders } from './utils/routePrefetch'
import { useSwipeNavigation } from './hooks/useSwipeNavigation'
import './styles/App.css'
import './styles/liquidGlass.css'

const RulesPage = lazy(routeLoaders['/rules'])
const ModulesPage = lazy(routeLoaders['/modules'])
const MasteranPage = lazy(routeLoaders['/masteran'])
const LeadershipPage = lazy(routeLoaders['/leader'])
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const ROUTE_TITLES = {
  '/': 'LYCORIS',
  '/rules': 'Rules | LYCORIS',
  '/modules': 'Modul | LYCORIS',
  '/masteran': 'Masteran | LYCORIS',
  '/leader': 'Wakanit | LYCORIS',
};

const PTR_LOGO_SRC = {
  white: '/logo/logo-white.svg',
  red: '/logo/logo-red.svg',
  purple: '/logo/logo-purple.svg',
};

// Inner component so useLocation can access the BrowserRouter context from main.jsx
function AppInner() {
  const { currentColor } = useLogoColor();
  const audioPulseTimerRef = useRef(null);
  const bloomTimerRef = useRef(null);
  const auroraRef = useRef(null);
  const cursorHaloRef = useRef(null);
  const ptrIndicatorRef = useRef(null);

  useSwipeNavigation();

  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || '404 | LYCORIS';
  }, [pathname]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const isFinePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currX = targetX;
    let currY = targetY;
    let rafId = null;

    const animateCursorAndAurora = () => {
      const dx = targetX - currX;
      const dy = targetY - currY;
      currX += dx * 0.24;
      currY += dy * 0.24;

      if (cursorHaloRef.current) {
        const speed = Math.min(Math.hypot(dx, dy) * 0.014, 0.32);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        cursorHaloRef.current.style.transform = `translate3d(${currX.toFixed(1)}px, ${currY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${(1 + speed).toFixed(2)}, ${(1 - speed * 0.45).toFixed(2)})`;
      }

      if (auroraRef.current) {
        const pctX = ((currX / Math.max(window.innerWidth, 1)) * 100).toFixed(1);
        const pctY = ((currY / Math.max(window.innerHeight, 1)) * 100).toFixed(1);
        auroraRef.current.style.setProperty('--aura-x', `${pctX}%`);
        auroraRef.current.style.setProperty('--aura-y', `${pctY}%`);
      }

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = window.requestAnimationFrame(animateCursorAndAurora);
      } else {
        rafId = null;
      }
    };

    const handleGlobalPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (cursorHaloRef.current) {
        const interactive = e.target?.closest?.(
          'a, button, [role="button"], input, .rule-card, .bento-card, .bento-proker-tile, .milestone-row, .vault-subject-row, .vault-folder-btn, .chapter-dock-btn'
        );
        cursorHaloRef.current.classList.toggle('is-interactive', Boolean(interactive));
      }

      if (!rafId && (cursorHaloRef.current || auroraRef.current)) {
        rafId = window.requestAnimationFrame(animateCursorAndAurora);
      }
    };

    const handleGlobalPointerDown = (e) => {
      const ripple = document.createElement('div');
      ripple.className = 'tap-shockwave-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 460);
    };

    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: true });
    window.addEventListener('pointerdown', handleGlobalPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerdown', handleGlobalPointerDown);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let startY = 0;
    let pulling = false;
    let pullDist = 0;
    let bloomResetTimer = null;

    const onTouchStart = (e) => {
      if (window.scrollY <= 2 && e.touches.length === 1) {
        startY = e.touches[0].clientY;
        pulling = true;
        pullDist = 0;
      } else {
        pulling = false;
      }
    };

    const onTouchMove = (e) => {
      if (!pulling || window.scrollY > 2) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 8) {
        pullDist = Math.min((dy - 8) * 0.42, 72);
        if (ptrIndicatorRef.current) {
          ptrIndicatorRef.current.style.setProperty('--ptr-pull', `${pullDist.toFixed(1)}px`);
          ptrIndicatorRef.current.style.setProperty('--ptr-rot', `${(pullDist * 2.8).toFixed(0)}deg`);
          ptrIndicatorRef.current.classList.add('is-pulling');
        }
      }
    };

    const onTouchEnd = () => {
      if (!pulling) return;
      pulling = false;
      const indicator = ptrIndicatorRef.current;
      if (!indicator) return;

      if (pullDist >= 52) {
        triggerHaptic([14, 30, 18]);
        playBloomChime();
        pullFromCloud({ force: true });
        indicator.classList.add('is-blooming');
        if (bloomResetTimer) clearTimeout(bloomResetTimer);
        bloomResetTimer = setTimeout(() => {
          indicator.classList.remove('is-blooming', 'is-pulling');
          indicator.style.setProperty('--ptr-pull', '0px');
        }, 620);
      } else {
        indicator.classList.remove('is-pulling');
        indicator.style.setProperty('--ptr-pull', '0px');
      }
      pullDist = 0;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      if (bloomResetTimer) clearTimeout(bloomResetTimer);
    };
  }, []);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      !(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    ) {
      return;
    }

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let ticking = false;
    let rafId = null;
    let resetTimer = null;

    const updateInertia = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dt = Math.max(now - lastTime, 16);
      const velocity = (currentY - lastY) / dt;
      const tilt = Math.max(-2.5, Math.min(2.5, velocity * 1.15));

      document.documentElement.style.setProperty('--scroll-inertia', `${tilt.toFixed(2)}deg`);

      lastY = currentY;
      lastTime = now;
      ticking = false;

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        document.documentElement.style.setProperty('--scroll-inertia', '0deg');
      }, 120);
    };

    const handleScroll = () => {
      if (!ticking) {
        rafId = window.requestAnimationFrame(updateInertia);
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, []);

  useEffect(() => {
    const handleAudioPulse = () => {
      document.body.classList.add('audio-pulse-active');
      if (audioPulseTimerRef.current) clearTimeout(audioPulseTimerRef.current);
      audioPulseTimerRef.current = setTimeout(() => {
        document.body.classList.remove('audio-pulse-active');
      }, 240);
    };

    window.addEventListener('lycoris:audio-pulse', handleAudioPulse);
    return () => {
      window.removeEventListener('lycoris:audio-pulse', handleAudioPulse);
      if (audioPulseTimerRef.current) clearTimeout(audioPulseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    applyTimeLighting();
    const timer = setInterval(applyTimeLighting, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => initCloudSync(), []);

  useEffect(() => {
    const handleBloom = (e) => {
      const x = e.detail?.x ?? (window.innerWidth / 2);
      const y = e.detail?.y ?? (window.innerHeight / 2);

      playBloomChime();
      triggerHaptic([20, 50, 20]);

      // Append directly to body to avoid React remounts during shockwave.
      const ring = document.createElement('div');
      ring.className = 'bloom-shockwave-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 900);

      document.body.classList.add('bloom-active');
      if (bloomTimerRef.current) clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = setTimeout(() => {
        document.body.classList.remove('bloom-active');
      }, 850);
    };

    window.addEventListener('lycoris:bloom', handleBloom);
    return () => {
      window.removeEventListener('lycoris:bloom', handleBloom);
      if (bloomTimerRef.current) clearTimeout(bloomTimerRef.current);
    };
  }, []);

  return (
    <div className="app-container">
      <div ref={auroraRef} className="ambient-aurora-mesh" aria-hidden="true" />
      <div ref={cursorHaloRef} className="cursor-fluid-halo" aria-hidden="true" />
      <div ref={ptrIndicatorRef} className="ptr-bloom-indicator" aria-hidden="true">
        <img
          className="ptr-flower-glyph"
          src={PTR_LOGO_SRC[currentColor] || PTR_LOGO_SRC.white}
          alt=""
          width={26}
          height={26}
          decoding="async"
          draggable={false}
        />
      </div>
      <div className="film-grain" aria-hidden="true" />

      <LiquidGlassDefs />
      <ScrollToTop />
      <FloatingNav />
      <BackToTop />

      {/* CSS-only enter animation; avoids forced remount on pathname change */}
      <main className="page-route-transition">
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#030811' }} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/modules" element={<ModulesPage />} />
            <Route path="/masteran" element={<MasteranPage />} />
            <Route path="/leader" element={<LeadershipPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

function App() {
  return (
    <LogoColorProvider>
      <ErrorBoundary>
        <AppInner />
      </ErrorBoundary>
    </LogoColorProvider>
  )
}

export default App
