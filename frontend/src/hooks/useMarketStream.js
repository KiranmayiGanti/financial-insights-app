import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useWebSocket } from 'react-use-websocket';
import { useMCPError } from '../contexts/MCPErrorContext';
import { useAnalytics } from './useAnalytics';

// WebSocket connection states
export const WS_STATES = {
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3
};

// Connection status mapping
export const CONNECTION_STATUS = {
  [WS_STATES.CONNECTING]: 'CONNECTING',
  [WS_STATES.OPEN]: 'OPEN',
  [WS_STATES.CLOSING]: 'CLOSING',
  [WS_STATES.CLOSED]: 'CLOSED'
};

// Default WebSocket configuration
const DEFAULT_WS_CONFIG = {
  shouldReconnect: (closeEvent) => {
    // Don't reconnect on normal closure (1000) or going away (1001)
    if (closeEvent.code === 1000 || closeEvent.code === 1001) {
      return false;
    }
    return true;
  },
  reconnectAttempts: 10,
  reconnectInterval: 3000,
  maxReconnectInterval: 30000,
  reconnectIntervalMultiplier: 1.5,
  heartbeatInterval: 30000,
  heartbeatMessage: JSON.stringify({ type: 'ping' }),
  onOpen: () => {},
  onClose: () => {},
  onError: () => {},
  onMessage: () => {},
  onReconnectStop: () => {},
  onReconnectStart: () => {},
  onReconnectAttempt: () => {},
  onReconnectSuccess: () => {}
};

// Market data message types
export const MESSAGE_TYPES = {
  PRICE_UPDATE: 'price_update',
  VOLUME_UPDATE: 'volume_update',
  TRADE_UPDATE: 'trade_update',
  QUOTE_UPDATE: 'quote_update',
  HEARTBEAT: 'heartbeat',
  ERROR: 'error',
  SUBSCRIPTION_ACK: 'subscription_ack',
  SUBSCRIPTION_ERROR: 'subscription_error'
};

// Market data validation
const validateMarketData = (data) => {
  if (!data || typeof data !== 'object') return false;
  
  // Basic structure validation
  if (!data.symbol || !data.timestamp) return false;
  
  // Price validation
  if (data.price !== undefined && (typeof data.price !== 'number' || data.price < 0)) {
    return false;
  }
  
  // Volume validation
  if (data.volume !== undefined && (typeof data.volume !== 'number' || data.volume < 0)) {
    return false;
  }
  
  // Change validation
  if (data.change !== undefined && typeof data.change !== 'number') {
    return false;
  }
  
  return true;
};

// Message processing and validation
const processMessage = (message, analytics) => {
  try {
    const data = JSON.parse(message.data);
    
    // Track message received
    analytics.track('websocket_message_received', {
      messageType: data.type || 'unknown',
      symbol: data.symbol,
      timestamp: data.timestamp
    });
    
    // Validate message structure
    if (!validateMarketData(data)) {
      analytics.track('websocket_invalid_message', {
        messageType: data.type || 'unknown',
        symbol: data.symbol,
        rawData: JSON.stringify(data).substring(0, 200)
      });
      return null;
    }
    
    // Add processing timestamp
    data.processedAt = Date.now();
    data.latency = data.processedAt - data.timestamp;
    
    return data;
  } catch (error) {
    analytics.track('websocket_parse_error', {
      error: error.message,
      rawMessage: message.data?.substring(0, 200)
    });
    return null;
  }
};

// Heartbeat management
const useHeartbeat = (sendMessage, isConnected, interval = 30000) => {
  const heartbeatRef = useRef(null);
  
  useEffect(() => {
    if (isConnected && sendMessage) {
      heartbeatRef.current = setInterval(() => {
        sendMessage(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }, interval);
    }
    
    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
        heartbeatRef.current = null;
      }
    };
  }, [isConnected, sendMessage, interval]);
};

// Connection quality monitoring
const useConnectionQuality = (lastMessage, isConnected, analytics) => {
  const [connectionQuality, setConnectionQuality] = useState('unknown');
  const [messageCount, setMessageCount] = useState(0);
  const [lastMessageTime, setLastMessageTime] = useState(null);
  const qualityRef = useRef({ messageCount: 0, lastCheck: Date.now() });
  
  useEffect(() => {
    if (lastMessage) {
      setMessageCount(prev => prev + 1);
      setLastMessageTime(Date.now());
      
      // Update quality metrics
      qualityRef.current.messageCount++;
    }
  }, [lastMessage]);
  
  useEffect(() => {
    const checkQuality = () => {
      const now = Date.now();
      const timeSinceLastCheck = now - qualityRef.current.lastCheck;
      const messagesPerSecond = qualityRef.current.messageCount / (timeSinceLastCheck / 1000);
      
      let quality = 'unknown';
      if (messagesPerSecond > 10) quality = 'excellent';
      else if (messagesPerSecond > 5) quality = 'good';
      else if (messagesPerSecond > 1) quality = 'fair';
      else if (messagesPerSecond > 0) quality = 'poor';
      else quality = 'disconnected';
      
      setConnectionQuality(quality);
      
      // Track quality metrics
      analytics.track('websocket_connection_quality', {
        quality,
        messagesPerSecond: Math.round(messagesPerSecond * 100) / 100,
        messageCount: qualityRef.current.messageCount,
        isConnected
      });
      
      // Reset counters
      qualityRef.current.messageCount = 0;
      qualityRef.current.lastCheck = now;
    };
    
    const interval = setInterval(checkQuality, 10000); // Check every 10 seconds
    
    return () => clearInterval(interval);
  }, [analytics]);
  
  return { connectionQuality, messageCount, lastMessageTime };
};

export const useMarketStream = (symbols = [], options = {}) => {
  const analytics = useAnalytics('useMarketStream');
  const { addError, removeError } = useMCPError();
  const [subscriptionStatus, setSubscriptionStatus] = useState('idle');
  const [lastHeartbeat, setLastHeartbeat] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [fallbackMode, setFallbackMode] = useState(false);
  
  // Build WebSocket URL with symbols
  const buildSocketUrl = useCallback((symbols) => {
    if (!symbols || symbols.length === 0) {
      return null;
    }
    
    const baseUrl = process.env.REACT_APP_WS_ENDPOINT || 'wss://mcp.yourdomain.com/stream';
    const symbolParam = symbols.join(',');
    const url = new URL(baseUrl);
    url.searchParams.set('symbols', symbolParam);
    url.searchParams.set('client_id', analytics.getSessionId());
    url.searchParams.set('version', '1.0');
    
    return url.toString();
  }, [analytics]);
  
  const socketUrl = buildSocketUrl(symbols);
  
  // WebSocket configuration
  const wsConfig = {
    ...DEFAULT_WS_CONFIG,
    ...options,
    onOpen: (event) => {
      analytics.track('websocket_connected', {
        url: socketUrl,
        connectionAttempts,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus('connected');
      setFallbackMode(false);
      
      // Remove connection errors
      removeError('WS_CONNECTION_FAILED');
      removeError('WS_RECONNECT_FAILED');
      
      // Call custom onOpen if provided
      if (options.onOpen) {
        options.onOpen(event);
      }
    },
    
    onClose: (event) => {
      analytics.track('websocket_disconnected', {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus('disconnected');
      
      // Add connection error if not clean close
      if (!event.wasClean) {
        addError({
          agent: 'market-stream',
          code: 'WS_CONNECTION_LOST',
          message: `Connection lost: ${event.reason || 'Unknown reason'}`,
          severity: 'warning'
        });
      }
      
      // Call custom onClose if provided
      if (options.onClose) {
        options.onClose(event);
      }
    },
    
    onError: (event) => {
      analytics.track('websocket_error', {
        error: event.message || 'Unknown WebSocket error',
        timestamp: Date.now()
      });
      
      addError({
        agent: 'market-stream',
        code: 'WS_ERROR',
        message: event.message || 'WebSocket connection error',
        severity: 'error'
      });
      
      // Call custom onError if provided
      if (options.onError) {
        options.onError(event);
      }
    },
    
    onReconnectStart: (attemptNumber) => {
      analytics.track('websocket_reconnect_start', {
        attemptNumber,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus('reconnecting');
      setConnectionAttempts(attemptNumber);
      
      addError({
        agent: 'market-stream',
        code: 'WS_RECONNECTING',
        message: `Reconnecting... (Attempt ${attemptNumber})`,
        severity: 'info'
      });
      
      // Call custom onReconnectStart if provided
      if (options.onReconnectStart) {
        options.onReconnectStart(attemptNumber);
      }
    },
    
    onReconnectStop: (attemptNumber) => {
      analytics.track('websocket_reconnect_failed', {
        finalAttempt: attemptNumber,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus('failed');
      setFallbackMode(true);
      
      addError({
        agent: 'market-stream',
        code: 'WS_RECONNECT_FAILED',
        message: `Failed to reconnect after ${attemptNumber} attempts. Switching to fallback mode.`,
        severity: 'critical'
      });
      
      // Call custom onReconnectStop if provided
      if (options.onReconnectStop) {
        options.onReconnectStop(attemptNumber);
      }
    },
    
    onReconnectSuccess: (attemptNumber) => {
      analytics.track('websocket_reconnect_success', {
        attemptNumber,
        timestamp: Date.now()
      });
      
      setSubscriptionStatus('connected');
      setFallbackMode(false);
      
      // Remove reconnection errors
      removeError('WS_RECONNECTING');
      removeError('WS_RECONNECT_FAILED');
      
      // Call custom onReconnectSuccess if provided
      if (options.onReconnectSuccess) {
        options.onReconnectSuccess(attemptNumber);
      }
    },
    
    onMessage: (message) => {
      // Process heartbeat messages
      if (message.data.includes('"type":"pong"')) {
        setLastHeartbeat(Date.now());
        return;
      }
      
      // Call custom onMessage if provided
      if (options.onMessage) {
        options.onMessage(message);
      }
    }
  };
  
  // WebSocket connection
  const {
    lastMessage,
    readyState,
    sendMessage,
    sendJsonMessage
  } = useWebSocket(socketUrl, wsConfig);
  
  // Heartbeat management
  useHeartbeat(sendMessage, readyState === WS_STATES.OPEN, options.heartbeatInterval);
  
  // Connection quality monitoring
  const { connectionQuality, messageCount, lastMessageTime } = useConnectionQuality(
    lastMessage, 
    readyState === WS_STATES.OPEN, 
    analytics
  );
  
  // Process incoming messages
  const processedData = useMemo(() => {
    if (!lastMessage) return null;
    return processMessage(lastMessage, analytics);
  }, [lastMessage, analytics]);
  
  // Subscription management
  const subscribe = useCallback((newSymbols) => {
    if (readyState === WS_STATES.OPEN && sendJsonMessage) {
      const subscriptionMessage = {
        type: 'subscribe',
        symbols: newSymbols,
        timestamp: Date.now()
      };
      
      sendJsonMessage(subscriptionMessage);
      
      analytics.track('websocket_subscription_request', {
        symbols: newSymbols,
        timestamp: Date.now()
      });
    }
  }, [readyState, sendJsonMessage, analytics]);
  
  const unsubscribe = useCallback((symbolsToRemove) => {
    if (readyState === WS_STATES.OPEN && sendJsonMessage) {
      const unsubscriptionMessage = {
        type: 'unsubscribe',
        symbols: symbolsToRemove,
        timestamp: Date.now()
      };
      
      sendJsonMessage(unsubscriptionMessage);
      
      analytics.track('websocket_unsubscription_request', {
        symbols: symbolsToRemove,
        timestamp: Date.now()
      });
    }
  }, [readyState, sendJsonMessage, analytics]);
  
  // Manual reconnection
  const reconnect = useCallback(() => {
    if (readyState === WS_STATES.CLOSED) {
      setConnectionAttempts(0);
      setSubscriptionStatus('reconnecting');
      
      analytics.track('websocket_manual_reconnect', {
        timestamp: Date.now()
      });
      
      // The WebSocket hook will handle the actual reconnection
      window.location.reload(); // Simple approach, could be more sophisticated
    }
  }, [readyState, analytics]);
  
  // Connection status
  const isConnected = readyState === WS_STATES.OPEN;
  const isConnecting = readyState === WS_STATES.CONNECTING;
  const isReconnecting = subscriptionStatus === 'reconnecting';
  const isFailed = subscriptionStatus === 'failed';
  
  // Status summary
  const status = {
    readyState,
    status: CONNECTION_STATUS[readyState],
    subscriptionStatus,
    connectionQuality,
    isConnected,
    isConnecting,
    isReconnecting,
    isFailed,
    fallbackMode,
    connectionAttempts,
    messageCount,
    lastMessageTime,
    lastHeartbeat
  };
  
  // Track connection state changes
  useEffect(() => {
    analytics.track('websocket_status_change', {
      previousStatus: subscriptionStatus,
      currentStatus: status,
      symbols,
      timestamp: Date.now()
    });
  }, [subscriptionStatus, status, symbols, analytics]);
  
  // Auto-subscribe when connection is established
  useEffect(() => {
    if (isConnected && symbols.length > 0) {
      subscribe(symbols);
    }
  }, [isConnected, symbols, subscribe]);
  
  return {
    // Data
    data: processedData,
    lastMessage: processedData,
    
    // Connection status
    ...status,
    
    // Control functions
    subscribe,
    unsubscribe,
    reconnect,
    sendMessage,
    sendJsonMessage,
    
    // Raw WebSocket state
    readyState,
    lastMessage: lastMessage, // Raw message
    
    // Error handling
    hasError: isFailed || fallbackMode,
    
    // Performance metrics
    connectionQuality,
    messageCount,
    latency: processedData?.latency || null
  };
};

// Hook for managing multiple market streams
export const useMultiMarketStream = (symbolGroups = {}) => {
  const [streams, setStreams] = useState({});
  const analytics = useAnalytics('useMultiMarketStream');
  
  // Create individual streams for each group
  Object.entries(symbolGroups).forEach(([groupName, symbols]) => {
    if (!streams[groupName]) {
      streams[groupName] = useMarketStream(symbols, {
        onMessage: (message) => {
          analytics.track('multi_stream_message', {
            group: groupName,
            messageType: message.type || 'unknown'
          });
        }
      });
    }
  });
  
  // Aggregate data from all streams
  const aggregatedData = useMemo(() => {
    const allData = {};
    
    Object.entries(streams).forEach(([groupName, stream]) => {
      if (stream.data) {
        allData[groupName] = stream.data;
      }
    });
    
    return allData;
  }, [streams]);
  
  // Overall connection status
  const overallStatus = useMemo(() => {
    const connectedStreams = Object.values(streams).filter(stream => stream.isConnected);
    const totalStreams = Object.keys(streams).length;
    
    return {
      totalStreams,
      connectedStreams: connectedStreams.length,
      connectionRate: totalStreams > 0 ? (connectedStreams.length / totalStreams) * 100 : 0,
      allConnected: connectedStreams.length === totalStreams,
      hasFailures: Object.values(streams).some(stream => stream.isFailed)
    };
  }, [streams]);
  
  return {
    streams,
    aggregatedData,
    overallStatus,
    
    // Control functions
    subscribeToGroup: (groupName, symbols) => {
      if (streams[groupName]) {
        streams[groupName].subscribe(symbols);
      }
    },
    
    unsubscribeFromGroup: (groupName, symbols) => {
      if (streams[groupName]) {
        streams[groupName].unsubscribe(symbols);
      }
    },
    
    reconnectAll: () => {
      Object.values(streams).forEach(stream => {
        if (stream.reconnect) {
          stream.reconnect();
        }
      });
    }
  };
};

export default useMarketStream;
