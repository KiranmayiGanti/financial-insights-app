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
  PieChart as PieChartIcon,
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
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, 
  BarChart as RechartsBarChart, Bar, AreaChart, Area 
} from 'recharts';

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
      { name: 'Technology', value: 45, color: '#8884d8' },
      { name: 'Healthcare', value: 25, color: '#82ca9d' },
      { name: 'Financial', value: 20, color: '#ffc658' },
      { name: 'Consumer', value: 10, color: '#ff7300' }
    ]
  },
  analytics: {
    performanceMetrics: {
      totalReturn: 25.0,
      annualizedReturn: 12.5,
      winRate: 0.68,
      sharpeRatio: 1.2,
      sortinoRatio: 1.8,
      volatility: 15.2
    },
    riskMetrics: {
      maxDrawdown: -8.5,
      sharpeRatio: 1.2,
      sortinoRatio: 1.8,
      volatility: 15.2,
      beta: 1.1,
      alpha: 2.3
    }
  }
};

// Chart data for different chart types
const CHART_DATA = {
  performance: [
    { date: 'Jan', value: 100000, change: 0, volume: 1000 },
    { date: 'Feb', value: 105000, change: 5.0, volume: 1200 },
    { date: 'Mar', value: 112000, change: 6.7, volume: 1100 },
    { date: 'Apr', value: 108000, change: -3.6, volume: 900 },
    { date: 'May', value: 115000, change: 6.5, volume: 1300 },
    { date: 'Jun', value: 122000, change: 6.1, volume: 1400 },
    { date: 'Jul', value: 118000, change: -3.3, volume: 800 },
    { date: 'Aug', value: 125000, change: 5.9, volume: 1500 }
  ],
  allocation: [
    { name: 'Technology', value: 45, color: '#8884d8' },
    { name: 'Healthcare', value: 25, color: '#82ca9d' },
    { name: 'Financial', value: 20, color: '#ffc658' },
    { name: 'Consumer', value: 10, color: '#ff7300' }
  ],
  market: [
    { index: 'S&P 500', value: 4850, change: 2.1, volume: 2500000, color: '#8884d8' },
    { index: 'NASDAQ', value: 15200, change: 3.2, volume: 1800000, color: '#82ca9d' },
    { index: 'DOW', value: 38500, change: 1.8, volume: 3200000, color: '#ffc658' },
    { index: 'Russell', value: 2100, change: 2.5, volume: 900000, color: '#ff7300' }
  ],
  sectors: [
    { sector: 'Technology', performance: 8.5, weight: 25, momentum: 0.8, color: '#8884d8' },
    { sector: 'Healthcare', performance: 4.2, weight: 15, momentum: 0.6, color: '#82ca9d' },
    { sector: 'Financial', performance: 2.8, weight: 20, momentum: 0.4, color: '#ffc658' },
    { sector: 'Consumer', performance: 6.1, weight: 18, momentum: 0.7, color: '#ff7300' },
    { sector: 'Energy', performance: -1.2, weight: 12, momentum: -0.3, color: '#ff6b6b' },
    { sector: 'Materials', performance: 3.4, weight: 10, momentum: 0.5, color: '#4ecdc4' }
  ]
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
const PerformanceMetrics = ({ data, chartType }) => {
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
            </Grid>
          </Box>
        </Collapse>

        {/* Chart Visualization */}
        <Box sx={{ mt: 3, height: 300 }}>
          <Typography variant="subtitle1" gutterBottom align="center">
            Portfolio Performance - {chartType.charAt(0).toUpperCase() + chartType.slice(1)} View
          </Typography>
          
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' && (
              <LineChart data={CHART_DATA.performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            )}
            
            {chartType === 'bar' && (
              <RechartsBarChart data={CHART_DATA.performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="value" fill="#82ca9d" />
              </RechartsBarChart>
            )}
            
            {chartType === 'candlestick' && (
              <LineChart data={CHART_DATA.performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="value" stroke="#ffc658" strokeWidth={3} />
                <Area dataKey="volume" fill="#ff7300" fillOpacity={0.3} />
              </LineChart>
            )}
            
            {chartType === 'pie' && (
              <PieChart>
                <RechartsTooltip />
                <Pie 
                  data={CHART_DATA.allocation} 
                  dataKey="value" 
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {CHART_DATA.allocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            )}
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

// Portfolio allocation component
const PortfolioAllocation = ({ data, chartType }) => {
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
            <Box sx={{ height: 300 }}>
              <Typography variant="subtitle1" gutterBottom align="center">
                Allocation - {chartType.charAt(0).toUpperCase() + chartType.slice(1)} View
              </Typography>
              
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'pie' && (
                  <PieChart>
                    <RechartsTooltip />
                    <Pie 
                      data={data.portfolio.allocation} 
                      dataKey="value" 
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      label
                    >
                      {data.portfolio.allocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                )}
                
                {chartType === 'bar' && (
                  <RechartsBarChart data={data.portfolio.allocation}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </RechartsBarChart>
                )}
                
                {chartType === 'line' && (
                  <LineChart data={data.portfolio.allocation}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="value" stroke="#82ca9d" strokeWidth={2} />
                  </LineChart>
                )}
                
                {chartType === 'candlestick' && (
                  <RechartsBarChart data={data.portfolio.allocation}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#ffc658" />
                  </RechartsBarChart>
                )}
              </ResponsiveContainer>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <List dense>
              {data.portfolio.allocation.map((asset, index) => (
                <ListItem 
                  key={asset.name}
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
                    primary={asset.name || 'Unknown Asset'}
                    secondary={`${asset.value || 0}%`}
                  />
                  <Chip 
                    label={`${(asset.value || 0)}%`}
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
              <strong>{selectedAsset.name}:</strong> {selectedAsset.value}% of portfolio
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

// Market indices component
const MarketIndices = ({ data, chartType }) => {
  // Safety check for data structure
  if (!data?.market || !Array.isArray(data.market)) {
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
          {data.market.map((index) => (
            <Grid item xs={12} sm={6} key={index.index}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {index.index || 'Unknown Index'}
                    </Typography>
                    <Typography variant="h6">
                      {(index.value || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: 'right' }}>
                    {getTrendIcon(index.change >= 0 ? 'up' : 'down')}
                    <Typography variant="body2" color={getChangeColor(index.change || 0)}>
                      {(index.change || 0) >= 0 ? '+' : ''}{(index.change || 0).toFixed(2)}%
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Volume: {(index.volume || 0).toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Chart Visualization */}
        <Box sx={{ mt: 3, height: 300 }}>
          <Typography variant="subtitle1" gutterBottom align="center">
            Market Indices - {chartType.charAt(0).toUpperCase() + chartType.slice(1)} View
          </Typography>
          
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' && (
              <RechartsBarChart data={CHART_DATA.market}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </RechartsBarChart>
            )}
            
            {chartType === 'line' && (
              <LineChart data={CHART_DATA.market}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="value" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            )}
            
            {chartType === 'pie' && (
              <PieChart>
                <RechartsTooltip />
                <Pie 
                  data={CHART_DATA.market} 
                  dataKey="value" 
                  nameKey="index"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {CHART_DATA.market.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            )}
            
            {chartType === 'candlestick' && (
              <RechartsBarChart data={CHART_DATA.market}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="change" fill="#ffc658" />
              </RechartsBarChart>
            )}
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

// Sector performance component
const SectorPerformance = ({ data, chartType }) => {
  const [sortBy, setSortBy] = useState('weight');
  
  // Safety check for data structure
  if (!data?.sectors || !Array.isArray(data.sectors)) {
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
    return [...data.sectors].sort((a, b) => {
      switch (sortBy) {
        case 'weight': return b.weight - a.weight;
        case 'performance': return b.performance - a.performance;
        case 'momentum': return a.momentum.localeCompare(b.momentum);
        default: return 0;
      }
    });
  }, [data.sectors, sortBy]);
  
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

        {/* Chart Visualization */}
        <Box sx={{ mt: 3, height: 300 }}>
          <Typography variant="subtitle1" gutterBottom align="center">
            Sector Performance - {chartType.charAt(0).toUpperCase() + chartType.slice(1)} View
          </Typography>
          
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' && (
              <RechartsBarChart data={CHART_DATA.sectors}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sector" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="performance" fill="#8884d8" />
              </RechartsBarChart>
            )}
            
            {chartType === 'line' && (
              <LineChart data={CHART_DATA.sectors}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sector" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="performance" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            )}
            
            {chartType === 'pie' && (
              <PieChart>
                <RechartsTooltip />
                <Pie 
                  data={CHART_DATA.sectors} 
                  dataKey="performance" 
                  nameKey="sector"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {CHART_DATA.sectors.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            )}
            
            {chartType === 'candlestick' && (
              <RechartsBarChart data={CHART_DATA.sectors}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sector" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="momentum" fill="#ffc658" />
              </RechartsBarChart>
            )}
          </ResponsiveContainer>
        </Box>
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
    { label: 'Performance', icon: <TrendingUp />, component: <PerformanceMetrics data={{ ...data, ...CHART_DATA }} chartType={chartType} /> },
    { label: 'Allocation', icon: <PieChartIcon />, component: <PortfolioAllocation data={{ ...data, ...CHART_DATA }} chartType={chartType} /> },
    { label: 'Market', icon: <BarChart />, component: <MarketIndices data={{ ...data, ...CHART_DATA }} chartType={chartType} /> },
    { label: 'Sectors', icon: <ShowChart />, component: <SectorPerformance data={{ ...data, ...CHART_DATA }} chartType={chartType} /> }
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
