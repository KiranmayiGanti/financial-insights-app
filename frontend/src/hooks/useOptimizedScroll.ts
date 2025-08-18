import { useRef, useCallback, useEffect, useState } from 'react';

interface ScrollOptions {
  behavior?: 'auto' | 'smooth' | 'instant';
  block?: 'start' | 'center' | 'end' | 'nearest';
  inline?: 'start' | 'center' | 'end' | 'nearest';
}

interface UseOptimizedScrollOptions {
  threshold?: number; // Minimum scroll distance to trigger
  debounceMs?: number; // Debounce time for scroll calls
  maxCallsPerSecond?: number; // Maximum scroll calls per second
}

/**
 * Hook to manage scroll behavior and prevent scroll anchoring issues
 * @param options - Scroll behavior options
 * @param scrollOptions - Additional scroll configuration
 */
export const useOptimizedScroll = (
  options: UseOptimizedScrollOptions = {},
  scrollOptions: ScrollOptions = {}
) => {
  const {
    threshold = 10, // Default 10px threshold
    debounceMs = 100, // Default 100ms debounce
    maxCallsPerSecond = 5 // Default max 5 calls per second
  } = options;

  const lastScrollTime = useRef(0);
  const lastScrollPosition = useRef(0);
  const scrollCallCount = useRef(0);
  const lastSecond = useRef(Date.now());
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Wait for styles to be loaded before allowing scroll operations
  useEffect(() => {
    const checkStylesReady = () => {
      // Check if document is fully loaded
      if (document.readyState === 'complete') {
        setIsReady(true);
        return;
      }

      // Listen for load event
      const handleLoad = () => setIsReady(true);
      window.addEventListener('load', handleLoad);
      
      // Also check if stylesheets are loaded
      const styleSheets = Array.from(document.styleSheets);
      if (styleSheets.length > 0 && styleSheets.every(sheet => sheet.href || sheet.cssRules.length > 0)) {
        setIsReady(true);
      }

      return () => window.removeEventListener('load', handleLoad);
    };

    // Check immediately
    checkStylesReady();

    // Fallback: set ready after a reasonable delay
    const fallbackTimer = setTimeout(() => setIsReady(true), 1000);
    
    return () => clearTimeout(fallbackTimer);
  }, []);

  // Reset call count every second
  useEffect(() => {
    const interval = setInterval(() => {
      scrollCallCount.current = 0;
      lastSecond.current = Date.now();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const scrollToElement = useCallback((
    element: HTMLElement | null,
    customOptions?: ScrollOptions
  ) => {
    if (!element || !isReady) return;

    const now = Date.now();
    
    // Safely measure element position with error handling
    let currentPosition: number;
    try {
      const rect = element.getBoundingClientRect();
      currentPosition = rect.top;
    } catch (error) {
      console.warn('Failed to measure element position:', error);
      return;
    }

    const distance = Math.abs(currentPosition - lastScrollPosition.current);

    // Check if scroll is necessary
    if (distance < threshold) {
      return; // Too small distance, skip scroll
    }

    // Check rate limiting
    if (now - lastSecond.current < 1000 && scrollCallCount.current >= maxCallsPerSecond) {
      return; // Too many calls per second, skip scroll
    }

    // Check if enough time has passed since last scroll
    if (now - lastScrollTime.current < debounceMs) {
      // Debounce the scroll call
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      debounceTimer.current = setTimeout(() => {
        scrollToElement(element, customOptions);
      }, debounceMs);
      return;
    }

    // Perform the scroll
    try {
      element.scrollIntoView({
        behavior: 'instant', // Use instant to prevent anchoring issues
        block: 'nearest',
        inline: 'nearest',
        ...scrollOptions,
        ...customOptions
      });

      // Update tracking variables
      lastScrollTime.current = now;
      lastScrollPosition.current = currentPosition;
      scrollCallCount.current++;
    } catch (error) {
      console.warn('Scroll failed:', error);
    }
  }, [threshold, debounceMs, maxCallsPerSecond, scrollOptions, isReady]);

  const scrollToTop = useCallback((customOptions?: ScrollOptions) => {
    if (!isReady) return;
    
    const now = Date.now();
    
    // Check rate limiting
    if (now - lastSecond.current < 1000 && scrollCallCount.current >= maxCallsPerSecond) {
      return;
    }

    // Check debounce
    if (now - lastScrollTime.current < debounceMs) {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      debounceTimer.current = setTimeout(() => {
        scrollToTop(customOptions);
      }, debounceMs);
      return;
    }

    try {
      window.scrollTo({
        top: 0,
        behavior: 'instant', // Use instant to prevent anchoring issues
        ...customOptions
      });

      lastScrollTime.current = now;
      scrollCallCount.current++;
    } catch (error) {
      console.warn('Scroll to top failed:', error);
    }
  }, [debounceMs, maxCallsPerSecond, isReady]);

  const scrollToBottom = useCallback((customOptions?: ScrollOptions) => {
    if (!isReady) return;
    
    const now = Date.now();
    
    // Check rate limiting
    if (now - lastSecond.current < 1000 && scrollCallCount.current >= maxCallsPerSecond) {
      return;
    }

    // Check debounce
    if (now - lastScrollTime.current < debounceMs) {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      debounceTimer.current = setTimeout(() => {
        scrollToBottom(customOptions);
      }, debounceMs);
      return;
    }

    try {
      // Safely get scroll height
      let scrollHeight: number;
      try {
        scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      } catch (error) {
        console.warn('Failed to get scroll height:', error);
        return;
      }

      window.scrollTo({
        top: scrollHeight,
        behavior: 'instant', // Use instant to prevent anchoring issues
        ...customOptions
      });

      lastScrollTime.current = now;
      scrollCallCount.current++;
    } catch (error) {
      console.warn('Scroll to bottom failed:', error);
    }
  }, [debounceMs, maxCallsPerSecond, isReady]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    scrollToElement,
    scrollToTop,
    scrollToBottom,
    isReady,
    lastScrollTime: lastScrollTime.current,
    lastScrollPosition: lastScrollPosition.current,
    scrollCallCount: scrollCallCount.current
  };
};

export default useOptimizedScroll;
