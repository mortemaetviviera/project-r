// SVG url() in backdrop-filter is Chromium-only; Safari/Firefox drop the whole rule if mixed.
export function supportsSvgBackdropFilter() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return false;
  if (window.innerWidth <= 768) return false;

  const isChromium =
    (Boolean(window.chrome) || /Chrome|Chromium|Edg\//.test(navigator.userAgent)) &&
    !/Firefox/i.test(navigator.userAgent);

  return isChromium && Boolean(typeof CSS !== 'undefined' && CSS.supports?.('backdrop-filter', 'blur(1px)'));
}

function roundedRectSdf(px, py, hx, hy, r) {
  const qx = Math.abs(px) - hx;
  const qy = Math.abs(py) - hy;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function generateLiquidGlassMaps({ width, height, radius, bezel }) {
  const total = width * height;
  const vecX = new Float32Array(total);
  const vecY = new Float32Array(total);

  const cx = width / 2;
  const cy = height / 2;
  const hx = Math.max(width / 2 - radius, 0);
  const hy = Math.max(height / 2 - radius, 0);
  let maxMag = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      const distFromEdge = -roundedRectSdf(px, py, hx, hy, radius);

      if (distFromEdge > 0 && distFromEdge < bezel) {
        const gx =
          roundedRectSdf(px + 0.5, py, hx, hy, radius) -
          roundedRectSdf(px - 0.5, py, hx, hy, radius);
        const gy =
          roundedRectSdf(px, py + 0.5, hx, hy, radius) -
          roundedRectSdf(px, py - 0.5, hx, hy, radius);
        const glen = Math.hypot(gx, gy) || 1;
        const nx = gx / glen;
        const ny = gy / glen;

        const t = distFromEdge / bezel;
        const mag = Math.sin(Math.PI * t) * Math.pow(1 - t, 1.5);

        vecX[idx] = -nx * mag;
        vecY[idx] = -ny * mag;
        if (mag > maxMag) maxMag = mag;
      }
    }
  }

  const norm = maxMag || 1;
  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = width;
  dispCanvas.height = height;
  const dispCtx = dispCanvas.getContext('2d');
  const dispImg = dispCtx.createImageData(width, height);
  const d = dispImg.data;

  for (let i = 0; i < total; i += 1) {
    const p4 = i * 4;
    d[p4] = Math.round(128 + (vecX[i] / norm) * 127);
    d[p4 + 1] = Math.round(128 + (vecY[i] / norm) * 127);
    d[p4 + 2] = 128;
    d[p4 + 3] = 255;
  }
  dispCtx.putImageData(dispImg, 0, 0);

  return {
    displacementUrl: dispCanvas.toDataURL('image/png'),
  };
}

export function createLiquidGlassPresets() {
  return {
    pill: generateLiquidGlassMaps({
      width: 256,
      height: 64,
      radius: 32,
      bezel: 14,
    }),
    card: generateLiquidGlassMaps({
      width: 256,
      height: 256,
      radius: 8,
      bezel: 12,
    }),
  };
}
