import React, { useState, useCallback } from 'react';
import { 
  Grid, 
  Box, 
  Typography, 
  IconButton, 
  Tooltip,
  Card,
  CardContent,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Add,
  Refresh,
  Settings,
  Search
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import PriceCard from './PriceCard';

// Default watchlist
const DEFAULT_WATCHLIST = ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'TSLA', 'AMZN'];

export function MarketDataGrid() {
  const [watchlist, setWatchlist] = useState(DEFAULT_WATCHLIST);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingTicker, setIsAddingTicker] = useState(false);
  const [newTicker, setNewTicker] = useState('');

  // Add new ticker to watchlist
  const handleAddTicker = useCallback(() => {
    if (newTicker && !watchlist.includes(newTicker.toUpperCase())) {
      setWatchlist(prev => [...prev, newTicker.toUpperCase()]);
      setNewTicker('');
      setIsAddingTicker(false);
    }
  }, [newTicker, watchlist]);

  // Remove ticker from watchlist
  const handleRemoveTicker = useCallback((tickerToRemove) => {
    setWatchlist(prev => prev.filter(ticker => ticker !== tickerToRemove));
  }, []);

  // Refresh all data
  const handleRefreshAll = useCallback(() => {
    // This will trigger a re-render and refresh of all PriceCard components
    setWatchlist(prev => [...prev]);
  }, []);

  // Filter watchlist based on search query
  const filteredWatchlist = watchlist.filter(ticker =>
    ticker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle Enter key in search
  const handleSearchKeyPress = (event) => {
    if (event.key === 'Enter' && searchQuery.trim()) {
      if (!watchlist.includes(searchQuery.toUpperCase())) {
        setWatchlist(prev => [...prev, searchQuery.toUpperCase()]);
        setSearchQuery('');
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h2" fontWeight="bold">
          Market Data Dashboard
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Search */}
          <TextField
            size="small"
            placeholder="Search tickers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleSearchKeyPress}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 200 }}
          />
          
          {/* Add Ticker */}
          <Tooltip title="Add ticker to watchlist">
            <IconButton 
              onClick={() => setIsAddingTicker(!isAddingTicker)}
              color="primary"
            >
              <Add />
            </IconButton>
          </Tooltip>
          
          {/* Refresh All */}
          <Tooltip title="Refresh all data">
            <IconButton onClick={handleRefreshAll} color="primary">
              <Refresh />
            </IconButton>
          </Tooltip>
          
          {/* Settings */}
          <Tooltip title="Watchlist settings">
            <IconButton color="primary">
              <Settings />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Add Ticker Input */}
      <AnimatePresence>
        {isAddingTicker && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card sx={{ mb: 3, bgcolor: 'action.hover' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <TextField
                    size="small"
                    placeholder="Enter ticker symbol (e.g., AAPL)"
                    value={newTicker}
                    onChange={(e) => setNewTicker(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTicker()}
                    sx={{ flex: 1 }}
                  />
                  <IconButton 
                    onClick={handleAddTicker}
                    color="primary"
                    disabled={!newTicker.trim()}
                  >
                    <Add />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Market Data Grid */}
      <Grid container spacing={3}>
        <AnimatePresence>
          {filteredWatchlist.map((ticker, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={ticker}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ 
                  duration: 0.3, 
                  delay: index * 0.1 
                }}
                layout
              >
                <PriceCard 
                  ticker={ticker}
                  onRefresh={() => {
                    // Trigger refresh for this specific ticker
                    setWatchlist(prev => [...prev]);
                  }}
                />
              </motion.div>
            </Grid>
          ))}
        </AnimatePresence>
      </Grid>

      {/* Empty State */}
      {filteredWatchlist.length === 0 && (
        <Box sx={{ 
          textAlign: 'center', 
          py: 8, 
          color: 'text.secondary' 
        }}>
          <Typography variant="h6" gutterBottom>
            No tickers found
          </Typography>
          <Typography variant="body2">
            {searchQuery 
              ? `No tickers match "${searchQuery}"` 
              : 'Add some tickers to your watchlist to get started'
            }
          </Typography>
        </Box>
      )}

      {/* Watchlist Summary */}
      <Box sx={{ mt: 4, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Watching {watchlist.length} tickers • 
          {filteredWatchlist.length === watchlist.length 
            ? ' Showing all' 
            : ` Filtered to ${filteredWatchlist.length}`
          }
        </Typography>
      </Box>
    </Box>
  );
}

export default MarketDataGrid;
