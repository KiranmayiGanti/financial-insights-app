import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  IconButton,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  SignalCellularAlt,
  NewReleases,
  AccountBalance,
  Refresh,
  PlayArrow,
  Stop,
  Wifi,
  WifiOff
} from '@mui/icons-material';

const RealTimeData = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [stockPrices, setStockPrices] = useState([]);
  const [portfolioData, setPortfolioData] = useState(null);
  const [newsData, setNewsData] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [error, setError] = useState(null);
  const [subscriptions, setSubscriptions] = useState(new Set());
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use backend port (8000) for WebSocket connection
    const wsUrl = `${protocol}//localhost:8000/api/v1/websocket/ws/connect`;
    
    wsRef.current = new WebSocket(wsUrl);
    
    wsRef.current.onopen = () => {
      setIsConnected(true);
      setConnectionStatus('connected');
      setError(null);
      console.log('WebSocket connected');
    };
    
    wsRef.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        handleWebSocketMessage(message);
      } catch (e) {
        console.error('Failed to parse WebSocket message:', e);
      }
    };
    
    wsRef.current.onclose = () => {
      setIsConnected(false);
      setConnectionStatus('disconnected');
      console.log('WebSocket disconnected');
      
      // Attempt to reconnect after 5 seconds
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(() => {
        if (isStreaming) {
          connectWebSocket();
        }
      }, 5000);
    };
    
    wsRef.current.onerror = (error) => {
      setError('WebSocket connection error');
      console.error('WebSocket error:', error);
    };
  }, [isStreaming]);

  const disconnectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    setIsConnected(false);
    setConnectionStatus('disconnected');
    setIsStreaming(false);
  }, []);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback((message) => {
    switch (message.type) {
      case 'stock_price_update':
        setStockPrices(message.data || []);
        break;
      case 'portfolio_update':
        setPortfolioData(message.data);
        break;
      case 'market_news_update':
        setNewsData(message.data || []);
        break;
      case 'connection_established':
        console.log('WebSocket connection established');
        break;
      case 'subscription_confirmed':
        setSubscriptions(new Set(message.streams || []));
        break;
      case 'unsubscription_confirmed':
        setSubscriptions(new Set(message.streams || []));
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }, []);

  // Subscription management
  const subscribeToStream = useCallback((stream) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = {
        type: 'subscribe',
        streams: [stream]
      };
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  const unsubscribeFromStream = useCallback((stream) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = {
        type: 'unsubscribe',
        streams: [stream]
      };
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  // Start/stop streaming
  const startStreaming = useCallback(() => {
    setIsStreaming(true);
    connectWebSocket();
    
    // Subscribe to all streams
    setTimeout(() => {
      subscribeToStream('stock_prices');
      subscribeToStream('portfolio_updates');
      subscribeToStream('market_news');
    }, 1000);
  }, [connectWebSocket, subscribeToStream]);

  const stopStreaming = useCallback(() => {
    setIsStreaming(false);
    disconnectWebSocket();
  }, [disconnectWebSocket]);

  // Send heartbeat
  useEffect(() => {
    const heartbeatInterval = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'heartbeat' }));
      }
    }, 30000);

    return () => clearInterval(heartbeatInterval);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnectWebSocket();
    };
  }, [disconnectWebSocket]);

  // Format stock price change
  const formatPriceChange = (change, changePercent) => {
    if (change === undefined || changePercent === undefined) return null;
    
    const isPositive = change >= 0;
    const icon = isPositive ? <TrendingUp color="success" /> : <TrendingDown color="error" />;
    const color = isPositive ? 'success' : 'error';
    
    return (
      <Box display="flex" alignItems="center" gap={1}>
        {icon}
        <Typography variant="body2" color={color}>
          {change >= 0 ? '+' : ''}{change.toFixed(2)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
        </Typography>
      </Box>
    );
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      return new Date(timestamp).toLocaleTimeString();
    } catch {
      return 'N/A';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        🚀 Real-Time Financial Data
      </Typography>
      
      {/* Connection Status */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={2}>
              <Typography variant="h6">Connection Status</Typography>
              <Chip
                icon={isConnected ? <Wifi /> : <WifiOff />}
                label={connectionStatus}
                color={isConnected ? 'success' : 'error'}
                variant="outlined"
              />
            </Box>
            
            <Box display="flex" gap={1}>
              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrow />}
                onClick={startStreaming}
                disabled={isStreaming}
              >
                Start Streaming
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Stop />}
                onClick={stopStreaming}
                disabled={!isStreaming}
              >
                Stop Streaming
              </Button>
            </Box>
          </Box>
          
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          
          {/* Active Subscriptions */}
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              Active Subscriptions:
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {Array.from(subscriptions).map((stream) => (
                <Chip
                  key={stream}
                  label={stream}
                  color="primary"
                  size="small"
                  onDelete={() => unsubscribeFromStream(stream)}
                />
              ))}
              {subscriptions.size === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No active subscriptions
                </Typography>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Stock Prices */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6">
                  📈 Live Stock Prices
                </Typography>
                <IconButton onClick={() => setStockPrices([])} size="small">
                  <Refresh />
                </IconButton>
              </Box>
              
              {stockPrices.length === 0 ? (
                <Box textAlign="center" py={3}>
                  <Typography color="text.secondary">
                    {isStreaming ? 'Waiting for data...' : 'Start streaming to see live prices'}
                  </Typography>
                </Box>
              ) : (
                <List dense>
                  {stockPrices.map((stock, index) => (
                    <React.Fragment key={stock.symbol}>
                      <ListItem>
                        <ListItemIcon>
                          <SignalCellularAlt color="primary" />
                        </ListItemIcon>
                        <Box sx={{ flexGrow: 1 }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {stock.symbol}
                            </Typography>
                            <Typography variant="h6" color="primary">
                              ${stock.price?.toFixed(2) || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            {formatPriceChange(stock.change, stock.change_percent)}
                            <Typography variant="caption" display="block">
                              Volume: {stock.volume?.toLocaleString() || 'N/A'} | 
                              Updated: {formatTimestamp(stock.timestamp)}
                            </Typography>
                          </Box>
                        </Box>
                      </ListItem>
                      {index < stockPrices.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Portfolio Updates */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                💼 Portfolio Performance
              </Typography>
              
              {!portfolioData ? (
                <Box textAlign="center" py={3}>
                  <Typography color="text.secondary">
                    {isStreaming ? 'Waiting for data...' : 'Start streaming to see portfolio updates'}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Box textAlign="center" mb={3}>
                    <Typography variant="h4" color="primary" gutterBottom>
                      ${portfolioData.total_value?.toLocaleString() || 'N/A'}
                    </Typography>
                    <Typography variant="h6" color="success">
                      +${portfolioData.daily_change?.toFixed(2) || 'N/A'} ({portfolioData.daily_change_percent?.toFixed(2) || 'N/A'}%)
                    </Typography>
                  </Box>
                  
                  <Typography variant="subtitle2" gutterBottom>
                    Top Performers:
                  </Typography>
                  <List dense>
                    {portfolioData.top_performers?.map((stock, index) => (
                      <ListItem key={index}>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {stock.symbol}
                          </Typography>
                          <Typography variant="body2" color="success">
                            +${stock.change?.toFixed(2) || 'N/A'} (+${stock.change_percent?.toFixed(2) || 'N/A'}%)
                          </Typography>
                        </Box>
                      </ListItem>
                    ))}
                  </List>
                  
                  <Typography variant="subtitle2" gutterBottom>
                    Worst Performers:
                  </Typography>
                  <List dense>
                    {portfolioData.worst_performers?.map((stock, index) => (
                      <ListItem key={index}>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {stock.symbol}
                          </Typography>
                          <Typography variant="body2" color="error">
                            ${stock.change?.toFixed(2) || 'N/A'} (${stock.change_percent?.toFixed(2) || 'N/A'}%)
                          </Typography>
                        </Box>
                      </ListItem>
                    ))}
                  </List>
                  
                  <Typography variant="caption" color="text.secondary" display="block" textAlign="center" mt={2}>
                    Updated: {formatTimestamp(portfolioData.timestamp)}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Market News */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📰 Live Market News
              </Typography>
              
              {newsData.length === 0 ? (
                <Box textAlign="center" py={3}>
                  <Typography color="text.secondary">
                    {isStreaming ? 'Waiting for news...' : 'Start streaming to see live news'}
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {newsData.map((news, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <NewReleases color="primary" />
                            <Typography variant="subtitle2" color="primary">
                              {news.symbol}
                            </Typography>
                            <Chip
                              label={news.sentiment}
                              size="small"
                              color={news.sentiment === 'positive' ? 'success' : news.sentiment === 'negative' ? 'error' : 'default'}
                            />
                          </Box>
                          
                          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                            {news.title}
                          </Typography>
                          
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {news.summary}
                          </Typography>
                          
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                              {formatTimestamp(news.published)}
                            </Typography>
                            {news.url && (
                              <Button
                                size="small"
                                href={news.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Read More
                              </Button>
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RealTimeData;
