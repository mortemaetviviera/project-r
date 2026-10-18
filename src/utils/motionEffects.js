import { useState, useEffect, useRef } from 'react';

const GLYPHS = '✦◈◊∆01LYCORIS✿⋆';

const isReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Recommendation 2: Cinematic Heading Decrypt / Kinetic Scramble Reveal
 * Resolves characters left-to-right over ~260ms using requestAnimationFrame.
 */
export const useTextDecrypt = (targetText, triggerKey = '') => {
  const [displayText, setDisplayText] = useState(targetText);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!targetText || isReducedMotion()) {
      setDisplayText(targetText);
      return;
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

/**
 * Recommendation 6: Dynamic Rolling Numbers (CountUp Engine)
 * Smoothly rolls integers from previous value to targetValue with cubic-out easing.
 */
export const useCountUp = (targetValue, duration = 620) => {
  const [count, setCount] = useState(0);
  const prevValueRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const end = Number(targetValue) || 0;
    if (isReducedMotion()) {
      prevValueRef.current = end;
      setCount(end);
      return;
    }

    const start = prevValueRef.current;
    if (start === end) {
      setCount(end);
      return;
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

/**
 * Recommendation 10: Milestone Celebration Confetti / Petal Sparkle Burst
 * Spawns transient GPU-accelerated particles at (x, y) and cleans up after 750ms.
 */
export const triggerConfettiBurst = (x, y) => {
  if (typeof document === 'undefined' || isReducedMotion()) return;

  const container = document.createElement('div');
  container.className = 'milestone-confetti-container';
  container.style.left = `${x}px`;
  container.style.top = `${y}px`;

  const palette = ['#EDB4C7', '#C084FC', '#F472B6', '#38BDF8', '#FDE047', '#ffffff'];
  const count = 16;

  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'milestone-confetti-spark';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const dist = 42 + Math.random() * 54;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 18;
    const rot = Math.round((Math.random() - 0.5) * 260);
    const color = palette[i % palette.length];

    spark.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    spark.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    spark.style.setProperty('--rot', `${rot}deg`);
    spark.style.setProperty('--spark-color', color);
    container.appendChild(spark);
  }

  document.body.appendChild(container);
  setTimeout(() => {
    container.remove();
  }, 750);
};
