import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Chip,
  LinearProgress,
  Alert,
  IconButton,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  FormControlLabel,
  Slider,
  Divider,
} from '@mui/material';
import {
  Speed,
  Memory,
  Storage,
  Warning,
  Refresh,
  ExpandMore,
  ExpandLess,
  PlayArrow,
  Stop,
  Clear,
  Download,
  Settings,
} from '@mui/icons-material';
import performanceMonitor from '../services/performanceMonitor';
import advancedCache from '../services/advancedCache';

const PerformanceDashboard = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [metrics, setMetrics] = useState({});
  const [cacheStats, setCacheStats] = useState({});
  const [warnings, setWarnings] = useState([]);
  const [expandedSections, setExpandedSections] = useState({
    metrics: true,
    cache: true,
    resources: true,
    errors: true,
  });
  const [thresholds, setThresholds] = useState({
    pageLoad: 3000,
    memory: 50,
    navigation: 100,
  });

  useEffect(() => {
    console.log('🔍 PerformanceDashboard useEffect running...');
    console.log('🔍 performanceMonitor import check:', {
      exists: !!performanceMonitor,
      type: typeof performanceMonitor,
      hasStart: performanceMonitor?.start,
      hasStop: performanceMonitor?.stop
    });
    
    // Start monitoring on mount
    startMonitoring();

    // Set up event listeners
    performanceMonitor.on('monitoring-started', () => setIsMonitoring(true));
    performanceMonitor.on('monitoring-stopped', () => setIsMonitoring(false));
    performanceMonitor.on('page-load-metrics', updateMetrics);
    performanceMonitor.on('memory-metrics', updateMetrics);
    performanceMonitor.on('navigation-timing', updateMetrics);
    performanceMonitor.on('resource-timing', updateMetrics);
    performanceMonitor.on('performance-warning', handleWarning);
    performanceMonitor.on('error-captured', handleWarning);

    // Cache event listeners
    advancedCache.on('cache-set', updateCacheStats);
    advancedCache.on('cache-hit', updateCacheStats);
    advancedCache.on('cache-miss', updateCacheStats);
    advancedCache.on('cache-delete', updateCacheStats);

    return () => {
      performanceMonitor.stop();
    };
  }, []); // Remove startMonitoring from dependencies to avoid infinite loop

  const startMonitoring = useCallback(() => {
    console.log('🔍 Button clicked! startMonitoring function called');
    console.log('🔍 Current state - isMonitoring:', isMonitoring);
    console.log('🔍 performanceMonitor object:', performanceMonitor);
    console.log('🔍 performanceMonitor type:', typeof performanceMonitor);
    console.log('🔍 performanceMonitor methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(performanceMonitor)));
    
    try {
      console.log('🔍 Attempting to start performance monitoring...');
      
      if (!performanceMonitor) {
        throw new Error('performanceMonitor is not available');
      }
      
      if (typeof performanceMonitor.start !== 'function') {
        throw new Error('performanceMonitor.start is not a function');
      }
      
      console.log('🔍 Calling performanceMonitor.start()...');
      performanceMonitor.start();
      
      console.log('🔍 Setting thresholds...');
      performanceMonitor.setThresholds(thresholds);
      
      console.log('✅ Performance monitoring started successfully');
      
      // Force update the state to show monitoring is active
      setIsMonitoring(true);
      
    } catch (error) {
      console.error('❌ Failed to start performance monitoring:', error);
      console.error('❌ Error stack:', error.stack);
      
      // Show user-friendly error
      setWarnings(prev => [...prev, {
        type: 'error',
        message: `Failed to start monitoring: ${error.message}`,
        timestamp: Date.now()
      }]);
    }
  }, [thresholds, isMonitoring]);

  const stopMonitoring = useCallback(() => {
    performanceMonitor.stop();
  }, []);

  const updateMetrics = useCallback((newMetrics) => {
    setMetrics(prev => ({ ...prev, ...newMetrics }));
  }, []);

  const updateCacheStats = useCallback(() => {
    setCacheStats(advancedCache.getStats());
  }, []);

  const handleWarning = useCallback((warning) => {
    setWarnings(prev => [warning, ...prev.slice(0, 9)]);
  }, []);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const clearMetrics = () => {
    performanceMonitor.clearMetrics();
    setMetrics({});
    setWarnings([]);
  };

  const clearCache = async () => {
    await advancedCache.clear();
    updateCacheStats();
  };

  const exportMetrics = () => {
    const data = performanceMonitor.exportMetrics();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-metrics-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleThresholdChange = (metric, value) => {
    const newThresholds = { ...thresholds, [metric]: value };
    setThresholds(newThresholds);
    performanceMonitor.setThresholds(newThresholds);
  };

  const getPerformanceColor = (value, threshold) => {
    if (value <= threshold * 0.7) return 'success';
    if (value <= threshold) return 'warning';
    return 'error';
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (ms) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🚀 Performance Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant={isMonitoring ? 'outlined' : 'contained'}
            color={isMonitoring ? 'error' : 'primary'}
            startIcon={isMonitoring ? <Stop /> : <PlayArrow />}
            onClick={(e) => {
              console.log('🔍 Button clicked! Event:', e);
              console.log('🔍 Button text:', e.target.textContent);
              console.log('🔍 isMonitoring state:', isMonitoring);
              if (isMonitoring) {
                stopMonitoring();
              } else {
                startMonitoring();
              }
            }}
          >
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={clearMetrics}
          >
            Clear Metrics
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={exportMetrics}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Performance Warnings */}
      {warnings.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2">
              {warnings.length} performance warning{warnings.length !== 1 ? 's' : ''} detected
            </Typography>
            <Button size="small" onClick={() => setWarnings([])}>
              Dismiss All
            </Button>
          </Box>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Performance Metrics Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  <Speed sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Performance Metrics
                </Typography>
                <IconButton onClick={() => toggleSection('metrics')}>
                  {expandedSections.metrics ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              
              <Collapse in={expandedSections.metrics}>
                <Grid container spacing={2}>
                  {/* Page Load Metrics */}
                  <Grid item xs={12} md={6}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Page Load Performance
                        </Typography>
                        {metrics.pageLoad?.totalLoadTime ? (
                          <>
                            <Typography variant="h4" color={getPerformanceColor(metrics.pageLoad.totalLoadTime, thresholds.pageLoad)}>
                              {formatTime(metrics.pageLoad.totalLoadTime)}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min((metrics.pageLoad.totalLoadTime / thresholds.pageLoad) * 100, 100)}
                              color={getPerformanceColor(metrics.pageLoad.totalLoadTime, thresholds.pageLoad)}
                              sx={{ mt: 1 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              Threshold: {formatTime(thresholds.pageLoad)}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No data available
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Memory Metrics */}
                  <Grid item xs={12} md={6}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Memory Usage
                        </Typography>
                        {metrics.memory?.usagePercentage ? (
                          <>
                            <Typography variant="h4" color={getPerformanceColor(metrics.memory.usedJSHeapSize, thresholds.memory * 1024 * 1024)}>
                              {Math.round(metrics.memory.usagePercentage)}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={metrics.memory.usagePercentage}
                              color={getPerformanceColor(metrics.memory.usedJSHeapSize, thresholds.memory * 1024 * 1024)}
                              sx={{ mt: 1 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {formatBytes(metrics.memory.usedJSHeapSize)} / {formatBytes(metrics.memory.jsHeapSizeLimit)}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No data available
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Navigation Timing */}
                  <Grid item xs={12}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Navigation Timing
                        </Typography>
                        {metrics.navigation?.duration ? (
                          <Grid container spacing={2}>
                            <Grid item xs={6} md={3}>
                              <Typography variant="body2" color="text.secondary">Duration</Typography>
                              <Typography variant="h6">{formatTime(metrics.navigation.duration)}</Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="body2" color="text.secondary">Transfer Size</Typography>
                              <Typography variant="h6">{formatBytes(metrics.navigation.transferSize)}</Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="body2" color="text.secondary">Decoded Size</Typography>
                              <Typography variant="h6">{formatBytes(metrics.navigation.decodedBodySize)}</Typography>
                            </Grid>
                            <Grid item xs={6} md={3}>
                              <Typography variant="body2" color="text.secondary">Encoded Size</Typography>
                              <Typography variant="h6">{formatBytes(metrics.navigation.encodedBodySize)}</Typography>
                            </Grid>
                          </Grid>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No navigation data available
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Collapse>
            </CardContent>
          </Card>
        </Grid>

        {/* Cache Statistics Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  <Storage sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Cache Statistics
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" onClick={updateCacheStats}>
                    Refresh
                  </Button>
                  <Button size="small" variant="outlined" color="error" onClick={clearCache}>
                    Clear Cache
                  </Button>
                </Box>
              </Box>
              
              <Collapse in={expandedSections.cache}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Memory Cache
                        </Typography>
                        <Typography variant="h4">
                          {cacheStats.memory?.size || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {cacheStats.memory?.usage ? `${Math.round(cacheStats.memory.usage)}% used` : 'No data'}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={cacheStats.memory?.usage || 0}
                          sx={{ mt: 1 }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          IndexedDB Cache
                        </Typography>
                        <Chip
                          label={cacheStats.indexedDB || 'Unknown'}
                          color={cacheStats.indexedDB === 'enabled' ? 'success' : 'default'}
                          size="small"
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom>
                          Service Worker Cache
                        </Typography>
                        <Chip
                          label={cacheStats.serviceWorker || 'Unknown'}
                          color={cacheStats.serviceWorker === 'enabled' ? 'success' : 'default'}
                          size="small"
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Collapse>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Thresholds Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  <Settings sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Performance Thresholds
                </Typography>
              </Box>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" gutterBottom>
                    Page Load Time Threshold
                  </Typography>
                  <Slider
                    value={thresholds.pageLoad}
                    onChange={(_, value) => handleThresholdChange('pageLoad', value)}
                    min={1000}
                    max={10000}
                    step={500}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${value}ms`}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Current: {formatTime(thresholds.pageLoad)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" gutterBottom>
                    Memory Usage Threshold
                  </Typography>
                  <Slider
                    value={thresholds.memory}
                    onChange={(_, value) => handleThresholdChange('memory', value)}
                    min={10}
                    max={100}
                    step={5}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${value}MB`}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Current: {thresholds.memory}MB
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" gutterBottom>
                    Navigation Threshold
                  </Typography>
                  <Slider
                    value={thresholds.navigation}
                    onChange={(_, value) => handleThresholdChange('navigation', value)}
                    min={50}
                    max={500}
                    step={25}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => `${value}ms`}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Current: {formatTime(thresholds.navigation)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Timing Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  <Storage sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Resource Performance
                </Typography>
                <IconButton onClick={() => toggleSection('resources')}>
                  {expandedSections.resources ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              
              <Collapse in={expandedSections.resources}>
                {metrics.resources && Object.keys(metrics.resources).length > 0 ? (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Resource</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>Duration</TableCell>
                          <TableCell>Size</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {Object.entries(metrics.resources).slice(0, 10).map(([name, resource]) => (
                          <TableRow key={name}>
                            <TableCell>
                              <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                                {name}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={resource.initiatorType || 'unknown'}
                                size="small"
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>{formatTime(resource.duration)}</TableCell>
                            <TableCell>{formatBytes(resource.transferSize)}</TableCell>
                            <TableCell>
                              <Chip
                                label={resource.duration > thresholds.navigation ? 'Slow' : 'Fast'}
                                color={resource.duration > thresholds.navigation ? 'warning' : 'success'}
                                size="small"
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No resource timing data available
                  </Typography>
                )}
              </Collapse>
            </CardContent>
          </Card>
        </Grid>

        {/* Errors Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  <Warning sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Performance Warnings & Errors
                </Typography>
                <IconButton onClick={() => toggleSection('errors')}>
                  {expandedSections.errors ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              
              <Collapse in={expandedSections.errors}>
                {warnings.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {warnings.map((warning, index) => (
                      <Alert key={index} severity="warning" sx={{ mb: 1 }}>
                        <Typography variant="body2">
                          <strong>{warning.type}:</strong> {warning.message}
                        </Typography>
                        {warning.metrics && (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(warning.timestamp).toLocaleTimeString()}
                          </Typography>
                        )}
                      </Alert>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No warnings or errors detected
                  </Typography>
                )}
              </Collapse>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PerformanceDashboard;
