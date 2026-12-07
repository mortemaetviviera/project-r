import { useCallback } from 'react';
import { useViewTransitionNavigate } from './useViewTransitionNavigate';
import { playTick } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';

export function useGoBack() {
  const navigate = useViewTransitionNavigate();

  return useCallback(() => {
    playTick();
    triggerHaptic(12);
    if (typeof window !== 'undefined' && window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }, [navigate]);
}
