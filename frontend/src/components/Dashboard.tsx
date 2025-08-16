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
  IntegrationChecklistDemo
} from './index';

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
  const TAB_CONFIG = [
    { label: 'Dashboard', key: 'dashboard', icon: '📊' },
    { label: 'System Test', key: 'system-test', icon: '🧪' },
    { label: 'Error Recovery', key: 'error-recovery', icon: '🔄' },
    { label: 'Performance', key: 'performance', icon: '⚡' },
    { label: 'Integration', key: 'integration', icon: '🔗' },
    { label: 'Advanced Analytics', key: 'advanced-analytics', icon: '📈' },
    { label: 'Portfolio Optimizer', key: 'portfolio-optimizer', icon: '🎯' },
    { label: 'Advanced Features', key: 'advanced-features', icon: '🚀' },
    { label: 'Performance Dashboard', key: 'performance-dashboard', icon: '📊' }
  ];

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
    // Smooth scroll to top when changing tabs
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNotificationClose = useCallback(() => {
    setNotification(prev => ({ ...prev, open: false }));
  }, []);

  // Loading component for lazy-loaded components
  const LoadingFallback = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
      <CircularProgress size={60} />
      <Typography variant="h6" sx={{ ml: 2 }}>
        Loading...
      </Typography>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
              MCP Financial Analytics Platform
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Advanced financial analysis and portfolio management
            </Typography>
          </Box>
          <ThemeToggle darkMode={darkMode} setDarkMode={handleDarkModeToggle} />
        </Box>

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
                    <Paper elevation={3} sx={{ p: 1, minHeight: 400, height: 'fit-content' }}>
                      <PortfolioChart />
                    </Paper>
                  </ErrorBoundary>
                </Grid>

                {/* News Sentiment */}
                <Grid item xs={12} lg={6}>
                  <ErrorBoundary fallback={<ErrorFallback component="News" />}>
                    <Paper elevation={3} sx={{ p: 1, minHeight: 400, height: 'fit-content' }}>
                      <NewsSentimentFeed />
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
              </Grid>
            )}

            {/* System Test Tab */}
            {activeTab === 1 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    System Test & Validation
                  </Typography>
                  <SystemTest />
                </Box>
              </Grow>
            )}

            {/* Error Recovery Demo Tab */}
            {activeTab === 2 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Advanced Error Recovery & Circuit Breaker
                  </Typography>
                  <ErrorBoundary fallback={<ErrorFallback component="Error Recovery" />}>
                    <ErrorRecoveryDemo />
                  </ErrorBoundary>
                </Box>
              </Grow>
            )}

            {/* Performance Optimization Demo Tab */}
            {activeTab === 3 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Performance Optimization & Monitoring
                  </Typography>
                  <Suspense fallback={<LoadingFallback />}>
                    <PerformanceOptimizationDemo />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Integration Checklist Demo Tab */}
            {activeTab === 4 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Integration Health Check & Validation
                  </Typography>
                  <Suspense fallback={<LoadingFallback />}>
                    <IntegrationChecklistDemo />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Advanced Analytics Tab */}
            {activeTab === 5 && (
              <Grow in={true} timeout={400}>
                <Box>
                  <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Advanced Analytics & Insights
                  </Typography>
                  <Suspense fallback={<LoadingFallback />}>
                    <LazyAdvancedAnalytics />
                  </Suspense>
                </Box>
              </Grow>
            )}

            {/* Portfolio Optimizer Tab */}
                               {activeTab === 6 && (
                     <Grow in={true} timeout={400}>
                       <Box>
                         <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                           Portfolio Optimization & Risk Management
                         </Typography>
                         <Suspense fallback={<LoadingFallback />}>
                           <LazyPortfolioOptimizer />
                         </Suspense>
                       </Box>
                     </Grow>
                   )}
                   {activeTab === 7 && (
                     <Grow in={true} timeout={400}>
                       <Box>
                         <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                           Advanced Financial Analytics & AI Optimization
                         </Typography>
                         <Suspense fallback={<LoadingFallback />}>
                           <LazyAdvancedFeatures />
                         </Suspense>
                       </Box>
                     </Grow>
                   )}

                   {/* Performance Dashboard Tab */}
                   {activeTab === 8 && (
                     <Grow in={true} timeout={400}>
                       <Box>
                         <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                           Performance Monitoring & Optimization
                         </Typography>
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
      color: 'error.contrastText'
    }}>
      <Typography variant="h6" gutterBottom>
        ⚠️ {component} Component Error
      </Typography>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Something went wrong with the {component.toLowerCase()} component.
      </Typography>
      <Typography variant="caption" sx={{ opacity: 0.8 }}>
        The error has been logged and our team has been notified.
      </Typography>
    </Box>
  );
}
