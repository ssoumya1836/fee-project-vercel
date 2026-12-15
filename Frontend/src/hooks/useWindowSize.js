// =========================================================
// CUSTOM HOOK: useWindowSize
// Demonstrates: Window Event Handling, useEffect cleanup,
// Mobile-first responsive logic in JavaScript
// =========================================================

import { useState, useEffect } from 'react';

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    // Attach resize listener
    window.addEventListener('resize', handleResize);
    
    // Cleanup listener on unmount
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    ...windowSize,
    isMobile: windowSize.width <= 800,
    isTablet: windowSize.width > 800 && windowSize.width <= 1024,
    isDesktop: windowSize.width > 1024
  };
}
