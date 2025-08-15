import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Switch,
  FormControlLabel,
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
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Warning,
  Info,
  ExpandMore,
  ExpandLess,
  Refresh,
  Clear,
  BugReport,
  Speed,
  Memory,
  NetworkCheck,
  Security,
  Build,
  Science,
  Assessment,
  Analytics,
  Visibility,
  VisibilityOff,
  PlayArrow,
  Pause,
  Stop,
  RestartAlt,
  Download,
  Upload,
  History,
  Timeline,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Add,
  Remove,
  Timer,
  FlashOn,
  Shield,
  Help,
  Code,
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
  Schedule
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import {
  verifyMCPContext,
  mergeMCPContext,
  usePerformanceMonitoring,
  verifyErrorBoundaries,
  useNetworkMonitoring,
  useMemoryLeakDetection,
  performIntegrationHealthCheck,
  INTEGRATION_CONFIG
} from '../utils/integrationChecklist';

import {
  mockMCP,
  mockMCPClient,
  simulateNetworkDelay,
  simulateNetworkError,
  simulateNetworkThrottling,
  simulateError,
  simulatePerformanceIssues
} from '../utils/storybookMocks';

import {
  useContextDebugging,
  useStaleDataHandling,
  useMemoryLeakPrevention,
  useNetworkTroubleshooting,
  usePerformanceTroubleshooting,
  DEBUG_CONFIG
} from '../utils/troubleshooting';

// Demo configuration
const DEMO_CONFIG = {
  // Integration testing
  TESTING: {
    CONTEXT_VALIDATION: true,
    ERROR_BOUNDARY_VERIFICATION: true,
    PERFORMANCE_MONITORING: true,
    NETWORK_SIMULATION: true,
    MEMORY_LEAK_DETECTION: true
  },
  
  // Simulation settings
  SIMULATION: {
    NETWORK_DELAY: 1000,
    ERROR_RATE: 0.1,
    PERFORMANCE_ISSUES: true,
    MEMORY_LEAKS: false
  }
};

// Context validation demo
const ContextValidationDemo = () => {
  const [testContext, setTestContext] = useState(mockMCP.profile);
  const [validationResult, setValidationResult] = useState(null);
  const [customContext, setCustomContext] = useState('');
  
  // Context debugging
  const debugInfo = useContextDebugging(testContext, 'ContextValidationDemo');
  
  // Validate context
  const validateContext = useCallback(() => {
    const result = verifyMCPContext(testContext);
    setValidationResult(result);
  }, [testContext]);
  
  // Test different context scenarios
  const testContextScenario = useCallback((scenario) => {
    switch (scenario) {
      case 'valid':
        setTestContext(mockMCP.profile);
        break;
      case 'missing_required':
        setTestContext({ ...mockMCP.profile, user_id: undefined });
        break;
      case 'invalid_types':
        setTestContext({ ...mockMCP.profile, user_id: 123, timestamp: 'invalid-date' });
        break;
      case 'large_context':
        const largeContext = { ...mockMCP.profile };
        for (let i = 0; i < 1000; i++) {
          largeContext[`field_${i}`] = `value_${i}`;
        }
        setTestContext(largeContext);
        break;
      default:
        setTestContext(mockMCP.profile);
    }
  }, []);
  
  // Merge context updates
  const mergeContextUpdate = useCallback(() => {
    const update = {
      risk_profile: 'Conservative',
      last_updated: new Date().toISOString(),
      new_field: 'test_value'
    };
    
    const merged = mergeMCPContext(testContext, update);
    setTestContext(merged);
  }, [testContext]);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Context Validation Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Test different context scenarios and validate MCP context structure.
        </Typography>
        
        {/* Context Testing Controls */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Test Scenarios
          </Typography>
          
          <Grid container spacing={1}>
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => testContextScenario('valid')}
                startIcon={<CheckCircle />}
              >
                Valid Context
              </Button>
            </Grid>
            
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => testContextScenario('missing_required')}
                startIcon={<Error />}
              >
                Missing Required
              </Button>
            </Grid>
            
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => testContextScenario('invalid_types')}
                startIcon={<Warning />}
              >
                Invalid Types
              </Button>
            </Grid>
            
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => testContextScenario('large_context')}
                startIcon={<Info />}
              >
                Large Context
              </Button>
            </Grid>
          </Grid>
        </Box>
        
        {/* Context Actions */}
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={validateContext}
            startIcon={<Assessment />}
            sx={{ mr: 1 }}
          >
            Validate Context
          </Button>
          
          <Button
            variant="outlined"
            onClick={mergeContextUpdate}
            startIcon={<Add />}
            sx={{ mr: 1 }}
          >
            Merge Update
          </Button>
          
          <Button
            variant="outlined"
            onClick={debugInfo.clearDebugLogs}
            startIcon={<Clear />}
          >
            Clear Debug Logs
          </Button>
        </Box>
        
        {/* Validation Results */}
        {validationResult && (
          <Box sx={{ mb: 2 }}>
            <Alert 
              severity={validationResult.isValid ? 'success' : 'error'}
              sx={{ mb: 2 }}
            >
              <AlertTitle>
                Context Validation: {validationResult.isValid ? 'PASSED' : 'FAILED'}
              </AlertTitle>
              Score: {validationResult.score}/100
            </Alert>
            
            {validationResult.issues.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="error" gutterBottom>
                  Issues ({validationResult.issues.length})
                </Typography>
                
                <List dense>
                  {validationResult.issues.map((issue, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Error color="error" />
                      </ListItemIcon>
                      <ListItemText primary={issue} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
            
            {validationResult.warnings.length > 0 && (
              <Box>
                <Typography variant="subtitle2" color="warning" gutterBottom>
                  Warnings ({validationResult.warnings.length})
                </Typography>
                
                <List dense>
                  {validationResult.warnings.map((warning, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Warning color="warning" />
                      </ListItemIcon>
                      <ListItemText primary={warning} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        )}
        
        {/* Debug Information */}
        <Collapse in={process.env.NODE_ENV === 'development'}>
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Debug Information
            </Typography>
            
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="body2" gutterBottom>
                <strong>Context Size:</strong> {debugInfo.getDebugInfo().contextSize} characters
              </Typography>
              
              <Typography variant="body2" gutterBottom>
                <strong>Log Entries:</strong> {debugInfo.getDebugInfo().logEntries.length}
              </Typography>
              
              <Typography variant="body2">
                <strong>Component:</strong> {debugInfo.getDebugInfo().componentName}
              </Typography>
            </Paper>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Error boundary verification demo
const ErrorBoundaryVerificationDemo = () => {
  const [components, setComponents] = useState([]);
  const [verificationResult, setVerificationResult] = useState(null);
  
  // Simulate component discovery
  const discoverComponents = useCallback(() => {
    const discoveredComponents = [
      'PortfolioChart',
      'NewsSentimentFeed',
      'FinancialChat',
      'MarketDataWidget',
      'CustomComponent'
    ];
    setComponents(discoveredComponents);
  }, []);
  
  // Verify error boundaries
  const verifyBoundaries = useCallback(() => {
    const result = verifyErrorBoundaries(components);
    setVerificationResult(result);
  }, [components]);
  
  // Add/remove components
  const toggleComponent = useCallback((componentName) => {
    setComponents(prev => 
      prev.includes(componentName)
        ? prev.filter(c => c !== componentName)
        : [...prev, componentName]
    );
  }, []);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Error Boundary Verification Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Verify that all required components are properly wrapped with error boundaries.
        </Typography>
        
        {/* Component Management */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Component Discovery
          </Typography>
          
          <Button
            variant="outlined"
            onClick={discoverComponents}
            startIcon={<Search />}
            sx={{ mr: 1 }}
          >
            Discover Components
          </Button>
          
          <Button
            variant="contained"
            onClick={verifyBoundaries}
            startIcon={<Assessment />}
            disabled={components.length === 0}
          >
            Verify Boundaries
          </Button>
        </Box>
        
        {/* Component List */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Discovered Components ({components.length})
          </Typography>
          
          <Grid container spacing={1}>
            {INTEGRATION_CONFIG.ERROR_BOUNDARIES.REQUIRED_COMPONENTS.map(required => (
              <Grid item key={required}>
                <Chip
                  label={required}
                  color={components.includes(required) ? 'success' : 'default'}
                  variant={components.includes(required) ? 'filled' : 'outlined'}
                  onClick={() => toggleComponent(required)}
                  icon={components.includes(required) ? <CheckCircle /> : <Error />}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
        
        {/* Verification Results */}
        {verificationResult && (
          <Box>
            <Alert 
              severity={verificationResult.isComplete ? 'success' : 'warning'}
              sx={{ mb: 2 }}
            >
              <AlertTitle>
                Error Boundary Coverage: {verificationResult.coveragePercentage.toFixed(1)}%
              </AlertTitle>
              {verificationResult.isComplete ? 'All required components covered' : 'Some components missing error boundaries'}
            </Alert>
            
            {verificationResult.missing.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="warning" gutterBottom>
                  Missing Error Boundaries
                </Typography>
                
                <List dense>
                  {verificationResult.missing.map((component, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Warning color="warning" />
                      </ListItemIcon>
                      <ListItemText primary={component} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
            
            {verificationResult.coverage.length > 0 && (
              <Box>
                <Typography variant="subtitle2" color="success" gutterBottom>
                  Covered Components
                </Typography>
                
                <List dense>
                  {verificationResult.coverage.map((component, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText primary={component} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Performance monitoring demo
const PerformanceMonitoringDemo = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState(null);
  
  // Performance monitoring hook
  const monitoring = usePerformanceMonitoring('PerformanceMonitoringDemo', {
    onPerformanceAlert: (alert) => {
      console.warn('Performance alert:', alert);
    }
  });
  
  // Simulate performance issues
  const simulateIssue = useCallback(async (issueType) => {
    setIsMonitoring(true);
    
    try {
      if (issueType === 'slow_render') {
        // Simulate slow render
        await new Promise(resolve => setTimeout(resolve, 200));
      } else if (issueType === 'memory_leak') {
        // Simulate memory usage
        const arr = [];
        for (let i = 0; i < 10000; i++) {
          arr.push(new Array(100).fill(Math.random()));
        }
      } else if (issueType === 'network_timeout') {
        // Simulate network timeout
        await simulateNetworkDelay(5000);
      }
    } catch (error) {
      console.error('Simulation error:', error);
    } finally {
      setIsMonitoring(false);
    }
  }, []);
  
  // Get performance metrics
  const getMetrics = useCallback(() => {
    const metrics = monitoring;
    setPerformanceMetrics(metrics);
  }, [monitoring]);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Performance Monitoring Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Monitor component performance and simulate performance issues for testing.
        </Typography>
        
        {/* Performance Simulation */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Simulate Performance Issues
          </Typography>
          
          <Grid container spacing={1}>
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => simulateIssue('slow_render')}
                disabled={isMonitoring}
                startIcon={<Speed />}
              >
                Slow Render
              </Button>
            </Grid>
            
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => simulateIssue('memory_leak')}
                disabled={isMonitoring}
                startIcon={<Memory />}
              >
                Memory Leak
              </Button>
            </Grid>
            
            <Grid item>
              <Button
                variant="outlined"
                size="small"
                onClick={() => simulateIssue('network_timeout')}
                disabled={isMonitoring}
                startIcon={<NetworkCheck />}
              >
                Network Timeout
              </Button>
            </Grid>
          </Grid>
        </Box>
        
        {/* Performance Metrics */}
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={getMetrics}
            startIcon={<Analytics />}
            sx={{ mr: 1 }}
          >
            Get Metrics
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => setPerformanceMetrics(null)}
            startIcon={<Clear />}
          >
            Clear Metrics
          </Button>
        </Box>
        
        {/* Metrics Display */}
        {performanceMetrics && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Performance Metrics
            </Typography>
            
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Mount Time:</strong>
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {performanceMetrics.mountTime.toFixed(2)}ms
                  </Typography>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Render Count:</strong>
                  </Typography>
                  <Typography variant="h6" color="info">
                    {performanceMetrics.renderCount}
                  </Typography>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Avg Render:</strong>
                  </Typography>
                  <Typography variant="h6" color="success">
                    {performanceMetrics.averageRenderTime.toFixed(2)}ms
                  </Typography>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Memory:</strong>
                  </Typography>
                  <Typography variant="h6" color="warning">
                    {performanceMetrics.memoryUsage.toFixed(1)}MB
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        )}
        
        {/* Monitoring Status */}
        {isMonitoring && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Simulating performance issue...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Network simulation demo
const NetworkSimulationDemo = () => {
  const [networkSpeed, setNetworkSpeed] = useState('fast');
  const [errorRate, setErrorRate] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResults, setSimulationResults] = useState([]);
  
  // Network monitoring
  const networkMonitoring = useNetworkMonitoring((change) => {
    console.log('Network status changed:', change);
  });
  
  // Simulate network conditions
  const simulateNetwork = useCallback(async () => {
    setIsSimulating(true);
    setSimulationResults([]);
    
    const results = [];
    
    try {
      // Test different network conditions
      const testCases = [
        { name: 'Fast Network', speed: 'fast', errorRate: 0 },
        { name: 'Slow Network', speed: 'slow', errorRate: 0.1 },
        { name: 'Very Slow Network', speed: 'verySlow', errorRate: 0.2 },
        { name: 'High Error Rate', speed: 'fast', errorRate: 0.5 }
      ];
      
      for (const testCase of testCases) {
        const startTime = Date.now();
        
        try {
          await simulateNetworkThrottling(testCase.speed);
          
          if (Math.random() < testCase.errorRate) {
            throw simulateError('network');
          }
          
          const duration = Date.now() - startTime;
          results.push({
            name: testCase.name,
            success: true,
            duration,
            error: null
          });
          
        } catch (error) {
          const duration = Date.now() - startTime;
          results.push({
            name: testCase.name,
            success: false,
            duration,
            error: error.message
          });
        }
      }
      
    } catch (error) {
      console.error('Simulation error:', error);
    } finally {
      setIsSimulating(false);
      setSimulationResults(results);
    }
  }, []);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Network Simulation Demo
        </Typography>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Simulate different network conditions and test error handling.
        </Typography>
        
        {/* Network Controls */}
        <Box sx={{ mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" gutterBottom>
                Network Speed: {networkSpeed}
              </Typography>
              <select
                value={networkSpeed}
                onChange={(e) => setNetworkSpeed(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="fast">Fast</option>
                <option value="slow">Slow</option>
                <option value="verySlow">Very Slow</option>
              </select>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" gutterBottom>
                Error Rate: {(errorRate * 100).toFixed(0)}%
              </Typography>
              <input
                type="range"
                min="0"
                max="0.5"
                step="0.1"
                value={errorRate}
                onChange={(e) => setErrorRate(parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
            </Grid>
          </Grid>
        </Box>
        
        {/* Simulation Controls */}
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            onClick={simulateNetwork}
            disabled={isSimulating}
            startIcon={<PlayArrow />}
            sx={{ mr: 1 }}
          >
            Run Network Tests
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => setSimulationResults([])}
            startIcon={<Clear />}
          >
            Clear Results
          </Button>
        </Box>
        
        {/* Network Status */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Network Status
          </Typography>
          
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Status:</strong>
                </Typography>
                <Chip
                  label={networkMonitoring.isOnline ? 'Online' : 'Offline'}
                  color={networkMonitoring.isOnline ? 'success' : 'error'}
                  variant="outlined"
                />
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Connection:</strong>
                </Typography>
                <Typography variant="body2">
                  {networkMonitoring.connectionType?.effectiveType || 'Unknown'}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Box>
        
        {/* Simulation Results */}
        {simulationResults.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Test Results
            </Typography>
            
            {simulationResults.map((result, index) => (
              <Paper key={index} variant="outlined" sx={{ p: 2, mb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">
                    {result.name}
                  </Typography>
                  
                  <Chip
                    label={result.success ? 'Success' : 'Failed'}
                    color={result.success ? 'success' : 'error'}
                    size="small"
                  />
                </Box>
                
                <Typography variant="caption" color="text.secondary">
                  Duration: {result.duration}ms
                  {result.error && ` | Error: ${result.error}`}
                </Typography>
              </Paper>
            ))}
          </Box>
        )}
        
        {/* Simulation Progress */}
        {isSimulating && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Running network tests...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Main integration checklist demo
export const IntegrationChecklistDemo = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [healthCheckResult, setHealthCheckResult] = useState(null);
  const [isRunningHealthCheck, setIsRunningHealthCheck] = useState(false);
  
  // Run integration health check
  const runHealthCheck = useCallback(async () => {
    setIsRunningHealthCheck(true);
    
    try {
      // Simulate health check delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const result = performIntegrationHealthCheck();
      setHealthCheckResult(result);
      
    } catch (error) {
      console.error('Health check failed:', error);
      setHealthCheckResult({
        error: error.message,
        overall: 'error'
      });
    } finally {
      setIsRunningHealthCheck(false);
    }
  }, []);
  
  // Handle tab change
  const handleTabChange = useCallback((event, newValue) => {
    setActiveTab(newValue);
  }, []);
  
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Integration Checklist Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This demo showcases comprehensive integration testing, validation, and troubleshooting 
        utilities for the MCP system.
      </Typography>
      
      {/* Health Check */}
      <Box sx={{ mb: 3 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Integration Health Check
              </Typography>
              
              <Button
                variant="contained"
                onClick={runHealthCheck}
                disabled={isRunningHealthCheck}
                startIcon={<Assessment />}
              >
                {isRunningHealthCheck ? 'Running...' : 'Run Health Check'}
              </Button>
            </Box>
            
            {isRunningHealthCheck && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Performing comprehensive integration health check...
                </Typography>
              </Box>
            )}
            
            {healthCheckResult && (
              <Box>
                <Alert 
                  severity={
                    healthCheckResult.overall === 'excellent' ? 'success' :
                    healthCheckResult.overall === 'good' ? 'info' :
                    healthCheckResult.overall === 'fair' ? 'warning' : 'error'
                  }
                  sx={{ mb: 2 }}
                >
                  <AlertTitle>
                    Overall Health: {healthCheckResult.overall.toUpperCase()}
                  </AlertTitle>
                  {healthCheckResult.error ? 
                    `Health check failed: ${healthCheckResult.error}` :
                    'Integration system is healthy'
                  }
                </Alert>
                
                {!healthCheckResult.error && (
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="primary">
                          {healthCheckResult.context?.score || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Context Score
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="info">
                          {healthCheckResult.errorBoundaries?.coveragePercentage || 0}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Error Boundary Coverage
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="success">
                          {healthCheckResult.network?.online ? 'Online' : 'Offline'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Network Status
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="warning">
                          {healthCheckResult.memory?.usage || 0}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Memory Usage
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
      
      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Demo Components */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={activeTab} onChange={handleTabChange}>
                  <Tab label="Context Validation" icon={<DataUsage />} />
                  <Tab label="Error Boundaries" icon={<Security />} />
                  <Tab label="Performance" icon={<Speed />} />
                  <Tab label="Network" icon={<NetworkCheck />} />
                </Tabs>
              </Box>
              
              {/* Tab Content */}
              <Box sx={{ minHeight: 400 }}>
                {activeTab === 0 && <ContextValidationDemo />}
                {activeTab === 1 && <ErrorBoundaryVerificationDemo />}
                {activeTab === 2 && <PerformanceMonitoringDemo />}
                {activeTab === 3 && <NetworkSimulationDemo />}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Right Column - Status and Info */}
        <Grid item xs={12} lg={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Integration Status */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Integration Status
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Context Validation:</Typography>
                    <Chip label="Enabled" size="small" color="success" variant="outlined" />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Error Boundaries:</Typography>
                    <Chip label="Enabled" size="small" color="success" variant="outlined" />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Performance Monitoring:</Typography>
                    <Chip label="Enabled" size="small" color="success" variant="outlined" />
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">Network Simulation:</Typography>
                    <Chip label="Enabled" size="small" color="success" variant="outlined" />
                  </Box>
                </Box>
              </CardContent>
            </Card>
            
            {/* Configuration Info */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Configuration
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Debug Level:</strong> {DEBUG_CONFIG.CONTEXT.LOG_LEVEL}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary">
                    <strong>Context Validation:</strong> {DEBUG_CONFIG.CONTEXT.VALIDATION_ENABLED ? 'Enabled' : 'Disabled'}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary">
                    <strong>Performance Threshold:</strong> {DEBUG_CONFIG.PERFORMANCE.SLOW_RENDER_THRESHOLD}ms
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary">
                    <strong>Memory Threshold:</strong> {DEBUG_CONFIG.PERFORMANCE.MEMORY_LEAK_THRESHOLD}MB
                  </Typography>
                </Box>
              </CardContent>
            </Card>
            
            {/* Features */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Integration Features
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    • Context validation and merging
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Error boundary verification
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Performance monitoring
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Network simulation and testing
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Memory leak detection
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Comprehensive health checks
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

export default IntegrationChecklistDemo;
