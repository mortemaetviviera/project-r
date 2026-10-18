import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useViewTransitionNavigate } from './viewTransitionNavigate';
import { triggerHaptic } from './haptics';
import { playTick } from './audio';

// Wakanit inactive, re-enable: add '/leader' at end.
const ROUTE_ORDER = ['/', '/rules', '/modules', '/masteran'];

/**
 * useSwipeNavigation — PWA Native Horizontal Edge-Swipe Gesture Hook
 *
 * Allows mobile/PWA users to flick left or right across the screen to transition
 * between primary routes cleanly with 12ms haptic feedback and directional dock stretch.
 */
export function useSwipeNavigation() {
  const location = useLocation();
  const navigate = useViewTransitionNavigate();
  const touchStartRef = useRef({ x: 0, y: 0, time: 0, ignore: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleTouchStart = (e) => {
      if (e.touches.length !== 1) return;

      // Ignore swipes starting inside horizontal scroll tables or inputs
      const target = e.target;
      const isScrollableOrInput =
        target &&
        typeof target.closest === 'function' &&
        Boolean(target.closest('.bento-table-scroll, input, textarea, select'));

      const startX = e.touches[0].clientX;
      const isEdgeSwipe = startX < 24 || startX > window.innerWidth - 24;

      touchStartRef.current = {
        x: startX,
        y: e.touches[0].clientY,
        time: Date.now(),
        ignore: isScrollableOrInput || isEdgeSwipe,
      };
    };

    const handleTouchEnd = (e) => {
      if (touchStartRef.current.ignore || e.changedTouches.length !== 1) return;

      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
      const dt = Date.now() - touchStartRef.current.time;

      // Fast horizontal flick: < 450ms, |dx| > 65px, |dy| < 40px
      if (dt < 450 && Math.abs(dx) > 65 && Math.abs(dy) < 40) {
        const currentIndex = ROUTE_ORDER.indexOf(location.pathname);
        if (currentIndex === -1) return;

        if (dx < 0 && currentIndex < ROUTE_ORDER.length - 1) {
          // Swipe Left -> Next Route
          const nextPath = ROUTE_ORDER[currentIndex + 1];
          triggerHaptic(12);
          playTick();
          window.dispatchEvent(
            new CustomEvent('lycoris:nav-direction', { detail: { direction: 'forward' } })
          );
          navigate(nextPath);
        } else if (dx > 0 && currentIndex > 0) {
          // Swipe Right -> Previous Route
          const prevPath = ROUTE_ORDER[currentIndex - 1];
          triggerHaptic(12);
          playTick();
          window.dispatchEvent(
            new CustomEvent('lycoris:nav-direction', { detail: { direction: 'backward' } })
          );
          navigate(prevPath);
        }
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [location.pathname, navigate]);
}
