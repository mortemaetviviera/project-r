const getTimePeriod = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'morning';
  } else if (hour >= 12 && hour < 18) {
    return 'afternoon';
  } else {
    return 'night';
  }
};

export const applyTimeLighting = () => {
  if (typeof document === 'undefined') return;
  const period = getTimePeriod();
  const root = document.documentElement;

  if (period === 'morning') {
    root.style.setProperty('--ambient-aura', 'rgba(180, 195, 230, 0.15)');
    root.style.setProperty('--ambient-hero-top', 'rgba(10, 22, 45, 0.3)');
    root.style.setProperty('--ambient-hero-mid', 'rgba(3, 8, 17, 0.92)');
  } else if (period === 'afternoon') {
    root.style.setProperty('--ambient-aura', 'rgba(237, 180, 199, 0.18)');
    root.style.setProperty('--ambient-hero-top', 'rgba(28, 12, 24, 0.35)');
    root.style.setProperty('--ambient-hero-mid', 'rgba(4, 10, 22, 0.92)');
  } else {
    root.style.setProperty('--ambient-aura', 'rgba(164, 125, 171, 0.14)');
    root.style.setProperty('--ambient-hero-top', 'rgba(3, 8, 17, 0.2)');
    root.style.setProperty('--ambient-hero-mid', 'rgba(3, 8, 17, 0.94)');
  }
};
