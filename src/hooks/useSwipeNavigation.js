import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useViewTransitionNavigate } from './useViewTransitionNavigate';
import { triggerHaptic } from '../utils/haptics';
import { playTick } from '../utils/audio';

const ROUTE_ORDER = ['/', '/rules', '/modules', '/masteran', '/leader'];

// Ignore swipes that start inside any element that can scroll sideways (dock, folder strip, tables).
const inHorizontalScroller = (el) => {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1) {
      const ox = getComputedStyle(el).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
  }
  return false;
};

export function useSwipeNavigation() {
  const location = useLocation();
  const navigate = useViewTransitionNavigate();
  const touchStartRef = useRef({ x: 0, y: 0, time: 0, ignore: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleTouchStart = (e) => {
      if (e.touches.length !== 1) return;

      // Ignore swipes starting inside horizontal scrollers, inputs, or opt-out zones
      const target = e.target;
      const isScrollableOrInput =
        target &&
        typeof target.closest === 'function' &&
        (Boolean(target.closest('input, textarea, select, [data-no-swipe]')) ||
          inHorizontalScroller(target));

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

      if (dt < 450 && Math.abs(dx) > 65 && Math.abs(dy) < 40) {
        const currentIndex = ROUTE_ORDER.indexOf(location.pathname);
        if (currentIndex === -1) return;

        if (dx < 0 && currentIndex < ROUTE_ORDER.length - 1) {
          const nextPath = ROUTE_ORDER[currentIndex + 1];
          triggerHaptic(12);
          playTick();
          window.dispatchEvent(
            new CustomEvent('lycoris:nav-direction', { detail: { direction: 'forward' } })
          );
          navigate(nextPath);
        } else if (dx > 0 && currentIndex > 0) {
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
