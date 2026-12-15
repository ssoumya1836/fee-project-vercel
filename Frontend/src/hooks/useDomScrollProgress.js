import { useState, useEffect } from 'react';

/**
 * Custom Hook: useDomScrollProgress
 * Demonstrates:
 * 1. Direct DOM manipulation and event listeners
 * 2. Window scroll metrics calculation
 * 3. Lifecycle cleanup (removeEventListener)
 */
export function useDomScrollProgress() {
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Direct DOM queries on the document root
      const winScroll =
        document.documentElement.scrollTop || document.body.scrollTop;
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      if (height > 0) {
        const scrolled = (winScroll / height) * 100;
        setScrollPercent(Math.min(100, Math.max(0, scrolled)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return scrollPercent;
}

export default useDomScrollProgress;
