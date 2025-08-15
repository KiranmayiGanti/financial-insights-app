import React, { useEffect, useMemo, useCallback, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Tooltip as MuiTooltip,
  Alert,
  Skeleton,
  LinearProgress,
  Collapse,
  Paper
} from '@mui/material';
import {
  Refresh,
  TrendingUp,
  TrendingDown,
  Info,
  ExpandMore,
  ExpandLess,
  PieChart,
  BarChart,
  ShowChart
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsiveLine } from '@nivo/line';
import { useSWRConfig } from 'swr';

import { usePortfolioData } from '../hooks/useMCPData';
import { useMarketStream } from '../hooks/useMarketStream';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Enhanced tooltip component
const EnhancedTooltip = ({ datum, portfolio, streamData, showDetails = false }) => {
  const allocation = portfolio?.allocations.find(a => a.symbol === datum.id);
  const realTimeData = streamData?.[datum.id];
  
  if (!allocation) return null;
  
  const currentPrice = realTimeData?.price || allocation.current_price;
  const changePercent = realTimeData?.change || allocation.change_percent;
  const isPositive = changePercent >= 0;
  
  const allocationValue = (datum.value * portfolio.total_value) / 100;
  const previousValue = allocationValue / (1 + changePercent / 100);
  const valueChange = allocationValue - previousValue;
  
  return (
    <Paper
      elevation={8}
      sx={{
        p: 2,
        minWidth: 250,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
          {datum.id}
        </Typography>
        <Chip
          label={`${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`}
          size="small"
          color={isPositive ? 'success' : 'error'}
          variant="outlined"
          icon={isPositive ? <TrendingUp /> : <TrendingDown />}
        />
      </Box>
      
      {/* Company Name */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {allocation.name}
      </Typography>
      
      {/* Allocation Info */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" component="div">
          <strong>Allocation:</strong> {datum.value}%
        </Typography>
        <Typography variant="body2" component="div">
          <strong>Value:</strong> ${allocationValue.toLocaleString()}
        </Typography>
      </Box>
      
      {/* Price Info */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" component="div">
          <strong>Current Price:</strong> ${currentPrice?.toFixed(2)}
        </Typography>
        {realTimeData && (
          <Typography variant="body2" component="div">
            <strong>Change:</strong> ${(currentPrice - allocation.previous_price)?.toFixed(2)}
          </Typography>
        )}
      </Box>
      
      {/* Performance Metrics */}
      {showDetails && (
        <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" component="div">
            <strong>Value Change:</strong> ${valueChange.toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            <strong>Weight in Portfolio:</strong> {((allocationValue / portfolio.total_value) * 100).toFixed(2)}%
          </Typography>
          {allocation.sector && (
            <Typography variant="caption" color="text.secondary" component="div">
              <strong>Sector:</strong> {allocation.sector}
            </Typography>
          )}
        </Box>
      )}
      
      {/* Real-time indicator */}
      {realTimeData && (
        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: 'success.main',
              animation: 'pulse 2s infinite'
            }}
          />
          <Typography variant="caption" color="success.main">
            Live Data
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

// Loading skeleton component
const LoadingSkeleton = () => (
  <Box sx={{ p: 3, textAlign: 'center' }}>
    <Skeleton variant="circular" width={200} height={200} sx={{ mx: 'auto', mb: 2 }} />
    <Skeleton variant="text" width="60%" sx={{ mx: 'auto' }} />
    <Skeleton variant="text" width="40%" sx={{ mx: 'auto' }} />
  </Box>
);

// Error fallback component
const ErrorFallback = ({ error, onRetry }) => (
  <Alert severity="error" sx={{ m: 2 }}>
    <Typography variant="body2" gutterBottom>
      Failed to load portfolio data
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {error?.message || 'Unknown error occurred'}
    </Typography>
    {onRetry && (
      <Box sx={{ mt: 1 }}>
        <IconButton size="small" onClick={onRetry}>
          <Refresh />
        </IconButton>
      </Box>
    )}
  </Alert>
);

// Portfolio summary component
const PortfolioSummary = ({ portfolio, streamData }) => {
  const [expanded, setExpanded] = useState(false);
  
  const summary = useMemo(() => {
    if (!portfolio) return null;
    
    const totalValue = portfolio.total_value;
    const totalChange = portfolio.allocations.reduce((sum, item) => {
      const realTimeData = streamData?.[item.symbol];
      const change = realTimeData?.change || item.change_percent;
      return sum + (change * item.percentage / 100);
    }, 0);
    
    const totalChangePercent = (totalChange / totalValue) * 100;
    const isPositive = totalChangePercent >= 0;
    
    return {
      totalValue,
      totalChange,
      totalChangePercent,
      isPositive,
      allocationCount: portfolio.allocations.length,
      topPerformers: portfolio.allocations
        .map(item => ({
          ...item,
          change: streamData?.[item.symbol]?.change || item.change_percent
        }))
        .sort((a, b) => b.change - a.change)
        .slice(0, 3)
    };
  }, [portfolio, streamData]);
  
  if (!summary) return null;
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Portfolio Summary</Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h4" component="div">
            ${summary.totalValue.toLocaleString()}
          </Typography>
          <Chip
            label={`${summary.totalChangePercent >= 0 ? '+' : ''}${summary.totalChangePercent.toFixed(2)}%`}
            color={summary.isPositive ? 'success' : 'error'}
            variant="filled"
            icon={summary.isPositive ? <TrendingUp /> : <TrendingDown />}
          />
        </Box>
        
        <Typography variant="body2" color="text.secondary">
          {summary.allocationCount} holdings • Total Change: ${summary.totalChange.toLocaleString()}
        </Typography>
        
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Top Performers
            </Typography>
            {summary.topPerformers.map((item, index) => (
              <Box key={item.symbol} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="body2">
                  {index + 1}. {item.symbol}
                </Typography>
                <Chip
                  label={`${item.change >= 0 ? '+' : ''}${item.change.toFixed(2)}%`}
                  size="small"
                  color={item.change >= 0 ? 'success' : 'error'}
                  variant="outlined"
                />
              </Box>
            ))}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Chart legend component
const ChartLegend = ({ data, onItemClick, selectedItems = [] }) => {
  const [expanded, setExpanded] = useState(true);
  
  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="subtitle2">Holdings</Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        <Collapse in={expanded}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {data.map((item) => {
              const isSelected = selectedItems.includes(item.id);
              const change = item.change_percent || 0;
              const isPositive = change >= 0;
              
              return (
                <Chip
                  key={item.id}
                  label={`${item.id} (${item.percentage}%)`}
                  size="small"
                  variant={isSelected ? "filled" : "outlined"}
                  color={isPositive ? "success" : "error"}
                  onClick={() => onItemClick?.(item.id)}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      opacity: 0.8
                    }
                  }}
                />
              );
            })}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Main PortfolioChart component
export const PortfolioChart = ({
  showSummary = true,
  showLegend = true,
  chartType = 'pie', // 'pie', 'donut', 'bar', 'line'
  height = 500,
  enableRealTime = true,
  enablePerformanceOptimization = true,
  onItemClick = null,
  onDataUpdate = null,
  compact = false
}) => {
  const analytics = useAnalytics('PortfolioChart');
  const { mutate } = useSWRConfig();
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: enablePerformanceOptimization,
    enablePreloading: enablePerformanceOptimization,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('PortfolioChart', 'batch_completed', batchInfo);
    }
  });
  
  // Portfolio data
  const { data: portfolio, error, isLoading, mutate: refreshPortfolio } = usePortfolioData({
    detailed: true,
    include_benchmarks: true,
    include_sectors: true
  });
  
  // Real-time market data stream
  const { data: streamData, isConnected: isStreamConnected } = useMarketStream(
    portfolio?.allocations?.map(item => item.symbol) || [],
    {
      autoConnect: enableRealTime,
      enableHeartbeat: true,
      reconnectAttempts: 5
    }
  );
  
  // Chart type state
  const [currentChartType, setCurrentChartType] = useState(chartType);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  
  // Real-time data reconciliation
  useEffect(() => {
    if (streamData && portfolio && enableRealTime) {
      const startTime = performance.now();
      
      try {
        const updated = portfolio.allocations.map(item => {
          const realTimeData = streamData[item.symbol];
          if (realTimeData) {
            return {
              ...item,
              current_price: realTimeData.price || item.current_price,
              change_percent: realTimeData.change || item.change_percent,
              volume: realTimeData.volume || item.volume,
              last_updated: new Date().toISOString()
            };
          }
          return item;
        });
        
        // Update SWR cache without revalidation
        mutate('/mcp/portfolio', { ...portfolio, allocations: updated }, false);
        
        // Track performance
        const duration = performance.now() - startTime;
        trackPerformance('portfolio_realtime_update', duration, 'success');
        
        // Call custom update handler
        onDataUpdate?.(updated, streamData, {
          type: 'realtime_update',
          duration,
          symbolCount: Object.keys(streamData).length
        });
        
        // Analytics tracking
        analytics.trackComponent('PortfolioChart', 'realtime_update', {
          symbolCount: Object.keys(streamData).length,
          duration
        });
        
      } catch (error) {
        const duration = performance.now() - startTime;
        trackPerformance('portfolio_realtime_update', duration, 'error');
        
        analytics.trackComponent('PortfolioChart', 'realtime_update_error', {
          error: error.message,
          duration
        });
      }
    }
  }, [streamData, portfolio, enableRealTime, mutate, trackPerformance, onDataUpdate, analytics]);
  
  // Preload related data when portfolio loads
  useEffect(() => {
    if (portfolio && enablePerformanceOptimization) {
      const symbols = portfolio.allocations.map(item => item.symbol);
      
      // Preload market data, news, and sentiment for portfolio symbols
      performance.preloadData([
        '/market/data',
        '/market/news',
        '/sentiment/overview'
      ], { symbols });
    }
  }, [portfolio, enablePerformanceOptimization, performance]);
  
  // Handle item selection
  const handleItemClick = useCallback((symbol) => {
    setSelectedItems(prev => {
      if (prev.includes(symbol)) {
        return prev.filter(s => s !== symbol);
      } else {
        return [...prev, symbol];
      }
    });
    
    onItemClick?.(symbol);
    
    analytics.trackComponent('PortfolioChart', 'item_clicked', { symbol });
  }, [onItemClick, analytics]);
  
  // Get dynamic colors based on performance
  const getColor = useCallback((symbol) => {
    const allocation = portfolio?.allocations.find(a => a.symbol === symbol);
    if (!allocation) return '#8884d8';
    
    const change = streamData?.[symbol]?.change || allocation.change_percent;
    
    if (change >= 5) return '#4caf50';      // Strong positive
    if (change >= 0) return '#8bc34a';      // Positive
    if (change >= -5) return '#ff9800';     // Slight negative
    return '#f44336';                       // Strong negative
  }, [portfolio, streamData]);
  
  // Transform data for different chart types
  const chartData = useMemo(() => {
    if (!portfolio?.allocations) return [];
    
    return portfolio.allocations.map(item => ({
      id: item.symbol,
      label: item.name,
      value: item.percentage,
      color: getColor(item.symbol),
      change_percent: streamData?.[item.symbol]?.change || item.change_percent,
      current_price: streamData?.[item.symbol]?.price || item.current_price,
      sector: item.sector,
      allocation_value: (item.percentage * portfolio.total_value) / 100
    }));
  }, [portfolio, streamData, getColor]);
  
  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 40, right: 80, bottom: 80, left: 80 },
      innerRadius: currentChartType === 'donut' ? 0.6 : 0,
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
        <EnhancedTooltip
          datum={datum}
          portfolio={portfolio}
          streamData={streamData}
          showDetails={showDetails}
        />
      )
    };
    
    switch (currentChartType) {
      case 'bar':
        return (
          <ResponsiveBar
            data={chartData}
            keys={['value']}
            indexBy="id"
            margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
            padding={0.3}
            colors={({ data }) => data.color}
            tooltip={({ data }) => (
              <EnhancedTooltip
                datum={{ id: data.indexValue, value: data.value }}
                portfolio={portfolio}
                streamData={streamData}
                showDetails={showDetails}
              />
            )}
          />
        );
        
      case 'line':
        return (
          <ResponsiveLine
            data={[{
              id: 'portfolio',
              data: chartData.map(item => ({
                x: item.id,
                y: item.value
              }))
            }]}
            margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
            xScale={{ type: 'point' }}
            yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
            axisTop={null}
            axisRight={null}
            pointSize={10}
            pointColor={{ theme: 'background' }}
            pointBorderWidth={2}
            pointBorderColor={{ from: 'serieColor' }}
            pointLabelYOffset={-12}
            useMesh={true}
            tooltip={({ point }) => (
              <EnhancedTooltip
                datum={{ id: point.data.x, value: point.data.y }}
                portfolio={portfolio}
                streamData={streamData}
                showDetails={showDetails}
              />
            )}
          />
        );
        
      default:
        return <ResponsivePie {...commonProps} />;
    }
  };
  
  // Handle refresh
  const handleRefresh = useCallback(async () => {
    try {
      await refreshPortfolio();
      analytics.trackComponent('PortfolioChart', 'manual_refresh');
    } catch (error) {
      analytics.trackComponent('PortfolioChart', 'refresh_error', { error: error.message });
    }
  }, [refreshPortfolio, analytics]);
  
  // Loading state
  if (isLoading) {
    return <LoadingSkeleton />;
  }
  
  // Error state
  if (error) {
    return (
      <ErrorFallback 
        error={error} 
        onRetry={handleRefresh}
      />
    );
  }
  
  // No data state
  if (!portfolio || !portfolio.allocations) {
    return (
      <Alert severity="info" sx={{ m: 2 }}>
        No portfolio data available
      </Alert>
    );
  }
  
  return (
    <MCPErrorBoundary agent="PortfolioChart">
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
                <Typography variant="h6">Portfolio Allocation</Typography>
                {isStreamConnected && (
                  <Chip
                    label="Live"
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<TrendingUp />}
                  />
                )}
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                {/* Chart type selector */}
                <MuiTooltip title="Chart Type">
                  <IconButton
                    size="small"
                    onClick={() => {
                      const types = ['pie', 'donut', 'bar', 'line'];
                      const currentIndex = types.indexOf(currentChartType);
                      const nextType = types[(currentIndex + 1) % types.length];
                      setCurrentChartType(nextType);
                      analytics.trackComponent('PortfolioChart', 'chart_type_changed', { type: nextType });
                    }}
                  >
                    {currentChartType === 'pie' && <PieChart />}
                    {currentChartType === 'donut' && <PieChart />}
                    {currentChartType === 'bar' && <BarChart />}
                    {currentChartType === 'line' && <ShowChart />}
                  </IconButton>
                </MuiTooltip>
                
                {/* Details toggle */}
                <MuiTooltip title="Toggle Details">
                  <IconButton
                    size="small"
                    onClick={() => setShowDetails(!showDetails)}
                  >
                    <Info />
                  </IconButton>
                </MuiTooltip>
                
                {/* Refresh button */}
                <MuiTooltip title="Refresh Data">
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={isLoading}
                  >
                    <Refresh />
                  </IconButton>
                </MuiTooltip>
              </Box>
            </Box>
            
            {/* Portfolio Summary */}
            {showSummary && !compact && (
              <PortfolioSummary 
                portfolio={portfolio} 
                streamData={streamData} 
              />
            )}
            
            {/* Chart */}
            <Box sx={{ height, position: 'relative' }}>
              {renderChart()}
              
              {/* Performance optimization status */}
              {enablePerformanceOptimization && (
                <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
                  <Chip
                    label={`Queue: ${performance.getQueueStatus().requestQueue.totalPending}`}
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                </Box>
              )}
            </Box>
            
            {/* Chart Legend */}
            {showLegend && !compact && (
              <ChartLegend
                data={chartData}
                onItemClick={handleItemClick}
                selectedItems={selectedItems}
              />
            )}
            
            {/* Performance metrics (development only) */}
            {process.env.NODE_ENV === 'development' && (
              <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Performance: {performance.getPerformanceMetrics().averageResponseTime.toFixed(0)}ms | 
                  Cache Hit Rate: {performance.getPerformanceMetrics().cacheHitRate.toFixed(1)}% | 
                  Real-time: {isStreamConnected ? 'Connected' : 'Disconnected'}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </MCPErrorBoundary>
  );
};

export default PortfolioChart;
