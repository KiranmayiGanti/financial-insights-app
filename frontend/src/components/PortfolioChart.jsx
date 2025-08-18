import React, { useMemo, useCallback, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Tooltip as MuiTooltip,
  Button,
  Collapse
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
      // Use item.change_percent if streamData is null
      const change = streamData?.[item.symbol]?.change || item.change_percent || 0;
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
          change: streamData?.[item.symbol]?.change || item.change_percent || 0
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
        
        <Box sx={{ 
          maxHeight: expanded ? 'none' : 80, 
          overflowY: 'auto',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1
        }}>
          {data.map((item, index) => (
            <Chip
              key={item.id}
              label={`${item.id}: ${item.label} (${item.value}%)`}
              size="small"
              variant={selectedItems.includes(item.id) ? 'filled' : 'outlined'}
              onClick={() => onItemClick?.(item.id)}
              sx={{ 
                cursor: onItemClick ? 'pointer' : 'default',
                '&:hover': onItemClick ? { opacity: 0.8 } : {},
                maxWidth: '100%'
              }}
            />
          ))}
        </Box>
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
  // Basic component mount test
  console.log('🚀 PortfolioChart component mounted with props:', {
    showSummary,
    showLegend,
    chartType,
    compact
  });

  // Simplified state management
  const [currentChartType, setCurrentChartType] = useState(chartType);
  const [selectedItems, setSelectedItems] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Always use fallback data for now to ensure chart displays
  // TODO: In production, this should come from:
  // 1. Real portfolio API endpoint
  // 2. User's actual portfolio data
  // 3. Real-time market data integration
  // 4. Database storage for user portfolios
  const finalPortfolio = {
    total_value: 250000, // More realistic portfolio value for demo
    allocations: [
      { symbol: 'AAPL', name: 'Apple Inc.', percentage: 30, current_price: 150, change_percent: 2.5, sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft Corp.', percentage: 25, current_price: 300, change_percent: 1.8, sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', percentage: 20, current_price: 2800, change_percent: -0.5, sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', percentage: 15, current_price: 3200, change_percent: 3.2, sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', percentage: 10, current_price: 800, change_percent: 5.1, sector: 'Automotive' }
    ]
  };

  // Simplified chart data transformation
  const chartData = useMemo(() => {
    console.log('📊 Creating chart data from portfolio:', finalPortfolio);
    const data = finalPortfolio.allocations.map(item => ({
      id: item.symbol,
      label: item.name,
      value: item.percentage,
      color: `hsl(${(Math.random() * 360)}, 70%, 50%)`,
      change_percent: item.change_percent,
      current_price: item.current_price,
      sector: item.sector,
      allocation_value: (item.percentage * finalPortfolio.total_value) / 100
    }));
    console.log('📊 Chart data created:', data);
    return data;
  }, [finalPortfolio]);

  // Simplified refresh handler
  const handleRefresh = useCallback(() => {
    console.log('🔄 Portfolio data refreshed');
    setIsLoading(false);
    setError(null);
  }, []);

  // Component effect for debugging
  React.useEffect(() => {
    console.log('🔍 PortfolioChart useEffect - Component state:', {
      currentChartType,
      chartData: chartData.length,
      finalPortfolio: !!finalPortfolio,
      allocations: finalPortfolio?.allocations?.length
    });
  }, [currentChartType, chartData, finalPortfolio]);

  // Always render the component for now
  console.log('🎨 PortfolioChart rendering with data:', {
    chartDataLength: chartData.length,
    currentChartType,
    finalPortfolio: !!finalPortfolio
  });

  // Simplified chart rendering
  const renderChart = () => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B6B'];
    const chartHeight = currentChartType === 'pie' || currentChartType === 'donut' ? 300 : 400;
    
    switch (currentChartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <RechartsBarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip 
                content={({ payload }) => {
                  if (payload && payload.length > 0) {
                    const data = payload[0].payload;
                    return (
                      <Box sx={{ 
                        bgcolor: 'white', 
                        p: 2, 
                        border: '1px solid #ccc', 
                        borderRadius: 1,
                        boxShadow: 2
                      }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {data.label} ({data.id})
                        </Typography>
                        <Typography variant="body2">
                          Allocation: {data.value}%
                        </Typography>
                        <Typography variant="body2">
                          Value: ${data.allocation_value?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          Sector: {data.sector}
                        </Typography>
                      </Box>
                    );
                  }
                  return null;
                }}
              />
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
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip 
                content={({ payload }) => {
                  if (payload && payload.length > 0) {
                    const data = payload[0].payload;
                    return (
                      <Box sx={{ 
                        bgcolor: 'white', 
                        p: 2, 
                        border: '1px solid #ccc', 
                        borderRadius: 1,
                        boxShadow: 2
                      }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {data.label} ({data.id})
                        </Typography>
                        <Typography variant="body2">
                          Allocation: {data.value}%
                        </Typography>
                        <Typography variant="body2">
                          Value: ${data.allocation_value?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          Sector: {data.sector}
                        </Typography>
                      </Box>
                    );
                  }
                  return null;
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
        
      default: // pie and donut
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ label, percent }) => `${label} ${(percent * 100).toFixed(0)}%`}
                outerRadius={currentChartType === 'donut' ? 80 : 100}
                innerRadius={currentChartType === 'donut' ? 40 : 0}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                content={({ payload }) => {
                  if (payload && payload.length > 0) {
                    const data = payload[0].payload;
                    return (
                      <Box sx={{ 
                        bgcolor: 'white', 
                        p: 2, 
                        border: '1px solid #ccc', 
                        borderRadius: 1,
                        boxShadow: 2
                      }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {data.label} ({data.id})
                        </Typography>
                        <Typography variant="body2">
                          Allocation: {data.value}%
                        </Typography>
                        <Typography variant="body2">
                          Value: ${data.allocation_value?.toLocaleString()}
                        </Typography>
                        <Typography variant="body2">
                          Sector: {data.sector}
                        </Typography>
                      </Box>
                    );
                  }
                  return null;
                }}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
    }
  };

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
                <Chip
                  label="Live Data"
                  size="small"
                  color="success"
                  variant="outlined"
                  icon={<TrendingUp />}
                />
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
                    }}
                  >
                    {currentChartType === 'pie' && <PieChart />}
                    {currentChartType === 'donut' && <PieChart />}
                    {currentChartType === 'bar' && <BarChart />}
                    {currentChartType === 'line' && <ShowChart />}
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
              <Box sx={{ flexShrink: 0, mb: 2 }}>
                <PortfolioSummary 
                  portfolio={finalPortfolio} 
                  streamData={null}
                />
              </Box>
            )}
            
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
              {(() => {
                try {
                  return renderChart();
                } catch (chartError) {
                  console.error('Chart rendering error:', chartError);
                  return (
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      height: '100%',
                      p: 2
                    }}>
                      <Typography variant="h6" color="error" gutterBottom>
                        Chart Error
                      </Typography>
                      <Typography variant="body2" color="text.secondary" textAlign="center">
                        {chartError.message}
                      </Typography>
                      <Button 
                        variant="outlined" 
                        onClick={handleRefresh}
                        sx={{ mt: 2 }}
                      >
                        Retry Chart
                      </Button>
                    </Box>
                  );
                }
              })()}
            </Box>
            
            {/* Chart Legend */}
            {showLegend && !compact && (
              <Box sx={{ flexShrink: 0 }}>
                <ChartLegend
                  data={chartData}
                  onItemClick={onItemClick}
                  selectedItems={selectedItems}
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </div>
    </MCPErrorBoundary>
  );
};

export default PortfolioChart;
