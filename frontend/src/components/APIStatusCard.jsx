import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Grid,
  Alert,
  Collapse
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useHealthAPI } from '../hooks/useAPI';

const APIStatusCard = () => {
  const { getHealth, getAPIStatus, health, apiStatus, loading, error } = useHealthAPI();
  const [expanded, setExpanded] = useState(false);
  const [lastCheck, setLastCheck] = useState(null);

  useEffect(() => {
    // Initial load
    checkAPIHealth();
    
    // Set up periodic health checks every 2 minutes (reduced from 30 seconds)
    const interval = setInterval(checkAPIHealth, 120000);
    
    return () => clearInterval(interval);
  }, []);

  const checkAPIHealth = async () => {
    try {
      await Promise.all([getHealth(), getAPIStatus()]);
      setLastCheck(new Date());
    } catch (err) {
      console.error('Health check failed:', err);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'active':
        return 'success';
      case 'warning':
        return 'warning';
      case 'error':
      case 'unhealthy':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'healthy':
      case 'active':
        return <CheckIcon color="success" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'error':
      case 'unhealthy':
        return <ErrorIcon color="error" />;
      default:
        return <WarningIcon color="action" />;
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleTimeString();
  };

  const getUptime = () => {
    if (!health?.timestamp) return 'Unknown';
    
    const startTime = new Date(health.timestamp);
    const now = new Date();
    const diff = now - startTime;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <Card elevation={3} sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" component="h3" fontWeight="bold">
            🚀 API Status & Health
          </Typography>
          <Box>
            <Tooltip title="Refresh Status">
              <IconButton 
                onClick={checkAPIHealth} 
                disabled={loading}
                size="small"
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={expanded ? "Collapse" : "Expand"}>
              <IconButton 
                onClick={() => setExpanded(!expanded)}
                size="small"
              >
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">
              Checking API health...
            </Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Main Status */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            {getStatusIcon(health?.status)}
            <Typography variant="body1" fontWeight="medium">
              Backend Health: {health?.status || 'Unknown'}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getStatusIcon(apiStatus?.status)}
            <Typography variant="body1" fontWeight="medium">
              API Status: {apiStatus?.status || 'Unknown'}
            </Typography>
          </Box>
        </Box>

        {/* Quick Stats */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {health?.version || '1.0.0'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                API Version
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {getUptime()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Uptime
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Last Check */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Last Check: {formatTimestamp(lastCheck)}
          </Typography>
        </Box>

        {/* Expanded Details */}
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Service Details
            </Typography>
            
            {health && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Service: {health.service}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Timestamp: {formatTimestamp(health.timestamp)}
                </Typography>
              </Box>
            )}

            {apiStatus && (
              <Box>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Available Endpoints
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {apiStatus.available_endpoints?.map((endpoint, index) => (
                    <Chip
                      key={index}
                      label={endpoint}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  ))}
                </Box>
                
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ mt: 2 }}>
                  Public Test Endpoints
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {apiStatus.public_endpoints?.map((endpoint, index) => (
                    <Chip
                      key={index}
                      label={endpoint}
                      size="small"
                      variant="outlined"
                      color="success"
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </Collapse>

        {/* Status Summary */}
        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Overall Status
            </Typography>
            <Chip
              label={health?.status === 'healthy' && apiStatus?.status === 'active' ? 'All Systems Operational' : 'Issues Detected'}
              color={health?.status === 'healthy' && apiStatus?.status === 'active' ? 'success' : 'warning'}
              size="small"
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default APIStatusCard;
