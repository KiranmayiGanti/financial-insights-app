import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Slider,
  Chip,
  Alert,
  Skeleton,
  LinearProgress,
  Collapse,
  Paper,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Tooltip,
  Divider,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Speed,
  Memory,
  NetworkCheck,
  ShowChart,
  PieChart,
  BarChart,
  Timeline,
  ExpandMore,
  PlayArrow,
  Pause,
  Refresh,
  Settings,
  FilterList,
  Sort,
  Visibility,
  VisibilityOff,
  SentimentSatisfied,
  SentimentDissatisfied,
  SentimentNeutral,
  Psychology,
  Analytics,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  PsychologyAlt,
  Assessment,
  Insights,
  TrendingUp as TrendingUpIcon2
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { NewsSentimentFeed } from './NewsSentimentFeed';
import { useMCPContext } from '../contexts/MCPContext';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useAnalytics } from '../hooks/useAnalytics';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Demo configuration
const DEMO_CONFIG = {
  // Real-time simulation
  REALTIME: {
    UPDATE_INTERVAL: 3000,
    SENTIMENT_VOLATILITY: 0.1,
    PRICE_VOLATILITY: 0.02
  },
  
  // Performance simulation
  PERFORMANCE: {
    REQUEST_DELAY: 800,
    ERROR_RATE: 0.03,
    CACHE_HIT_RATE: 0.85
  },
  
  // Demo symbols
  SYMBOLS: ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA', 'AMZN', 'META', 'NFLX'],
  
  // Sentiment categories
  SENTIMENT_CATEGORIES: [
    'STRONG_POSITIVE',
    'POSITIVE', 
    'NEUTRAL',
    'NEGATIVE',
    'STRONG_NEGATIVE'
  ]
};

// Sentiment analytics dashboard
const SentimentAnalytics = ({ data, realTimeData, performance }) => {
  const analytics = useAnalytics('SentimentAnalytics');
  
  const metrics = useMemo(() => {
    if (!data?.items) return null;
    
    const totalItems = data.items.length;
    const sentimentScores = data.items.map(item => item.sentiment);
    const averageSentiment = sentimentScores.reduce((sum, score) => sum + score, 0) / totalItems;
    const sentimentVariance = sentimentScores.reduce((sum, score) => sum + Math.pow(score - averageSentiment, 2), 0) / totalItems;
    const sentimentStdDev = Math.sqrt(sentimentVariance);
    
    // Market correlation
    const marketCorrelation = data.items.reduce((sum, item) => {
      const priceChange = realTimeData?.[item.symbol]?.change || 0;
      return sum + (item.sentiment * priceChange);
    }, 0) / totalItems;
    
    // Performance metrics
    const perfMetrics = performance.getPerformanceMetrics();
    
    return {
      totalItems,
      averageSentiment,
      sentimentStdDev,
      marketCorrelation,
      performance: perfMetrics,
      sentimentDistribution: data.items.reduce((acc, item) => {
        const category = item.sentiment > 0.5 ? 'STRONG_POSITIVE' :
                        item.sentiment > 0.1 ? 'POSITIVE' :
                        item.sentiment > -0.1 ? 'NEUTRAL' :
                        item.sentiment > -0.5 ? 'NEGATIVE' : 'STRONG_NEGATIVE';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {})
    };
  }, [data, realTimeData, performance]);
  
  if (!metrics) return null;
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Sentiment Analytics Dashboard
        </Typography>
        
        <Grid container spacing={3}>
          {/* Key Metrics */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Sentiment Metrics
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Total News Items:</Typography>
                <Typography variant="h6" color="primary">
                  {metrics.totalItems}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Average Sentiment:</Typography>
                <Typography 
                  variant="h6" 
                  color={metrics.averageSentiment > 0 ? 'success.main' : 'error.main'}
                >
                  {(metrics.averageSentiment * 100).toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Sentiment Volatility:</Typography>
                <Typography variant="h6" color="warning.main">
                  {(metrics.sentimentStdDev * 100).toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Market Correlation:</Typography>
                <Typography 
                  variant="h6" 
                  color={Math.abs(metrics.marketCorrelation) > 0.3 ? 'info.main' : 'text.secondary'}
                >
                  {metrics.marketCorrelation.toFixed(3)}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          {/* Performance Metrics */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Performance Metrics
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Response Time:</Typography>
                <Typography variant="h6" color="primary">
                  {metrics.performance.averageResponseTime.toFixed(0)}ms
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Cache Hit Rate:</Typography>
                <Typography variant="h6" color="success.main">
                  {metrics.performance.cacheHitRate.toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Total Requests:</Typography>
                <Typography variant="h6" color="info.main">
                  {metrics.performance.totalRequests}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Batched Requests:</Typography>
                <Typography variant="h6" color="secondary.main">
                  {metrics.performance.batchedRequests}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
        
        {/* Sentiment Distribution Chart */}
        <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" gutterBottom>
            Sentiment Distribution
          </Typography>
          
          <Grid container spacing={1}>
            {Object.entries(metrics.sentimentDistribution).map(([category, count]) => {
              const percentage = ((count / metrics.totalItems) * 100).toFixed(1);
              const color = category.includes('POSITIVE') ? 'success.main' : 
                           category.includes('NEGATIVE') ? 'error.main' : 'warning.main';
              
              return (
                <Grid item xs={12} sm={6} md={4} key={category}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1 }}>
                    <Typography variant="body2">
                      {category.replace('_', ' ')}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" fontWeight="bold" color={color}>
                        {count}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ({percentage}%)
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={percentage}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: color,
                        borderRadius: 4
                      }
                    }}
                  />
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};

// Real-time simulation controls
const RealTimeControls = ({ 
  isEnabled, 
  onToggle, 
  updateInterval, 
  onIntervalChange,
  sentimentVolatility,
  onSentimentVolatilityChange,
  priceVolatility,
  onPriceVolatilityChange
}) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Real-time Simulation Controls
        </Typography>
        
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={isEnabled}
                  onChange={onToggle}
                  color="primary"
                />
              }
              label="Enable Simulation"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Update Interval: {updateInterval}ms
            </Typography>
            <Slider
              value={updateInterval}
              onChange={(_, value) => onIntervalChange(value)}
              min={1000}
              max={10000}
              step={1000}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Sentiment Volatility: {(sentimentVolatility * 100).toFixed(1)}%
            </Typography>
            <Slider
              value={sentimentVolatility}
              onChange={(_, value) => onSentimentVolatilityChange(value)}
              min={0.01}
              max={0.2}
              step={0.01}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Price Volatility: {(priceVolatility * 100).toFixed(1)}%
            </Typography>
            <Slider
              value={priceVolatility}
              onChange={( _, value) => onPriceVolatilityChange(value)}
              min={0.001}
              max={0.05}
              step={0.001}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// Performance controls
const PerformanceControls = ({ 
  performance,
  onClearCache,
  onClearQueues,
  onResetMetrics 
}) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Performance Controls
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Memory />}
              onClick={onClearCache}
              fullWidth
            >
              Clear Cache
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Speed />}
              onClick={onClearQueues}
              fullWidth
            >
              Clear Queues
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={onResetMetrics}
              fullWidth
            >
              Reset Metrics
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Analytics />}
              onClick={() => performance.getPerformanceMetrics()}
              fullWidth
            >
              Get Metrics
            </Button>
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Queue Status: {performance.getQueueStatus().requestQueue.totalPending} pending, 
            {performance.getQueueStatus().processingQueue.size} processing
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

// Main demo component
export const AdvancedSentimentDemo = () => {
  const analytics = useAnalytics('AdvancedSentimentDemo');
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: true,
    enablePreloading: true,
    enableCaching: true,
    enableMonitoring: true,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('AdvancedSentimentDemo', 'batch_completed', batchInfo);
    },
    onPerformanceAlert: (alert) => {
      analytics.trackComponent('AdvancedSentimentDemo', 'performance_alert', alert);
    }
  });
  
  // Demo state
  const [activeTab, setActiveTab] = useState(0);
  const [isSimulationEnabled, setIsSimulationEnabled] = useState(true);
  const [updateInterval, setUpdateInterval] = useState(DEMO_CONFIG.REALTIME.UPDATE_INTERVAL);
  const [sentimentVolatility, setSentimentVolatility] = useState(DEMO_CONFIG.REALTIME.SENTIMENT_VOLATILITY);
  const [priceVolatility, setPriceVolatility] = useState(DEMO_CONFIG.REALTIME.PRICE_VOLATILITY);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [selectedSymbols, setSelectedSymbols] = useState(DEMO_CONFIG.SYMBOLS.slice(0, 4));
  const [maxItems, setMaxItems] = useState(50);
  const [minConfidence, setMinConfidence] = useState(0.7);
  
  // Simulated real-time data
  const [simulatedStreamData, setSimulatedStreamData] = useState({});
  const [isStreamConnected, setIsStreamConnected] = useState(true);
  
  // Simulate real-time updates
  useEffect(() => {
    if (!isSimulationEnabled) return;
    
    const interval = setInterval(() => {
      // Simulate sentiment and price changes
      const newData = {};
      
      selectedSymbols.forEach(symbol => {
        const currentSentiment = simulatedStreamData[symbol]?.sentiment || 0;
        const currentPrice = simulatedStreamData[symbol]?.price || 100 + Math.random() * 900;
        
        // Simulate sentiment changes
        const sentimentChange = (Math.random() - 0.5) * 2 * sentimentVolatility;
        const newSentiment = Math.max(-1, Math.min(1, currentSentiment + sentimentChange));
        
        // Simulate price changes
        const priceChange = (Math.random() - 0.5) * 2 * priceVolatility * currentPrice;
        const newPrice = Math.max(1, currentPrice + priceChange);
        const priceChangePercent = (priceChange / currentPrice) * 100;
        
        newData[symbol] = {
          sentiment: newSentiment,
          price: newPrice,
          change: priceChangePercent,
          volume: Math.floor(Math.random() * 1000000) + 100000,
          timestamp: Date.now()
        };
      });
      
      setSimulatedStreamData(newData);
      
      // Track performance
      trackPerformance('demo_sentiment_simulation', 50, 'success');
      
    }, updateInterval);
    
    return () => clearInterval(interval);
  }, [isSimulationEnabled, updateInterval, sentimentVolatility, priceVolatility, selectedSymbols, simulatedStreamData, trackPerformance]);
  
  // Simulate connection issues
  useEffect(() => {
    if (!isSimulationEnabled) return;
    
    const connectionInterval = setInterval(() => {
      if (Math.random() < 0.05) { // 5% chance of connection issue
        setIsStreamConnected(false);
        setTimeout(() => setIsStreamConnected(true), 3000);
      }
    }, 15000);
    
    return () => clearInterval(connectionInterval);
  }, [isSimulationEnabled]);
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    analytics.trackComponent('AdvancedSentimentDemo', 'tab_changed', { tab: newValue });
  };
  
  // Handle real-time toggle
  const handleSimulationToggle = () => {
    setIsSimulationEnabled(!isSimulationEnabled);
    analytics.trackComponent('AdvancedSentimentDemo', 'simulation_toggled', { enabled: !isSimulationEnabled });
  };
  
  // Handle performance actions
  const handleClearCache = () => {
    performance.clearCache();
    analytics.trackComponent('AdvancedSentimentDemo', 'cache_cleared');
  };
  
  const handleClearQueues = () => {
    performance.clearQueues();
    analytics.trackComponent('AdvancedSentimentDemo', 'queues_cleared');
  };
  
  const handleResetMetrics = () => {
    performance.resetMetrics();
    analytics.trackComponent('AdvancedSentimentDemo', 'metrics_reset');
  };
  
  // Handle news selection
  const handleNewsSelect = (news) => {
    analytics.trackComponent('AdvancedSentimentDemo', 'news_selected', {
      newsId: news.id,
      symbol: news.symbol
    });
  };
  
  // Handle news interaction
  const handleNewsInteraction = (interactionType, news) => {
    analytics.trackComponent('AdvancedSentimentDemo', 'news_interaction', {
      type: interactionType,
      newsId: news.id,
      symbol: news.symbol
    });
  };
  
  return (
    <MCPErrorBoundary agent="AdvancedSentimentDemo">
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Advanced Sentiment Analysis Demo
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          This demo showcases advanced sentiment analysis with real-time updates, 
          performance optimization, and comprehensive analytics.
        </Typography>
        
        {/* Controls Toggle */}
        <Box sx={{ mb: 2, textAlign: 'right' }}>
          <Button
            variant="outlined"
            startIcon={<Settings />}
            onClick={() => setShowControls(!showControls)}
            size="small"
          >
            {showControls ? 'Hide' : 'Show'} Controls
          </Button>
        </Box>
        
        {/* Controls Section */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Analytics Dashboard */}
              {showAnalytics && (
                <SentimentAnalytics
                  data={{ items: [] }} // Placeholder for demo
                  realTimeData={simulatedStreamData}
                  performance={performance}
                />
              )}
              
              {/* Real-time Controls */}
              <RealTimeControls
                isEnabled={isSimulationEnabled}
                onToggle={handleSimulationToggle}
                updateInterval={updateInterval}
                onIntervalChange={setUpdateInterval}
                sentimentVolatility={sentimentVolatility}
                onSentimentVolatilityChange={setSentimentVolatility}
                priceVolatility={priceVolatility}
                onPriceVolatilityChange={setPriceVolatility}
              />
              
              {/* Performance Controls */}
              <PerformanceControls
                performance={performance}
                onClearCache={handleClearCache}
                onClearQueues={handleClearQueues}
                onResetMetrics={handleResetMetrics}
              />
              
              {/* Configuration Controls */}
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Configuration
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Selected Symbols</InputLabel>
                        <Select
                          multiple
                          value={selectedSymbols}
                          onChange={(e) => setSelectedSymbols(e.target.value)}
                          renderValue={(selected) => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {selected.map((value) => (
                                <Chip key={value} label={value} size="small" />
                              ))}
                            </Box>
                          )}
                        >
                          {DEMO_CONFIG.SYMBOLS.map((symbol) => (
                            <MenuItem key={symbol} value={symbol}>
                              {symbol}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" gutterBottom>
                        Max Items: {maxItems}
                      </Typography>
                      <Slider
                        value={maxItems}
                        onChange={(_, value) => setMaxItems(value)}
                        min={10}
                        max={100}
                        step={10}
                        valueLabelDisplay="auto"
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={3}>
                      <Typography variant="body2" gutterBottom>
                        Min Confidence: {(minConfidence * 100).toFixed(0)}%
                      </Typography>
                      <Slider
                        value={minConfidence}
                        onChange={(_, value) => setMinConfidence(value)}
                        min={0.1}
                        max={1.0}
                        step={0.1}
                        valueLabelDisplay="auto"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Sentiment Feed */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Sentiment Feed</Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip
                      label={`${selectedSymbols.length} symbols`}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                    <Chip
                      label={isStreamConnected ? 'Live' : 'Offline'}
                      size="small"
                      color={isStreamConnected ? 'success' : 'error'}
                      icon={isStreamConnected ? <TrendingUp /> : <TrendingDown />}
                    />
                  </Box>
                </Box>
                
                <NewsSentimentFeed
                  symbols={selectedSymbols}
                  showSummary={false}
                  showControls={false}
                  enableRealTime={isSimulationEnabled}
                  enablePerformanceOptimization={true}
                  maxItems={maxItems}
                  minConfidence={minConfidence}
                  onNewsSelect={handleNewsSelect}
                  onNewsInteraction={handleNewsInteraction}
                  compact={false}
                />
              </CardContent>
            </Card>
          </Grid>
          
          {/* Sidebar */}
          <Grid item xs={12} lg={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* System Status */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    System Status
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Simulation</Typography>
                      <Chip
                        label={isSimulationEnabled ? 'Active' : 'Inactive'}
                        size="small"
                        color={isSimulationEnabled ? 'success' : 'default'}
                        icon={isSimulationEnabled ? <PlayArrow /> : <Pause />}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Performance Optimization</Typography>
                      <Chip
                        label="Active"
                        size="small"
                        color="success"
                        icon={<Speed />}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Cache Status</Typography>
                      <Chip
                        label={`${performance.getQueueStatus().cache.size} items`}
                        size="small"
                        color="primary"
                        icon={<Memory />}
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
              
              {/* Real-time Data Preview */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Real-time Data
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {Object.entries(simulatedStreamData).slice(0, 6).map(([symbol, data]) => (
                      <Box key={symbol} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">{symbol}</Typography>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="body2" component="div">
                            ${data.price.toFixed(2)}
                          </Typography>
                          <Typography
                            variant="caption"
                            color={data.change >= 0 ? 'success.main' : 'error.main'}
                          >
                            {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}%
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
              
              {/* Display Options */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Display Options
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={showAnalytics}
                          onChange={(e) => setShowAnalytics(e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Show Analytics Dashboard"
                    />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={isSimulationEnabled}
                          onChange={handleSimulationToggle}
                          color="primary"
                        />
                      }
                      label="Enable Real-time Simulation"
                    />
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
        
        {/* Information Section */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Demo Features
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Real-time Integration
                </Typography>
                <ul>
                  <li>Live sentiment updates with configurable volatility</li>
                  <li>Real-time price impact correlation</li>
                  <li>Dynamic sentiment categorization</li>
                  <li>Connection status monitoring</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Performance Optimization
                </Typography>
                <ul>
                  <li>Batch request processing</li>
                  <li>Intelligent data preloading</li>
                  <li>Smart caching with TTL</li>
                  <li>Memory usage monitoring</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Advanced Analytics
                </Typography>
                <ul>
                  <li>Comprehensive sentiment metrics</li>
                  <li>Market correlation analysis</li>
                  <li>Performance monitoring</li>
                  <li>Real-time data visualization</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  User Experience
                </Typography>
                <ul>
                  <li>Virtualized rendering for large datasets</li>
                  <li>Interactive sentiment filtering</li>
                  <li>Expandable news details</li>
                  <li>Responsive design with animations</li>
                </ul>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </MCPErrorBoundary>
  );
};

export default AdvancedSentimentDemo;
