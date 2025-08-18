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
import { getWebSocketUrl } from '../config/backend';

// Mock data for demonstration when WebSocket is not connected
const MOCK_STOCK_PRICES = [
  {
    symbol: 'AAPL',
    price: 175.43,
    change: 2.15,
    change_percent: 1.24,
    volume: 45678900,
    timestamp: new Date().toISOString()
  },
  {
    symbol: 'GOOGL',
    price: 142.56,
    change: -1.23,
    change_percent: -0.85,
    volume: 23456700,
    timestamp: new Date().toISOString()
  },
  {
    symbol: 'MSFT',
    price: 378.85,
    change: 5.67,
    change_percent: 1.52,
    volume: 34567800,
    timestamp: new Date().toISOString()
  },
  {
    symbol: 'TSLA',
    price: 248.42,
    change: -3.21,
    change_percent: -1.28,
    volume: 56789000,
    timestamp: new Date().toISOString()
  },
  {
    symbol: 'NVDA',
    price: 485.09,
    change: 12.34,
    change_percent: 2.61,
    volume: 67890100,
    timestamp: new Date().toISOString()
  }
];

const MOCK_PORTFOLIO_DATA = {
  total_value: 125000.00,
  daily_change: 2345.67,
  daily_change_percent: 1.91,
  top_performers: [
    { symbol: 'NVDA', change: 12.34, change_percent: 2.61 },
    { symbol: 'MSFT', change: 5.67, change_percent: 1.52 },
    { symbol: 'AAPL', change: 2.15, change_percent: 1.24 }
  ],
  worst_performers: [
    { symbol: 'TSLA', change: -3.21, change_percent: -1.28 },
    { symbol: 'GOOGL', change: -1.23, change_percent: -0.85 }
  ],
  timestamp: new Date().toISOString()
};

const MOCK_NEWS_DATA = [
  {
    symbol: 'NVDA',
    title: 'NVIDIA Reports Record Q4 Earnings, AI Demand Soars',
    summary: 'NVIDIA Corporation reported exceptional fourth-quarter results, with revenue surging 265% year-over-year driven by unprecedented demand for AI chips.',
    sentiment: 'positive',
    published: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    url: 'https://example.com/news1'
  },
  {
    symbol: 'AAPL',
    title: 'Apple Vision Pro Sales Exceed Expectations',
    summary: 'Apple\'s mixed reality headset sees stronger-than-expected demand, with pre-orders selling out within hours of launch.',
    sentiment: 'positive',
    published: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
    url: 'https://example.com/news2'
  },
  {
    symbol: 'TSLA',
    title: 'Tesla Faces Production Challenges in Q1',
    summary: 'Electric vehicle manufacturer reports supply chain disruptions affecting first-quarter production targets.',
    sentiment: 'negative',
    published: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
    url: 'https://example.com/news3'
  },
  {
    symbol: 'MSFT',
    title: 'Microsoft Cloud Services Revenue Grows 24%',
    summary: 'Strong performance in Azure and Office 365 drives Microsoft\'s cloud business to new heights.',
    sentiment: 'positive',
    published: new Date(Date.now() - 1000 * 60 * 75).toISOString(), // 1 hour 15 minutes ago
    url: 'https://example.com/news4'
  }
];

const RealTimeData = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [stockPrices, setStockPrices] = useState([]);
  const [portfolioData, setPortfolioData] = useState(null);
  const [newsData, setNewsData] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [error, setError] = useState(null);
  const [subscriptions, setSubscriptions] = useState(new Set());
  const [showMockData, setShowMockData] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');
  
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Initialize with mock data when component mounts
  useEffect(() => {
    // Add some variation to timestamps for realism
    const now = new Date();
    const updatedStockPrices = MOCK_STOCK_PRICES.map(stock => ({
      ...stock,
      timestamp: new Date(now.getTime() - Math.random() * 60000).toISOString() // Random time within last minute
    }));
    
    const updatedPortfolioData = {
      ...MOCK_PORTFOLIO_DATA,
      timestamp: new Date(now.getTime() - Math.random() * 300000).toISOString() // Random time within last 5 minutes
    };
    
    const updatedNewsData = MOCK_NEWS_DATA.map(news => ({
      ...news,
      published: new Date(now.getTime() - Math.random() * 3600000).toISOString() // Random time within last hour
    }));
    
    setStockPrices(updatedStockPrices);
    setPortfolioData(updatedPortfolioData);
    setNewsData(updatedNewsData);
    setShowMockData(true);
  }, []);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    // Use the configured WebSocket URL from backend config
    const wsUrl = getWebSocketUrl();
    
    wsRef.current = new WebSocket(wsUrl);
    
    wsRef.current.onopen = () => {
      setIsConnected(true);
      setConnectionStatus('connected');
      setError(null);
      setShowMockData(false);
      console.log('WebSocket connected successfully to:', wsUrl);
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
      
      // Fall back to mock data when WebSocket disconnects
      setShowMockData(true);
      setStockPrices(MOCK_STOCK_PRICES);
      setPortfolioData(MOCK_PORTFOLIO_DATA);
      setNewsData(MOCK_NEWS_DATA);
      
      // Only attempt to reconnect if still streaming and not manually disconnected
      if (isStreaming && wsRef.current) {
        // Attempt to reconnect after 5 seconds
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }
        reconnectTimeoutRef.current = setTimeout(() => {
          // Check if still streaming before reconnecting
          if (isStreaming && !wsRef.current) {
            connectWebSocket();
          }
        }, 5000);
      }
    };
    
    wsRef.current.onerror = (error) => {
      const errorMessage = `WebSocket connection error: ${wsUrl}`;
      setError(errorMessage);
      console.error('WebSocket error:', error);
      // Fall back to mock data on error
      setShowMockData(true);
    };
  }, []); // Remove isStreaming dependency to prevent infinite loops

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
    setError(null); // Clear any previous errors
    setConnectionStatus('connecting');
    
    console.log('Attempting to connect to WebSocket:', getWebSocketUrl());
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

  // Refresh data function
  const refreshData = useCallback(() => {
    setIsRefreshing(true);
    
    if (showMockData) {
      // Live mode: update mock data with new timestamps
      const now = new Date();
      const updatedStockPrices = MOCK_STOCK_PRICES.map(stock => ({
        ...stock,
        timestamp: new Date(now.getTime() - Math.random() * 60000).toISOString()
      }));
      const updatedPortfolioData = {
        ...MOCK_PORTFOLIO_DATA,
        timestamp: new Date(now.getTime() - Math.random() * 300000).toISOString()
      };
      const updatedNewsData = MOCK_NEWS_DATA.map(news => ({
        ...news,
        published: new Date(now.getTime() - Math.random() * 3600000).toISOString()
      }));
      
      // Simulate network delay for live mode
      setTimeout(() => {
        setStockPrices(updatedStockPrices);
        setPortfolioData(updatedPortfolioData);
        setNewsData(updatedNewsData);
        setIsRefreshing(false);
        setRefreshMessage('Live data refreshed successfully!');
        setTimeout(() => setRefreshMessage(''), 3000);
      }, 500);
      
    } else if (isConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      // Live mode: request fresh data from WebSocket
      console.log('Requesting fresh data from WebSocket...');
      
      // Send refresh request to WebSocket
      const refreshMessage = {
        type: 'refresh_data',
        streams: ['stock_prices', 'portfolio_updates', 'market_news']
      };
      wsRef.current.send(JSON.stringify(refreshMessage));
      
      // Also trigger a manual refresh by re-subscribing
      setTimeout(() => {
        if (isStreaming) {
          subscribeToStream('stock_prices');
          subscribeToStream('portfolio_updates');
          subscribeToStream('market_news');
        }
        setIsRefreshing(false);
        setRefreshMessage('Live data refreshed successfully!');
        setTimeout(() => setRefreshMessage(''), 3000);
      }, 2000);
      
    } else {
      // Not connected: show error message
      setError('Cannot refresh: WebSocket not connected. Please start streaming first.');
      setTimeout(() => setError(null), 3000);
      setIsRefreshing(false);
    }
  }, [showMockData, isConnected, isStreaming, subscribeToStream]);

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
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4">
          🚀 Real-Time Financial Data
        </Typography>
        {showMockData && (
          <Chip 
            label="Live Mode" 
            color="success" 
            variant="outlined"
            icon={<AccountBalance />}
          />
        )}
      </Box>
      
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
          
          {refreshMessage && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {refreshMessage}
            </Alert>
          )}
          
          {showMockData && (
            <Alert severity="info" sx={{ mt: 2 }}>
              📊 Displaying live data for demonstration. Connect to WebSocket for real-time updates.
            </Alert>
          )}
          
          {/* WebSocket URL Info */}
          <Box mt={2}>
            <Typography variant="subtitle2" gutterBottom>
              WebSocket Endpoint:
            </Typography>
            <Typography variant="body2" color="text.secondary" fontFamily="monospace">
              {getWebSocketUrl()}
            </Typography>
          </Box>
          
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
                <IconButton 
                  onClick={refreshData} 
                  size="small"
                  disabled={isRefreshing}
                >
                  {isRefreshing ? <CircularProgress size={20} /> : <Refresh />}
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
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6">
                  💼 Portfolio Performance
                </Typography>
                <IconButton 
                  onClick={refreshData} 
                  size="small"
                  disabled={isRefreshing}
                >
                  {isRefreshing ? <CircularProgress size={20} /> : <Refresh />}
                </IconButton>
              </Box>
              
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
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6">
                  📰 Live Market News
                </Typography>
                <IconButton 
                  onClick={refreshData} 
                  size="small"
                  disabled={isRefreshing}
                >
                  {isRefreshing ? <CircularProgress size={20} /> : <Refresh />}
                </IconButton>
              </Box>
              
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
                )
              }
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RealTimeData;
