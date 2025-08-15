import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  Paper,
  LinearProgress,
  Collapse,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  PieChart,
  ShowChart,
  Refresh,
  ExpandMore,
  ExpandLess,
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { ResponsivePie } from '@nivo/pie';
import { usePortfolioData } from '../hooks/useMCPData';
import { useAnalytics } from '../hooks/useAnalytics';

// Loading skeleton component
const LoadingSkeleton = () => (
  <Card>
    <CardContent>
      <Skeleton variant="text" width="40%" height={32} />
      <Skeleton variant="rectangular" height={400} sx={{ my: 2 }} />
      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Skeleton variant="rectangular" height={60} />
        </Grid>
        <Grid item xs={6}>
          <Skeleton variant="rectangular" height={60} />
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

// Portfolio summary component
const PortfolioSummary = ({ data, showDetails = true }) => {
  const [expanded, setExpanded] = useState(false);
  
  if (!data) return null;
  
  const totalValue = data.total_value || 0;
  const totalInvested = data.total_invested || 0;
  const totalGains = data.total_gains || 0;
  const allocations = data.allocations || [];
  
  // Calculate summary metrics
  const totalReturn = totalInvested > 0 ? ((totalValue - totalInvested) / totalInvested) * 100 : 0;
  const topHoldings = allocations.slice(0, 3);
  const otherHoldings = allocations.slice(3);
  const otherPercentage = otherHoldings.reduce((sum, item) => sum + (item.percentage || 0), 0);
  
  return (
    <Box sx={{ mt: 2 }}>
      {/* Summary Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Portfolio Summary
        </Typography>
        <Button
          size="small"
          onClick={() => setExpanded(!expanded)}
          endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
        >
          {expanded ? 'Show Less' : 'Show More'}
        </Button>
      </Box>
      
      {/* Key Metrics */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6} md={3}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="primary">
              ${totalValue.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Value
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={6} md={3}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h6" 
              color={totalReturn >= 0 ? 'success.main' : 'error.main'}
            >
              {totalReturn >= 0 ? '+' : ''}{totalReturn.toFixed(2)}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Return
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={6} md={3}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              ${totalInvested.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Invested
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={6} md={3}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography 
              variant="h6" 
              color={totalGains >= 0 ? 'success.main' : 'error.main'}
            >
              ${totalGains.toLocaleString()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Gains
            </Typography>
          </Box>
        </Grid>
      </Grid>
      
      {/* Top Holdings */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Top Holdings
        </Typography>
        {topHoldings.map((holding, index) => (
          <Box key={holding.symbol || index} sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="body2" fontWeight="medium">
                {holding.symbol || holding.name || `Holding ${index + 1}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {holding.percentage?.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={holding.percentage || 0} 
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
        ))}
        
        {otherHoldings.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="body2" color="text.secondary">
                Other Holdings ({otherHoldings.length})
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {otherPercentage.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={otherPercentage} 
              sx={{
                height: 4,
                borderRadius: 2,
                backgroundColor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: 'grey.500',
                  borderRadius: 2
                }
              }}
            />
          </Box>
        )}
      </Box>
      
      {/* Expanded Details */}
      <Collapse in={expanded}>
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" gutterBottom>
            All Holdings
          </Typography>
          <Grid container spacing={1}>
            {allocations.map((holding, index) => (
              <Grid item xs={6} md={4} key={holding.symbol || index}>
                <Paper variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
                  <Typography variant="body2" fontWeight="medium">
                    {holding.symbol || holding.name || `Holding ${index + 1}`}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {holding.percentage?.toFixed(1)}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ${(holding.percentage * totalValue / 100).toLocaleString()}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Collapse>
    </Box>
  );
};

// Chart legend component
const ChartLegend = ({ data, onLegendClick, selectedItems = [] }) => {
  if (!data || data.length === 0) return null;
  
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" gutterBottom>
        Asset Allocation
      </Typography>
      <Grid container spacing={1}>
        {data.map((item, index) => {
          const isSelected = selectedItems.includes(item.id);
          const color = item.color || `hsl(${(index * 137.5) % 360}, 70%, 50%)`;
          
          return (
            <Grid item xs={6} md={4} key={item.id}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1, 
                  cursor: 'pointer',
                  opacity: isSelected ? 1 : 0.6,
                  '&:hover': { opacity: 1 }
                }}
                onClick={() => onLegendClick?.(item.id)}
              >
                <Box 
                  sx={{ 
                    width: 12, 
                    height: 12, 
                    borderRadius: '50%', 
                    backgroundColor: color,
                    border: isSelected ? '2px solid' : 'none',
                    borderColor: 'text.primary'
                  }} 
                />
                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                  {item.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.value.toFixed(1)}%
                </Typography>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export const PortfolioChart = ({ 
  onInteraction,
  onFeatureUsage,
  showSummary = true,
  showLegend = true,
  chartHeight = 400,
  compact = false,
  chartType = 'pie' // 'pie', 'donut', 'compact'
}) => {
  const analytics = useAnalytics('PortfolioChart');
  const [selectedItems, setSelectedItems] = useState([]);
  const [showUnallocated, setShowUnallocated] = useState(false);
  
  // Fetch portfolio data with MCP hook
  const { 
    data, 
    error, 
    isLoading, 
    mutate 
  } = usePortfolioData({
    detailed: true,
    include_unallocated: showUnallocated,
    include_performance: true,
    include_metrics: true
  });

  // Track component interactions
  const handleRefresh = () => {
    analytics.trackComponent('PortfolioChart', 'refresh_requested');
    mutate();
  };

  const handleLegendClick = (itemId) => {
    analytics.trackComponent('PortfolioChart', 'legend_item_clicked', { itemId });
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
    onInteraction?.('legend_item_clicked', { itemId });
  };

  const handleChartInteraction = (data) => {
    analytics.trackComponent('PortfolioChart', 'chart_interaction', { 
      type: data.type,
      data: data.data 
    });
    onInteraction?.('chart_interaction', data);
  };

  // Track feature usage
  React.useEffect(() => {
    if (data) {
      onFeatureUsage?.('portfolio_chart_viewed', {
        hasAllocations: !!data.allocations?.length,
        hasPerformance: !!data.performance,
        hasMetrics: !!data.metrics,
        totalValue: data.total_value,
        chartType: chartType
      });
    }
  }, [data, chartType, onFeatureUsage]);

  // Transform data for chart
  const chartData = useMemo(() => {
    if (!data?.allocations) return [];
    
    return data.allocations.map((item, index) => ({
      id: item.symbol || item.name || `Asset ${index + 1}`,
      label: item.name || item.symbol || `Asset ${index + 1}`,
      value: item.percentage || 0,
      color: item.color || `hsl(${(index * 137.5) % 360}, 70%, 50%)`,
      symbol: item.symbol,
      value_usd: item.value || 0
    }));
  }, [data?.allocations]);

  // Chart configuration based on type
  const chartConfig = useMemo(() => {
    const baseConfig = {
      margin: { top: 40, right: 80, bottom: 80, left: 80 },
      padAngle: 0.7,
      cornerRadius: 3,
      activeOuterRadiusOffset: 8,
      colors: { datum: 'data.color' },
      borderWidth: 1,
      borderColor: { from: 'color', modifiers: [['darker', 0.2]] },
      arcLinkLabelsSkipAngle: 10,
      arcLinkLabelsTextColor: "#333333",
      arcLinkLabelsThickness: 2,
      arcLinkLabelsColor: { from: 'color' },
      arcLabelsSkipAngle: 10,
      arcLabelsTextColor: { from: 'color', modifiers: [['darker', 2]] },
      tooltip: ({ datum }) => (
        <Box sx={{ 
          bgcolor: 'background.paper', 
          p: 1.5, 
          borderRadius: 1, 
          boxShadow: 3,
          border: '1px solid',
          borderColor: 'divider'
        }}>
          <Typography variant="subtitle2" fontWeight="bold">
            {datum.label}
          </Typography>
          <Typography variant="body2" color="primary">
            {datum.value.toFixed(1)}%
          </Typography>
          <Typography variant="caption" color="text.secondary">
            ${datum.value_usd.toLocaleString()}
          </Typography>
        </Box>
      )
    };

    switch (chartType) {
      case 'donut':
        return {
          ...baseConfig,
          innerRadius: 0.6,
          margin: { top: 40, right: 120, bottom: 80, left: 120 }
        };
      case 'compact':
        return {
          ...baseConfig,
          innerRadius: 0.3,
          margin: { top: 20, right: 60, bottom: 40, left: 60 },
          arcLabelsSkipAngle: 20
        };
      default: // pie
        return {
          ...baseConfig,
          innerRadius: 0
        };
    }
  }, [chartType]);

  // Show loading state
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <ErrorState 
        component="Portfolio Allocation" 
        error={error}
        onRetry={handleRefresh}
      />
    );
  }

  // Show no data state
  if (!data || !data.allocations || data.allocations.length === 0) {
    return (
      <Card>
        <CardContent>
          <Alert severity="info">
            No portfolio allocation data available
          </Alert>
        </CardContent>
      </Card>
    );
  }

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
              <PieChart color="primary" />
              <Typography variant="h6" component="h3">
                Portfolio Allocation
              </Typography>
              <Chip 
                label={chartType.toUpperCase()} 
                size="small" 
                variant="outlined"
                color="primary"
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Toggle unallocated funds">
                <IconButton 
                  size="small" 
                  onClick={() => setShowUnallocated(!showUnallocated)}
                  color={showUnallocated ? 'primary' : 'default'}
                >
                  {showUnallocated ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </Tooltip>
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

          {/* Chart Container */}
          <Box sx={{ 
            height: chartHeight, 
            position: 'relative',
            '& .nivo-pie': {
              cursor: 'pointer'
            }
          }}>
            <ResponsivePie
              data={chartData}
              {...chartConfig}
              onClick={(node) => handleChartInteraction({
                type: 'slice_clicked',
                data: node.data
              })}
              onMouseEnter={(node) => handleChartInteraction({
                type: 'slice_hovered',
                data: node.data
              })}
            />
          </Box>

          {/* Chart Legend */}
          {showLegend && (
            <ChartLegend 
              data={chartData}
              onLegendClick={handleLegendClick}
              selectedItems={selectedItems}
            />
          )}

          {/* Portfolio Summary */}
          {showSummary && (
            <PortfolioSummary 
              data={data}
              showDetails={!compact}
            />
          )}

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
              {data.allocations.length} assets • Last updated: {data.updated_at ? new Date(data.updated_at).toLocaleString() : 'Unknown'}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip 
                label={`${chartData.length} allocations`}
                size="small"
                variant="outlined"
                icon={<PieChart />}
              />
              {data.total_value && (
                <Chip 
                  label={`$${(data.total_value / 1000000).toFixed(1)}M`}
                  size="small"
                  variant="outlined"
                  icon={<AccountBalance />}
                />
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PortfolioChart;
