import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Alert,
  AlertTitle,
  LinearProgress,
  Collapse,
  Paper,
  Grid,
  IconButton,
  Tooltip,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Slider,
  CircularProgress,
  Skeleton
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
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { useMCPError } from '../contexts/MCPErrorContext';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';

// Error recovery configuration
const RECOVERY_CONFIG = {
  // Retry settings
  RETRY: {
    MAX_ATTEMPTS: 3,
    INITIAL_DELAY: 1000,
    MAX_DELAY: 10000,
    BACKOFF_MULTIPLIER: 2,
    JITTER_FACTOR: 0.1
  },
  
  // Circuit breaker settings
  CIRCUIT_BREAKER: {
    FAILURE_THRESHOLD: 5,
    SUCCESS_THRESHOLD: 2,
    TIMEOUT: 30000,
    MONITORING_WINDOW: 60000
  },
  
  // Recovery settings
  RECOVERY: {
    AUTO_RECOVERY_DELAY: 5000,
    GRADUAL_RECOVERY_STEPS: 3,
    HEALTH_CHECK_INTERVAL: 10000,
    CACHE_CLEANUP_THRESHOLD: 100
  },
  
  // Degradation settings
  DEGRADATION: {
    ENABLE_FALLBACK: true,
    FALLBACK_TIMEOUT: 2000,
    GRACE_PERIOD: 1000,
    MINIMAL_FUNCTIONALITY: true
  }
};

// Error severity levels
const ERROR_SEVERITY = {
  LOW: { level: 1, color: 'info', icon: InfoIcon, label: 'Low' },
  MEDIUM: { level: 2, color: 'warning', icon: WarningIcon, label: 'Medium' },
  HIGH: { level: 3, color: 'error', icon: ErrorIcon, label: 'High' },
  CRITICAL: { level: 4, color: 'error', icon: ErrorIcon, label: 'Critical' }
};

// Recovery strategies
const RECOVERY_STRATEGIES = {
  RETRY: { label: 'Retry', icon: Refresh, color: 'primary' },
  FALLBACK: { label: 'Fallback', icon: AutoFixHigh, color: 'secondary' },
  REFRESH: { label: 'Refresh', icon: RestartAlt, color: 'info' },
  RESET: { label: 'Reset', icon: Clear, color: 'warning' },
  IGNORE: { label: 'Ignore', icon: CheckCircle, color: 'success' }
};

// Error recovery component
const ErrorRecovery = ({ 
  error, 
  agent, 
  onRecovery, 
  onRetry, 
  onFallback, 
  onReset,
  circuitBreaker,
  recoveryMetrics,
  isRecovering = false
}) => {
  const [expanded, setExpanded] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [recoveryProgress, setRecoveryProgress] = useState(0);
  
  const errorSeverity = useMemo(() => {
    if (error?.severity) {
      return ERROR_SEVERITY[error.severity] || ERROR_SEVERITY.MEDIUM;
    }
    
    // Auto-determine severity based on error type and context
    if (error?.code === 'NETWORK_ERROR' || error?.code === 'TIMEOUT_ERROR') {
      return ERROR_SEVERITY.HIGH;
    }
    if (error?.code === 'DATA_ERROR' || error?.code === 'VALIDATION_ERROR') {
      return ERROR_SEVERITY.MEDIUM;
    }
    if (error?.code === 'COMPONENT_ERROR' || error?.code === 'RENDER_ERROR') {
      return ERROR_SEVERITY.LOW;
    }
    
    return ERROR_SEVERITY.MEDIUM;
  }, [error]);
  
  const handleRecovery = useCallback(async (strategy) => {
    setSelectedStrategy(strategy);
    setRecoveryProgress(0);
    
    try {
      // Simulate recovery progress
      const progressInterval = setInterval(() => {
        setRecoveryProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
      
      // Execute recovery strategy
      await onRecovery(strategy, error);
      
      setRecoveryProgress(100);
      setTimeout(() => {
        setSelectedStrategy(null);
        setRecoveryProgress(0);
      }, 1000);
      
    } catch (recoveryError) {
      console.error('Recovery failed:', recoveryError);
      setRecoveryProgress(0);
      setSelectedStrategy(null);
    }
  }, [onRecovery, error]);
  
  const getRecoveryActions = useCallback(() => {
    const actions = [];
    
    // Always show retry for non-critical errors
    if (errorSeverity.level < ERROR_SEVERITY.CRITICAL.level) {
      actions.push(RECOVERY_STRATEGIES.RETRY);
    }
    
    // Show fallback for high severity errors
    if (errorSeverity.level >= ERROR_SEVERITY.HIGH.level) {
      actions.push(RECOVERY_STRATEGIES.FALLBACK);
    }
    
    // Show refresh for network/connection errors
    if (error?.code === 'NETWORK_ERROR' || error?.code === 'TIMEOUT_ERROR') {
      actions.push(RECOVERY_STRATEGIES.REFRESH);
    }
    
    // Show reset for circuit breaker open
    if (circuitBreaker === 'open') {
      actions.push(RECOVERY_STRATEGIES.RESET);
    }
    
    // Show ignore for low severity errors
    if (errorSeverity.level <= ERROR_SEVERITY.LOW.level) {
      actions.push(RECOVERY_STRATEGIES.IGNORE);
    }
    
    return actions;
  }, [error, errorSeverity, circuitBreaker]);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ mb: 2 }}>
        <CardContent>
          {/* Error Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <errorSeverity.icon color={errorSeverity.color} />
              <Typography variant="h6" color={`${errorSeverity.color}.main`}>
                {agent} Service Unavailable
              </Typography>
              <Chip
                label={errorSeverity.label}
                size="small"
                color={errorSeverity.color}
                variant="outlined"
              />
            </Box>
            
            <IconButton size="small" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Box>
          
          {/* Error Details */}
          <Alert severity={errorSeverity.color} sx={{ mb: 2 }}>
            <AlertTitle>Error Details</AlertTitle>
            <Typography variant="body2" gutterBottom>
              {error?.message || 'An unexpected error occurred'}
            </Typography>
            
            {error?.code && (
              <Typography variant="caption" display="block">
                Error Code: {error.code}
              </Typography>
            )}
            
            {error?.stack && expanded && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" component="pre" sx={{ 
                  fontSize: '0.75rem', 
                  overflow: 'auto',
                  maxHeight: 200,
                  bgcolor: 'grey.100',
                  p: 1,
                  borderRadius: 1
                }}>
                  {error.stack}
                </Typography>
              </Box>
            )}
          </Alert>
          
          {/* Recovery Actions */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Recovery Options
            </Typography>
            
            <Grid container spacing={1}>
              {getRecoveryActions().map((strategy) => (
                <Grid item key={strategy.label}>
                  <Button
                    variant={selectedStrategy === strategy.label ? 'contained' : 'outlined'}
                    startIcon={<strategy.icon />}
                    color={strategy.color}
                    size="small"
                    onClick={() => handleRecovery(strategy.label)}
                    disabled={isRecovering}
                    sx={{ textTransform: 'none' }}
                  >
                    {strategy.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Box>
          
          {/* Recovery Progress */}
          {selectedStrategy && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2">
                  {selectedStrategy} in progress...
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {recoveryProgress}%
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={recoveryProgress} 
                color="primary"
              />
            </Box>
          )}
          
          {/* Circuit Breaker Status */}
          {circuitBreaker && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Circuit Breaker Status
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={circuitBreaker}
                  size="small"
                  color={circuitBreaker === 'open' ? 'error' : circuitBreaker === 'half-open' ? 'warning' : 'success'}
                  variant="outlined"
                />
                
                {circuitBreaker === 'open' && (
                  <Typography variant="caption" color="text.secondary">
                    Service temporarily unavailable. Retry after timeout.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
          
          {/* Expanded Recovery Details */}
          <Collapse in={expanded}>
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom>
                Recovery Metrics
              </Typography>
              
              {recoveryMetrics ? (
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="primary">
                        {recoveryMetrics.attempts || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Recovery Attempts
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="success.main">
                        {recoveryMetrics.successRate || 0}%
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Success Rate
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="info.main">
                        {recoveryMetrics.avgRecoveryTime || 0}ms
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Avg Recovery Time
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="warning.main">
                        {recoveryMetrics.lastRecovery || 'Never'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Last Recovery
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No recovery metrics available
                </Typography>
              )}
            </Box>
          </Collapse>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Main MCPErrorBoundary component
export const MCPErrorBoundary = ({ 
  children, 
  agent,
  enableAutoRecovery = true,
  enableGracefulDegradation = true,
  maxRetryAttempts = RECOVERY_CONFIG.RETRY.MAX_ATTEMPTS,
  onError = null,
  onRecovery = null,
  fallback = null,
  compact = false
}) => {
  const analytics = useAnalytics('MCPErrorBoundary');
  const { addError, circuitBreaker, recoveryMetrics } = useMCPError();
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization for recovery
  const performance = usePerformanceOptimization({
    enableBatching: false,
    enablePreloading: false,
    enableCaching: true,
    enableMonitoring: true
  });
  
  // Error state
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStrategy, setRecoveryStrategy] = useState(null);
  const [degradedMode, setDegradedMode] = useState(false);
  
  // Error boundary state
  const [hasError, setHasError] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  
  // Auto-recovery timer
  const [autoRecoveryTimer, setAutoRecoveryTimer] = useState(null);
  
  // Handle error boundary errors
  const handleErrorBoundaryError = useCallback((error, errorInfo) => {
    setHasError(true);
    setErrorInfo(errorInfo);
    
    const errorData = {
      agent,
      code: 'COMPONENT_ERROR',
      message: error.message,
      stack: error.stack,
      errorInfo,
      timestamp: new Date().toISOString(),
      severity: 'HIGH'
    };
    
    setError(errorData);
    addError(errorData);
    onError?.(errorData);
    
    analytics.trackComponent('MCPErrorBoundary', 'error_boundary_triggered', {
      agent,
      errorType: error.name,
      errorMessage: error.message
    });
    
    // Track performance impact
    trackPerformance('error_boundary_triggered', Date.now(), 'error');
  }, [agent, addError, onError, analytics, trackPerformance]);
  
  // Handle MCP errors
  const handleMCPError = useCallback((error) => {
    const errorData = {
      agent,
      code: error.code || 'MCP_ERROR',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      severity: error.severity || 'MEDIUM',
      context: error.context || {}
    };
    
    setError(errorData);
    addError(errorData);
    onError?.(errorData);
    
    analytics.trackComponent('MCPErrorBoundary', 'mcp_error_caught', {
      agent,
      errorCode: errorData.code,
      errorSeverity: errorData.severity
    });
    
    // Track performance impact
    trackPerformance('mcp_error_caught', Date.now(), 'error');
  }, [agent, addError, onError, analytics, trackPerformance]);
  
  // Reset error state
  const resetError = useCallback(() => {
    setError(null);
    setRetryCount(0);
    setIsRecovering(false);
    setRecoveryStrategy(null);
    setHasError(false);
    setErrorInfo(null);
    
    // Clear auto-recovery timer
    if (autoRecoveryTimer) {
      clearTimeout(autoRecoveryTimer);
      setAutoRecoveryTimer(null);
    }
    
    // Trigger global recovery if circuit breaker is open
    if (circuitBreaker === 'open') {
      window.dispatchEvent(new CustomEvent('mcp_recovery', {
        detail: { agent, strategy: 'reset' }
      }));
    }
    
    analytics.trackComponent('MCPErrorBoundary', 'error_reset', { agent });
  }, [agent, circuitBreaker, autoRecoveryTimer, analytics]);
  
  // Handle recovery
  const handleRecovery = useCallback(async (strategy, error) => {
    setIsRecovering(true);
    setRecoveryStrategy(strategy);
    
    const startTime = Date.now();
    
    try {
      analytics.trackComponent('MCPErrorBoundary', 'recovery_started', {
        agent,
        strategy,
        retryCount
      });
      
      // Execute recovery strategy
      let result;
      switch (strategy) {
        case 'Retry':
          result = await handleRetry();
          break;
        case 'Fallback':
          result = await handleFallback();
          break;
        case 'Refresh':
          result = await handleRefresh();
          break;
        case 'Reset':
          result = await handleReset();
          break;
        case 'Ignore':
          result = await handleIgnore();
          break;
        default:
          throw new Error(`Unknown recovery strategy: ${strategy}`);
      }
      
      const duration = Date.now() - startTime;
      
      // Track successful recovery
      trackPerformance('recovery_successful', duration, 'success');
      
      analytics.trackComponent('MCPErrorBoundary', 'recovery_successful', {
        agent,
        strategy,
        duration,
        retryCount
      });
      
      // Reset error state
      resetError();
      
      // Call custom recovery handler
      onRecovery?.(strategy, error, result);
      
      return result;
      
    } catch (recoveryError) {
      const duration = Date.now() - startTime;
      
      // Track failed recovery
      trackPerformance('recovery_failed', duration, 'error');
      
      analytics.trackComponent('MCPErrorBoundary', 'error_recovery_failed', {
        agent,
        strategy,
        error: recoveryError.message,
        duration,
        retryCount
      });
      
      // Increment retry count
      setRetryCount(prev => prev + 1);
      
      // Check if we should give up
      if (retryCount >= maxRetryAttempts) {
        setError(prev => ({
          ...prev,
          message: `Recovery failed after ${maxRetryAttempts} attempts. Please contact support.`,
          severity: 'CRITICAL'
        }));
      }
      
      throw recoveryError;
      
    } finally {
      setIsRecovering(false);
      setRecoveryStrategy(null);
    }
  }, [agent, retryCount, maxRetryAttempts, onRecovery, analytics, trackPerformance, resetError]);
  
  // Recovery strategy implementations
  const handleRetry = useCallback(async () => {
    // Wait for exponential backoff
    const delay = Math.min(
      RECOVERY_CONFIG.RETRY.INITIAL_DELAY * Math.pow(RECOVERY_CONFIG.RETRY.BACKOFF_MULTIPLIER, retryCount),
      RECOVERY_CONFIG.RETRY.MAX_DELAY
    );
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Simulate retry logic
    return { success: true, strategy: 'retry', delay };
  }, [retryCount]);
  
  const handleFallback = useCallback(async () => {
    // Enable degraded mode
    setDegradedMode(true);
    
    // Simulate fallback logic
    await new Promise(resolve => setTimeout(resolve, RECOVERY_CONFIG.DEGRADATION.FALLBACK_TIMEOUT));
    
    return { success: true, strategy: 'fallback', degradedMode: true };
  }, []);
  
  const handleRefresh = useCallback(async () => {
    // Clear caches
    performance.clearCache();
    
    // Simulate refresh logic
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { success: true, strategy: 'refresh', cacheCleared: true };
  }, [performance]);
  
  const handleReset = useCallback(async () => {
    // Clear localStorage
    localStorage.removeItem('mcp_cache');
    localStorage.removeItem('financial_chat_context');
    
    // Reset performance metrics
    performance.resetMetrics();
    
    // Simulate reset logic
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return { success: true, strategy: 'reset', storageCleared: true };
  }, [performance]);
  
  const handleIgnore = useCallback(async () => {
    // Simply ignore the error
    return { success: true, strategy: 'ignore' };
  }, []);
  
  // Auto-recovery logic
  useEffect(() => {
    if (!enableAutoRecovery || !error || isRecovering) return;
    
    // Set auto-recovery timer
    const timer = setTimeout(() => {
      if (error.severity !== 'CRITICAL') {
        handleRecovery('Retry', error);
      }
    }, RECOVERY_CONFIG.RECOVERY.AUTO_RECOVERY_DELAY);
    
    setAutoRecoveryTimer(timer);
    
    return () => clearTimeout(timer);
  }, [enableAutoRecovery, error, isRecovering, handleRecovery]);
  
  // Graceful degradation
  useEffect(() => {
    if (!enableGracefulDegradation || !error) return;
    
    // Enable degraded mode for high severity errors
    if (error.severity === 'HIGH' || error.severity === 'CRITICAL') {
      setDegradedMode(true);
    }
  }, [enableGracefulDegradation, error]);
  
  // Global recovery event listener
  useEffect(() => {
    const handleGlobalRecovery = (event) => {
      const { agent: eventAgent, strategy } = event.detail;
      
      // Only handle if it's for this agent or global
      if (eventAgent && eventAgent !== agent) return;
      
      console.log(`Attempting global recovery for ${agent} with strategy: ${strategy}`);
      
      // Reset all SWR caches if available
      if (window.mutate) {
        window.mutate(key => true, undefined, { revalidate: true });
      }
      
      // Clear performance caches
      performance.clearCache();
      
      analytics.trackComponent('MCPErrorBoundary', 'global_recovery_triggered', {
        agent,
        strategy,
        isGlobal: !eventAgent
      });
    };
    
    window.addEventListener('mcp_recovery', handleGlobalRecovery);
    
    return () => window.removeEventListener('mcp_recovery', handleGlobalRecovery);
  }, [agent, performance, analytics]);
  
  // Error boundary effect
  useEffect(() => {
    if (hasError) {
      // Component has crashed, show error UI
      return;
    }
  }, [hasError]);
  
  // Show error UI
  if (error) {
    return (
      <ErrorRecovery
        error={error}
        agent={agent}
        onRecovery={handleRecovery}
        onRetry={() => handleRecovery('Retry', error)}
        onFallback={() => handleRecovery('Fallback', error)}
        onReset={() => handleRecovery('Reset', error)}
        circuitBreaker={circuitBreaker}
        recoveryMetrics={recoveryMetrics}
        isRecovering={isRecovering}
      />
    );
  }
  
  // Show degraded mode
  if (degradedMode && enableGracefulDegradation) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <AlertTitle>Degraded Mode</AlertTitle>
          {agent} is running in degraded mode due to previous errors.
          Some features may be limited.
        </Alert>
        
        <Button
          variant="outlined"
          startIcon={<AutoFixHigh />}
          onClick={() => setDegradedMode(false)}
        >
          Exit Degraded Mode
        </Button>
      </Box>
    );
  }
  
  // Show fallback if provided
  if (fallback && error) {
    return fallback;
  }
  
  // Render children with error boundary
  return (
    <ErrorBoundary
      onError={handleErrorBoundaryError}
      fallback={null}
    >
      {children}
    </ErrorBoundary>
  );
};

// Simple error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    this.props.onError?.(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return null; // Let parent handle the error
    }
    
    return this.props.children;
  }
}

export default MCPErrorBoundary;
