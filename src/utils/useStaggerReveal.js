import { useEffect, useRef } from 'react';

/**
 * useStaggerReveal — Unified Cascading Micro-Stagger Engine
 *
 * Observes `.stagger-item` descendants inside the returned container ref.
 * Assigns batch-relative `--stagger-idx` so elements entering the viewport
 * together cascade smoothly without accumulating long delays down the page.
 *
 * @param {Array} deps - Optional dependency array to re-scan when filtered items change.
 * @returns {React.RefObject} containerRef
 */
export function useStaggerReveal(deps = []) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const items = el.querySelectorAll('.stagger-item');
    if (!items.length) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      items.forEach((item) => item.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.setProperty('--stagger-idx', String(batchIndex));
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
            batchIndex += 1;
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    items.forEach((item) => {
      if (!item.classList.contains('is-inview')) {
        observer.observe(item);
      }
    });

    return () => observer.disconnect();
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return containerRef;
}
