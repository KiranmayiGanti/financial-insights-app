import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  IconButton,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Refresh,
  SignalCellular4Bar,
  SignalCellular0Bar,
  Warning
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useMarketData, getConnectionStatus } from '../hooks/useMarketData';

// Trend indicator component
const TrendIndicator = ({ change, size = 'small' }) => {
  const isUp = change >= 0;
  const icon = isUp ? <TrendingUp /> : <TrendingDown />;
  const color = isUp ? 'success' : 'error';
  
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.2 }}
      style={{ display: 'inline-flex', alignItems: 'center', marginLeft: '8px' }}
    >
      <Chip
        icon={icon}
        label={`${isUp ? '+' : ''}${change?.toFixed(2)}%`}
        color={color}
        size={size}
        variant="outlined"
      />
    </motion.div>
  );
};

// Sparkline chart component
const Sparkline = ({ data, width = 100, height = 40 }) => {
  if (!data || data.length < 2) {
    return (
      <Box sx={{ width, height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          No data
        </Typography>
      </Box>
    );
  }

  // Simple SVG sparkline
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - (value / Math.max(...data)) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={points}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// Connection status indicator
const ConnectionStatus = ({ readyState, isLive }) => {
  const theme = useTheme();
  
  const getStatusColor = () => {
    if (isLive) return theme.palette.success.main;
    if (readyState === 0) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getStatusIcon = () => {
    if (isLive) return <SignalCellular4Bar />;
    if (readyState === 0) return <LinearProgress />;
    return <SignalCellular0Bar />;
  };

  return (
    <Tooltip title={getConnectionStatus(readyState)}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ color: getStatusColor() }}>
          {getStatusIcon()}
        </Box>
        <Typography variant="caption" color="text.secondary">
          {isLive ? 'Live' : 'Cached'}
        </Typography>
      </Box>
    </Tooltip>
  );
};

// Format time utility
const formatTime = (date) => {
  if (!date) return 'Never';
  
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
};

export function PriceCard({ ticker, onRefresh }) {
  const theme = useTheme();
  const { data, state, lastUpdate, isLive, error, readyState } = useMarketData(ticker);
  
  // Use cached data if live data is unavailable
  const priceData = error ? null : data;
  const isUp = priceData?.change_percent >= 0;
  
  // Animation variants
  const cardVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      backgroundColor: error 
        ? 'rgba(255,235,238,0.3)' 
        : isUp 
          ? 'rgba(232,245,233,0.3)' 
          : 'rgba(255,235,238,0.3)'
    },
    exit: { opacity: 0, y: -20 }
  };

  const priceVariants = {
    initial: { scale: 1 },
    animate: { 
      scale: [1, 1.05, 1],
      transition: { duration: 0.3 }
    }
  };

  if (!priceData) {
    return (
      <Card sx={{ 
        minHeight: 200, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        bgcolor: 'action.hover'
      }}>
        <Typography variant="body2" color="text.secondary">
          Loading {ticker}...
        </Typography>
      </Card>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        variants={cardVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
      >
        <Card sx={{ 
          minHeight: 200,
          position: 'relative',
          overflow: 'visible'
        }}>
          {/* Error badge */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                position: 'absolute',
                top: -10,
                right: 10,
                zIndex: 1
              }}
            >
              <Chip
                icon={<Warning />}
                label="Using cached data"
                color="warning"
                size="small"
              />
            </motion.div>
          )}

          <CardContent sx={{ p: 2 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box>
                <Typography variant="h5" component="h3" fontWeight="bold">
                  {ticker}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {priceData.company_name || 'Company Name'}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ConnectionStatus readyState={readyState} isLive={isLive} />
                {onRefresh && (
                  <Tooltip title="Refresh data">
                    <IconButton size="small" onClick={onRefresh}>
                      <Refresh />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>

            {/* Price and change */}
            <Box sx={{ mb: 2 }}>
              <motion.div
                variants={priceVariants}
                animate="animate"
                key={priceData.price} // Re-trigger animation on price change
              >
                <Typography 
                  variant="h4" 
                  component="div"
                  sx={{ 
                    color: isUp ? theme.palette.financial?.gain || '#4caf50' : theme.palette.financial?.loss || '#f44336',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  ${priceData.price?.toFixed(2) || '0.00'}
                  <TrendIndicator change={priceData.change_percent} />
                </Typography>
              </motion.div>
              
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Updated {formatTime(lastUpdate)}
              </Typography>
            </Box>

            {/* Additional metrics */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Volume
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                  {priceData.volume?.toLocaleString() || 'N/A'}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Market Cap
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                  {priceData.market_cap ? `$${(priceData.market_cap / 1e9).toFixed(1)}B` : 'N/A'}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" color="text.secondary">
                  P/E Ratio
                </Typography>
                <Typography variant="body2" fontWeight="medium">
                  {priceData.pe_ratio?.toFixed(2) || 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* Sparkline */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Sparkline 
                data={priceData.sparkline || [100, 102, 98, 103, 101, 105, 104]} 
                width={120} 
                height={40} 
              />
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

export default PriceCard;
