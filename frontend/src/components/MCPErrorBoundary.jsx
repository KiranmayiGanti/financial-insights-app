import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Alert,
  Chip,
  Collapse,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  LinearProgress,
  Snackbar
} from '@mui/material';
import {
  Error,
  Refresh,
  BugReport,
  Info,
  Warning,
  ExpandMore,
  ExpandLess,
  Close,
  Report,
  Settings,
  Home,
  ArrowBack
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMCPError } from '../contexts/MCPErrorContext';
import { useAnalytics } from '../hooks/useAnalytics';

// Error severity levels
export const ERROR_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Error types for different failure scenarios
export const ERROR_TYPES = {
  COMPONENT_ERROR: 'component_error',
  NETWORK_ERROR: 'network_error',
  DATA_ERROR: 'data_error',
  VALIDATION_ERROR: 'validation_error',
  TIMEOUT_ERROR: 'timeout_error',
  AUTH_ERROR: 'auth_error',
  SERVER_ERROR: 'server_error',
  UNKNOWN_ERROR: 'unknown_error'
};

// Error recovery strategies
export const RECOVERY_STRATEGIES = {
  RETRY: 'retry',
  FALLBACK: 'fallback',
  REFRESH: 'refresh',
  RESET: 'reset',
  IGNORE: 'ignore'
};

// Error fallback component
const ErrorFallback = ({ 
  error, 
  agent, 
  onRetry, 
  onReset, 
  onReport, 
  onIgnore,
  showDetails = false,
  compact = false 
}) => {
  const [expanded, setExpanded] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  
  // Determine error severity and type
  const getErrorSeverity = (error) => {
    if (error.code?.includes('CRITICAL') || error.severity === 'critical') return ERROR_SEVERITY.CRITICAL;
    if (error.code?.includes('HIGH') || error.severity === 'high') return ERROR_SEVERITY.HIGH;
    if (error.code?.includes('MEDIUM') || error.severity === 'medium') return ERROR_SEVERITY.MEDIUM;
    if (error.code?.includes('LOW') || error.severity === 'low') return ERROR_SEVERITY.LOW;
    return ERROR_SEVERITY.MEDIUM;
  };
  
  const getErrorType = (error) => {
    if (error.code?.includes('NETWORK')) return ERROR_TYPES.NETWORK_ERROR;
    if (error.code?.includes('AUTH')) return ERROR_TYPES.AUTH_ERROR;
    if (error.code?.includes('SERVER')) return ERROR_TYPES.SERVER_ERROR;
    if (error.code?.includes('TIMEOUT')) return ERROR_TYPES.TIMEOUT_ERROR;
    if (error.code?.includes('VALIDATION')) return ERROR_TYPES.VALIDATION_ERROR;
    if (error.code?.includes('DATA')) return ERROR_TYPES.DATA_ERROR;
    return ERROR_TYPES.UNKNOWN_ERROR;
  };
  
  const severity = getErrorSeverity(error);
  const errorType = getErrorType(error);
  
  // Get severity color and icon
  const getSeverityInfo = (severity) => {
    const config = {
      [ERROR_SEVERITY.LOW]: { color: 'info', icon: <Info /> },
      [ERROR_SEVERITY.MEDIUM]: { color: 'warning', icon: <Warning /> },
      [ERROR_SEVERITY.HIGH]: { color: 'error', icon: <Error /> },
      [ERROR_SEVERITY.CRITICAL]: { color: 'error', icon: <Error /> }
    };
    return config[severity] || config[ERROR_SEVERITY.MEDIUM];
  };
  
  const severityInfo = getSeverityInfo(severity);
  
  // Handle retry with loading state
  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await onRetry?.();
    } finally {
      setIsRetrying(false);
    }
  };
  
  // Get user-friendly error message
  const getUserFriendlyMessage = (error) => {
    const messages = {
      [ERROR_TYPES.NETWORK_ERROR]: 'Unable to connect to the server. Please check your internet connection.',
      [ERROR_TYPES.AUTH_ERROR]: 'Authentication failed. Please log in again.',
      [ERROR_TYPES.SERVER_ERROR]: 'Server is experiencing issues. Please try again later.',
      [ERROR_TYPES.TIMEOUT_ERROR]: 'Request timed out. Please try again.',
      [ERROR_TYPES.VALIDATION_ERROR]: 'Invalid data received. Please refresh the page.',
      [ERROR_TYPES.DATA_ERROR]: 'Unable to load data. Please try again.',
      [ERROR_TYPES.COMPONENT_ERROR]: 'Component encountered an error. Please refresh the page.',
      [ERROR_TYPES.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again.'
    };
    
    return messages[errorType] || error.message || 'An error occurred while loading this component.';
  };
  
  // Get recovery suggestions
  const getRecoverySuggestions = (errorType) => {
    const suggestions = {
      [ERROR_TYPES.NETWORK_ERROR]: [
        'Check your internet connection',
        'Try refreshing the page',
        'Check if the service is available'
      ],
      [ERROR_TYPES.AUTH_ERROR]: [
        'Log out and log back in',
        'Clear browser cookies and cache',
        'Check if your session has expired'
      ],
      [ERROR_TYPES.SERVER_ERROR]: [
        'Wait a few minutes and try again',
        'Check service status page',
        'Contact support if the issue persists'
      ],
      [ERROR_TYPES.TIMEOUT_ERROR]: [
        'Try again in a few moments',
        'Check your internet speed',
        'Reduce the amount of data being loaded'
      ],
      [ERROR_TYPES.VALIDATION_ERROR]: [
        'Refresh the page to get fresh data',
        'Check if your input is valid',
        'Try a different approach'
      ],
      [ERROR_TYPES.DATA_ERROR]: [
        'Refresh the page',
        'Check if the data source is available',
        'Try again later'
      ],
      [ERROR_TYPES.COMPONENT_ERROR]: [
        'Refresh the page',
        'Clear browser cache',
        'Try a different browser'
      ],
      [ERROR_TYPES.UNKNOWN_ERROR]: [
        'Refresh the page',
        'Check for browser updates',
        'Contact support if the issue persists'
      ]
    };
    
    return suggestions[errorType] || suggestions[ERROR_TYPES.UNKNOWN_ERROR];
  };
  
  const recoverySuggestions = getRecoverySuggestions(errorType);
  const userMessage = getUserFriendlyMessage(error);
  
  if (compact) {
    return (
      <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
        <CardContent sx={{ p: 2, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
            {severityInfo.icon}
            <Typography variant="subtitle2">
              {agent} Error
            </Typography>
          </Box>
          
          <Typography variant="body2" sx={{ mb: 2 }}>
            {userMessage}
          </Typography>
          
          <Button
            size="small"
            variant="contained"
            onClick={handleRetry}
            disabled={isRetrying}
            startIcon={isRetrying ? <LinearProgress size={16} /> : <Refresh />}
          >
            {isRetrying ? 'Retrying...' : 'Retry'}
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ 
        bgcolor: 'background.paper',
        border: '2px solid',
        borderColor: `${severityInfo.color}.main`
      }}>
        <CardContent>
          {/* Error Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ color: `${severityInfo.color}.main` }}>
                {severityInfo.icon}
              </Box>
              <Typography variant="h6" color={`${severityInfo.color}.main`}>
                {agent} Error
              </Typography>
              <Chip 
                label={severity.toUpperCase()} 
                size="small" 
                color={severityInfo.color}
                variant="outlined"
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Toggle error details">
                <IconButton 
                  size="small" 
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          
          {/* Error Message */}
          <Alert severity={severityInfo.color} sx={{ mb: 2 }}>
            <Typography variant="body1" gutterBottom>
              {userMessage}
            </Typography>
            
            {error.code && (
              <Typography variant="caption" display="block">
                Error Code: {error.code}
              </Typography>
            )}
          </Alert>
          
          {/* Recovery Actions */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Recovery Options
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={handleRetry}
                disabled={isRetrying}
                startIcon={isRetrying ? <LinearProgress size={16} /> : <Refresh />}
                color="primary"
              >
                {isRetrying ? 'Retrying...' : 'Retry'}
              </Button>
              
              <Button
                variant="outlined"
                onClick={onReset}
                startIcon={<Settings />}
              >
                Reset
              </Button>
              
              <Button
                variant="outlined"
                onClick={onReport}
                startIcon={<BugReport />}
                color="warning"
              >
                Report Issue
              </Button>
              
              <Button
                variant="outlined"
                onClick={onIgnore}
                startIcon={<Close />}
                color="default"
              >
                Ignore
              </Button>
            </Box>
          </Box>
          
          {/* Recovery Suggestions */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Suggested Solutions
            </Typography>
            
            <List dense>
              {recoverySuggestions.map((suggestion, index) => (
                <ListItem key={index} sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Typography variant="body2" color="text.secondary">
                      {index + 1}.
                    </Typography>
                  </ListItemIcon>
                  <ListItemText
                    primary={suggestion}
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
          
          {/* Error Details (Expandable) */}
          <Collapse in={expanded}>
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom>
                Technical Details
              </Typography>
              
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="caption" component="pre" sx={{ 
                  fontFamily: 'monospace',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {error.stack || error.message || 'No additional details available'}
                </Typography>
              </Paper>
              
              {error.metadata && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Timestamp: {new Date(error.timestamp || Date.now()).toLocaleString()} | 
                    Agent: {error.agent || agent} | 
                    Type: {errorType}
                  </Typography>
                </Box>
              )}
            </Box>
          </Collapse>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Main error boundary component
export const MCPErrorBoundary = ({ 
  children, 
  agent, 
  fallback = null,
  onError = null,
  onRecover = null,
  retryCount = 3,
  retryDelay = 1000,
  showFallback = true,
  compact = false,
  recoveryStrategies = [RECOVERY_STRATEGIES.RETRY, RECOVERY_STRATEGIES.RESET]
}) => {
  const analytics = useAnalytics('MCPErrorBoundary');
  const { addError, removeError, getErrors } = useMCPError();
  const [error, setError] = useState(null);
  const [retryAttempts, setRetryAttempts] = useState(0);
  const [isRecovering, setIsRecovering] = useState(false);
  const [lastError, setLastError] = useState(null);
  
  // Track error boundary usage
  useEffect(() => {
    analytics.trackComponent('MCPErrorBoundary', 'mounted', { agent });
  }, [analytics, agent]);
  
  // Handle errors
  const handleError = useCallback((error, errorInfo) => {
    const errorData = {
      agent,
      code: 'COMPONENT_ERROR',
      message: error.message || 'Component error occurred',
      stack: error.stack || errorInfo?.componentStack,
      timestamp: Date.now(),
      severity: ERROR_SEVERITY.MEDIUM,
      metadata: {
        componentStack: errorInfo?.componentStack,
        retryAttempts,
        userAgent: navigator.userAgent,
        url: window.location.href
      }
    };
    
    setError(errorData);
    setLastError(errorData);
    
    // Add to MCP error context
    addError(errorData);
    
    // Track error analytics
    analytics.trackComponent('MCPErrorBoundary', 'error_caught', {
      agent,
      error: error.message,
      stack: error.stack,
      retryAttempts
    });
    
    // Call custom error handler
    onError?.(errorData);
    
    // Log error for debugging
    console.error(`MCPErrorBoundary [${agent}]:`, error, errorInfo);
  }, [agent, addError, analytics, onError, retryAttempts]);
  
  // Handle retry
  const handleRetry = useCallback(async () => {
    if (retryAttempts >= retryCount) {
      analytics.trackComponent('MCPErrorBoundary', 'max_retries_reached', {
        agent,
        maxRetries: retryCount,
        attempts: retryAttempts
      });
      return;
    }
    
    setIsRecovering(true);
    setRetryAttempts(prev => prev + 1);
    
    try {
      // Wait for retry delay
      await new Promise(resolve => setTimeout(resolve, retryDelay * retryAttempts));
      
      // Clear error and attempt recovery
      setError(null);
      removeError(lastError?.id);
      
      analytics.trackComponent('MCPErrorBoundary', 'retry_attempted', {
        agent,
        attempt: retryAttempts + 1,
        maxRetries: retryCount
      });
      
      // Call custom recovery handler
      onRecover?.(retryAttempts + 1);
      
    } catch (recoveryError) {
      console.error(`MCPErrorBoundary [${agent}] recovery failed:`, recoveryError);
      
      analytics.trackComponent('MCPErrorBoundary', 'recovery_failed', {
        agent,
        attempt: retryAttempts + 1,
        error: recoveryError.message
      });
    } finally {
      setIsRecovering(false);
    }
  }, [retryAttempts, retryCount, retryDelay, lastError, removeError, analytics, agent, onRecover]);
  
  // Handle reset
  const handleReset = useCallback(() => {
    setError(null);
    setRetryAttempts(0);
    removeError(lastError?.id);
    
    analytics.trackComponent('MCPErrorBoundary', 'reset_attempted', { agent });
    
    // Force component re-render
    window.location.reload();
  }, [lastError, removeError, analytics, agent]);
  
  // Handle report issue
  const handleReportIssue = useCallback(() => {
    const reportData = {
      agent,
      error: lastError,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now()
    };
    
    analytics.trackComponent('MCPErrorBoundary', 'issue_reported', reportData);
    
    // In a real implementation, this would send to a reporting service
    console.log('Issue reported:', reportData);
    
    // Show success message
    // You could integrate with a toast notification system here
  }, [agent, lastError, analytics]);
  
  // Handle ignore error
  const handleIgnoreError = useCallback(() => {
    setError(null);
    removeError(lastError?.id);
    
    analytics.trackComponent('MCPErrorBoundary', 'error_ignored', { agent });
  }, [lastError, removeError, analytics, agent]);
  
  // Error boundary effect
  useEffect(() => {
    if (error) {
      // Set up error boundary
      const handleUnhandledRejection = (event) => {
        handleError(new Error(event.reason), { componentStack: 'Unhandled Promise Rejection' });
      };
      
      const handleErrorEvent = (event) => {
        handleError(new Error(event.message), { componentStack: 'Global Error' });
      };
      
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      window.addEventListener('error', handleErrorEvent);
      
      return () => {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        window.removeEventListener('error', handleErrorEvent);
      };
    }
  }, [error, handleError]);
  
  // If there's an error and we should show fallback
  if (error && showFallback) {
    // Use custom fallback if provided
    if (fallback) {
      return fallback(error, {
        retry: handleRetry,
        reset: handleReset,
        report: handleReportIssue,
        ignore: handleIgnoreError,
        retryAttempts,
        maxRetries: retryCount
      });
    }
    
    // Use default error fallback
    return (
      <ErrorFallback
        error={error}
        agent={agent}
        onRetry={handleRetry}
        onReset={handleReset}
        onReport={handleReportIssue}
        onIgnore={handleIgnoreError}
        showDetails={true}
        compact={compact}
      />
    );
  }
  
  // Render children normally
  return children;
};

// Higher-order component for wrapping components with error boundary
export const withMCPErrorBoundary = (Component, options = {}) => {
  const WrappedComponent = (props) => (
    <MCPErrorBoundary
      agent={options.agent || Component.displayName || Component.name || 'Unknown'}
      fallback={options.fallback}
      onError={options.onError}
      onRecover={options.onRecover}
      retryCount={options.retryCount || 3}
      retryDelay={options.retryDelay || 1000}
      showFallback={options.showFallback !== false}
      compact={options.compact || false}
      recoveryStrategies={options.recoveryStrategies}
    >
      <Component {...props} />
    </MCPErrorBoundary>
  );
  
  WrappedComponent.displayName = `withMCPErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
};

// Hook for using error boundary functionality
export const useMCPErrorBoundary = (agent) => {
  const { addError, removeError, getErrors } = useMCPError();
  const [hasError, setHasError] = useState(false);
  const [errorData, setErrorData] = useState(null);
  
  const catchError = useCallback((error, errorInfo) => {
    const errorData = {
      agent,
      code: 'HOOK_ERROR',
      message: error.message || 'Hook error occurred',
      stack: error.stack || errorInfo?.componentStack,
      timestamp: Date.now(),
      severity: ERROR_SEVERITY.MEDIUM
    };
    
    setErrorData(errorData);
    setHasError(true);
    addError(errorData);
    
    return errorData;
  }, [agent, addError]);
  
  const clearError = useCallback(() => {
    if (errorData) {
      removeError(errorData.id);
      setErrorData(null);
      setHasError(false);
    }
  }, [errorData, removeError]);
  
  const retry = useCallback(() => {
    clearError();
    // Additional retry logic can be implemented here
  }, [clearError]);
  
  return {
    hasError,
    errorData,
    catchError,
    clearError,
    retry
  };
};

export default MCPErrorBoundary;
