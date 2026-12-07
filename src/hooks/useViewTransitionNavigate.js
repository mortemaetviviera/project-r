import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';
import { supportsViewTransition } from '../utils/viewTransition';

export function useViewTransitionNavigate() {
  const navigate = useNavigate();

  return useCallback((to, options) => {
    if (supportsViewTransition()) {
      document.startViewTransition(() => {
        navigate(to, options);
      });
    } else {
      navigate(to, options);
    }
  }, [navigate]);
}
