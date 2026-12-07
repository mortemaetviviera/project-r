import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';

const COLOR_SEQUENCE = ['white', 'red', 'purple'];

const COLOR_HEX = {
  white: '#f2f2f2',
  red:   '#dc2626',
  purple:'#A47DAB',
};

const COLOR_RGB = {
  white:  '242, 242, 242',
  red:    '220, 38, 38',
  purple: '164, 125, 171',
};

const COLOR_TEXT = {
  white:  '#040B16', // dark slate for contrast on white background
  red:    '#ffffff', // pure white for 4.83:1 WCAG AA contrast on #dc2626
  purple: '#040B16', // dark slate for 6.4:1 WCAG AA contrast on #A47DAB lavender background
};

const COLOR_ON_DARK = {
  white:  '#f2f2f2', // 10.48:1 on tinted dark
  red:    '#f87171', // 5.90:1 on tinted dark, 6.45:1 on #0F172A
  purple: '#c49bcc', // 6.26:1 on tinted dark
};

const COLOR_BORDER_GRADIENTS = {
  white:  'linear-gradient(45deg, #ffffff, #cbd5e1, #94a3b8, #ffffff)',
  red:    'linear-gradient(45deg, #dc2626, #fca5a5, #ef4444, #dc2626)',
  purple: 'linear-gradient(45deg, #A47DAB, #E5B5C8, #C084FC, #A47DAB)',
};


const LogoColorContext = createContext(null);

export const LogoColorProvider = ({ children }) => {
  const [colorIndex, setColorIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const cycleColor = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setColorIndex((prev) => (prev + 1) % COLOR_SEQUENCE.length);
      setIsAnimating(false);
    }, 180);
  }, [isAnimating]);

  const currentColor = COLOR_SEQUENCE[colorIndex];
  const currentHex   = COLOR_HEX[currentColor];
  const currentRgb   = COLOR_RGB[currentColor];
  const currentText  = COLOR_TEXT[currentColor];
  const currentOnDark = COLOR_ON_DARK[currentColor];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-accent',        currentHex);
    root.style.setProperty('--theme-accent-text',   currentText);
    root.style.setProperty('--theme-accent-on-dark', currentOnDark);
    root.style.setProperty('--theme-accent-glow',   `rgba(${currentRgb}, 0.4)`);
    root.style.setProperty('--theme-accent-subtle',  `rgba(${currentRgb}, 0.15)`);
    root.style.setProperty('--theme-accent-subtle2', `rgba(${currentRgb}, 0.32)`);
    root.style.setProperty('--theme-accent-border',  `rgba(${currentRgb}, 0.5)`);
    root.style.setProperty('--theme-accent-strong',  `rgba(${currentRgb}, 0.6)`);
    root.style.setProperty('--theme-accent-rgb',     currentRgb);
    root.style.setProperty('--theme-border-gradient', COLOR_BORDER_GRADIENTS[currentColor]);
  }, [currentColor, currentHex, currentRgb, currentText, currentOnDark]);

  const value = useMemo(
    () => ({ currentColor, currentHex, isAnimating, cycleColor }),
    [currentColor, currentHex, isAnimating, cycleColor]
  );

  return (
    <LogoColorContext.Provider value={value}>
      {children}
    </LogoColorContext.Provider>
  );
};

// oxlint-disable-next-line react/only-export-components
export const useLogoColor = () => {
  const ctx = useContext(LogoColorContext);
  if (!ctx) throw new Error('useLogoColor must be used inside LogoColorProvider');
  return ctx;
};

