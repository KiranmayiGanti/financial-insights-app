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
  ListItemSecondaryAction,
  Grid,
  FormControl,
  Select,
  MenuItem,
  TextField,
  InputAdornment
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
  TrendingDown as TrendingDownIcon,
  Search,
  FilterAlt,
  SortByAlpha,
  TrendingUp as TrendingUpIcon2,
  TrendingDown as TrendingDownIcon2
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Enhanced sentiment configuration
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

// Mock news data for demonstration
const MOCK_NEWS_DATA = {
  items: [
    {
      id: 1,
      headline: "Apple Reports Record Q4 Earnings, AI Integration Drives Growth",
      summary: "Apple Inc. announced record-breaking Q4 earnings with strong iPhone sales and new AI features driving customer engagement. Revenue increased 15% year-over-year.",
      symbol: "AAPL",
      sentiment: 0.85,
      confidence: 0.92,
      source: "Financial Times",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      keywords: ["earnings", "AI", "iPhone", "growth"],
      category: "Earnings",
      impact: "high"
    },
    {
      id: 2,
      headline: "Federal Reserve Signals Potential Rate Cut in Q1 2024",
      summary: "Federal Reserve officials indicated a possible interest rate reduction in early 2024, citing improved inflation data and economic stability concerns.",
      symbol: "SPY",
      sentiment: 0.65,
      confidence: 0.88,
      source: "Wall Street Journal",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      keywords: ["Federal Reserve", "interest rates", "inflation", "economy"],
      category: "Monetary Policy",
      impact: "high"
    },
    {
      id: 3,
      headline: "Tesla Faces Production Delays Due to Supply Chain Issues",
      summary: "Tesla announced production delays for Model 3 and Model Y vehicles due to ongoing supply chain disruptions in Asia.",
      symbol: "TSLA",
      sentiment: -0.45,
      confidence: 0.78,
      source: "Reuters",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      keywords: ["production", "supply chain", "delays", "Tesla"],
      category: "Production",
      impact: "medium"
    },
    {
      id: 4,
      headline: "Microsoft Cloud Services Revenue Surges 25%",
      summary: "Microsoft's cloud computing division reported strong growth with Azure and Office 365 services driving revenue increases.",
      symbol: "MSFT",
      sentiment: 0.75,
      confidence: 0.91,
      source: "Bloomberg",
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      keywords: ["cloud", "Azure", "Office 365", "growth"],
      category: "Technology",
      impact: "high"
    },
    {
      id: 5,
      headline: "Oil Prices Decline Amid Global Economic Concerns",
      summary: "Crude oil prices fell 3% as concerns about global economic growth and reduced demand forecasts weighed on energy markets.",
      symbol: "XOM",
      sentiment: -0.35,
      confidence: 0.82,
      source: "CNBC",
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      keywords: ["oil", "prices", "economy", "demand"],
      category: "Energy",
      impact: "medium"
    },
    {
      id: 6,
      headline: "Healthcare Sector Shows Resilience in Market Volatility",
      summary: "Healthcare stocks demonstrated stability during recent market fluctuations, with pharmaceutical companies leading gains.",
      symbol: "JNJ",
      sentiment: 0.55,
      confidence: 0.76,
      source: "MarketWatch",
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      keywords: ["healthcare", "pharmaceuticals", "stability", "gains"],
      category: "Healthcare",
      impact: "low"
    }
  ]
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
const EnhancedNewsCard = React.memo(({ 
  item, 
  loading, 
  isSelected, 
  onSelect, 
  showDetails = false,
  onInteraction 
}) => {
  const sentimentCategory = getSentimentCategory(item.sentiment);
  const sentimentColor = getSentimentColor(sentimentCategory);
  const sentimentIcon = getSentimentIcon(sentimentCategory);
  
  const handleCardClick = useCallback(() => {
    onSelect?.(item);
  }, [item, onSelect]);
  
  const handleInteraction = useCallback((interactionType) => {
    onInteraction?.(interactionType, item);
  }, [item, onInteraction]);
  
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
          mb: 1,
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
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
                  
                  <Chip
                    label={item.category}
                    size="small"
                    variant="outlined"
                    color="info"
                  />
                </Box>
              </Box>
            </Box>
            
            {/* Impact Indicator */}
            <Chip
              label={item.impact}
              size="small"
              color={item.impact === 'high' ? 'error' : item.impact === 'medium' ? 'warning' : 'success'}
              variant="outlined"
              sx={{ ml: 1 }}
            />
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
                
                {/* Category and Impact */}
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Category: {item.category}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Impact: {item.impact}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Collapse>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
});

EnhancedNewsCard.displayName = 'EnhancedNewsCard';

// Loading Skeleton Component - Compact
const LoadingSkeleton = ({ count = 3 }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
    {Array.from({ length: count }).map((_, index) => (
      <Card key={index} sx={{ mb: 1 }}>
        <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Skeleton variant="circular" width={24} height={24} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="80%" height={20} />
              <Skeleton variant="text" width="60%" height={16} />
              <Skeleton variant="text" width="100%" height={14} />
              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                <Skeleton variant="rectangular" width={50} height={18} />
                <Skeleton variant="rectangular" width={60} height={18} />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    ))}
  </Box>
);

// Enhanced Sentiment Summary Component
const EnhancedSentimentSummary = ({ data }) => {
  const summary = useMemo(() => {
    if (!data?.items) return null;
    
    const sentimentCounts = data.items.reduce((acc, item) => {
      const category = getSentimentCategory(item.sentiment);
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    
    const totalItems = data.items.length;
    const averageSentiment = data.items.reduce((sum, item) => sum + item.sentiment, 0) / totalItems;
    
    // Category distribution
    const categoryCounts = data.items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});
    
    // Impact distribution
    const impactCounts = data.items.reduce((acc, item) => {
      acc[item.impact] = (acc[item.impact] || 0) + 1;
      return acc;
    }, {});
    
    return {
      sentimentCounts,
      categoryCounts,
      impactCounts,
      totalItems,
      averageSentiment
    };
  }, [data]);
  
  if (!summary) return null;
  
  return (
    <Card sx={{ mb: 1, mx: 1 }}>
      <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
        <Typography variant="subtitle2" gutterBottom>
          Sentiment Summary
        </Typography>
        
        <Grid container spacing={1}>
          {/* Sentiment Distribution */}
          <Grid item xs={12} md={4}>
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
          
          {/* Category Distribution */}
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" gutterBottom>
              Category Distribution
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {Object.entries(summary.categoryCounts).map(([category, count]) => (
                <Box key={category} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">
                    {category}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {count} ({((count / summary.totalItems) * 100).toFixed(1)}%)
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
          
          {/* Key Metrics */}
          <Grid item xs={12} md={4}>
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
                <Typography variant="body2">High Impact News:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {summary.impactCounts.high || 0}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// News Controls Component
const NewsControls = ({ 
  searchTerm, 
  onSearchChange, 
  selectedCategory, 
  onCategoryChange,
  selectedImpact,
  onImpactChange,
  sortBy,
  onSortChange,
  showSummary,
  onShowSummaryToggle
}) => (
  <Card sx={{ mb: 2 }}>
    <CardContent>
      <Grid container spacing={2} alignItems="center">
        {/* Search */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search news..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
          />
        </Grid>
        
        {/* Category Filter */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <Select
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              displayEmpty
            >
              <MenuItem value="">All Categories</MenuItem>
              <MenuItem value="Earnings">Earnings</MenuItem>
              <MenuItem value="Technology">Technology</MenuItem>
              <MenuItem value="Healthcare">Healthcare</MenuItem>
              <MenuItem value="Energy">Energy</MenuItem>
              <MenuItem value="Monetary Policy">Monetary Policy</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        {/* Impact Filter */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <Select
              value={selectedImpact}
              onChange={(e) => onImpactChange(e.target.value)}
              displayEmpty
            >
              <MenuItem value="">All Impact</MenuItem>
              <MenuItem value="high">High Impact</MenuItem>
              <MenuItem value="medium">Medium Impact</MenuItem>
              <MenuItem value="low">Low Impact</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        {/* Sort */}
        <Grid item xs={12} md={2}>
          <FormControl fullWidth size="small">
            <Select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <MenuItem value="timestamp">Latest First</MenuItem>
              <MenuItem value="sentiment">Sentiment</MenuItem>
              <MenuItem value="confidence">Confidence</MenuItem>
              <MenuItem value="impact">Impact</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        {/* Show Summary Toggle */}
        <Grid item xs={12} md={2}>
          <FormControlLabel
            control={
              <Switch
                checked={showSummary}
                onChange={(e) => onShowSummaryToggle(e.target.checked)}
                size="small"
              />
            }
            label="Summary"
          />
        </Grid>
      </Grid>
    </CardContent>
  </Card>
);

// Main NewsSentimentFeed Component
export const NewsSentimentFeed = ({ 
  symbols = [],
  showSummary = true,
  showControls = true,
  enableRealTime = true,
  enablePerformanceOptimization = true,
  maxItems = 20,
  minConfidence = 0.7,
  onNewsSelect = null,
  onNewsInteraction = null,
  compact = false
}) => {
  const [newsData, setNewsData] = useState(MOCK_NEWS_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedImpact, setSelectedImpact] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [showSummaryToggle, setShowSummaryToggle] = useState(showSummary);
  const [selectedNews, setSelectedNews] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Filter and sort news data
  const filteredAndSortedNews = useMemo(() => {
    let filtered = newsData.items;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.headline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.symbol && item.symbol.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }
    
    // Apply impact filter
    if (selectedImpact) {
      filtered = filtered.filter(item => item.impact === selectedImpact);
    }
    
    // Apply confidence filter
    filtered = filtered.filter(item => item.confidence >= minConfidence);
    
    // Sort data
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'timestamp':
          return new Date(b.timestamp) - new Date(a.timestamp);
        case 'sentiment':
          return Math.abs(b.sentiment) - Math.abs(a.sentiment);
        case 'confidence':
          return b.confidence - a.confidence;
        case 'impact':
          const impactOrder = { high: 3, medium: 2, low: 1 };
          return impactOrder[b.impact] - impactOrder[a.impact];
        default:
          return 0;
      }
    });
    
    return sorted.slice(0, maxItems);
  }, [newsData, searchTerm, selectedCategory, selectedImpact, sortBy, minConfidence, maxItems]);
  
  const handleNewsSelect = useCallback((news) => {
    setSelectedNews(selectedNews?.id === news.id ? null : news);
    onNewsSelect?.(news);
  }, [selectedNews, onNewsSelect]);
  
  const handleNewsInteraction = useCallback((interactionType, news) => {
    console.log('News interaction:', interactionType, news);
    onNewsInteraction?.(interactionType, news);
  }, [onNewsInteraction]);
  
  const handleRefresh = useCallback(() => {
    setIsLoading(true);
    // Simulate refresh
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);
  
  return (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: 0, // Important for flexbox to work properly
      overflow: 'hidden' // Prevent content from overflowing
    }}>
      {/* Header - Compact */}
      <Box sx={{ 
        p: 1.5, 
        borderBottom: 1, 
        borderColor: 'divider',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        flexShrink: 0
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Psychology color="primary" fontSize="small" />
          <Typography variant="subtitle1" fontWeight="medium">
            News & Sentiment
          </Typography>
        </Box>
        
        <IconButton size="small" onClick={handleRefresh} disabled={isLoading}>
          <Refresh fontSize="small" />
        </IconButton>
      </Box>
      
      {/* Controls - Compact */}
      {showControls && (
        <Box sx={{ flexShrink: 0 }}>
          <NewsControls
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedImpact={selectedImpact}
            onImpactChange={setSelectedImpact}
            sortBy={sortBy}
            onSortChange={setSortBy}
            showSummary={showSummaryToggle}
            onShowSummaryToggle={setShowSummaryToggle}
          />
        </Box>
      )}
      
      {/* Summary - Compact */}
      {showSummaryToggle && (
        <Box sx={{ flexShrink: 0 }}>
          <EnhancedSentimentSummary data={{ items: filteredAndSortedNews }} />
        </Box>
      )}
      
      {/* News List - Flexible */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        minHeight: 0, // Important for scrolling to work
        position: 'relative' // Ensure proper positioning
      }}>
        {isLoading ? (
          <LoadingSkeleton count={3} />
        ) : filteredAndSortedNews.length > 0 ? (
          <AnimatePresence>
            {filteredAndSortedNews.map((news) => (
              <EnhancedNewsCard
                key={news.id}
                item={news}
                isSelected={selectedNews?.id === news.id}
                onSelect={handleNewsSelect}
                showDetails={selectedNews?.id === news.id}
                onInteraction={handleNewsInteraction}
              />
            ))}
          </AnimatePresence>
        ) : (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              No news found
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Try adjusting your search criteria or filters
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default NewsSentimentFeed;
