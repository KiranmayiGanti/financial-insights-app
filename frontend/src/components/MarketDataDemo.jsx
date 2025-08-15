import React, { useState } from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Card, 
  CardContent, 
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Alert,
  Divider
} from '@mui/material';
import { motion } from 'framer-motion';
import MarketDataGrid from './MarketDataGrid';
import PriceCard from './PriceCard';

// Sample market data for demonstration
const SAMPLE_DATA = {
  AAPL: {
    price: 185.64,
    change_percent: 2.34,
    volume: 45678900,
    market_cap: 2900000000000,
    pe_ratio: 28.45,
    company_name: 'Apple Inc.',
    sparkline: [180, 182, 181, 183, 185, 184, 185.64]
  },
  NVDA: {
    price: 485.09,
    change_percent: -1.23,
    volume: 23456700,
    market_cap: 1200000000000,
    pe_ratio: 45.67,
    company_name: 'NVIDIA Corporation',
    sparkline: [490, 488, 489, 487, 486, 485.5, 485.09]
  },
  TSLA: {
    price: 178.50,
    change_percent: 5.67,
    volume: 67890100,
    market_cap: 567000000000,
    pe_ratio: 67.89,
    company_name: 'Tesla, Inc.',
    sparkline: [170, 172, 175, 173, 176, 177, 178.50]
  }
};

export function MarketDataDemo() {
  const [showLiveData, setShowLiveData] = useState(false);
  const [demoMode, setDemoMode] = useState(true);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h3" component="h1" gutterBottom align="center" fontWeight="bold">
          📊 Real-Time Market Data Demo
        </Typography>
        <Typography variant="h6" color="text.secondary" align="center" gutterBottom>
          Live WebSocket integration with fallback to cached data
        </Typography>
      </motion.div>

      {/* Demo Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card sx={{ mb: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Demo Controls
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Toggle between demo mode and live WebSocket connections
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={demoMode}
                        onChange={(e) => setDemoMode(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Demo Mode (Sample Data)"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={showLiveData}
                        onChange={(e) => setShowLiveData(e.target.checked)}
                        disabled={!demoMode}
                        color="primary"
                      />
                    }
                    label="Simulate Live Updates"
                  />
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Information Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', bgcolor: 'success.light' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="success.dark">
                  🚀 Real-Time Updates
                </Typography>
                <Typography variant="body2" color="success.dark">
                  WebSocket connections provide instant price updates with sub-second latency.
                  Automatic reconnection ensures data continuity.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', bgcolor: 'info.light' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="info.dark">
                  🔄 Fallback System
                </Typography>
                <Typography variant="body2" color="info.dark">
                  When WebSocket is unavailable, the system automatically falls back to cached data
                  via REST API, ensuring users always see current information.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', bgcolor: 'warning.light' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="warning.dark">
                  📱 Responsive Design
                </Typography>
                <Typography variant="body2" color="warning.dark">
                  Optimized for all devices with smooth animations and intuitive controls.
                  Real-time data visualization with interactive charts.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>

      {/* Demo Mode Alert */}
      {demoMode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Alert severity="info" sx={{ mb: 4 }}>
            <Typography variant="body2">
              <strong>Demo Mode Active:</strong> This is showing sample market data. 
              In production, this would connect to real WebSocket feeds for live market updates.
              The system automatically handles connection states and fallbacks.
            </Typography>
          </Alert>
        </motion.div>
      )}

      {/* Individual Price Cards Demo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Individual Price Cards
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {Object.entries(SAMPLE_DATA).map(([ticker, data], index) => (
            <Grid item xs={12} md={4} key={ticker}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
              >
                <PriceCard 
                  ticker={ticker}
                  demoData={demoMode ? data : undefined}
                />
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>

      <Divider sx={{ my: 4 }} />

      {/* Full Market Data Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.0 }}
      >
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Complete Market Data Grid
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Interactive grid with search, filtering, and real-time updates. 
          Add/remove tickers and refresh data on demand.
        </Typography>
        
        <MarketDataGrid />
      </motion.div>

      {/* Technical Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.2 }}
      >
        <Card sx={{ mt: 4, bgcolor: 'background.paper' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🔧 Technical Implementation
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  WebSocket Integration:
                </Typography>
                <Typography variant="body2" color="text.secondary" component="div">
                  • Real-time data streaming via WebSocket connections<br/>
                  • Automatic reconnection with exponential backoff<br/>
                  • Connection state monitoring and status indicators<br/>
                  • Message queuing and error handling
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Fallback System:
                </Typography>
                <Typography variant="body2" color="text.secondary" component="div">
                  • SWR for efficient data fetching and caching<br/>
                  • Graceful degradation when WebSocket unavailable<br/>
                  • Background data refresh every 30 seconds<br/>
                  • User notification of data source changes
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
}

export default MarketDataDemo;
