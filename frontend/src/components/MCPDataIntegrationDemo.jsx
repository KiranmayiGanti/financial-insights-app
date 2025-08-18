import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Alert,
  Divider,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Refresh,
  TrendingUp,
  TrendingDown,
  Assessment,
  Business,
  Psychology,
  Analytics,
  Timeline,
  ShowChart,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAnalytics } from '../hooks/useAnalytics';
import {
  useProfileData,
  usePortfolioData,
  usePortfolioOptimization,
  useMarketData,
  useMarketNews,
  useSentimentData,
  useRiskAssessment,
  useRiskProfile,
  useStockScreening,
  useCompanyProfile,
  useAIInsights,
  useUserRecommendations,
  useChatHistory,
  useHealthCheck,
  useMultipleDataSources,
  useRealTimeData
} from '../hooks/useMCPData';

export function MCPDataIntegrationDemo() {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [screeningCriteria, setScreeningCriteria] = useState({
    minMarketCap: 1000000000,
    maxPE: 25,
    minDividendYield: 0.02
  });
  const [showRealTime, setShowRealTime] = useState(true);
  
  const analytics = useAnalytics('MCPDataIntegrationDemo');

  // Track component interactions
  const handleTabChange = (event, newValue) => {
    analytics.trackComponent('TabNavigation', 'changed', { 
      from: activeTab, 
      to: newValue 
    });
    setActiveTab(newValue);
  };

  const handleSymbolChange = (symbol) => {
    analytics.trackComponent('SymbolSelection', 'changed', { symbol });
    setSelectedSymbol(symbol);
  };

  // Data hooks with different refresh intervals
  const profile = useProfileData({ include_portfolio_summary: true });
  const portfolio = usePortfolioData({ include_holdings: true });
  const marketData = useMarketData(['AAPL', 'GOOGL', 'MSFT', 'TSLA'], { 
    include_technical_indicators: true 
  });
  const news = useMarketNews(['AAPL', 'GOOGL'], { limit: 10 });
  const companyProfile = useCompanyProfile(selectedSymbol, { 
    include_financials: true 
  });
  const aiInsights = useAIInsights(selectedSymbol, { 
    include_predictions: true 
  });
  const riskProfile = useRiskProfile({ include_questionnaire: true });
  const recommendations = useUserRecommendations({ 
    include_portfolio_suggestions: true 
  });
  const health = useHealthCheck({ include_services: true });

  // Real-time data hook
  const realTimeData = useRealTimeData('market', 5000);

  // Portfolio optimization with constraints
  const optimization = usePortfolioOptimization({
    risk_tolerance: 'moderate',
    time_horizon: '5Y',
    target_return: 0.08
  }, { optimization_type: 'risk_adjusted_return' });

  // Stock screening with criteria
  const screening = useStockScreening(screeningCriteria, { 
    include_rankings: true 
  });

  // Risk assessment with portfolio data
  const riskAssessment = useRiskAssessment(portfolio.data, { 
    assessment_type: 'comprehensive' 
  });

  // Multiple data sources hook
  const multipleData = useMultipleDataSources({
    profile: { hook: 'profile', context: { include_preferences: true } },
    portfolio: { hook: 'portfolio', context: { include_performance: true } },
    market: { hook: 'marketData', params: { symbols: ['AAPL', 'GOOGL'] } }
  });

  // Sentiment analysis for specific query
  const sentiment = useSentimentData('AAPL stock performance', { 
    include_confidence: true 
  });

  // Chat history
  const chatHistory = useChatHistory({ limit: 20 });

  // Handle refresh actions
  const handleRefresh = (dataHook, hookName) => {
    analytics.trackComponent('DataRefresh', 'requested', { hook: hookName });
    dataHook.mutate();
  };

  // Handle error retry
  const handleRetry = (dataHook, hookName) => {
    analytics.trackComponent('DataRetry', 'requested', { hook: hookName });
    dataHook.mutate();
  };

  // Get loading state for multiple hooks
  const isLoading = profile.isLoading || portfolio.isLoading || marketData.isLoading;
  const hasErrors = profile.error || portfolio.error || marketData.error;

  // Calculate data freshness
  const getDataFreshness = (lastUpdated) => {
    if (!lastUpdated) return 'Unknown';
    const now = Date.now();
    const diff = now - new Date(lastUpdated).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom align="center">
        🔄 MCP Data Integration Demo
      </Typography>
      
      <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
        Demonstrating SWR-powered data fetching with MCP client integration
      </Typography>

      {/* Health Status */}
      <Box sx={{ mb: 3 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h6">System Health</Typography>
              {health.isLoading ? (
                <CircularProgress size={20} />
              ) : health.error ? (
                <Alert severity="error" sx={{ py: 0 }}>
                  Health check failed
                </Alert>
              ) : (
                <Chip 
                  label="Healthy" 
                  color="success" 
                  icon={<TrendingUp />}
                />
              )}
            </Box>
            
            {health.data && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Services: {health.data.services?.length || 0} active
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Performance: {health.data.performance?.response_time || 'N/A'}ms
                  </Typography>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Real-time Data Toggle */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">Real-time Data</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip 
            label={realTimeData.isConnected ? 'WebSocket' : 'Polling'} 
            color={realTimeData.isConnected ? 'success' : 'warning'}
            size="small"
          />
          <Button
            variant="outlined"
            size="small"
            onClick={() => setShowRealTime(!showRealTime)}
            startIcon={showRealTime ? <Visibility /> : <VisibilityOff />}
          >
            {showRealTime ? 'Hide' : 'Show'} Real-time
          </Button>
        </Box>
      </Box>

      {/* Real-time Data Display */}
      {showRealTime && realTimeData.data && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Live Market Data
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(realTimeData.data).map(([symbol, data]) => (
                  <Grid item xs={12} sm={6} md={3} key={symbol}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h6" color="primary">
                        {symbol}
                      </Typography>
                      <Typography variant="h5">
                        ${data.price?.toFixed(2) || 'N/A'}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color={data.change >= 0 ? 'success.main' : 'error.main'}
                      >
                        {data.change >= 0 ? '+' : ''}{data.change?.toFixed(2) || 'N/A'}%
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Main Data Tabs */}
      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="Profile & Portfolio" />
            <Tab label="Market Data" />
            <Tab label="Analysis & Insights" />
            <Tab label="Risk & Screening" />
            <Tab label="Multiple Sources" />
          </Tabs>

          {/* Tab 1: Profile & Portfolio */}
          {activeTab === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {/* Profile Data */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">User Profile</Typography>
                        <IconButton 
                          onClick={() => handleRefresh(profile, 'Profile')}
                          disabled={profile.isLoading}
                        >
                          <Refresh />
                        </IconButton>
                      </Box>
                      
                      {profile.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : profile.error ? (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          Failed to load profile
                          <Button size="small" onClick={() => handleRetry(profile, 'Profile')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : profile.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>ID:</strong> {profile.data.id}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Risk Level:</strong> {profile.data.risk_level || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Last Updated:</strong> {getDataFreshness(profile.data.updated_at)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No profile data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Portfolio Data */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Portfolio</Typography>
                        <IconButton 
                          onClick={() => handleRefresh(portfolio, 'Portfolio')}
                          disabled={portfolio.isLoading}
                        >
                          <Refresh />
                        </IconButton>
                      </Box>
                      
                      {portfolio.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : portfolio.error ? (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          Failed to load portfolio
                          <Button size="small" onClick={() => handleRetry(portfolio, 'Portfolio')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : portfolio.data ? (
                        <Box>
                          <Typography variant="h4" color="primary">
                            ${portfolio.data.total_value?.toLocaleString() || '0'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Holdings:</strong> {portfolio.data.holdings?.length || 0}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Last Updated:</strong> {getDataFreshness(portfolio.data.updated_at)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No portfolio data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Portfolio Optimization */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Portfolio Optimization
                      </Typography>
                      
                      {optimization.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : optimization.error ? (
                        <Alert severity="error">
                          Failed to load optimization
                          <Button size="small" onClick={() => handleRetry(optimization, 'Optimization')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : optimization.data ? (
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={4}>
                            <Typography variant="body1">
                              <strong>Expected Return:</strong> {(optimization.data.expected_return * 100).toFixed(2)}%
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <Typography variant="body1">
                              <strong>Risk Level:</strong> {optimization.data.risk_level}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <Typography variant="body1">
                              <strong>Rebalancing:</strong> {optimization.data.rebalancing_needed ? 'Yes' : 'No'}
                            </Typography>
                          </Grid>
                        </Grid>
                      ) : (
                        <Typography color="text.secondary">No optimization data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}

          {/* Tab 2: Market Data */}
          {activeTab === 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {/* Market Data */}
                <Grid item xs={12} md={8}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Market Data</Typography>
                        <IconButton 
                          onClick={() => handleRefresh(marketData, 'MarketData')}
                          disabled={marketData.isLoading}
                        >
                          <Refresh />
                        </IconButton>
                      </Box>
                      
                      {marketData.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : marketData.error ? (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          Failed to load market data
                          <Button size="small" onClick={() => handleRetry(marketData, 'MarketData')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : marketData.data ? (
                        <Grid container spacing={2}>
                          {Object.entries(marketData.data).map(([symbol, data]) => (
                            <Grid item xs={12} sm={6} md={3} key={symbol}>
                              <Paper sx={{ p: 2, textAlign: 'center' }}>
                                <Typography variant="h6" color="primary">
                                  {symbol}
                                </Typography>
                                <Typography variant="h5">
                                  ${data.price?.toFixed(2) || 'N/A'}
                                </Typography>
                                <Typography 
                                  variant="body2" 
                                  color={data.change >= 0 ? 'success.main' : 'error.main'}
                                >
                                  {data.change >= 0 ? '+' : ''}{data.change?.toFixed(2) || 'N/A'}%
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Volume: {data.volume?.toLocaleString() || 'N/A'}
                                </Typography>
                              </Paper>
                            </Grid>
                          ))}
                        </Grid>
                      ) : (
                        <Typography color="text.secondary">No market data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Market News */}
                <Grid item xs={12} md={4}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Market News
                      </Typography>
                      
                      {news.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : news.error ? (
                        <Alert severity="error">
                          Failed to load news
                          <Button size="small" onClick={() => handleRetry(news, 'News')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : news.data ? (
                        <List>
                          {news.data.slice(0, 5).map((item, index) => (
                            <ListItem key={index} sx={{ px: 0 }}>
                              <ListItemText
                                primary={item.title}
                                secondary={`${item.source} • ${getDataFreshness(item.published_at)}`}
                              />
                              {item.sentiment_score && (
                                <Chip
                                  label={`${(item.sentiment_score * 100).toFixed(0)}%`}
                                  size="small"
                                  color={item.sentiment_score > 0 ? 'success' : 'error'}
                                />
                              )}
                            </ListItem>
                          ))}
                        </List>
                      ) : (
                        <Typography color="text.secondary">No news data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}

          {/* Tab 3: Analysis & Insights */}
          {activeTab === 2 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {/* Company Profile */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">Company Profile: {selectedSymbol}</Typography>
                        <TextField
                          select
                          value={selectedSymbol}
                          onChange={(e) => handleSymbolChange(e.target.value)}
                          size="small"
                          sx={{ minWidth: 100 }}
                        >
                          {['AAPL', 'GOOGL', 'MSFT', 'TSLA'].map((symbol) => (
                            <option key={symbol} value={symbol}>
                              {symbol}
                            </option>
                          ))}
                        </TextField>
                      </Box>
                      
                      {companyProfile.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : companyProfile.error ? (
                        <Alert severity="error">
                          Failed to load company profile
                          <Button size="small" onClick={() => handleRetry(companyProfile, 'CompanyProfile')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : companyProfile.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Company:</strong> {companyProfile.data.name || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Sector:</strong> {companyProfile.data.sector || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Market Cap:</strong> ${companyProfile.data.market_cap?.toLocaleString() || 'N/A'}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No company data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* AI Insights */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        AI Insights: {selectedSymbol}
                      </Typography>
                      
                      {aiInsights.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : aiInsights.error ? (
                        <Alert severity="error">
                          Failed to load AI insights
                          <Button size="small" onClick={() => handleRetry(aiInsights, 'AIInsights')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : aiInsights.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Analysis:</strong> {aiInsights.data.analysis?.summary || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Prediction:</strong> {aiInsights.data.predictions?.outlook || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Risk Factors:</strong> {aiInsights.data.risk_factors?.length || 0}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No AI insights</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Sentiment Analysis */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Sentiment Analysis
                      </Typography>
                      
                      {sentiment.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : sentiment.error ? (
                        <Alert severity="error">
                          Failed to load sentiment
                          <Button size="small" onClick={() => handleRetry(sentiment, 'Sentiment')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : sentiment.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Query:</strong> AAPL stock performance
                          </Typography>
                          <Typography variant="body1">
                            <strong>Confidence:</strong> {(sentiment.data.confidence * 100).toFixed(1)}%
                          </Typography>
                          <Typography variant="body1">
                            <strong>Sources:</strong> {sentiment.data.sources?.length || 0}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No sentiment data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}

          {/* Tab 4: Risk & Screening */}
          {activeTab === 3 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {/* Risk Profile */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Risk Profile
                      </Typography>
                      
                      {riskProfile.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : riskProfile.error ? (
                        <Alert severity="error">
                          Failed to load risk profile
                          <Button size="small" onClick={() => handleRetry(riskProfile, 'RiskProfile')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : riskProfile.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Risk Level:</strong> {riskProfile.data.risk_level || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Questionnaire:</strong> {riskProfile.data.questionnaire ? 'Completed' : 'Pending'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Recommendations:</strong> {riskProfile.data.recommendations?.length || 0}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No risk profile data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Risk Assessment */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Risk Assessment
                      </Typography>
                      
                      {riskAssessment.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : riskAssessment.error ? (
                        <Alert severity="error">
                          Failed to load risk assessment
                          <Button size="small" onClick={() => handleRetry(riskAssessment, 'RiskAssessment')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : riskAssessment.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Risk Score:</strong> {riskAssessment.data.risk_score || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Risk Level:</strong> {riskAssessment.data.risk_level || 'N/A'}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Recommendations:</strong> {riskAssessment.data.recommendations?.length || 0}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No risk assessment data</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Stock Screening */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Stock Screening
                      </Typography>
                      
                      <Box sx={{ mb: 2 }}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={3}>
                            <TextField
                              label="Min Market Cap ($B)"
                              type="number"
                              value={screeningCriteria.minMarketCap / 1000000000}
                              onChange={(e) => setScreeningCriteria(prev => ({
                                ...prev,
                                minMarketCap: parseFloat(e.target.value) * 1000000000
                              }))}
                              size="small"
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <TextField
                              label="Max P/E"
                              type="number"
                              value={screeningCriteria.maxPE}
                              onChange={(e) => setScreeningCriteria(prev => ({
                                ...prev,
                                maxPE: parseFloat(e.target.value)
                              }))}
                              size="small"
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <TextField
                              label="Min Dividend Yield (%)"
                              type="number"
                              value={screeningCriteria.minDividendYield * 100}
                              onChange={(e) => setScreeningCriteria(prev => ({
                                ...prev,
                                minDividendYield: parseFloat(e.target.value) / 100
                              }))}
                              size="small"
                            />
                          </Grid>
                        </Grid>
                      </Box>
                      
                      {screening.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : screening.error ? (
                        <Alert severity="error">
                          Failed to load screening results
                          <Button size="small" onClick={() => handleRetry(screening, 'Screening')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : screening.data ? (
                        <Box>
                          <Typography variant="body1" gutterBottom>
                            <strong>Results:</strong> {screening.data.length} stocks found
                          </Typography>
                          <Grid container spacing={1}>
                            {screening.data.slice(0, 6).map((stock, index) => (
                              <Grid item xs={12} sm={6} md={4} key={index}>
                                <Chip
                                  label={stock.symbol}
                                  variant="outlined"
                                  size="small"
                                />
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No screening results</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}

          {/* Tab 5: Multiple Sources */}
          {activeTab === 4 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {/* Multiple Data Sources */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Multiple Data Sources
                      </Typography>
                      
                      <Grid container spacing={2}>
                        {Object.entries(multipleData).map(([key, data]) => (
                          <Grid item xs={12} md={4} key={key}>
                            <Paper sx={{ p: 2 }}>
                              <Typography variant="subtitle1" gutterBottom>
                                {key.charAt(0).toUpperCase() + key.slice(1)}
                              </Typography>
                              
                              {data.isLoading ? (
                                <CircularProgress size={20} />
                              ) : data.error ? (
                                <Alert severity="error" sx={{ py: 0 }}>
                                  Error
                                </Alert>
                              ) : data.data ? (
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    Data loaded
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Last updated: {getDataFreshness(data.data.updated_at)}
                                  </Typography>
                                </Box>
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  No data
                                </Typography>
                              )}
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                {/* User Recommendations */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        User Recommendations
                      </Typography>
                      
                      {recommendations.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : recommendations.error ? (
                        <Alert severity="error">
                          Failed to load recommendations
                          <Button size="small" onClick={() => handleRetry(recommendations, 'Recommendations')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : recommendations.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Portfolio Suggestions:</strong> {recommendations.data.portfolio_suggestions?.length || 0}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Learning Resources:</strong> {recommendations.data.learning_resources?.length || 0}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No recommendations</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Chat History */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Chat History
                      </Typography>
                      
                      {chatHistory.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                          <CircularProgress />
                        </Box>
                      ) : chatHistory.error ? (
                        <Alert severity="error">
                          Failed to load chat history
                          <Button size="small" onClick={() => handleRetry(chatHistory, 'ChatHistory')}>
                            Retry
                          </Button>
                        </Alert>
                      ) : chatHistory.data ? (
                        <Box>
                          <Typography variant="body1">
                            <strong>Messages:</strong> {chatHistory.data.length}
                          </Typography>
                          <Typography variant="body1">
                            <strong>Last Activity:</strong> {getDataFreshness(chatHistory.data[0]?.timestamp)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography color="text.secondary">No chat history</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Analytics Summary (Development Only) */}
      {import.meta?.env?.MODE === 'development' && (
        <Box sx={{ mt: 4, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Analytics Summary (Dev Only)
          </Typography>
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(analytics.getComponentAnalytics(), null, 2)}
          </pre>
        </Box>
      )}
    </Container>
  );
}

export default MCPDataIntegrationDemo;
