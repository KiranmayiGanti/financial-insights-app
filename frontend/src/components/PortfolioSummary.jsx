import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Collapse
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Refresh,
  ExpandMore,
  ExpandLess,
  PieChart,
  ShowChart,
  AccountBalance,
  AttachMoney
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { usePortfolioData } from '../hooks/useMCPData';
import { useAnalytics } from '../hooks/useAnalytics';

// Loading skeleton component
const LoadingSkeleton = () => (
  <Card>
    <CardContent>
      <Skeleton variant="text" width="40%" height={32} />
      <Skeleton variant="rectangular" height={60} sx={{ my: 2 }} />
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Skeleton variant="rectangular" height={40} />
        </Grid>
        <Grid item xs={6}>
          <Skeleton variant="rectangular" height={40} />
        </Grid>
      </Grid>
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

// Performance indicator component
const PerformanceIndicator = ({ value, label, showPercentage = true }) => {
  const isPositive = value >= 0;
  const color = isPositive ? 'success.main' : 'error.main';
  const icon = isPositive ? <TrendingUp /> : <TrendingDown />;
  
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 0.5 }}>
        <Box sx={{ color, display: 'flex', alignItems: 'center' }}>
          {icon}
        </Box>
        <Typography 
          variant="h6" 
          sx={{ color, fontWeight: 'bold' }}
        >
          {showPercentage ? `${isPositive ? '+' : ''}${value.toFixed(2)}%` : value.toFixed(2)}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
};

// Allocation chart component
const AllocationChart = ({ allocations }) => {
  if (!allocations || allocations.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No allocation data available
        </Typography>
      </Box>
    );
  }

  const totalValue = allocations.reduce((sum, item) => sum + (item.value || 0), 0);
  
  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Asset Allocation
      </Typography>
      {allocations.map((item, index) => {
        const percentage = totalValue > 0 ? (item.value / totalValue) * 100 : 0;
        return (
          <Box key={index} sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="body2">
                {item.asset_class || item.symbol || `Asset ${index + 1}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {percentage.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={percentage} 
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: `hsl(${(index * 137.5) % 360}, 70%, 50%)`,
                  borderRadius: 3
                }
              }}
            />
          </Box>
        );
      })}
    </Box>
  );
};

// Holdings table component
const HoldingsTable = ({ holdings, onHoldingClick }) => {
  const [expanded, setExpanded] = useState(false);
  
  if (!holdings || holdings.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No holdings data available
        </Typography>
      </Box>
    );
  }

  const displayedHoldings = expanded ? holdings : holdings.slice(0, 5);
  
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle2">
          Holdings ({holdings.length})
        </Typography>
        <Button
          size="small"
          onClick={() => setExpanded(!expanded)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
        >
          {expanded ? 'Show Less' : 'Show More'}
        </Button>
      </Box>
      
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Symbol</TableCell>
              <TableCell align="right">Shares</TableCell>
              <TableCell align="right">Value</TableCell>
              <TableCell align="right">Change</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedHoldings.map((holding, index) => (
              <TableRow 
                key={holding.symbol || index}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => onHoldingClick?.(holding)}
              >
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {holding.symbol || `Holding ${index + 1}`}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  {holding.shares?.toLocaleString() || 'N/A'}
                </TableCell>
                <TableCell align="right">
                  ${holding.value?.toLocaleString() || 'N/A'}
                </TableCell>
                <TableCell align="right">
                  <Typography
                    variant="body2"
                    color={holding.change >= 0 ? 'success.main' : 'error.main'}
                  >
                    {holding.change >= 0 ? '+' : ''}{holding.change?.toFixed(2) || 'N/A'}%
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export const PortfolioSummary = ({ 
  onInteraction,
  onFeatureUsage,
  showHoldings = true,
  showAllocation = true,
  compact = false 
}) => {
  const analytics = useAnalytics('PortfolioSummary');
  const [showDetails, setShowDetails] = useState(!compact);
  
  // Fetch portfolio data with MCP hook
  const { 
    data, 
    error, 
    isLoading, 
    mutate 
  } = usePortfolioData({
    include_holdings: true,
    include_performance: true,
    include_allocation: true,
    include_metrics: true
  });

  // Track component interactions
  const handleRefresh = () => {
    analytics.trackComponent('PortfolioSummary', 'refresh_requested');
    mutate();
  };

  const handleHoldingClick = (holding) => {
    analytics.trackComponent('PortfolioSummary', 'holding_clicked', { 
      symbol: holding.symbol,
      value: holding.value 
    });
    onInteraction?.('holding_clicked', { holding });
  };

  const handleToggleDetails = () => {
    analytics.trackComponent('PortfolioSummary', 'details_toggled', { showDetails: !showDetails });
    setShowDetails(!showDetails);
  };

  // Track feature usage
  React.useEffect(() => {
    if (data) {
      onFeatureUsage?.('portfolio_summary_viewed', {
        hasHoldings: !!data.holdings?.length,
        hasPerformance: !!data.performance,
        hasAllocation: !!data.allocations?.length,
        totalValue: data.total_value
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
        component="Portfolio Summary" 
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
            No portfolio data available
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const totalValue = data.total_value || 0;
  const totalInvested = data.total_invested || 0;
  const totalGains = data.total_gains || 0;
  const performance = data.performance || {};
  const holdings = data.holdings || [];
  const allocations = data.allocations || [];

  // Calculate performance metrics
  const totalReturn = totalInvested > 0 ? ((totalValue - totalInvested) / totalInvested) * 100 : 0;
  const ytdReturn = performance.ytd || 0;
  const oneYearReturn = performance.one_year || 0;
  const threeYearReturn = performance.three_year || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ height: '100%' }}>
        <CardContent>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccountBalance color="primary" />
              <Typography variant="h6" component="h3">
                Portfolio Summary
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {!compact && (
                <Tooltip title="Toggle details">
                  <IconButton 
                    size="small" 
                    onClick={handleToggleDetails}
                  >
                    {showDetails ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title="Refresh data">
                <IconButton 
                  size="small" 
                  onClick={handleRefresh}
                  disabled={isLoading}
                >
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Total Portfolio Value */}
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Typography variant="h4" color="primary" gutterBottom>
              ${totalValue.toLocaleString()}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Total Portfolio Value
            </Typography>
            
            {totalInvested > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 1 }}>
                <Chip 
                  label={`Invested: $${totalInvested.toLocaleString()}`}
                  size="small"
                  variant="outlined"
                  icon={<AttachMoney />}
                />
                <Chip 
                  label={`Gains: $${totalGains.toLocaleString()}`}
                  size="small"
                  variant="outlined"
                  color={totalGains >= 0 ? 'success' : 'error'}
                  icon={totalGains >= 0 ? <TrendingUp /> : <TrendingDown />}
                />
              </Box>
            )}
          </Box>

          {/* Performance Metrics */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} md={3}>
              <PerformanceIndicator 
                value={totalReturn} 
                label="Total Return" 
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <PerformanceIndicator 
                value={ytdReturn} 
                label="YTD Return" 
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <PerformanceIndicator 
                value={oneYearReturn} 
                label="1Y Return" 
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <PerformanceIndicator 
                value={threeYearReturn} 
                label="3Y Return" 
              />
            </Grid>
          </Grid>

          {/* Details Section */}
          <Collapse in={showDetails}>
            <Box sx={{ mt: 3 }}>
              <Grid container spacing={3}>
                {/* Asset Allocation */}
                {showAllocation && (
                  <Grid item xs={12} md={6}>
                    <AllocationChart allocations={allocations} />
                  </Grid>
                )}

                {/* Holdings Table */}
                {showHoldings && (
                  <Grid item xs={12} md={6}>
                    <HoldingsTable 
                      holdings={holdings}
                      onHoldingClick={handleHoldingClick}
                    />
                  </Grid>
                )}
              </Grid>

              {/* Additional Metrics */}
              {data.metrics && (
                <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Portfolio Metrics
                  </Typography>
                  <Grid container spacing={2}>
                    {Object.entries(data.metrics).slice(0, 6).map(([metric, value]) => (
                      <Grid item xs={6} md={4} key={metric}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h6" color="primary">
                            {typeof value === 'number' ? value.toFixed(2) : value}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </Box>
          </Collapse>

          {/* Footer */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            mt: 2,
            pt: 1,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <Typography variant="caption" color="text.secondary">
              Last updated: {data.updated_at ? new Date(data.updated_at).toLocaleString() : 'Unknown'}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip 
                label={`${holdings.length} holdings`}
                size="small"
                variant="outlined"
                icon={<ShowChart />}
              />
              <Chip 
                label={`${allocations.length} asset classes`}
                size="small"
                variant="outlined"
                icon={<PieChart />}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PortfolioSummary;
