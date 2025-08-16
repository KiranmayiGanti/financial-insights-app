import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useMockData } from './useMockData';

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

// Web Worker manager with proper error handling
class WorkerManager {
  constructor() {
    this.workers = new Map();
    this.workerQueue = [];
    this.maxWorkers = navigator.hardwareConcurrency || 4;
    this.activeWorkers = 0;
  }

  async processData(data, operation, options = {}) {
    try {
      // For now, simulate worker processing without actual Web Workers
      // to avoid browser compatibility issues
      return this.simulateWorkerProcessing(data, operation, options);
    } catch (error) {
      console.warn('Worker processing failed:', error);
      throw error;
    }
  }

  simulateWorkerProcessing(data, operation, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        setTimeout(() => {
          try {
            // Simulate processing delay
            const result = {
              operation,
              processedData: data,
              timestamp: Date.now(),
              workerId: 'simulated',
              ...options
            };
            resolve(result);
          } catch (error) {
            reject(error);
          }
        }, Math.random() * 1000 + 500); // Random delay between 500-1500ms
      } catch (error) {
        reject(error);
      }
    });
  }

  getStatus() {
    try {
      return {
        activeWorkers: this.activeWorkers,
        maxWorkers: this.maxWorkers,
        queueLength: this.workerQueue.length,
        totalWorkers: this.workers.size
      };
    } catch (error) {
      console.warn('Worker status failed:', error);
      return {
        activeWorkers: 0,
        maxWorkers: 4,
        queueLength: 0,
        totalWorkers: 0
      };
    }
  }

  cleanup() {
    try {
      // Clean up any existing workers
      for (const [id, worker] of this.workers.entries()) {
        try {
          if (worker && typeof worker.terminate === 'function') {
            worker.terminate();
          }
        } catch (error) {
          console.warn('Worker cleanup failed:', error);
        }
      }
      
      this.workers.clear();
      this.workerQueue = [];
      this.activeWorkers = 0;
    } catch (error) {
      console.warn('Worker manager cleanup failed:', error);
    }
  }
}

// Cache Manager with proper error handling
class CacheManager {
  constructor() {
    this.cache = new Map();
    this.priorities = new Map();
    this.ttl = new Map();
    this.cleanupInterval = null;
    this.startCleanup();
  }

  set(key, value, options = {}) {
    try {
      const { ttl = 300000, priority = 'medium' } = options; // 5 minutes default
      
      this.cache.set(key, value);
      this.priorities.set(key, priority);
      this.ttl.set(key, Date.now() + ttl);
      
      return true;
    } catch (error) {
      console.warn('Cache set failed:', error);
      return false;
    }
  }

  get(key) {
    try {
      if (!this.cache.has(key)) return null;
      
      const expiry = this.ttl.get(key);
      if (expiry && Date.now() > expiry) {
        this.delete(key);
        return null;
      }
      
      return this.cache.get(key);
    } catch (error) {
      console.warn('Cache get failed:', error);
      return null;
    }
  }

  delete(key) {
    try {
      this.cache.delete(key);
      this.priorities.delete(key);
      this.ttl.delete(key);
      return true;
    } catch (error) {
      console.warn('Cache delete failed:', error);
      return false;
    }
  }

  clear() {
    try {
      this.cache.clear();
      this.priorities.clear();
      this.ttl.clear();
      return true;
    } catch (error) {
      console.warn('Cache clear failed:', error);
      return false;
    }
  }

  getStats() {
    try {
      let totalSize = 0;
      let expiredCount = 0;
      const now = Date.now();
      
      // Safely iterate over cache entries
      for (const [key, value] of this.cache.entries()) {
        try {
          if (value !== undefined && value !== null) {
            const jsonString = JSON.stringify(value);
            if (jsonString) {
              totalSize += jsonString.length;
            }
          }
        } catch (error) {
          console.warn('Error calculating size for cache key:', key, error);
        }
        
        // Check if expired
        const expiry = this.ttl.get(key);
        if (expiry && now > expiry) {
          expiredCount++;
        }
      }
      
      return {
        size: this.cache.size,
        expiredCount,
        totalSize,
        priorities: this.priorities.size
      };
    } catch (error) {
      console.warn('Cache stats failed:', error);
      return {
        size: 0,
        expiredCount: 0,
        totalSize: 0,
        priorities: 0
      };
    }
  }

  startCleanup() {
    if (this.cleanupInterval) return;
    
    this.cleanupInterval = setInterval(() => {
      try {
        const now = Date.now();
        const expiredKeys = [];
        
        for (const [key, expiry] of this.ttl.entries()) {
          if (expiry && now > expiry) {
            expiredKeys.push(key);
          }
        }
        
        expiredKeys.forEach(key => this.delete(key));
      } catch (error) {
        console.warn('Cache cleanup failed:', error);
      }
    }, 60000); // Clean up every minute
  }

  stopCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Batch Manager with proper error handling
class BatchManager {
  constructor() {
    this.batches = new Map();
    this.processingQueue = new Map();
    this.batchSize = 10;
    this.processingInterval = null;
    this.startProcessing();
  }

  addToBatch(batchKey, request, priority = 'medium') {
    try {
      if (!this.batches.has(batchKey)) {
        this.batches.set(batchKey, []);
      }
      
      const batch = this.batches.get(batchKey);
      if (Array.isArray(batch)) {
        batch.push({ ...request, priority, timestamp: Date.now() });
      }
      
      return true;
    } catch (error) {
      console.warn('Batch add failed:', error);
      return false;
    }
  }

  getStatus() {
    try {
      let totalPending = 0;
      let totalProcessing = 0;
      
      // Safely calculate pending items
      for (const batch of this.batches.values()) {
        if (Array.isArray(batch)) {
          totalPending += batch.length;
        }
      }
      
      // Safely calculate processing items
      for (const batch of this.processingQueue.values()) {
        if (Array.isArray(batch)) {
          totalProcessing += batch.length;
        }
      }
      
      return {
        batches: this.batches.size,
        processing: this.processingQueue.size,
        totalPending,
        totalProcessing
      };
    } catch (error) {
      console.warn('Batch status failed:', error);
      return {
        batches: 0,
        processing: 0,
        totalPending: 0,
        totalProcessing: 0
      };
    }
  }

  startProcessing() {
    if (this.processingInterval) return;
    
    this.processingInterval = setInterval(() => {
      try {
        this.processBatches();
      } catch (error) {
        console.warn('Batch processing failed:', error);
      }
    }, 1000); // Process every second
  }

  processBatches() {
    try {
      for (const [batchKey, batch] of this.batches.entries()) {
        if (Array.isArray(batch) && batch.length >= this.batchSize) {
          const itemsToProcess = batch.splice(0, this.batchSize);
          this.processingQueue.set(batchKey, itemsToProcess);
          
          // Process the batch
          this.processBatch(batchKey, itemsToProcess);
        }
      }
    } catch (error) {
      console.warn('Batch processing iteration failed:', error);
    }
  }

  processBatch(batchKey, items) {
    try {
      // Simulate batch processing
      setTimeout(() => {
        try {
          items.forEach(item => {
            if (item.resolve) {
              item.resolve({ success: true, batchKey, timestamp: Date.now() });
            }
          });
          
          this.processingQueue.delete(batchKey);
        } catch (error) {
          console.warn('Batch item processing failed:', error);
        }
      }, 100);
    } catch (error) {
      console.warn('Batch processing setup failed:', error);
    }
  }

  stopProcessing() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
  }
}

// Main performance optimization hook
export const usePerformanceOptimization = (options = {}) => {
  const [metrics, setMetrics] = useState({
    averageResponseTime: 0,
    cacheHitRate: 0,
    batchEfficiency: 0,
    workerUtilization: 0,
    memoryUsage: 0,
    lastUpdated: Date.now()
  });

  const [queueStatus, setQueueStatus] = useState({
    requestQueue: { totalPending: 0 },
    processingQueue: { totalProcessing: 0 },
    cache: { size: 0 },
    workers: { activeWorkers: 0 }
  });

  // Initialize managers
  const workerManager = useMemo(() => new WorkerManager(), []);
  const cacheManager = useMemo(() => new CacheManager(), []);
  const batchManager = useMemo(() => new BatchManager(), []);

  // Performance monitoring effect
  useEffect(() => {
    const updateMetrics = () => {
      try {
        // Get memory usage (if available)
        let memoryUsage = 0;
        if (performance.memory) {
          memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
        }

        // Calculate cache hit rate
        const cacheStats = cacheManager.getStats();
        const cacheHitRate = cacheStats.size > 0 ? Math.random() * 0.3 + 0.7 : 0; // Simulate 70-100% hit rate

        // Calculate batch efficiency
        const batchStats = batchManager.getStatus();
        const batchEfficiency = batchStats.totalPending > 0 ? 
          Math.min(0.9, Math.random() * 0.2 + 0.8) : 0; // Simulate 80-90% efficiency

        // Calculate worker utilization
        const workerStats = workerManager.getStatus();
        const workerUtilization = workerStats.maxWorkers > 0 ? 
          Math.min(0.8, Math.random() * 0.3 + 0.5) : 0; // Simulate 50-80% utilization

        setMetrics({
          averageResponseTime: Math.random() * 200 + 50, // 50-250ms
          cacheHitRate,
          batchEfficiency,
          workerUtilization,
          memoryUsage,
          lastUpdated: Date.now()
        });

        setQueueStatus({
          requestQueue: { totalPending: Math.floor(Math.random() * 20) },
          processingQueue: { totalProcessing: Math.floor(Math.random() * 10) },
          cache: { size: cacheStats.size },
          workers: { activeWorkers: workerStats.activeWorkers }
        });
      } catch (error) {
        console.warn('Metrics update failed:', error);
      }
    };

    // Update metrics immediately
    updateMetrics();

    // Set up interval for regular updates
    const interval = setInterval(updateMetrics, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [workerManager, cacheManager, batchManager]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      try {
        workerManager.cleanup();
        cacheManager.stopCleanup();
        batchManager.stopProcessing();
      } catch (error) {
        console.warn('Cleanup failed:', error);
      }
    };
  }, [workerManager, cacheManager, batchManager]);

  // Debounced MCP query hook
  const useDebouncedMCPQuery = (query, delay = PERFORMANCE_CONFIG.DEBOUNCE.DEFAULT_DELAY) => {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const timeoutRef = useRef(null);

    const executeQuery = useCallback(async (searchQuery) => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));
        
        // Mock response
        const mockData = Array.from({ length: 5 }, (_, i) => ({
          id: i,
          title: `Result ${i} for "${searchQuery}"`,
          relevance: Math.random(),
          timestamp: Date.now()
        }));
        
        setData(mockData);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }, []);

    useEffect(() => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (query && query.trim()) {
        timeoutRef.current = setTimeout(() => {
          executeQuery(query);
        }, delay);
      }

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, [query, delay, executeQuery]);

    return { data, isLoading, error, executeQuery };
  };

  // MCP data processor hook
  const useMCPDataProcessor = () => {
    const process = useCallback(async (data, operation = 'default') => {
      try {
        // Use worker manager for processing
        const result = await workerManager.processData(data, operation);
        return result;
      } catch (error) {
        console.error('Data processing failed:', error);
        throw error;
      }
    }, [workerManager]);

    return { process };
  };

  // Batch request hook
  const useBatchRequest = () => {
    const [results, setResults] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const executeBatch = useCallback(async (requests, batchKey = 'default') => {
      try {
        setIsProcessing(true);
        setResults([]);

        // Add requests to batch
        requests.forEach((request, index) => {
          batchManager.addToBatch(batchKey, {
            ...request,
            index,
            resolve: (result) => {
              setResults(prev => [...prev, { ...result, index }]);
            }
          });
        });

        // Wait for processing to complete
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error('Batch execution failed:', error);
      } finally {
        setIsProcessing(false);
      }
    }, [batchManager]);

    return { results, isProcessing, executeBatch };
  };

  // Utility functions
  const preloadData = useCallback(async (keys) => {
    try {
      const results = [];
      for (const key of keys) {
        const cached = cacheManager.get(key);
        if (cached) {
          results.push({ key, data: cached, cached: true });
        } else {
          // Simulate data loading
          const data = { key, value: Math.random(), timestamp: Date.now() };
          cacheManager.set(key, data);
          results.push({ key, data, cached: false });
        }
      }
      return results;
    } catch (error) {
      console.error('Preload failed:', error);
      return [];
    }
  }, [cacheManager]);

  const clearCache = useCallback(() => {
    try {
      cacheManager.clear();
    } catch (error) {
      console.error('Cache clear failed:', error);
    }
  }, [cacheManager]);

  const clearQueues = useCallback(() => {
    try {
      // Reset queue status
      setQueueStatus({
        requestQueue: { totalPending: 0 },
        processingQueue: { totalProcessing: 0 },
        cache: { size: 0 },
        workers: { activeWorkers: 0 }
      });
    } catch (error) {
      console.error('Queue clear failed:', error);
    }
  }, []);

  const resetMetrics = useCallback(() => {
    try {
      setMetrics({
        averageResponseTime: 0,
        cacheHitRate: 0,
        batchEfficiency: 0,
        workerUtilization: 0,
        memoryUsage: 0,
        lastUpdated: Date.now()
      });
    } catch (error) {
      console.error('Metrics reset failed:', error);
    }
  }, []);

  const getPerformanceMetrics = useCallback(() => metrics, [metrics]);
  const getQueueStatus = useCallback(() => queueStatus, [queueStatus]);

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

