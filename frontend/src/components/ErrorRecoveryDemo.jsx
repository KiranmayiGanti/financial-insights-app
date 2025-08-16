import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Card, 
  CardContent, 
  Grid, 
  Chip, 
  Alert, 
  LinearProgress,
  Switch,
  FormControlLabel,
  Paper,
  Divider
} from '@mui/material';
import { 
  Error as ErrorIcon, 
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Bolt as BoltIcon,
  Shield as ShieldIcon
} from '@mui/icons-material';

// Import utility functions for enhanced functionality
import { simulateNetworkDelay, simulateError } from '../utils/storybookMocks';
import { useContextDebugging } from '../utils/troubleshooting';

// Circuit Breaker States
const CIRCUIT_STATES = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
};

// Error Types for Simulation
const ERROR_TYPES = {
  TIMEOUT: 'TIMEOUT',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  RATE_LIMIT: 'RATE_LIMIT',
  VALIDATION_ERROR: 'VALIDATION_ERROR'
};

// Main demo component
export const ErrorRecoveryDemo = () => {
  // Circuit Breaker State
  const [circuitState, setCircuitState] = useState(CIRCUIT_STATES.CLOSED);
  const [failureCount, setFailureCount] = useState(0);
  const [lastFailureTime, setLastFailureTime] = useState(null);
  const [successCount, setSuccessCount] = useState(0);
  
  // Error Simulation
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationType, setSimulationType] = useState(ERROR_TYPES.TIMEOUT);
  const [autoSimulate, setAutoSimulate] = useState(false);
  
  // Request State
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState(null);
  const [errorHistory, setErrorHistory] = useState([]);
  const [retryAttempts, setRetryAttempts] = useState(0);
  
  // Circuit Breaker Configuration
  const [failureThreshold, setFailureThreshold] = useState(3);
  const [timeoutMs, setTimeoutMs] = useState(5000);
  const [maxRetries, setMaxRetries] = useState(3);

  // Circuit Breaker Logic
  const shouldOpenCircuit = useCallback(() => {
    return failureCount >= failureThreshold;
  }, [failureCount, failureThreshold]);

  const shouldCloseCircuit = useCallback(() => {
    if (!lastFailureTime) return false;
    const timeSinceLastFailure = Date.now() - lastFailureTime;
    return timeSinceLastFailure >= timeoutMs;
  }, [lastFailureTime, timeoutMs]);

  // Simulate API Call with Error Injection
  const simulateApiCall = useCallback(async (injectError = false) => {
    setIsLoading(true);
    setLastResponse(null);
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      if (injectError) {
        const error = new Error(`Simulated ${simulationType} error`);
        error.type = simulationType;
        throw error;
      }
      
      // Simulate successful response
      const response = {
        data: { message: 'API call successful', timestamp: new Date().toISOString() },
        status: 200
      };
      
      setLastResponse(response);
      setSuccessCount(prev => prev + 1);
      setFailureCount(0);
      
      if (circuitState === CIRCUIT_STATES.HALF_OPEN) {
        setCircuitState(CIRCUIT_STATES.CLOSED);
      }
      
      return response;
      
    } catch (error) {
      const errorInfo = {
        type: error.type || 'UNKNOWN_ERROR',
        message: error.message,
        timestamp: new Date().toISOString(),
        circuitState: circuitState
      };
      
      setErrorHistory(prev => [errorInfo, ...prev.slice(0, 9)]);
      setFailureCount(prev => prev + 1);
      setLastFailureTime(Date.now());
      
      // Update circuit breaker state
      if (shouldOpenCircuit()) {
        setCircuitState(CIRCUIT_STATES.OPEN);
      }
      
      // Don't re-throw the error - handle it gracefully
      setLastResponse({
        error: error.message,
        type: error.type || 'UNKNOWN_ERROR',
        circuitState: circuitState
      });
      
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [simulationType, circuitState, shouldOpenCircuit]);

  // Retry Mechanism with Exponential Backoff
  const retryWithBackoff = useCallback(async (operation, maxAttempts = maxRetries) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        setRetryAttempts(attempt);
        const result = await operation();
        
        // If operation returns null, it means an error occurred and was handled
        if (result === null) {
          const error = new Error('Operation failed');
          error.type = 'RETRY_FAILED';
          throw error;
        }
        
        return result;
      } catch (error) {
        lastError = error;
        
        if (attempt === maxAttempts) {
          throw error;
        }
        
        // Exponential backoff: wait 2^attempt * 1000ms
        const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }, [maxRetries]);

  // Handle Request with Circuit Breaker
  const handleRequest = useCallback(async () => {
    if (circuitState === CIRCUIT_STATES.OPEN) {
      if (shouldCloseCircuit()) {
        setCircuitState(CIRCUIT_STATES.HALF_OPEN);
      } else {
        setLastResponse({
          error: 'Circuit breaker is OPEN. Request blocked.',
          circuitState: circuitState
        });
        return;
      }
    }
    
    try {
      if (circuitState === CIRCUIT_STATES.HALF_OPEN) {
        // Allow one request to test if service is back
        const result = await simulateApiCall(false);
        if (result === null) {
          // Error was handled by simulateApiCall
          return;
        }
      } else {
        const result = await retryWithBackoff(() => simulateApiCall(autoSimulate));
        if (result === null) {
          // Error was handled by simulateApiCall
          return;
        }
      }
    } catch (error) {
      setLastResponse({
        error: error.message,
        type: error.type,
        circuitState: circuitState
      });
    }
  }, [circuitState, shouldCloseCircuit, simulateApiCall, retryWithBackoff, autoSimulate]);

  // Auto-simulation effect
  useEffect(() => {
    if (!autoSimulate) return;
    
    const interval = setInterval(() => {
      if (circuitState !== CIRCUIT_STATES.OPEN) {
        handleRequest();
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [autoSimulate, circuitState, handleRequest]);

  // Circuit breaker state monitoring
  useEffect(() => {
    if (circuitState === CIRCUIT_STATES.OPEN && shouldCloseCircuit()) {
      setCircuitState(CIRCUIT_STATES.HALF_OPEN);
    }
  }, [circuitState, shouldCloseCircuit]);

  // Reset all state
  const resetDemo = () => {
    setCircuitState(CIRCUIT_STATES.CLOSED);
    setFailureCount(0);
    setSuccessCount(0);
    setLastFailureTime(null);
    setErrorHistory([]);
    setRetryAttempts(0);
    setLastResponse(null);
  };

  // Get circuit breaker status color
  const getCircuitStatusColor = () => {
    switch (circuitState) {
      case CIRCUIT_STATES.CLOSED: return 'success';
      case CIRCUIT_STATES.OPEN: return 'error';
      case CIRCUIT_STATES.HALF_OPEN: return 'warning';
      default: return 'default';
    }
  };

  // Get circuit breaker status icon
  const getCircuitStatusIcon = () => {
    switch (circuitState) {
      case CIRCUIT_STATES.CLOSED: return <CheckCircleIcon />;
      case CIRCUIT_STATES.OPEN: return <ErrorIcon />;
      case CIRCUIT_STATES.HALF_OPEN: return <WarningIcon />;
      default: return <BoltIcon />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Error Recovery Patterns Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive demonstration of error handling, circuit breaker patterns, retry mechanisms, and recovery strategies.
      </Typography>

      {/* Circuit Breaker Status */}
      <Card sx={{ mb: 3, border: 2, borderColor: `${getCircuitStatusColor()}.main` }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            {getCircuitStatusIcon()}
            <Typography variant="h6">
              Circuit Breaker Status: {circuitState}
            </Typography>
            <Chip 
              label={`${failureCount}/${failureThreshold} failures`}
              color={failureCount >= failureThreshold ? 'error' : 'default'}
              variant="outlined"
            />
          </Box>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                Success Count: {successCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Failure Count: {failureCount}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">
                Timeout: {timeoutMs}ms
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Max Retries: {maxRetries}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Simulation Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Error Simulation Controls
          </Typography>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={autoSimulate}
                    onChange={(e) => setAutoSimulate(e.target.checked)}
                  />
                }
                label="Auto-simulate errors"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isSimulating}
                    onChange={(e) => setIsSimulating(e.target.checked)}
                  />
                }
                label="Inject errors on next call"
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="outlined"
                onClick={() => setSimulationType(ERROR_TYPES[Object.keys(ERROR_TYPES)[Math.floor(Math.random() * Object.keys(ERROR_TYPES).length)]])}
                startIcon={<RefreshIcon />}
              >
                Random Error Type
              </Button>
            </Grid>
          </Grid>
          
          <Box mt={2}>
            <Typography variant="body2" color="text.secondary" component="div">
              Current Error Type: <Chip label={simulationType} size="small" />
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Actions
          </Typography>
          
          <Box display="flex" gap={2} flexWrap="wrap">
            <Button
              variant="contained"
              onClick={handleRequest}
              disabled={isLoading || circuitState === CIRCUIT_STATES.OPEN}
              startIcon={<BoltIcon />}
            >
              {isLoading ? 'Processing...' : 'Make Request'}
            </Button>
            
            <Button
              variant="outlined"
              onClick={() => simulateApiCall(true)}
              disabled={isLoading}
              startIcon={<ErrorIcon />}
            >
              Simulate Error
            </Button>
            
            <Button
              variant="outlined"
              onClick={resetDemo}
              startIcon={<RefreshIcon />}
            >
              Reset Demo
            </Button>
          </Box>
          
          {isLoading && (
            <Box mt={2}>
              <LinearProgress />
              <Typography variant="caption" color="text.secondary">
                {retryAttempts > 0 ? `Retry attempt ${retryAttempts}/${maxRetries}` : 'Processing request...'}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Response Display */}
      {lastResponse && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Last Response
            </Typography>
            
            {lastResponse.error ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  Error: {lastResponse.error}
                </Typography>
                {lastResponse.type && (
                  <Typography variant="caption">
                    Type: {lastResponse.type}
                  </Typography>
                )}
              </Alert>
            ) : (
              <Alert severity="success">
                <Typography variant="body2">
                  {lastResponse.data.message}
                </Typography>
                <Typography variant="caption">
                  Status: {lastResponse.status} | {lastResponse.data.timestamp}
                </Typography>
              </Alert>
            )}
            
            <Typography variant="caption" color="text.secondary">
              Circuit State: {lastResponse.circuitState || circuitState}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Error History */}
      {errorHistory.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Error History
            </Typography>
            
            <Box maxHeight={300} overflow="auto">
              {errorHistory.map((error, index) => (
                <Paper key={index} sx={{ p: 2, mb: 1, bgcolor: 'grey.50' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {error.type}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {error.message}
                      </Typography>
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="caption" color="text.secondary">
                        {new Date(error.timestamp).toLocaleTimeString()}
                      </Typography>
                      <Chip 
                        label={error.circuitState} 
                        size="small" 
                        color={error.circuitState === 'OPEN' ? 'error' : 'default'}
                        sx={{ ml: 1 }}
                      />
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ErrorRecoveryDemo;
