import { useState, useEffect, useMemo } from 'react';
import useWebSocket from 'react-use-websocket';
import useSWR from 'swr';

const fetcher = (url) => fetch(url).then(res => res.json());

export function useMarketData(ticker) {
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const wsUrl = useMemo(() => {
    if (!ticker) return null;
    return `wss://financial-analytics-backend.fly.dev/ws/live/${ticker}`;
  }, [ticker]);

  // WebSocket connection for real-time data
  const { lastMessage, readyState } = useWebSocket(
    wsUrl,
    {
      shouldReconnect: () => true,
      reconnectInterval: 5000,
      onOpen: () => setIsConnected(true),
      onClose: () => setIsConnected(false),
      onMessage: () => setLastUpdate(new Date())
    }
  );

  // Fallback to cached data via SWR
  const { data: cached, error: cacheError } = useSWR(
    ticker ? `/mcp/cache/${ticker}` : null,
    fetcher,
    { refreshInterval: 30000 } // Refresh cache every 30 seconds
  );

  // Determine which data source to use
  const isLive = readyState === 1 && isConnected; // OPEN state
  const data = isLive ? lastMessage?.data : cached;
  const error = !isLive && cacheError;

  // Update timestamp when data changes
  useEffect(() => {
    if (data) {
      setLastUpdate(new Date());
    }
  }, [data]);

  return {
    data,
    state: readyState,
    lastUpdate,
    isLive,
    error,
    isConnected,
    readyState
  };
}

// WebSocket connection states
export const WebSocketState = {
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3
};

// Helper function to get connection status
export function getConnectionStatus(readyState) {
  switch (readyState) {
    case WebSocketState.CONNECTING:
      return 'Connecting...';
    case WebSocketState.OPEN:
      return 'Connected';
    case WebSocketState.CLOSING:
      return 'Closing...';
    case WebSocketState.CLOSED:
      return 'Disconnected';
    default:
      return 'Unknown';
  }
}
