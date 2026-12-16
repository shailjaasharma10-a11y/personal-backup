import { useEffect, useState } from 'react';

/**
 * Returns the device orientation: 'portrait' | 'landscape'
 * Updates on resize / orientationchange.
 */
export function useOrientation() {
  const get = () => {
    if (typeof window === 'undefined') return 'portrait';
    return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
  };
  const [orientation, setOrientation] = useState(get);
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) <= 500
  );

  useEffect(() => {
    const handler = () => {
      setOrientation(get());
      setIsPhone(Math.min(window.innerWidth, window.innerHeight) <= 500);
    };
    window.addEventListener('resize', handler);
    window.addEventListener('orientationchange', handler);
    return () => {
      window.removeEventListener('resize', handler);
      window.removeEventListener('orientationchange', handler);
    };
  }, []);

  return { orientation, isPhone, isLandscape: orientation === 'landscape', isPortrait: orientation === 'portrait' };
}
