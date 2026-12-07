export const triggerHaptic = (pattern = 15) => {
  if (typeof window === 'undefined') return;
  if (!('vibrate' in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Some browsers throw on unsupported vibration patterns.
  }
};
