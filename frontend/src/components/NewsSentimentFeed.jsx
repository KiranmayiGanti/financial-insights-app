import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  Slider,
  Alert,
  Skeleton,
  LinearProgress,
  Collapse,
  Paper,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Tooltip,
  Divider,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Speed,
  Memory,
  NetworkCheck,
  ShowChart,
  PieChart,
  BarChart,
  Timeline,
  ExpandMore,
  PlayArrow,
  Pause,
  Refresh,
  Settings,
  FilterList,
  Sort,
  Visibility,
  VisibilityOff,
  SentimentSatisfied,
  SentimentDissatisfied,
  SentimentNeutral,
  Psychology,
  Analytics,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Virtuoso } from 'react-virtuoso';
import { useSWRConfig } from 'swr';

import { useSentimentData } from '../hooks/useMCPData';
import { useMarketStream } from '../hooks/useMarketStream';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useRealTimeIntegration } from '../hooks/useRealTimeIntegration';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Sentiment configuration
const SENTIMENT_CONFIG = {
  THRESHOLDS: {
    STRONG_POSITIVE: 0.8,
    POSITIVE: 0.3,
    NEUTRAL: 0.1,
    NEGATIVE: -0.3,
    STRONG_NEGATIVE: -0.8
  },
  
  COLORS: {
    STRONG_POSITIVE: '#2e7d32',
    POSITIVE: '#4caf50',
    NEUTRAL: '#9e9e9e',
    NEGATIVE: '#f44336',
    STRONG_NEGATIVE: '#d32f2f'
  },
  
  ICONS: {
    STRONG_POSITIVE: <SentimentSatisfied />,
    POSITIVE: <SentimentSatisfied />,
    NEUTRAL: <SentimentNeutral />,
    NEGATIVE: <SentimentDissatisfied />,
    STRONG_NEGATIVE: <SentimentDissatisfied />
  }
};

// Sentiment analysis utilities
const getSentimentCategory = (score) => {
  if (score >= SENTIMENT_CONFIG.THRESHOLDS.STRONG_POSITIVE) return 'STRONG_POSITIVE';
  if (score >= SENTIMENT_CONFIG.THRESHOLDS.POSITIVE) return 'POSITIVE';
  if (score >= SENTIMENT_CONFIG.THRESHOLDS.NEGATIVE) return 'NEUTRAL';
  if (score >= SENTIMENT_CONFIG.THRESHOLDS.STRONG_NEGATIVE) return 'NEGATIVE';
  return 'STRONG_NEGATIVE';
};

const getSentimentColor = (category) => SENTIMENT_CONFIG.COLORS[category];
const getSentimentIcon = (category) => SENTIMENT_CONFIG.ICONS[category];

// Enhanced News Card Component
const NewsCard = React.memo(({ 
  item, 
  loading, 
  isSelected, 
  onSelect, 
  showDetails = false,
  realTimeData = null,
  onInteraction 
}) => {
  const analytics = useAnalytics('NewsCard');
  const sentimentCategory = getSentimentCategory(item.sentiment);
  const sentimentColor = getSentimentColor(sentimentCategory);
  const sentimentIcon = getSentimentIcon(sentimentCategory);
  
  // Real-time price impact
  const priceImpact = realTimeData?.[item.symbol]?.change || 0;
  const hasPriceImpact = Math.abs(priceImpact) > 0.5;
  
  const handleCardClick = useCallback(() => {
    onSelect?.(item);
    analytics.trackComponent('NewsCard', 'card_clicked', {
      newsId: item.id,
      symbol: item.symbol,
      sentiment: item.sentiment
    });
  }, [item, onSelect, analytics]);
  
  const handleInteraction = useCallback((interactionType) => {
    onInteraction?.(interactionType, item);
    analytics.trackComponent('NewsCard', interactionType, {
      newsId: item.id,
      symbol: item.symbol
    });
  }, [item, onInteraction, analytics]);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        sx={{
          mb: 2,
          cursor: 'pointer',
          border: isSelected ? `2px solid ${sentimentColor}` : '1px solid',
          borderColor: isSelected ? sentimentColor : 'divider',
          position: 'relative',
          overflow: 'visible',
          '&:hover': {
            boxShadow: 4,
            borderColor: sentimentColor
          }
        }}
        onClick={handleCardClick}
      >
        {/* Sentiment Score Bar */}
        <Box
          sx={{
            height: 4,
            background: `linear-gradient(90deg, ${sentimentColor}20, ${sentimentColor})`,
            width: `${Math.abs(item.sentiment) * 100}%`,
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1
          }}
        />
        
        <CardContent sx={{ pt: 3 }}>
          {/* Header with Sentiment */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
              <Avatar
                sx={{
                  bgcolor: sentimentColor,
                  width: 32,
                  height: 32
                }}
              >
                {sentimentIcon}
              </Avatar>
              
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" component="h4" gutterBottom>
                  {item.headline}
                </Typography>
                
                {/* Symbol and Sentiment Score */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  {item.symbol && (
                    <Chip
                      label={item.symbol}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  )}
                  
                  <Chip
                    label={`${(item.sentiment * 100).toFixed(1)}%`}
                    size="small"
                    color={item.sentiment > 0 ? 'success' : item.sentiment < 0 ? 'error' : 'default'}
                    variant="filled"
                    icon={sentimentIcon}
                  />
                  
                  {item.confidence && (
                    <Chip
                      label={`${(item.confidence * 100).toFixed(0)}% confidence`}
                      size="small"
                      variant="outlined"
                      color="secondary"
                    />
                  )}
                </Box>
              </Box>
            </Box>
            
            {/* Real-time Price Impact */}
            {hasPriceImpact && (
              <Chip
                label={`${priceImpact >= 0 ? '+' : ''}${priceImpact.toFixed(2)}%`}
                size="small"
                color={priceImpact >= 0 ? 'success' : 'error'}
                variant="filled"
                icon={priceImpact >= 0 ? <TrendingUp /> : <TrendingDown />}
                sx={{ ml: 1 }}
              />
            )}
          </Box>
          
          {/* Summary */}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {item.summary}
          </Typography>
          
          {/* Meta Information */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption" color="text.secondary">
                {item.source}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                •
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(item.timestamp).toLocaleTimeString()}
              </Typography>
            </Box>
            
            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title="View Details">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInteraction('view_details');
                  }}
                >
                  <Visibility />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Analyze Impact">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleInteraction('analyze_impact');
                  }}
                >
                  <Analytics />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          
          {/* Expanded Details */}
          {showDetails && (
            <Collapse in={showDetails}>
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                {/* Sentiment Analysis Details */}
                <Typography variant="subtitle2" gutterBottom>
                  Sentiment Analysis
                </Typography>
                
                <Grid container spacing={1} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Raw Score: {item.sentiment.toFixed(3)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Category: {sentimentCategory.replace('_', ' ')}
                    </Typography>
                  </Grid>
                  {item.keywords && (
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">
                        Keywords: {item.keywords.join(', ')}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
                
                {/* Market Impact */}
                {hasPriceImpact && (
                  <>
                    <Typography variant="subtitle2" gutterBottom>
                      Market Impact
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Price change since news: {priceImpact >= 0 ? '+' : ''}{priceImpact.toFixed(2)}%
                    </Typography>
                  </>
                )}
              </Box>
            </Collapse>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
});

NewsCard.displayName = 'NewsCard';

// Loading Skeleton Component
const LoadingSkeleton = ({ count = 5 }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    {Array.from({ length: count }).map((_, index) => (
      <Card key={index} sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Skeleton variant="circular" width={32} height={32} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="80%" height={24} />
              <Skeleton variant="text" width="60%" height={20} />
              <Skeleton variant="text" width="100%" height={16} />
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Skeleton variant="rectangular" width={60} height={24} />
                <Skeleton variant="rectangular" width={80} height={24} />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    ))}
  </Box>
);

// Error Fallback Component
const ErrorFallback = ({ error, onRetry }) => (
  <Alert severity="error" sx={{ m: 2 }}>
    <Typography variant="body2" gutterBottom>
      Failed to load sentiment data
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {error?.message || 'Unknown error occurred'}
    </Typography>
    {onRetry && (
      <Box sx={{ mt: 1 }}>
        <IconButton size="small" onClick={onRetry}>
          <Refresh />
        </IconButton>
      </Box>
    )}
  </Alert>
);

// Sentiment Summary Component
const SentimentSummary = ({ data, realTimeData }) => {
  const summary = useMemo(() => {
    if (!data?.items) return null;
    
    const sentimentCounts = data.items.reduce((acc, item) => {
      const category = getSentimentCategory(item.sentiment);
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    
    const totalItems = data.items.length;
    const averageSentiment = data.items.reduce((sum, item) => sum + item.sentiment, 0) / totalItems;
    
    // Calculate market impact
    const marketImpact = data.items.reduce((sum, item) => {
      const priceChange = realTimeData?.[item.symbol]?.change || 0;
      return sum + priceChange;
    }, 0);
    
    return {
      sentimentCounts,
      totalItems,
      averageSentiment,
      marketImpact,
      topPerformers: data.items
        .filter(item => realTimeData?.[item.symbol])
        .sort((a, b) => {
          const aChange = realTimeData[a.symbol]?.change || 0;
          const bChange = realTimeData[b.symbol]?.change || 0;
          return Math.abs(bChange) - Math.abs(aChange);
        })
        .slice(0, 3)
    };
  }, [data, realTimeData]);
  
  if (!summary) return null;
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Sentiment Summary
        </Typography>
        
        <Grid container spacing={2}>
          {/* Sentiment Distribution */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Sentiment Distribution
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {Object.entries(summary.sentimentCounts).map(([category, count]) => (
                <Box key={category} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        bgcolor: getSentimentColor(category)
                      }}
                    />
                    <Typography variant="body2">
                      {category.replace('_', ' ')}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight="bold">
                    {count} ({((count / summary.totalItems) * 100).toFixed(1)}%)
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
          
          {/* Key Metrics */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Key Metrics
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Total News Items:</Typography>
                <Typography variant="body2" fontWeight="bold">{summary.totalItems}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Average Sentiment:</Typography>
                <Typography 
                  variant="body2" 
                  fontWeight="bold"
                  color={summary.averageSentiment > 0 ? 'success.main' : 'error.main'}
                >
                  {(summary.averageSentiment * 100).toFixed(1)}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Market Impact:</Typography>
                <Typography 
                  variant="body2" 
                  fontWeight="bold"
                  color={summary.marketImpact > 0 ? 'success.main' : 'error.main'}
                >
                  {summary.marketImpact > 0 ? '+' : ''}{summary.marketImpact.toFixed(2)}%
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
        
        {/* Top Performers */}
        {summary.topPerformers.length > 0 && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Top Market Movers
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {summary.topPerformers.map((item) => {
                const priceChange = realTimeData?.[item.symbol]?.change || 0;
                return (
                  <Chip
                    key={item.symbol}
                    label={`${item.symbol}: ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%`}
                    size="small"
                    color={priceChange > 0 ? 'success' : 'error'}
                    variant="outlined"
                    icon={priceChange > 0 ? <TrendingUp /> : <TrendingDown />}
                  />
                );
              })}
            </Box>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Main NewsSentimentFeed Component
export const NewsSentimentFeed = ({ 
  symbols = [],
  showSummary = true,
  showControls = true,
  enableRealTime = true,
  enablePerformanceOptimization = true,
  maxItems = 50,
  minConfidence = 0.7,
  onNewsSelect = null,
  onNewsInteraction = null,
  compact = false
}) => {
  const analytics = useAnalytics('NewsSentimentFeed');
  const { mutate } = useSWRConfig();
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: enablePerformanceOptimization,
    enablePreloading: enablePerformanceOptimization,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('NewsSentimentFeed', 'batch_completed', batchInfo);
    }
  });
  
  // Real-time integration
  const realTimeIntegration = useRealTimeIntegration({
    enableRealTime,
    onDataUpdate: (updatedData, streamData, meta) => {
      analytics.trackComponent('NewsSentimentFeed', 'realtime_update', {
        updateCount: updatedData.length,
        duration: meta.duration
      });
    }
  });
  
  // Sentiment data
  const { data, error, isLoading, mutate: refreshData } = useSentimentData({
    symbols,
    min_confidence: minConfidence,
    max_items: maxItems
  });
  
  // Real-time market data stream
  const { data: streamData, isConnected: isStreamConnected } = useMarketStream(
    symbols,
    {
      autoConnect: enableRealTime,
      enableHeartbeat: true,
      reconnectAttempts: 5
    }
  );
  
  // Local state
  const [selectedNews, setSelectedNews] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(enableRealTime);
  const [updateInterval, setUpdateInterval] = useState(5000);
  
  // Group and sort data
  const groupedItems = useMemo(() => {
    if (!data?.items) return [];
    
    let filteredItems = data.items;
    
    // Apply sentiment filter
    if (filterSentiment !== 'all') {
      filteredItems = filteredItems.filter(item => {
        const category = getSentimentCategory(item.sentiment);
        return category === filterSentiment;
      });
    }
    
    // Apply sorting
    filteredItems.sort((a, b) => {
      switch (sortBy) {
        case 'timestamp':
          return new Date(b.timestamp) - new Date(a.timestamp);
        case 'sentiment':
          return Math.abs(b.sentiment) - Math.abs(a.sentiment);
        case 'confidence':
          return b.confidence - a.confidence;
        case 'market_impact':
          const aImpact = Math.abs(streamData?.[a.symbol]?.change || 0);
          const bImpact = Math.abs(streamData?.[b.symbol]?.change || 0);
          return bImpact - aImpact;
        default:
          return 0;
      }
    });
    
    // Group by sentiment
    return filteredItems.reduce((acc, item) => {
      const sentiment = item.sentiment > 0 ? 'positive' : 
                       item.sentiment < 0 ? 'negative' : 'neutral';
      if (!acc[sentiment]) acc[sentiment] = [];
      acc[sentiment].push(item);
      return acc;
    }, {});
  }, [data, filterSentiment, sortBy, streamData]);
  
  // Real-time data reconciliation
  useEffect(() => {
    if (streamData && data && isRealTimeEnabled) {
      const startTime = performance.now();
      
      try {
        // Update sentiment data with real-time market impact
        const updatedItems = data.items.map(item => {
          const realTimeData = streamData[item.symbol];
          if (realTimeData) {
            return {
              ...item,
              market_impact: realTimeData.change || 0,
              last_updated: new Date().toISOString()
            };
          }
          return item;
        });
        
        // Update SWR cache
        mutate('/mcp/sentiment', { ...data, items: updatedItems }, false);
        
        // Track performance
        const duration = performance.now() - startTime;
        trackPerformance('sentiment_realtime_update', duration, 'success');
        
        // Update real-time integration
        realTimeIntegration.syncData(updatedItems, streamData);
        
      } catch (error) {
        const duration = performance.now() - startTime;
        trackPerformance('sentiment_realtime_update', duration, 'error');
        
        analytics.trackComponent('NewsSentimentFeed', 'realtime_update_error', {
          error: error.message,
          duration
        });
      }
    }
  }, [streamData, data, isRealTimeEnabled, mutate, trackPerformance, realTimeIntegration, analytics]);
  
  // Preload related data
  useEffect(() => {
    if (data && enablePerformanceOptimization) {
      const symbols = data.items.map(item => item.symbol).filter(Boolean);
      
      // Preload market data and news for symbols
      performance.preloadData([
        '/market/data',
        '/news/related'
      ], { symbols });
    }
  }, [data, enablePerformanceOptimization, performance]);
  
  // Handle news selection
  const handleNewsSelect = useCallback((news) => {
    setSelectedNews(news);
    onNewsSelect?.(news);
    analytics.trackComponent('NewsSentimentFeed', 'news_selected', {
      newsId: news.id,
      symbol: news.symbol
    });
  }, [onNewsSelect, analytics]);
  
  // Handle news interaction
  const handleNewsInteraction = useCallback((interactionType, news) => {
    onNewsInteraction?.(interactionType, news);
    analytics.trackComponent('NewsSentimentFeed', 'news_interaction', {
      type: interactionType,
      newsId: news.id,
      symbol: news.symbol
    });
  }, [onNewsInteraction, analytics]);
  
  // Handle refresh
  const handleRefresh = useCallback(async () => {
    try {
      await refreshData();
      analytics.trackComponent('NewsSentimentFeed', 'manual_refresh');
    } catch (error) {
      analytics.trackComponent('NewsSentimentFeed', 'refresh_error', { error: error.message });
    }
  }, [refreshData, analytics]);
  
  // Loading state
  if (isLoading) {
    return <LoadingSkeleton count={5} />;
  }
  
  // Error state
  if (error) {
    return (
      <ErrorFallback 
        error={error} 
        onRetry={handleRefresh}
      />
    );
  }
  
  // No data state
  if (!data || !data.items || data.items.length === 0) {
    return (
      <Alert severity="info" sx={{ m: 2 }}>
        No sentiment data available for the selected symbols
      </Alert>
    );
  }
  
  return (
    <MCPErrorBoundary agent="NewsSentimentFeed">
      <Box sx={{ p: 2 }}>
        {/* Controls Section */}
        {showControls && (
          <Box sx={{ mb: 2 }}>
            <Grid container spacing={2} alignItems="center">
              {/* Real-time Toggle */}
              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isRealTimeEnabled}
                      onChange={(e) => setIsRealTimeEnabled(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Real-time Updates"
                />
              </Grid>
              
              {/* Sentiment Filter */}
              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showDetails}
                      onChange={(e) => setShowDetails(e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Show Details"
                />
              </Grid>
              
              {/* Update Interval */}
              <Grid item xs={12} sm={3}>
                <Typography variant="body2" gutterBottom>
                  Update Interval: {updateInterval}ms
                </Typography>
                <Slider
                  value={updateInterval}
                  onChange={(_, value) => setUpdateInterval(value)}
                  min={1000}
                  max={10000}
                  step={1000}
                  disabled={!isRealTimeEnabled}
                  valueLabelDisplay="auto"
                />
              </Grid>
              
              {/* Refresh Button */}
              <Grid item xs={12} sm={3}>
                <IconButton onClick={handleRefresh} disabled={isLoading}>
                  <Refresh />
                </IconButton>
              </Grid>
            </Grid>
          </Box>
        )}
        
        {/* Sentiment Summary */}
        {showSummary && !compact && (
          <SentimentSummary 
            data={data} 
            realTimeData={streamData} 
          />
        )}
        
        {/* Main Feed */}
        <Box sx={{ position: 'relative' }}>
          {/* Real-time Status */}
          {isRealTimeEnabled && (
            <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}>
              <Chip
                label={isStreamConnected ? 'Live' : 'Offline'}
                size="small"
                color={isStreamConnected ? 'success' : 'error'}
                icon={isStreamConnected ? <TrendingUp /> : <TrendingDown />}
              />
            </Box>
          )}
          
          {/* Virtualized Feed */}
          <Virtuoso
            data={Object.entries(groupedItems)}
            itemContent={(index, [sentiment, items]) => (
              <Box key={sentiment}>
                {/* Sentiment Header */}
                <Box
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 1,
                    bgcolor: getSentimentColor(getSentimentCategory(items[0]?.sentiment || 0)) + '20',
                    border: `1px solid ${getSentimentColor(getSentimentCategory(items[0]?.sentiment || 0))}40`
                  }}
                >
                  <Typography variant="h6" component="h3">
                    {sentiment.toUpperCase()} ({items.length})
                  </Typography>
                </Box>
                
                {/* News Items */}
                {items.map(item => (
                  <NewsCard 
                    key={item.id} 
                    item={item} 
                    loading={false}
                    isSelected={selectedNews?.id === item.id}
                    onSelect={handleNewsSelect}
                    showDetails={showDetails}
                    realTimeData={streamData}
                    onInteraction={handleNewsInteraction}
                  />
                ))}
              </Box>
            )}
            style={{ height: 600 }}
          />
        </Box>
        
        {/* Performance Metrics (Development) */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Performance: {performance.getPerformanceMetrics().averageResponseTime.toFixed(0)}ms | 
              Cache Hit Rate: {performance.getPerformanceMetrics().cacheHitRate.toFixed(1)}% | 
              Real-time: {isStreamConnected ? 'Connected' : 'Disconnected'} | 
              Items: {data.items.length}
            </Typography>
          </Box>
        )}
      </Box>
    </MCPErrorBoundary>
  );
};

export default NewsSentimentFeed;
