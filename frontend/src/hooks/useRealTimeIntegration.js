import { useEffect, useRef, useCallback, useMemo } from 'react';
import { useSWR, mutate } from 'swr';
import { useMCPContext } from '../contexts/MCPContext';
import { useMCPError } from '../contexts/MCPErrorContext';
import { useAnalytics } from './useAnalytics';
import { useMarketStream } from './useMarketStream';

// Real-time integration configuration
const REALTIME_CONFIG = {
  // WebSocket configuration
  WS: {
    RECONNECT_INTERVAL: 3000,
    MAX_RECONNECT_ATTEMPTS: 5,
    HEARTBEAT_INTERVAL: 30000,
    CONNECTION_TIMEOUT: 10000
  },
  
  // Data synchronization
  SYNC: {
    DEBOUNCE_DELAY: 100,
    BATCH_SIZE: 50,
    MAX_QUEUE_SIZE: 1000,
    FLUSH_INTERVAL: 1000
  },
  
  // Cache management
  CACHE: {
    STALE_TIME: 30000, // 30 seconds
    REFRESH_INTERVAL: 60000, // 1 minute
    MAX_AGE: 300000 // 5 minutes
  }
};

// Real-time data types
export const REALTIME_TYPES = {
  MARKET_DATA: 'market_data',
  PORTFOLIO_UPDATES: 'portfolio_updates',
  NEWS_FEED: 'news_feed',
  SENTIMENT_CHANGES: 'sentiment_changes',
  RISK_ALERTS: 'risk_alerts',
  USER_NOTIFICATIONS: 'user_notifications'
};

// Data synchronization strategies
export const SYNC_STRATEGIES = {
  IMMEDIATE: 'immediate', // Update immediately when data arrives
  BATCHED: 'batched', // Batch updates and flush periodically
  DEBOUNCED: 'debounced', // Debounce updates to prevent rapid changes
  THROTTLED: 'throttled', // Throttle updates to maintain performance
  INTELLIGENT: 'intelligent' // Choose strategy based on data type and frequency
};

/**
 * Hook for integrating real-time data with SWR cached data
 * Combines WebSocket streams with SWR for seamless real-time updates
 */
export const useRealTimeIntegration = ({
  // SWR configuration
  swrKey,
  fetcher,
  swrOptions = {},
  
  // Real-time configuration
  realtimeType = REALTIME_TYPES.MARKET_DATA,
  symbols = [],
  syncStrategy = SYNC_STRATEGIES.INTELLIGENT,
  
  // Custom handlers
  onDataUpdate = null,
  onError = null,
  onConnectionChange = null,
  
  // Performance options
  enableOptimisticUpdates = true,
  enableBackgroundSync = true,
  enableOfflineSupport = true
}) => {
  const analytics = useAnalytics('RealTimeIntegration');
  const { addError, removeError } = useMCPError();
  const {
    updateRealTimeData,
    trackPerformance,
    updateConnectionStatus,
    isConnected: mcpConnected
  } = useMCPContext();
  
  // SWR data
  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate: swrMutate
  } = useSWR(swrKey, fetcher, {
    ...swrOptions,
    refreshInterval: swrOptions.refreshInterval || REALTIME_CONFIG.CACHE.REFRESH_INTERVAL,
    revalidateOnFocus: swrOptions.revalidateOnFocus !== false,
    revalidateOnReconnect: swrOptions.revalidateOnReconnect !== false,
    dedupingInterval: swrOptions.dedupingInterval || REALTIME_CONFIG.CACHE.STALE_TIME
  });
  
  // Real-time stream
  const {
    data: streamData,
    isConnected: wsConnected,
    status: wsStatus,
    subscribe,
    unsubscribe,
    reconnect
  } = useMarketStream({
    symbols,
    autoConnect: true,
    enableHeartbeat: true,
    reconnectAttempts: REALTIME_CONFIG.WS.MAX_RECONNECT_ATTEMPTS
  });
  
  // Internal state
  const updateQueue = useRef([]);
  const lastUpdateTime = useRef(Date.now());
  const isUpdating = useRef(false);
  const connectionRef = useRef({
    mcp: mcpConnected,
    websocket: wsConnected,
    lastSync: null
  });
  
  // Determine optimal sync strategy based on data type and frequency
  const optimalSyncStrategy = useMemo(() => {
    if (syncStrategy !== SYNC_STRATEGIES.INTELLIGENT) {
      return syncStrategy;
    }
    
    // Choose strategy based on real-time type
    switch (realtimeType) {
      case REALTIME_TYPES.MARKET_DATA:
        return SYNC_STRATEGIES.DEBOUNCED; // Market data changes frequently
      case REALTIME_TYPES.PORTFOLIO_UPDATES:
        return SYNC_STRATEGIES.BATCHED; // Portfolio updates can be batched
      case REALTIME_TYPES.NEWS_FEED:
        return SYNC_STRATEGIES.IMMEDIATE; // News should appear immediately
      case REALTIME_TYPES.SENTIMENT_CHANGES:
        return SYNC_STRATEGIES.THROTTLED; // Sentiment changes moderately
      case REALTIME_TYPES.RISK_ALERTS:
        return SYNC_STRATEGIES.IMMEDIATE; // Risk alerts are critical
      default:
        return SYNC_STRATEGIES.DEBOUNCED;
    }
  }, [realtimeType, syncStrategy]);
  
  // Data synchronization functions
  const syncData = useCallback(async (newData, updateType = 'stream') => {
    if (!newData || !data) return;
    
    const syncStartTime = Date.now();
    
    try {
      // Determine what needs to be updated
      const updates = calculateUpdates(data, newData, realtimeType);
      
      if (updates.length === 0) {
        return; // No updates needed
      }
      
      // Apply updates based on strategy
      let updatedData;
      
      switch (optimalSyncStrategy) {
        case SYNC_STRATEGIES.IMMEDIATE:
          updatedData = applyUpdatesImmediate(data, updates);
          break;
          
        case SYNC_STRATEGIES.BATCHED:
          updatedData = applyUpdatesBatched(data, updates);
          break;
          
        case SYNC_STRATEGIES.DEBOUNCED:
          updatedData = applyUpdatesDebounced(data, updates);
          break;
          
        case SYNC_STRATEGIES.THROTTLED:
          updatedData = applyUpdatesThrottled(data, updates);
          break;
          
        default:
          updatedData = applyUpdatesImmediate(data, updates);
      }
      
      // Update SWR cache
      await swrMutate(updatedData, {
        revalidate: false, // Don't trigger revalidation
        populateCache: true,
        optimisticData: enableOptimisticUpdates ? updatedData : undefined
      });
      
      // Update real-time context
      updateRealTimeData(`${realtimeType}_${Date.now()}`, {
        data: updatedData,
        updates,
        strategy: optimalSyncStrategy,
        timestamp: Date.now()
      });
      
      // Track performance
      const syncDuration = Date.now() - syncStartTime;
      trackPerformance(`realtime_sync_${realtimeType}`, syncDuration, 'success');
      
      // Call custom update handler
      onDataUpdate?.(updatedData, updates, {
        type: updateType,
        strategy: optimalSyncStrategy,
        duration: syncDuration
      });
      
      // Analytics tracking
      analytics.trackComponent('RealTimeIntegration', 'data_synced', {
        realtimeType,
        updateCount: updates.length,
        strategy: optimalSyncStrategy,
        duration: syncDuration,
        dataSize: JSON.stringify(updatedData).length
      });
      
    } catch (error) {
      const syncDuration = Date.now() - syncStartTime;
      
      // Track error
      addError({
        agent: 'realtime_integration',
        code: 'SYNC_ERROR',
        message: `Failed to sync ${realtimeType} data: ${error.message}`,
        metadata: {
          realtimeType,
          strategy: optimalSyncStrategy,
          duration: syncDuration,
          error: error.message
        }
      });
      
      // Track performance for failed sync
      trackPerformance(`realtime_sync_${realtimeType}`, syncDuration, 'error');
      
      // Call custom error handler
      onError?.(error, {
        type: 'sync_error',
        realtimeType,
        strategy: optimalSyncStrategy
      });
      
      analytics.trackComponent('RealTimeIntegration', 'sync_error', {
        realtimeType,
        error: error.message,
        strategy: optimalSyncStrategy,
        duration: syncDuration
      });
    }
  }, [
    data,
    realtimeType,
    optimalSyncStrategy,
    swrMutate,
    updateRealTimeData,
    trackPerformance,
    onDataUpdate,
    onError,
    addError,
    analytics
  ]);
  
  // Queue-based update system for batched updates
  const queueUpdate = useCallback((update) => {
    if (updateQueue.current.length >= REALTIME_CONFIG.SYNC.MAX_QUEUE_SIZE) {
      // Remove oldest updates if queue is full
      updateQueue.current.shift();
    }
    
    updateQueue.current.push({
      ...update,
      timestamp: Date.now()
    });
  }, []);
  
  // Flush queued updates
  const flushUpdateQueue = useCallback(async () => {
    if (updateQueue.current.length === 0 || isUpdating.current) {
      return;
    }
    
    isUpdating.current = true;
    
    try {
      // Group updates by type for efficient processing
      const groupedUpdates = groupUpdatesByType(updateQueue.current);
      
      // Process each group
      for (const [updateType, updates] of Object.entries(groupedUpdates)) {
        if (updates.length > 0) {
          await syncData(updates, updateType);
        }
      }
      
      // Clear queue after successful processing
      updateQueue.current = [];
      
    } catch (error) {
      analytics.trackComponent('RealTimeIntegration', 'queue_flush_error', {
        error: error.message,
        queueSize: updateQueue.current.length
      });
    } finally {
      isUpdating.current = false;
    }
  }, [syncData, analytics]);
  
  // Handle real-time data updates
  useEffect(() => {
    if (!streamData || !wsConnected) return;
    
    const now = Date.now();
    
    switch (optimalSyncStrategy) {
      case SYNC_STRATEGIES.IMMEDIATE:
        // Update immediately
        syncData(streamData, 'immediate');
        break;
        
      case SYNC_STRATEGIES.BATCHED:
        // Queue for batch processing
        queueUpdate(streamData);
        break;
        
      case SYNC_STRATEGIES.DEBOUNCED:
        // Debounce updates
        const timeSinceLastUpdate = now - lastUpdateTime.current;
        if (timeSinceLastUpdate >= REALTIME_CONFIG.SYNC.DEBOUNCE_DELAY) {
          syncData(streamData, 'debounced');
          lastUpdateTime.current = now;
        }
        break;
        
      case SYNC_STRATEGIES.THROTTLED:
        // Throttle updates
        const timeSinceLastThrottledUpdate = now - lastUpdateTime.current;
        if (timeSinceLastThrottledUpdate >= REALTIME_CONFIG.SYNC.FLUSH_INTERVAL) {
          syncData(streamData, 'throttled');
          lastUpdateTime.current = now;
        }
        break;
    }
  }, [streamData, wsConnected, optimalSyncStrategy, syncData, queueUpdate]);
  
  // Periodic queue flushing for batched updates
  useEffect(() => {
    if (optimalSyncStrategy !== SYNC_STRATEGIES.BATCHED) return;
    
    const interval = setInterval(flushUpdateQueue, REALTIME_CONFIG.SYNC.FLUSH_INTERVAL);
    
    return () => clearInterval(interval);
  }, [optimalSyncStrategy, flushUpdateQueue]);
  
  // Connection status monitoring
  useEffect(() => {
    const newConnectionStatus = {
      mcp: mcpConnected,
      websocket: wsConnected,
      lastSync: connectionRef.current.lastSync
    };
    
    // Check if connection status changed
    const hasChanged = JSON.stringify(newConnectionStatus) !== JSON.stringify(connectionRef.current);
    
    if (hasChanged) {
      connectionRef.current = newConnectionStatus;
      
      // Update connection status
      updateConnectionStatus(
        newConnectionStatus.mcp && newConnectionStatus.websocket ? 'connected' : 'disconnected',
        {
          mcp: newConnectionStatus.mcp,
          websocket: newConnectionStatus.websocket,
          realtimeType
        }
      );
      
      // Call custom connection handler
      onConnectionChange?.(newConnectionStatus);
      
      // Analytics tracking
      analytics.trackComponent('RealTimeIntegration', 'connection_changed', {
        realtimeType,
        mcp: newConnectionStatus.mcp,
        websocket: newConnectionStatus.websocket
      });
    }
  }, [mcpConnected, wsConnected, onConnectionChange, updateConnectionStatus, analytics, realtimeType]);
  
  // Background sync for offline support
  useEffect(() => {
    if (!enableBackgroundSync || !enableOfflineSupport) return;
    
    const handleOnline = () => {
      // Reconnect and sync when coming back online
      reconnect();
      
      // Trigger background sync
      if (data) {
        swrMutate();
      }
      
      analytics.trackComponent('RealTimeIntegration', 'background_sync_online', {
        realtimeType
      });
    };
    
    const handleOffline = () => {
      analytics.trackComponent('RealTimeIntegration', 'background_sync_offline', {
        realtimeType
      });
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [enableBackgroundSync, enableOfflineSupport, reconnect, data, swrMutate, analytics, realtimeType]);
  
  // Manual sync function for components
  const manualSync = useCallback(async (force = false) => {
    if (force || !isValidating) {
      await swrMutate();
      
      analytics.trackComponent('RealTimeIntegration', 'manual_sync', {
        realtimeType,
        forced: force
      });
    }
  }, [swrMutate, isValidating, analytics, realtimeType]);
  
  // Force real-time update
  const forceUpdate = useCallback(async (newData) => {
    await syncData(newData, 'forced');
    
    analytics.trackComponent('RealTimeIntegration', 'forced_update', {
      realtimeType
    });
  }, [syncData, analytics, realtimeType]);
  
  // Return comprehensive integration interface
  return {
    // SWR data
    data,
    error,
    isLoading,
    isValidating,
    
    // Real-time status
    isConnected: wsConnected && mcpConnected,
    wsStatus,
    streamData,
    
    // Connection details
    connection: connectionRef.current,
    
    // Control functions
    manualSync,
    forceUpdate,
    reconnect,
    subscribe,
    unsubscribe,
    
    // Performance metrics
    queueSize: updateQueue.current.length,
    lastUpdate: lastUpdateTime.current,
    isUpdating: isUpdating.current,
    
    // Configuration
    syncStrategy: optimalSyncStrategy,
    realtimeType,
    
    // Utility functions
    flushQueue: flushUpdateQueue,
    clearQueue: () => {
      updateQueue.current = [];
    }
  };
};

// Utility functions for data synchronization
const calculateUpdates = (currentData, newData, realtimeType) => {
  const updates = [];
  
  switch (realtimeType) {
    case REALTIME_TYPES.MARKET_DATA:
      // For market data, compare prices and volumes
      if (currentData.symbols && newData.symbols) {
        newData.symbols.forEach(newSymbol => {
          const currentSymbol = currentData.symbols.find(s => s.symbol === newSymbol.symbol);
          if (currentSymbol) {
            const changes = {};
            let hasChanges = false;
            
            ['price', 'change', 'volume', 'marketCap'].forEach(field => {
              if (newSymbol[field] !== currentSymbol[field]) {
                changes[field] = {
                  from: currentSymbol[field],
                  to: newSymbol[field]
                };
                hasChanges = true;
              }
            });
            
            if (hasChanges) {
              updates.push({
                type: 'market_data_update',
                symbol: newSymbol.symbol,
                changes,
                timestamp: Date.now()
              });
            }
          }
        });
      }
      break;
      
    case REALTIME_TYPES.PORTFOLIO_UPDATES:
      // For portfolio updates, compare holdings and values
      if (currentData.holdings && newData.holdings) {
        newData.holdings.forEach(newHolding => {
          const currentHolding = currentData.holdings.find(h => h.symbol === newHolding.symbol);
          if (currentHolding) {
            const changes = {};
            let hasChanges = false;
            
            ['quantity', 'value', 'unrealizedGainLoss'].forEach(field => {
              if (newHolding[field] !== currentHolding[field]) {
                changes[field] = {
                  from: currentHolding[field],
                  to: newHolding[field]
                };
                hasChanges = true;
              }
            });
            
            if (hasChanges) {
              updates.push({
                type: 'portfolio_update',
                symbol: newHolding.symbol,
                changes,
                timestamp: Date.now()
              });
            }
          }
        });
      }
      break;
      
    default:
      // Generic update detection
      if (JSON.stringify(currentData) !== JSON.stringify(newData)) {
        updates.push({
          type: 'generic_update',
          timestamp: Date.now()
        });
      }
  }
  
  return updates;
};

const applyUpdatesImmediate = (currentData, updates) => {
  // Apply updates immediately without batching
  let updatedData = { ...currentData };
  
  updates.forEach(update => {
    updatedData = applySingleUpdate(updatedData, update);
  });
  
  return updatedData;
};

const applyUpdatesBatched = (currentData, updates) => {
  // Apply updates in batches for better performance
  let updatedData = { ...currentData };
  
  // Group updates by type for efficient processing
  const groupedUpdates = groupUpdatesByType(updates);
  
  Object.entries(groupedUpdates).forEach(([type, typeUpdates]) => {
    typeUpdates.forEach(update => {
      updatedData = applySingleUpdate(updatedData, update);
    });
  });
  
  return updatedData;
};

const applyUpdatesDebounced = (currentData, updates) => {
  // Debounced updates - only apply the latest update of each type
  const latestUpdates = {};
  
  updates.forEach(update => {
    const key = `${update.type}_${update.symbol || 'general'}`;
    if (!latestUpdates[key] || update.timestamp > latestUpdates[key].timestamp) {
      latestUpdates[key] = update;
    }
  });
  
  let updatedData = { ...currentData };
  Object.values(latestUpdates).forEach(update => {
    updatedData = applySingleUpdate(updatedData, update);
  });
  
  return updatedData;
};

const applyUpdatesThrottled = (currentData, updates) => {
  // Throttled updates - apply updates at regular intervals
  return applyUpdatesBatched(currentData, updates);
};

const applySingleUpdate = (data, update) => {
  // Apply a single update to the data
  switch (update.type) {
    case 'market_data_update':
      if (data.symbols) {
        const symbolIndex = data.symbols.findIndex(s => s.symbol === update.symbol);
        if (symbolIndex !== -1) {
          const updatedSymbol = { ...data.symbols[symbolIndex] };
          Object.entries(update.changes).forEach(([field, change]) => {
            updatedSymbol[field] = change.to;
          });
          data.symbols[symbolIndex] = updatedSymbol;
        }
      }
      break;
      
    case 'portfolio_update':
      if (data.holdings) {
        const holdingIndex = data.holdings.findIndex(h => h.symbol === update.symbol);
        if (holdingIndex !== -1) {
          const updatedHolding = { ...data.holdings[holdingIndex] };
          Object.entries(update.changes).forEach(([field, change]) => {
            updatedHolding[field] = change.to;
          });
          data.holdings[holdingIndex] = updatedHolding;
        }
      }
      break;
      
    default:
      // Generic update - merge new data
      return { ...data, ...update.data };
  }
  
  return data;
};

const groupUpdatesByType = (updates) => {
  return updates.reduce((groups, update) => {
    const type = update.type;
    if (!groups[type]) groups[type] = [];
    groups[type].push(update);
    return groups;
  }, {});
};

export default useRealTimeIntegration;
