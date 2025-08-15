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
  Tooltip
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
import { useProfileData } from '../hooks/useMCPData';
import { useAnalytics } from '../hooks/useAnalytics';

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
  onInteraction,
  onFeatureUsage,
  showDetails = true,
  compact = false 
}) => {
  const analytics = useAnalytics('RiskProfileCard');
  
  // Fetch profile data with MCP hook
  const { 
    data, 
    error, 
    isLoading, 
    mutate 
  } = useProfileData({
    detailed: true,
    include_alignment: true,
    include_risk_metrics: true
  });

  // Track component interactions
  const handleRefresh = () => {
    analytics.trackComponent('RiskProfileCard', 'refresh_requested');
    mutate();
  };

  const handleRiskLevelClick = (riskLevel) => {
    analytics.trackComponent('RiskProfileCard', 'risk_level_clicked', { riskLevel });
    onInteraction?.('risk_level_clicked', { riskLevel });
  };

  const handleAlignmentClick = (alignmentScore) => {
    analytics.trackComponent('RiskProfileCard', 'alignment_clicked', { alignmentScore });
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

  // Show loading state
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <ErrorState 
        component="Risk Profile" 
        error={error}
        onRetry={handleRefresh}
      />
    );
  }

  // Show no data state
  if (!data) {
    return (
      <Card>
        <CardContent>
          <Alert severity="info">
            No risk profile data available
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const riskLevel = data.risk_level?.toLowerCase() || 'balanced';
  const riskConfig = RISK_LEVELS[riskLevel] || RISK_LEVELS.balanced;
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
        totalScore += (riskMetrics[metric] || 0) * weight;
        totalWeight += weight;
      }
    });
    
    return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;
  };

  const riskScorePercentage = getRiskScorePercentage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        sx={{ 
          height: '100%',
          cursor: 'pointer',
          '&:hover': {
            boxShadow: 4,
            transform: 'translateY(-2px)',
            transition: 'all 0.2s ease-in-out'
          }
        }}
        onClick={() => handleRiskLevelClick(riskLevel)}
      >
        <CardContent>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" component="h3">
              Risk Profile
            </Typography>
            <Tooltip title="Refresh data">
              <IconButton 
                size="small" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleRefresh();
                }}
                disabled={isLoading}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>

          {/* Risk Level Display */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Box sx={{ color: riskConfig.color }}>
                {riskConfig.icon}
              </Box>
              <Typography 
                variant="h5" 
                component="span"
                sx={{ 
                  color: riskConfig.color,
                  fontWeight: 'bold'
                }}
              >
                {riskConfig.label}
              </Typography>
            </Box>
            
            {showDetails && (
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ mb: 1 }}
              >
                {riskConfig.description}
              </Typography>
            )}
          </Box>

          {/* Alignment Score */}
          {data.alignment_score !== undefined && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Portfolio Alignment
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: getAlignmentColor(alignmentScore),
                    fontWeight: 'medium'
                  }}
                >
                  {alignmentScore}%
                </Typography>
              </Box>
              
              <LinearProgress 
                variant="determinate" 
                value={alignmentScore} 
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: getAlignmentColor(alignmentScore),
                    borderRadius: 4
                  }
                }}
              />
              
              <Typography 
                variant="caption" 
                color="text.secondary"
                sx={{ mt: 0.5, display: 'block' }}
              >
                {alignmentScore >= 80 ? 'Excellent alignment' :
                 alignmentScore >= 60 ? 'Good alignment' :
                 'Needs attention'}
              </Typography>
            </Box>
          )}

          {/* Risk Score */}
          {data.risk_metrics && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Risk Score
                </Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: riskScorePercentage <= 30 ? 'success.main' :
                          riskScorePercentage <= 60 ? 'warning.main' : 'error.main',
                    fontWeight: 'medium'
                  }}
                >
                  {riskScorePercentage}/100
                </Typography>
              </Box>
              
              <LinearProgress 
                variant="determinate" 
                value={riskScorePercentage} 
                sx={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: riskScorePercentage <= 30 ? 'success.main' :
                                   riskScorePercentage <= 60 ? 'warning.main' : 'error.main',
                    borderRadius: 3
                  }
                }}
              />
            </Box>
          )}

          {/* Risk Metrics Details */}
          {showDetails && data.risk_metrics && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Risk Metrics:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Object.entries(data.risk_metrics).slice(0, 4).map(([metric, value]) => (
                  <Chip
                    key={metric}
                    label={`${metric}: ${typeof value === 'number' ? value.toFixed(2) : value}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Footer */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pt: 1,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <Chip 
              label={riskLevel.toUpperCase()} 
              size="small" 
              color={riskLevel === 'conservative' ? 'success' : 
                     riskLevel === 'balanced' ? 'warning' : 'error'}
              variant="outlined"
              icon={riskConfig.icon}
            />
            
            {lastUpdated && (
              <Typography variant="caption" color="text.secondary">
                Updated: {new Date(lastUpdated).toLocaleDateString()}
              </Typography>
            )}
          </Box>

          {/* Compact Mode Indicator */}
          {compact && (
            <Box sx={{ 
              position: 'absolute', 
              top: 8, 
              right: 8,
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: getAlignmentColor(alignmentScore),
              opacity: 0.7
            }} />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RiskProfileCard;
