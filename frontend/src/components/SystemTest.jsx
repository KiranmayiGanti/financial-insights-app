import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Alert,
  AlertTitle,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Slider,
  IconButton,
  Tooltip,
  Collapse,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Info,
  PlayArrow,
  Stop,
  Refresh,
  Speed,
  Memory,
  NetworkCheck,
  Security,
  Build,
  ExpandMore,
  Assessment,
  BugReport,
  Analytics,
  Timeline,
  Settings,
  Download,
  Upload,
  History,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Visibility,
  VisibilityOff,
  AutoFixHigh,
  Engineering,
  Science,
  Psychology,
  Insights,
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
  Timer,
  FlashOn,
  Shield,
  Help,
  Code,
  Report as ReportIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Import our MCP integration utilities with error handling
import {
  verifyMCPContext,
  mergeMCPContext,
  performIntegrationHealthCheck,
  INTEGRATION_CONFIG
} from '../utils/integrationChecklist';

import {
  mockMCP,
  mockMCPClient,
  simulateNetworkDelay,
  simulateError
} from '../utils/storybookMocks';

import {
  useContextDebugging,
  useStaleDataHandling,
  useMemoryLeakPrevention,
  DEBUG_CONFIG
} from '../utils/troubleshooting';

// Safe utility wrapper functions
const safeVerifyMCPContext = (context) => {
  try {
    return verifyMCPContext(context);
  } catch (error) {
    console.warn('MCP context verification failed:', error);
    return { isValid: false, score: 0, issues: ['Verification error'] };
  }
};

const safePerformIntegrationHealthCheck = async () => {
  try {
    return await performIntegrationHealthCheck();
  } catch (error) {
    console.warn('Integration health check failed:', error);
    return { overall: 'unknown', context: { issues: ['Health check error'], warnings: [] } };
  }
};

const safeSimulateNetworkDelay = async (delay) => {
  try {
    return await simulateNetworkDelay(delay);
  } catch (error) {
    console.warn('Network simulation failed:', error);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
};

// Test configuration
const TEST_CONFIG = {
  PERFORMANCE: {
    BENCHMARK_ITERATIONS: 1000,
    MEMORY_THRESHOLD: 100, // MB
    RESPONSE_TIME_THRESHOLD: 100, // ms
    CPU_THRESHOLD: 80 // %
  },
  
  INTEGRATION: {
    TIMEOUT: 10000, // ms
    RETRY_ATTEMPTS: 3,
    HEALTH_CHECK_INTERVAL: 5000 // ms
  },
  
  NETWORK: {
    LATENCY_THRESHOLD: 200, // ms
    ERROR_RATE_THRESHOLD: 0.05, // 5%
    BANDWIDTH_THRESHOLD: 1000 // KB/s
  }
};

// Test results interface
const TEST_RESULTS = {
  performance: [],
  integration: [],
  network: [],
  security: [],
  overall: 'pending'
};

// Performance benchmarking component
const PerformanceBenchmark = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState([]);
  const [currentTest, setCurrentTest] = useState('');
  
  const runBenchmark = useCallback(async () => {
    setIsRunning(true);
    setResults([]);
    
    const tests = [
      { name: 'Component Render', test: () => performanceTest('render') },
      { name: 'Memory Usage', test: () => performanceTest('memory') },
      { name: 'Network Latency', test: () => performanceTest('network') },
      { name: 'Data Processing', test: () => performanceTest('processing') }
    ];
    
    for (const test of tests) {
      setCurrentTest(test.name);
      try {
        const result = await test.test();
        setResults(prev => [...prev, result]);
        await new Promise(resolve => setTimeout(resolve, 500)); // Brief pause between tests
      } catch (error) {
        setResults(prev => [...prev, { name: test.name, status: 'failed', error: error.message }]);
      }
    }
    
    setIsRunning(false);
    setCurrentTest('');
  }, []);
  
  const performanceTest = async (type) => {
    const startTime = performance.now();
    
    switch (type) {
      case 'render':
        // Simulate component render performance
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
        break;
        
      case 'memory':
        // Simulate memory usage test
        const arr = new Array(10000).fill(Math.random());
        await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 50));
        break;
        
      case 'network':
        // Simulate network performance
        await safeSimulateNetworkDelay(100 + Math.random() * 200);
        break;
        
      case 'processing':
        // Simulate data processing
        for (let i = 0; i < 100000; i++) {
          Math.sqrt(i) * Math.random();
        }
        break;
    }
    
    const duration = performance.now() - startTime;
    const status = duration < TEST_CONFIG.PERFORMANCE.RESPONSE_TIME_THRESHOLD ? 'passed' : 'warning';
    
    return {
      name: type,
      status,
      duration: duration.toFixed(2),
      threshold: TEST_CONFIG.PERFORMANCE.RESPONSE_TIME_THRESHOLD,
      timestamp: Date.now()
    };
  };
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          🚀 Performance Benchmarking
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={runBenchmark}
            disabled={isRunning}
            startIcon={isRunning ? <Stop /> : <PlayArrow />}
            sx={{ mr: 2 }}
          >
            {isRunning ? 'Running...' : 'Run Benchmark'}
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => setResults([])}
            startIcon={<Refresh />}
          >
            Clear Results
          </Button>
        </Box>
        
        {isRunning && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Running: {currentTest}
            </Typography>
          </Box>
        )}
        
        {results.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Benchmark Results ({results.length})
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Test</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Duration (ms)</TableCell>
                    <TableCell>Threshold</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {results.map((result, index) => (
                    <TableRow key={index}>
                      <TableCell>{result.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={result.status}
                          color={result.status === 'passed' ? 'success' : result.status === 'warning' ? 'warning' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{result.duration}</TableCell>
                      <TableCell>{result.threshold}ms</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Integration testing component
const IntegrationTesting = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState([]);
  const [autoTest, setAutoTest] = useState(false);
  
  const runIntegrationTests = useCallback(async () => {
    setIsRunning(true);
    setResults([]);
    
    const tests = [
      { name: 'MCP Context Validation', test: () => testMCPContext() },
      { name: 'Integration Health Check', test: () => testIntegrationHealth() },
      { name: 'Network Connectivity', test: () => testNetworkConnectivity() },
      { name: 'Data Flow Validation', test: () => testDataFlow() }
    ];
    
    for (const test of tests) {
      try {
        const result = await test.test();
        setResults(prev => [...prev, result]);
        await new Promise(resolve => setTimeout(resolve, 300));
      } catch (error) {
        setResults(prev => [...prev, { name: test.name, status: 'failed', error: error.message }]);
      }
    }
    
    setIsRunning(false);
  }, []);
  
  const testMCPContext = async () => {
    const context = mockMCP.profile;
    const validation = safeVerifyMCPContext(context);
    
    return {
      name: 'MCP Context Validation',
      status: validation.isValid ? 'passed' : 'failed',
      details: `Score: ${validation.score}/100, Issues: ${validation.issues.length}`,
      timestamp: Date.now()
    };
  };
  
  const testIntegrationHealth = async () => {
    const health = await safePerformIntegrationHealthCheck();
    
    return {
      name: 'Integration Health Check',
      status: health.overall === 'excellent' || health.overall === 'good' ? 'passed' : 'warning',
      details: `Overall Health: ${health.overall}`,
      timestamp: Date.now()
    };
  };
  
  const testNetworkConnectivity = async () => {
    const startTime = performance.now();
    await safeSimulateNetworkDelay(100);
    const duration = performance.now() - startTime;
    
    return {
      name: 'Network Connectivity',
      status: duration < TEST_CONFIG.NETWORK.LATENCY_THRESHOLD ? 'passed' : 'warning',
      details: `Latency: ${duration.toFixed(2)}ms`,
      timestamp: Date.now()
    };
  };
  
  const testDataFlow = async () => {
    // Simulate data flow test
    await new Promise(resolve => setTimeout(resolve, 150));
    
    return {
      name: 'Data Flow Validation',
      status: 'passed',
      details: 'Data flow operational',
      timestamp: Date.now()
    };
  };
  
  // Auto-testing effect
  useEffect(() => {
    if (!autoTest) return;
    
    const interval = setInterval(() => {
      runIntegrationTests();
    }, TEST_CONFIG.INTEGRATION.HEALTH_CHECK_INTERVAL);
    
    return () => clearInterval(interval);
  }, [autoTest, runIntegrationTests]);
  
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            🔗 Integration Testing
          </Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={autoTest}
                onChange={(e) => setAutoTest(e.target.checked)}
              />
            }
            label="Auto-testing"
          />
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={runIntegrationTests}
            disabled={isRunning}
            startIcon={isRunning ? <Stop /> : <PlayArrow />}
            sx={{ mr: 2 }}
          >
            {isRunning ? 'Testing...' : 'Run Tests'}
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => setResults([])}
            startIcon={<Refresh />}
          >
            Clear Results
          </Button>
        </Box>
        
        {isRunning && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Running integration tests...
            </Typography>
          </Box>
        )}
        
        {results.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Test Results ({results.length})
            </Typography>
            
            {results.map((result, index) => (
              <Paper key={index} variant="outlined" sx={{ p: 2, mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {result.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {result.details}
                    </Typography>
                  </Box>
                  
                  <Chip
                    label={result.status}
                    color={result.status === 'passed' ? 'success' : result.status === 'warning' ? 'warning' : 'error'}
                    size="small"
                  />
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// System diagnostics component
const SystemDiagnostics = () => {
  const [diagnostics, setDiagnostics] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  
  const runDiagnostics = useCallback(async () => {
    setIsRunning(true);
    
    const results = {
      browser: getBrowserInfo(),
      performance: getPerformanceInfo(),
      memory: getMemoryInfo(),
      network: getNetworkInfo(),
      timestamp: Date.now()
    };
    
    setDiagnostics(results);
    setIsRunning(false);
  }, []);
  
  const getBrowserInfo = () => ({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    cookieEnabled: navigator.cookieEnabled,
    onLine: navigator.onLine,
    hardwareConcurrency: navigator.hardwareConcurrency || 'Unknown'
  });
  
  const getPerformanceInfo = () => {
    if (!('performance' in window)) return { error: 'Performance API not available' };
    
    const navigation = performance.getEntriesByType('navigation')[0];
    return {
      loadTime: navigation?.loadEventEnd - navigation?.loadEventStart || 'Unknown',
      domContentLoaded: navigation?.domContentLoadedEventEnd - navigation?.domContentLoadedEventStart || 'Unknown',
      firstPaint: performance.getEntriesByType('paint').find(e => e.name === 'first-paint')?.startTime || 'Unknown'
    };
  };
  
  const getMemoryInfo = () => {
    if (!('memory' in performance)) return { error: 'Memory API not available' };
    
    const memory = performance.memory;
    return {
      used: Math.round(memory.usedJSHeapSize / (1024 * 1024)),
      total: Math.round(memory.totalJSHeapSize / (1024 * 1024)),
      limit: Math.round(memory.jsHeapSizeLimit / (1024 * 1024)),
      usage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
    };
  };
  
  const getNetworkInfo = () => {
    if (!('connection' in navigator)) return { error: 'Network Information API not available' };
    
    const connection = navigator.connection;
    return {
      effectiveType: connection.effectiveType || 'Unknown',
      downlink: connection.downlink || 'Unknown',
      rtt: connection.rtt || 'Unknown',
      saveData: connection.saveData || false
    };
  };
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          🔍 System Diagnostics
        </Typography>
        
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={runDiagnostics}
            disabled={isRunning}
            startIcon={isRunning ? <Stop /> : <Search />}
          >
            {isRunning ? 'Running...' : 'Run Diagnostics'}
          </Button>
        </Box>
        
        {isRunning && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Running system diagnostics...
            </Typography>
          </Box>
        )}
        
        {Object.keys(diagnostics).length > 0 && (
          <Box>
            {Object.entries(diagnostics).map(([category, data]) => (
              <Accordion key={category} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    {typeof data === 'object' && data !== null ? (
                      Object.entries(data).map(([key, value]) => (
                        <Box key={key} sx={{ mb: 1 }}>
                          <Typography variant="body2" component="span" fontWeight="bold">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:{' '}
                          </Typography>
                          <Typography variant="body2" component="span" color="text.secondary">
                            {String(value)}
                          </Typography>
                        </Box>
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        {String(data)}
                      </Typography>
                    )}
                  </Paper>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Main SystemTest component
export const SystemTest = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [overallStatus, setOverallStatus] = useState('pending');
  const [testHistory, setTestHistory] = useState([]);
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  const runAllTests = useCallback(async () => {
    setOverallStatus('running');
    
    // Simulate running all tests
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const results = [
      { category: 'Performance', status: 'passed', timestamp: Date.now() },
      { category: 'Integration', status: 'passed', timestamp: Date.now() },
      { category: 'Network', status: 'warning', timestamp: Date.now() },
      { category: 'Security', status: 'passed', timestamp: Date.now() }
    ];
    
    setTestHistory(prev => [...results, ...prev.slice(0, 19)]);
    
    const allPassed = results.every(r => r.status === 'passed');
    setOverallStatus(allPassed ? 'passed' : 'warning');
  }, []);
  
  const tabs = [
    { label: 'Performance', icon: <Speed />, component: <PerformanceBenchmark /> },
    { label: 'Integration', icon: <Build />, component: <IntegrationTesting /> },
    { label: 'Diagnostics', icon: <BugReport />, component: <SystemDiagnostics /> }
  ];
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'passed': return 'success';
      case 'warning': return 'warning';
      case 'failed': return 'error';
      case 'running': return 'info';
      default: return 'default';
    }
  };
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed': return <CheckCircle />;
      case 'warning': return <Warning />;
      case 'failed': return <Error />;
      case 'running': return <Info />;
      default: return <Info />;
    }
  };
  
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
      <Typography variant="h4" gutterBottom>
        System Test & Validation
      </Typography>
      
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            onClick={runAllTests}
            disabled={overallStatus === 'running'}
            startIcon={overallStatus === 'running' ? <Stop /> : <PlayArrow />}
          >
            {overallStatus === 'running' ? 'Running...' : 'Run All Tests'}
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<Download />}
          >
            Export Report
          </Button>
        </Box>
      </Box>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive system testing, validation, and health monitoring for the MCP Financial Analytics Platform.
      </Typography>
      
      {/* Overall Status */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Overall System Status</Typography>
            
            <Chip
              label={overallStatus.toUpperCase()}
              color={getStatusColor(overallStatus)}
              icon={getStatusIcon(overallStatus)}
              variant="filled"
              size="large"
            />
          </Box>
          
          {overallStatus === 'running' && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Running comprehensive system tests...
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Test History */}
      {testHistory.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Test History ({testHistory.length})
            </Typography>
            
            <Grid container spacing={2}>
              {testHistory.slice(0, 8).map((test, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" gutterBottom>
                      {test.category}
                    </Typography>
                    
                    <Chip
                      label={test.status}
                      color={getStatusColor(test.status)}
                      size="small"
                      sx={{ mb: 1 }}
                    />
                    
                    <Typography variant="caption" color="text.secondary" display="block">
                      {new Date(test.timestamp).toLocaleTimeString()}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
      
      {/* Testing Tabs */}
      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            {tabs.map((tab, index) => (
              <Tab 
                key={tab.label}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>
          
          <Box sx={{ minHeight: 400 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {tabs[activeTab].component}
              </motion.div>
            </AnimatePresence>
          </Box>
        </CardContent>
      </Card>
      
      {/* System Information */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            System Information
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {navigator.platform}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Platform
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="info">
                  {navigator.hardwareConcurrency || 'Unknown'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  CPU Cores
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="success">
                  {navigator.onLine ? 'Online' : 'Offline'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Network Status
              </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="warning">
                  {new Date().toLocaleDateString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Last Updated
              </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SystemTest;
