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
  InputLabel,
  TextField,
  IconButton
} from '@mui/material';
import {
  Error,
  Warning,
  Info,
  CheckCircle,
  Refresh,
  Settings,
  BugReport,
  Memory,
  Speed,
  NetworkCheck,
  ExpandMore,
  ExpandLess,
  PlayArrow,
  Pause,
  Stop,
  RestartAlt,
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
  NotificationsOff
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { MCPErrorBoundary } from './MCPErrorBoundary';
import { useMCPContext } from '../contexts/MCPContext';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useAnalytics } from '../hooks/useAnalytics';

// Demo configuration
const DEMO_CONFIG = {
  // Error simulation
  ERRORS: {
    COMPONENT_ERROR: { code: 'COMPONENT_ERROR', severity: 'LOW', message: 'Component rendering failed' },
    NETWORK_ERROR: { code: 'NETWORK_ERROR', severity: 'HIGH', message: 'Network connection failed' },
    DATA_ERROR: { code: 'DATA_ERROR', severity: 'MEDIUM', message: 'Data validation failed' },
    TIMEOUT_ERROR: { code: 'TIMEOUT_ERROR', severity: 'HIGH', message: 'Request timed out' },
    AUTH_ERROR: { code: 'AUTH_ERROR', severity: 'MEDIUM', message: 'Authentication failed' },
    SERVER_ERROR: { code: 'SERVER_ERROR', severity: 'CRITICAL', message: 'Server internal error' }
  },
  
  // Recovery simulation
  RECOVERY: {
    SUCCESS_RATE: 0.8,
    MIN_RECOVERY_TIME: 500,
    MAX_RECOVERY_TIME: 3000,
    CIRCUIT_BREAKER_FAILURES: 3
  },
  
  // Performance simulation
  PERFORMANCE: {
    ERROR_RATE: 0.1,
    RECOVERY_ATTEMPTS: 3,
    CACHE_CLEANUP_INTERVAL: 10000
  }
};

// Error simulation component
const ErrorSimulator = ({ onTriggerError, onToggleSimulation, isSimulating, errorStats }) => {
  const [selectedErrorType, setSelectedErrorType] = useState('COMPONENT_ERROR');
  const [errorFrequency, setErrorFrequency] = useState(0.1);
  const [autoRecovery, setAutoRecovery] = useState(true);
  
  const errorTypes = Object.keys(DEMO_CONFIG.ERRORS);
  
  const handleTriggerError = useCallback(() => {
    const errorType = DEMO_CONFIG.ERRORS[selectedErrorType];
    onTriggerError({
      ...errorType,
      timestamp: new Date().toISOString(),
      context: {
        simulation: true,
        frequency: errorFrequency,
        autoRecovery
      }
    });
  }, [selectedErrorType, errorFrequency, autoRecovery, onTriggerError]);
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Error Simulator
        </Typography>
        
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Error Type</InputLabel>
              <Select
                value={selectedErrorType}
                onChange={(e) => setSelectedErrorType(e.target.value)}
                label="Error Type"
              >
                {errorTypes.map(type => (
                  <MenuItem key={type} value={type}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {type === 'COMPONENT_ERROR' && <BugReportIcon color="info" />}
                      {type === 'NETWORK_ERROR' && <NetworkCheck color="error" />}
                      {type === 'DATA_ERROR' && <DataUsage color="warning" />}
                      {type === 'TIMEOUT_ERROR' && <Timer color="error" />}
                      {type === 'AUTH_ERROR' && <Security color="warning" />}
                      {type === 'SERVER_ERROR' && <Build color="error" />}
                      {type}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Error Frequency: {(errorFrequency * 100).toFixed(0)}%
            </Typography>
            <Slider
              value={errorFrequency}
              onChange={(_, value) => setErrorFrequency(value)}
              min={0}
              max={1}
              step={0.1}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={autoRecovery}
                  onChange={(e) => setAutoRecovery(e.target.checked)}
                  color="primary"
                />
              }
              label="Auto Recovery"
            />
          </Grid>
          
          <Grid item xs={12} sm={2}>
            <Button
              variant="contained"
              color="error"
              onClick={handleTriggerError}
              disabled={isSimulating}
              fullWidth
              startIcon={<BugReport />}
            >
              Trigger Error
            </Button>
          </Grid>
        </Grid>
        
        {/* Error Statistics */}
        {errorStats && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Error Statistics
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="error.main">
                    {errorStats.totalErrors}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Errors
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="success.main">
                    {errorStats.recoveryRate}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Recovery Rate
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="info.main">
                    {errorStats.avgRecoveryTime}ms
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Avg Recovery Time
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={6} sm={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="warning.main">
                    {errorStats.circuitBreakerStatus}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Circuit Breaker
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Circuit breaker status component
const CircuitBreakerStatus = ({ status, metrics, onReset }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'closed': return 'success';
      case 'half-open': return 'warning';
      case 'open': return 'error';
      default: return 'default';
    }
  };
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'closed': return <CheckCircleIcon2 />;
      case 'half-open': return <WarningIcon2 />;
      case 'open': return <CancelIcon />;
      default: return <Help />;
    }
  };
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Circuit Breaker Status
        </Typography>
        
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  bgcolor: `${getStatusColor(status)}.main`,
                  width: 48,
                  height: 48
                }}
              >
                {getStatusIcon(status)}
              </Avatar>
              
              <Box>
                <Typography variant="h6" color={`${getStatusColor(status)}.main`}>
                  {status?.toUpperCase() || 'UNKNOWN'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Current Status
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Failure Count:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {metrics?.failureCount || 0}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Success Count:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {metrics?.successCount || 0}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Last State Change:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {metrics?.lastStateChange ? new Date(metrics.lastStateChange).toLocaleTimeString() : 'Never'}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<RestartAlt />}
                onClick={onReset}
                disabled={status === 'closed'}
                fullWidth
              >
                Reset Circuit Breaker
              </Button>
              
              <Typography variant="caption" color="text.secondary">
                {status === 'open' && 'Circuit is open. Service temporarily unavailable.'}
                {status === 'half-open' && 'Circuit is testing recovery. Limited requests allowed.'}
                {status === 'closed' && 'Circuit is closed. Service operating normally.'}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// Recovery metrics component
const RecoveryMetrics = ({ metrics, onClearMetrics }) => {
  const [expanded, setExpanded] = useState(false);
  
  const recoveryStats = useMemo(() => {
    if (!metrics) return null;
    
    const totalAttempts = metrics.totalAttempts || 0;
    const successfulRecoveries = metrics.successfulRecoveries || 0;
    const failedRecoveries = metrics.failedRecoveries || 0;
    const successRate = totalAttempts > 0 ? (successfulRecoveries / totalAttempts) * 100 : 0;
    
    return {
      totalAttempts,
      successfulRecoveries,
      failedRecoveries,
      successRate,
      avgRecoveryTime: metrics.avgRecoveryTime || 0,
      lastRecovery: metrics.lastRecovery,
      circuitBreakerTrips: metrics.circuitBreakerTrips || 0
    };
  }, [metrics]);
  
  if (!recoveryStats) return null;
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Recovery Metrics</Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
            
            <Button
              variant="outlined"
              size="small"
              startIcon={<Clear />}
              onClick={onClearMetrics}
            >
              Clear Metrics
            </Button>
          </Box>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {recoveryStats.totalAttempts}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total Recovery Attempts
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {recoveryStats.successRate.toFixed(1)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Success Rate
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {recoveryStats.avgRecoveryTime}ms
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Avg Recovery Time
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main">
                {recoveryStats.circuitBreakerTrips}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Circuit Breaker Trips
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Expanded Metrics */}
        <Collapse in={expanded}>
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Detailed Recovery History
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Successful Recoveries:</strong> {recoveryStats.successfulRecoveries}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Failed Recoveries:</strong> {recoveryStats.failedRecoveries}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Last Recovery:</strong> {recoveryStats.lastRecovery ? new Date(recoveryStats.lastRecovery).toLocaleString() : 'Never'}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Total Attempts:</strong> {recoveryStats.totalAttempts}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Success Rate:</strong> {recoveryStats.successRate.toFixed(1)}%
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Circuit Breaker Trips:</strong> {recoveryStats.circuitBreakerTrips}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Main demo component
export const ErrorRecoveryDemo = () => {
  const analytics = useAnalytics('ErrorRecoveryDemo');
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: false,
    enablePreloading: false,
    enableCaching: true,
    enableMonitoring: true
  });
  
  // Demo state
  const [activeTab, setActiveTab] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [errorStats, setErrorStats] = useState({
    totalErrors: 0,
    recoveryRate: 100,
    avgRecoveryTime: 0,
    circuitBreakerStatus: 'closed'
  });
  
  const [circuitBreakerStatus, setCircuitBreakerStatus] = useState('closed');
  const [circuitBreakerMetrics, setCircuitBreakerMetrics] = useState({
    failureCount: 0,
    successCount: 0,
    lastStateChange: null
  });
  
  const [recoveryMetrics, setRecoveryMetrics] = useState({
    totalAttempts: 0,
    successfulRecoveries: 0,
    failedRecoveries: 0,
    avgRecoveryTime: 0,
    lastRecovery: null,
    circuitBreakerTrips: 0
  });
  
  // Simulate errors and recovery
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      // Simulate random errors
      if (Math.random() < 0.1) {
        const errorTypes = Object.keys(DEMO_CONFIG.ERRORS);
        const randomErrorType = errorTypes[Math.floor(Math.random() * errorTypes.length)];
        
        handleTriggerError({
          ...DEMO_CONFIG.ERRORS[randomErrorType],
          timestamp: new Date().toISOString(),
          context: { simulation: true }
        });
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isSimulating]);
  
  // Handle error triggering
  const handleTriggerError = useCallback((error) => {
    setErrorStats(prev => ({
      ...prev,
      totalErrors: prev.totalErrors + 1
    }));
    
    // Update circuit breaker metrics
    setCircuitBreakerMetrics(prev => {
      const newMetrics = {
        ...prev,
        failureCount: prev.failureCount + 1,
        lastStateChange: new Date().toISOString()
      };
      
      // Check if circuit breaker should open
      if (newMetrics.failureCount >= DEMO_CONFIG.RECOVERY.CIRCUIT_BREAKER_FAILURES) {
        setCircuitBreakerStatus('open');
        setErrorStats(prev => ({ ...prev, circuitBreakerStatus: 'open' }));
        
        // Simulate circuit breaker timeout
        setTimeout(() => {
          setCircuitBreakerStatus('half-open');
          setErrorStats(prev => ({ ...prev, circuitBreakerStatus: 'half-open' }));
        }, 30000);
      }
      
      return newMetrics;
    });
    
    analytics.trackComponent('ErrorRecoveryDemo', 'error_triggered', {
      errorType: error.code,
      severity: error.severity
    });
  }, [analytics]);
  
  // Handle circuit breaker reset
  const handleCircuitBreakerReset = useCallback(() => {
    setCircuitBreakerStatus('closed');
    setCircuitBreakerMetrics({
      failureCount: 0,
      successCount: 0,
      lastStateChange: new Date().toISOString()
    });
    
    setErrorStats(prev => ({ ...prev, circuitBreakerStatus: 'closed' }));
    
    analytics.trackComponent('ErrorRecoveryDemo', 'circuit_breaker_reset');
  }, [analytics]);
  
  // Handle metrics clear
  const handleClearMetrics = useCallback(() => {
    setRecoveryMetrics({
      totalAttempts: 0,
      successfulRecoveries: 0,
      failedRecoveries: 0,
      avgRecoveryTime: 0,
      lastRecovery: null,
      circuitBreakerTrips: 0
    });
    
    analytics.trackComponent('ErrorRecoveryDemo', 'metrics_cleared');
  }, [analytics]);
  
  // Handle tab change
  const handleTabChange = useCallback((event, newValue) => {
    setActiveTab(newValue);
    analytics.trackComponent('ErrorRecoveryDemo', 'tab_changed', { tab: newValue });
  }, [analytics]);
  
  // Handle simulation toggle
  const handleSimulationToggle = useCallback(() => {
    setIsSimulating(!isSimulating);
    analytics.trackComponent('ErrorRecoveryDemo', 'simulation_toggled', { enabled: !isSimulating });
  }, [isSimulating, analytics]);
  
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Error Recovery Patterns Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        This demo showcases advanced error recovery patterns including circuit breakers, 
        automatic recovery strategies, and comprehensive error handling.
      </Typography>
      
      {/* Simulation Controls */}
      <Box sx={{ mb: 2, textAlign: 'right' }}>
        <Button
          variant="outlined"
          startIcon={isSimulating ? <Pause /> : <PlayArrow />}
          onClick={handleSimulationToggle}
          color={isSimulating ? 'warning' : 'success'}
        >
          {isSimulating ? 'Stop' : 'Start'} Simulation
        </Button>
      </Box>
      
      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Controls and Status */}
        <Grid item xs={12} lg={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Error Simulator */}
            <ErrorSimulator
              onTriggerError={handleTriggerError}
              onToggleSimulation={handleSimulationToggle}
              isSimulating={isSimulating}
              errorStats={errorStats}
            />
            
            {/* Circuit Breaker Status */}
            <CircuitBreakerStatus
              status={circuitBreakerStatus}
              metrics={circuitBreakerMetrics}
              onReset={handleCircuitBreakerReset}
            />
            
            {/* Recovery Metrics */}
            <RecoveryMetrics
              metrics={recoveryMetrics}
              onClearMetrics={handleClearMetrics}
            />
          </Box>
        </Grid>
        
        {/* Right Column - Demo Components */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={activeTab} onChange={handleTabChange}>
                  <Tab label="Error Boundary" icon={<Shield />} />
                  <Tab label="Circuit Breaker" icon={<FlashOn />} />
                  <Tab label="Recovery Strategies" icon={<AutoFixHigh />} />
                  <Tab label="Performance Impact" icon={<Speed />} />
                </Tabs>
              </Box>
              
              {/* Tab Content */}
              <Box sx={{ minHeight: 400 }}>
                {activeTab === 0 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Error Boundary Demo
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      This component is wrapped with MCPErrorBoundary. Try triggering errors to see recovery in action.
                    </Typography>
                    
                    <MCPErrorBoundary
                      agent="ErrorRecoveryDemo"
                      enableAutoRecovery={true}
                      enableGracefulDegradation={true}
                      maxRetryAttempts={3}
                      onError={(error) => {
                        console.log('Error caught:', error);
                        analytics.trackComponent('ErrorRecoveryDemo', 'error_boundary_triggered', {
                          errorCode: error.code,
                          severity: error.severity
                        });
                      }}
                      onRecovery={(strategy, error, result) => {
                        console.log('Recovery successful:', strategy, result);
                        
                        // Update recovery metrics
                        setRecoveryMetrics(prev => ({
                          ...prev,
                          totalAttempts: prev.totalAttempts + 1,
                          successfulRecoveries: prev.successfulRecoveries + 1,
                          lastRecovery: new Date().toISOString()
                        }));
                        
                        analytics.trackComponent('ErrorRecoveryDemo', 'recovery_successful', {
                          strategy,
                          errorCode: error.code
                        });
                      }}
                    >
                      <Box sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h6" gutterBottom>
                          Protected Component
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          This component is protected by MCPErrorBoundary. 
                          Any errors will be caught and recovery strategies will be attempted.
                        </Typography>
                        
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => {
                            throw new Error('Simulated component error for testing error boundary');
                          }}
                          startIcon={<BugReport />}
                        >
                          Trigger Component Error
                        </Button>
                      </Box>
                    </MCPErrorBoundary>
                  </Box>
                )}
                
                {activeTab === 1 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Circuit Breaker Demo
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      The circuit breaker pattern prevents cascading failures by temporarily 
                      stopping requests when a service is failing.
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle2" gutterBottom>
                              Current Status
                            </Typography>
                            
                            <Chip
                              label={circuitBreakerStatus.toUpperCase()}
                              color={
                                circuitBreakerStatus === 'closed' ? 'success' :
                                circuitBreakerStatus === 'half-open' ? 'warning' : 'error'
                              }
                              variant="filled"
                              icon={
                                circuitBreakerStatus === 'closed' ? <CheckCircleIcon2 /> :
                                circuitBreakerStatus === 'half-open' ? <WarningIcon2 /> : <CancelIcon />
                              }
                            />
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle2" gutterBottom>
                              Failure Threshold
                            </Typography>
                            
                            <Typography variant="h6" color="error.main">
                              {circuitBreakerMetrics.failureCount} / {DEMO_CONFIG.RECOVERY.CIRCUIT_BREAKER_FAILURES}
                            </Typography>
                            
                            <LinearProgress
                              variant="determinate"
                              value={(circuitBreakerMetrics.failureCount / DEMO_CONFIG.RECOVERY.CIRCUIT_BREAKER_FAILURES) * 100}
                              color="error"
                              sx={{ mt: 1 }}
                            />
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  </Box>
                )}
                
                {activeTab === 2 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Recovery Strategies Demo
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Different recovery strategies are automatically selected based on error type and severity.
                    </Typography>
                    
                    <Grid container spacing={2}>
                      {Object.entries(DEMO_CONFIG.ERRORS).map(([type, error]) => (
                        <Grid item xs={12} sm={6} key={type}>
                          <Card variant="outlined">
                            <CardContent>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Chip
                                  label={error.severity}
                                  size="small"
                                  color={
                                    error.severity === 'CRITICAL' ? 'error' :
                                    error.severity === 'HIGH' ? 'error' :
                                    error.severity === 'MEDIUM' ? 'warning' : 'info'
                                  }
                                  variant="outlined"
                                />
                                <Typography variant="subtitle2">
                                  {type.replace('_', ' ')}
                                </Typography>
                              </Box>
                              
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                {error.message}
                              </Typography>
                              
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => handleTriggerError(error)}
                                fullWidth
                              >
                                Test Recovery
                              </Button>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}
                
                {activeTab === 3 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Performance Impact Demo
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Error recovery can impact performance. Monitor these metrics to optimize recovery strategies.
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="subtitle2" gutterBottom>
                              Recovery Performance
                            </Typography>
                            
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Success Rate:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {recoveryMetrics.totalAttempts > 0 
                                    ? ((recoveryMetrics.successfulRecoveries / recoveryMetrics.totalAttempts) * 100).toFixed(1)
                                    : 0}%
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Avg Recovery Time:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {recoveryMetrics.avgRecoveryTime}ms
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Circuit Breaker Trips:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {recoveryMetrics.circuitBreakerTrips}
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
                              System Health
                            </Typography>
                            
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Error Rate:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {errorStats.totalErrors > 0 ? (errorStats.totalErrors / 100).toFixed(2) : 0}%
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Recovery Rate:</Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {errorStats.recoveryRate}%
                                </Typography>
                              </Box>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">Status:</Typography>
                                <Chip
                                  label={circuitBreakerStatus}
                                  size="small"
                                  color={
                                    circuitBreakerStatus === 'closed' ? 'success' :
                                    circuitBreakerStatus === 'half-open' ? 'warning' : 'error'
                                  }
                                  variant="outlined"
                                />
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
      </Grid>
      
      {/* Information Section */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Error Recovery Features
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Circuit Breaker Pattern
              </Typography>
              <ul>
                <li>Prevents cascading failures by temporarily stopping requests</li>
                <li>Three states: Closed (normal), Open (failing), Half-Open (testing)</li>
                <li>Automatic recovery after timeout period</li>
                <li>Configurable failure thresholds and timeouts</li>
              </ul>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Recovery Strategies
              </Typography>
              <ul>
                <li>Automatic retry with exponential backoff</li>
                <li>Graceful degradation for high severity errors</li>
                <li>Cache clearing and reset strategies</li>
                <li>Context-aware recovery based on error type</li>
              </ul>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Performance Monitoring
              </Typography>
              <ul>
                <li>Real-time recovery metrics and success rates</li>
                <li>Circuit breaker trip tracking</li>
                <li>Average recovery time monitoring</li>
                <li>Error frequency and impact analysis</li>
              </ul>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>
                Advanced Features
              </Typography>
              <ul>
                <li>Global recovery event system</li>
                <li>Automatic recovery for non-critical errors</li>
                <li>Graceful degradation with minimal functionality</li>
                <li>Comprehensive error context and metadata</li>
              </ul>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ErrorRecoveryDemo;
