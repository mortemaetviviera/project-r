import { useState, useEffect, useRef } from 'react';

const GLYPHS = '✦◈◊∆01LYCORIS✿⋆';

const isReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useTextDecrypt = (targetText, triggerKey = '') => {
  const [displayText, setDisplayText] = useState(targetText);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!targetText || isReducedMotion()) {
      rafRef.current = window.requestAnimationFrame(() => setDisplayText(targetText));
      return () => {
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }

    const startTime = performance.now();
    const duration = 280;
    const chars = targetText.split('');

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const resolvedCount = Math.floor(progress * chars.length);

      const nextStr = chars
        .map((ch, idx) => {
          if (ch === ' ' || idx < resolvedCount) return ch;
          const randIdx = (idx + Math.floor(now / 24)) % GLYPHS.length;
          return GLYPHS[randIdx];
        })
        .join('');

      setDisplayText(nextStr);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplayText(targetText);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [targetText, triggerKey]);

  return displayText;
};

export const useCountUp = (targetValue, duration = 620) => {
  const [count, setCount] = useState(() => (isReducedMotion() ? Number(targetValue) || 0 : 0));
  const prevValueRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const end = Number(targetValue) || 0;
    if (isReducedMotion()) {
      prevValueRef.current = end;
      rafRef.current = window.requestAnimationFrame(() => setCount(end));
      return () => {
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }

    const start = prevValueRef.current;
    if (start === end) {
      rafRef.current = window.requestAnimationFrame(() => setCount(end));
      return () => {
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }

    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(start + (end - start) * eased);
      setCount(current);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        prevValueRef.current = end;
        setCount(end);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [targetValue, duration]);

  return count;
};
