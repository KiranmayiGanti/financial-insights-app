import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useSWR, useSWRConfig } from 'swr';

import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from './useAnalytics';

// Performance optimization configuration
const PERFORMANCE_CONFIG = {
  // Debouncing settings
  DEBOUNCE: {
    DEFAULT_DELAY: 300,
    MIN_DELAY: 100,
    MAX_DELAY: 1000,
    ADAPTIVE_THRESHOLD: 1000
  },
  
  // Batching settings
  BATCHING: {
    MAX_BATCH_SIZE: 10,
    BATCH_TIMEOUT: 100,
    PRIORITY_LEVELS: ['high', 'medium', 'low'],
    RETRY_ATTEMPTS: 3
  },
  
  // Caching settings
  CACHE: {
    DEFAULT_TTL: 300000, // 5 minutes
    MAX_CACHE_SIZE: 1000,
    CLEANUP_INTERVAL: 60000, // 1 minute
    PRIORITY_LEVELS: ['critical', 'high', 'medium', 'low']
  },
  
  // Web Worker settings
  WORKER: {
    MAX_WORKERS: 4,
    WORKER_TIMEOUT: 30000,
    FALLBACK_THRESHOLD: 100000 // 100KB data threshold
  },
  
  // Performance monitoring
  MONITORING: {
    METRICS_WINDOW: 60000, // 1 minute
    ALERT_THRESHOLDS: {
      RESPONSE_TIME: 1000,
      MEMORY_USAGE: 50, // MB
      CACHE_HIT_RATE: 0.8
    }
  }
};

// Web Worker manager for heavy data processing
class WorkerManager {
  constructor() {
    this.workers = new Map();
    this.activeWorkers = 0;
    this.workerQueue = [];
    this.maxWorkers = PERFORMANCE_CONFIG.WORKER.MAX_WORKERS;
  }
  
  async processData(data, operation, options = {}) {
    const { priority = 'medium', timeout = PERFORMANCE_CONFIG.WORKER.WORKER_TIMEOUT } = options;
    
    // Check if data size exceeds threshold for Web Worker
    const dataSize = JSON.stringify(data).length;
    if (dataSize < PERFORMANCE_CONFIG.WORKER.FALLBACK_THRESHOLD) {
      // Use main thread for small data
      return this.processInMainThread(data, operation);
    }
    
    // Queue worker request
    return new Promise((resolve, reject) => {
      const request = {
        id: Date.now() + Math.random(),
        data,
        operation,
        priority,
        resolve,
        reject,
        timestamp: Date.now()
      };
      
      this.workerQueue.push(request);
      this.processQueue();
      
      // Set timeout
      setTimeout(() => {
        reject(new Error(`Worker operation timed out after ${timeout}ms`));
        this.removeRequest(request.id);
      }, timeout);
    });
  }
  
  async processInMainThread(data, operation) {
    // Fallback processing in main thread
    switch (operation) {
      case 'dataProcessing':
        return this.processDataInMainThread(data);
      case 'complexCalculation':
        return this.performComplexCalculation(data);
      case 'dataTransformation':
        return this.transformData(data);
      default:
        return data;
    }
  }
  
  processDataInMainThread(data) {
    // Simulate data processing
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          ...data,
          processed: true,
          timestamp: Date.now(),
          method: 'main_thread'
        });
      }, 100);
    });
  }
  
  performComplexCalculation(data) {
    // Simulate complex calculations
    return new Promise(resolve => {
      const result = data.map(item => ({
        ...item,
        calculated: item.value * Math.random(),
        timestamp: Date.now()
      }));
      
      setTimeout(() => resolve(result), 200);
    });
  }
  
  transformData(data) {
    // Simulate data transformation
    return new Promise(resolve => {
      const transformed = {
        original: data,
        transformed: data.map(item => ({
          ...item,
          transformed: true,
          processedAt: Date.now()
        })),
        metadata: {
          transformType: 'standard',
          timestamp: Date.now()
        }
      };
      
      setTimeout(() => resolve(transformed), 150);
    });
  }
  
  async processQueue() {
    if (this.activeWorkers >= this.maxWorkers || this.workerQueue.length === 0) {
      return;
    }
    
    // Sort queue by priority
    this.workerQueue.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    const request = this.workerQueue.shift();
    this.activeWorkers++;
    
    try {
      const worker = new Worker('/mcpDataWorker.js');
      this.workers.set(request.id, worker);
      
      worker.onmessage = (e) => {
        request.resolve(e.data);
        this.cleanupWorker(request.id);
      };
      
      worker.onerror = (error) => {
        request.reject(error);
        this.cleanupWorker(request.id);
      };
      
      worker.postMessage({
        operation: request.operation,
        data: request.data,
        id: request.id
      });
      
    } catch (error) {
      // Fallback to main thread processing
      try {
        const result = await this.processInMainThread(request.data, request.operation);
        request.resolve(result);
      } catch (fallbackError) {
        request.reject(fallbackError);
      }
      this.cleanupWorker(request.id);
    }
  }
  
  cleanupWorker(requestId) {
    const worker = this.workers.get(requestId);
    if (worker) {
      worker.terminate();
      this.workers.delete(requestId);
    }
    this.activeWorkers--;
    
    // Process next item in queue
    if (this.workerQueue.length > 0) {
      this.processQueue();
    }
  }
  
  removeRequest(requestId) {
    this.workerQueue = this.workerQueue.filter(req => req.id !== requestId);
  }
  
  getStatus() {
    return {
      activeWorkers: this.activeWorkers,
      maxWorkers: this.maxWorkers,
      queueLength: this.workerQueue.length,
      totalWorkers: this.workers.size
    };
  }
}

// Intelligent cache manager with TTL and priority
class CacheManager {
  constructor() {
    this.cache = new Map();
    this.accessCounts = new Map();
    this.priorities = new Map();
    this.ttls = new Map();
    this.cleanupInterval = null;
    this.startCleanup();
  }
  
  set(key, value, options = {}) {
    const {
      ttl = PERFORMANCE_CONFIG.CACHE.DEFAULT_TTL,
      priority = 'medium',
      maxSize = PERFORMANCE_CONFIG.CACHE.MAX_CACHE_SIZE
    } = options;
    
    // Check cache size and evict if necessary
    if (this.cache.size >= maxSize) {
      this.evictLowestPriority();
    }
    
    const now = Date.now();
    this.cache.set(key, value);
    this.accessCounts.set(key, 0);
    this.priorities.set(key, priority);
    this.ttls.set(key, now + ttl);
    
    return value;
  }
  
  get(key) {
    const value = this.cache.get(key);
    if (value) {
      const now = Date.now();
      const ttl = this.ttls.get(key);
      
      if (now > ttl) {
        // Expired, remove from cache
        this.delete(key);
        return null;
      }
      
      // Update access count
      const accessCount = this.accessCounts.get(key) || 0;
      this.accessCounts.set(key, accessCount + 1);
      
      return value;
    }
    
    return null;
  }
  
  delete(key) {
    this.cache.delete(key);
    this.accessCounts.delete(key);
    this.priorities.delete(key);
    this.ttls.delete(key);
  }
  
  evictLowestPriority() {
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    
    let lowestPriority = 'critical';
    let lowestKey = null;
    
    for (const [key, priority] of this.priorities) {
      if (priorityOrder[priority] < priorityOrder[lowestPriority]) {
        lowestPriority = priority;
        lowestKey = key;
      }
    }
    
    if (lowestKey) {
      this.delete(lowestKey);
    }
  }
  
  clear() {
    this.cache.clear();
    this.accessCounts.clear();
    this.priorities.clear();
    this.ttls.clear();
  }
  
  getStats() {
    const now = Date.now();
    let expiredCount = 0;
    let totalSize = 0;
    
    for (const [key, ttl] of this.ttls) {
      if (now > ttl) {
        expiredCount++;
      }
      totalSize += JSON.stringify(this.cache.get(key)).length;
    }
    
    return {
      size: this.cache.size,
      expiredCount,
      totalSize: Math.round(totalSize / 1024), // KB
      priorities: Object.fromEntries(
        Array.from(this.priorities.values()).reduce((acc, priority) => {
          acc[priority] = (acc[priority] || 0) + 1;
          return acc;
        }, {})
      )
    };
  }
  
  startCleanup() {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, ttl] of this.ttls) {
        if (now > ttl) {
          this.delete(key);
        }
      }
    }, PERFORMANCE_CONFIG.CACHE.CLEANUP_INTERVAL);
  }
  
  stopCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Request batching manager
class BatchManager {
  constructor() {
    this.batches = new Map();
    this.batchTimers = new Map();
    this.processingQueue = new Map();
    this.retryAttempts = new Map();
  }
  
  addToBatch(batchKey, request, priority = 'medium') {
    if (!this.batches.has(batchKey)) {
      this.batches.set(batchKey, []);
      this.batchTimers.set(batchKey, null);
    }
    
    const batch = this.batches.get(batchKey);
    batch.push({ ...request, priority, timestamp: Date.now() });
    
    // Sort by priority
    batch.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    // Start batch timer
    if (!this.batchTimers.get(batchKey)) {
      const timer = setTimeout(() => {
        this.processBatch(batchKey);
      }, PERFORMANCE_CONFIG.BATCHING.BATCH_TIMEOUT);
      
      this.batchTimers.set(batchKey, timer);
    }
    
    // Process immediately if batch is full
    if (batch.length >= PERFORMANCE_CONFIG.BATCHING.MAX_BATCH_SIZE) {
      this.processBatch(batchKey);
    }
  }
  
  async processBatch(batchKey) {
    const batch = this.batches.get(batchKey);
    if (!batch || batch.length === 0) return;
    
    // Clear timer
    const timer = this.batchTimers.get(batchKey);
    if (timer) {
      clearTimeout(timer);
      this.batchTimers.delete(batchKey);
    }
    
    // Move to processing queue
    this.processingQueue.set(batchKey, batch);
    this.batches.delete(batchKey);
    
    try {
      // Process batch requests
      const results = await this.executeBatch(batch);
      
      // Resolve all promises
      batch.forEach((request, index) => {
        if (request.resolve) {
          request.resolve(results[index]);
        }
      });
      
    } catch (error) {
      // Handle batch failure
      batch.forEach(request => {
        if (request.reject) {
          request.reject(error);
        }
      });
      
      // Retry logic
      this.handleBatchRetry(batchKey, batch, error);
    }
    
    this.processingQueue.delete(batchKey);
  }
  
  async executeBatch(batch) {
    // Simulate batch processing
    return Promise.all(
      batch.map(async (request) => {
        // Simulate individual request processing
        await new Promise(resolve => setTimeout(resolve, 50));
        return {
          id: request.id,
          result: `Processed ${request.type}`,
          timestamp: Date.now(),
          batchSize: batch.length
        };
      })
    );
  }
  
  handleBatchRetry(batchKey, batch, error) {
    const retryCount = this.retryAttempts.get(batchKey) || 0;
    
    if (retryCount < PERFORMANCE_CONFIG.BATCHING.RETRY_ATTEMPTS) {
      this.retryAttempts.set(batchKey, retryCount + 1);
      
      // Retry with exponential backoff
      setTimeout(() => {
        this.addToBatch(batchKey, ...batch);
      }, Math.pow(2, retryCount) * 1000);
    }
  }
  
  getStatus() {
    return {
      batches: this.batches.size,
      processing: this.processingQueue.size,
      totalPending: Array.from(this.batches.values()).reduce((sum, batch) => sum + batch.length, 0),
      totalProcessing: Array.from(this.processingQueue.values()).reduce((sum, batch) => sum + batch.length, 0)
    };
  }
}

// Main performance optimization hook
export const usePerformanceOptimization = (options = {}) => {
  const analytics = useAnalytics('usePerformanceOptimization');
  const { trackPerformance } = useMCPContext();
  const { mutate } = useSWRConfig();
  
  const {
    enableBatching = true,
    enableCaching = true,
    enableWorkers = true,
    enableMonitoring = true,
    enableAdaptiveDebouncing = true,
    onBatchComplete = null,
    onPerformanceAlert = null
  } = options;
  
  // Initialize managers
  const workerManager = useMemo(() => new WorkerManager(), []);
  const cacheManager = useMemo(() => new CacheManager(), []);
  const batchManager = useMemo(() => new BatchManager(), []);
  
  // Performance metrics
  const [metrics, setMetrics] = useState({
    responseTimes: [],
    cacheHitRate: 0,
    batchEfficiency: 0,
    workerUtilization: 0,
    memoryUsage: 0,
    lastUpdated: Date.now()
  });
  
  // Performance monitoring
  useEffect(() => {
    if (!enableMonitoring) return;
    
    const interval = setInterval(() => {
      updateMetrics();
    }, PERFORMANCE_CONFIG.MONITORING.METRICS_WINDOW);
    
    return () => clearInterval(interval);
  }, [enableMonitoring]);
  
  // Update performance metrics
  const updateMetrics = useCallback(() => {
    const now = Date.now();
    const cacheStats = cacheManager.getStats();
    const batchStats = batchManager.getStatus();
    const workerStats = workerManager.getStatus();
    
    // Calculate cache hit rate
    const totalRequests = metrics.responseTimes.length;
    const cacheHits = cacheStats.size;
    const cacheHitRate = totalRequests > 0 ? cacheHits / totalRequests : 0;
    
    // Calculate batch efficiency
    const batchEfficiency = batchStats.totalPending > 0 
      ? (batchStats.totalPending - batchStats.processing) / batchStats.totalPending 
      : 1;
    
    // Calculate worker utilization
    const workerUtilization = workerStats.maxWorkers > 0 
      ? workerStats.activeWorkers / workerStats.maxWorkers 
      : 0;
    
    // Memory usage (simulated)
    const memoryUsage = Math.random() * 100; // MB
    
    const newMetrics = {
      responseTimes: metrics.responseTimes.slice(-100), // Keep last 100
      cacheHitRate,
      batchEfficiency,
      workerUtilization,
      memoryUsage,
      lastUpdated: now
    };
    
    setMetrics(newMetrics);
    
    // Check for performance alerts
    checkPerformanceAlerts(newMetrics);
  }, [metrics, cacheManager, batchManager, workerManager]);
  
  // Check for performance alerts
  const checkPerformanceAlerts = useCallback((currentMetrics) => {
    const { ALERT_THRESHOLDS } = PERFORMANCE_CONFIG.MONITORING;
    
    if (currentMetrics.cacheHitRate < ALERT_THRESHOLDS.CACHE_HIT_RATE) {
      onPerformanceAlert?.({
        type: 'cache_hit_rate_low',
        value: currentMetrics.cacheHitRate,
        threshold: ALERT_THRESHOLDS.CACHE_HIT_RATE
      });
    }
    
    if (currentMetrics.memoryUsage > ALERT_THRESHOLDS.MEMORY_USAGE) {
      onPerformanceAlert?.({
        type: 'memory_usage_high',
        value: currentMetrics.memoryUsage,
        threshold: ALERT_THRESHOLDS.MEMORY_USAGE
      });
    }
  }, [onPerformanceAlert]);
  
  // Debounced MCP query hook
  const useDebouncedMCPQuery = useCallback((query, context, delay = PERFORMANCE_CONFIG.DEBOUNCE.DEFAULT_DELAY) => {
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [adaptiveDelay, setAdaptiveDelay] = useState(delay);
    
    const { data, error } = useSWR(
      debouncedQuery ? ['/mcp/search', debouncedQuery, context] : null,
      async ([, q, ctx]) => {
        const start = performance.now();
        
        try {
          // Check cache first
          if (enableCaching) {
            const cached = cacheManager.get(`search:${q}`);
            if (cached) {
              trackPerformance('search_cache_hit', performance.now() - start, 'success');
              return cached;
            }
          }
          
          // Execute search
          const res = await mcpClient.search(q, ctx);
          const duration = performance.now() - start;
          
          // Track performance
          trackPerformance('search', duration, 'success');
          
          // Cache result
          if (enableCaching) {
            cacheManager.set(`search:${q}`, res, { 
              ttl: PERFORMANCE_CONFIG.CACHE.DEFAULT_TTL,
              priority: 'medium'
            });
          }
          
          // Adaptive debouncing
          if (enableAdaptiveDebouncing && duration > PERFORMANCE_CONFIG.DEBOUNCE.ADAPTIVE_THRESHOLD) {
            setAdaptiveDelay(prev => Math.min(prev * 1.2, PERFORMANCE_CONFIG.DEBOUNCE.MAX_DELAY));
          }
          
          return res;
          
        } catch (error) {
          const duration = performance.now() - start;
          trackPerformance('search', duration, 'error');
          throw error;
        }
      }
    );
    
    useEffect(() => {
      const timer = setTimeout(() => {
        setDebouncedQuery(query);
      }, adaptiveDelay);
      
      return () => clearTimeout(timer);
    }, [query, adaptiveDelay]);
    
    return { data, error, adaptiveDelay };
  }, [enableCaching, enableAdaptiveDebouncing, trackPerformance, cacheManager]);
  
  // Web Worker data processor hook
  const useMCPDataProcessor = useCallback((rawData, operation = 'dataProcessing', options = {}) => {
    const [processed, setProcessed] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    
    useEffect(() => {
      if (!rawData || !enableWorkers) return;
      
      setIsProcessing(true);
      setError(null);
      
      workerManager.processData(rawData, operation, options)
        .then(result => {
          setProcessed(result);
          setIsProcessing(false);
          
          analytics.trackComponent('usePerformanceOptimization', 'worker_processing_success', {
            operation,
            dataSize: JSON.stringify(rawData).length
          });
        })
        .catch(err => {
          setError(err);
          setIsProcessing(false);
          
          analytics.trackComponent('usePerformanceOptimization', 'worker_processing_error', {
            operation,
            error: err.message
          });
        });
    }, [rawData, operation, options, enableWorkers, analytics]);
    
    return { processed, isProcessing, error };
  }, [enableWorkers, analytics]);
  
  // Batch request hook
  const useBatchRequest = useCallback((batchKey, requests, options = {}) => {
    const [results, setResults] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const executeBatch = useCallback(async () => {
      if (!enableBatching) {
        // Execute requests individually
        const individualResults = await Promise.all(
          requests.map(req => req.execute())
        );
        setResults(individualResults);
        return;
      }
      
      setIsProcessing(true);
      
      // Add to batch manager
      const batchPromises = requests.map(request => 
        new Promise((resolve, reject) => {
          batchManager.addToBatch(batchKey, {
            ...request,
            resolve,
            reject
          }, request.priority || 'medium');
        })
      );
      
      try {
        const batchResults = await Promise.all(batchPromises);
        setResults(batchResults);
        
        onBatchComplete?.({
          batchKey,
          requestCount: requests.length,
          successCount: batchResults.filter(r => r).length
        });
        
      } catch (error) {
        console.error('Batch execution failed:', error);
      } finally {
        setIsProcessing(false);
      }
    }, [batchKey, requests, enableBatching, onBatchComplete]);
    
    useEffect(() => {
      if (requests.length > 0) {
        executeBatch();
      }
    }, [executeBatch]);
    
    return { results, isProcessing, executeBatch };
  }, [enableBatching, onBatchComplete]);
  
  // Preload data hook
  const preloadData = useCallback(async (endpoints, context = {}) => {
    const preloadPromises = endpoints.map(endpoint => 
      new Promise(async (resolve) => {
        try {
          const start = performance.now();
          const data = await mcpClient.get(endpoint, context);
          const duration = performance.now() - start;
          
          // Cache preloaded data
          if (enableCaching) {
            cacheManager.set(endpoint, data, { 
              ttl: PERFORMANCE_CONFIG.CACHE.DEFAULT_TTL,
              priority: 'high'
            });
          }
          
          trackPerformance('preload', duration, 'success');
          resolve({ endpoint, data, duration });
          
        } catch (error) {
          resolve({ endpoint, error: error.message });
        }
      })
    );
    
    return Promise.all(preloadPromises);
  }, [enableCaching, trackPerformance, cacheManager]);
  
  // Utility functions
  const clearCache = useCallback(() => {
    cacheManager.clear();
    analytics.trackComponent('usePerformanceOptimization', 'cache_cleared');
  }, [cacheManager, analytics]);
  
  const clearQueues = useCallback(() => {
    // Clear batch queues
    batchManager.batches.clear();
    batchManager.processingQueue.clear();
    
    // Clear worker queue
    workerManager.workerQueue = [];
    
    analytics.trackComponent('usePerformanceOptimization', 'queues_cleared');
  }, [batchManager, workerManager, analytics]);
  
  const resetMetrics = useCallback(() => {
    setMetrics({
      responseTimes: [],
      cacheHitRate: 0,
      batchEfficiency: 0,
      workerUtilization: 0,
      memoryUsage: 0,
      lastUpdated: Date.now()
    });
    
    analytics.trackComponent('usePerformanceOptimization', 'metrics_reset');
  }, [analytics]);
  
  const getPerformanceMetrics = useCallback(() => {
    const responseTimes = metrics.responseTimes;
    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
      : 0;
    
    return {
      averageResponseTime,
      cacheHitRate: metrics.cacheHitRate,
      batchEfficiency: metrics.batchEfficiency,
      workerUtilization: metrics.workerUtilization,
      memoryUsage: metrics.memoryUsage,
      lastUpdated: metrics.lastUpdated
    };
  }, [metrics]);
  
  const getQueueStatus = useCallback(() => {
    return {
      requestQueue: batchManager.getStatus(),
      processingQueue: batchManager.getStatus(),
      cache: cacheManager.getStats(),
      workers: workerManager.getStatus()
    };
  }, [batchManager, cacheManager, workerManager]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cacheManager.stopCleanup();
    };
  }, [cacheManager]);
  
  return {
    // Hooks
    useDebouncedMCPQuery,
    useMCPDataProcessor,
    useBatchRequest,
    
    // Functions
    preloadData,
    clearCache,
    clearQueues,
    resetMetrics,
    getPerformanceMetrics,
    getQueueStatus,
    
    // Managers (for advanced usage)
    workerManager,
    cacheManager,
    batchManager
  };
};

export default usePerformanceOptimization;
