// src/utils/pointerMove.js

/**
 * Computes normalized cursor position for specular radial sheen
 * and 3D perspective tilt (±7deg max).
 */
export const handlePointerMove = (e) => {
  if (e.pointerType === 'touch') return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
  e.currentTarget.style.setProperty('--mouse-y', `${y}px`);

  // Dynamic 3D tilt calculation (±7deg max)
  const centerX = rect.width / 2 || 1;
  const centerY = rect.height / 2 || 1;
  const rotateX = (((y - centerY) / centerY) * -7).toFixed(2);
  const rotateY = (((x - centerX) / centerX) * 7).toFixed(2);
  e.currentTarget.style.setProperty('--rotate-x', `${rotateX}deg`);
  e.currentTarget.style.setProperty('--rotate-y', `${rotateY}deg`);
};

export const handlePointerLeave = (e) => {
  e.currentTarget.style.setProperty('--rotate-x', '0deg');
  e.currentTarget.style.setProperty('--rotate-y', '0deg');
};

/**
 * Magnetic micro-physics for buttons, pills, and floating dock controls.
 * Pulls the element subtly toward the pointer using `--mag-x` and `--mag-y`.
 */
export const handleMagneticMove = (e) => {
  if (e.pointerType === 'touch') return;
  const rect = e.currentTarget.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const dx = ((e.clientX - centerX) * 0.22).toFixed(1);
  const dy = ((e.clientY - centerY) * 0.28).toFixed(1);
  e.currentTarget.style.setProperty('--mag-x', `${dx}px`);
  e.currentTarget.style.setProperty('--mag-y', `${dy}px`);
};

export const handleMagneticLeave = (e) => {
  e.currentTarget.style.setProperty('--mag-x', '0px');
  e.currentTarget.style.setProperty('--mag-y', '0px');
};