import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Chip,
  Box,
  Alert,
  Skeleton,
  IconButton,
  Tooltip,
  Grid
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Assessment,
  Refresh,
  Warning,
  CheckCircle,
  Error
} from '@mui/icons-material';
import { motion } from 'framer-motion';

// Loading skeleton component
const LoadingSkeleton = () => (
  <Card>
    <CardContent>
      <Skeleton variant="text" width="60%" height={32} />
      <Skeleton variant="rectangular" height={20} sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rectangular" width={80} height={24} />
      </Box>
    </CardContent>
  </Card>
);

// Error state component
const ErrorState = ({ component, error, onRetry }) => (
  <Card>
    <CardContent>
      <Alert 
        severity="error" 
        action={
          onRetry && (
            <IconButton
              color="inherit"
              size="small"
              onClick={onRetry}
            >
              <Refresh />
            </IconButton>
          )
        }
      >
        Failed to load {component}
        {error && (
          <Typography variant="caption" display="block" sx={{ mt: 1 }}>
            {error.message || 'Unknown error occurred'}
          </Typography>
        )}
      </Alert>
    </CardContent>
  </Card>
);

// Risk level configuration
const RISK_LEVELS = {
  conservative: {
    label: 'Conservative',
    color: 'success.main',
    icon: <CheckCircle />,
    description: 'Low risk, stable returns',
    maxAlignment: 85
  },
  balanced: {
    label: 'Balanced',
    color: 'warning.main',
    icon: <Assessment />,
    description: 'Moderate risk, balanced returns',
    maxAlignment: 70
  },
  aggressive: {
    label: 'Aggressive',
    color: 'error.main',
    icon: <TrendingUp />,
    description: 'High risk, potential high returns',
    maxAlignment: 60
  }
};

export const RiskProfileCard = ({ 
  riskLevel = 'balanced',
  alignment = 75,
  onInteraction,
  onFeatureUsage,
  showDetails = true,
  compact = false 
}) => {
  // Use props instead of MCP hooks for now
  const data = {
    risk_level: riskLevel,
    alignment_score: alignment,
    risk_metrics: {
      volatility: 0.15,
      beta: 1.2,
      sharpe_ratio: 0.8,
      max_drawdown: -0.12
    },
    last_updated: new Date().toISOString()
  };

  const handleRefresh = () => {
    console.log('Refresh requested');
    onInteraction?.('refresh_requested');
  };

  const handleRiskLevelClick = (riskLevel) => {
    console.log('Risk level clicked:', riskLevel);
    onInteraction?.('risk_level_clicked', { riskLevel });
  };

  const handleAlignmentClick = (alignmentScore) => {
    console.log('Alignment clicked:', alignmentScore);
    onInteraction?.('alignment_clicked', { alignmentScore });
  };

  // Track feature usage
  React.useEffect(() => {
    if (data) {
      onFeatureUsage?.('risk_profile_viewed', {
        riskLevel: data.risk_level,
        hasAlignmentScore: !!data.alignment_score,
        hasRiskMetrics: !!data.risk_metrics
      });
    }
  }, [data, onFeatureUsage]);

  const riskConfig = RISK_LEVELS[data.risk_level?.toLowerCase()] || RISK_LEVELS.balanced;
  const alignmentScore = data.alignment_score || 0;
  const lastUpdated = data.last_updated || data.updated_at;

  // Calculate alignment color based on score
  const getAlignmentColor = (score) => {
    if (score >= 80) return 'success.main';
    if (score >= 60) return 'warning.main';
    return 'error.main';
  };

  // Calculate risk score percentage
  const getRiskScorePercentage = () => {
    const riskMetrics = data.risk_metrics;
    if (!riskMetrics) return 0;
    
    // Calculate weighted risk score
    const weights = {
      volatility: 0.3,
      beta: 0.25,
      sharpe_ratio: 0.25,
      max_drawdown: 0.2
    };
    
    let totalScore = 0;
    let totalWeight = 0;
    
    Object.entries(weights).forEach(([metric, weight]) => {
      if (riskMetrics[metric] !== undefined) {
        totalScore += riskMetrics[metric] * weight;
        totalWeight += weight;
      }
    });
    
    return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;
  };

  const riskScore = getRiskScorePercentage();
  const alignmentColor = getAlignmentColor(alignmentScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card 
        elevation={2}
        sx={{ 
          minHeight: compact ? 200 : 300,
          position: 'relative',
          overflow: 'visible'
        }}
      >
        {/* Risk Level Badge */}
        <Box sx={{ position: 'absolute', top: -10, right: 16 }}>
          <Chip
            icon={riskConfig.icon}
            label={riskConfig.label}
            color={riskConfig.color.includes('success') ? 'success' : 
                   riskConfig.color.includes('warning') ? 'warning' : 'error'}
            variant="filled"
            sx={{ 
              fontWeight: 'bold',
              boxShadow: 2
            }}
            onClick={() => handleRiskLevelClick(riskLevel)}
          />
        </Box>

        <CardContent sx={{ pt: 4 }}>
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" component="h2" gutterBottom>
              Risk Profile
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {riskConfig.description}
            </Typography>
          </Box>

          {/* Alignment Score */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Portfolio Alignment
              </Typography>
              <Typography 
                variant="h6" 
                color={alignmentColor}
                sx={{ cursor: 'pointer' }}
                onClick={() => handleAlignmentClick(alignmentScore)}
              >
                {alignmentScore}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={alignmentScore}
              color={alignmentScore >= 80 ? 'success' : alignmentScore >= 60 ? 'warning' : 'error'}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          {/* Risk Metrics */}
          {showDetails && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Risk Score: {riskScore}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={riskScore}
                color={riskScore <= 30 ? 'success' : riskScore <= 60 ? 'warning' : 'error'}
                sx={{ height: 6, borderRadius: 3, mb: 2 }}
              />
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Volatility: {data.risk_metrics?.volatility?.toFixed(3) || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Beta: {data.risk_metrics?.beta?.toFixed(2) || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Sharpe: {data.risk_metrics?.sharpe_ratio?.toFixed(2) || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Max DD: {data.risk_metrics?.max_drawdown?.toFixed(3) || 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Footer */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <Typography variant="caption" color="text.secondary">
              Last updated: {new Date(lastUpdated).toLocaleDateString()}
            </Typography>
            
            <Tooltip title="Refresh data">
              <IconButton 
                size="small" 
                onClick={handleRefresh}
                sx={{ color: 'action.active' }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RiskProfileCard;
