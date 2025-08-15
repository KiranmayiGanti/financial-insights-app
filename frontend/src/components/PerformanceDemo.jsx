import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Alert,
  Divider,
  Chip,
  LinearProgress,
  Tabs,
  Tab
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  PERF_CONFIG,
  OptimizedNewsFeed,
  OptimizedHoldingsList,
  OptimizedMarketDataGrid,
  LazyCharts,
  LazyVisualizations,
  LazyAdvancedAnalytics,
  LazyPortfolioOptimizer,
  LazyRiskAssessment,
  PerformanceMonitor,
  useDebounce,
  useThrottle,
  useIntersectionObserver
} from '../config/PerformanceConfig';
import { useWindowSize, useWindowBreakpoints } from '../hooks/useWindowSize';

// Sample data for demonstration
const SAMPLE_NEWS = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  title: `Financial News Item ${i + 1}`,
  source: `Source ${i % 5 + 1}`,
  publishedDate: new Date(Date.now() - i * 3600000).toISOString(),
  sentimentScore: (Math.random() - 0.5) * 2,
  sectors: ['Technology', 'Finance', 'Healthcare'].slice(0, (i % 3) + 1)
}));

const SAMPLE_HOLDINGS = Array.from({ length: 150 }, (_, i) => ({
  id: i + 1,
  symbol: `STOCK${String.fromCharCode(65 + (i % 26))}${i % 100}`,
  companyName: `Company ${i + 1}`,
  quantity: Math.floor(Math.random() * 1000) + 100,
  currentPrice: Math.random() * 500 + 10,
  changePercent: (Math.random() - 0.5) * 20,
  totalValue: Math.random() * 50000 + 1000
}));

const SAMPLE_MARKET_DATA = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  symbol: `TICKER${String.fromCharCode(65 + (i % 26))}${i % 100}`,
  companyName: `Market Company ${i + 1}`,
  price: Math.random() * 1000 + 1,
  changePercent: (Math.random() - 0.5) * 30,
  volume: Math.floor(Math.random() * 10000000) + 100000
}));

export function PerformanceDemo() {
  const [activeTab, setActiveTab] = useState(0);
  const [showPerformanceMetrics, setShowPerformanceMetrics] = useState(true);
  const [enableVirtualization, setEnableVirtualization] = useState(true);
  const [enableLazyLoading, setEnableLazyLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [performanceData, setPerformanceData] = useState({});

  const { width, height } = useWindowSize();
  const breakpoints = useWindowBreakpoints();

  // Debounced search
  const debouncedSearchTerm = useDebounce(searchTerm, PERF_CONFIG.DEBOUNCE.search);

  // Throttled window size updates
  const throttledWidth = useThrottle(width, PERF_CONFIG.THROTTLE.resize);

  // Intersection observer for performance monitoring
  const [performanceRef, isPerformanceVisible] = useIntersectionObserver({
    threshold: 0.1
  });

  // Performance monitoring
  useEffect(() => {
    if (isPerformanceVisible && showPerformanceMetrics) {
      const memoryUsage = PerformanceMonitor.getMemoryUsage();
      setPerformanceData({
        memory: memoryUsage,
        timestamp: new Date().toISOString(),
        windowSize: { width: throttledWidth, height },
        breakpoints
      });
    }
  }, [isPerformanceVisible, showPerformanceMetrics, throttledWidth, height, breakpoints]);

  // Measure component render performance
  const measureRender = (componentName, callback) => {
    return PerformanceMonitor.measureRender(componentName, callback);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleNewsItemClick = (item) => {
    console.log('News item clicked:', item);
  };

  const handleHoldingClick = (holding) => {
    console.log('Holding clicked:', holding);
  };

  const handleMarketDataClick = (item) => {
    console.log('Market data clicked:', item);
  };

  const filteredNews = SAMPLE_NEWS.filter(item =>
    item.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    item.source.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  const filteredHoldings = SAMPLE_HOLDINGS.filter(holding =>
    holding.symbol.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    holding.companyName.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  const filteredMarketData = SAMPLE_MARKET_DATA.filter(item =>
    item.symbol.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    item.companyName.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h3" component="h1" gutterBottom align="center" fontWeight="bold">
          🚀 Performance Optimization Demo
        </Typography>
        <Typography variant="h6" color="text.secondary" align="center" gutterBottom>
          Virtualization, Lazy Loading, and Performance Monitoring
        </Typography>
      </motion.div>

      {/* Performance Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card sx={{ mb: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Performance Controls
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Toggle performance features and monitor system performance
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                        checked={enableVirtualization}
                        onChange={(e) => setEnableVirtualization(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Enable Virtualization"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableLazyLoading}
                        onChange={(e) => setEnableLazyLoading(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Enable Lazy Loading"
                  />
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Performance Metrics */}
      {showPerformanceMetrics && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card sx={{ mb: 4, bgcolor: 'info.light' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom color="info.dark">
                📊 Performance Metrics
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Memory Usage
                  </Typography>
                  {performanceData.memory ? (
                    <Box>
                      <Typography variant="body2">
                        Used: {performanceData.memory.used} MB
                      </Typography>
                      <Typography variant="body2">
                        Total: {performanceData.memory.total} MB
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={(performanceData.memory.used / performanceData.memory.limit) * 100}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  ) : (
                    <Typography variant="body2">Not available</Typography>
                  )}
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Window Size
                  </Typography>
                  <Typography variant="body2">
                    {performanceData.windowSize?.width} × {performanceData.windowSize?.height}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Breakpoints
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {Object.entries(breakpoints).map(([key, value]) => (
                      <Chip 
                        key={key}
                        label={key}
                        size="small"
                        color={value ? 'success' : 'default'}
                        variant={value ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Last Updated
                  </Typography>
                  <Typography variant="body2">
                    {performanceData.timestamp ? new Date(performanceData.timestamp).toLocaleTimeString() : 'Never'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Configuration Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card sx={{ mb: 4, bgcolor: 'success.light' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="success.dark">
              ⚙️ Performance Configuration
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  SWR Configuration
                </Typography>
                <Typography variant="body2" component="pre" sx={{ fontSize: '12px', overflow: 'auto' }}>
                  {JSON.stringify(PERF_CONFIG.SWR.default, null, 2)}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Virtualization Settings
                </Typography>
                <Typography variant="body2" component="pre" sx={{ fontSize: '12px', overflow: 'auto' }}>
                  {JSON.stringify(PERF_CONFIG.VIRTUALIZATION, null, 2)}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Cache Configuration
                </Typography>
                <Typography variant="body2" component="pre" sx={{ fontSize: '12px', overflow: 'auto' }}>
                  {JSON.stringify(PERF_CONFIG.CACHE, null, 2)}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Demo Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
              <Tab label="Virtualized News Feed" />
              <Tab label="Virtualized Holdings" />
              <Tab label="Virtualized Market Data" />
              <Tab label="Lazy Loading" />
            </Tabs>

            {/* Tab 1: Virtualized News Feed */}
            {activeTab === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Virtualized News Feed ({filteredNews.length} items)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Efficiently renders large lists using virtualization. Only visible items are rendered in the DOM.
                </Typography>
                
                {enableVirtualization ? (
                  <OptimizedNewsFeed 
                    items={filteredNews}
                    onItemClick={handleNewsItemClick}
                    showSentiment={true}
                    maxHeight={500}
                  />
                ) : (
                  <Box sx={{ height: 500, overflow: 'auto', bgcolor: 'action.hover', p: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Virtualization disabled. This would render all {filteredNews.length} items in the DOM.
                    </Typography>
                  </Box>
                )}
              </Box>
            )}

            {/* Tab 2: Virtualized Holdings */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Virtualized Holdings List ({filteredHoldings.length} items)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Optimized for portfolio management with smooth scrolling and efficient rendering.
                </Typography>
                
                {enableVirtualization ? (
                  <OptimizedHoldingsList 
                    holdings={filteredHoldings}
                    onHoldingClick={handleHoldingClick}
                    showPerformance={true}
                  />
                ) : (
                  <Box sx={{ height: 400, overflow: 'auto', bgcolor: 'action.hover', p: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Virtualization disabled. This would render all {filteredHoldings.length} holdings in the DOM.
                    </Typography>
                  </Box>
                )}
              </Box>
            )}

            {/* Tab 3: Virtualized Market Data */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Virtualized Market Data Grid ({filteredMarketData.length} items)
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Responsive grid layout with virtualization for optimal performance on all devices.
                </Typography>
                
                {enableVirtualization ? (
                  <OptimizedMarketDataGrid 
                    marketData={filteredMarketData}
                    columns={4}
                    onItemClick={handleMarketDataClick}
                  />
                ) : (
                  <Box sx={{ height: 600, overflow: 'auto', bgcolor: 'action.hover', p: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Virtualization disabled. This would render all {filteredMarketData.length} market data items in the DOM.
                    </Typography>
                  </Box>
                )}
              </Box>
            )}

            {/* Tab 4: Lazy Loading */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Lazy Loading Components
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Components are loaded only when needed, reducing initial bundle size and improving performance.
                </Typography>
                
                {enableLazyLoading ? (
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <LazyCharts data={{ sample: 'data' }} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <LazyVisualizations data={{ sample: 'data' }} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <LazyAdvancedAnalytics data={{ sample: 'data' }} />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <LazyPortfolioOptimizer data={{ sample: 'data' }} />
                    </Grid>
                    <Grid item xs={12}>
                      <LazyRiskAssessment data={{ sample: 'data' }} />
                    </Grid>
                  </Grid>
                ) : (
                  <Box sx={{ bgcolor: 'action.hover', p: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Lazy loading disabled. All components would be loaded immediately.
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Performance Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Card sx={{ bgcolor: 'warning.light' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom color="warning.dark">
              💡 Performance Tips
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Virtualization
                </Typography>
                <Typography variant="body2" color="warning.dark">
                  • Only render visible items<br/>
                  • Use fixed item sizes when possible<br/>
                  • Adjust overscan based on scroll speed
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Lazy Loading
                </Typography>
                <Typography variant="body2" color="warning.dark">
                  • Split code into smaller chunks<br/>
                  • Load components on demand<br/>
                  • Use Suspense boundaries
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom>
                  Data Fetching
                </Typography>
                <Typography variant="body2" color="warning.dark">
                  • Use SWR for caching<br/>
                  • Implement proper error handling<br/>
                  • Set appropriate refresh intervals
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Performance monitoring ref */}
      <div ref={performanceRef} style={{ height: '1px' }} />
    </Container>
  );
}

export default PerformanceDemo;
