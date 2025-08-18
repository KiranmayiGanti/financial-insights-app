import { useState, useMemo, useCallback, Suspense, lazy } from 'react';
import { 
  Box, Grid, CssBaseline, Container, Paper, 
  ThemeProvider, createTheme, Tabs, Tab, Typography,
  CircularProgress, Alert, Snackbar, Fade, Grow
} from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import { 
  RiskProfileCard, 
  PortfolioChart,
  NewsSentimentFeed,
  ThemeToggle,
  SystemTest,
  ErrorRecoveryDemo,
  PerformanceOptimizationDemo,
  IntegrationChecklistDemo,
  APIStatusCard,
  APITestPanel,
  RealTimeData
} from './index';
import HelpGuide from './HelpGuide.jsx';
import usePerformanceMonitor from '../hooks/usePerformanceMonitor';
import useOptimizedScroll from '../hooks/useOptimizedScroll';

  // Lazy load heavy components for better performance
  const LazyAdvancedAnalytics = lazy(() => import('./AdvancedAnalytics.jsx'));
  const LazyPortfolioOptimizer = lazy(() => import('./PortfolioOptimizer.jsx'));
  const LazyAdvancedFeatures = lazy(() => import('./AdvancedFeaturesDashboard.jsx'));
  const LazyPerformanceDashboard = lazy(() => import('./PerformanceDashboard.jsx'));
const LazyLangChainChat = lazy(() => import('./LangChainChat.jsx'));

// Extend the Material-UI theme to include financial colors
declare module '@mui/material/styles' {
  interface Palette {
    financial: {
      gain: string;
      loss: string;
      neutral: string;
      primary: string;
      secondary: string;
    };
  }
  interface PaletteOptions {
    financial?: {
      gain?: string;
      loss?: string;
      neutral?: string;
      primary?: string;
      secondary?: string;
    };
  }
}

  // Tab configuration for better maintainability
  // Check if we're in development mode
  const isDevelopment = (import.meta as any)?.env?.MODE === 'development' || window.location.hostname === 'localhost';
  
  // Production tabs (always visible)
  const PRODUCTION_TABS = [
    { label: 'Dashboard', key: 'dashboard', icon: '📊' },
    { label: 'Real-Time Data', key: 'real-time', icon: '🚀' },
    { label: 'Advanced Analytics', key: 'advanced-analytics', icon: '📈' },
    { label: 'Portfolio Optimizer', key: 'portfolio-optimizer', icon: '🎯' },
    { label: 'Advanced Features', key: 'advanced-features', icon: '🚀' },
    { label: 'Performance Dashboard', key: 'performance-dashboard', icon: '📊' }
  ];
  
  // Development tabs (only visible in development)
  const DEVELOPMENT_TABS = [
    { label: 'API Testing', key: 'api-testing', icon: '🧪' },
    { label: 'System Test', key: 'system-test', icon: '🔧' },
    { label: 'Error Recovery', key: 'error-recovery', icon: '🔄' },
    { label: 'Performance', key: 'performance', icon: '⚡' },
    { label: 'Integration', key: 'integration', icon: '🔗' }
  ];
  
  // Combine tabs based on environment
  const TAB_CONFIG = isDevelopment ? [...PRODUCTION_TABS, ...DEVELOPMENT_TABS] : PRODUCTION_TABS;

export default function Dashboard() {
  const [darkMode, setDarkMode] = useState(() => {
    // Initialize from localStorage if available
    const saved = localStorage.getItem('dashboard-dark-mode');
    return saved ? JSON.parse(saved) : false;
  });
  const [activeTab, setActiveTab] = useState(0);
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    open: boolean;
  }>({ message: '', type: 'info', open: false });

  // Performance monitoring to detect infinite loops and performance issues
  const performanceStats = usePerformanceMonitor('Dashboard', 100, 3000);

  // Optimized scroll hook to prevent anchoring issues
  const { scrollToTop } = useOptimizedScroll(
    { threshold: 50, debounceMs: 200, maxCallsPerSecond: 2 },
    { behavior: 'instant' }
  );

  // Memoize theme creation to prevent infinite re-renders
  const theme = useMemo(() => createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      financial: {
        gain: '#4caf50',
        loss: '#f44336',
        neutral: '#9e9e9e',
        primary: '#2196f3',
        secondary: '#ff9800'
      },
      background: {
        default: darkMode ? '#121212' : '#f5f5f5',
        paper: darkMode ? '#1e1e1e' : '#ffffff'
      }
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            transition: 'all 0.3s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: darkMode ? '0 8px 25px rgba(0,0,0,0.3)' : '0 8px 25px rgba(0,0,0,0.1)'
            }
          }
        }
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 64,
            fontSize: '0.95rem',
            fontWeight: 500
          }
        }
      }
    }
  }), [darkMode]);

  // Persist dark mode preference
  const handleDarkModeToggle = useCallback((newMode: boolean) => {
    setDarkMode(newMode);
    localStorage.setItem('dashboard-dark-mode', JSON.stringify(newMode));
    setNotification({
      message: `Switched to ${newMode ? 'dark' : 'light'} mode`,
      type: 'info',
      open: true
    });
  }, []);

  const handleTabChange = useCallback((_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    // Only scroll to top when changing tabs, not on every render
    if (newValue !== activeTab) {
      // Use optimized scroll to prevent anchoring issues
      scrollToTop();
    }
  }, [activeTab, scrollToTop]);

  const handleNotificationClose = useCallback(() => {
    setNotification(prev => ({ ...prev, open: false }));
  }, []);

  // Loading component for lazy-loaded components - enhanced version below

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
              Financial Analytics Platform
              <HelpGuide tabName="dashboard" variant="compact" />
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Advanced financial analysis and portfolio management
            </Typography>
            {!isDevelopment && (
              <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 1 }}>
                🚀 Production Mode - Optimized for end users
              </Typography>
            )}
            {isDevelopment && (
              <Typography variant="caption" color="warning.main" sx={{ display: 'block', mt: 1 }}>
                🧪 Development Mode - All features available
              </Typography>
            )}
            {/* Performance Monitor Display */}
            {isDevelopment && performanceStats.hasWarning && (
              <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
                ⚠️ Performance Warning: {performanceStats.renderCount} renders detected
              </Typography>
            )}
          </Box>
          <ThemeToggle darkMode={darkMode} setDarkMode={handleDarkModeToggle} />
        </Box>
        
        {/* Help Guide for Dashboard */}
        <HelpGuide tabName="dashboard" variant="inline" />

        {/* Main Navigation Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="Platform sections"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTabs-scrollButtons': {
                '&.Mui-disabled': { opacity: 0.3 }
              }
            }}
          >
            {TAB_CONFIG.map((tab, _index) => (
              <Tab 
                key={tab.key}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </Box>
                }
                aria-label={`${tab.label} tab`}
              />
            ))}
          </Tabs>
        </Box>

        {/* Tab Content with Fade Transitions */}
        <Fade in={true} timeout={300}>
          <Box>
            {/* Dashboard Tab */}
            {activeTab === 0 && (
              <Grow in={true} timeout={400}>
                <Grid container spacing={3} sx={{ 
                  minHeight: 'auto',
                  '& .MuiGrid-item': {
                    display: 'flex',
                    flexDirection: 'column'
                  }
                }}>
                  {/* Risk Profile */}
                  <Grid item xs={12} md={6} lg={4}>
                    <ErrorBoundary fallback={<ErrorFallback component="Risk Profile" />}>
                      <Paper elevation={3} sx={{ p: 2, minHeight: 300, height: 'fit-content' }}>
                        <RiskProfileCard 
                          riskLevel="balanced"
                          alignment={75}
                        />
                      </Paper>
                    </ErrorBoundary>
                  </Grid>

                  {/* Portfolio Allocation */}
                  <Grid item xs={12} md={6} lg={8}>
                    <ErrorBoundary fallback={<ErrorFallback component="Portfolio" />}>
                      <Paper elevation={3} sx={{ 
                        p: 1, 
                        minHeight: 400, 
                        maxHeight: 600,
                        height: 'fit-content',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                      }}>
                        <Suspense fallback={<LoadingFallback />}>
                          <PortfolioChart />
                        </Suspense>
                      </Paper>
                    </ErrorBoundary>
                  </Grid>

                  {/* News Sentiment */}
                  <Grid item xs={12} lg={6}>
                    <ErrorBoundary fallback={<ErrorFallback component="News" />}>
                      <Paper elevation={3} sx={{ p: 1, minHeight: 400, height: 'fit-content' }}>
                        <Suspense fallback={<LoadingFallback />}>
                          <NewsSentimentFeed />
                        </Suspense>
                      </Paper>
                    </ErrorBoundary>
                  </Grid>

                  {/* AI Financial Chat Interface */}
                  <Grid item xs={12} lg={6}>
                    <ErrorBoundary fallback={<ErrorFallback component="AI Chat" />}>
                      <Paper elevation={3} sx={{ p: 1, minHeight: 400, height: 'fit-content' }}>
                        <Suspense fallback={<LoadingFallback />}>
                          <LazyLangChainChat />
                        </Suspense>
                      </Paper>
                    </ErrorBoundary>
                  </Grid>

                  {/* API Status Card */}
                  <Grid item xs={12} lg={6}>
                    <ErrorBoundary fallback={<ErrorFallback component="API Status" />}>
                      <Paper elevation={3} sx={{ p: 1, minHeight: 300, height: 'fit-content' }}>
                        <Suspense fallback={<LoadingFallback />}>
                          <APIStatusCard />
                        </Suspense>
                      </Paper>
                    </ErrorBoundary>
                  </Grid>

                  {/* API Test Panel */}
                  <Grid item xs={12} lg={6}>
                    <ErrorBoundary fallback={<ErrorFallback component="API Test Panel" />}>
                      <Paper elevation={3} sx={{ p: 1, minHeight: 300, height: 'fit-content' }}>
                        <Suspense fallback={<LoadingFallback />}>
                          <APITestPanel />
                        </Suspense>
                      </Paper>
                    </ErrorBoundary>
                  </Grid>
                </Grid>
              </Grow>
            )}

            {/* API Testing Tab - Development Only */}
            {isDevelopment && activeTab === PRODUCTION_TABS.length && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    🧪 API Testing & Monitoring
                  </Typography>
                  
                  {/* Help Guide for API Testing */}
                  <HelpGuide tabName="api-testing" variant="inline" />
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} lg={6}>
                      <APIStatusCard />
                    </Grid>
                    <Grid item xs={12} lg={6}>
                      <APITestPanel />
                    </Grid>
                  </Grid>
                </Box>
              </Grow>
            )}

            {/* Real-Time Data Tab */}
            {activeTab === 1 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    🚀 Real-Time Financial Data Streaming
                  </Typography>
                  
                  {/* Help Guide for Real-Time Data */}
                  <HelpGuide tabName="real-time" variant="inline" />
                  
                  <ErrorBoundary fallback={<ErrorFallback component="Real-Time Data" />}>
                    <RealTimeData />
                  </ErrorBoundary>
                </Box>
              </Grow>
            )}

            {/* System Test Tab - Development Only */}
            {isDevelopment && activeTab === PRODUCTION_TABS.length + 1 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    System Test & Validation
                  </Typography>
                  
                  {/* Help Guide for System Testing */}
                  <HelpGuide tabName="system-test" variant="inline" />
                  
                  <SystemTest />
                </Box>
              </Grow>
            )}

            {/* Error Recovery Demo Tab - Development Only */}
            {isDevelopment && activeTab === PRODUCTION_TABS.length + 2 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Advanced Error Recovery & Circuit Breaker
                  </Typography>
                  
                  {/* Help Guide for Error Recovery */}
                  <HelpGuide tabName="error-recovery" variant="inline" />
                  
                  <ErrorBoundary fallback={<ErrorFallback component="Error Recovery" />}>
                    <ErrorRecoveryDemo />
                  </ErrorBoundary>
                </Box>
              </Grow>
            )}

            {/* Performance Optimization Demo Tab - Development Only */}
            {isDevelopment && activeTab === PRODUCTION_TABS.length + 3 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Performance Optimization & Monitoring
                  </Typography>
                  
                  {/* Help Guide for Performance Optimization */}
                  <HelpGuide tabName="performance" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <PerformanceOptimizationDemo />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Integration Checklist Demo Tab - Development Only */}
            {isDevelopment && activeTab === PRODUCTION_TABS.length + 4 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Integration Health Check & Validation
                  </Typography>
                  
                  {/* Help Guide for Integration */}
                  <HelpGuide tabName="integration" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <IntegrationChecklistDemo />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Advanced Analytics Tab */}
            {activeTab === 2 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Advanced Analytics & Insights
                  </Typography>
                  
                  {/* Help Guide for Advanced Analytics */}
                  <HelpGuide tabName="advanced-analytics" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <LazyAdvancedAnalytics />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Portfolio Optimizer Tab */}
            {activeTab === 3 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Portfolio Optimization & Risk Management
                  </Typography>
                  
                  {/* Help Guide for Portfolio Optimizer */}
                  <HelpGuide tabName="portfolio-optimizer" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <LazyPortfolioOptimizer />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Advanced Features Tab */}
            {activeTab === 4 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Advanced Financial Analytics & AI Optimization
                  </Typography>
                  
                  {/* Help Guide for Advanced Features */}
                  <HelpGuide tabName="advanced-features" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <LazyAdvancedFeatures />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Performance Dashboard Tab */}
            {activeTab === 5 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Performance Monitoring & Optimization
                  </Typography>
                  
                  {/* Help Guide for Performance Dashboard */}
                  <HelpGuide tabName="performance-dashboard" variant="inline" />
                  
                  <Suspense fallback={<LoadingFallback />}>
                    <LazyPerformanceDashboard />
                  </Suspense>
                </Box>
              </Grow>
            )}


          </Box>
        </Fade>

        {/* Notification System */}
        <Snackbar
          open={notification.open}
          autoHideDuration={4000}
          onClose={handleNotificationClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={handleNotificationClose} 
            severity={notification.type}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Container>
    </ThemeProvider>
  );
}

// Enhanced error fallback component
function ErrorFallback({ component }: { component: string }) {
  return (
    <Box sx={{ 
      p: 3, 
      textAlign: 'center',
      borderRadius: 2,
      bgcolor: 'error.light',
      color: 'error.contrastText',
      border: '1px solid',
      borderColor: 'error.main'
    }}>
      <Typography variant="h6" gutterBottom>
        ⚠️ {component} Component Error
      </Typography>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Something went wrong with the {component.toLowerCase()} component.
      </Typography>
      <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 2 }}>
        The error has been logged and our team has been notified.
      </Typography>
      <Box sx={{ mt: 2 }}>
        <Typography variant="caption" sx={{ display: 'block', mb: 1 }}>
          💡 Try refreshing the page or switching to a different tab.
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          If the problem persists, please contact support.
        </Typography>
      </Box>
    </Box>
  );
}

// Enhanced loading fallback component
function LoadingFallback() {
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: 400,
      gap: 2
    }}>
      <CircularProgress size={60} />
      <Typography variant="h6" sx={{ color: 'text.secondary' }}>
        Loading Component...
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', opacity: 0.7 }}>
        Please wait while we prepare your data
      </Typography>
    </Box>
  );
}
