import { useState, useEffect, useCallback } from 'react';

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const handleResize = useCallback(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Add event listener
    window.addEventListener('resize', handleResize);
    
    // Call handler right away so state gets updated with initial window size
    handleResize();
    
    // Remove event listener on cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  return windowSize;
}

// Enhanced window size hook with breakpoints
export function useWindowBreakpoints() {
  const { width } = useWindowSize();
  
  const breakpoints = {
    isMobile: width < 600,
    isTablet: width >= 600 && width < 960,
    isDesktop: width >= 960 && width < 1280,
    isLargeDesktop: width >= 1280,
    isSmallScreen: width < 960,
    isMediumScreen: width >= 960 && width < 1280,
    isLargeScreen: width >= 1280
  };

  return breakpoints;
}

// Hook for responsive grid layouts
export function useResponsiveGrid(breakpoints = {}) {
  const { width } = useWindowSize();
  
  const gridConfig = {
    columns: 1,
    itemSize: 200,
    gap: 16,
    padding: 16
  };

  if (width >= 1280) {
    gridConfig.columns = breakpoints.large || 4;
    gridConfig.itemSize = breakpoints.largeItemSize || 160;
  } else if (width >= 960) {
    gridConfig.columns = breakpoints.medium || 3;
    gridConfig.itemSize = breakpoints.mediumItemSize || 180;
  } else if (width >= 600) {
    gridConfig.columns = breakpoints.small || 2;
    gridConfig.itemSize = breakpoints.smallItemSize || 200;
  } else {
    gridConfig.columns = breakpoints.mobile || 1;
    gridConfig.itemSize = breakpoints.mobileItemSize || 250;
  }

  return gridConfig;
}

// Hook for responsive typography
export function useResponsiveTypography() {
  const { width } = useWindowSize();
  
  const typography = {
    h1: width < 600 ? 'h3' : width < 960 ? 'h2' : 'h1',
    h2: width < 600 ? 'h4' : width < 960 ? 'h3' : 'h2',
    h3: width < 600 ? 'h5' : width < 960 ? 'h4' : 'h3',
    h4: width < 600 ? 'h6' : width < 960 ? 'h5' : 'h4',
    body1: width < 600 ? 'body2' : 'body1',
    body2: width < 600 ? 'caption' : 'body2'
  };

  return typography;
}

// Hook for responsive spacing
export function useResponsiveSpacing() {
  const { width } = useWindowSize();
  
  const spacing = {
    xs: width < 600 ? 1 : 2,
    sm: width < 600 ? 2 : 3,
    md: width < 600 ? 3 : 4,
    lg: width < 600 ? 4 : 6,
    xl: width < 600 ? 6 : 8
  };

  return spacing;
}

// Hook for responsive margins and padding
export function useResponsiveLayout() {
  const { width } = useWindowSize();
  
  const layout = {
    container: {
      maxWidth: width < 600 ? '100%' : width < 960 ? '90%' : width < 1280 ? '80%' : '1200px',
      padding: width < 600 ? 2 : width < 960 ? 3 : 4
    },
    section: {
      margin: width < 600 ? 2 : width < 960 ? 3 : 4,
      padding: width < 600 ? 2 : width < 960 ? 3 : 4
    },
    card: {
      margin: width < 600 ? 1 : 2,
      padding: width < 600 ? 2 : 3
    }
  };

  return layout;
}

// Hook for detecting device orientation
export function useDeviceOrientation() {
  const [orientation, setOrientation] = useState('portrait');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOrientationChange = () => {
      setOrientation(
        window.innerHeight > window.innerWidth ? 'portrait' : 'landscape'
      );
    };

    // Set initial orientation
    handleOrientationChange();

    // Add event listeners
    window.addEventListener('resize', handleOrientationChange);
    window.addEventListener('orientationchange', handleOrientationChange);

    return () => {
      window.removeEventListener('resize', handleOrientationChange);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return orientation;
}

// Hook for detecting scroll direction
export function useScrollDirection() {
  const [scrollDirection, setScrollDirection] = useState('none');
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let ticking = false;

    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      
      if (Math.abs(currentScrollY - scrollY) < 10) {
        ticking = false;
        return;
      }

      setScrollDirection(currentScrollY > scrollY ? 'down' : 'up');
      setScrollY(currentScrollY > 0 ? currentScrollY : 0);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollDirection);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollY]);

  return { scrollDirection, scrollY };
}

// Hook for detecting if element is in viewport
export function useInViewport(options = {}) {
  const [isInViewport, setIsInViewport] = useState(false);
  const [ref, setRef] = useState(null);

  useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInViewport(entry.isIntersecting);
      },
      {
        threshold: options.threshold || 0,
        rootMargin: options.rootMargin || '0px',
        root: options.root || null
      }
    );

    observer.observe(ref);

    return () => {
      observer.disconnect();
    };
  }, [ref, options.threshold, options.rootMargin, options.root]);

  return [setRef, isInViewport];
}

// Hook for detecting if user prefers reduced motion
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}

// Hook for detecting if user prefers dark mode
export function useDarkMode() {
  const [prefersDarkMode, setPrefersDarkMode] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setPrefersDarkMode(mediaQuery.matches);

    const handleChange = (event) => {
      setPrefersDarkMode(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersDarkMode;
}

// Export all hooks
export default {
  useWindowSize,
  useWindowBreakpoints,
  useResponsiveGrid,
  useResponsiveTypography,
  useResponsiveSpacing,
  useResponsiveLayout,
  useDeviceOrientation,
  useScrollDirection,
  useInViewport,
  useReducedMotion,
  useDarkMode
};
