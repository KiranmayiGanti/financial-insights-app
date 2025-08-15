import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  Button,
  Alert,
  Skeleton,
  Paper,
  LinearProgress,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Refresh,
  Add,
  Remove,
  Search,
  ShowChart,
  Visibility,
  VisibilityOff,
  SignalCellular4Bar,
  SignalCellular3Bar,
  SignalCellular2Bar,
  SignalCellular1Bar,
  SignalCellular0Bar
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketData } from '../hooks/useMCPData';
import { useRealTimeData } from '../hooks/useMCPData';
import { useAnalytics } from '../hooks/useAnalytics';

// Loading skeleton component
const LoadingSkeleton = () => (
  <Card>
    <CardContent>
      <Skeleton variant="text" width="50%" height={32} />
      <Grid container spacing={2} sx={{ mt: 2 }}>
        {[1, 2, 3, 4].map((i) => (
          <Grid item xs={6} md={3} key={i}>
            <Skeleton variant="rectangular" height={80} />
          </Grid>
        ))}
      </Grid>
    </CardContent>
  </Card>
);

// Error state component
const ErrorState = ({ component, error, onRetry }) => (
  <Card>
    <CardContent>
      <Alert 
        severity="error" 
        action={
          onRetry && (
            <IconButton
              color="inherit"
              size="small"
              onClick={onRetry}
            >
              <Refresh />
            </IconButton>
          )
        }
      >
        Failed to load {component}
        {error && (
          <Typography variant="caption" display="block" sx={{ mt: 1 }}>
            {error.message || 'Unknown error occurred'}
          </Typography>
        )}
      </Alert>
    </CardContent>
  </Card>
);

// Individual stock card component
const StockCard = ({ symbol, data, onRemove, isRealTime = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!data) return null;
  
  const price = data.price || 0;
  const change = data.change || 0;
  const volume = data.volume || 0;
  const marketCap = data.market_cap || 0;
  const pe = data.pe_ratio || 0;
  
  const isPositive = change >= 0;
  const color = isPositive ? 'success.main' : 'error.main';
  const icon = isPositive ? <TrendingUp /> : <TrendingDown />;
  
  // Calculate signal strength based on volume and change
  const getSignalStrength = () => {
    if (Math.abs(change) > 5 && volume > 1000000) return <SignalCellular4Bar color="success" />;
    if (Math.abs(change) > 3 && volume > 500000) return <SignalCellular3Bar color="warning" />;
    if (Math.abs(change) > 1 && volume > 100000) return <SignalCellular2Bar color="info" />;
    if (volume > 50000) return <SignalCellular1Bar color="action" />;
    return <SignalCellular0Bar color="disabled" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
    >
      <Paper 
        sx={{ 
          p: 2, 
          cursor: 'pointer',
          border: isRealTime ? '2px solid' : '1px solid',
          borderColor: isRealTime ? 'primary.main' : 'divider',
          '&:hover': {
            boxShadow: 3,
            transform: 'translateY(-2px)',
            transition: 'all 0.2s ease-in-out'
          }
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" fontWeight="bold">
              {symbol}
            </Typography>
            {isRealTime && (
              <Chip 
                label="LIVE" 
                size="small" 
                color="primary" 
                variant="outlined"
                icon={<Visibility />}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {getSignalStrength()}
            {onRemove && (
              <IconButton 
                size="small" 
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(symbol);
                }}
                color="error"
              >
                <Remove />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Price and Change */}
        <Box sx={{ textAlign: 'center', mb: 1 }}>
          <Typography variant="h5" gutterBottom>
            ${price.toFixed(2)}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
            <Box sx={{ color, display: 'flex', alignItems: 'center' }}>
              {icon}
            </Box>
            <Typography 
              variant="h6" 
              sx={{ color, fontWeight: 'bold' }}
            >
              {isPositive ? '+' : ''}{change.toFixed(2)}%
            </Typography>
          </Box>
        </Box>

        {/* Expanded Details */}
        <Collapse in={isExpanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Volume
                </Typography>
                <Typography variant="body2">
                  {volume.toLocaleString()}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Market Cap
                </Typography>
                <Typography variant="body2">
                  ${(marketCap / 1000000000).toFixed(1)}B
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  P/E Ratio
                </Typography>
                <Typography variant="body2">
                  {pe.toFixed(2)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Signal
                </Typography>
                <Typography variant="body2" color={color}>
                  {isPositive ? 'Bullish' : 'Bearish'}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </Paper>
    </motion.div>
  );
};

// Search and add component
const SearchAndAdd = ({ onAdd, existingSymbols = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const handleAdd = () => {
    if (searchTerm.trim() && !existingSymbols.includes(searchTerm.toUpperCase())) {
      onAdd(searchTerm.toUpperCase());
      setSearchTerm('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
      <TextField
        size="small"
        placeholder="Enter stock symbol (e.g., AAPL)"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyPress={handleKeyPress}
        sx={{ flexGrow: 1 }}
        InputProps={{
          startAdornment: <Search color="action" sx={{ mr: 1 }} />
        }}
      />
      <Button
        variant="contained"
        size="small"
        onClick={handleAdd}
        disabled={!searchTerm.trim() || existingSymbols.includes(searchTerm.toUpperCase())}
        startIcon={<Add />}
      >
        Add
      </Button>
    </Box>
  );
};

export const MarketDataWidget = ({ 
  onInteraction,
  onFeatureUsage,
  defaultSymbols = ['AAPL', 'GOOGL', 'MSFT', 'TSLA'],
  maxSymbols = 12,
  showRealTime = true,
  compact = false 
}) => {
  const analytics = useAnalytics('MarketDataWidget');
  const [symbols, setSymbols] = useState(defaultSymbols);
  const [showRealTimeData, setShowRealTimeData] = useState(showRealTime);
  
  // Fetch market data with MCP hook
  const { 
    data: marketData, 
    error, 
    isLoading, 
    mutate 
  } = useMarketData(symbols, {
    include_technical_indicators: true,
    include_fundamentals: true
  });

  // Real-time data hook
  const realTimeData = useRealTimeData('market', 5000);

  // Track component interactions
  const handleRefresh = () => {
    analytics.trackComponent('MarketDataWidget', 'refresh_requested');
    mutate();
  };

  const handleAddSymbol = (symbol) => {
    if (symbols.length < maxSymbols) {
      analytics.trackComponent('MarketDataWidget', 'symbol_added', { symbol });
      setSymbols(prev => [...prev, symbol]);
      onInteraction?.('symbol_added', { symbol });
    }
  };

  const handleRemoveSymbol = (symbol) => {
    analytics.trackComponent('MarketDataWidget', 'symbol_removed', { symbol });
    setSymbols(prev => prev.filter(s => s !== symbol));
    onInteraction?.('symbol_removed', { symbol });
  };

  const handleToggleRealTime = () => {
    analytics.trackComponent('MarketDataWidget', 'real_time_toggled', { 
      showRealTime: !showRealTimeData 
    });
    setShowRealTimeData(!showRealTimeData);
  };

  // Track feature usage
  React.useEffect(() => {
    if (marketData) {
      onFeatureUsage?.('market_data_viewed', {
        symbolsCount: symbols.length,
        hasRealTimeData: showRealTimeData,
        hasTechnicalIndicators: true,
        hasFundamentals: true
      });
    }
  }, [marketData, symbols, showRealTimeData, onFeatureUsage]);

  // Show loading state
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <ErrorState 
        component="Market Data" 
        error={error}
        onRetry={handleRefresh}
      />
    );
  }

  // Determine which data to display
  const displayData = showRealTimeData && realTimeData.data ? realTimeData.data : marketData;
  const isRealTime = showRealTimeData && realTimeData.isConnected;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ height: '100%' }}>
        <CardContent>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ShowChart color="primary" />
              <Typography variant="h6" component="h3">
                Market Data
              </Typography>
              {isRealTime && (
                <Chip 
                  label="LIVE" 
                  size="small" 
                  color="success" 
                  variant="outlined"
                  icon={<Visibility />}
                />
              )}
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Toggle real-time data">
                <IconButton 
                  size="small" 
                  onClick={handleToggleRealTime}
                  color={showRealTimeData ? 'primary' : 'default'}
                >
                  {showRealTimeData ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh data">
                <IconButton 
                  size="small" 
                  onClick={handleRefresh}
                  disabled={isLoading}
                >
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Connection Status */}
          {showRealTimeData && (
            <Box sx={{ mb: 2 }}>
              <Alert 
                severity={realTimeData.isConnected ? 'success' : 'warning'}
                icon={realTimeData.isConnected ? <Visibility /> : <VisibilityOff />}
                sx={{ py: 0 }}
              >
                {realTimeData.isConnected ? 
                  'Connected to real-time data stream' : 
                  'Using polling fallback for data updates'
                }
              </Alert>
            </Box>
          )}

          {/* Search and Add */}
          {!compact && (
            <SearchAndAdd 
              onAdd={handleAddSymbol}
              existingSymbols={symbols}
            />
          )}

          {/* Market Data Grid */}
          {displayData ? (
            <Grid container spacing={2}>
              {symbols.map((symbol) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={symbol}>
                  <StockCard
                    symbol={symbol}
                    data={displayData[symbol]}
                    onRemove={symbols.length > 1 ? handleRemoveSymbol : undefined}
                    isRealTime={isRealTime}
                  />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" color="text.secondary">
                No market data available
              </Typography>
            </Box>
          )}

          {/* Footer */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            mt: 3,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <Typography variant="caption" color="text.secondary">
              {symbols.length} symbols • {isRealTime ? 'Real-time' : 'Polling'} updates
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip 
                label={`${symbols.length}/${maxSymbols}`}
                size="small"
                variant="outlined"
                color={symbols.length >= maxSymbols ? 'error' : 'default'}
              />
              {isRealTime && (
                <Chip 
                  label="WebSocket"
                  size="small"
                  color="success"
                  variant="outlined"
                />
              )}
            </Box>
          </Box>

          {/* Performance Metrics (Compact Mode) */}
          {compact && displayData && (
            <Collapse in={false}>
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Market Summary
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Gainers
                    </Typography>
                    <Typography variant="body2" color="success.main">
                      {Object.values(displayData).filter(item => (item.change || 0) > 0).length}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Losers
                    </Typography>
                    <Typography variant="body2" color="error.main">
                      {Object.values(displayData).filter(item => (item.change || 0) < 0).length}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Collapse>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default MarketDataWidget;
