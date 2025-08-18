// Simple EventEmitter implementation for browser compatibility
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }

  removeAllListeners(event = null) {
    if (event) {
      // Remove all listeners for a specific event
      this.events[event] = [];
    } else {
      // Remove all listeners for all events
      this.events = {};
    }
  }

  emit(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }
}

class PerformanceMonitor extends EventEmitter {
  constructor() {
    super();
    this.metrics = {
      pageLoad: {},
      navigation: {},
      resources: {},
      memory: {},
      errors: [],
      warnings: [],
    };
    this.observers = new Map();
    this.isMonitoring = false;
    this.performanceThresholds = {
      pageLoad: 3000, // 3 seconds
      navigation: 100, // 100ms
      memory: 50 * 1024 * 1024, // 50MB
    };
  }

  start() {
    if (this.isMonitoring) {
      console.log('⏹️ Performance monitoring already active');
      return;
    }
    
    try {
      console.log('🔍 Starting performance monitoring...');
      console.log('🔍 Browser support check:');
      console.log('  - PerformanceObserver:', 'PerformanceObserver' in window);
      console.log('  - Performance API:', 'performance' in window);
      console.log('  - Memory API:', 'memory' in performance);
      
      this.isMonitoring = true;
      this.setupObservers();
      this.monitorPageLoad();
      this.monitorNavigation();
      this.monitorResources();
      this.monitorMemory();
      this.monitorErrors();
      
      console.log('🚀 Performance monitoring started successfully');
      this.emit('monitoring-started');
    } catch (error) {
      console.error('❌ Failed to start performance monitoring:', error);
      this.isMonitoring = false;
      throw error; // Re-throw to let caller handle it
    }
  }

  stop() {
    if (!this.isMonitoring) {
      console.log('⏹️ Performance monitoring not active');
      return;
    }
    
    this.isMonitoring = false;
    this.cleanupObservers();
    
    console.log('⏹️ Performance monitoring stopped successfully');
    this.emit('monitoring-stopped');
  }

  setupObservers() {
    // Check which entry types are supported
    const supportedEntryTypes = [];
    
    if ('PerformanceObserver' in window) {
      // Test navigation timing support
      try {
        const testObserver = new PerformanceObserver(() => {});
        testObserver.observe({ entryTypes: ['navigation'] });
        supportedEntryTypes.push('navigation');
        testObserver.disconnect();
      } catch (error) {
        console.debug('Navigation timing observer not supported:', error);
      }

      // Test resource timing support
      try {
        const testObserver = new PerformanceObserver(() => {});
        testObserver.observe({ entryTypes: ['resource'] });
        supportedEntryTypes.push('resource');
        testObserver.disconnect();
      } catch (error) {
        console.debug('Resource timing observer not supported:', error);
      }

      // Test long task support
      try {
        const testObserver = new PerformanceObserver(() => {});
        testObserver.observe({ entryTypes: ['longtask'] });
        supportedEntryTypes.push('longtask');
        testObserver.disconnect();
      } catch (error) {
        console.debug('Long task observer not supported:', error);
      }

      // Only register observers for supported entry types
      if (supportedEntryTypes.length === 0) {
        console.warn('No performance entry types supported in this browser');
        return;
      }

      console.log(`🚀 Performance monitoring initialized with supported types: ${supportedEntryTypes.join(', ')}`);

      // Register observers for supported types
      supportedEntryTypes.forEach(entryType => {
        try {
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              switch (entryType) {
                case 'navigation':
                  this.handleNavigationTiming(entry);
                  break;
                case 'resource':
                  this.handleResourceTiming(entry);
                  break;
                case 'longtask':
                  this.handleLongTask(entry);
                  break;
              }
            }
          });
          
          observer.observe({ entryTypes: [entryType] });
          this.observers.set(entryType, observer);
        } catch (error) {
          console.warn(`Failed to register ${entryType} observer:`, error);
        }
      });
    } else {
      console.warn('PerformanceObserver not supported in this browser');
    }
  }

  cleanupObservers() {
    this.observers.forEach((observer) => {
      try {
        observer.disconnect();
      } catch (error) {
        console.warn('Error disconnecting observer:', error);
      }
    });
    this.observers.clear();
  }

  monitorPageLoad() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.capturePageLoadMetrics();
      });
    } else {
      this.capturePageLoadMetrics();
    }

    window.addEventListener('load', () => {
      this.capturePageLoadMetrics();
    });
  }

  monitorNavigation() {
    if ('navigation' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation) {
        this.handleNavigationTiming(navigation);
      }
    }
  }

  monitorResources() {
    if ('getEntriesByType' in performance) {
      const resources = performance.getEntriesByType('resource');
      resources.forEach(resource => {
        this.handleResourceTiming(resource);
      });
    }
  }

  monitorMemory() {
    if ('memory' in performance) {
      setInterval(() => {
        this.captureMemoryMetrics();
      }, 5000); // Check every 5 seconds
    }
  }

  monitorErrors() {
    window.addEventListener('error', (event) => {
      this.handleError(event);
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.handleUnhandledRejection(event);
    });
  }

  capturePageLoadMetrics() {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (!navigation) return;

    const metrics = {
      timestamp: Date.now(),
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      totalLoadTime: navigation.loadEventEnd - navigation.navigationStart,
      firstContentfulPaint: this.getFirstContentfulPaint(),
      largestContentfulPaint: this.getLargestContentfulPaint(),
    };

    this.metrics.pageLoad = metrics;
    this.emit('page-load-metrics', metrics);

    // Check thresholds
    if (metrics.totalLoadTime > this.performanceThresholds.pageLoad) {
      this.emit('performance-warning', {
        type: 'page-load',
        message: `Page load time (${Math.round(metrics.totalLoadTime)}ms) exceeds threshold (${this.performanceThresholds.pageLoad}ms)`,
        metrics,
      });
    }
  }

  captureMemoryMetrics() {
    if (!('memory' in performance)) return;

    const memory = performance.memory;
    const metrics = {
      timestamp: Date.now(),
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      usagePercentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100,
    };

    this.metrics.memory = metrics;
    this.emit('memory-metrics', metrics);

    // Check memory threshold
    if (memory.usedJSHeapSize > this.performanceThresholds.memory) {
      this.emit('performance-warning', {
        type: 'memory',
        message: `Memory usage (${Math.round(memory.usedJSHeapSize / 1024 / 1024)}MB) exceeds threshold (${Math.round(this.performanceThresholds.memory / 1024 / 1024)}MB)`,
        metrics,
      });
    }
  }

  handleNavigationTiming(entry) {
    const metrics = {
      timestamp: Date.now(),
      name: entry.name,
      duration: entry.duration,
      startTime: entry.startTime,
      transferSize: entry.transferSize,
      decodedBodySize: entry.decodedBodySize,
      encodedBodySize: entry.encodedBodySize,
    };

    this.metrics.navigation = metrics;
    this.emit('navigation-timing', metrics);
  }

  handleResourceTiming(entry) {
    const metrics = {
      timestamp: Date.now(),
      name: entry.name,
      duration: entry.duration,
      transferSize: entry.transferSize,
      decodedBodySize: entry.decodedBodySize,
      encodedBodySize: entry.encodedBodySize,
      initiatorType: entry.initiatorType,
    };

    if (!this.metrics.resources[entry.name]) {
      this.metrics.resources[entry.name] = [];
    }
    this.metrics.resources[entry.name].push(metrics);

    this.emit('resource-timing', metrics);
  }

  handleLongTask(entry) {
    const metrics = {
      timestamp: Date.now(),
      duration: entry.duration,
      startTime: entry.startTime,
      name: entry.name,
    };

    this.emit('long-task', metrics);
    this.emit('performance-warning', {
      type: 'long-task',
      message: `Long task detected: ${Math.round(entry.duration)}ms`,
      metrics,
    });
  }

  handleError(event) {
    const error = {
      timestamp: Date.now(),
      type: 'error',
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error,
    };

    this.metrics.errors.push(error);
    this.emit('error-captured', error);
  }

  handleUnhandledRejection(event) {
    const error = {
      timestamp: Date.now(),
      type: 'unhandled-rejection',
      message: event.reason?.message || 'Unhandled promise rejection',
      reason: event.reason,
    };

    this.metrics.errors.push(error);
    this.emit('error-captured', error);
  }

  getFirstContentfulPaint() {
    if ('PerformanceObserver' in window) {
      try {
        const paintEntries = performance.getEntriesByType('paint');
        const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint');
        return fcp ? fcp.startTime : null;
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  getLargestContentfulPaint() {
    if ('PerformanceObserver' in window) {
      try {
        const paintEntries = performance.getEntriesByType('paint');
        const lcp = paintEntries.find(entry => entry.name === 'largest-contentful-paint');
        return lcp ? lcp.startTime : null;
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  getMetrics() {
    return {
      ...this.metrics,
      summary: this.generateSummary(),
    };
  }

  generateSummary() {
    const summary = {
      totalErrors: this.metrics.errors.length,
      totalWarnings: this.metrics.warnings.length,
      averagePageLoadTime: this.calculateAveragePageLoadTime(),
      memoryUsage: this.metrics.memory.usagePercentage || 0,
      resourceCount: Object.keys(this.metrics.resources).length,
    };

    return summary;
  }

  calculateAveragePageLoadTime() {
    if (!this.metrics.pageLoad.totalLoadTime) return 0;
    return this.metrics.pageLoad.totalLoadTime;
  }

  setThresholds(thresholds) {
    this.performanceThresholds = { ...this.performanceThresholds, ...thresholds };
    this.emit('thresholds-updated', this.performanceThresholds);
  }

  clearMetrics() {
    this.metrics = {
      pageLoad: {},
      navigation: {},
      resources: {},
      memory: {},
      errors: [],
      warnings: [],
    };
    this.emit('metrics-cleared');
  }

  exportMetrics() {
    return {
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      metrics: this.getMetrics(),
    };
  }
}

// Create singleton instance
const performanceMonitor = new PerformanceMonitor();

export default performanceMonitor;
