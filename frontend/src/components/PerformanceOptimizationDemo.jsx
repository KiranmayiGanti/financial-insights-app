import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  AlertTitle,
  LinearProgress,
  Collapse,
  Paper,
  Tabs,
  Tab,
  TextField,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Speed,
  Memory,
  NetworkCheck,
  ExpandMore,
  ExpandLess,
  PlayArrow,
  Pause,
  Refresh,
  Clear,
  Download,
  Upload,
  History,
  Timeline,
  Analytics,
  Visibility,
  VisibilityOff,
  AutoFixHigh,
  Build,
  Engineering,
  Science,
  Psychology,
  Assessment,
  Insights,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Speed as SpeedIcon,
  Memory as MemoryIcon,
  NetworkCheck as NetworkCheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Add,
  Remove,
  Timer,
  FlashOn,
  Security,
  Shield,
  Warning as WarningIcon2,
  CheckCircle as CheckCircleIcon2,
  Cancel as CancelIcon,
  Help,
  Code,
  BugReport as BugReportIcon,
  Report,
  Notifications,
  NotificationsActive,
  NotificationsOff,
  Search,
  DataUsage,
  Storage,
  Cached,
  Queue,
  Work,
  Schedule,
  Timer as TimerIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';

// Demo configuration
const DEMO_CONFIG = {
  // Performance simulation
  PERFORMANCE: {
    SEARCH_DELAY: 500,
    PROCESSING_DELAY: 1000,
    BATCH_SIZE: 5,
    CACHE_TTL: 30000
  },
  
  // Demo data
  DEMO_DATA: {
    SEARCH_QUERIES: [
      'portfolio analysis',
      'market trends',
      'risk assessment',
      'investment strategy',
      'stock performance',
      'economic indicators',
      'sector analysis',
      'volatility metrics'
    ],
    
    PROCESSING_OPERATIONS: [
      'dataProcessing',
      'complexCalculation',
      'dataTransformation',
      'statisticalAnalysis',
      'patternRecognition'
    ]
  }
};

// Performance metrics dashboard
const PerformanceMetrics = ({ metrics, queueStatus }) => {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Performance Metrics</Typography>
          
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {metrics.averageResponseTime.toFixed(0)}ms
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Avg Response Time
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {(metrics.cacheHitRate * 100).toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Cache Hit Rate
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {(metrics.batchEfficiency * 100).toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Batch Efficiency
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main">
                {(metrics.workerUtilization * 100).toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Worker Utilization
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Expanded Metrics */}
        <Collapse in={expanded}>
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Queue Status
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="primary">
                    {queueStatus.requestQueue.totalPending}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Pending Requests
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="info.main">
                    {queueStatus.processingQueue.totalProcessing}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Processing
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="success.main">
                    {queueStatus.cache.size}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Cache Items
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="warning.main">
                    {queueStatus.workers.activeWorkers}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Active Workers
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Debounced search demo
const DebouncedSearchDemo = ({ performance }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Simulate search with debouncing
  const handleSearch = useCallback(async (query) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, DEMO_CONFIG.PERFORMANCE.SEARCH_DELAY));
    
    // Generate mock results
    const results = DEMO_CONFIG.DEMO_DATA.SEARCH_QUERIES
      .filter(q => q.toLowerCase().includes(query.toLowerCase()))
      .map(q => ({
        query: q,
        relevance: Math.random(),
        timestamp: Date.now()
      }))
      .sort((a, b) => b.relevance - a.relevance);
    
    setSearchResults(results);
    setIsSearching(false);
  }, []);
  
  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch(searchQuery);
      }
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Debounced Search Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Type to see debounced search in action. Requests are automatically debounced to optimize performance.
        </Typography>
        
        <TextField
          fullWidth
          label="Search Query"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Start typing to search..."
          sx={{ mb: 2 }}
        />
        
        {isSearching && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <LinearProgress sx={{ flexGrow: 1 }} />
            <Typography variant="body2" color="text.secondary">
              Searching...
            </Typography>
          </Box>
        )}
        
        {searchResults.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Search Results ({searchResults.length})
            </Typography>
            
            {searchResults.map((result, index) => (
              <Paper key={index} variant="outlined" sx={{ p: 1, mb: 1 }}>
                <Typography variant="body2">
                  {result.query}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Relevance: {(result.relevance * 100).toFixed(1)}%
                </Typography>
              </Paper>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Web Worker demo
const WebWorkerDemo = ({ performance }) => {
  const [rawData, setRawData] = useState([]);
  const [processedData, setProcessedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState('dataProcessing');
  
  // Generate demo data
  const generateData = useCallback(() => {
    const data = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      value: Math.random() * 100,
      timestamp: Date.now() - Math.random() * 86400000
    }));
    setRawData(data);
  }, []);
  
  // Process data using Web Worker
  const processData = useCallback(async () => {
    if (rawData.length === 0) return;
    
    setIsProcessing(true);
    
    try {
      // Simulate Web Worker processing
      await new Promise(resolve => setTimeout(resolve, DEMO_CONFIG.PERFORMANCE.PROCESSING_DELAY));
      
      const processed = rawData.map(item => ({
        ...item,
        processed: true,
        calculated: item.value * Math.random(),
        transformed: item.value > 50 ? 'high' : 'low'
      }));
      
      setProcessedData(processed);
      
    } catch (error) {
      console.error('Processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [rawData]);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Web Worker Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Process large datasets using Web Workers to avoid blocking the main thread.
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <Button
              variant="outlined"
              onClick={generateData}
              fullWidth
              startIcon={<Add />}
            >
              Generate Data ({rawData.length} items)
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Button
              variant="contained"
              onClick={processData}
              disabled={rawData.length === 0 || isProcessing}
              fullWidth
              startIcon={<Work />}
            >
              {isProcessing ? 'Processing...' : 'Process Data'}
            </Button>
          </Grid>
        </Grid>
        
        {isProcessing && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Processing {rawData.length} items...
            </Typography>
          </Box>
        )}
        
        {processedData && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Processed Results ({processedData.length} items)
            </Typography>
            
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="body2" gutterBottom>
                <strong>Sample Results:</strong>
              </Typography>
              
              {processedData.slice(0, 5).map((item, index) => (
                <Typography key={index} variant="caption" display="block">
                  ID: {item.id} | Value: {item.value.toFixed(2)} | 
                  Calculated: {item.calculated.toFixed(2)} | 
                  Category: {item.transformed}
                </Typography>
              ))}
              
              {processedData.length > 5 && (
                <Typography variant="caption" color="text.secondary">
                  ... and {processedData.length - 5} more items
                </Typography>
              )}
            </Paper>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Batch processing demo
const BatchProcessingDemo = ({ performance }) => {
  const [batchRequests, setBatchRequests] = useState([]);
  const [batchResults, setBatchResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Generate batch requests
  const generateBatch = useCallback(() => {
    const requests = Array.from({ length: DEMO_CONFIG.PERFORMANCE.BATCH_SIZE }, (_, i) => ({
      id: i,
      type: `request_${i}`,
      priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)],
      data: `Data for request ${i}`,
      execute: () => new Promise(resolve => 
        setTimeout(() => resolve(`Result ${i}`), Math.random() * 1000)
      )
    }));
    
    setBatchRequests(requests);
  }, []);
  
  // Execute batch
  const executeBatch = useCallback(async () => {
    if (batchRequests.length === 0) return;
    
    setIsProcessing(true);
    
    try {
      // Simulate batch processing
      const results = await Promise.all(
        batchRequests.map(async (req) => {
          const result = await req.execute();
          return { ...req, result, completedAt: Date.now() };
        })
      );
      
      setBatchResults(results);
      
    } catch (error) {
      console.error('Batch execution failed:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [batchRequests]);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Batch Processing Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Execute multiple requests in batches to optimize network usage and improve performance.
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <Button
              variant="outlined"
              onClick={generateBatch}
              fullWidth
              startIcon={<Queue />}
            >
              Generate Batch ({batchRequests.length} requests)
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Button
              variant="contained"
              onClick={executeBatch}
              disabled={batchRequests.length === 0 || isProcessing}
              fullWidth
              startIcon={<Schedule />}
            >
              {isProcessing ? 'Processing...' : 'Execute Batch'}
            </Button>
          </Grid>
        </Grid>
        
        {batchRequests.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Batch Requests
            </Typography>
            
            {batchRequests.map((req) => (
              <Paper key={req.id} variant="outlined" sx={{ p: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">
                    {req.type}
                  </Typography>
                  <Chip
                    label={req.priority}
                    size="small"
                    color={req.priority === 'high' ? 'error' : req.priority === 'medium' ? 'warning' : 'info'}
                    variant="outlined"
                  />
                </Box>
              </Paper>
            ))}
          </Box>
        )}
        
        {isProcessing && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Processing batch of {batchRequests.length} requests...
            </Typography>
          </Box>
        )}
        
        {batchResults.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Batch Results
            </Typography>
            
            {batchResults.map((result) => (
              <Paper key={result.id} variant="outlined" sx={{ p: 1, mb: 1 }}>
                <Typography variant="body2">
                  {result.type}: {result.result}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Completed at: {new Date(result.completedAt).toLocaleTimeString()}
                </Typography>
              </Paper>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Main demo component
export const PerformanceOptimizationDemo = () => {
  const analytics = useAnalytics('PerformanceOptimizationDemo');
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: true,
    enableCaching: true,
    enableWorkers: true,
    enableMonitoring: true,
    enableAdaptiveDebouncing: true,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('PerformanceOptimizationDemo', 'batch_completed', batchInfo);
    },
    onPerformanceAlert: (alert) => {
      analytics.trackComponent('PerformanceOptimizationDemo', 'performance_alert', alert);
    }
  });
  
  // Demo state
  const [activeTab, setActiveTab] = useState(0);
  const [showMetrics, setShowMetrics] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  
  // Performance metrics
  const metrics = performance.getPerformanceMetrics();
  const queueStatus = performance.getQueueStatus();
  
  // Simulate performance activity
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      // Simulate performance metrics updates
      performance.resetMetrics();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isSimulating, performance]);
  
  // Handle tab change
  const handleTabChange = useCallback((event, newValue) => {
    setActiveTab(newValue);
    analytics.trackComponent('PerformanceOptimizationDemo', 'tab_changed', { tab: newValue });
  }, [analytics]);
  
  // Handle simulation toggle
  const handleSimulationToggle = useCallback(() => {
    setIsSimulating(!isSimulating);
    analytics.trackComponent('PerformanceOptimizationDemo', 'simulation_toggled', { enabled: !isSimulating });
  }, [isSimulating, analytics]);
  
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Performance Optimization Techniques Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This demo showcases advanced performance optimization techniques including debounced queries, 
        Web Workers, request batching, intelligent caching, and comprehensive performance monitoring.
      </Typography>
      
      {/* Controls */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <FormControlLabel
            control={
              <Switch
                checked={showMetrics}
                onChange={(e) => setShowMetrics(e.target.checked)}
                color="primary"
              />
            }
            label="Show Metrics"
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={isSimulating}
                onChange={handleSimulationToggle}
                color="primary"
              />
            }
            label="Enable Simulation"
          />
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Clear />}
            onClick={() => performance.clearCache()}
            size="small"
          >
            Clear Cache
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => performance.resetMetrics()}
            size="small"
          >
            Reset Metrics
          </Button>
        </Box>
      </Box>
      
      {/* Performance Metrics */}
      {showMetrics && (
        <PerformanceMetrics
          metrics={metrics}
          queueStatus={queueStatus}
        />
      )}
      
      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Demo Components */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={activeTab} onChange={handleTabChange}>
                  <Tab label="Debounced Search" icon={<Search />} />
                  <Tab label="Web Workers" icon={<Work />} />
                  <Tab label="Batch Processing" icon={<Queue />} />
                  <Tab label="Performance Impact" icon={<Speed />} />
                </Tabs>
              </Box>
              
              {/* Tab Content */}
              <Box sx={{ minHeight: 400 }}>
                {activeTab === 0 && (
                  <DebouncedSearchDemo performance={performance} />
                )}
                
                {activeTab === 1 && (
                  <WebWorkerDemo performance={performance} />
                )}
                
                {activeTab === 2 && (
                  <BatchProcessingDemo performance={performance} />
                )}
                
                {activeTab === 3 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Performance Impact Analysis
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Monitor the impact of different optimization techniques on system performance.
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle2" gutterBottom>
                              Cache Performance
                            </Typography>
                            
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Hit Rate:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {(metrics.cacheHitRate * 100).toFixed(1)}%
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Cache Size:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {queueStatus.cache.size} items
                                </Typography>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle2" gutterBottom>
                              Batch Efficiency
                            </Typography>
                            
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Efficiency:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {(metrics.batchEfficiency * 100).toFixed(1)}%
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Pending:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {queueStatus.requestQueue.totalPending}
                                </Typography>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Right Column - Status and Controls */}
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
                    <Typography variant="body2">Cache Status:</Typography>
                    <Chip
                      label={queueStatus.cache.size > 0 ? 'Active' : 'Empty'}
                      size="small"
                      color={queueStatus.cache.size > 0 ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Worker Status:</Typography>
                    <Chip
                      label={`${queueStatus.workers.activeWorkers}/${queueStatus.workers.maxWorkers}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Batch Status:</Typography>
                    <Chip
                      label={queueStatus.requestQueue.totalPending > 0 ? 'Active' : 'Idle'}
                      size="small"
                      color={queueStatus.requestQueue.totalPending > 0 ? 'warning' : 'default'}
                      variant="outlined"
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
            
            {/* Performance Controls */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Performance Controls
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Storage />}
                    onClick={() => performance.clearCache()}
                    fullWidth
                    size="small"
                  >
                    Clear Cache
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<Queue />}
                    onClick={() => performance.clearQueues()}
                    fullWidth
                    size="small"
                  >
                    Clear Queues
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<Analytics />}
                    onClick={() => performance.resetMetrics()}
                    fullWidth
                    size="small"
                  >
                    Reset Metrics
                  </Button>
                </Box>
              </CardContent>
            </Card>
            
            {/* Information */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Optimization Features
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    • Debounced queries with adaptive delays
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Web Workers for heavy processing
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Intelligent request batching
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Priority-based caching with TTL
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Real-time performance monitoring
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PerformanceOptimizationDemo;
