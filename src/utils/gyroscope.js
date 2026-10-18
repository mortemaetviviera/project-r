/**
 * gyroscope.js — Mobile & PWA Device Orientation 3D Specular Glare
 *
 * Translates physical phone tilt (gamma/beta) into smooth CSS custom properties
 * (`--gyro-rotate-x`, `--gyro-rotate-y`, `--gyro-glare-x`, `--gyro-glare-y`)
 * so bento cards subtly gleam and tilt in the user's hand.
 */

export function initGyroscope() {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return () => {};
  }

  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }

  let ticking = false;
  let rafId = null;
  let attached = false;

  const handleOrientation = (e) => {
    if (e.gamma === null && e.beta === null) return;
    if (ticking) return;

    rafId = window.requestAnimationFrame(() => {
      const rawGamma = e.gamma || 0; // -90 to 90 (left/right tilt)
      const rawBeta = (e.beta || 40) - 40; // centered around ~40deg natural holding angle

      const clampedGamma = Math.max(-28, Math.min(28, rawGamma));
      const clampedBeta = Math.max(-28, Math.min(28, rawBeta));

      const rotY = ((clampedGamma / 28) * 4.5).toFixed(2);
      const rotX = ((clampedBeta / 28) * -4.5).toFixed(2);

      const glareX = (50 + (clampedGamma / 28) * 35).toFixed(1);
      const glareY = (50 + (clampedBeta / 28) * 35).toFixed(1);

      const root = document.documentElement;
      root.style.setProperty('--gyro-rotate-x', `${rotX}deg`);
      root.style.setProperty('--gyro-rotate-y', `${rotY}deg`);
      root.style.setProperty('--gyro-glare-x', `${glareX}%`);
      root.style.setProperty('--gyro-glare-y', `${glareY}%`);

      ticking = false;
    });
    ticking = true;
  };

  const attachListener = () => {
    if (attached) return;
    attached = true;
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
  };

  // On iOS 13+, requestPermission must be triggered inside a user gesture
  const handleFirstTouch = () => {
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      DeviceOrientationEvent.requestPermission()
        .then((state) => {
          if (state === 'granted') attachListener();
        })
        .catch(() => {});
    } else {
      attachListener();
    }
    window.removeEventListener('touchend', handleFirstTouch);
  };

  if (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof DeviceOrientationEvent.requestPermission === 'function'
  ) {
    window.addEventListener('touchend', handleFirstTouch, { passive: true, once: true });
  } else {
    attachListener();
  }

  return () => {
    window.removeEventListener('touchend', handleFirstTouch);
    if (attached) {
      window.removeEventListener('deviceorientation', handleOrientation);
    }
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
  };
}
