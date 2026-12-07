const isReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
