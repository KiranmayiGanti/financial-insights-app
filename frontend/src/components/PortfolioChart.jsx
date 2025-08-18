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
  Paper,
  Button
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

import { PieChart as RechartsPieChart, Pie, Cell, BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useSWRConfig } from 'swr';

import { usePortfolioData } from '../hooks/useMCPData';
import { useMarketStream } from '../hooks/useMarketStream';
import { useMCPContext } from '../contexts/MCPContext';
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
  const [expanded, setExpanded] = useState(false); // Start collapsed by default
  
  return (
    <Card sx={{ mt: 2, maxHeight: expanded ? 'none' : 120 }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="subtitle2">Holdings ({data.length})</Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        <Collapse in={expanded}>
          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 1,
            maxHeight: 200,
            overflowY: 'auto'
          }}>
            {data.map((item) => {
              const isSelected = selectedItems.includes(item.id);
              const change = item.change_percent || 0;
              const isPositive = change >= 0;
              
              return (
                <Chip
                  key={item.id}
                  label={`${item.id} (${item.value.toFixed(1)}%)`}
                  size="small"
                  variant={isSelected ? "filled" : "outlined"}
                  color={isPositive ? "success" : "error"}
                  onClick={() => onItemClick?.(item.id)}
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    height: 24,
                    '&:hover': {
                      opacity: 0.8
                    }
                  }}
                />
              );
            })}
          </Box>
        </Collapse>
        
        {/* Compact view when collapsed */}
        {!expanded && (
          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 0.5,
            maxHeight: 80,
            overflowY: 'auto'
          }}>
            {data.slice(0, 8).map((item) => {
              const change = item.change_percent || 0;
              const isPositive = change >= 0;
              
              return (
                <Chip
                  key={item.id}
                  label={`${item.id}`}
                  size="small"
                  variant="outlined"
                  color={isPositive ? "success" : "error"}
                  onClick={() => onItemClick?.(item.id)}
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.7rem',
                    height: 20,
                    minWidth: 'auto',
                    px: 0.5,
                    '&:hover': {
                      opacity: 0.8
                    }
                  }}
                />
              );
            })}
            {data.length > 8 && (
              <Chip
                label={`+${data.length - 8} more`}
                size="small"
                variant="outlined"
                sx={{
                  fontSize: '0.7rem',
                  height: 20,
                  minWidth: 'auto',
                  px: 0.5
                }}
              />
            )}
          </Box>
        )}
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
  const { mutate } = useSWRConfig();
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: enablePerformanceOptimization,
    enablePreloading: enablePerformanceOptimization,
    onBatchComplete: (batchInfo) => {
      // Analytics tracking removed for compatibility
    }
  });
  
  // Portfolio data
  const { data: portfolio, error, isLoading, mutate: refreshPortfolio } = usePortfolioData({
    detailed: true,
    include_benchmarks: true,
    include_sectors: true
  });

  // Fallback data if the hook fails
  const fallbackPortfolio = {
    total_value: 100000,
    allocations: [
      { symbol: 'AAPL', name: 'Apple Inc.', percentage: 30, current_price: 150, change_percent: 2.5, sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft Corp.', percentage: 25, current_price: 300, change_percent: 1.8, sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', percentage: 20, current_price: 2800, change_percent: -0.5, sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', percentage: 15, current_price: 3200, change_percent: 3.2, sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', percentage: 10, current_price: 800, change_percent: 5.1, sector: 'Automotive' }
    ]
  };

  // Use fallback data if portfolio is null/undefined
  const finalPortfolio = portfolio || fallbackPortfolio;
  
  // Real-time market data stream
  const { data: streamData, isConnected: isStreamConnected } = useMarketStream(
    finalPortfolio?.allocations?.map(item => item.symbol) || [],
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
    if (streamData && finalPortfolio && enableRealTime) {
      const startTime = performance.now();
      
      try {
        const updated = finalPortfolio.allocations.map(item => {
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
        mutate('/mcp/portfolio', { ...finalPortfolio, allocations: updated }, false);
        
        // Track performance
        const duration = performance.now() - startTime;
        trackPerformance('portfolio_realtime_update', duration, 'success');
        
        // Call custom update handler
        onDataUpdate?.(updated, streamData, {
          type: 'realtime_update',
          duration,
          symbolCount: Object.keys(streamData).length
        });
        
        // Analytics tracking removed for compatibility
        
      } catch (error) {
        const duration = performance.now() - startTime;
        trackPerformance('portfolio_realtime_update', duration, 'error');
        
        // Analytics tracking removed for compatibility
      }
    }
  }, [streamData, finalPortfolio, enableRealTime, mutate, trackPerformance, onDataUpdate, analytics]);
  
  // Preload related data when portfolio loads
  useEffect(() => {
    if (finalPortfolio && enablePerformanceOptimization) {
      const symbols = finalPortfolio.allocations.map(item => item.symbol);
      
      // Preload market data, news, and sentiment for portfolio symbols
      performance.preloadData([
        '/market/data',
        '/market/news',
        '/sentiment/overview'
      ], { symbols });
    }
  }, [finalPortfolio, enablePerformanceOptimization, performance]);
  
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
    
    // Analytics tracking removed for compatibility
  }, [onItemClick]);
  
  // Get dynamic colors based on performance
  const getColor = useCallback((symbol) => {
    const allocation = finalPortfolio?.allocations.find(a => a.symbol === symbol);
    if (!allocation) return '#8884d8';
    
    const change = streamData?.[symbol]?.change || allocation.change_percent;
    
    if (change >= 5) return '#4caf50';      // Strong positive
    if (change >= 0) return '#8bc34a';      // Positive
    if (change >= -5) return '#ff9800';     // Slight negative
    return '#f44336';                       // Strong negative
  }, [finalPortfolio, streamData]);
  
  // Transform data for different chart types
  const chartData = useMemo(() => {
    if (!finalPortfolio?.allocations) {
      // Fallback data if no portfolio data is available
      console.log('Using fallback data for chart');
      return [
        { id: 'AAPL', label: 'Apple Inc.', value: 30, color: '#0088FE', change_percent: 2.5, current_price: 150, sector: 'Technology', allocation_value: 30000 },
        { id: 'MSFT', label: 'Microsoft Corp.', value: 25, color: '#00C49F', change_percent: 1.8, current_price: 300, sector: 'Technology', allocation_value: 25000 },
        { id: 'GOOGL', label: 'Alphabet Inc.', value: 20, color: '#FFBB28', change_percent: -0.5, current_price: 2800, sector: 'Technology', allocation_value: 20000 },
        { id: 'AMZN', label: 'Amazon.com Inc.', value: 15, color: '#FF8042', change_percent: 3.2, current_price: 3200, sector: 'Consumer', allocation_value: 15000 },
        { id: 'TSLA', label: 'Tesla Inc.', value: 10, color: '#8884D8', change_percent: 5.1, current_price: 800, sector: 'Automotive', allocation_value: 10000 }
      ];
    }
    
    return finalPortfolio.allocations.map(item => ({
      id: item.symbol,
      label: item.name,
      value: item.percentage,
      color: getColor(item.symbol),
      change_percent: streamData?.[item.symbol]?.change || item.change_percent,
      current_price: streamData?.[item.symbol]?.price || item.current_price,
      sector: item.sector,
      allocation_value: (item.percentage * finalPortfolio.total_value) / 100
    }));
  }, [finalPortfolio, streamData, getColor]);
  
  // Render chart based on type
  const renderChart = () => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B6B'];
    
    // Dynamic height based on chart type - pie/donut charts don't need to be as tall
    const chartHeight = currentChartType === 'pie' || currentChartType === 'donut' ? 300 : 400;
    
    switch (currentChartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <RechartsBarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="id" />
              <YAxis />
              <Tooltip content={({ payload }) => {
                if (payload && payload.length > 0) {
                  const data = payload[0].payload;
                  return (
                    <EnhancedTooltip
                      datum={{ id: data.id, value: data.value }}
                      portfolio={finalPortfolio}
                      streamData={streamData}
                      showDetails={showDetails}
                    />
                  );
                }
                return null;
              }} />
              <Legend />
              <Bar dataKey="value" fill="#8884d8" />
            </RechartsBarChart>
          </ResponsiveContainer>
        );
        
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="id" />
              <YAxis />
              <Tooltip content={({ payload }) => {
                if (payload && payload.length > 0) {
                  const data = payload[0].payload;
                  return (
                    <EnhancedTooltip
                      datum={{ id: data.id, value: data.value }}
                      portfolio={finalPortfolio}
                      streamData={streamData}
                      showDetails={showDetails}
                    />
                  );
                }
                return null;
              }} />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
        
      default: // pie and donut
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent, cx, cy, midAngle, innerRadius, outerRadius }) => {
                  const RADIAN = Math.PI / 180;
                  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                  const x = cx + radius * Math.cos(-midAngle * RADIAN);
                  const y = cy + radius * Math.sin(-midAngle * RADIAN);
                  
                  // Only show labels for segments with >5% allocation to prevent clutter
                  if (percent < 0.05) return null;
                  
                  return (
                    <text 
                      x={x} 
                      y={y} 
                      fill="white" 
                      textAnchor={x > cx ? 'start' : 'end'} 
                      dominantBaseline="central"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {`${(percent * 100).toFixed(0)}%`}
                    </text>
                  );
                }}
                outerRadius={currentChartType === 'donut' ? 80 : 100}
                innerRadius={currentChartType === 'donut' ? 40 : 0}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={({ payload }) => {
                if (payload && payload.length > 0) {
                  const data = payload[0].payload;
                  return (
                    <EnhancedTooltip
                      datum={{ id: data.id, value: data.value }}
                      portfolio={finalPortfolio}
                      streamData={streamData}
                      showDetails={showDetails}
                    />
                  );
                }
                return null;
              }} />
            </PieChart>
          </ResponsiveContainer>
        );
    }
  };
  
  // Handle refresh
  const handleRefresh = useCallback(async () => {
    try {
      console.log('Refreshing portfolio data...');
      await refreshPortfolio();
      console.log('Portfolio data refreshed');
      // Analytics tracking removed for compatibility
    } catch (error) {
      console.error('Error refreshing portfolio:', error);
      // Analytics tracking removed for compatibility
    }
  }, [refreshPortfolio]);
  
  // Loading state - show skeleton but allow chart to render with fallback data
  if (isLoading && !finalPortfolio) {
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

  // Debug information
  console.log('PortfolioChart Debug:', {
    portfolio,
    allocations: finalPortfolio?.allocations,
    chartData,
    isLoading,
    error
  });

  // No data state with better debugging
  if (!finalPortfolio) {
    return (
      <Alert severity="warning" sx={{ m: 2 }}>
        <Typography variant="body1" gutterBottom>
          Portfolio data not loaded
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Status: {isLoading ? 'Loading...' : 'No data received'}
        </Typography>
        <Button 
          size="small" 
          onClick={handleRefresh} 
          sx={{ mt: 1 }}
        >
          Retry
        </Button>
      </Alert>
    );
  }

  if (!finalPortfolio.allocations || finalPortfolio.allocations.length === 0) {
    return (
      <Alert severity="info" sx={{ m: 2 }}>
        <Typography variant="body1" gutterBottom>
          No portfolio allocations available
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Portfolio value: ${finalPortfolio.total_value?.toLocaleString() || 'N/A'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Allocations count: {finalPortfolio.allocations?.length || 0}
        </Typography>
        <Button 
          size="small" 
          onClick={handleRefresh} 
          sx={{ mt: 1 }}
        >
          Refresh
        </Button>
      </Alert>
    );
  }
  
  return (
    <MCPErrorBoundary agent="PortfolioChart">
      <div style={{ height: '100%', overflow: 'hidden' }}>
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexShrink: 0 }}>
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
                {!finalPortfolio?.allocations && (
                  <Chip
                    label="Demo Data"
                    size="small"
                    color="warning"
                    variant="outlined"
                    icon={<Info />}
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
                      // Analytics tracking removed for compatibility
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
              <Box sx={{ flexShrink: 0 }}>
                <PortfolioSummary 
                  portfolio={finalPortfolio} 
                  streamData={streamData} 
                />
              </Box>
            )}

            {/* Data Status and Refresh */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 2, 
              p: 1, 
              bgcolor: 'grey.50', 
              borderRadius: 1,
              flexShrink: 0
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Data Source: {finalPortfolio?.allocations ? 'Portfolio API' : 'Demo Data'}
                </Typography>
                {isLoading && (
                  <Chip label="Loading..." size="small" color="info" />
                )}
              </Box>
              <Button
                variant="outlined"
                size="small"
                onClick={handleRefresh}
                disabled={isLoading}
                startIcon={<Refresh />}
              >
                {isLoading ? 'Refreshing...' : 'Refresh Data'}
              </Button>
            </Box>

            {/* Debug Data Display */}
            <Box sx={{ 
              mb: 2, 
              p: 2, 
              bgcolor: 'yellow.50', 
              borderRadius: 1, 
              border: '1px solid',
              borderColor: 'warning.main',
              flexShrink: 0
            }}>
              <Typography variant="subtitle2" color="warning.dark" gutterBottom>
                🔍 Debug Info (Remove in production)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Portfolio: {finalPortfolio ? '✅ Loaded' : '❌ Not loaded'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Allocations: {finalPortfolio?.allocations ? `${finalPortfolio.allocations.length} items` : '❌ None'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Chart Data: {chartData.length} items
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Loading: {isLoading ? '✅ Yes' : '❌ No'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Error: {error ? '❌ Yes' : '✅ No'}
              </Typography>
              {finalPortfolio?.allocations && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Sample Allocation:
                  </Typography>
                  <pre style={{ fontSize: '10px', overflow: 'auto' }}>
                    {JSON.stringify(finalPortfolio.allocations[0], null, 2)}
                  </pre>
                </Box>
              )}
            </Box>
            
            {/* Chart */}
            <Box sx={{ 
              flex: 1,
              minHeight: 300,
              maxHeight: 500,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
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
              <Box sx={{ flexShrink: 0 }}>
                <ChartLegend
                  data={chartData}
                  onItemClick={handleItemClick}
                  selectedItems={selectedItems}
                />
              </Box>
            )}
            
            {/* Performance metrics (development only) */}
            {process.env.NODE_ENV === 'development' && (
              <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1, flexShrink: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  Performance: {performance.getPerformanceMetrics().averageResponseTime.toFixed(0)}ms | 
                  Cache Hit Rate: {performance.getPerformanceMetrics().cacheHitRate.toFixed(1)}% | 
                  Real-time: {isStreamConnected ? 'Connected' : 'Disconnected'}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </div>
    </MCPErrorBoundary>
  );
};

export default PortfolioChart;
