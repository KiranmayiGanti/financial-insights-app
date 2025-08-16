import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Grid,
  Button,
  Tabs,
  Tab,
  Chip,
  Alert,
  LinearProgress,
  IconButton,
  Tooltip,
  FormControl,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Slider,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Collapse
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Analytics,
  BarChart,
  PieChart,
  Timeline,
  Refresh,
  PlayArrow,
  Pause,
  Stop,
  Download,
  Fullscreen,
  ZoomIn,
  ZoomOut,
  Settings,
  Info,
  Warning,
  CheckCircle,
  Error,
  Visibility,
  VisibilityOff,
  AutoGraph,
  ShowChart,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
  Speed,
  Memory,
  NetworkCheck,
  Assessment,
  Insights,
  Psychology,
  Science,
  Engineering,
  Build,
  Code,
  BugReport,
  Report,
  Notifications,
  NotificationsActive,
  NotificationsOff,
  Search,
  DataUsage,
  Storage,
  Cached,
  Queue,
  Work,
  Schedule,
  Timer,
  FlashOn,
  Security,
  Shield,
  Help
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Mock data for demonstration
const MOCK_DATA = {
  portfolio: {
    performance: [
      { date: '2024-01', value: 100000, change: 0 },
      { date: '2024-02', value: 105000, change: 5.0 },
      { date: '2024-03', value: 112000, change: 6.7 },
      { date: '2024-04', value: 108000, change: -3.6 },
      { date: '2024-05', value: 115000, change: 6.5 },
      { date: '2024-06', value: 122000, change: 6.1 },
      { date: '2024-07', value: 118000, change: -3.3 },
      { date: '2024-08', value: 125000, change: 5.9 }
    ],
    allocation: [
      { asset: 'Stocks', percentage: 45, value: 56250, color: '#2196F3' },
      { asset: 'Bonds', percentage: 25, value: 31250, color: '#4CAF50' },
      { asset: 'ETFs', percentage: 20, value: 25000, color: '#FF9800' },
      { asset: 'Cash', percentage: 10, value: 12500, color: '#9C27B0' }
    ],
    sectors: [
      { sector: 'Technology', weight: 35, performance: 12.5, momentum: 'bullish' },
      { sector: 'Healthcare', weight: 20, performance: 8.2, momentum: 'neutral' },
      { sector: 'Financial', weight: 18, performance: 5.8, momentum: 'bullish' },
      { sector: 'Energy', weight: 12, performance: -2.1, momentum: 'bearish' },
      { sector: 'Consumer', weight: 15, performance: 6.3, momentum: 'neutral' }
    ]
  },
  market: {
    indices: [
      { name: 'S&P 500', value: 4567.89, change: 12.34, changePercent: 0.27, trend: 'up' },
      { name: 'NASDAQ', value: 14234.56, change: 45.67, changePercent: 0.32, trend: 'up' },
      { name: 'DOW', value: 34567.89, change: 89.12, changePercent: 0.26, trend: 'up' },
      { name: 'Russell 2000', value: 1890.45, change: -5.67, changePercent: -0.30, trend: 'down' }
    ],
    volatility: [
      { date: '2024-01', vix: 18.5, realized: 15.2 },
      { date: '2024-02', vix: 22.1, realized: 19.8 },
      { date: '2024-03', vix: 25.8, realized: 23.4 },
      { date: '2024-04', vix: 19.2, realized: 17.6 },
      { date: '2024-05', vix: 16.8, realized: 14.9 },
      { date: '2024-06', vix: 21.4, realized: 19.2 },
      { date: '2024-07', vix: 24.6, realized: 22.1 },
      { date: '2024-08', vix: 18.9, realized: 16.8 }
    ]
  },
  analytics: {
    riskMetrics: {
      sharpeRatio: 1.85,
      sortinoRatio: 2.12,
      maxDrawdown: -8.5,
      volatility: 12.3,
      beta: 0.95,
      alpha: 2.8
    },
    performanceMetrics: {
      totalReturn: 25.0,
      annualizedReturn: 8.2,
      monthlyReturn: 0.68,
      dailyReturn: 0.023,
      winRate: 0.68,
      profitFactor: 1.85
    }
  }
};

// Chart configuration
const CHART_CONFIG = {
  colors: {
    primary: '#2196F3',
    secondary: '#4CAF50',
    accent: '#FF9800',
    warning: '#FF5722',
    success: '#4CAF50',
    info: '#00BCD4'
  },
  animations: {
    duration: 0.8,
    easing: 'ease-out'
  },
  responsive: {
    breakpoints: {
      mobile: 600,
      tablet: 960,
      desktop: 1200
    }
  }
};

// Performance metrics component
const PerformanceMetrics = ({ data }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Safety check for data structure
  if (!data?.analytics?.performanceMetrics || !data?.analytics?.riskMetrics) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Performance Metrics</Typography>
          <Alert severity="warning">
            Performance data is not available at the moment.
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  const metrics = data.analytics.performanceMetrics;
  const riskMetrics = data.analytics.riskMetrics;
  
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Performance Metrics</Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </Box>
        
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {metrics.totalReturn?.toFixed(1) || 'N/A'}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total Return
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {metrics.annualizedReturn?.toFixed(1) || 'N/A'}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Annualized
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info">
                {metrics.winRate ? (metrics.winRate * 100).toFixed(1) : 'N/A'}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Win Rate
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning">
                {riskMetrics.maxDrawdown?.toFixed(1) || 'N/A'}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Max Drawdown
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Risk Metrics
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Sharpe Ratio:</strong> {riskMetrics.sharpeRatio?.toFixed(2) || 'N/A'}
                </Typography>
              </Grid>
              
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Sortino Ratio:</strong> {riskMetrics.sortinoRatio?.toFixed(2) || 'N/A'}
                </Typography>
              </Grid>
              
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Volatility:</strong> {riskMetrics.volatility?.toFixed(1) || 'N/A'}%
                </Typography>
              </Grid>
              
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Beta:</strong> {riskMetrics.beta?.toFixed(2) || 'N/A'}
                </Typography>
              </Grid>
              
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Alpha:</strong> {riskMetrics.alpha?.toFixed(1) || 'N/A'}%
                </Typography>
              </Grid>
              
              <Grid item xs={6} sm={4}>
                <Typography variant="body2" gutterBottom>
                  <strong>Profit Factor:</strong> {metrics.profitFactor?.toFixed(2) || 'N/A'}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Portfolio allocation chart component
const PortfolioAllocation = ({ data }) => {
  const [selectedAsset, setSelectedAsset] = useState(null);
  
  // Safety check for data structure
  if (!data?.portfolio?.allocation || !Array.isArray(data.portfolio.allocation)) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Portfolio Allocation</Typography>
          <Alert severity="warning">
            Portfolio allocation data is not available.
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  const totalValue = data.portfolio.allocation.reduce((sum, asset) => sum + (asset.value || 0), 0);
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Portfolio Allocation
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h4" color="text.secondary">
                📊 Chart Placeholder
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <List dense>
              {data.portfolio.allocation.map((asset, index) => (
                <ListItem 
                  key={asset.asset}
                  button
                  onClick={() => setSelectedAsset(selectedAsset === asset ? null : asset)}
                  sx={{ 
                    border: `2px solid ${selectedAsset === asset ? asset.color : 'transparent'}`,
                    borderRadius: 1,
                    mb: 1
                  }}
                >
                  <ListItemIcon>
                    <Box 
                      sx={{ 
                        width: 16, 
                        height: 16, 
                        borderRadius: '50%', 
                        bgcolor: asset.color 
                      }} 
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={asset.asset || 'Unknown Asset'}
                    secondary={`${asset.percentage || 0}% • $${(asset.value || 0).toLocaleString()}`}
                  />
                  <Chip 
                    label={`${(((asset.value || 0) / totalValue) * 100).toFixed(1)}%`}
                    size="small"
                    variant="outlined"
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
        </Grid>
        
        {selectedAsset && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>{selectedAsset.asset}:</strong> {selectedAsset.percentage}% of portfolio, 
              valued at ${selectedAsset.value.toLocaleString()}
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

// Market indices component
const MarketIndices = ({ data }) => {
  // Safety check for data structure
  if (!data?.market?.indices || !Array.isArray(data.market.indices)) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Market Indices</Typography>
          <Alert severity="warning">
            Market indices data is not available.
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp color="success" />;
      case 'down': return <TrendingDown color="error" />;
      default: return <TrendingFlat color="warning" />;
    }
  };
  
  const getChangeColor = (change) => {
    return change >= 0 ? 'success.main' : 'error.main';
  };
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Market Indices
        </Typography>
        
        <Grid container spacing={2}>
          {data.market.indices.map((index) => (
            <Grid item xs={12} sm={6} key={index.name}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {index.name || 'Unknown Index'}
                    </Typography>
                    <Typography variant="h6">
                      {(index.value || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: 'right' }}>
                    {getTrendIcon(index.trend)}
                    <Typography variant="body2" color={getChangeColor(index.change || 0)}>
                      {(index.change || 0) >= 0 ? '+' : ''}{(index.change || 0).toFixed(2)}
                    </Typography>
                    <Typography variant="caption" color={getChangeColor(index.changePercent || 0)}>
                      {(index.changePercent || 0) >= 0 ? '+' : ''}{(index.changePercent || 0).toFixed(2)}%
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

// Sector performance component
const SectorPerformance = ({ data }) => {
  const [sortBy, setSortBy] = useState('weight');
  
  // Safety check for data structure
  if (!data?.portfolio?.sectors || !Array.isArray(data.portfolio.sectors)) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Sector Performance</Typography>
          <Alert severity="warning">
            Sector performance data is not available.
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  const sortedSectors = useMemo(() => {
    return [...data.portfolio.sectors].sort((a, b) => {
      switch (sortBy) {
        case 'weight': return b.weight - a.weight;
        case 'performance': return b.performance - a.performance;
        case 'momentum': return a.momentum.localeCompare(b.momentum);
        default: return 0;
      }
    });
  }, [data.portfolio.sectors, sortBy]);
  
  const getMomentumColor = (momentum) => {
    switch (momentum) {
      case 'bullish': return 'success.main';
      case 'bearish': return 'error.main';
      default: return 'warning.main';
    }
  };
  
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Sector Performance</Typography>
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="weight">By Weight</MenuItem>
              <MenuItem value="performance">By Performance</MenuItem>
              <MenuItem value="momentum">By Momentum</MenuItem>
            </Select>
          </FormControl>
        </Box>
        
        <Grid container spacing={2}>
          {sortedSectors.map((sector) => (
            <Grid item xs={12} sm={6} md={4} key={sector.sector}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  {sector.sector}
                </Typography>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Weight: {sector.weight}%
                  </Typography>
                  <Chip
                    label={sector.momentum}
                    size="small"
                    color={sector.momentum === 'bullish' ? 'success' : sector.momentum === 'bearish' ? 'error' : 'warning'}
                    variant="outlined"
                  />
                </Box>
                
                <Typography variant="h6" color={sector.performance >= 0 ? 'success.main' : 'error.main'}>
                  {sector.performance >= 0 ? '+' : ''}{sector.performance.toFixed(1)}%
                </Typography>
                
                <LinearProgress
                  variant="determinate"
                  value={sector.weight}
                  sx={{ 
                    mt: 1,
                    height: 4,
                    borderRadius: 2,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: getMomentumColor(sector.momentum)
                    }
                  }}
                />
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

// Main AdvancedAnalytics component
export default function AdvancedAnalytics({ data = MOCK_DATA }) {
  // Safety check for data structure
  if (!data || typeof data !== 'object') {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>
            Data Error
          </Typography>
          <Typography variant="body2">
            Invalid or missing data provided to AdvancedAnalytics component.
          </Typography>
        </Alert>
      </Box>
    );
  }

  const [activeTab, setActiveTab] = useState(0);
  const [isRealTime, setIsRealTime] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [chartType, setChartType] = useState('line');
  const [timeRange, setTimeRange] = useState('1Y');
  
  // Real-time data simulation
  useEffect(() => {
    if (!isRealTime) return;
    
    const interval = setInterval(() => {
      // Simulate real-time data updates
      console.log('Updating real-time analytics data...');
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [isRealTime, refreshInterval]);
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  const tabs = [
    { label: 'Performance', icon: <TrendingUp />, component: <PerformanceMetrics data={data} /> },
    { label: 'Allocation', icon: <PieChartIcon />, component: <PortfolioAllocation data={data} /> },
    { label: 'Market', icon: <BarChart />, component: <MarketIndices data={data} /> },
    { label: 'Sectors', icon: <ShowChart />, component: <SectorPerformance data={data} /> }
  ];
  
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Advanced Analytics Dashboard
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <FormControlLabel
            control={
              <Switch
                checked={isRealTime}
                onChange={(e) => setIsRealTime(e.target.checked)}
              />
            }
            label="Real-time"
          />
          
          <Button
            variant="outlined"
            size="small"
            startIcon={<Settings />}
          >
            Settings
          </Button>
          
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download />}
          >
            Export
          </Button>
        </Box>
      </Box>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive financial analytics with real-time data visualization, performance metrics, 
        and advanced charting capabilities for portfolio analysis and market insights.
      </Typography>
      
      {/* Chart Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <Typography variant="body2" gutterBottom>
                  Chart Type
                </Typography>
                <Select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                >
                  <MenuItem value="line">Line Chart</MenuItem>
                  <MenuItem value="bar">Bar Chart</MenuItem>
                  <MenuItem value="candlestick">Candlestick</MenuItem>
                  <MenuItem value="pie">Pie Chart</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <Typography variant="body2" gutterBottom>
                  Time Range
                </Typography>
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <MenuItem value="1D">1 Day</MenuItem>
                  <MenuItem value="1W">1 Week</MenuItem>
                  <MenuItem value="1M">1 Month</MenuItem>
                  <MenuItem value="3M">3 Months</MenuItem>
                  <MenuItem value="1Y">1 Year</MenuItem>
                  <MenuItem value="5Y">5 Years</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <Typography variant="body2" gutterBottom>
                Refresh: {refreshInterval / 1000}s
              </Typography>
              <Slider
                value={refreshInterval}
                onChange={(e, value) => setRefreshInterval(value)}
                min={1000}
                max={30000}
                step={1000}
                disabled={!isRealTime}
              />
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <Button
                variant="contained"
                fullWidth
                startIcon={isRealTime ? <Pause /> : <PlayArrow />}
                onClick={() => setIsRealTime(!isRealTime)}
              >
                {isRealTime ? 'Pause' : 'Start'} Live
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Analytics Tabs */}
      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            {tabs.map((tab, index) => (
              <Tab 
                key={tab.label}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
              />
            ))}
          </Tabs>
          
          <Box sx={{ minHeight: 400 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {tabs[activeTab].component}
              </motion.div>
            </AnimatePresence>
          </Box>
        </CardContent>
      </Card>
      
      {/* Status Indicators */}
      <Box sx={{ mt: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Alert severity="info" icon={<DataUsage />}>
              <Typography variant="body2">
                <strong>Data Source:</strong> Real-time market feeds and portfolio data
              </Typography>
            </Alert>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Alert severity="success" icon={<CheckCircle />}>
              <Typography variant="body2">
                <strong>Status:</strong> All systems operational
              </Typography>
            </Alert>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Alert severity="warning" icon={<Info />}>
              <Typography variant="body2">
                <strong>Updates:</strong> Data refreshes every {refreshInterval / 1000} seconds
              </Typography>
            </Alert>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
