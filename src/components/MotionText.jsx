import React, { memo } from 'react';
import { useTextDecrypt, useCountUp } from '../hooks/useMotionEffects';

export const DecryptText = memo(function DecryptText({ text, triggerKey = '' }) {
  const displayText = useTextDecrypt(text, triggerKey);
  return <>{displayText}</>;
});

export const CountUp = memo(function CountUp({ value, duration = 620 }) {
  const count = useCountUp(value, duration);
  return <>{count}</>;
});
