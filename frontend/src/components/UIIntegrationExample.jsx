import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Button,
  Chip,
  Alert,
  Divider
} from '@mui/material';
import {
  Dashboard,
  TrendingUp,
  AccountBalance,
  ShowChart,
  Psychology,
  Analytics
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAnalytics } from '../hooks/useAnalytics';
import {
  RiskProfileCard,
  PortfolioSummary,
  MarketDataWidget,
  FinancialChat
} from './index';

export function UIIntegrationExample() {
  const [activeTab, setActiveTab] = useState(0);
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' or 'compact'
  
  const analytics = useAnalytics('UIIntegrationExample');

  // Track component interactions
  const handleTabChange = (event, newValue) => {
    analytics.trackComponent('TabNavigation', 'changed', { 
      from: activeTab, 
      to: newValue 
    });
    setActiveTab(newValue);
  };

  const handleLayoutToggle = () => {
    const newMode = layoutMode === 'grid' ? 'compact' : 'grid';
    analytics.trackComponent('LayoutToggle', 'clicked', { 
      from: layoutMode, 
      to: newMode 
    });
    setLayoutMode(newMode);
  };

  const handleComponentInteraction = (componentName, action, data = {}) => {
    analytics.trackComponent(componentName, action, {
      ...data,
      dashboardContext: 'ui_integration_example'
    });
  };

  const handleFeatureUsage = (featureName, properties = {}) => {
    analytics.trackFeatureUsage(featureName, {
      ...properties,
      dashboardContext: 'ui_integration_example'
    });
  };

  const tabs = [
    { label: 'Dashboard', icon: <Dashboard />, value: 0 },
    { label: 'Portfolio', icon: <AccountBalance />, value: 1 },
    { label: 'Market Data', icon: <ShowChart />, value: 2 },
    { label: 'Risk Analysis', icon: <Psychology />, value: 3 },
    { label: 'AI Chat', icon: <Analytics />, value: 4 }
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" gutterBottom>
          🎯 MCP UI Integration Example
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Demonstrating seamless integration of MCP data hooks with UI components
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
          <Button
            variant="outlined"
            onClick={handleLayoutToggle}
            startIcon={layoutMode === 'grid' ? <TrendingUp /> : <Dashboard />}
          >
            {layoutMode === 'grid' ? 'Switch to Compact' : 'Switch to Grid'}
          </Button>
          
          <Chip 
            label={`${layoutMode.charAt(0).toUpperCase() + layoutMode.slice(1)} Layout`}
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Navigation Tabs */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 1 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ minHeight: 48 }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
                sx={{ minHeight: 48 }}
              />
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Main Content */}
      {/* AnimatePresence mode="wait"> */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Dashboard Tab */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              {/* Risk Profile Card */}
              <Grid item xs={12} md={6} lg={4}>
                <RiskProfileCard
                  onInteraction={(action, data) => handleComponentInteraction('RiskProfileCard', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  showDetails={layoutMode === 'grid'}
                  compact={layoutMode === 'compact'}
                />
              </Grid>

              {/* Portfolio Summary */}
              <Grid item xs={12} md={6} lg={8}>
                <PortfolioSummary
                  onInteraction={(action, data) => handleComponentInteraction('PortfolioSummary', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  showHoldings={layoutMode === 'grid'}
                  showAllocation={layoutMode === 'grid'}
                  compact={layoutMode === 'compact'}
                />
              </Grid>

              {/* Market Data Widget */}
              <Grid item xs={12}>
                <MarketDataWidget
                  onInteraction={(action, data) => handleComponentInteraction('MarketDataWidget', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  defaultSymbols={['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'META']}
                  maxSymbols={layoutMode === 'grid' ? 12 : 6}
                  showRealTime={true}
                  compact={layoutMode === 'compact'}
                />
              </Grid>
            </Grid>
          )}

          {/* Portfolio Tab */}
          {activeTab === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <PortfolioSummary
                  onInteraction={(action, data) => handleComponentInteraction('PortfolioSummary', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  showHoldings={true}
                  showAllocation={true}
                  compact={false}
                />
              </Grid>
            </Grid>
          )}

          {/* Market Data Tab */}
          {activeTab === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <MarketDataWidget
                  onInteraction={(action, data) => handleComponentInteraction('MarketDataWidget', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  defaultSymbols={['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN', 'META', 'NVDA', 'AMD']}
                  maxSymbols={16}
                  showRealTime={true}
                  compact={false}
                />
              </Grid>
            </Grid>
          )}

          {/* Risk Analysis Tab */}
          {activeTab === 3 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <RiskProfileCard
                  onInteraction={(action, data) => handleComponentInteraction('RiskProfileCard', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                  showDetails={true}
                  compact={false}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Risk Assessment Summary
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      This component demonstrates how to integrate risk assessment data from MCP hooks.
                    </Typography>
                    <Alert severity="info">
                      Risk assessment data would be displayed here using the useRiskAssessment hook.
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* AI Chat Tab */}
          {activeTab === 4 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FinancialChat
                  onInteraction={(action, data) => handleComponentInteraction('FinancialChat', action, data)}
                  onFeatureUsage={(feature, properties) => handleFeatureUsage(feature, properties)}
                />
              </Grid>
            </Grid>
          )}
        </motion.div>
      {/* </AnimatePresence> */}

      {/* Integration Benefits */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚀 Integration Benefits
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Automatic Data Management
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • SWR handles caching, deduplication, and background updates automatically
                • Components automatically refresh when data changes
                • Error handling and retry logic built-in
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Real-time Updates
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • WebSocket integration with polling fallback
                • Live market data updates
                • Connection status monitoring
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Analytics Integration
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Every interaction automatically tracked
                • Performance metrics and error logging
                • User behavior analysis
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                Responsive Design
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Compact and grid layout modes
                • Mobile-responsive components
                • Adaptive data display
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Usage Examples */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            💡 Usage Examples
          </Typography>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Basic Component Usage
            </Typography>
            <Box component="pre" sx={{ 
              bgcolor: 'grey.100', 
              p: 2, 
              borderRadius: 1, 
              fontSize: '0.8rem',
              overflow: 'auto'
            }}>
{`// Simple usage with automatic data fetching
<RiskProfileCard />

// With interaction tracking
<RiskProfileCard
  onInteraction={(action, data) => 
    console.log('Interaction:', action, data)
  }
  onFeatureUsage={(feature, properties) => 
    console.log('Feature used:', feature, properties)
  }
/>

// Compact mode for mobile
<RiskProfileCard compact={true} />`}
            </Box>
          </Box>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Custom Data Context
            </Typography>
            <Box component="pre" sx={{ 
              bgcolor: 'grey.100', 
              p: 2, 
              borderRadius: 1, 
              fontSize: '0.8rem',
              overflow: 'auto'
            }}>
{`// Portfolio with specific data requirements
<PortfolioSummary
  showHoldings={true}
  showAllocation={true}
  compact={false}
/>

// Market data with custom symbols
<MarketDataWidget
  defaultSymbols={['AAPL', 'GOOGL', 'MSFT']}
  maxSymbols={8}
  showRealTime={true}
/>`}
            </Box>
          </Box>
          
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Layout Management
            </Typography>
            <Box component="pre" sx={{ 
              bgcolor: 'grey.100', 
              p: 2, 
              borderRadius: 1, 
              fontSize: '0.8rem',
              overflow: 'auto'
            }}>
{`// Responsive grid layout
<Grid container spacing={3}>
  <Grid item xs={12} md={6} lg={4}>
    <RiskProfileCard compact={isMobile} />
  </Grid>
  <Grid item xs={12} md={6} lg={8}>
    <PortfolioSummary compact={isMobile} />
  </Grid>
</Grid>`}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Analytics Summary (Development Only) */}
      {process.env.NODE_ENV === 'development' && (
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

export default UIIntegrationExample;
