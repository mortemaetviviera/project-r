import { useNavigate } from 'react-router-dom';
import { useCallback } from 'react';

/**
 * Custom hook that returns a navigate function wrapped with View Transition API
 * when available (Chrome 111+, Edge 111+, Safari 15.4+).
 * Falls back to normal navigate if not supported.
 */
export function useViewTransitionNavigate() {
  const navigate = useNavigate();

  // Check if View Transitions API is supported
  const isSupported =
    typeof document !== 'undefined' &&
    'startViewTransition' in document;

  return useCallback((to, options) => {
    if (isSupported) {
      // Wrap the navigation in a view transition
      document.startViewTransition(() => {
        navigate(to, options);
      });
    } else {
      // Fallback to normal navigation
      navigate(to, options);
    }
  }, [navigate, isSupported]);
}