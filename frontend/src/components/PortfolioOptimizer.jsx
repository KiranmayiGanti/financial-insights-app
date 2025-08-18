import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Divider,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
  InputAdornment,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  ShowChart,
  Assessment,
  Security,
  Speed,
  Refresh,
  Info,
  Warning,
  CheckCircle,
  PieChart,
  BarChart,
  Timeline,
  Calculate,
  AutoFixHigh,
  Psychology,
  AccountBalance,
  ShowChart as ShowChartIcon,
  Add,
  Search,
  Edit,
  Delete,
  AttachMoney,
  Percent
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart as RechartsBarChart, Bar } from 'recharts';

const PortfolioOptimizer = ({ data }) => {
  const [riskTolerance, setRiskTolerance] = useState(5);
  const [investmentGoal, setInvestmentGoal] = useState('growth');
  const [timeHorizon, setTimeHorizon] = useState('5-10');
  const [currentPortfolio, setCurrentPortfolio] = useState([]);
  const [optimizedPortfolio, setOptimizedPortfolio] = useState([]);
  const [riskMetrics, setRiskMetrics] = useState({});
  const [showOptimizationDialog, setShowOptimizationDialog] = useState(false);
  const [optimizationInProgress, setOptimizationInProgress] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // New state for enhanced features
  const [showAddStockDialog, setShowAddStockDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allocationMode, setAllocationMode] = useState('percentage'); // 'percentage' or 'dollar'
  const [totalPortfolioValue, setTotalPortfolioValue] = useState(1250000);
  const [editingAllocation, setEditingAllocation] = useState(null);
  
  // View mode functionality
  const [viewMode, setViewMode] = useState('table'); // 'table', 'charts', 'summary'

  // Available stocks for search (in real app, this would come from API)
  const availableStocks = [
    { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', currentPrice: 450.50, change: '+5.80%' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', currentPrice: 145.20, change: '+3.20%' },
    { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', currentPrice: 175.80, change: '+2.50%' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', currentPrice: 380.45, change: '+1.80%' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', currentPrice: 142.30, change: '+2.10%' },
    { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Discretionary', currentPrice: 245.60, change: '+4.20%' },
    { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', currentPrice: 320.75, change: '+3.50%' },
    { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financial', currentPrice: 165.40, change: '+1.20%' },
    { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', currentPrice: 158.90, change: '+0.80%' },
    { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', sector: 'Diversified', currentPrice: 245.30, change: '+1.60%' },
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', sector: 'Diversified', currentPrice: 485.20, change: '+1.40%' },
    { symbol: 'QQQ', name: 'Invesco QQQ Trust', sector: 'Technology', currentPrice: 420.15, change: '+2.80%' }
  ];

  // Sample portfolio data for demonstration
  const samplePortfolio = [
    { symbol: 'NVDA', name: 'NVIDIA Corporation', allocation: 25, sector: 'Technology', risk: 'High', return: 8.5, shares: 555, value: 250000 },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', allocation: 20, sector: 'Consumer Discretionary', risk: 'Medium', return: 7.2, shares: 1722, value: 200000 },
    { symbol: 'AAPL', name: 'Apple Inc.', allocation: 15, sector: 'Technology', risk: 'Medium', return: 6.8, shares: 1136, value: 150000 },
    { symbol: 'MSFT', name: 'Microsoft Corporation', allocation: 12, sector: 'Technology', risk: 'Medium', return: 5.4, shares: 394, value: 120000 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', allocation: 10, sector: 'Technology', risk: 'Medium', return: 9.1, shares: 703, value: 100000 },
    { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', allocation: 18, sector: 'Diversified', risk: 'Low', return: 7.8, shares: 408, value: 180000 }
  ];

  // Sample risk metrics
  const sampleRiskMetrics = {
    totalValue: 1250000,
    volatility: 12.5,
    sharpeRatio: 1.2,
    maxDrawdown: -8.3,
    beta: 1.05,
    correlation: 0.65,
    diversificationScore: 78,
    riskScore: 6.2
  };

  useEffect(() => {
    // Initialize with sample data
    setCurrentPortfolio(samplePortfolio);
    setRiskMetrics(sampleRiskMetrics);
    setIsLoaded(true);
    generateOptimizedPortfolio();
  }, []);

  const generateOptimizedPortfolio = () => {
    setOptimizationInProgress(true);
    
    // Simulate optimization process
    setTimeout(() => {
      const optimized = currentPortfolio.map(item => {
        const riskAdjustment = riskTolerance / 10;
        const goalMultiplier = investmentGoal === 'growth' ? 1.2 : 0.8;
        const timeMultiplier = timeHorizon === '5-10' ? 1.1 : 0.9;
        
        return {
          ...item,
          allocation: Math.round(item.allocation * riskAdjustment * goalMultiplier * timeMultiplier),
          risk: calculateRiskLevel(item.risk, riskTolerance),
          return: item.return * (1 + (riskTolerance - 5) * 0.1)
        };
      });
      
      // Normalize allocations to 100%
      const totalAllocation = optimized.reduce((sum, item) => sum + item.allocation, 0);
      optimized.forEach(item => {
        item.allocation = Math.round((item.allocation / totalAllocation) * 100);
        // Update value and shares based on new allocation
        item.value = Math.round((item.allocation / 100) * totalPortfolioValue);
        item.shares = Math.round(item.value / (availableStocks.find(s => s.symbol === item.symbol)?.currentPrice || 100));
      });
      
      setOptimizedPortfolio(optimized);
      setOptimizationInProgress(false);
    }, 2000);
  };

  const calculateRiskLevel = (baseRisk, tolerance) => {
    if (tolerance <= 3) return 'Low';
    if (tolerance <= 7) return 'Medium';
    return 'High';
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'success';
      case 'Medium': return 'warning';
      case 'High': return 'error';
      default: return 'default';
    }
  };

  const getSectorColor = (sector) => {
    const colors = {
      'Technology': '#2196F3',
      'Financial': '#4CAF50',
      'Healthcare': '#FF9800',
      'Energy': '#F44336',
      'Diversified': '#9C27B0',
      'Consumer Discretionary': '#E91E63'
    };
    return colors[sector] || '#757575';
  };

  // Add new stock to portfolio
  const addStockToPortfolio = (stock, allocation, allocationType) => {
    const newStock = {
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.sector,
      risk: 'Medium',
      return: 6.5,
      shares: 0,
      value: 0
    };

    if (allocationType === 'percentage') {
      newStock.allocation = allocation;
      newStock.value = Math.round((allocation / 100) * totalPortfolioValue);
    } else {
      newStock.value = allocation;
      newStock.allocation = Math.round((allocation / totalPortfolioValue) * 100);
    }

    newStock.shares = Math.round(newStock.value / stock.currentPrice);
    
    setCurrentPortfolio(prev => [...prev, newStock]);
    setShowAddStockDialog(false);
    setSearchQuery('');
  };

  // Remove stock from portfolio
  const removeStockFromPortfolio = (symbol) => {
    setCurrentPortfolio(prev => prev.filter(item => item.symbol !== symbol));
  };

  // Update allocation manually
  const updateAllocation = (symbol, newAllocation, allocationType) => {
    setCurrentPortfolio(prev => prev.map(item => {
      if (item.symbol === symbol) {
        if (allocationType === 'percentage') {
          item.allocation = newAllocation;
          item.value = Math.round((newAllocation / 100) * totalPortfolioValue);
        } else {
          item.value = newAllocation;
          item.allocation = Math.round((newAllocation / totalPortfolioValue) * 100);
        }
        item.shares = Math.round(item.value / (availableStocks.find(s => s.symbol === symbol)?.currentPrice || 100));
      }
      return item;
    }));
  };

  // Chart data for portfolio visualization
  const pieChartData = currentPortfolio.map(item => ({
    name: item.symbol,
    value: item.allocation,
    color: getSectorColor(item.sector)
  }));

  const performanceData = [
    { month: 'Jan', current: 100, optimized: 100 },
    { month: 'Feb', current: 102, optimized: 103 },
    { month: 'Mar', current: 98, optimized: 101 },
    { month: 'Apr', current: 105, optimized: 107 },
    { month: 'May', current: 103, optimized: 106 },
    { month: 'Jun', current: 108, optimized: 111 }
  ];

  const riskComparisonData = [
    { metric: 'Volatility', current: 12.5, optimized: 10.8, improvement: 13.6 },
    { metric: 'Sharpe Ratio', current: 1.2, optimized: 1.4, improvement: 16.7 },
    { metric: 'Max Drawdown', current: -8.3, optimized: -6.1, improvement: 26.5 },
    { metric: 'Beta', current: 1.05, optimized: 0.95, improvement: 9.5 }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ShowChartIcon color="primary" />
        Portfolio Optimization & Risk Management
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        This portfolio optimizer allows you to customize your portfolio by adding/removing stocks, setting specific allocations, 
        and using AI-powered optimization. All calculations are for demonstration purposes.
      </Alert>

      {/* Portfolio Summary Header */}
      <Paper sx={{ p: 3, mb: 3, bgcolor: 'primary.main', color: 'white' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h5" gutterBottom>Portfolio Summary</Typography>
            <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
              ${totalPortfolioValue.toLocaleString()}
            </Typography>
            <Typography variant="h6" color="success.light">
              +0.00% • {currentPortfolio.length} holdings
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ textAlign: 'right' }}>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowAddStockDialog(true)}
                sx={{ bgcolor: 'white', color: 'primary.main', mb: 2 }}
                size="large"
              >
                Add New Stock
              </Button>
              <Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={allocationMode === 'dollar'}
                      onChange={(e) => setAllocationMode(e.target.checked ? 'dollar' : 'percentage')}
                    />
                  }
                  label="Dollar Amount Mode"
                  sx={{ color: 'white' }}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* View Mode Selector */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
            View Mode:
          </Typography>
          <Button
            variant={viewMode === 'table' ? 'contained' : 'outlined'}
            startIcon={<ShowChartIcon />}
            onClick={() => setViewMode('table')}
            size="small"
          >
            Table View
          </Button>
          <Button
            variant={viewMode === 'charts' ? 'contained' : 'outlined'}
            startIcon={<PieChart />}
            onClick={() => setViewMode('charts')}
            size="small"
          >
            Charts View
          </Button>
          <Button
            variant={viewMode === 'summary' ? 'contained' : 'outlined'}
            startIcon={<Assessment />}
            onClick={() => setViewMode('summary')}
            size="small"
          >
            Summary View
          </Button>
        </Box>
      </Paper>

      {/* Portfolio Configuration */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Psychology color="primary" />
          Portfolio Configuration
        </Typography>
        
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography gutterBottom>Risk Tolerance (1-10)</Typography>
            <Box sx={{ 
              px: 1, 
              py: 2, 
              overflow: 'visible',
              '& .MuiSlider-root': {
                overflow: 'visible'
              }
            }}>
              <Slider
                value={riskTolerance}
                onChange={(e, value) => setRiskTolerance(value)}
                min={1}
                max={10}
                marks={[
                  { value: 1, label: 'Conservative' },
                  { value: 5, label: 'Balanced' },
                  { value: 10, label: 'Aggressive' }
                ]}
                valueLabelDisplay="auto"
                sx={{
                  '& .MuiSlider-markLabel': {
                    fontSize: '0.75rem',
                    whiteSpace: 'nowrap',
                    overflow: 'visible'
                  },
                  '& .MuiSlider-mark': {
                    backgroundColor: 'primary.main'
                  },
                  '& .MuiSlider-rail': {
                    backgroundColor: 'grey.300'
                  },
                  '& .MuiSlider-track': {
                    backgroundColor: 'primary.main'
                  }
                }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              Current: {riskTolerance === 1 ? 'Conservative' : riskTolerance === 10 ? 'Aggressive' : 'Balanced'}
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Investment Goal</InputLabel>
              <Select
                value={investmentGoal}
                onChange={(e) => setInvestmentGoal(e.target.value)}
                label="Investment Goal"
              >
                <MenuItem value="growth">Growth</MenuItem>
                <MenuItem value="income">Income</MenuItem>
                <MenuItem value="balanced">Balanced</MenuItem>
                <MenuItem value="preservation">Capital Preservation</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Time Horizon</InputLabel>
              <Select
                value={timeHorizon}
                onChange={(e) => setTimeHorizon(e.target.value)}
                label="Time Horizon"
              >
                <MenuItem value="1-3">1-3 years</MenuItem>
                <MenuItem value="3-5">3-5 years</MenuItem>
                <MenuItem value="5-10">5-10 years</MenuItem>
                <MenuItem value="10+">10+ years</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Button
            variant="contained"
            startIcon={<AutoFixHigh />}
            onClick={generateOptimizedPortfolio}
            disabled={optimizationInProgress}
            size="large"
            sx={{ mr: 2 }}
          >
            {optimizationInProgress ? 'Optimizing...' : 'Optimize Portfolio'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={generateOptimizedPortfolio}
            disabled={optimizationInProgress}
            size="large"
          >
            Re-optimize
          </Button>
        </Box>
      </Paper>

      {/* Current Portfolio - Conditional Rendering Based on View Mode */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountBalance color="primary" />
          Current Portfolio Allocation
        </Typography>
        
        {/* Table View */}
        {viewMode === 'table' && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Symbol</TableCell>
                  <TableCell>Allocation</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Shares</TableCell>
                  <TableCell>Sector</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {currentPortfolio.map((item) => (
                  <TableRow key={item.symbol}>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {item.symbol}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TextField
                          size="small"
                          value={allocationMode === 'percentage' ? item.allocation : item.value}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            updateAllocation(item.symbol, newValue, allocationMode);
                          }}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                {allocationMode === 'percentage' ? '%' : '$'}
                              </InputAdornment>
                            ),
                          }}
                          sx={{ width: 80 }}
                        />
                        {allocationMode === 'percentage' && (
                          <Typography variant="caption" color="text.secondary">
                            ${item.value?.toLocaleString()}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        ${item.value?.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {item.shares?.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={item.sector} 
                        size="small" 
                        sx={{ bgcolor: getSectorColor(item.sector), color: 'white' }}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeStockFromPortfolio(item.symbol)}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Charts View */}
        {viewMode === 'charts' && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom align="center">
                Portfolio Allocation (Pie Chart)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <RechartsTooltip />
                  <Pie 
                    data={pieChartData} 
                    dataKey="value" 
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    label
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </RechartsPieChart>
              </ResponsiveContainer>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom align="center">
                Sector Distribution (Bar Chart)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={currentPortfolio}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sector" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="allocation" fill="#8884d8" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        )}

        {/* Summary View */}
        {viewMode === 'summary' && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Portfolio Overview</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Holdings: {currentPortfolio.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Value: ${totalPortfolioValue.toLocaleString()}
      </Typography>
      <Typography variant="body2" color="text.secondary">
                    Average Allocation: {Math.round(100 / currentPortfolio.length)}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Sector Breakdown</Typography>
                  {Object.entries(
                    currentPortfolio.reduce((acc, item) => {
                      acc[item.sector] = (acc[item.sector] || 0) + item.allocation;
                      return acc;
                    }, {})
                  ).map(([sector, allocation]) => (
                    <Box key={sector} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{sector}</Typography>
                      <Typography variant="body2" fontWeight="bold">{allocation.toFixed(1)}%</Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Top Holdings</Typography>
                  {currentPortfolio
                    .sort((a, b) => b.allocation - a.allocation)
                    .slice(0, 3)
                    .map((item, index) => (
                      <Box key={item.symbol} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">{item.symbol}</Typography>
                        <Typography variant="body2" fontWeight="bold">{item.allocation.toFixed(1)}%</Typography>
                      </Box>
                    ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Paper>

      {/* Risk Metrics */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Security color="primary" />
          Risk Assessment & Metrics
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Portfolio Value
                </Typography>
                <Typography variant="h4" component="div">
                  ${(riskMetrics.totalValue || 0).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="success.main">
                  +2.3% this month
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Volatility
                </Typography>
                <Typography variant="h4" component="div">
                  {riskMetrics.volatility || 0}%
                </Typography>
                <Typography variant="body2" color="warning.main">
                  Medium risk level
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Sharpe Ratio
                </Typography>
                <Typography variant="h4" component="div">
                  {riskMetrics.sharpeRatio || 0}
                </Typography>
                <Typography variant="body2" color="success.main">
                  Good risk-adjusted returns
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Diversification Score
                </Typography>
                <Typography variant="h4" component="div">
                  {riskMetrics.diversificationScore}/100
      </Typography>
                {isLoaded && (
                  <LinearProgress
                    variant="determinate"
                    value={Math.max(0, Math.min(100, riskMetrics.diversificationScore || 0))}
                    sx={{ mt: 1 }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Performance Comparison */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Timeline color="primary" />
          Performance Comparison
        </Typography>
        
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <RechartsTooltip />
            <Line 
              type="monotone" 
              dataKey="current" 
              stroke="#2196F3" 
              strokeWidth={2}
              name="Current Portfolio"
            />
            <Line 
              type="monotone" 
              dataKey="optimized" 
              stroke="#4CAF50" 
              strokeWidth={2}
              name="Optimized Portfolio"
            />
          </LineChart>
        </ResponsiveContainer>
      </Paper>

      {/* Optimization Results */}
      {optimizedPortfolio.length > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoFixHigh color="primary" />
            Optimization Results
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Risk Comparison</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Metric</TableCell>
                      <TableCell>Current</TableCell>
                      <TableCell>Optimized</TableCell>
                      <TableCell>Improvement</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {riskComparisonData.map((row) => (
                      <TableRow key={row.metric}>
                        <TableCell>{row.metric}</TableCell>
                        <TableCell>{row.current}</TableCell>
                        <TableCell>{row.optimized}</TableCell>
                        <TableCell>
                          <Chip 
                            label={`+${row.improvement}%`} 
                            size="small" 
                            color="success"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>Recommended Changes</Typography>
              <Box sx={{ mt: 2 }}>
                {optimizedPortfolio.map((item, index) => {
                  const currentItem = currentPortfolio[index];
                  const allocationChange = item.allocation - currentItem.allocation;
                  
                  return (
                    <Box key={item.symbol} sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {item.symbol}
                        </Typography>
                        <Chip 
                          label={`${allocationChange > 0 ? '+' : ''}${allocationChange}%`}
                          color={allocationChange > 0 ? 'success' : allocationChange < 0 ? 'error' : 'default'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {item.name} • {item.sector}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Chip 
                          label={`${currentItem.allocation}% → ${item.allocation}%`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip 
                          label={item.risk}
                          size="small"
                          color={getRiskColor(item.risk)}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<ShowChart />}
          onClick={() => setShowOptimizationDialog(true)}
        >
          View Detailed Analysis
        </Button>
        <Button
          variant="contained"
          startIcon={<Calculate />}
          onClick={generateOptimizedPortfolio}
        >
          Re-optimize
        </Button>
      </Box>

      {/* Detailed Analysis Dialog */}
      <Dialog
        open={showOptimizationDialog}
        onClose={() => setShowOptimizationDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Detailed Portfolio Analysis</DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            This dialog would contain detailed portfolio analysis including:
          </Typography>
          <ul>
            <li>Correlation matrix between assets</li>
            <li>Efficient frontier analysis</li>
            <li>Monte Carlo simulations</li>
            <li>Stress testing scenarios</li>
            <li>Tax optimization strategies</li>
            <li>Rebalancing recommendations</li>
          </ul>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowOptimizationDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Add Stock Dialog */}
      <Dialog 
        open={showAddStockDialog} 
        onClose={() => setShowAddStockDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add New Stock to Portfolio</DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Autocomplete
                options={availableStocks}
                getOptionLabel={(option) => `${option.symbol} - ${option.name}`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search Stocks"
                    placeholder="Type to search (e.g., NVDA, AAPL, MSFT)"
                    fullWidth
                  />
                )}
                onChange={(event, newValue) => setSearchQuery(newValue?.symbol || '')}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {option.symbol}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {option.name}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="subtitle2">
                          ${option.currentPrice}
                        </Typography>
                        <Typography variant="body2" color="success.main">
                          {option.change}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                )}
              />
            </Grid>
            
            {searchQuery && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={allocationMode === 'percentage' ? 'Allocation (%)' : 'Dollar Amount ($)'}
                    type="number"
                    placeholder={allocationMode === 'percentage' ? '25' : '250000'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          {allocationMode === 'percentage' ? '%' : '$'}
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={allocationMode === 'dollar'}
                        onChange={(e) => setAllocationMode(e.target.checked ? 'dollar' : 'percentage')}
                      />
                    }
                    label="Dollar Amount Mode"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Alert severity="info">
                    <Typography variant="body2">
                      <strong>Available Stocks:</strong> {availableStocks.map(s => s.symbol).join(', ')}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Current Portfolio:</strong> {currentPortfolio.map(s => s.symbol).join(', ')}
                    </Typography>
                  </Alert>
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddStockDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => {
              const stock = availableStocks.find(s => s.symbol === searchQuery);
              if (stock) {
                addStockToPortfolio(stock, 10, allocationMode); // Default 10% or $100k
              }
            }}
            disabled={!searchQuery}
          >
            Add to Portfolio
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PortfolioOptimizer;
