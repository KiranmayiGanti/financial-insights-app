import React, { useState, useEffect } from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  IconButton,
  Collapse,
  Typography,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  Close,
  Warning,
  Error,
  Info,
  CheckCircle,
  Refresh
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

export function Toast({ error, onClose, autoDismiss = true, dismissTime = 5000 }) {
  const [isVisible, setIsVisible] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(dismissTime);

  // Auto-dismiss functionality
  useEffect(() => {
    if (!autoDismiss || error.severity === 'critical') return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 100) {
          handleClose();
          return 0;
        }
        return prev - 100;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [autoDismiss, error.severity, dismissTime]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 300); // Wait for exit animation
  };

  const handleRetry = () => {
    if (error.onRetry) {
      error.onRetry();
    }
    handleClose();
  };

  // Get severity-specific properties
  const getSeverityProps = () => {
    switch (error.severity) {
      case 'critical':
        return {
          severity: 'error',
          icon: <Error />,
          color: '#d32f2f',
          bgColor: '#ffebee',
          borderColor: '#f44336'
        };
      case 'error':
        return {
          severity: 'error',
          icon: <Error />,
          color: '#d32f2f',
          bgColor: '#ffebee',
          borderColor: '#f44336'
        };
      case 'warning':
        return {
          severity: 'warning',
          icon: <Warning />,
          color: '#ed6c02',
          bgColor: '#fff4e5',
          borderColor: '#ff9800'
        };
      default:
        return {
          severity: 'info',
          icon: <Info />,
          color: '#0288d1',
          bgColor: '#e3f2fd',
          borderColor: '#2196f3'
        };
    }
  };

  const severityProps = getSeverityProps();

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    
    const now = new Date();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    return timestamp.toLocaleTimeString();
  };

  // Get error title
  const getErrorTitle = () => {
    if (error.title) return error.title;
    
    switch (error.severity) {
      case 'critical':
        return 'Critical System Error';
      case 'error':
        return 'Error Occurred';
      case 'warning':
        return 'Warning';
      default:
        return 'Information';
    }
  };

  // Animation variants
  const toastVariants = {
    initial: { 
      opacity: 0, 
      x: 300, 
      scale: 0.8 
    },
    animate: { 
      opacity: 1, 
      x: 0, 
      scale: 1,
      transition: { 
        type: "spring", 
        stiffness: 300, 
        damping: 30 
      }
    },
    exit: { 
      opacity: 0, 
      x: 300, 
      scale: 0.8,
      transition: { 
        duration: 0.2 
      }
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={toastVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            minWidth: '350px',
            maxWidth: '500px'
          }}
        >
          <Alert
            severity={severityProps.severity}
            icon={severityProps.icon}
            onClose={handleClose}
            sx={{
              bgcolor: severityProps.bgColor,
              border: `1px solid ${severityProps.borderColor}`,
              borderRadius: 2,
              boxShadow: 3,
              '& .MuiAlert-icon': {
                color: severityProps.color
              }
            }}
            action={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {error.onRetry && (
                  <IconButton
                    size="small"
                    onClick={handleRetry}
                    sx={{ color: severityProps.color }}
                  >
                    <Refresh />
                  </IconButton>
                )}
                <IconButton
                  size="small"
                  onClick={handleClose}
                  sx={{ color: severityProps.color }}
                >
                  <Close />
                </IconButton>
              </Box>
            }
          >
            <AlertTitle sx={{ color: severityProps.color, fontWeight: 'bold' }}>
              {getErrorTitle()}
            </AlertTitle>
            
            <Typography variant="body2" sx={{ mb: 1 }}>
              {error.message || error.detail || 'An error occurred'}
            </Typography>

            {/* Error metadata */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
              {error.status && (
                <Chip 
                  label={`Status: ${error.status}`} 
                  size="small" 
                  variant="outlined"
                  sx={{ borderColor: severityProps.color, color: severityProps.color }}
                />
              )}
              
              {error.type && (
                <Chip 
                  label={`Type: ${error.type}`} 
                  size="small" 
                  variant="outlined"
                  sx={{ borderColor: severityProps.color, color: severityProps.color }}
                />
              )}
              
              {error.timestamp && (
                <Chip 
                  label={formatTimestamp(error.timestamp)} 
                  size="small" 
                  variant="outlined"
                  sx={{ borderColor: severityProps.color, color: severityProps.color }}
                />
              )}
            </Box>

            {/* Progress bar for auto-dismiss */}
            {autoDismiss && error.severity !== 'critical' && (
              <Box sx={{ mt: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={(timeRemaining / dismissTime) * 100}
                  sx={{
                    height: 2,
                    borderRadius: 1,
                    bgcolor: 'rgba(255,255,255,0.3)',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: severityProps.color
                    }
                  }}
                />
              </Box>
            )}

            {/* Additional error details */}
            {error.details && (
              <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  <strong>Details:</strong> {error.details}
                </Typography>
              </Box>
            )}

            {/* Stack trace for development */}
            {process.env.NODE_ENV === 'development' && error.stack && (
              <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  <strong>Stack:</strong>
                </Typography>
                <pre style={{ 
                  fontSize: '10px', 
                  margin: '4px 0 0 0',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {error.stack}
                </pre>
              </Box>
            )}
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Toast;
