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
  const performance = usePerformanceOptimization();
  const { trackCustomEvent } = useAnalytics();

  // Performance monitoring state
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [monitoringInterval, setMonitoringInterval] = useState(5000);
  const [performanceAlerts, setPerformanceAlerts] = useState([]);
  const [optimizationHistory, setOptimizationHistory] = useState([]);

  // Performance optimization state
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationMode, setOptimizationMode] = useState('auto');
  const [cacheStrategy, setCacheStrategy] = useState('adaptive');
  const [batchSize, setBatchSize] = useState(5);

  // Get current metrics and queue status
  const metrics = performance.getPerformanceMetrics();
  const queueStatus = performance.getQueueStatus();

  // Performance monitoring effect
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      try {
        const currentMetrics = performance.getPerformanceMetrics();
        
        // Check for performance alerts
        const alerts = [];
        if (currentMetrics.averageResponseTime > 200) { // 200ms threshold
          alerts.push({
            type: 'warning',
            message: `High response time: ${currentMetrics.averageResponseTime.toFixed(0)}ms`,
            timestamp: Date.now()
          });
        }
        
        if (currentMetrics.memoryUsage > 50) { // 50MB threshold
          alerts.push({
            type: 'error',
            message: `High memory usage: ${currentMetrics.memoryUsage}MB`,
            timestamp: Date.now()
          });
        }
        
        if (currentMetrics.cacheHitRate < 0.7) { // 70% threshold
          alerts.push({
            type: 'info',
            message: `Low cache hit rate: ${(currentMetrics.cacheHitRate * 100).toFixed(1)}%`,
            timestamp: Date.now()
          });
        }

        if (alerts.length > 0) {
          setPerformanceAlerts(prev => [...alerts, ...prev.slice(0, 9)]);
        }

        // Track performance metrics
        trackCustomEvent('performance_metrics_updated', {
          responseTime: currentMetrics.averageResponseTime,
          cacheHitRate: currentMetrics.cacheHitRate,
          memoryUsage: currentMetrics.memoryUsage
        });

      } catch (error) {
        console.warn('Performance monitoring failed:', error);
      }
    }, monitoringInterval);

    return () => clearInterval(interval);
  }, [isMonitoring, monitoringInterval, performance, trackCustomEvent]);

  // Auto-optimization effect
  const autoOptimize = useCallback(() => {
    try {
      const currentMetrics = performance.getPerformanceMetrics();
      
      // Auto-optimize based on metrics
      if (currentMetrics.cacheHitRate < 0.7) {
        performance.preloadData(['frequently_accessed', 'critical_data']);
      }
      
      if (currentMetrics.memoryUsage > 40) {
        performance.clearCache();
      }
      
      // Record optimization action
      setOptimizationHistory(prev => [{
        action: 'auto_optimization',
        timestamp: Date.now(),
        metrics: currentMetrics
      }, ...prev.slice(0, 19)]);
      
      trackCustomEvent('performance_optimization_run', { mode: 'auto' });
      
    } catch (error) {
      console.warn('Auto-optimization failed:', error);
    }
  }, [performance, trackCustomEvent]);

  // Performance monitoring and infinite loop detection
  useEffect(() => {
    let renderCount = 0;
    const maxRenders = 100; // Threshold for potential infinite loops
    
    const checkRenderCount = () => {
      renderCount++;
      if (renderCount > maxRenders) {
        console.warn('⚠️ Potential infinite loop detected in PerformanceOptimizationDemo');
        console.warn('Render count:', renderCount);
        // Stop the interval to prevent further issues
        return true;
      }
      return false;
    };
    
    const interval = setInterval(() => {
      if (checkRenderCount()) {
        clearInterval(interval);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Auto-optimize performance every 30 seconds (reduced from 10 seconds)
  useEffect(() => {
    const interval = setInterval(autoOptimize, 30000); // Increased from 10 seconds
    
    return () => clearInterval(interval);
  }, [autoOptimize]);

  // Manual optimization functions
  const runOptimization = useCallback(async () => {
    try {
      setIsOptimizing(true);
      
      // Run optimization sequence
      await performance.preloadData(['critical_data', 'user_preferences']);
      performance.clearCache();
      
      // Record optimization
      setOptimizationHistory(prev => [{
        action: 'manual_optimization',
        timestamp: Date.now(),
        metrics: performance.getPerformanceMetrics()
      }, ...prev.slice(0, 19)]);
      
      trackCustomEvent('performance_optimization_run', { mode: 'manual' });
      
    } catch (error) {
      console.error('Optimization failed:', error);
    } finally {
      setIsOptimizing(false);
    }
  }, [performance, trackCustomEvent]);
  
  const clearAllData = useCallback(() => {
    try {
      performance.clearCache();
      performance.clearQueues();
      performance.resetMetrics();
      
      setPerformanceAlerts([]);
      setOptimizationHistory([]);
      
      trackCustomEvent('performance_data_cleared');
      
    } catch (error) {
      console.error('Data clear failed:', error);
    }
  }, [performance, trackCustomEvent]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Performance Optimization & Monitoring Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This demo showcases advanced performance optimization techniques including caching, 
        batching, web workers, and real-time monitoring.
      </Typography>

      {/* Performance Metrics Dashboard */}
      <PerformanceMetrics metrics={metrics} queueStatus={queueStatus} />

      {/* Performance Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Performance Controls
          </Typography>
          
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isMonitoring}
                    onChange={(e) => setIsMonitoring(e.target.checked)}
                  />
                }
                label="Enable Monitoring"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={optimizationMode === 'auto'}
                    onChange={(e) => setOptimizationMode(e.target.checked ? 'auto' : 'manual')}
                  />
                }
                label="Auto-Optimization"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Button
                variant="contained"
                onClick={runOptimization}
                disabled={isOptimizing}
                startIcon={<AutoFixHigh />}
                fullWidth
              >
                {isOptimizing ? 'Optimizing...' : 'Run Optimization'}
              </Button>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Button
                variant="outlined"
                onClick={clearAllData}
                startIcon={<Clear />}
                fullWidth
              >
                Clear All Data
              </Button>
            </Grid>
          </Grid>
          
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" gutterBottom>
                Monitoring Interval: {monitoringInterval}ms
              </Typography>
              <Slider
                value={monitoringInterval}
                onChange={(_, value) => setMonitoringInterval(value)}
                min={1000}
                max={10000}
                step={1000}
                marks
                valueLabelDisplay="auto"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="body2" gutterBottom>
                Batch Size: {batchSize}
              </Typography>
              <Slider
                value={batchSize}
                onChange={(_, value) => setBatchSize(value)}
                min={1}
                max={20}
                step={1}
                marks
                valueLabelDisplay="auto"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="body2" gutterBottom>
                Cache Strategy: {cacheStrategy}
              </Typography>
              <TextField
                select
                value={cacheStrategy}
                onChange={(e) => setCacheStrategy(e.target.value)}
                fullWidth
                size="small"
              >
                <option value="adaptive">Adaptive</option>
                <option value="aggressive">Aggressive</option>
                <option value="conservative">Conservative</option>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Performance Alerts */}
      {performanceAlerts.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Performance Alerts ({performanceAlerts.length})
            </Typography>
            
            <Box maxHeight={200} overflow="auto">
              {performanceAlerts.map((alert, index) => (
                <Alert 
                  key={index} 
                  severity={alert.type} 
                  sx={{ mb: 1 }}
                  action={
                    <IconButton
                      size="small"
                      onClick={() => setPerformanceAlerts(prev => prev.filter((_, i) => i !== index))}
                    >
                      <CancelIcon />
                    </IconButton>
                  }
                >
                  <AlertTitle>{alert.type.toUpperCase()}</AlertTitle>
                  {alert.message}
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </Typography>
                </Alert>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Optimization History */}
      {optimizationHistory.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Optimization History ({optimizationHistory.length})
            </Typography>
            
            <Box maxHeight={200} overflow="auto">
              {optimizationHistory.map((record, index) => (
                <Paper key={index} variant="outlined" sx={{ p: 2, mb: 1, bgcolor: 'grey.50' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {record.action.replace('_', ' ').toUpperCase()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Response Time: {record.metrics.averageResponseTime.toFixed(0)}ms | 
                        Cache Hit Rate: {(record.metrics.cacheHitRate * 100).toFixed(1)}% | 
                        Memory: {record.metrics.memoryUsage}MB
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(record.timestamp).toLocaleTimeString()}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Performance Demos Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <DebouncedSearchDemo performance={performance} />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <WebWorkerDemo performance={performance} />
        </Grid>
        
        <Grid item xs={12}>
          <BatchProcessingDemo performance={performance} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default PerformanceOptimizationDemo;
