import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Toast } from '../components';
import { v4 as uuid } from 'uuid';

const ErrorContext = createContext();

export function MCPErrorProvider({ children }) {
  const [errors, setErrors] = useState([]);
  const [circuitBreaker, setCircuitBreaker] = useState('closed');
  const [errorStats, setErrorStats] = useState({
    total: 0,
    critical: 0,
    warnings: 0,
    lastErrorTime: null
  });

  // Circuit breaker thresholds
  const CIRCUIT_BREAKER_THRESHOLDS = {
    CRITICAL_ERRORS: 3,
    WARNING_THRESHOLD: 10,
    RECOVERY_TIME: 30000, // 30 seconds
    HALF_OPEN_TIMEOUT: 15000 // 15 seconds
  };

  const addError = useCallback((error) => {
    const id = uuid();
    const timestamp = new Date();
    
    // Determine severity based on error status and type
    let severity = 'warning';
    if (error.status >= 500 || error.type === 'network' || error.type === 'timeout') {
      severity = 'critical';
    } else if (error.status >= 400) {
      severity = 'error';
    }

    const errorWithMetadata = {
      id,
      severity,
      timestamp,
      ...error
    };

    // Update error statistics
    setErrorStats(prev => ({
      total: prev.total + 1,
      critical: prev.critical + (severity === 'critical' ? 1 : 0),
      warnings: prev.warnings + (severity === 'warning' ? 1 : 0),
      lastErrorTime: timestamp
    }));

    // Check circuit breaker conditions
    if (severity === 'critical') {
      const criticalErrors = errors.filter(e => e.severity === 'critical');
      if (criticalErrors.length >= CIRCUIT_BREAKER_THRESHOLDS.CRITICAL_ERRORS) {
        setCircuitBreaker('open');
        
        // Schedule recovery attempt
        setTimeout(() => {
          setCircuitBreaker('half-open');
        }, CIRCUIT_BREAKER_THRESHOLDS.RECOVERY_TIME);
      }
    }

    // Check warning threshold
    if (errorStats.warnings >= CIRCUIT_BREAKER_THRESHOLDS.WARNING_THRESHOLD) {
      setCircuitBreaker('half-open');
    }

    setErrors(prev => [...prev, errorWithMetadata]);
    
    // Auto-dismiss warnings after 5 seconds
    if (severity === 'warning') {
      setTimeout(() => removeError(id), 5000);
    }

    // Log error for debugging
    console.error('MCP Error:', errorWithMetadata);
  }, [errors, errorStats.warnings]);

  const removeError = useCallback((id) => {
    setErrors(prev => prev.filter(e => e.id !== id));
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors([]);
    setErrorStats({
      total: 0,
      critical: 0,
      warnings: 0,
      lastErrorTime: null
    });
  }, []);

  const resetCircuitBreaker = useCallback(() => {
    setCircuitBreaker('closed');
    setErrorStats(prev => ({
      ...prev,
      critical: 0,
      warnings: 0
    }));
  }, []);

  // Auto-recovery for circuit breaker
  useEffect(() => {
    if (circuitBreaker === 'half-open') {
      const timer = setTimeout(() => {
        if (errors.length === 0) {
          setCircuitBreaker('closed');
        }
      }, CIRCUIT_BREAKER_THRESHOLDS.HALF_OPEN_TIMEOUT);

      return () => clearTimeout(timer);
    }
  }, [circuitBreaker, errors.length]);

  // Clean up old errors (older than 1 hour)
  useEffect(() => {
    const cleanupTimer = setInterval(() => {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      setErrors(prev => prev.filter(error => error.timestamp > oneHourAgo));
    }, 60000); // Check every minute

    return () => clearInterval(cleanupTimer);
  }, []);

  const contextValue = {
    errors,
    addError,
    removeError,
    clearAllErrors,
    circuitBreaker,
    resetCircuitBreaker,
    errorStats,
    isHealthy: circuitBreaker === 'closed',
    canRetry: circuitBreaker === 'half-open'
  };

  return (
    <ErrorContext.Provider value={contextValue}>
      {children}
      <div className="error-toasts">
        {errors.map(error => (
          <Toast 
            key={error.id} 
            error={error} 
            onClose={() => removeError(error.id)} 
          />
        ))}
      </div>
    </ErrorContext.Provider>
  );
}

export function useMCPError() {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useMCPError must be used within MCPErrorProvider');
  }
  return context;
}

// Circuit breaker status constants
export const CIRCUIT_BREAKER_STATUS = {
  CLOSED: 'closed',
  OPEN: 'open',
  HALF_OPEN: 'half-open'
};

// Error severity levels
export const ERROR_SEVERITY = {
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
};
