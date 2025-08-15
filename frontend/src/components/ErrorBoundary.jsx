import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  AlertTitle,
  Divider
} from '@mui/material';
import {
  BugReport,
  Refresh,
  Report,
  Home
} from '@mui/icons-material';
import { motion } from 'framer-motion';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Generate unique error ID
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    this.setState({
      error,
      errorInfo,
      errorId
    });

    // Report error to external service if available
    if (this.props.onError) {
      this.props.onError({
        error,
        errorInfo,
        errorId,
        componentStack: errorInfo.componentStack,
        timestamp: new Date()
      });
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('Error Details');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Error ID:', errorId);
      console.groupEnd();
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null
    });
  };

  handleReportError = () => {
    const { error, errorInfo, errorId } = this.state;
    
    // Create error report
    const errorReport = {
      id: errorId,
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      componentName: this.props.componentName || 'Unknown Component'
    };

    // Log error report
    console.log('Error Report:', errorReport);
    
    // Send to error reporting service if available
    if (this.props.onReportError) {
      this.props.onReportError(errorReport);
    }

    // Show success message
    alert('Error report generated and logged. Thank you for helping improve the application!');
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      const { error, errorInfo, errorId } = this.state;
      const { fallback, componentName = 'Component' } = this.props;

      // Custom fallback component
      if (fallback) {
        return fallback({
          error,
          errorInfo,
          errorId,
          retry: this.handleRetry,
          reportError: this.handleReportError
        });
      }

      // Default error UI
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
            <Card sx={{ bgcolor: 'error.light', mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <BugReport color="error" sx={{ fontSize: 40 }} />
                  <Box>
                    <Typography variant="h4" component="h1" color="error.dark" gutterBottom>
                      Something went wrong
                    </Typography>
                    <Typography variant="body1" color="error.dark">
                      {componentName} encountered an unexpected error
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Error Details
                </Typography>
                
                <Alert severity="error" sx={{ mb: 2 }}>
                  <AlertTitle>Error Message</AlertTitle>
                  {error?.message || 'An unknown error occurred'}
                </Alert>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Error ID: {errorId}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Please include this ID when reporting the issue
                  </Typography>
                </Box>

                {process.env.NODE_ENV === 'development' && error?.stack && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Stack Trace
                    </Typography>
                    <Box 
                      component="pre" 
                      sx={{ 
                        bgcolor: 'grey.100', 
                        p: 2, 
                        borderRadius: 1,
                        fontSize: '12px',
                        overflow: 'auto',
                        maxHeight: '200px'
                      }}
                    >
                      {error.stack}
                    </Box>
                  </Box>
                )}

                {process.env.NODE_ENV === 'development' && errorInfo?.componentStack && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Component Stack
                    </Typography>
                    <Box 
                      component="pre" 
                      sx={{ 
                        bgcolor: 'grey.100', 
                        p: 2, 
                        borderRadius: 1,
                        fontSize: '12px',
                        overflow: 'auto',
                        maxHeight: '200px'
                      }}
                    >
                      {errorInfo.componentStack}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  What you can do
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<Refresh />}
                    onClick={this.handleRetry}
                    color="primary"
                  >
                    Try Again
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<Report />}
                    onClick={this.handleReportError}
                    color="info"
                  >
                    Report Error
                  </Button>
                  
                  <Button
                    variant="outlined"
                    startIcon={<Home />}
                    onClick={this.handleGoHome}
                    color="secondary"
                  >
                    Go Home
                  </Button>
                </Box>

                <Divider sx={{ my: 2 }} />
                
                <Typography variant="body2" color="text.secondary">
                  If the problem persists, please contact support with the Error ID above.
                  This helps us identify and fix the issue quickly.
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for easier usage
export function withErrorBoundary(WrappedComponent, options = {}) {
  return function WithErrorBoundary(props) {
    return (
      <ErrorBoundary {...options}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}

// Hook for functional components to report errors
export function useErrorReporter() {
  const reportError = React.useCallback((error, errorInfo) => {
    console.error('Error reported via hook:', error, errorInfo);
    
    // You can integrate this with your error reporting service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }, []);

  return { reportError };
}

export default ErrorBoundary;
