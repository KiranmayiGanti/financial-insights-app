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
  DialogActions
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
  ShowChart as ShowChartIcon
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart as RechartsPieChart, Cell, BarChart as RechartsBarChart, Bar } from 'recharts';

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

  // Sample portfolio data for demonstration
  const samplePortfolio = [
    { symbol: 'AAPL', name: 'Apple Inc.', allocation: 25, sector: 'Technology', risk: 'Medium', return: 8.5 },
    { symbol: 'MSFT', name: 'Microsoft Corp.', allocation: 20, sector: 'Technology', risk: 'Medium', return: 7.2 },
    { symbol: 'JPM', name: 'JPMorgan Chase', allocation: 15, sector: 'Financial', risk: 'Medium', return: 6.8 },
    { symbol: 'JNJ', name: 'Johnson & Johnson', allocation: 12, sector: 'Healthcare', risk: 'Low', return: 5.4 },
    { symbol: 'XOM', name: 'Exxon Mobil', allocation: 10, sector: 'Energy', risk: 'High', return: 9.1 },
    { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', allocation: 18, sector: 'Diversified', risk: 'Medium', return: 7.8 }
  ];

  // Sample risk metrics
  const sampleRiskMetrics = {
    totalValue: 100000,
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
      const optimized = samplePortfolio.map(item => {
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
      'Diversified': '#9C27B0'
    };
    return colors[sector] || '#757575';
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
        This portfolio optimizer uses advanced algorithms to suggest optimal asset allocation based on your risk tolerance, 
        investment goals, and time horizon. All calculations are for demonstration purposes.
      </Alert>

      {/* Portfolio Configuration */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Psychology color="primary" />
          Portfolio Configuration
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Typography gutterBottom>Risk Tolerance (1-10)</Typography>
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
            />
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
          >
            {optimizationInProgress ? 'Optimizing...' : 'Optimize Portfolio'}
          </Button>
        </Box>
      </Paper>

      {/* Current Portfolio */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountBalance color="primary" />
          Current Portfolio Allocation
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <RechartsTooltip />
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                <PieChart data={pieChartData} dataKey="value" nameKey="name" />
              </RechartsPieChart>
            </ResponsiveContainer>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Symbol</TableCell>
                    <TableCell>Allocation</TableCell>
                    <TableCell>Sector</TableCell>
                    <TableCell>Risk</TableCell>
                    <TableCell>Return %</TableCell>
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
                        <Chip label={`${item.allocation}%`} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={item.sector} 
                          size="small" 
                          sx={{ bgcolor: getSectorColor(item.sector), color: 'white' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={item.risk} 
                          size="small" 
                          color={getRiskColor(item.risk)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="body2" 
                          color={item.return >= 0 ? 'success.main' : 'error.main'}
                        >
                          {item.return > 0 ? '+' : ''}{item.return}%
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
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
    </Box>
  );
};

export default PortfolioOptimizer;
