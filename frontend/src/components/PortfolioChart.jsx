import React, { useEffect, useMemo, useCallback, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  LinearProgress,
  Collapse,
  Paper,
  Grid,
  FormControl,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Divider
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
  ShowChart,
  Timeline,
  DonutLarge,
  ViewModule,
  ViewList
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend
} from 'recharts';

// Enhanced tooltip component
const EnhancedTooltip = ({ active, payload, label, portfolio, streamData, showDetails = false }) => {
  if (!active || !payload || !payload.length) return null;
  
  const data = payload[0].payload;
  const allocation = portfolio?.allocations?.find(a => a.symbol === data.symbol || a.symbol === data.name);
  const realTimeData = streamData?.[allocation?.symbol];
  
  if (!allocation) return null;
  
  const currentPrice = realTimeData?.price || allocation.current_price;
  const changePercent = realTimeData?.change || allocation.change_percent || 0;
  const isPositive = changePercent >= 0;
  
  const allocationValue = (data.value * portfolio.total_value) / 100;
  const previousValue = allocationValue / (1 + changePercent / 100);
  const valueChange = allocationValue - previousValue;
  
  return (
    <Paper
      elevation={8}
      sx={{
        p: 2,
        minWidth: 280,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider'
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
          {allocation.symbol}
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
        {allocation.name || allocation.symbol}
      </Typography>
      
      {/* Allocation Info */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" component="div">
          <strong>Allocation:</strong> {data.value}%
        </Typography>
        <Typography variant="body2" component="div">
          <strong>Value:</strong> ${allocationValue.toLocaleString()}
        </Typography>
      </Box>
      
      {/* Price Info */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="body2" component="div">
          <strong>Current Price:</strong> ${currentPrice?.toFixed(2) || 'N/A'}
        </Typography>
        {realTimeData && (
          <Typography variant="body2" component="div">
            <strong>Change:</strong> ${(currentPrice - allocation.previous_price)?.toFixed(2) || 'N/A'}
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
    if (!portfolio?.allocations) return null;
    
    const totalValue = portfolio.total_value || 1000000; // Default fallback
    const totalChange = portfolio.allocations.reduce((sum, item) => {
      const realTimeData = streamData?.[item.symbol];
      const change = realTimeData?.change || item.change_percent || 0;
      return sum + (change * (item.percentage || 0) / 100);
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
        .sort((a, b) => (b.change || 0) - (a.change || 0))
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
                  label={`${(item.change || 0) >= 0 ? '+' : ''}${(item.change || 0).toFixed(2)}%`}
                  size="small"
                  color={(item.change || 0) >= 0 ? 'success' : 'error'}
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
const ChartLegend = ({ data, onItemClick, selectedItems = [], viewMode = 'chips' }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (viewMode === 'list') {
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
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {data.map((item) => {
                const isSelected = selectedItems.includes(item.symbol || item.name);
                const change = item.change_percent || 0;
                const isPositive = change >= 0;
                
                return (
                  <Paper
                    key={item.symbol || item.name}
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      cursor: 'pointer',
                      border: isSelected ? '2px solid' : '1px solid',
                      borderColor: isSelected ? 'primary.main' : 'divider',
                      bgcolor: isSelected ? 'primary.light' : 'transparent',
                      '&:hover': {
                        bgcolor: isSelected ? 'primary.light' : 'action.hover'
                      }
                    }}
                    onClick={() => onItemClick?.(item.symbol || item.name)}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {item.symbol || item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.percentage || item.value}% • ${((item.percentage || item.value) * 10000).toLocaleString()}
                        </Typography>
                      </Box>
                      <Chip
                        label={`${isPositive ? '+' : ''}${change.toFixed(2)}%`}
                        size="small"
                        color={isPositive ? "success" : "error"}
                        variant="outlined"
                      />
                    </Box>
                  </Paper>
                );
              })}
            </Box>
          </Collapse>
        </CardContent>
      </Card>
    );
  }
  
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
              const isSelected = selectedItems.includes(item.symbol || item.name);
              const change = item.change_percent || 0;
              const isPositive = change >= 0;
              
              return (
                <Chip
                  key={item.symbol || item.name}
                  label={`${item.symbol || item.name} (${item.percentage || item.value}%)`}
                  size="small"
                  variant={isSelected ? "filled" : "outlined"}
                  color={isPositive ? "success" : "error"}
                  onClick={() => onItemClick?.(item.symbol || item.name)}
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

// Chart type selector component
const ChartTypeSelector = ({ chartType, onChartTypeChange, viewMode, onViewModeChange }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
    <FormControl size="small" sx={{ minWidth: 120 }}>
      <Typography variant="caption" color="text.secondary" gutterBottom>
        Chart Type
      </Typography>
      <Select
        value={chartType}
        onChange={(e) => onChartTypeChange(e.target.value)}
        size="small"
      >
        <MenuItem value="pie">Pie Chart</MenuItem>
        <MenuItem value="donut">Donut Chart</MenuItem>
        <MenuItem value="bar">Bar Chart</MenuItem>
        <MenuItem value="area">Area Chart</MenuItem>
        <MenuItem value="line">Line Chart</MenuItem>
      </Select>
    </FormControl>
    
    <Box>
      <Typography variant="caption" color="text.secondary" gutterBottom>
        View Mode
      </Typography>
      <ToggleButtonGroup
        value={viewMode}
        exclusive
        onChange={(e, newMode) => newMode && onViewModeChange(newMode)}
        size="small"
      >
        <ToggleButton value="chips">
          <ViewModule />
        </ToggleButton>
        <ToggleButton value="list">
          <ViewList />
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  </Box>
);

// Main PortfolioChart component
export const PortfolioChart = ({
  showSummary = true,
  showLegend = true,
  chartType = 'pie',
  height = 500,
  enableRealTime = true,
  enablePerformanceOptimization = true,
  onItemClick = null,
  onDataUpdate = null,
  compact = false
}) => {
  const [currentChartType, setCurrentChartType] = useState(chartType);
  const [viewMode, setViewMode] = useState('chips');
  const [selectedItems, setSelectedItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Mock data for demonstration - replace with real data
  const mockPortfolio = useMemo(() => ({
    total_value: 1250000,
    allocations: [
      { symbol: 'AAPL', name: 'Apple Inc.', percentage: 25, current_price: 175.50, change_percent: 2.5, sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft Corp.', percentage: 20, current_price: 380.25, change_percent: 1.8, sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', percentage: 15, current_price: 140.75, change_percent: -0.5, sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', percentage: 12, current_price: 145.30, change_percent: 3.2, sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', percentage: 10, current_price: 245.80, change_percent: -1.2, sector: 'Automotive' },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', percentage: 8, current_price: 485.90, change_percent: 5.8, sector: 'Technology' },
      { symbol: 'CASH', name: 'Cash & Equivalents', percentage: 10, current_price: 1.00, change_percent: 0.0, sector: 'Cash' }
    ]
  }), []);
  
  const chartData = useMemo(() => {
    return mockPortfolio.allocations.map(item => ({
      name: item.symbol,
      value: item.percentage,
      symbol: item.symbol,
      change_percent: item.change_percent,
      sector: item.sector
    }));
  }, [mockPortfolio]);
  
  const colors = ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#795548'];
  
  const handleItemClick = useCallback((symbol) => {
    setSelectedItems(prev => 
      prev.includes(symbol) 
        ? prev.filter(item => item !== symbol)
        : [...prev, symbol]
    );
    onItemClick?.(symbol);
  }, [onItemClick]);
  
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      height: height - 100,
      margin: { top: 20, right: 20, bottom: 20, left: 20 }
    };
    
    switch (currentChartType) {
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height - 100}>
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <RechartsTooltip content={<EnhancedTooltip portfolio={mockPortfolio} />} />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
        
      case 'donut':
        return (
          <ResponsiveContainer width="100%" height={height - 100}>
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <RechartsTooltip content={<EnhancedTooltip portfolio={mockPortfolio} />} />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
        
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height - 100}>
            <RechartsBarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip content={<EnhancedTooltip portfolio={mockPortfolio} />} />
              <Bar dataKey="value" fill="#8884d8">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </RechartsBarChart>
          </ResponsiveContainer>
        );
        
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height - 100}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip content={<EnhancedTooltip portfolio={mockPortfolio} />} />
              <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" />
            </AreaChart>
          </ResponsiveContainer>
        );
        
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height - 100}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip content={<EnhancedTooltip portfolio={mockPortfolio} />} />
              <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
        
      default:
        return <div>Unsupported chart type</div>;
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PieChart color="primary" />
              <Typography variant="h6">Portfolio Allocation</Typography>
            </Box>
            <IconButton size="small" onClick={() => setIsLoading(!isLoading)}>
              <Refresh />
            </IconButton>
          </Box>
          
          {/* Chart Type Selector */}
          <ChartTypeSelector
            chartType={currentChartType}
            onChartTypeChange={setCurrentChartType}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />
          
          {/* Portfolio Summary */}
          {showSummary && <PortfolioSummary portfolio={mockPortfolio} />}
          
          {/* Chart */}
          <Box sx={{ height: height - 100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {isLoading ? <LoadingSkeleton /> : renderChart()}
          </Box>
          
          {/* Chart Legend */}
          {showLegend && (
            <ChartLegend
              data={mockPortfolio.allocations}
              onItemClick={handleItemClick}
              selectedItems={selectedItems}
              viewMode={viewMode}
            />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PortfolioChart;
