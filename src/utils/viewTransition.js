import { flushSync } from 'react-dom';

export const supportsViewTransition = () =>
  typeof document !== 'undefined' &&
  'startViewTransition' in document &&
  !(
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

// flushSync ensures DOM updates land inside the View Transition snapshot.
export function runViewTransition(updateFn) {
  if (supportsViewTransition()) {
    document.startViewTransition(() => {
      flushSync(updateFn);
    });
  } else {
    updateFn();
  }
}
