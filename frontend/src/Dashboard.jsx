import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { 
  Box, Grid, CssBaseline, Container, Paper, 
  ThemeProvider, createTheme 
} from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import { 
  RiskProfileCard, 
  PortfolioChart,
  NewsSentimentFeed,
  FinancialChat,
  ThemeToggle
} from './components';
import { useMCPClient } from './services/mcpClient';
import { useAnalytics } from './hooks/useAnalytics';
import { usePageTracking } from './hooks/useAnalytics';

const fetcher = (url) => fetch(url).then(res => res.json());

// Extend the Material-UI theme to include financial colors
declare module '@mui/material/styles' {
  interface Palette {
    financial: {
      gain: string;
      loss: string;
    };
  }
  interface PaletteOptions {
    financial?: {
      gain: string;
      loss: string;
    };
  }
}

export default function Dashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Initialize MCP client and analytics
  const mcp = useMCPClient();
  const analytics = useAnalytics('Dashboard');
  
  // Track page view
  usePageTracking('dashboard');
  
  // Track theme changes
  useEffect(() => {
    analytics.trackEngagement('theme_change', { 
      theme: darkMode ? 'dark' : 'light' 
    });
  }, [darkMode, analytics]);

  // Enhanced data fetching with MCP client
  const { data: profile, error: profileError } = useSWR(
    'profile',
    async () => {
      try {
        analytics.trackFinancial('profile_requested', { source: 'dashboard' });
        
        const profileData = await mcp.getProfile({
          include_portfolio_summary: true,
          include_preferences: true,
          user_context: 'dashboard_view'
        });
        
        analytics.trackFinancial('profile_loaded', { 
          profileId: profileData.id,
          hasPreferences: !!profileData.preferences,
          hasPortfolioSummary: !!profileData.portfolio_summary
        });
        
        return profileData;
      } catch (error) {
        analytics.trackError(error, { context: 'profile_fetch' });
        throw error;
      }
    },
    { 
      refreshInterval: 30000,
      revalidateOnFocus: false,
      dedupingInterval: 15000
    }
  );

  const { data: portfolio, error: portfolioError } = useSWR(
    'portfolio',
    async () => {
      try {
        analytics.trackFinancial('portfolio_requested', { source: 'dashboard' });
        
        const portfolioData = await mcp.getPortfolio({
          include_holdings: true,
          include_performance: true,
          include_allocation: true,
          user_context: 'dashboard_view'
        });
        
        analytics.trackFinancial('portfolio_loaded', {
          holdingsCount: portfolioData.holdings?.length || 0,
          totalValue: portfolioData.total_value,
          performancePeriod: '1Y'
        });
        
        return portfolioData;
      } catch (error) {
        analytics.trackError(error, { context: 'portfolio_fetch' });
        throw error;
      }
    },
    { 
      refreshInterval: 15000,
      revalidateOnFocus: false,
      dedupingInterval: 10000
    }
  );

  const { data: sentiment, error: sentimentError } = useSWR(
    'sentiment',
    async () => {
      try {
        analytics.trackFinancial('sentiment_requested', { source: 'dashboard' });
        
        const sentimentData = await mcp.getMarketNews([], {
          limit: 10,
          include_sentiment: true,
          time_range: '24h',
          user_context: 'dashboard_view'
        });
        
        analytics.trackFinancial('sentiment_loaded', {
          articlesCount: sentimentData.length,
          averageSentiment: calculateAverageSentiment(sentimentData)
        });
        
        return sentimentData;
      } catch (error) {
        analytics.trackError(error, { context: 'sentiment_fetch' });
        throw error;
      }
    },
    { 
      refreshInterval: 60000,
      revalidateOnFocus: false,
      dedupingInterval: 30000
    }
  );

  // Calculate average sentiment from news data
  const calculateAverageSentiment = (newsData) => {
    if (!newsData || newsData.length === 0) return 0;
    
    const totalSentiment = newsData.reduce((sum, item) => {
      return sum + (item.sentiment_score || 0);
    }, 0);
    
    return Math.round((totalSentiment / newsData.length) * 100) / 100;
  };

  // Handle loading state
  useEffect(() => {
    if (profile || profileError) {
      setIsLoading(false);
    }
  }, [profile, profileError]);

  // Track dashboard interactions
  const handleComponentInteraction = (componentName, action, data = {}) => {
    analytics.trackComponent(componentName, action, {
      ...data,
      dashboardContext: 'main_view'
    });
  };

  // Track feature usage
  const handleFeatureUsage = (featureName, properties = {}) => {
    analytics.trackFeatureUsage(featureName, {
      ...properties,
      dashboardContext: 'main_view'
    });
  };

  // Create theme with financial colors
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      financial: {
        gain: '#4caf50',
        loss: '#f44336'
      }
    }
  });

  // Track dashboard mount
  useEffect(() => {
    analytics.trackComponent('Dashboard', 'mounted', {
      hasProfile: !!profile,
      hasPortfolio: !!portfolio,
      hasSentiment: !!sentiment,
      theme: darkMode ? 'dark' : 'light'
    });
  }, [analytics, profile, portfolio, sentiment, darkMode]);

  if (isLoading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <div>Loading Dashboard...</div>
          </Box>
        </Container>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <ThemeToggle 
            darkMode={darkMode} 
            setDarkMode={setDarkMode}
            onToggle={() => handleComponentInteraction('ThemeToggle', 'toggled')}
          />
        </Box>

        <Grid container spacing={3}>
          {/* Risk Profile */}
          <Grid item xs={12} md={6} lg={4}>
            <ErrorBoundary 
              fallback={<ErrorFallback component="Risk Profile" />}
              onError={(error) => analytics.trackError(error, { context: 'risk_profile_card' })}
            >
              <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
                <RiskProfileCard 
                  riskLevel={profile?.risk_level} 
                  alignment={profile?.alignment_score}
                  onInteraction={(action, data) => handleComponentInteraction('RiskProfileCard', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* Portfolio Allocation */}
          <Grid item xs={12} md={6} lg={8}>
            <ErrorBoundary 
              fallback={<ErrorFallback component="Portfolio" />}
              onError={(error) => analytics.trackError(error, { context: 'portfolio_chart' })}
            >
              <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
                <PortfolioChart 
                  allocations={portfolio?.allocations}
                  onInteraction={(action, data) => handleComponentInteraction('PortfolioChart', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* News Sentiment */}
          <Grid item xs={12} lg={6}>
            <ErrorBoundary 
              fallback={<ErrorFallback component="News" />}
              onError={(error) => analytics.trackError(error, { context: 'news_sentiment_feed' })}
            >
              <Paper elevation={3} sx={{ p: 2, height: 400 }}>
                <NewsSentimentFeed 
                  items={sentiment}
                  onInteraction={(action, data) => handleComponentInteraction('NewsSentimentFeed', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  onNewsRead={(newsId, category) => {
                    analytics.trackFinancial('news_read', { 
                      newsId, 
                      category, 
                      source: 'dashboard' 
                    });
                  }}
                />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* Chat Interface */}
          <Grid item xs={12} lg={6}>
            <ErrorBoundary 
              fallback={<ErrorFallback component="Chat" />}
              onError={(error) => analytics.trackError(error, { context: 'financial_chat' })}
            >
              <Paper elevation={3} sx={{ p: 2, height: 400 }}>
                <FinancialChat 
                  onInteraction={(action, data) => handleComponentInteraction('FinancialChat', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  onQuery={(query) => {
                    analytics.trackQuery(query, {
                      queryType: 'financial_advice',
                      component: 'dashboard_chat',
                      source: 'dashboard'
                    });
                  }}
                  onResponse={(response) => {
                    analytics.trackFinancial('chat_response', {
                      questionLength: response.question?.length || 0,
                      responseLength: response.answer?.length || 0,
                      hasSources: response.sources?.length > 0,
                      confidence: response.confidence,
                      source: 'dashboard'
                    });
                  }}
                />
              </Paper>
            </ErrorBoundary>
          </Grid>
        </Grid>

        {/* Analytics Summary (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ mt: 4, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
            <h4>Analytics Summary (Dev Only)</h4>
            <pre style={{ fontSize: '12px', overflow: 'auto' }}>
              {JSON.stringify(analytics.getComponentAnalytics(), null, 2)}
            </pre>
          </Box>
        )}
      </Container>
    </ThemeProvider>
  );
}

function ErrorFallback({ component, error }) {
  return (
    <div role="alert">
      <p>Failed to load {component}</p>
      {error && <pre>{error.message}</pre>}
    </div>
  );
}
