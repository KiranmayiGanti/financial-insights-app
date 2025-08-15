import { useCallback, useRef, useEffect, useMemo } from 'react';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from './useAnalytics';
import { REQUEST_PRIORITY, REQUEST_TYPES } from '../services/mcpClient';

// Performance optimization configuration
const PERFORMANCE_CONFIG = {
  // Batch processing
  BATCH: {
    MAX_SIZE: 20,
    FLUSH_INTERVAL: 500,
    PRIORITY_WEIGHTS: {
      [REQUEST_PRIORITY.CRITICAL]: 4,
      [REQUEST_PRIORITY.HIGH]: 3,
      [REQUEST_PRIORITY.MEDIUM]: 2,
      [REQUEST_PRIORITY.LOW]: 1
    }
  },
  
  // Preloading
  PRELOAD: {
    ENABLED: true,
    MAX_CONCURRENT: 3,
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 2
  },
  
  // Caching
  CACHE: {
    ENABLED: true,
    TTL: 5 * 60 * 1000, // 5 minutes
    MAX_SIZE: 1000,
    CLEANUP_INTERVAL: 60000 // 1 minute
  },
  
  // Performance thresholds
  THRESHOLDS: {
    SLOW_REQUEST: 1000,
    VERY_SLOW_REQUEST: 3000,
    CRITICAL_REQUEST: 10000,
    MEMORY_WARNING: 50 * 1024 * 1024, // 50MB
    MEMORY_CRITICAL: 100 * 1024 * 1024 // 100MB
  }
};

// Request queue item structure
const createRequestItem = (endpoint, context, options = {}) => ({
  id: crypto.randomUUID(),
  endpoint,
  context,
  options: {
    priority: REQUEST_PRIORITY.MEDIUM,
    timeout: 30000,
    retryAttempts: 3,
    ...options
  },
  timestamp: Date.now(),
  attempts: 0,
  status: 'pending' // pending, processing, completed, failed, cancelled
});

/**
 * Hook for performance optimization of MCP requests
 * Implements batch processing, preloading, and performance monitoring
 */
export const usePerformanceOptimization = ({
  // Configuration
  enableBatching = true,
  enablePreloading = true,
  enableCaching = true,
  enableMonitoring = true,
  
  // Custom handlers
  onBatchComplete = null,
  onPreloadComplete = null,
  onPerformanceAlert = null,
  
  // Performance options
  maxBatchSize = PERFORMANCE_CONFIG.BATCH.MAX_SIZE,
  batchFlushInterval = PERFORMANCE_CONFIG.BATCH.FLUSH_INTERVAL,
  preloadTimeout = PERFORMANCE_CONFIG.PRELOAD.TIMEOUT
}) => {
  const analytics = useAnalytics('PerformanceOptimization');
  const {
    trackPerformance,
    updateCacheStatus,
    batchContextUpdate
  } = useMCPContext();
  
  // Request queue and state
  const requestQueue = useRef(new Map());
  const processingQueue = useRef(new Set());
  const preloadQueue = useRef(new Map());
  const cache = useRef(new Map());
  const performanceMetrics = useRef({
    totalRequests: 0,
    batchedRequests: 0,
    preloadedRequests: 0,
    cacheHits: 0,
    cacheMisses: 0,
    averageResponseTime: 0,
    memoryUsage: 0
  });
  
  // Performance monitoring
  const performanceObserver = useRef(null);
  const memoryObserver = useRef(null);
  
  // Initialize performance monitoring
  useEffect(() => {
    if (!enableMonitoring) return;
    
    // Performance observer for navigation timing
    if ('PerformanceObserver' in window) {
      performanceObserver.current = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'navigation') {
            trackPerformance('page_load', entry.loadEventEnd - entry.loadEventStart, 'success');
          }
        });
      });
      
      performanceObserver.current.observe({ entryTypes: ['navigation'] });
    }
    
    // Memory monitoring (if available)
    if ('memory' in performance) {
      const checkMemory = () => {
        const memory = performance.memory;
        performanceMetrics.current.memoryUsage = memory.usedJSHeapSize;
        
        if (memory.usedJSHeapSize > PERFORMANCE_CONFIG.THRESHOLDS.MEMORY_CRITICAL) {
          onPerformanceAlert?.({
            type: 'memory_critical',
            usage: memory.usedJSHeapSize,
            threshold: PERFORMANCE_CONFIG.THRESHOLDS.MEMORY_CRITICAL
          });
          
          analytics.trackComponent('PerformanceOptimization', 'memory_critical', {
            usage: memory.usedJSHeapSize,
            threshold: PERFORMANCE_CONFIG.THRESHOLDS.MEMORY_CRITICAL
          });
        } else if (memory.usedJSHeapSize > PERFORMANCE_CONFIG.THRESHOLDS.MEMORY_WARNING) {
          onPerformanceAlert?.({
            type: 'memory_warning',
            usage: memory.usedJSHeapSize,
            threshold: PERFORMANCE_CONFIG.THRESHOLDS.MEMORY_WARNING
          });
        }
      };
      
      memoryObserver.current = setInterval(checkMemory, 10000);
      checkMemory(); // Initial check
    }
    
    return () => {
      if (performanceObserver.current) {
        performanceObserver.current.disconnect();
      }
      if (memoryObserver.current) {
        clearInterval(memoryObserver.current);
      }
    };
  }, [enableMonitoring, trackPerformance, onPerformanceAlert, analytics]);
  
  // Cache management
  const getCachedData = useCallback((key) => {
    if (!enableCaching) return null;
    
    const cached = cache.current.get(key);
    if (!cached) return null;
    
    const now = Date.now();
    if (now - cached.timestamp > PERFORMANCE_CONFIG.CACHE.TTL) {
      cache.current.delete(key);
      return null;
    }
    
    performanceMetrics.current.cacheHits++;
    return cached.data;
  }, [enableCaching]);
  
  const setCachedData = useCallback((key, data) => {
    if (!enableCaching) return;
    
    // Cleanup old entries if cache is full
    if (cache.current.size >= PERFORMANCE_CONFIG.CACHE.MAX_SIZE) {
      const oldestKey = cache.current.keys().next().value;
      cache.current.delete(oldestKey);
    }
    
    cache.current.set(key, {
      data,
      timestamp: Date.now()
    });
  }, [enableCaching]);
  
  const clearCache = useCallback(() => {
    cache.current.clear();
    performanceMetrics.current.cacheHits = 0;
    performanceMetrics.current.cacheMisses = 0;
    
    analytics.trackComponent('PerformanceOptimization', 'cache_cleared');
  }, [analytics]);
  
  // Batch processing
  const addToBatch = useCallback((endpoint, context, options = {}) => {
    if (!enableBatching) return null;
    
    const requestItem = createRequestItem(endpoint, context, options);
    const batchKey = getBatchKey(endpoint, options.priority);
    
    if (!requestQueue.current.has(batchKey)) {
      requestQueue.current.set(batchKey, []);
    }
    
    requestQueue.current.get(batchKey).push(requestItem);
    
    // Schedule batch processing if queue is getting full
    if (requestQueue.current.get(batchKey).length >= maxBatchSize) {
      scheduleBatchProcessing(batchKey);
    }
    
    performanceMetrics.current.totalRequests++;
    performanceMetrics.current.batchedRequests++;
    
    return requestItem.id;
  }, [enableBatching, maxBatchSize]);
  
  const getBatchKey = (endpoint, priority) => {
    const priorityWeight = PERFORMANCE_CONFIG.BATCH.PRIORITY_WEIGHTS[priority] || 1;
    return `${priorityWeight}_${endpoint.split('/')[1] || 'general'}`;
  };
  
  const scheduleBatchProcessing = useCallback((batchKey) => {
    setTimeout(() => {
      processBatch(batchKey);
    }, batchFlushInterval);
  }, [batchFlushInterval]);
  
  const processBatch = useCallback(async (batchKey) => {
    const batch = requestQueue.current.get(batchKey);
    if (!batch || batch.length === 0) return;
    
    // Sort by priority and timestamp
    batch.sort((a, b) => {
      const priorityDiff = PERFORMANCE_CONFIG.BATCH.PRIORITY_WEIGHTS[b.options.priority] - 
                          PERFORMANCE_CONFIG.BATCH.PRIORITY_WEIGHTS[a.options.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return a.timestamp - b.timestamp;
    });
    
    // Process batch
    const batchStartTime = Date.now();
    const results = [];
    const errors = [];
    
    try {
      // Mark as processing
      batch.forEach(item => {
        item.status = 'processing';
        processingQueue.current.add(item.id);
      });
      
      // Process requests in parallel (with concurrency limit)
      const concurrencyLimit = Math.min(batch.length, 5);
      const chunks = [];
      
      for (let i = 0; i < batch.length; i += concurrencyLimit) {
        chunks.push(batch.slice(i, i + concurrencyLimit));
      }
      
      for (const chunk of chunks) {
        const chunkPromises = chunk.map(async (item) => {
          try {
            // Simulate request processing (replace with actual MCP client call)
            const result = await simulateRequest(item);
            
            results.push({
              id: item.id,
              endpoint: item.endpoint,
              data: result,
              status: 'success'
            });
            
            item.status = 'completed';
            
          } catch (error) {
            errors.push({
              id: item.id,
              endpoint: item.endpoint,
              error: error.message,
              status: 'failed'
            });
            
            item.status = 'failed';
          } finally {
            processingQueue.current.delete(item.id);
          }
        });
        
        await Promise.allSettled(chunkPromises);
      }
      
      const batchDuration = Date.now() - batchStartTime;
      
      // Track performance
      trackPerformance(`batch_${batchKey}`, batchDuration, errors.length === 0 ? 'success' : 'partial');
      
      // Update metrics
      performanceMetrics.current.averageResponseTime = 
        (performanceMetrics.current.averageResponseTime + batchDuration) / 2;
      
      // Call completion handler
      onBatchComplete?.({
        batchKey,
        results,
        errors,
        duration: batchDuration,
        totalRequests: batch.length
      });
      
      // Analytics tracking
      analytics.trackComponent('PerformanceOptimization', 'batch_completed', {
        batchKey,
        totalRequests: batch.length,
        successCount: results.length,
        errorCount: errors.length,
        duration: batchDuration
      });
      
    } catch (error) {
      const batchDuration = Date.now() - batchStartTime;
      
      analytics.trackComponent('PerformanceOptimization', 'batch_error', {
        batchKey,
        error: error.message,
        duration: batchDuration
      });
      
      // Mark all items as failed
      batch.forEach(item => {
        item.status = 'failed';
        processingQueue.current.delete(item.id);
      });
    }
    
    // Clear processed batch
    requestQueue.current.delete(batchKey);
  }, [trackPerformance, onBatchComplete, analytics]);
  
  // Preloading system
  const preloadData = useCallback(async (endpoints, context = {}) => {
    if (!enablePreloading) return null;
    
    const preloadId = crypto.randomUUID();
    const preloadStartTime = Date.now();
    
    // Create preload queue entry
    preloadQueue.current.set(preloadId, {
      endpoints,
      context,
      status: 'pending',
      startTime: preloadStartTime,
      results: [],
      errors: []
    });
    
    try {
      // Process preload requests with concurrency limit
      const concurrencyLimit = PERFORMANCE_CONFIG.PRELOAD.MAX_CONCURRENT;
      const chunks = [];
      
      for (let i = 0; i < endpoints.length; i += concurrencyLimit) {
        chunks.push(endpoints.slice(i, i + concurrencyLimit));
      }
      
      for (const chunk of chunks) {
        const chunkPromises = chunk.map(async (endpoint) => {
          try {
            // Check cache first
            const cacheKey = `${endpoint}_${JSON.stringify(context)}`;
            const cached = getCachedData(cacheKey);
            
            if (cached) {
              return { endpoint, data: cached, fromCache: true };
            }
            
            // Simulate request (replace with actual MCP client call)
            const data = await simulateRequest({
              endpoint,
              context,
              options: { priority: REQUEST_PRIORITY.LOW }
            });
            
            // Cache the result
            setCachedData(cacheKey, data);
            
            return { endpoint, data, fromCache: false };
            
          } catch (error) {
            throw { endpoint, error: error.message };
          }
        });
        
        const chunkResults = await Promise.allSettled(chunkPromises);
        
        chunkResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            preloadQueue.current.get(preloadId).results.push(result.value);
          } else {
            preloadQueue.current.get(preloadId).errors.push(result.reason);
          }
        });
      }
      
      const preloadDuration = Date.now() - preloadStartTime;
      
      // Update preload status
      preloadQueue.current.get(preloadId).status = 'completed';
      preloadQueue.current.get(preloadId).duration = preloadDuration;
      
      // Track performance
      trackPerformance('preload_batch', preloadDuration, 'success');
      
      // Update metrics
      performanceMetrics.current.preloadedRequests += endpoints.length;
      
      // Call completion handler
      onPreloadComplete?.({
        preloadId,
        results: preloadQueue.current.get(preloadId).results,
        errors: preloadQueue.current.get(preloadId).errors,
        duration: preloadDuration,
        totalEndpoints: endpoints.length
      });
      
      // Analytics tracking
      analytics.trackComponent('PerformanceOptimization', 'preload_completed', {
        preloadId,
        totalEndpoints: endpoints.length,
        successCount: preloadQueue.current.get(preloadId).results.length,
        errorCount: preloadQueue.current.get(preloadId).errors.length,
        duration: preloadDuration
      });
      
      return preloadId;
      
    } catch (error) {
      const preloadDuration = Date.now() - preloadStartTime;
      
      // Update preload status
      preloadQueue.current.get(preloadId).status = 'failed';
      preloadQueue.current.get(preloadId).error = error.message;
      preloadQueue.current.get(preloadId).duration = preloadDuration;
      
      analytics.trackComponent('PerformanceOptimization', 'preload_error', {
        preloadId,
        error: error.message,
        duration: preloadDuration
      });
      
      throw error;
    }
  }, [enablePreloading, getCachedData, setCachedData, trackPerformance, onPreloadComplete, analytics]);
  
  // Performance monitoring
  const getPerformanceMetrics = useCallback(() => {
    const metrics = { ...performanceMetrics.current };
    
    // Calculate additional metrics
    metrics.cacheHitRate = metrics.totalRequests > 0 ? 
      (metrics.cacheHits / (metrics.cacheHits + metrics.cacheMisses)) * 100 : 0;
    
    metrics.batchEfficiency = metrics.totalRequests > 0 ? 
      (metrics.batchedRequests / metrics.totalRequests) * 100 : 0;
    
    metrics.preloadEfficiency = metrics.totalRequests > 0 ? 
      (metrics.preloadedRequests / metrics.totalRequests) * 100 : 0;
    
    return metrics;
  }, []);
  
  const resetMetrics = useCallback(() => {
    performanceMetrics.current = {
      totalRequests: 0,
      batchedRequests: 0,
      preloadedRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      memoryUsage: 0
    };
    
    analytics.trackComponent('PerformanceOptimization', 'metrics_reset');
  }, [analytics]);
  
  // Queue management
  const getQueueStatus = useCallback(() => {
    const status = {
      requestQueue: {
        size: requestQueue.current.size,
        totalPending: Array.from(requestQueue.current.values()).reduce((sum, batch) => sum + batch.length, 0)
      },
      processingQueue: {
        size: processingQueue.current.size
      },
      preloadQueue: {
        size: preloadQueue.current.size,
        pending: Array.from(preloadQueue.current.values()).filter(p => p.status === 'pending').length,
        completed: Array.from(preloadQueue.current.values()).filter(p => p.status === 'completed').length,
        failed: Array.from(preloadQueue.current.values()).filter(p => p.status === 'failed').length
      },
      cache: {
        size: cache.current.size,
        maxSize: PERFORMANCE_CONFIG.CACHE.MAX_SIZE
      }
    };
    
    return status;
  }, []);
  
  const clearQueues = useCallback(() => {
    requestQueue.current.clear();
    processingQueue.current.clear();
    preloadQueue.current.clear();
    
    analytics.trackComponent('PerformanceOptimization', 'queues_cleared');
  }, [analytics]);
  
  // Utility functions
  const isQueueEmpty = useCallback(() => {
    return requestQueue.current.size === 0 && 
           processingQueue.current.size === 0 && 
           preloadQueue.current.size === 0;
  }, []);
  
  const getEstimatedWaitTime = useCallback((priority = REQUEST_PRIORITY.MEDIUM) => {
    const priorityWeight = PERFORMANCE_CONFIG.BATCH.PRIORITY_WEIGHTS[priority];
    const pendingRequests = Array.from(requestQueue.current.values())
      .reduce((sum, batch) => sum + batch.length, 0);
    
    // Rough estimate based on priority and queue size
    return Math.max(0, (pendingRequests / priorityWeight) * batchFlushInterval);
  }, [batchFlushInterval]);
  
  // Cleanup effect
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      // Cleanup expired cache entries
      if (enableCaching) {
        const now = Date.now();
        for (const [key, value] of cache.current.entries()) {
          if (now - value.timestamp > PERFORMANCE_CONFIG.CACHE.TTL) {
            cache.current.delete(key);
          }
        }
      }
      
      // Cleanup completed preload entries
      for (const [id, preload] of preloadQueue.current.entries()) {
        if (preload.status === 'completed' || preload.status === 'failed') {
          if (Date.now() - preload.startTime > 300000) { // 5 minutes
            preloadQueue.current.delete(id);
          }
        }
      }
    }, PERFORMANCE_CONFIG.CACHE.CLEANUP_INTERVAL);
    
    return () => clearInterval(cleanupInterval);
  }, [enableCaching]);
  
  return {
    // Core functionality
    addToBatch,
    preloadData,
    getCachedData,
    setCachedData,
    clearCache,
    
    // Performance monitoring
    getPerformanceMetrics,
    resetMetrics,
    
    // Queue management
    getQueueStatus,
    clearQueues,
    isQueueEmpty,
    getEstimatedWaitTime,
    
    // Configuration
    config: PERFORMANCE_CONFIG,
    
    // State
    isEnabled: {
      batching: enableBatching,
      preloading: enablePreloading,
      caching: enableCaching,
      monitoring: enableMonitoring
    }
  };
};

// Simulate request for testing (replace with actual MCP client)
const simulateRequest = async (requestItem) => {
  const { endpoint, context, options } = requestItem;
  
  // Simulate network delay
  const delay = Math.random() * 1000 + 100; // 100-1100ms
  await new Promise(resolve => setTimeout(resolve, delay));
  
  // Simulate occasional failures
  if (Math.random() < 0.1) { // 10% failure rate
    throw new Error(`Simulated failure for ${endpoint}`);
  }
  
  // Return mock data
  return {
    endpoint,
    timestamp: Date.now(),
    data: `Mock data for ${endpoint}`,
    context,
    options
  };
};

export default usePerformanceOptimization;
