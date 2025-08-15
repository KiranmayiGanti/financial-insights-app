import React, { createContext, useContext, useReducer, useCallback, useEffect, useMemo } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { useMCPError } from './MCPErrorContext';

// Context action types
const MCP_ACTIONS = {
  SET_CONTEXT: 'SET_CONTEXT',
  UPDATE_CONTEXT: 'UPDATE_CONTEXT',
  MERGE_CONTEXT: 'MERGE_CONTEXT',
  CLEAR_CONTEXT: 'CLEAR_CONTEXT',
  SET_PERFORMANCE: 'SET_PERFORMANCE',
  ADD_METRIC: 'ADD_METRIC',
  SET_CONNECTION_STATUS: 'SET_CONNECTION_STATUS',
  UPDATE_REAL_TIME_DATA: 'UPDATE_REAL_TIME_DATA',
  SET_CACHE_STATUS: 'SET_CACHE_STATUS'
};

// Initial state
const initialState = {
  // Base context for all MCP calls
  baseContext: {
    user_id: null,
    session_id: null,
    device_type: null,
    timestamp: null,
    request_id: null,
    source: 'web',
    version: '1.0.0'
  },
  
  // Dynamic context that can be updated per request
  dynamicContext: {},
  
  // Performance metrics
  performance: {
    responseTimes: {},
    cacheHits: 0,
    cacheMisses: 0,
    errors: 0,
    totalRequests: 0,
    averageResponseTime: 0
  },
  
  // Connection status
  connection: {
    status: 'disconnected', // disconnected, connecting, connected, error
    lastHeartbeat: null,
    reconnectAttempts: 0,
    maxReconnectAttempts: 5
  },
  
  // Real-time data streams
  realTimeStreams: new Map(),
  
  // Cache status
  cache: {
    status: 'enabled', // enabled, disabled, degraded
    hitRate: 0,
    size: 0,
    maxSize: 1000
  }
};

// Context reducer
const mcpReducer = (state, action) => {
  switch (action.type) {
    case MCP_ACTIONS.SET_CONTEXT:
      return {
        ...state,
        baseContext: {
          ...state.baseContext,
          ...action.payload,
          timestamp: Date.now(),
          request_id: crypto.randomUUID()
        }
      };
      
    case MCP_ACTIONS.UPDATE_CONTEXT:
      return {
        ...state,
        dynamicContext: {
          ...state.dynamicContext,
          ...action.payload
        }
      };
      
    case MCP_ACTIONS.MERGE_CONTEXT:
      return {
        ...state,
        baseContext: {
          ...state.baseContext,
          ...action.payload,
          timestamp: Date.now()
        }
      };
      
    case MCP_ACTIONS.CLEAR_CONTEXT:
      return {
        ...state,
        dynamicContext: {}
      };
      
    case MCP_ACTIONS.SET_PERFORMANCE:
      return {
        ...state,
        performance: {
          ...state.performance,
          ...action.payload
        }
      };
      
    case MCP_ACTIONS.ADD_METRIC:
      const { endpoint, duration, status } = action.payload;
      const responseTimes = {
        ...state.performance.responseTimes,
        [endpoint]: {
          ...state.performance.responseTimes[endpoint],
          last: duration,
          count: (state.performance.responseTimes[endpoint]?.count || 0) + 1,
          total: (state.performance.responseTimes[endpoint]?.total || 0) + duration,
          average: ((state.performance.responseTimes[endpoint]?.total || 0) + duration) / 
                   ((state.performance.responseTimes[endpoint]?.count || 0) + 1)
        }
      };
      
      const totalRequests = state.performance.totalRequests + 1;
      const errors = state.performance.errors + (status === 'error' ? 1 : 0);
      
      return {
        ...state,
        performance: {
          ...state.performance,
          responseTimes,
          totalRequests,
          errors,
          averageResponseTime: Object.values(responseTimes).reduce((sum, rt) => sum + rt.average, 0) / Object.keys(responseTimes).length
        }
      };
      
    case MCP_ACTIONS.SET_CONNECTION_STATUS:
      return {
        ...state,
        connection: {
          ...state.connection,
          ...action.payload,
          lastHeartbeat: action.payload.status === 'connected' ? Date.now() : state.connection.lastHeartbeat
        }
      };
      
    case MCP_ACTIONS.UPDATE_REAL_TIME_DATA:
      const { streamId, data } = action.payload;
      const newStreams = new Map(state.realTimeStreams);
      newStreams.set(streamId, {
        ...newStreams.get(streamId),
        data,
        lastUpdate: Date.now()
      });
      
      return {
        ...state,
        realTimeStreams: newStreams
      };
      
    case MCP_ACTIONS.SET_CACHE_STATUS:
      return {
        ...state,
        cache: {
          ...state.cache,
          ...action.payload
        }
      };
      
    default:
      return state;
  }
};

// Create context
const MCPContext = createContext();

// Context provider component
export const MCPProvider = ({ children, initialContext = {} }) => {
  const analytics = useAnalytics('MCPContext');
  const { addError } = useMCPError();
  const [state, dispatch] = useReducer(mcpReducer, {
    ...initialState,
    baseContext: {
      ...initialState.baseContext,
      ...initialContext
    }
  });
  
  // Initialize context with user and session info
  useEffect(() => {
    const initializeContext = () => {
      const userAgent = navigator.userAgent;
      const deviceType = getDeviceType(userAgent);
      const sessionId = getSessionId();
      
      dispatch({
        type: MCP_ACTIONS.SET_CONTEXT,
        payload: {
          device_type: deviceType,
          session_id: sessionId,
          user_agent: userAgent,
          url: window.location.href,
          referrer: document.referrer
        }
      });
      
      analytics.trackComponent('MCPContext', 'initialized', {
        deviceType,
        sessionId,
        userAgent
      });
    };
    
    initializeContext();
  }, [analytics]);
  
  // Generate request context
  const generateRequestContext = useCallback((additionalContext = {}) => {
    const baseContext = {
      ...state.baseContext,
      timestamp: Date.now(),
      request_id: crypto.randomUUID()
    };
    
    const dynamicContext = {
      ...state.dynamicContext,
      ...additionalContext
    };
    
    return {
      ...baseContext,
      ...dynamicContext
    };
  }, [state.baseContext, state.dynamicContext]);
  
  // Update base context
  const updateBaseContext = useCallback((updates) => {
    dispatch({
      type: MCP_ACTIONS.SET_CONTEXT,
      payload: updates
    });
    
    analytics.trackComponent('MCPContext', 'base_context_updated', updates);
  }, [analytics]);
  
  // Update dynamic context
  const updateDynamicContext = useCallback((updates) => {
    dispatch({
      type: MCP_ACTIONS.UPDATE_CONTEXT,
      payload: updates
    });
    
    analytics.trackComponent('MCPContext', 'dynamic_context_updated', updates);
  }, [analytics]);
  
  // Merge context (combine base and dynamic)
  const mergeContext = useCallback((updates) => {
    dispatch({
      type: MCP_ACTIONS.MERGE_CONTEXT,
      payload: updates
    });
    
    analytics.trackComponent('MCPContext', 'context_merged', updates);
  }, [analytics]);
  
  // Clear dynamic context
  const clearDynamicContext = useCallback(() => {
    dispatch({ type: MCP_ACTIONS.CLEAR_CONTEXT });
    analytics.trackComponent('MCPContext', 'dynamic_context_cleared');
  }, [analytics]);
  
  // Track performance metrics
  const trackPerformance = useCallback((endpoint, duration, status = 'success') => {
    dispatch({
      type: MCP_ACTIONS.ADD_METRIC,
      payload: { endpoint, duration, status }
    });
    
    // Track slow responses
    if (duration > 1000) {
      analytics.trackComponent('MCPContext', 'slow_response', {
        endpoint,
        duration,
        threshold: 1000
      });
    }
    
    // Track errors
    if (status === 'error') {
      analytics.trackComponent('MCPContext', 'response_error', {
        endpoint,
        duration
      });
    }
  }, [analytics]);
  
  // Update connection status
  const updateConnectionStatus = useCallback((status, additionalInfo = {}) => {
    dispatch({
      type: MCP_ACTIONS.SET_CONNECTION_STATUS,
      payload: { status, ...additionalInfo }
    });
    
    analytics.trackComponent('MCPContext', 'connection_status_changed', {
      status,
      ...additionalInfo
    });
  }, [analytics]);
  
  // Update real-time data stream
  const updateRealTimeData = useCallback((streamId, data) => {
    dispatch({
      type: MCP_ACTIONS.UPDATE_REAL_TIME_DATA,
      payload: { streamId, data }
    });
  }, []);
  
  // Update cache status
  const updateCacheStatus = useCallback((status, metrics = {}) => {
    dispatch({
      type: MCP_ACTIONS.SET_CACHE_STATUS,
      payload: { status, ...metrics }
    });
    
    analytics.trackComponent('MCPContext', 'cache_status_updated', {
      status,
      ...metrics
    });
  }, [analytics]);
  
  // Get context for specific request
  const getRequestContext = useCallback((endpoint, additionalContext = {}) => {
    const context = generateRequestContext(additionalContext);
    
    // Add endpoint-specific context
    return {
      ...context,
      endpoint,
      request_type: getRequestType(endpoint),
      priority: getRequestPriority(endpoint)
    };
  }, [generateRequestContext]);
  
  // Batch context updates
  const batchContextUpdate = useCallback((updates) => {
    const batchId = crypto.randomUUID();
    
    analytics.trackComponent('MCPContext', 'batch_update_started', {
      batchId,
      updateCount: updates.length
    });
    
    updates.forEach((update, index) => {
      setTimeout(() => {
        if (update.type === 'base') {
          updateBaseContext(update.data);
        } else if (update.type === 'dynamic') {
          updateDynamicContext(update.data);
        }
        
        if (index === updates.length - 1) {
          analytics.trackComponent('MCPContext', 'batch_update_completed', {
            batchId,
            updateCount: updates.length
          });
        }
      }, index * 50); // Stagger updates
    });
  }, [updateBaseContext, updateDynamicContext, analytics]);
  
  // Context value
  const contextValue = useMemo(() => ({
    // State
    baseContext: state.baseContext,
    dynamicContext: state.dynamicContext,
    performance: state.performance,
    connection: state.connection,
    realTimeStreams: state.realTimeStreams,
    cache: state.cache,
    
    // Actions
    generateRequestContext,
    updateBaseContext,
    updateDynamicContext,
    mergeContext,
    clearDynamicContext,
    trackPerformance,
    updateConnectionStatus,
    updateRealTimeData,
    updateCacheStatus,
    getRequestContext,
    batchContextUpdate,
    
    // Utilities
    isConnected: state.connection.status === 'connected',
    isReconnecting: state.connection.status === 'connecting',
    hasErrors: state.performance.errors > 0,
    cacheHitRate: state.cache.hitRate,
    averageResponseTime: state.performance.averageResponseTime
  }), [
    state,
    generateRequestContext,
    updateBaseContext,
    updateDynamicContext,
    mergeContext,
    clearDynamicContext,
    trackPerformance,
    updateConnectionStatus,
    updateRealTimeData,
    updateCacheStatus,
    getRequestContext,
    batchContextUpdate
  ]);
  
  return (
    <MCPContext.Provider value={contextValue}>
      {children}
    </MCPContext.Provider>
  );
};

// Custom hook to use MCP context
export const useMCPContext = () => {
  const context = useContext(MCPContext);
  if (!context) {
    throw new Error('useMCPContext must be used within an MCPProvider');
  }
  return context;
};

// Utility functions
const getDeviceType = (userAgent) => {
  if (/Mobile|Android|iPhone|iPad/.test(userAgent)) return 'mobile';
  if (/Tablet|iPad/.test(userAgent)) return 'tablet';
  return 'desktop';
};

const getSessionId = () => {
  let sessionId = sessionStorage.getItem('mcp_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('mcp_session_id', sessionId);
  }
  return sessionId;
};

const getRequestType = (endpoint) => {
  if (endpoint.includes('/profile')) return 'user_data';
  if (endpoint.includes('/portfolio')) return 'financial_data';
  if (endpoint.includes('/market')) return 'market_data';
  if (endpoint.includes('/sentiment')) return 'analysis';
  if (endpoint.includes('/chat')) return 'ai_interaction';
  return 'general';
};

const getRequestPriority = (endpoint) => {
  if (endpoint.includes('/health')) return 'critical';
  if (endpoint.includes('/market')) return 'high';
  if (endpoint.includes('/profile')) return 'medium';
  return 'low';
};

// Higher-order component for injecting MCP context
export const withMCPContext = (Component, contextKey = 'mcpContext') => {
  const WrappedComponent = (props) => {
    const mcpContext = useMCPContext();
    
    return (
      <Component
        {...props}
        [contextKey]: mcpContext}
      />
    );
  };
  
  WrappedComponent.displayName = `withMCPContext(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

export default MCPContext;
