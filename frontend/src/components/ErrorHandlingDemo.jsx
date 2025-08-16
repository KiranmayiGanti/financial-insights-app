import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  Divider,
  Chip,
  LinearProgress
} from '@mui/material';
import { motion } from 'framer-motion';
import { useMCPError } from '../contexts/MCPErrorContext';

// Local constants to avoid import issues
const CIRCUIT_BREAKER_STATUS = {
  CLOSED: 'closed',
  OPEN: 'open',
  HALF_OPEN: 'half-open'
};

const ERROR_SEVERITY = {
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
};
import CircuitBreakerIcon from './CircuitBreakerIcon';
import ErrorBoundary from './ErrorBoundary';

// Component that can trigger errors for testing
function ErrorTrigger({ onTriggerError }) {
  const [count, setCount] = useState(0);

  const triggerError = (type) => {
    switch (type) {
      case 'runtime':
        throw new Error('This is a simulated runtime error for testing');
      case 'api':
        onTriggerError({
          status: 500,
          message: 'Internal Server Error',
          type: 'api',
          details: 'Database connection failed'
        });
        break;
      case 'network':
        onTriggerError({
          status: 0,
          message: 'Network Error',
          type: 'network',
          details: 'Failed to connect to server'
        });
        break;
      case 'timeout':
        onTriggerError({
          status: 408,
          message: 'Request Timeout',
          type: 'timeout',
          details: 'Server took too long to respond'
        });
        break;
      case 'validation':
        onTriggerError({
          status: 400,
          message: 'Validation Error',
          type: 'validation',
          details: 'Invalid input parameters'
        });
        break;
      default:
        break;
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Error Trigger Component
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Click buttons to simulate different types of errors
        </Typography>
        
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => triggerError('runtime')}
          >
            Runtime Error
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => triggerError('api')}
          >
            API Error (500)
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => triggerError('network')}
          >
            Network Error
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => triggerError('timeout')}
          >
            Timeout Error
          </Button>
          <Button
            variant="outlined"
            color="warning"
            size="small"
            onClick={() => triggerError('validation')}
          >
            Validation Error (400)
          </Button>
        </Box>

        <Typography variant="caption" color="text.secondary">
          Button clicks: {count}
        </Typography>
      </CardContent>
    </Card>
  );
}

// Component wrapped with error boundary
function ProtectedComponent() {
  return (
    <ErrorBoundary componentName="Protected Component">
      <ErrorTrigger />
    </ErrorBoundary>
  );
}

export function ErrorHandlingDemo() {
  const {
    errors,
    addError,
    removeError,
    clearAllErrors,
    circuitBreaker,
    resetCircuitBreaker,
    errorStats,
    isHealthy,
    canRetry
  } = useMCPError();

  const [showStats, setShowStats] = useState(false);

  const handleTriggerError = (errorData) => {
    addError(errorData);
  };

  const getCircuitBreakerColor = () => {
    switch (circuitBreaker) {
      case CIRCUIT_BREAKER_STATUS.CLOSED:
        return 'success';
      case CIRCUIT_BREAKER_STATUS.OPEN:
        return 'error';
      case CIRCUIT_BREAKER_STATUS.HALF_OPEN:
        return 'warning';
      default:
        return 'default';
    }
  };

  const getCircuitBreakerDescription = () => {
    switch (circuitBreaker) {
      case CIRCUIT_BREAKER_STATUS.CLOSED:
        return 'System is healthy and operating normally';
      case CIRCUIT_BREAKER_STATUS.OPEN:
        return 'System is temporarily disabled due to critical errors';
      case CIRCUIT_BREAKER_STATUS.HALF_OPEN:
        return 'System is testing recovery and may resume operation';
      default:
        return 'Unknown circuit breaker status';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h3" component="h1" gutterBottom align="center" fontWeight="bold">
          🛡️ Error Handling System Demo
        </Typography>
        <Typography variant="h6" color="text.secondary" align="center" gutterBottom>
          Comprehensive error management with circuit breaker pattern
        </Typography>
      </motion.div>

      {/* Circuit Breaker Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card sx={{ mb: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <CircuitBreakerIcon 
                    status={circuitBreaker} 
                    size={48} 
                    showLabel={true}
                  />
                  <Box>
                    <Typography variant="h5" gutterBottom>
                      Circuit Breaker Status
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {getCircuitBreakerDescription()}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Chip
                    label={`Status: ${circuitBreaker.toUpperCase()}`}
                    color={getCircuitBreakerColor()}
                    size="large"
                    variant="outlined"
                  />
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      onClick={resetCircuitBreaker}
                      disabled={circuitBreaker === CIRCUIT_BREAKER_STATUS.CLOSED}
                      color="success"
                    >
                      Reset Circuit Breaker
                    </Button>
                    
                    <Button
                      variant="outlined"
                      onClick={() => setShowStats(!showStats)}
                      color="info"
                    >
                      {showStats ? 'Hide' : 'Show'} Statistics
                    </Button>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {/* Error Statistics */}
            {showStats && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Divider sx={{ my: 3 }} />
                <Typography variant="h6" gutterBottom>
                  Error Statistics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="error.main">
                        {errorStats.total}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Errors
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="error.main">
                        {errorStats.critical}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Critical Errors
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="warning.main">
                        {errorStats.warnings}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Warnings
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {errors.length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Active Errors
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Error Management Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Error Management
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Control the error handling system
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={clearAllErrors}
                    disabled={errors.length === 0}
                    color="info"
                  >
                    Clear All Errors ({errors.length})
                  </Button>
                  
                  <Button
                    variant="outlined"
                    onClick={() => addError({
                      status: 200,
                      message: 'Test warning message',
                      type: 'test',
                      details: 'This is a test warning for demonstration'
                    })}
                    color="warning"
                  >
                    Add Test Warning
                  </Button>
                  
                  <Button
                    variant="outlined"
                    onClick={() => addError({
                      status: 500,
                      message: 'Test critical error',
                      type: 'test',
                      details: 'This is a test critical error for demonstration'
                    })}
                    color="error"
                  >
                    Add Test Critical Error
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Health
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Current system status and recommendations
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                      label={isHealthy ? 'Healthy' : 'Unhealthy'}
                      color={isHealthy ? 'success' : 'error'}
                      size="small"
                    />
                    <Typography variant="body2">
                      System Status
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                      label={canRetry ? 'Can Retry' : 'Cannot Retry'}
                      color={canRetry ? 'warning' : 'default'}
                      size="small"
                    />
                    <Typography variant="body2">
                      Recovery Status
                    </Typography>
                  </Box>
                  
                  {!isHealthy && (
                    <Alert severity="warning">
                      System is experiencing issues. Consider resetting the circuit breaker.
                    </Alert>
                  )}
                  
                  {canRetry && (
                    <Alert severity="info">
                      System is in recovery mode. Testing if operations can resume.
                    </Alert>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>

      {/* Error Boundary Demo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Error Boundary Demo
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              This component is wrapped with an error boundary. Try triggering a runtime error!
            </Typography>
            
            <ProtectedComponent onTriggerError={handleTriggerError} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Active Errors Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Active Errors ({errors.length})
            </Typography>
            
            {errors.length === 0 ? (
              <Alert severity="success">
                No active errors. System is running smoothly!
              </Alert>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {errors.map((error, index) => (
                  <Alert
                    key={error.id}
                    severity={error.severity === 'critical' ? 'error' : 'warning'}
                    onClose={() => removeError(error.id)}
                    sx={{ mb: 1 }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      {error.message}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {error.details}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                      <Chip 
                        label={`Status: ${error.status}`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        label={`Type: ${error.type}`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        label={`Severity: ${error.severity}`} 
                        size="small" 
                        variant="outlined"
                      />
                    </Box>
                  </Alert>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Technical Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.0 }}
      >
        <Card sx={{ mt: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🔧 Technical Implementation
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Circuit Breaker Pattern:
                </Typography>
                <Typography variant="body2" color="text.secondary" component="div">
                  • <strong>Closed:</strong> Normal operation, errors pass through<br/>
                  • <strong>Open:</strong> System disabled after critical error threshold<br/>
                  • <strong>Half-Open:</strong> Testing recovery before resuming<br/>
                  • Automatic recovery with configurable timeouts
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Error Handling Features:
                </Typography>
                <Typography variant="body2" color="text.secondary" component="div">
                  • Severity-based error classification<br/>
                  • Auto-dismiss for non-critical errors<br/>
                  • Error statistics and monitoring<br/>
                  • Integration with error reporting services<br/>
                  • React Error Boundaries for component errors
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
}

export default ErrorHandlingDemo;
