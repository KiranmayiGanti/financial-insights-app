import { useEffect, useRef, useCallback } from 'react';
import { useState } from 'react';

// Integration checklist configuration
const INTEGRATION_CONFIG = {
  // Context requirements
  CONTEXT: {
    REQUIRED_FIELDS: [
      'user_id',
      'session_id',
      'request_id',
      'timestamp',
      'device_info',
      'user_preferences'
    ],
    OPTIONAL_FIELDS: [
      'risk_profile',
      'portfolio_context',
      'market_context',
      'conversation_history'
    ]
  },
  
  // Performance thresholds
  PERFORMANCE: {
    MOUNT_TIME_THRESHOLD: 100, // ms
    RENDER_TIME_THRESHOLD: 50, // ms
    MEMORY_USAGE_THRESHOLD: 100, // MB
    NETWORK_TIMEOUT: 10000 // ms
  },
  
  // Error boundaries
  ERROR_BOUNDARIES: {
    REQUIRED_COMPONENTS: [
      'PortfolioChart',
      'NewsSentimentFeed',
      'FinancialChat',
      'MarketDataWidget'
    ],
    FALLBACK_TIMEOUT: 5000 // ms
  },
  
  // Testing
  TESTING: {
    STORYBOOK_MOCKS: true,
    NETWORK_THROTTLING: true,
    ERROR_SIMULATION: true,
    PERFORMANCE_MONITORING: true
  }
};

// Context verification utility
export const verifyMCPContext = (context) => {
  const issues = [];
  const warnings = [];
  
  // Check required fields
  INTEGRATION_CONFIG.CONTEXT.REQUIRED_FIELDS.forEach(field => {
    if (!context || !context[field]) {
      issues.push(`Missing required context field: ${field}`);
    }
  });
  
  // Check optional fields
  INTEGRATION_CONFIG.CONTEXT.OPTIONAL_FIELDS.forEach(field => {
    if (!context || !context[field]) {
      warnings.push(`Missing optional context field: ${field}`);
    }
  });
  
  // Validate context structure
  if (context) {
    if (typeof context.timestamp !== 'string' || isNaN(Date.parse(context.timestamp))) {
      issues.push('Invalid timestamp format in context');
    }
    
    if (context.user_id && typeof context.user_id !== 'string') {
      issues.push('user_id must be a string');
    }
    
    if (context.session_id && typeof context.session_id !== 'string') {
      issues.push('session_id must be a string');
    }
  }
  
  return {
    isValid: issues.length === 0,
    issues,
    warnings,
    score: Math.max(0, 100 - (issues.length * 20) - (warnings.length * 5))
  };
};

// Context merge utility
export const mergeMCPContext = (existingContext, updates) => {
  if (!existingContext) return updates;
  if (!updates) return existingContext;
  
  // Deep merge with conflict resolution
  const merged = { ...existingContext };
  
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        merged[key] = mergeMCPContext(merged[key] || {}, value);
      } else {
        merged[key] = value;
      }
    }
  });
  
  // Update timestamp
  merged.last_updated = new Date().toISOString();
  
  return merged;
};

// Performance monitoring utility
export const usePerformanceMonitoring = (componentName, options = {}) => {
  const {
    trackMountTime = true,
    trackRenderTime = true,
    trackMemoryUsage = true,
    onPerformanceAlert = null
  } = options;
  
  const mountStartTime = useRef(null);
  const renderStartTime = useRef(null);
  const performanceMetrics = useRef({
    mountTime: 0,
    renderCount: 0,
    averageRenderTime: 0,
    memoryUsage: 0
  });
  
  // Track component mount time
  useEffect(() => {
    if (trackMountTime) {
      mountStartTime.current = performance.now();
      
      return () => {
        const mountTime = performance.now() - mountStartTime.current;
        performanceMetrics.current.mountTime = mountTime;
        
        // Track mount performance
        if (window.analytics) {
          window.analytics.track('component_mount', {
            name: componentName,
            duration: mountTime,
            timestamp: new Date().toISOString()
          });
        }
        
        // Alert if mount time exceeds threshold
        if (mountTime > INTEGRATION_CONFIG.PERFORMANCE.MOUNT_TIME_THRESHOLD) {
          onPerformanceAlert?.({
            type: 'mount_time_exceeded',
            component: componentName,
            duration: mountTime,
            threshold: INTEGRATION_CONFIG.PERFORMANCE.MOUNT_TIME_THRESHOLD
          });
        }
      };
    }
  }, [componentName, trackMountTime, onPerformanceAlert]);
  
  // Track render performance
  useEffect(() => {
    if (trackRenderTime) {
      renderStartTime.current = performance.now();
      
      return () => {
        const renderTime = performance.now() - renderStartTime.current;
        const { renderCount, averageRenderTime } = performanceMetrics.current;
        
        performanceMetrics.current.renderCount = renderCount + 1;
        performanceMetrics.current.averageRenderTime = 
          (averageRenderTime * renderCount + renderTime) / (renderCount + 1);
        
        // Track render performance
        if (window.analytics) {
          window.analytics.track('component_render', {
            name: componentName,
            duration: renderTime,
            count: renderCount + 1,
            average: performanceMetrics.current.averageRenderTime
          });
        }
        
        // Alert if render time exceeds threshold
        if (renderTime > INTEGRATION_CONFIG.PERFORMANCE.RENDER_TIME_THRESHOLD) {
          onPerformanceAlert?.({
            type: 'render_time_exceeded',
            component: componentName,
            duration: renderTime,
            threshold: INTEGRATION_CONFIG.PERFORMANCE.RENDER_TIME_THRESHOLD
          });
        }
      };
    }
  }, [componentName, trackRenderTime, onPerformanceAlert]);
  
  // Track memory usage
  useEffect(() => {
    if (trackMemoryUsage && 'memory' in performance) {
      const checkMemory = () => {
        const memory = performance.memory;
        const usageMB = memory.usedJSHeapSize / (1024 * 1024);
        
        performanceMetrics.current.memoryUsage = usageMB;
        
        // Alert if memory usage exceeds threshold
        if (usageMB > INTEGRATION_CONFIG.PERFORMANCE.MEMORY_USAGE_THRESHOLD) {
          onPerformanceAlert?.({
            type: 'memory_usage_high',
            component: componentName,
            usage: usageMB,
            threshold: INTEGRATION_CONFIG.PERFORMANCE.MEMORY_USAGE_THRESHOLD
          });
        }
      };
      
      const interval = setInterval(checkMemory, 10000); // Check every 10 seconds
      checkMemory(); // Initial check
      
      return () => clearInterval(interval);
    }
  }, [componentName, trackMemoryUsage, onPerformanceAlert]);
  
  return performanceMetrics.current;
};

// Error boundary verification utility
export const verifyErrorBoundaries = (components) => {
  const missingBoundaries = [];
  const coverage = [];
  
  INTEGRATION_CONFIG.ERROR_BOUNDARIES.REQUIRED_COMPONENTS.forEach(required => {
    if (components.includes(required)) {
      coverage.push(required);
    } else {
      missingBoundaries.push(required);
    }
  });
  
  return {
    isComplete: missingBoundaries.length === 0,
    missing: missingBoundaries,
    coverage: coverage,
    coveragePercentage: (coverage.length / INTEGRATION_CONFIG.ERROR_BOUNDARIES.REQUIRED_COMPONENTS.length) * 100
  };
};

// Network status monitoring utility
export const useNetworkMonitoring = (onNetworkChange = null) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionType, setConnectionType] = useState(null);
  
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      onNetworkChange?.({ status: 'online', timestamp: Date.now() });
      
      // Force refresh all SWR caches when coming online
      if (window.mutate) {
        window.mutate(key => true, undefined, { revalidate: true });
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      onNetworkChange?.({ status: 'offline', timestamp: Date.now() });
    };
    
    const handleConnectionChange = () => {
      if ('connection' in navigator) {
        const connection = navigator.connection;
        setConnectionType({
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt
        });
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
  }, [onNetworkChange]);
  
  return { isOnline, connectionType };
};

// Memory leak detection utility
export const useMemoryLeakDetection = (componentName, dependencies = []) => {
  const cleanupFunctions = useRef(new Set());
  const memorySnapshots = useRef([]);
  
  // Track cleanup functions
  const addCleanup = useCallback((cleanupFn) => {
    cleanupFunctions.current.add(cleanupFn);
  }, []);
  
  // Take memory snapshot
  const takeSnapshot = useCallback(() => {
    if ('memory' in performance) {
      const memory = performance.memory;
      const snapshot = {
        timestamp: Date.now(),
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit
      };
      
      memorySnapshots.current.push(snapshot);
      
      // Keep only last 10 snapshots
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
    const growthPercentage = (growth / olderAvg) * 100;
    
    return {
      growth,
      growthPercentage,
      isLeaking: growthPercentage > 10, // 10% growth threshold
      recentAverage: recentAvg,
      olderAverage: olderAvg
    };
  }, []);
  
  // Component mount
  useEffect(() => {
    takeSnapshot();
    
    return () => {
      // Execute all cleanup functions
      cleanupFunctions.current.forEach(cleanup => {
        try {
          cleanup();
        } catch (error) {
          console.error(`Cleanup error in ${componentName}:`, error);
        }
      });
      
      cleanupFunctions.current.clear();
      
      // Take final snapshot and analyze
      takeSnapshot();
      const analysis = analyzeMemory();
      
      if (analysis?.isLeaking) {
        console.warn(`Potential memory leak detected in ${componentName}:`, analysis);
      }
    };
  }, dependencies);
  
  return {
    addCleanup,
    takeSnapshot,
    analyzeMemory,
    memorySnapshots: memorySnapshots.current
  };
};

// Integration health check utility
export const performIntegrationHealthCheck = () => {
  const results = {
    context: null,
    errorBoundaries: null,
    performance: null,
    network: null,
    memory: null,
    overall: 'unknown'
  };
  
  // Check context
  try {
    const currentContext = window.mcpContext || {};
    results.context = verifyMCPContext(currentContext);
  } catch (error) {
    results.context = { isValid: false, issues: [error.message], warnings: [], score: 0 };
  }
  
  // Check error boundaries
  try {
    const components = document.querySelectorAll('[data-error-boundary]');
    const componentNames = Array.from(components).map(el => el.dataset.errorBoundary);
    results.errorBoundaries = verifyErrorBoundaries(componentNames);
  } catch (error) {
    results.errorBoundaries = { isComplete: false, missing: [], coverage: [], coveragePercentage: 0 };
  }
  
  // Check performance
  try {
    if ('performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0];
      results.performance = {
        loadTime: navigation?.loadEventEnd - navigation?.loadEventStart,
        domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart,
        firstPaint: performance.getEntriesByType('paint').find(e => e.name === 'first-paint')?.startTime,
        firstContentfulPaint: performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint')?.startTime
      };
    }
  } catch (error) {
    results.performance = { error: error.message };
  }
  
  // Check network
  try {
    results.network = {
      online: navigator.onLine,
      connectionType: 'connection' in navigator ? navigator.connection.effectiveType : 'unknown'
    };
  } catch (error) {
    results.network = { error: error.message };
  }
  
  // Check memory
  try {
    if ('memory' in performance) {
      const memory = performance.memory;
      results.memory = {
        used: Math.round(memory.usedJSHeapSize / (1024 * 1024)),
        total: Math.round(memory.totalJSHeapSize / (1024 * 1024)),
        limit: Math.round(memory.jsHeapSizeLimit / (1024 * 1024)),
        usage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
      };
    }
  } catch (error) {
    results.memory = { error: error.message };
  }
  
  // Calculate overall health
  const scores = [
    results.context?.score || 0,
    results.errorBoundaries?.coveragePercentage || 0,
    results.performance ? 100 : 0,
    results.network?.online ? 100 : 0,
    results.memory ? 100 : 0
  ];
  
  const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  
  if (averageScore >= 90) results.overall = 'excellent';
  else if (averageScore >= 75) results.overall = 'good';
  else if (averageScore >= 60) results.overall = 'fair';
  else results.overall = 'poor';
  
  return results;
};

// Export configuration for external use
export { INTEGRATION_CONFIG };
