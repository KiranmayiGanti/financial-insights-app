import { useEffect, useRef } from 'react';

interface PerformanceStats {
  renderCount: number;
  timeSinceLastRender: number;
  hasWarning: boolean;
}

/**
 * Hook to monitor component performance and detect potential infinite loops
 * @param componentName - Name of the component being monitored
 * @param maxRenders - Maximum renders before warning (default: 50)
 * @param checkInterval - Interval to check render count (default: 2000ms)
 */
export const usePerformanceMonitor = (
  componentName: string = 'Unknown',
  maxRenders: number = 50,
  checkInterval: number = 2000
): PerformanceStats => {
  const renderCount = useRef<number>(0);
  const lastRenderTime = useRef<number>(Date.now());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const warningShown = useRef<boolean>(false);

  // Track renders
  useEffect(() => {
    renderCount.current++;
    lastRenderTime.current = Date.now();
  });

  // Monitor performance
  useEffect(() => {
    const checkPerformance = () => {
      const currentTime = Date.now();
      const timeSinceLastRender = currentTime - lastRenderTime.current;
      
      // Check for rapid re-renders (potential infinite loop)
      if (renderCount.current > maxRenders && !warningShown.current) {
        console.warn(`⚠️ Performance Warning: ${componentName} has rendered ${renderCount.current} times`);
        console.warn(`Last render was ${timeSinceLastRender}ms ago`);
        console.warn('This may indicate an infinite loop or performance issue');
        warningShown.current = true;
        
        // Stop monitoring to prevent spam
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        return;
      }
      
      // Check for very rapid renders (definite issue)
      if (timeSinceLastRender < 100 && renderCount.current > 10) {
        console.error(`🚨 Critical Performance Issue: ${componentName} rendering too rapidly`);
        console.error(`Rendered ${renderCount.current} times in ${timeSinceLastRender}ms`);
        console.error('This indicates a serious infinite loop or state update issue');
        
        // Stop monitoring
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        return;
      }
    };

    // Start monitoring
    intervalRef.current = setInterval(checkPerformance, checkInterval);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [componentName, maxRenders, checkInterval]);

  return {
    renderCount: renderCount.current,
    timeSinceLastRender: Date.now() - lastRenderTime.current,
    hasWarning: warningShown.current
  };
};

export default usePerformanceMonitor;
