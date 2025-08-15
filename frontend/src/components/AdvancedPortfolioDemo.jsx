import React, { useState, useEffect } from 'react';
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
  Divider,
  Paper,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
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
  Settings
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { PortfolioChart } from './PortfolioChart';
import { useMCPContext } from '../contexts/MCPContext';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useAnalytics } from '../hooks/useAnalytics';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Demo configuration
const DEMO_CONFIG = {
  // Real-time simulation
  REALTIME: {
    UPDATE_INTERVAL: 2000,
    PRICE_VOLATILITY: 0.02,
    VOLUME_VOLATILITY: 0.1
  },
  
  // Performance simulation
  PERFORMANCE: {
    REQUEST_DELAY: 1000,
    ERROR_RATE: 0.05,
    CACHE_HIT_RATE: 0.8
  },
  
  // Chart types
  CHART_TYPES: [
    { value: 'pie', label: 'Pie Chart', icon: <PieChart /> },
    { value: 'donut', label: 'Donut Chart', icon: <PieChart /> },
    { value: 'bar', label: 'Bar Chart', icon: <BarChart /> },
    { value: 'line', label: 'Line Chart', icon: <Timeline /> }
  ]
};

// Performance metrics display
const PerformanceMetrics = ({ performance, isStreamConnected, streamData }) => {
  const metrics = performance.getPerformanceMetrics();
  const queueStatus = performance.getQueueStatus();
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Performance Metrics
        </Typography>
        
        <Grid container spacing={2}>
          {/* Response Time */}
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary">
                {metrics.averageResponseTime.toFixed(0)}ms
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Avg Response Time
              </Typography>
            </Box>
          </Grid>
          
          {/* Cache Hit Rate */}
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {metrics.cacheHitRate.toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Cache Hit Rate
              </Typography>
            </Box>
          </Grid>
          
          {/* Queue Status */}
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {queueStatus.requestQueue.totalPending}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Pending Requests
              </Typography>
            </Box>
          </Grid>
          
          {/* Real-time Status */}
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color={isStreamConnected ? 'success.main' : 'error.main'}>
                {isStreamConnected ? 'Live' : 'Off'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Real-time Status
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Detailed Metrics */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Detailed Metrics
          </Typography>
          
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Total Requests: {metrics.totalRequests}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Batched Requests: {metrics.batchedRequests}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Preloaded Requests: {metrics.preloadedRequests}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Cache Size: {queueStatus.cache.size}/{queueStatus.cache.maxSize}
              </Typography>
            </Grid>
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
  volatility,
  onVolatilityChange 
}) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Real-time Controls
        </Typography>
        
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={isEnabled}
                  onChange={onToggle}
                  color="primary"
                />
              }
              label="Enable Real-time"
            />
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" gutterBottom>
              Update Interval: {updateInterval}ms
            </Typography>
            <Slider
              value={updateInterval}
              onChange={(_, value) => onIntervalChange(value)}
              min={500}
              max={5000}
              step={500}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Typography variant="body2" gutterBottom>
              Price Volatility: {(volatility * 100).toFixed(1)}%
            </Typography>
            <Slider
              value={volatility}
              onChange={(_, value) => onVolatilityChange(value)}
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

// Performance simulation controls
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
          <Grid item xs={12} sm={4}>
            <Button
              variant="outlined"
              startIcon={<Memory />}
              onClick={onClearCache}
              fullWidth
            >
              Clear Cache
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Button
              variant="outlined"
              startIcon={<Speed />}
              onClick={onClearQueues}
              fullWidth
            >
              Clear Queues
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={onResetMetrics}
              fullWidth
            >
              Reset Metrics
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
export const AdvancedPortfolioDemo = () => {
  const analytics = useAnalytics('AdvancedPortfolioDemo');
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: true,
    enablePreloading: true,
    enableCaching: true,
    enableMonitoring: true,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('AdvancedPortfolioDemo', 'batch_completed', batchInfo);
    },
    onPerformanceAlert: (alert) => {
      analytics.trackComponent('AdvancedPortfolioDemo', 'performance_alert', alert);
    }
  });
  
  // Demo state
  const [activeTab, setActiveTab] = useState(0);
  const [chartType, setChartType] = useState('pie');
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(true);
  const [updateInterval, setUpdateInterval] = useState(DEMO_CONFIG.REALTIME.UPDATE_INTERVAL);
  const [volatility, setVolatility] = useState(DEMO_CONFIG.REALTIME.PRICE_VOLATILITY);
  const [showPerformanceMetrics, setShowPerformanceMetrics] = useState(true);
  const [showControls, setShowControls] = useState(true);
  
  // Simulated real-time data
  const [simulatedStreamData, setSimulatedStreamData] = useState({});
  const [isStreamConnected, setIsStreamConnected] = useState(true);
  
  // Simulate real-time updates
  useEffect(() => {
    if (!isRealTimeEnabled) return;
    
    const interval = setInterval(() => {
      // Simulate price changes for demo symbols
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA'];
      const newData = {};
      
      symbols.forEach(symbol => {
        const currentPrice = simulatedStreamData[symbol]?.price || 100 + Math.random() * 900;
        const change = (Math.random() - 0.5) * 2 * volatility * currentPrice;
        const newPrice = Math.max(1, currentPrice + change);
        const changePercent = (change / currentPrice) * 100;
        
        newData[symbol] = {
          price: newPrice,
          change: changePercent,
          volume: Math.floor(Math.random() * 1000000) + 100000,
          timestamp: Date.now()
        };
      });
      
      setSimulatedStreamData(newData);
      
      // Track performance
      trackPerformance('demo_realtime_simulation', 50, 'success');
      
    }, updateInterval);
    
    return () => clearInterval(interval);
  }, [isRealTimeEnabled, updateInterval, volatility, simulatedStreamData, trackPerformance]);
  
  // Simulate connection issues
  useEffect(() => {
    if (!isRealTimeEnabled) return;
    
    const connectionInterval = setInterval(() => {
      if (Math.random() < 0.1) { // 10% chance of connection issue
        setIsStreamConnected(false);
        setTimeout(() => setIsStreamConnected(true), 2000);
      }
    }, 10000);
    
    return () => clearInterval(connectionInterval);
  }, [isRealTimeEnabled]);
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    analytics.trackComponent('AdvancedPortfolioDemo', 'tab_changed', { tab: newValue });
  };
  
  // Handle chart type change
  const handleChartTypeChange = (newType) => {
    setChartType(newType);
    analytics.trackComponent('AdvancedPortfolioDemo', 'chart_type_changed', { type: newType });
  };
  
  // Handle real-time toggle
  const handleRealTimeToggle = () => {
    setIsRealTimeEnabled(!isRealTimeEnabled);
    analytics.trackComponent('AdvancedPortfolioDemo', 'realtime_toggled', { enabled: !isRealTimeEnabled });
  };
  
  // Handle performance actions
  const handleClearCache = () => {
    performance.clearCache();
    analytics.trackComponent('AdvancedPortfolioDemo', 'cache_cleared');
  };
  
  const handleClearQueues = () => {
    performance.clearQueues();
    analytics.trackComponent('AdvancedPortfolioDemo', 'queues_cleared');
  };
  
  const handleResetMetrics = () => {
    performance.resetMetrics();
    analytics.trackComponent('AdvancedPortfolioDemo', 'metrics_reset');
  };
  
  // Handle portfolio data updates
  const handlePortfolioUpdate = (updatedData, streamData, meta) => {
    analytics.trackComponent('AdvancedPortfolioDemo', 'portfolio_updated', {
      updateCount: updatedData.length,
      duration: meta.duration,
      type: meta.type
    });
  };
  
  // Handle item clicks
  const handleItemClick = (symbol) => {
    analytics.trackComponent('AdvancedPortfolioDemo', 'item_clicked', { symbol });
  };
  
  return (
    <MCPErrorBoundary agent="AdvancedPortfolioDemo">
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Advanced Portfolio Demo
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          This demo showcases advanced MCP integration patterns including real-time updates, 
          performance optimization, and comprehensive monitoring.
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
              {/* Performance Metrics */}
              {showPerformanceMetrics && (
                <PerformanceMetrics
                  performance={performance}
                  isStreamConnected={isStreamConnected}
                  streamData={simulatedStreamData}
                />
              )}
              
              {/* Real-time Controls */}
              <RealTimeControls
                isEnabled={isRealTimeEnabled}
                onToggle={handleRealTimeToggle}
                updateInterval={updateInterval}
                onIntervalChange={setUpdateInterval}
                volatility={volatility}
                onVolatilityChange={setVolatility}
              />
              
              {/* Performance Controls */}
              <PerformanceControls
                performance={performance}
                onClearCache={handleClearCache}
                onClearQueues={handleClearQueues}
                onResetMetrics={handleResetMetrics}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Portfolio Chart */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Portfolio Allocation</Typography>
                  
                  {/* Chart Type Selector */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {DEMO_CONFIG.CHART_TYPES.map((type) => (
                      <Chip
                        key={type.value}
                        label={type.label}
                        icon={type.icon}
                        onClick={() => handleChartTypeChange(type.value)}
                        variant={chartType === type.value ? 'filled' : 'outlined'}
                        color={chartType === type.value ? 'primary' : 'default'}
                        sx={{ cursor: 'pointer' }}
                      />
                    ))}
                  </Box>
                </Box>
                
                <PortfolioChart
                  chartType={chartType}
                  height={500}
                  enableRealTime={isRealTimeEnabled}
                  enablePerformanceOptimization={true}
                  showSummary={true}
                  showLegend={true}
                  onItemClick={handleItemClick}
                  onDataUpdate={handlePortfolioUpdate}
                />
              </CardContent>
            </Card>
          </Grid>
          
          {/* Sidebar */}
          <Grid item xs={12} lg={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Status Cards */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    System Status
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Real-time Stream</Typography>
                      <Chip
                        label={isStreamConnected ? 'Connected' : 'Disconnected'}
                        size="small"
                        color={isStreamConnected ? 'success' : 'error'}
                        icon={isStreamConnected ? <TrendingUp /> : <TrendingDown />}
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
                    {Object.entries(simulatedStreamData).slice(0, 5).map(([symbol, data]) => (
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
              
              {/* Performance Toggle */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Display Options
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={showPerformanceMetrics}
                          onChange={(e) => setShowPerformanceMetrics(e.target.checked)}
                          color="primary"
                        />
                      }
                      label="Show Performance Metrics"
                    />
                    
                    <FormControlLabel
                      control={
                        <Switch
                          checked={isRealTimeEnabled}
                          onChange={handleRealTimeToggle}
                          color="primary"
                        />
                      }
                      label="Enable Real-time Updates"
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
                  <li>Live price updates with configurable intervals</li>
                  <li>Dynamic color coding based on performance</li>
                  <li>Enhanced tooltips with real-time data</li>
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
                  Advanced Charts
                </Typography>
                <ul>
                  <li>Multiple chart types (Pie, Donut, Bar, Line)</li>
                  <li>Interactive legends with selection</li>
                  <li>Responsive design with animations</li>
                  <li>Performance-based color schemes</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Monitoring & Analytics
                </Typography>
                <ul>
                  <li>Comprehensive performance metrics</li>
                  <li>Real-time queue monitoring</li>
                  <li>Error tracking and recovery</li>
                  <li>User interaction analytics</li>
                </ul>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </MCPErrorBoundary>
  );
};

export default AdvancedPortfolioDemo;
