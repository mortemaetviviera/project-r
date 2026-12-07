const pointerRafs = new WeakMap();
const magneticRafs = new WeakMap();
const rectCache = new WeakMap();

// Rect is read once per hover, so pointermove never forces layout.
// WeakMap has no clear(): scroll/resize bump `generation` to invalidate every entry.
let generation = 0;
const invalidateRects = () => {
  generation += 1;
};

const getRect = (el) => {
  const hit = rectCache.get(el);
  if (hit && hit.gen === generation) return hit.rect;
  const rect = el.getBoundingClientRect();
  rectCache.set(el, { rect, gen: generation });
  return rect;
};

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', invalidateRects, { passive: true, capture: true });
  window.addEventListener('resize', invalidateRects, { passive: true });
}

const DEFAULT_TILT = 3.8;

const schedule = (store, el, fn) => {
  const prev = store.get(el);
  if (prev) window.cancelAnimationFrame(prev);
  store.set(
    el,
    window.requestAnimationFrame(() => {
      store.delete(el);
      fn();
    })
  );
};

const cancel = (store, el) => {
  const prev = store.get(el);
  if (prev) {
    window.cancelAnimationFrame(prev);
    store.delete(el);
  }
  rectCache.delete(el);
};

const setSpotlight = (el, rect, clientX, clientY) => {
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  el.style.setProperty('--mouse-x', `${x}px`);
  el.style.setProperty('--mouse-y', `${y}px`);
  return { x, y };
};

export const handlePointerMove = (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const { clientX, clientY } = e;
  const max = Number.parseFloat(el.dataset.tiltMax) || DEFAULT_TILT;

  schedule(pointerRafs, el, () => {
    const rect = getRect(el);
    const { x, y } = setSpotlight(el, rect, clientX, clientY);
    const centerX = rect.width / 2 || 1;
    const centerY = rect.height / 2 || 1;
    el.style.setProperty('--rotate-x', `${(((y - centerY) / centerY) * -max).toFixed(2)}deg`);
    el.style.setProperty('--rotate-y', `${(((x - centerX) / centerX) * max).toFixed(2)}deg`);
  });
};

// Wide cards: cursor spotlight only, no 3D rotation (keeps long text sharp).
export const handleSpotlightMove = (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const { clientX, clientY } = e;
  schedule(pointerRafs, el, () => setSpotlight(el, getRect(el), clientX, clientY));
};

export const handlePointerLeave = (e) => {
  const el = e.currentTarget;
  cancel(pointerRafs, el);
  el.style.setProperty('--rotate-x', '0deg');
  el.style.setProperty('--rotate-y', '0deg');
};

export const handleSpotlightLeave = (e) => cancel(pointerRafs, e.currentTarget);

export const handleMagneticMove = (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const { clientX, clientY } = e;

  schedule(magneticRafs, el, () => {
    const rect = getRect(el);
    const dx = ((clientX - (rect.left + rect.width / 2)) * 0.22).toFixed(1);
    const dy = ((clientY - (rect.top + rect.height / 2)) * 0.28).toFixed(1);
    el.style.setProperty('--mag-x', `${dx}px`);
    el.style.setProperty('--mag-y', `${dy}px`);
  });
};

export const handleMagneticLeave = (e) => {
  const el = e.currentTarget;
  cancel(magneticRafs, el);
  el.style.setProperty('--mag-x', '0px');
  el.style.setProperty('--mag-y', '0px');
};
