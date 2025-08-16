class AdvancedCache {
  constructor() {
    this.caches = new Map();
    this.memoryCache = new Map();
    this.indexedDBCache = null;
    this.serviceWorkerCache = null;
    this.cacheConfig = {
      defaultTTL: 5 * 60 * 1000, // 5 minutes
      maxMemorySize: 50 * 1024 * 1024, // 50MB
      maxMemoryItems: 1000,
      enableIndexedDB: true,
      enableServiceWorker: false,
      compression: false,
    };
    
    this.init();
  }

  async init() {
    try {
      if (this.cacheConfig.enableIndexedDB && 'indexedDB' in window) {
        await this.initIndexedDB();
      }
      
      if (this.cacheConfig.enableServiceWorker && 'serviceWorker' in navigator) {
        await this.initServiceWorker();
      }
      
      console.log('🚀 Advanced cache initialized');
    } catch (error) {
      console.warn('Cache initialization failed:', error);
    }
  }

  async initIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('AdvancedCache', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.indexedDBCache = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('cache')) {
          const store = db.createObjectStore('cache', { keyPath: 'key' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('ttl', 'ttl', { unique: false });
        }
      };
    });
  }

  async initServiceWorker() {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      this.serviceWorkerCache = registration;
      console.log('Service Worker registered:', registration);
    } catch (error) {
      console.warn('Service Worker registration failed:', error);
    }
  }

  // Set cache item with multiple strategies
  async set(key, value, options = {}) {
    const config = {
      ttl: this.cacheConfig.defaultTTL,
      strategy: 'memory', // memory, indexeddb, serviceworker, all
      compress: this.cacheConfig.compression,
      tags: [],
      ...options,
    };

    const cacheItem = {
      key,
      value: config.compress ? await this.compress(value) : value,
      timestamp: Date.now(),
      ttl: config.ttl,
      tags: config.tags,
      size: this.calculateSize(value),
      strategy: config.strategy,
    };

    try {
      // Memory cache (always)
      this.setMemoryCache(key, cacheItem);
      
      // IndexedDB cache
      if (config.strategy === 'all' || config.strategy === 'indexeddb') {
        if (this.indexedDBCache) {
          await this.setIndexedDBCache(key, cacheItem);
        }
      }
      
      // Service Worker cache
      if (config.strategy === 'all' || config.strategy === 'serviceworker') {
        if (this.serviceWorkerCache) {
          await this.setServiceWorkerCache(key, cacheItem);
        }
      }
      
      this.emit('cache-set', { key, strategy: config.strategy });
      return true;
    } catch (error) {
      console.warn('Cache set failed:', error);
      return false;
    }
  }

  // Get cache item with fallback strategies
  async get(key, options = {}) {
    const config = {
      strategy: 'memory', // memory, indexeddb, serviceworker, all
      ...options,
    };

    try {
      // Try memory cache first
      let item = this.getMemoryCache(key);
      
      if (!item && (config.strategy === 'all' || config.strategy === 'indexeddb')) {
        item = await this.getIndexedDBCache(key);
        if (item) {
          // Update memory cache
          this.setMemoryCache(key, item);
        }
      }
      
      if (!item && (config.strategy === 'all' || config.strategy === 'serviceworker')) {
        item = await this.getServiceWorkerCache(key);
        if (item) {
          // Update memory cache
          this.setMemoryCache(key, item);
        }
      }
      
      if (item && !this.isExpired(item)) {
        this.emit('cache-hit', { key, strategy: config.strategy });
        return item.value;
      }
      
      this.emit('cache-miss', { key, strategy: config.strategy });
      return null;
    } catch (error) {
      console.warn('Cache get failed:', error);
      return null;
    }
  }

  // Delete cache item
  async delete(key) {
    try {
      this.memoryCache.delete(key);
      
      if (this.indexedDBCache) {
        await this.deleteIndexedDBCache(key);
      }
      
      if (this.serviceWorkerCache) {
        await this.deleteServiceWorkerCache(key);
      }
      
      this.emit('cache-delete', { key });
      return true;
    } catch (error) {
      console.warn('Cache delete failed:', error);
      return false;
    }
  }

  // Clear cache by tags
  async clearByTags(tags) {
    try {
      const keysToDelete = [];
      
      // Find keys with matching tags
      for (const [key, item] of this.memoryCache) {
        if (item.tags && item.tags.some(tag => tags.includes(tag))) {
          keysToDelete.push(key);
        }
      }
      
      // Delete items
      for (const key of keysToDelete) {
        await this.delete(key);
      }
      
      this.emit('cache-clear-tags', { tags, count: keysToDelete.length });
      return keysToDelete.length;
    } catch (error) {
      console.warn('Cache clear by tags failed:', error);
      return 0;
    }
  }

  // Clear expired items
  async clearExpired() {
    try {
      const keysToDelete = [];
      const now = Date.now();
      
      for (const [key, item] of this.memoryCache) {
        if (this.isExpired(item)) {
          keysToDelete.push(key);
        }
      }
      
      for (const key of keysToDelete) {
        await this.delete(key);
      }
      
      this.emit('cache-clear-expired', { count: keysToDelete.length });
      return keysToDelete.length;
    } catch (error) {
      console.warn('Cache clear expired failed:', error);
      return 0;
    }
  }

  // Clear all cache
  async clear() {
    try {
      this.memoryCache.clear();
      
      if (this.indexedDBCache) {
        await this.clearIndexedDBCache();
      }
      
      if (this.serviceWorkerCache) {
        await this.clearServiceWorkerCache();
      }
      
      this.emit('cache-clear');
      return true;
    } catch (error) {
      console.warn('Cache clear failed:', error);
      return false;
    }
  }

  // Memory cache operations
  setMemoryCache(key, item) {
    // Check memory limits
    if (this.memoryCache.size >= this.cacheConfig.maxMemoryItems) {
      this.evictOldestMemoryItem();
    }
    
    this.memoryCache.set(key, item);
  }

  getMemoryCache(key) {
    return this.memoryCache.get(key);
  }

  evictOldestMemoryItem() {
    let oldestKey = null;
    let oldestTimestamp = Date.now();
    
    for (const [key, item] of this.memoryCache) {
      if (item.timestamp < oldestTimestamp) {
        oldestTimestamp = item.timestamp;
        oldestKey = key;
      }
    }
    
    if (oldestKey) {
      this.memoryCache.delete(oldestKey);
    }
  }

  // IndexedDB cache operations
  async setIndexedDBCache(key, item) {
    if (!this.indexedDBCache) return;
    
    const transaction = this.indexedDBCache.transaction(['cache'], 'readwrite');
    const store = transaction.objectStore('cache');
    await store.put(item);
  }

  async getIndexedDBCache(key) {
    if (!this.indexedDBCache) return null;
    
    const transaction = this.indexedDBCache.transaction(['cache'], 'readonly');
    const store = transaction.objectStore('cache');
    const request = store.get(key);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteIndexedDBCache(key) {
    if (!this.indexedDBCache) return;
    
    const transaction = this.indexedDBCache.transaction(['cache'], 'readwrite');
    const store = transaction.objectStore('cache');
    await store.delete(key);
  }

  async clearIndexedDBCache() {
    if (!this.indexedDBCache) return;
    
    const transaction = this.indexedDBCache.transaction(['cache'], 'readwrite');
    const store = transaction.objectStore('cache');
    await store.clear();
  }

  // Service Worker cache operations
  async setServiceWorkerCache(key, item) {
    if (!this.serviceWorkerCache) return;
    
    const cache = await caches.open('advanced-cache');
    const response = new Response(JSON.stringify(item));
    await cache.put(`/cache/${key}`, response);
  }

  async getServiceWorkerCache(key) {
    if (!this.serviceWorkerCache) return null;
    
    try {
      const cache = await caches.open('advanced-cache');
      const response = await cache.match(`/cache/${key}`);
      if (response) {
        const data = await response.json();
        return data;
      }
    } catch (error) {
      console.warn('Service Worker cache get failed:', error);
    }
    return null;
  }

  async deleteServiceWorkerCache(key) {
    if (!this.serviceWorkerCache) return;
    
    try {
      const cache = await caches.open('advanced-cache');
      await cache.delete(`/cache/${key}`);
    } catch (error) {
      console.warn('Service Worker cache delete failed:', error);
    }
  }

  async clearServiceWorkerCache() {
    if (!this.serviceWorkerCache) return;
    
    try {
      const cache = await caches.open('advanced-cache');
      await cache.keys().then(keys => {
        return Promise.all(keys.map(key => cache.delete(key)));
      });
    } catch (error) {
      console.warn('Service Worker cache clear failed:', error);
    }
  }

  // Utility methods
  isExpired(item) {
    return Date.now() - item.timestamp > item.ttl;
  }

  calculateSize(value) {
    try {
      return new Blob([JSON.stringify(value)]).size;
    } catch (error) {
      return 0;
    }
  }

  async compress(value) {
    // Simple compression - in production, use a proper compression library
    return value;
  }

  // Cache statistics
  getStats() {
    const memoryStats = {
      size: this.memoryCache.size,
      maxSize: this.cacheConfig.maxMemoryItems,
      usage: (this.memoryCache.size / this.cacheConfig.maxMemoryItems) * 100,
    };

    return {
      memory: memoryStats,
      indexedDB: this.indexedDBCache ? 'enabled' : 'disabled',
      serviceWorker: this.serviceWorkerCache ? 'enabled' : 'disabled',
      config: this.cacheConfig,
    };
  }

  // Event emitter methods
  emit(event, data) {
    // Simple event emission - in production, use a proper event emitter
    if (this.on && this.on[event]) {
      this.on[event].forEach(callback => callback(data));
    }
  }

  on(event, callback) {
    if (!this.on) this.on = {};
    if (!this.on[event]) this.on[event] = [];
    this.on[event].push(callback);
  }

  off(event, callback) {
    if (this.on && this.on[event]) {
      this.on[event] = this.on[event].filter(cb => cb !== callback);
    }
  }
}

// Create singleton instance
const advancedCache = new AdvancedCache();

export default advancedCache;
