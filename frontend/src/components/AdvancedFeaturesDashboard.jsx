import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, IconButton, Chip,
  Tabs, Tab, Paper, Alert, CircularProgress, LinearProgress, Switch,
  FormControlLabel, Slider, Select, MenuItem, FormControl, InputLabel,
  Accordion, AccordionSummary, AccordionDetails, Divider, List,
  ListItem, ListItemText, ListItemIcon, Avatar, Badge, Tooltip
} from '@mui/material';
import {
  TrendingUp, TrendingDown, ShowChart, Psychology, AutoGraph,
  Refresh, PlayArrow, Stop, Download, Settings, Info,
  Warning, CheckCircle, Error, Timeline, PieChart, BarChart,
  ScatterPlot, TableChart, Assessment, Security, Speed,
  Lightbulb, Analytics, AccountBalance, AttachMoney
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Import our advanced services
import { realTimeMarketDataService, MARKET_CONFIG } from '../services/realTimeMarketData';
import { portfolioBacktester, BACKTEST_CONFIG } from '../services/portfolioBacktesting';
import { advancedRiskAnalytics, RISK_CONFIG } from '../services/advancedRiskAnalytics';
import { aiPortfolioOptimizer, OPTIMIZATION_CONFIG } from '../services/aiPortfolioOptimization';

// Mock portfolio data for demonstration
// TODO: In production, this should come from real portfolio API
const MOCK_PORTFOLIO = {
  total_value: 500000, // More realistic portfolio value for demo
  allocations: [
    { symbol: 'AAPL', percentage: 25, sector: 'Technology' },
    { symbol: 'MSFT', percentage: 20, sector: 'Technology' },
    { symbol: 'GOOGL', percentage: 15, sector: 'Technology' },
    { symbol: 'AMZN', percentage: 15, sector: 'Consumer Discretionary' },
    { symbol: 'TSLA', percentage: 10, sector: 'Consumer Discretionary' },
    { symbol: 'NVDA', percentage: 10, sector: 'Technology' },
    { symbol: 'SPY', percentage: 5, sector: 'ETF' }
  ]
};

// Advanced Features Dashboard Component
export default function AdvancedFeaturesDashboard() {
  // State management
  const [activeTab, setActiveTab] = useState(0);
  const [isRealTimeActive, setIsRealTimeActive] = useState(false);
  const [marketStatus, setMarketStatus] = useState('closed');
  const [realTimeData, setRealTimeData] = useState({});
  const [backtestResults, setBacktestResults] = useState(null);
  const [riskProfile, setRiskProfile] = useState(null);
  const [optimizationResults, setOptimizationResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Real-time data state
  const [subscribedSymbols, setSubscribedSymbols] = useState([]);
  const [marketOverview, setMarketOverview] = useState(null);

  // Backtesting state
  const [backtestParams, setBacktestParams] = useState({
    startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
    endDate: new Date(),
    rebalancing: BACKTEST_CONFIG.REBALANCING.QUARTERLY,
    transactionCosts: 0.001
  });

  // Risk analytics state
  const [riskParams, setRiskParams] = useState({
    confidenceLevel: RISK_CONFIG.CONFIDENCE_LEVELS.LEVEL_95,
    lookbackPeriod: RISK_CONFIG.DEFAULTS.LOOKBACK_PERIOD
  });

  // Optimization state
  const [optimizationParams, setOptimizationParams] = useState({
    objective: OPTIMIZATION_CONFIG.OBJECTIVES.MAXIMIZE_SHARPE,
    algorithm: OPTIMIZATION_CONFIG.ALGORITHMS.MEAN_VARIANCE,
    constraints: {
      minWeight: OPTIMIZATION_CONFIG.CONSTRAINTS.MIN_WEIGHT,
      maxWeight: OPTIMIZATION_CONFIG.CONSTRAINTS.MAX_WEIGHT
    }
  });

  // Initialize real-time service
  useEffect(() => {
    // Subscribe to market status updates
    realTimeMarketDataService.on('market_status', (data) => {
      setMarketStatus(data.status);
    });

    // Subscribe to price updates
    realTimeMarketDataService.on('price', (data) => {
      setRealTimeData(prev => ({
        ...prev,
        [data.symbol]: { ...prev[data.symbol], ...data }
      }));
    });

    // Subscribe to news updates
    realTimeMarketDataService.on('news', (data) => {
      addNotification('info', `Market News: ${data.headline}`);
    });

    // Subscribe to sentiment updates
    realTimeMarketDataService.on('sentiment', (data) => {
      if (Math.abs(data.sentiment) > 0.7) {
        addNotification('warning', `High sentiment detected for ${data.symbol}`);
      }
    });

    return () => {
      realTimeMarketDataService.removeAllListeners();
    };
  }, []);

  // Start/stop real-time data
  const toggleRealTime = useCallback(() => {
    if (isRealTimeActive) {
      realTimeMarketDataService.stop();
      setIsRealTimeActive(false);
    } else {
      // Subscribe to portfolio symbols
      MOCK_PORTFOLIO.allocations.forEach(allocation => {
        realTimeMarketDataService.subscribe(allocation.symbol);
      });
      setSubscribedSymbols(MOCK_PORTFOLIO.allocations.map(a => a.symbol));
      
      realTimeMarketDataService.start();
      setIsRealTimeActive(true);
      addNotification('success', 'Real-time market data started');
    }
  }, [isRealTimeActive]);

  // Run portfolio backtest
  const runBacktest = useCallback(async () => {
    setIsLoading(true);
    try {
      // Generate historical data for backtesting
      const historicalData = {};
      MOCK_PORTFOLIO.allocations.forEach(allocation => {
        const data = portfolioBacktester.dataGenerator.generateHistoricalData(
          allocation.symbol,
          backtestParams.startDate,
          backtestParams.endDate
        );
        if (data) {
          historicalData[allocation.symbol] = data;
        }
      });

      const results = portfolioBacktester.runBacktest(
        MOCK_PORTFOLIO,
        backtestParams.startDate,
        backtestParams.endDate,
        {
          rebalancing: backtestParams.rebalancing,
          transactionCosts: backtestParams.transactionCosts
        }
      );

      setBacktestResults(results);
      addNotification('success', 'Portfolio backtest completed successfully');
    } catch (error) {
      addNotification('error', `Backtest failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [backtestParams]);

  // Calculate risk profile
  const calculateRiskProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      // Generate historical data for risk analysis
      const historicalData = {};
      MOCK_PORTFOLIO.allocations.forEach(allocation => {
        const data = portfolioBacktester.dataGenerator.generateHistoricalData(
          allocation.symbol,
          new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
          new Date()
        );
        if (data) {
          historicalData[allocation.symbol] = data;
        }
      });

      const riskResults = advancedRiskAnalytics.calculatePortfolioRisk(
        MOCK_PORTFOLIO,
        historicalData,
        riskParams
      );

      setRiskProfile(riskResults);
      addNotification('success', 'Risk profile calculated successfully');
    } catch (error) {
      addNotification('error', `Risk calculation failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [riskParams]);

  // Run portfolio optimization
  const runOptimization = useCallback(async () => {
    setIsLoading(true);
    try {
      // Generate historical data for optimization
      const historicalData = {};
      MOCK_PORTFOLIO.allocations.forEach(allocation => {
        const data = portfolioBacktester.dataGenerator.generateHistoricalData(
          allocation.symbol,
          new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
          new Date()
        );
        if (data) {
          historicalData[allocation.symbol] = data;
        }
      });

      const results = aiPortfolioOptimizer.optimizePortfolio(
        MOCK_PORTFOLIO,
        historicalData,
        optimizationParams
      );

      setOptimizationResults(results);
      addNotification('success', 'Portfolio optimization completed successfully');
    } catch (error) {
      addNotification('error', `Optimization failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [optimizationParams]);

  // Add notification
  const addNotification = useCallback((type, message) => {
    const notification = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date()
    };
    setNotifications(prev => [...prev, notification]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  }, []);

  // Update market overview
  useEffect(() => {
    if (isRealTimeActive && subscribedSymbols.length > 0) {
      const interval = setInterval(() => {
        const overview = realTimeMarketDataService.getMarketOverview();
        setMarketOverview(overview);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [isRealTimeActive, subscribedSymbols]);

  // Tab configuration
  const tabs = [
    { label: 'Real-Time Data', icon: <TrendingUp />, key: 'realtime' },
    { label: 'Portfolio Backtesting', icon: <ShowChart />, key: 'backtesting' },
    { label: 'Risk Analytics', icon: <Security />, key: 'risk' },
    { label: 'AI Optimization', icon: <AutoGraph />, key: 'optimization' }
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🚀 Advanced Financial Analytics Platform
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Real-time data, advanced risk analysis, portfolio optimization, and AI-powered insights
        </Typography>
      </Box>

      {/* Market Status Bar */}
      <Card sx={{ mb: 3, bgcolor: marketStatus === 'open' ? 'success.light' : 'warning.light' }}>
        <CardContent sx={{ py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                label={marketStatus.toUpperCase()}
                color={marketStatus === 'open' ? 'success' : 'warning'}
                variant="filled"
              />
              <Typography variant="body2">
                Market Status: {marketStatus === 'open' ? 'Open for Trading' : 'Closed'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isRealTimeActive}
                    onChange={toggleRealTime}
                    color="primary"
                  />
                }
                label="Real-Time Data"
              />
              <Button
                variant="contained"
                startIcon={isRealTimeActive ? <Stop /> : <PlayArrow />}
                onClick={toggleRealTime}
                color={isRealTimeActive ? 'error' : 'success'}
                size="small"
              >
                {isRealTimeActive ? 'Stop' : 'Start'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Main Navigation Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map((tab, index) => (
            <Tab
              key={tab.key}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {tab.icon}
                  {tab.label}
                </Box>
              }
            />
          ))}
        </Tabs>
      </Box>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 0 && (
            <RealTimeDataTab
              isActive={isRealTimeActive}
              realTimeData={realTimeData}
              marketOverview={marketOverview}
              subscribedSymbols={subscribedSymbols}
            />
          )}
          {activeTab === 1 && (
            <PortfolioBacktestingTab
              backtestResults={backtestResults}
              backtestParams={backtestParams}
              setBacktestParams={setBacktestParams}
              onRunBacktest={runBacktest}
              isLoading={isLoading}
            />
          )}
          {activeTab === 2 && (
            <RiskAnalyticsTab
              riskProfile={riskProfile}
              riskParams={riskParams}
              setRiskParams={setRiskParams}
              onCalculateRisk={calculateRiskProfile}
              isLoading={isLoading}
            />
          )}
          {activeTab === 3 && (
            <AIOptimizationTab
              optimizationResults={optimizationResults}
              optimizationParams={optimizationParams}
              setOptimizationParams={setOptimizationParams}
              onRunOptimization={runOptimization}
              isLoading={isLoading}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Notifications */}
      <Box sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
        <AnimatePresence>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3 }}
            >
              <Alert
                severity={notification.type}
                sx={{ mb: 1, minWidth: 300 }}
                onClose={() => {
                  setNotifications(prev => prev.filter(n => n.id !== notification.id));
                }}
              >
                {notification.message}
              </Alert>
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>
    </Box>
  );
}

// Real-Time Data Tab Component
function RealTimeDataTab({ isActive, realTimeData, marketOverview, subscribedSymbols }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        📊 Real-Time Market Data
      </Typography>
      
      {!isActive && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Start real-time data streaming to view live market updates
        </Alert>
      )}

      {isActive && (
        <Grid container spacing={3}>
          {/* Market Overview */}
          {marketOverview && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Market Overview
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color="text.secondary">Top Gainers</Typography>
                      {marketOverview.gainers?.slice(0, 3).map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">{item.symbol}</Typography>
                          <Typography variant="body2" color="success.main">
                            +{item.changePercent.toFixed(2)}%
                          </Typography>
                        </Box>
                      ))}
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color="text.secondary">Top Losers</Typography>
                      {marketOverview.losers?.slice(0, 3).map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">{item.symbol}</Typography>
                          <Typography variant="body2" color="error.main">
                            {item.changePercent.toFixed(2)}%
                          </Typography>
                        </Box>
                      ))}
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color="text.secondary">Most Active</Typography>
                      {marketOverview.mostActive?.slice(0, 3).map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">{item.symbol}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {(item.volume / 1000000).toFixed(1)}M
                          </Typography>
                        </Box>
                      ))}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Portfolio Real-Time Updates */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Portfolio Real-Time Updates
                </Typography>
                <Grid container spacing={2}>
                  {subscribedSymbols.map(symbol => {
                    const data = realTimeData[symbol];
                    if (!data) return null;
                    
                    return (
                      <Grid item xs={12} sm={6} md={4} key={symbol}>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="h6" gutterBottom>
                            {symbol}
                          </Typography>
                          <Typography variant="h5" color="primary" gutterBottom>
                            ${data.price?.toFixed(2) || 'N/A'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            {data.changePercent > 0 ? (
                              <TrendingUp color="success" />
                            ) : (
                              <TrendingDown color="error" />
                            )}
                            <Typography
                              variant="body2"
                              color={data.changePercent > 0 ? 'success.main' : 'error.main'}
                            >
                              {data.changePercent > 0 ? '+' : ''}{data.changePercent?.toFixed(2) || 'N/A'}%
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            Volume: {(data.volume / 1000000).toFixed(1)}M
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

// Portfolio Backtesting Tab Component
function PortfolioBacktestingTab({ backtestResults, backtestParams, setBacktestParams, onRunBacktest, isLoading }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        📈 Portfolio Backtesting
      </Typography>
      
      {/* Backtest Parameters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Backtest Parameters
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Rebalancing Strategy</InputLabel>
                <Select
                  value={backtestParams.rebalancing}
                  onChange={(e) => setBacktestParams(prev => ({ ...prev, rebalancing: e.target.value }))}
                  label="Rebalancing Strategy"
                >
                  {Object.entries(BACKTEST_CONFIG.REBALANCING).map(([key, value]) => (
                    <MenuItem key={key} value={value}>
                      {key.replace('_', ' ').toUpperCase()}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography gutterBottom>Transaction Costs: {(backtestParams.transactionCosts * 100).toFixed(2)}%</Typography>
              <Slider
                value={backtestParams.transactionCosts}
                onChange={(e, value) => setBacktestParams(prev => ({ ...prev, transactionCosts: value }))}
                min={0}
                max={0.01}
                step={0.0001}
                marks={[
                  { value: 0, label: '0%' },
                  { value: 0.01, label: '1%' }
                ]}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={onRunBacktest}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : <PlayArrow />}
            >
              {isLoading ? 'Running Backtest...' : 'Run Backtest'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Backtest Results */}
      {backtestResults && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Backtest Results
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Performance Metrics</Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Total Return"
                      secondary={`${backtestResults.performance?.totalReturn?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Annualized Return"
                      secondary={`${backtestResults.performance?.annualizedReturn?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Sharpe Ratio"
                      secondary={backtestResults.performance?.sharpeRatio?.toFixed(2) || 'N/A'}
                    />
                  </ListItem>
                </List>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Risk Metrics</Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Volatility"
                      secondary={`${(backtestResults.risk?.volatility * 100)?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Max Drawdown"
                      secondary={`${backtestResults.risk?.maxDrawdown?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="VaR (95%)"
                      secondary={`${Math.abs(backtestResults.risk?.var95)?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                </List>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

// Risk Analytics Tab Component
function RiskAnalyticsTab({ riskProfile, riskParams, setRiskParams, onCalculateRisk, isLoading }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        🛡️ Advanced Risk Analytics
      </Typography>
      
      {/* Risk Parameters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Risk Analysis Parameters
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Confidence Level</InputLabel>
                <Select
                  value={riskParams.confidenceLevel}
                  onChange={(e) => setRiskParams(prev => ({ ...prev, confidenceLevel: e.target.value }))}
                  label="Confidence Level"
                >
                  {Object.entries(RISK_CONFIG.CONFIDENCE_LEVELS).map(([key, value]) => (
                    <MenuItem key={key} value={value}>
                      {(value * 100).toFixed(0)}%
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography gutterBottom>Lookback Period: {riskParams.lookbackPeriod} days</Typography>
              <Slider
                value={riskParams.lookbackPeriod}
                onChange={(e, value) => setRiskParams(prev => ({ ...prev, lookbackPeriod: value }))}
                min={30}
                max={500}
                step={10}
                marks={[
                  { value: 30, label: '30d' },
                  { value: 252, label: '1y' },
                  { value: 500, label: '2y' }
                ]}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={onCalculateRisk}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : <Security />}
            >
              {isLoading ? 'Calculating Risk...' : 'Calculate Risk Profile'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Risk Profile Results */}
      {riskProfile && (
        <Grid container spacing={3}>
          {/* Risk Summary */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Risk Summary
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={`Risk Level: ${riskProfile.profile?.summary?.overallRisk}`}
                    color={
                      riskProfile.profile?.summary?.overallRisk === 'Very High' ? 'error' :
                      riskProfile.profile?.summary?.overallRisk === 'High' ? 'warning' :
                      riskProfile.profile?.summary?.overallRisk === 'Moderate' ? 'info' :
                      'success'
                    }
                    variant="filled"
                    sx={{ mb: 1 }}
                  />
                </Box>
                <List dense>
                  {Object.entries(riskProfile.profile?.summary?.keyMetrics || {}).map(([key, value]) => (
                    <ListItem key={key}>
                      <ListItemText
                        primary={key.replace(/([A-Z])/g, ' $1').trim()}
                        secondary={value}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Risk Recommendations */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Risk Recommendations
                </Typography>
                {riskProfile.profile?.recommendations?.map((rec, index) => (
                  <Alert
                    key={index}
                    severity={rec.priority === 'high' ? 'warning' : 'info'}
                    sx={{ mb: 1 }}
                  >
                    <Typography variant="body2" gutterBottom>
                      {rec.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Action: {rec.action}
                    </Typography>
                  </Alert>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

// AI Optimization Tab Component
function AIOptimizationTab({ optimizationResults, optimizationParams, setOptimizationParams, onRunOptimization, isLoading }) {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        🤖 AI Portfolio Optimization
      </Typography>
      
      {/* Optimization Parameters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Optimization Parameters
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Optimization Objective</InputLabel>
                <Select
                  value={optimizationParams.objective}
                  onChange={(e) => setOptimizationParams(prev => ({ ...prev, objective: e.target.value }))}
                  label="Optimization Objective"
                >
                  {Object.entries(OPTIMIZATION_CONFIG.OBJECTIVES).map(([key, value]) => (
                    <MenuItem key={key} value={value}>
                      {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Optimization Algorithm</InputLabel>
                <Select
                  value={optimizationParams.algorithm}
                  onChange={(e) => setOptimizationParams(prev => ({ ...prev, algorithm: e.target.value }))}
                  label="Optimization Algorithm"
                >
                  {Object.entries(OPTIMIZATION_CONFIG.ALGORITHMS).map(([key, value]) => (
                    <MenuItem key={key} value={value}>
                      {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={onRunOptimization}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : <AutoGraph />}
            >
              {isLoading ? 'Running Optimization...' : 'Run Portfolio Optimization'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Optimization Results */}
      {optimizationResults && (
        <Grid container spacing={3}>
          {/* Expected Performance */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Expected Performance
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Expected Return"
                      secondary={`${(optimizationResults.expectedPerformance?.expectedReturn * 100)?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Expected Volatility"
                      secondary={`${(optimizationResults.expectedPerformance?.expectedVolatility * 100)?.toFixed(2) || 'N/A'}%`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Expected Sharpe Ratio"
                      secondary={optimizationResults.expectedPerformance?.sharpeRatio?.toFixed(2) || 'N/A'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Diversification Ratio"
                      secondary={optimizationResults.expectedPerformance?.diversificationRatio?.toFixed(2) || 'N/A'}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Optimization Recommendations */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Optimization Recommendations
                </Typography>
                {optimizationResults.recommendations?.map((rec, index) => (
                  <Alert
                    key={index}
                    severity={rec.type === 'allocation_change' ? 'info' : 'success'}
                    sx={{ mb: 1 }}
                  >
                    <Typography variant="body2" gutterBottom>
                      {rec.message || `${rec.action} ${rec.symbol} by ${rec.magnitude?.toFixed(1)}%`}
                    </Typography>
                    {rec.reason && (
                      <Typography variant="caption" color="text.secondary">
                        Reason: {rec.reason}
                      </Typography>
                    )}
                  </Alert>
                ))}
              </CardContent>
            </Card>
          </Grid>

          {/* Portfolio Comparison */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Portfolio Comparison
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Original Portfolio
                    </Typography>
                    {optimizationResults.originalPortfolio?.allocations?.map((allocation, index) => (
                      <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">{allocation.symbol}</Typography>
                        <Typography variant="body2">{allocation.percentage.toFixed(1)}%</Typography>
                      </Box>
                    ))}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Optimized Portfolio
                    </Typography>
                    {Object.values(optimizationResults.optimizedPortfolio || {}).map((allocation, index) => (
                      <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">{allocation.symbol}</Typography>
                        <Typography variant="body2">{allocation.percentage.toFixed(1)}%</Typography>
                      </Box>
                    ))}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
