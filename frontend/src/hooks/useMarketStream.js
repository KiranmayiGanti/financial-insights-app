import React, { useState, useEffect, useCallback, useMemo } from 'react';
// Temporarily disable WebSocket to prevent errors
// import { useWebSocket } from 'react-use-websocket';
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

// Main useMarketStream hook
export const useMarketStream = (symbols, options = {}) => {
  const {
    autoConnect = true,
    enableHeartbeat = true,
    reconnectAttempts = 5,
    heartbeatInterval = 30000,
    reconnectInterval = 3000
  } = options;

  // Normalize symbols to ensure it's always an array
  const normalizedSymbols = useMemo(() => {
    if (!symbols) return [];
    if (Array.isArray(symbols)) return symbols;
    if (typeof symbols === 'string') return symbols.split(',').filter(s => s.trim());
    if (typeof symbols === 'object' && symbols.symbols) return symbols.symbols;
    return [];
  }, [symbols]);

  // State management
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isReconnecting, setIsIsReconnecting] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('disconnected');

  // Mock data for now to prevent crashes
  const [mockData, setMockData] = useState({});

  // Build socket URL (for future use)
  const buildSocketUrl = useCallback((symbols) => {
    if (!symbols || symbols.length === 0) return null;
    
    const baseUrl = import.meta.env?.VITE_WEBSOCKET_URL || 'wss://api.example.com/ws';
    const symbolsParam = symbols.join(',');
    return `${baseUrl}/market?symbols=${symbolsParam}`;
  }, []);

  // Mock connection logic
  const connect = useCallback(() => {
    if (isConnected || isConnecting) return;
    
    setIsConnecting(true);
    setError(null);
    
    // Simulate connection delay
    setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
      setStatus('connected');
      setConnectionAttempts(0);
    }, 1000);
  }, [isConnected, isConnecting]);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setIsConnecting(false);
    setIsIsReconnecting(false);
    setStatus('disconnected');
  }, []);

  const reconnect = useCallback(() => {
    if (connectionAttempts >= reconnectAttempts) {
      setError(new Error('Max reconnection attempts reached'));
      setStatus('failed');
      return;
    }
    
    setIsIsReconnecting(true);
    setConnectionAttempts(prev => prev + 1);
    
    // Simulate reconnection delay
    setTimeout(() => {
      connect();
      setIsIsReconnecting(false);
    }, reconnectInterval);
  }, [connectionAttempts, reconnectAttempts, reconnectInterval, connect]);

  // Mock message sending
  const sendMessage = useCallback((message) => {
    if (!isConnected) {
      console.warn('Cannot send message: not connected');
      return false;
    }
    
    // Simulate message processing
    console.log('Mock message sent:', message);
    return true;
  }, [isConnected]);

  const sendJsonMessage = useCallback((message) => {
    return sendMessage(JSON.stringify(message));
  }, [sendMessage]);

  // Simulate real-time data updates
  useEffect(() => {
    if (!isConnected || normalizedSymbols.length === 0) return;
    
    const interval = setInterval(() => {
      // Generate mock market data
      const mockUpdate = {};
      normalizedSymbols.forEach(symbol => {
        mockUpdate[symbol] = {
          symbol,
          price: Math.random() * 1000 + 100,
          change: (Math.random() - 0.5) * 10,
          volume: Math.floor(Math.random() * 1000000),
          timestamp: Date.now()
        };
      });
      
      setMockData(mockUpdate);
      setLastMessage({
        data: JSON.stringify(mockUpdate),
        timestamp: Date.now()
      });
    }, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, [isConnected, normalizedSymbols]);

  // Auto-connect effect
  useEffect(() => {
    if (autoConnect && normalizedSymbols.length > 0) {
      connect();
    }
  }, [autoConnect, normalizedSymbols, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  // Return stable interface
  return {
    // Connection status
    isConnected,
    isConnecting,
    isReconnecting: isIsReconnecting,
    status,
    error,
    
    // Data
    data: mockData,
    lastMessage,
    
    // Control functions
    connect,
    disconnect,
    reconnect,
    sendMessage,
    sendJsonMessage,
    
    // Connection info
    connectionAttempts,
    maxReconnectAttempts: reconnectAttempts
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
