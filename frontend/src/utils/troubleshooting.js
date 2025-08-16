// Troubleshooting utilities for MCP integration issues
import { useEffect, useRef, useCallback } from 'react';

// Debug configuration
const DEBUG_CONFIG = {
  // Context debugging
  CONTEXT: {
    LOG_LEVEL: import.meta.env?.MODE === 'development' ? 'verbose' : 'error',
    VALIDATION_ENABLED: true,
    CONTEXT_SIZE_LIMIT: 10000 // characters
  },
  
  // Performance debugging
  PERFORMANCE: {
    SLOW_RENDER_THRESHOLD: 100, // ms
    MEMORY_LEAK_THRESHOLD: 20, // MB growth
    NETWORK_TIMEOUT_THRESHOLD: 10000 // ms
  },
  
  // Error debugging
  ERROR: {
    MAX_ERROR_LOG_SIZE: 100,
    ERROR_GROUPING_ENABLED: true,
    STACK_TRACE_ENABLED: true
  }
};

// Context debugging utility
export const useContextDebugging = (context, componentName) => {
  const contextRef = useRef(context);
  const debugLog = useRef([]);
  
  // Log context changes
  useEffect(() => {
    if (import.meta.env?.MODE === 'development' && DEBUG_CONFIG.CONTEXT.LOG_LEVEL === 'verbose') {
      const contextSize = JSON.stringify(context).length;
      const hasChanges = JSON.stringify(context) !== JSON.stringify(contextRef.current);
      
      if (hasChanges) {
        const logEntry = {
          timestamp: new Date().toISOString(),
          component: componentName,
          contextSize,
          changes: getContextChanges(contextRef.current, context),
          context: contextSize < DEBUG_CONFIG.CONTEXT.CONTEXT_SIZE_LIMIT ? context : 'Context too large to log'
        };
        
        debugLog.current.push(logEntry);
        
        // Keep only recent logs
        if (debugLog.current.length > 50) {
          debugLog.current.shift();
        }
        
        console.log(`[${componentName}] Context updated:`, logEntry);
        
        // Validate context
        if (DEBUG_CONFIG.CONTEXT.VALIDATION_ENABLED) {
          validateContext(context, componentName);
        }
      }
      
      contextRef.current = context;
    }
  }, [context, componentName]);
  
  // Get context changes
  const getContextChanges = (oldContext, newContext) => {
    if (!oldContext || !newContext) return { type: 'initial' };
    
    const changes = {};
    const allKeys = new Set([...Object.keys(oldContext), ...Object.keys(newContext)]);
    
    allKeys.forEach(key => {
      if (oldContext[key] !== newContext[key]) {
        changes[key] = {
          from: oldContext[key],
          to: newContext[key],
          type: typeof newContext[key]
        };
      }
    });
    
    return changes;
  };
  
  // Validate context structure
  const validateContext = (context, componentName) => {
    const issues = [];
    
    if (!context) {
      issues.push('Context is null or undefined');
      return;
    }
    
    // Check required fields
    const requiredFields = ['user_id', 'session_id', 'timestamp'];
    requiredFields.forEach(field => {
      if (!context[field]) {
        issues.push(`Missing required field: ${field}`);
      }
    });
    
    // Check data types
    if (context.timestamp && typeof context.timestamp !== 'string') {
      issues.push('timestamp must be a string');
    }
    
    if (context.user_id && typeof context.user_id !== 'string') {
      issues.push('user_id must be a string');
    }
    
    // Check context size
    const contextSize = JSON.stringify(context).length;
    if (contextSize > DEBUG_CONFIG.CONTEXT.CONTEXT_SIZE_LIMIT) {
      issues.push(`Context size (${contextSize}) exceeds limit (${DEBUG_CONFIG.CONTEXT.CONTEXT_SIZE_LIMIT})`);
    }
    
    if (issues.length > 0) {
      console.warn(`[${componentName}] Context validation issues:`, issues);
    }
  };
  
  // Get debug information
  const getDebugInfo = () => ({
    currentContext: context,
    previousContext: contextRef.current,
    contextSize: JSON.stringify(context).length,
    logEntries: debugLog.current,
    componentName
  });
  
  // Clear debug logs
  const clearDebugLogs = () => {
    debugLog.current = [];
  };
  
  return {
    getDebugInfo,
    clearDebugLogs,
    validateContext: () => validateContext(context, componentName)
  };
};

// Stale data handling utility
export const useStaleDataHandling = (dataKey, options = {}) => {
  const {
    staleTime = 5 * 60 * 1000, // 5 minutes
    refreshOnFocus = true,
    refreshOnReconnect = true,
    onStaleData = null
  } = options;
  
  const lastUpdateTime = useRef(Date.now());
  const isStale = useRef(false);
  
  // Check if data is stale
  const checkStaleData = useCallback(() => {
    const now = Date.now();
    const timeSinceUpdate = now - lastUpdateTime.current;
    const stale = timeSinceUpdate > staleTime;
    
    if (stale !== isStale.current) {
      isStale.current = stale;
      onStaleData?.(stale, timeSinceUpdate);
    }
    
    return stale;
  }, [staleTime, onStaleData]);
  
  // Refresh data
  const refreshData = useCallback(() => {
    lastUpdateTime.current = Date.now();
    isStale.current = false;
    
    // Force refresh all SWR caches
    if (window.mutate) {
      window.mutate(key => true, undefined, { revalidate: true });
    }
    
    console.log(`[${dataKey}] Data refreshed at ${new Date().toISOString()}`);
  }, [dataKey]);
  
  // Handle focus events
  useEffect(() => {
    if (!refreshOnFocus) return;
    
    const handleFocus = () => {
      if (checkStaleData()) {
        refreshData();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refreshOnFocus, checkStaleData, refreshData]);
  
  // Handle online events
  useEffect(() => {
    if (!refreshOnReconnect) return;
    
    const handleOnline = () => {
      console.log(`[${dataKey}] Network reconnected, refreshing stale data`);
      refreshData();
    };
    
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [refreshOnReconnect, refreshData, dataKey]);
  
  // Periodic stale check
  useEffect(() => {
    const interval = setInterval(checkStaleData, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [checkStaleData]);
  
  return {
    isStale: isStale.current,
    timeSinceUpdate: Date.now() - lastUpdateTime.current,
    refreshData,
    checkStaleData
  };
};

// Memory leak prevention utility
export const useMemoryLeakPrevention = (componentName, dependencies = []) => {
  const cleanupFunctions = useRef(new Set());
  const subscriptions = useRef(new Set());
  const timers = useRef(new Set());
  const eventListeners = useRef(new Set());
  const memorySnapshots = useRef([]);
  
  // Add cleanup function
  const addCleanup = useCallback((cleanupFn) => {
    cleanupFunctions.current.add(cleanupFn);
  }, []);
  
  // Add subscription
  const addSubscription = useCallback((subscription) => {
    subscriptions.current.add(subscription);
  }, []);
  
  // Add timer
  const addTimer = useCallback((timer) => {
    timers.current.add(timer);
  }, []);
  
  // Add event listener
  const addEventListener = useCallback((element, event, handler, options) => {
    element.addEventListener(event, handler, options);
    eventListeners.current.add({ element, event, handler, options });
  }, []);
  
  // Take memory snapshot
  const takeMemorySnapshot = useCallback(() => {
    if ('memory' in performance) {
      const memory = performance.memory;
      const snapshot = {
        timestamp: Date.now(),
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit
      };
      
      memorySnapshots.current.push(snapshot);
      
      // Keep only recent snapshots
      if (memorySnapshots.current.length > 10) {
        memorySnapshots.current.shift();
      }
      
      return snapshot;
    }
    return null;
  }, []);
  
  // Analyze memory usage
  const analyzeMemory = useCallback(() => {
    if (memorySnapshots.current.length < 2) return null;
    
    const recent = memorySnapshots.current.slice(-3);
    const older = memorySnapshots.current.slice(0, -3);
    
    if (older.length === 0) return null;
    
    const recentAvg = recent.reduce((sum, s) => sum + s.usedJSHeapSize, 0) / recent.length;
    const olderAvg = older.reduce((sum, s) => sum + s.usedJSHeapSize, 0) / older.length;
    
    const growth = recentAvg - olderAvg;
    const growthMB = growth / (1024 * 1024);
    const growthPercentage = (growth / olderAvg) * 100;
    
    return {
      growth,
      growthMB,
      growthPercentage,
      isLeaking: growthMB > DEBUG_CONFIG.PERFORMANCE.MEMORY_LEAK_THRESHOLD,
      recentAverage: recentAvg,
      olderAverage: olderAvg
    };
  }, []);
  
  // Component mount
  useEffect(() => {
    takeMemorySnapshot();
    
    return () => {
      // Execute all cleanup functions
      cleanupFunctions.current.forEach(cleanup => {
        try {
          cleanup();
        } catch (error) {
          console.error(`Cleanup error in ${componentName}:`, error);
        }
      });
      
      // Unsubscribe from all subscriptions
      subscriptions.current.forEach(subscription => {
        try {
          if (subscription && typeof subscription.unsubscribe === 'function') {
            subscription.unsubscribe();
          }
        } catch (error) {
          console.error(`Subscription cleanup error in ${componentName}:`, error);
        }
      });
      
      // Clear all timers
      timers.current.forEach(timer => {
        try {
          if (timer && typeof timer.clear === 'function') {
            timer.clear();
          } else if (typeof timer === 'number') {
            clearTimeout(timer);
            clearInterval(timer);
          }
        } catch (error) {
          console.error(`Timer cleanup error in ${componentName}:`, error);
        }
      });
      
      // Remove all event listeners
      eventListeners.current.forEach(({ element, event, handler, options }) => {
        try {
          element.removeEventListener(event, handler, options);
        } catch (error) {
          console.error(`Event listener cleanup error in ${componentName}:`, error);
        }
      });
      
      // Clear all references
      cleanupFunctions.current.clear();
      subscriptions.current.clear();
      timers.current.clear();
      eventListeners.current.clear();
      
      // Take final snapshot and analyze
      takeMemorySnapshot();
      const analysis = analyzeMemory();
      
      if (analysis?.isLeaking) {
        console.warn(`Potential memory leak detected in ${componentName}:`, analysis);
      }
    };
  }, dependencies);
  
  return {
    addCleanup,
    addSubscription,
    addTimer,
    addEventListener,
    takeMemorySnapshot,
    analyzeMemory,
    memorySnapshots: memorySnapshots.current
  };
};

// Network troubleshooting utility
export const useNetworkTroubleshooting = (onNetworkIssue = null) => {
  const [networkStatus, setNetworkStatus] = useState({
    isOnline: navigator.onLine,
    connectionType: null,
    lastError: null,
    errorCount: 0,
    retryAttempts: 0
  });
  
  const errorLog = useRef([]);
  const retryTimers = useRef(new Map());
  
  // Handle network errors
  const handleNetworkError = useCallback((error, requestInfo) => {
    const errorEntry = {
      timestamp: Date.now(),
      error: error.message,
      type: error.name,
      requestInfo,
      stack: error.stack
    };
    
    errorLog.current.push(errorEntry);
    
    // Keep only recent errors
    if (errorLog.current.length > DEBUG_CONFIG.ERROR.MAX_ERROR_LOG_SIZE) {
      errorLog.current.shift();
    }
    
    // Update network status
    setNetworkStatus(prev => ({
      ...prev,
      lastError: errorEntry,
      errorCount: prev.errorCount + 1
    }));
    
    // Notify about network issue
    onNetworkIssue?.(errorEntry);
    
    console.error(`[Network] Error occurred:`, errorEntry);
  }, [onNetworkIssue]);
  
  // Retry failed requests
  const retryRequest = useCallback((requestKey, requestFn, maxRetries = 3) => {
    const retryCount = retryTimers.current.get(requestKey) || 0;
    
    if (retryCount >= maxRetries) {
      console.error(`[Network] Max retries exceeded for ${requestKey}`);
      return;
    }
    
    const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
    
    const timer = setTimeout(async () => {
      try {
        await requestFn();
        retryTimers.current.delete(requestKey);
        
        setNetworkStatus(prev => ({
          ...prev,
          retryAttempts: prev.retryAttempts + 1
        }));
        
        console.log(`[Network] Retry successful for ${requestKey}`);
      } catch (error) {
        retryTimers.current.set(requestKey, retryCount + 1);
        retryRequest(requestKey, requestFn, maxRetries);
      }
    }, delay);
    
    retryTimers.current.set(requestKey, retryCount + 1);
    
    return timer;
  }, []);
  
  // Monitor network status
  useEffect(() => {
    const handleOnline = () => {
      setNetworkStatus(prev => ({ ...prev, isOnline: true }));
      console.log('[Network] Connection restored');
    };
    
    const handleOffline = () => {
      setNetworkStatus(prev => ({ ...prev, isOnline: false }));
      console.log('[Network] Connection lost');
    };
    
    const handleConnectionChange = () => {
      if ('connection' in navigator) {
        const connection = navigator.connection;
        setNetworkStatus(prev => ({
          ...prev,
          connectionType: {
            effectiveType: connection.effectiveType,
            downlink: connection.downlink,
            rtt: connection.rtt
          }
        }));
      }
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    if ('connection' in navigator) {
      navigator.connection.addEventListener('change', handleConnectionChange);
      handleConnectionChange(); // Initial check
    }
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      
      if ('connection' in navigator) {
        navigator.connection.removeEventListener('change', handleConnectionChange);
      }
    };
  }, []);
  
  // Clear error logs
  const clearErrorLogs = useCallback(() => {
    errorLog.current = [];
    setNetworkStatus(prev => ({ ...prev, errorCount: 0, lastError: null }));
  }, []);
  
  // Get network diagnostics
  const getNetworkDiagnostics = useCallback(() => ({
    status: networkStatus,
    errorLog: errorLog.current,
    retryTimers: Array.from(retryTimers.current.entries()),
    recommendations: generateNetworkRecommendations(networkStatus, errorLog.current)
  }), [networkStatus]);
  
  return {
    networkStatus,
    handleNetworkError,
    retryRequest,
    clearErrorLogs,
    getNetworkDiagnostics
  };
};

// Generate network recommendations
const generateNetworkRecommendations = (status, errorLog) => {
  const recommendations = [];
  
  if (status.errorCount > 5) {
    recommendations.push('High error rate detected. Check network stability and API endpoints.');
  }
  
  if (status.retryAttempts > 10) {
    recommendations.push('Excessive retry attempts. Consider implementing circuit breaker pattern.');
  }
  
  if (status.connectionType?.rtt > 1000) {
    recommendations.push('High latency detected. Consider implementing request caching.');
  }
  
  if (!status.isOnline) {
    recommendations.push('Device is offline. Implement offline mode and sync when reconnected.');
  }
  
  return recommendations;
};

// Performance troubleshooting utility
export const usePerformanceTroubleshooting = (componentName, options = {}) => {
  const {
    trackRenderTime = true,
    trackMemoryUsage = true,
    trackNetworkRequests = true,
    onPerformanceIssue = null
  } = options;
  
  const performanceMetrics = useRef({
    renderTimes: [],
    memorySnapshots: [],
    networkRequests: [],
    issues: []
  });
  
  // Track render performance
  useEffect(() => {
    if (!trackRenderTime) return;
    
    const startTime = performance.now();
    
    return () => {
      const renderTime = performance.now() - startTime;
      performanceMetrics.current.renderTimes.push(renderTime);
      
      // Keep only recent render times
      if (performanceMetrics.current.renderTimes.length > 100) {
        performanceMetrics.current.renderTimes.shift();
      }
      
      // Check for performance issues
      if (renderTime > DEBUG_CONFIG.PERFORMANCE.SLOW_RENDER_THRESHOLD) {
        const issue = {
          type: 'slow_render',
          component: componentName,
          renderTime,
          threshold: DEBUG_CONFIG.PERFORMANCE.SLOW_RENDER_THRESHOLD,
          timestamp: Date.now()
        };
        
        performanceMetrics.current.issues.push(issue);
        onPerformanceIssue?.(issue);
        
        console.warn(`[${componentName}] Slow render detected:`, issue);
      }
    };
  }, [componentName, trackRenderTime, onPerformanceIssue]);
  
  // Track memory usage
  useEffect(() => {
    if (!trackMemoryUsage) return;
    
    const checkMemory = () => {
      if ('memory' in performance) {
        const memory = performance.memory;
        const snapshot = {
          timestamp: Date.now(),
          used: memory.usedJSHeapSize / (1024 * 1024),
          total: memory.totalJSHeapSize / (1024 * 1024),
          limit: memory.jsHeapSizeLimit / (1024 * 1024)
        };
        
        performanceMetrics.current.memorySnapshots.push(snapshot);
        
        // Keep only recent snapshots
        if (performanceMetrics.current.memorySnapshots.length > 50) {
          performanceMetrics.current.memorySnapshots.shift();
        }
        
        // Check for memory issues
        if (snapshot.used > DEBUG_CONFIG.PERFORMANCE.MEMORY_LEAK_THRESHOLD) {
          const issue = {
            type: 'high_memory_usage',
            component: componentName,
            usage: snapshot.used,
            threshold: DEBUG_CONFIG.PERFORMANCE.MEMORY_LEAK_THRESHOLD,
            timestamp: Date.now()
          };
          
          performanceMetrics.current.issues.push(issue);
          onPerformanceIssue?.(issue);
          
          console.warn(`[${componentName}] High memory usage detected:`, issue);
        }
      }
    };
    
    const interval = setInterval(checkMemory, 10000); // Check every 10 seconds
    checkMemory(); // Initial check
    
    return () => clearInterval(interval);
  }, [componentName, trackMemoryUsage, onPerformanceIssue]);
  
  // Get performance diagnostics
  const getPerformanceDiagnostics = useCallback(() => {
    const renderTimes = performanceMetrics.current.renderTimes;
    const memorySnapshots = performanceMetrics.current.memorySnapshots;
    
    const avgRenderTime = renderTimes.length > 0 
      ? renderTimes.reduce((sum, time) => sum + time, 0) / renderTimes.length 
      : 0;
    
    const memoryTrend = memorySnapshots.length > 1 
      ? memorySnapshots[memorySnapshots.length - 1].used - memorySnapshots[0].used
      : 0;
    
    return {
      renderTimes: renderTimes.length,
      averageRenderTime: avgRenderTime,
      memorySnapshots: memorySnapshots.length,
      memoryTrend,
      issues: performanceMetrics.current.issues,
      recommendations: generatePerformanceRecommendations(avgRenderTime, memoryTrend)
    };
  }, []);
  
  // Clear performance metrics
  const clearPerformanceMetrics = useCallback(() => {
    performanceMetrics.current = {
      renderTimes: [],
      memorySnapshots: [],
      networkRequests: [],
      issues: []
    };
  }, []);
  
  return {
    getPerformanceDiagnostics,
    clearPerformanceMetrics
  };
};

// Generate performance recommendations
const generatePerformanceRecommendations = (avgRenderTime, memoryTrend) => {
  const recommendations = [];
  
  if (avgRenderTime > DEBUG_CONFIG.PERFORMANCE.SLOW_RENDER_THRESHOLD) {
    recommendations.push('Consider implementing React.memo or useMemo for expensive computations.');
  }
  
  if (memoryTrend > DEBUG_CONFIG.PERFORMANCE.MEMORY_LEAK_THRESHOLD) {
    recommendations.push('Potential memory leak detected. Review cleanup functions and event listeners.');
  }
  
  return recommendations;
};

// Export configuration for external use
export { DEBUG_CONFIG };
