import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Avatar,
  IconButton,
  Chip,
  Divider,
  Collapse,
  Tooltip,
  Alert,
  CircularProgress,
  Fade,
  Zoom,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Card,
  CardContent,
  Grid,
  FormControl,
  Select,
  MenuItem,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Send,
  SmartToy,
  Person,
  ExpandMore,
  ExpandLess,
  ContentCopy,
  Refresh,
  Info,
  Source,
  PlayArrow,
  Pause,
  TrendingUp,
  TrendingDown,
  Assessment,
  Analytics,
  Security,
  AccountBalance,
  ShowChart,
  Timeline,
  Psychology,
  Lightbulb,
  AutoAwesome,
  Speed,
  Memory
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Enhanced chat configuration
const CHAT_CONFIG = {
  // Context settings
  CONTEXT: {
    MAX_HISTORY: 50,
    PERSISTENCE_KEY: 'financial_chat_context',
    AUTO_SAVE_INTERVAL: 5000
  },
  
  // UI settings
  UI: {
    MAX_MESSAGE_LENGTH: 1000,
    TYPING_INDICATOR_DELAY: 1000,
    AUTO_SCROLL_THRESHOLD: 100
  },
  
  // Financial insights settings
  INSIGHTS: {
    ENABLE_REAL_TIME: true,
    ENABLE_SENTIMENT_ANALYSIS: true,
    ENABLE_RISK_ASSESSMENT: true,
    ENABLE_PORTFOLIO_OPTIMIZATION: true
  }
};

// Financial insights data
const FINANCIAL_INSIGHTS = {
  marketTrends: [
    { trend: 'bullish', sector: 'Technology', confidence: 0.85, reason: 'Strong earnings growth and AI adoption' },
    { trend: 'neutral', sector: 'Healthcare', confidence: 0.65, reason: 'Mixed regulatory environment' },
    { trend: 'bearish', sector: 'Energy', confidence: 0.75, reason: 'Declining oil prices and demand' }
  ],
  riskFactors: [
    { factor: 'Market Volatility', level: 'high', impact: 'Portfolio value fluctuations', mitigation: 'Diversification and hedging' },
    { factor: 'Interest Rate Risk', level: 'medium', impact: 'Bond prices and borrowing costs', mitigation: 'Duration management' },
    { factor: 'Currency Risk', level: 'low', impact: 'International investment returns', mitigation: 'Currency hedging' }
  ],
  opportunities: [
    { type: 'Sector Rotation', description: 'Move from overvalued to undervalued sectors', potential: '5-15% upside' },
    { type: 'Dividend Growth', description: 'Focus on companies with strong dividend growth', potential: '3-8% annual yield' },
    { type: 'ESG Investment', description: 'Environmental, Social, and Governance focused companies', potential: 'Long-term sustainability' }
  ],
  peRatioEducation: {
    definition: 'P/E ratio = Stock Price ÷ Earnings Per Share (EPS)',
    interpretation: [
      { range: 'P/E < 15', meaning: 'Potentially undervalued or low growth', example: 'Value stocks, mature companies' },
      { range: 'P/E 15-25', meaning: 'Fairly valued, moderate growth', example: 'Most S&P 500 companies' },
      { range: 'P/E > 25', meaning: 'Potentially overvalued or high growth', example: 'Growth stocks, tech companies' }
    ],
    factors: [
      'Company growth rate and earnings quality',
      'Industry average P/E ratios',
      'Interest rates and market conditions',
      'Company-specific risks and opportunities'
    ]
  }
};

// Custom chat hook with enhanced functionality
const useEnhancedChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatMode, setChatMode] = useState('general'); // general, analysis, risk, optimization
  const [insightsEnabled, setInsightsEnabled] = useState(true);

  const addMessage = useCallback((role, content, metadata = {}) => {
    const newMessage = {
      id: Date.now() + Math.random(),
      role,
      content,
      timestamp: new Date().toISOString(),
      ...metadata
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  }, []);

  const generateFinancialInsight = useCallback((query) => {
    console.log('Generating insights for query:', query);
    const insights = [];
    
    // Market trend insights
    if (query.toLowerCase().includes('market') || query.toLowerCase().includes('trend')) {
      insights.push({
        type: 'market_trend',
        title: 'Market Trend Analysis',
        content: 'Current market shows mixed signals with technology leading gains while energy faces headwinds.',
        data: FINANCIAL_INSIGHTS.marketTrends,
        icon: <TrendingUp />
      });
    }
    
    // Risk assessment insights
    if (query.toLowerCase().includes('risk') || query.toLowerCase().includes('volatility')) {
      insights.push({
        type: 'risk_assessment',
        title: 'Risk Factor Analysis',
        content: 'Key risk factors include market volatility, interest rate changes, and geopolitical uncertainty.',
        data: FINANCIAL_INSIGHTS.riskFactors,
        icon: <Security />
      });
    }
    
    // Portfolio optimization insights
    if (query.toLowerCase().includes('portfolio') || query.toLowerCase().includes('optimize')) {
      insights.push({
        type: 'portfolio_optimization',
        title: 'Portfolio Optimization Opportunities',
        content: 'Consider sector rotation, dividend growth strategies, and ESG investments for better returns.',
        data: FINANCIAL_INSIGHTS.opportunities,
        icon: <ShowChart />
      });
    }
    
    // AI and technology insights
    if (query.toLowerCase().includes('ai') || query.toLowerCase().includes('technology')) {
      insights.push({
        type: 'ai_technology',
        title: 'AI Technology Impact',
        content: 'AI is transforming financial markets through algorithmic trading, risk assessment, and portfolio optimization.',
        data: [
          { trend: 'bullish', sector: 'AI/ML', confidence: 0.90, reason: 'Strong adoption in financial services' },
          { trend: 'bullish', sector: 'FinTech', confidence: 0.85, reason: 'Digital transformation acceleration' }
        ],
        icon: <AutoAwesome />
      });
    }
    
    // Crypto and blockchain insights
    if (query.toLowerCase().includes('crypto') || query.toLowerCase().includes('blockchain')) {
      insights.push({
        type: 'crypto_blockchain',
        title: 'Cryptocurrency & Blockchain',
        content: 'Digital assets continue to evolve with institutional adoption and regulatory clarity improving.',
        data: [
          { trend: 'neutral', sector: 'Cryptocurrency', confidence: 0.70, reason: 'Regulatory uncertainty remains' },
          { trend: 'bullish', sector: 'Blockchain Infrastructure', confidence: 0.80, reason: 'Enterprise adoption growing' }
        ],
        icon: <AccountBalance />
      });
    }
    
    // Financial ratios and metrics insights
    if (query.toLowerCase().includes('p/e') || query.toLowerCase().includes('pe ratio') || query.toLowerCase().includes('price to earnings')) {
      insights.push({
        type: 'financial_ratios',
        title: 'P/E Ratio Analysis',
        content: 'P/E ratio is a key valuation metric that compares a company\'s stock price to its earnings per share.',
        data: [
          { metric: 'P/E Ratio', value: '15.2', interpretation: 'Industry average for S&P 500', confidence: 0.95 },
          { metric: 'Forward P/E', value: '14.8', interpretation: 'Expected earnings growth', confidence: 0.90 },
          { metric: 'PEG Ratio', value: '1.2', interpretation: 'Growth-adjusted P/E', confidence: 0.85 }
        ],
        icon: <Assessment />
      });
      
      // Add educational content about P/E ratio
      insights.push({
        type: 'pe_education',
        title: 'Understanding P/E Ratio',
        content: 'Learn how to interpret P/E ratios and what they mean for your investments.',
        data: FINANCIAL_INSIGHTS.peRatioEducation.interpretation.map(item => ({
          metric: item.range,
          value: item.meaning,
          interpretation: item.example
        })),
        icon: <ShowChart />
      });
    }
    
    // General financial metrics
    if (query.toLowerCase().includes('ratio') || query.toLowerCase().includes('metric') || query.toLowerCase().includes('valuation')) {
      insights.push({
        type: 'financial_metrics',
        title: 'Financial Metrics Overview',
        content: 'Key financial ratios help investors evaluate company performance and stock valuation.',
        data: [
          { metric: 'ROE', value: '12.5%', interpretation: 'Return on Equity', confidence: 0.88 },
          { metric: 'Debt/Equity', value: '0.45', interpretation: 'Financial leverage', confidence: 0.92 },
          { metric: 'Current Ratio', value: '1.8', interpretation: 'Liquidity measure', confidence: 0.90 }
        ],
        icon: <Analytics />
      });
    }
    
    // Stock price and market data insights
    if (query.toLowerCase().includes('stock price') || query.toLowerCase().includes('price of') || query.toLowerCase().includes('current price')) {
      insights.push({
        type: 'stock_price_info',
        title: 'Stock Price Information',
        content: 'Understanding how to access and interpret stock price data.',
        data: [
          { metric: 'Real-time Data', value: 'Broker platforms', interpretation: 'Live price updates', confidence: 0.95 },
          { metric: 'Financial Websites', value: 'Yahoo Finance, MarketWatch', interpretation: 'Free price data', confidence: 0.90 },
          { metric: 'Mobile Apps', value: 'Stock apps', interpretation: 'Portable access', confidence: 0.88 }
        ],
        icon: <TrendingUp />
      });
    }
    
    // Stock analysis insights
    if (query.toLowerCase().includes('stock') || query.toLowerCase().includes('shares')) {
      insights.push({
        type: 'stock_analysis',
        title: 'Stock Analysis Guide',
        content: 'Comprehensive stock analysis involves fundamental and technical analysis.',
        data: [
          { metric: 'Fundamental Analysis', value: 'Company financials', interpretation: 'Earnings, growth, debt', confidence: 0.90 },
          { metric: 'Technical Analysis', value: 'Price patterns', interpretation: 'Charts and indicators', confidence: 0.85 },
          { metric: 'Valuation Models', value: 'DCF, DDM, P/E', interpretation: 'Multiple approaches', confidence: 0.88 }
        ],
        icon: <ShowChart />
      });
    }
    
    // Bond insights
    if (query.toLowerCase().includes('bond') || query.toLowerCase().includes('fixed income')) {
      insights.push({
        type: 'bond_analysis',
        title: 'Bond Investment Guide',
        content: 'Bonds provide income and portfolio diversification.',
        data: [
          { metric: 'Yield', value: '4.2%', interpretation: 'Current market yield', confidence: 0.92 },
          { metric: 'Duration', value: '7.5 years', interpretation: 'Interest rate sensitivity', confidence: 0.88 },
          { metric: 'Credit Rating', value: 'BBB+', interpretation: 'Investment grade', confidence: 0.90 }
        ],
        icon: <AccountBalance />
      });
    }
    
    // ETF insights
    if (query.toLowerCase().includes('etf') || query.toLowerCase().includes('exchange traded fund')) {
      insights.push({
        type: 'etf_analysis',
        title: 'ETF Investment Guide',
        content: 'ETFs offer diversified exposure to various asset classes.',
        data: [
          { metric: 'Expense Ratio', value: '0.05%', interpretation: 'Low cost structure', confidence: 0.95 },
          { metric: 'Assets Under Management', value: '$50B+', interpretation: 'Liquidity and stability', confidence: 0.90 },
          { metric: 'Tracking Error', value: '0.02%', interpretation: 'Index replication', confidence: 0.88 }
        ],
        icon: <TrendingUp />
      });
    }
    
    console.log('Final insights generated:', insights);
    return insights;
  }, []);

  const sendMessage = useCallback(async (content, onResponse) => {
    if (!content.trim()) return;
    
    // Add user message
    const userMessage = addMessage('user', content);
    setInput('');
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate AI response with enhanced financial insights
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const insights = insightsEnabled ? generateFinancialInsight(content) : [];
      console.log('Generated insights:', insights);
      console.log('Insights enabled:', insightsEnabled);
      
      // Generate more dynamic response based on content
      let responseContent = '';
      if (content.toLowerCase().includes('p/e') || content.toLowerCase().includes('pe ratio') || content.toLowerCase().includes('price to earnings')) {
        responseContent = `Great question about P/E ratio! The Price-to-Earnings ratio is one of the most fundamental valuation metrics in investing. 

**What is P/E Ratio?**
P/E ratio = Stock Price ÷ Earnings Per Share (EPS)

**How to Interpret P/E Ratios:**
• P/E < 15: Potentially undervalued (value stocks, mature companies)
• P/E 15-25: Fairly valued (most S&P 500 companies)
• P/E > 25: Potentially overvalued (growth stocks, tech companies)

**Current Market Context:**
The average P/E ratio for the S&P 500 is currently around 15-20, which suggests the market is fairly valued overall.

Let me provide you with more detailed insights:`;
      } else if (content.toLowerCase().includes('market') || content.toLowerCase().includes('trend')) {
        responseContent = `Based on current market analysis, I can see several interesting trends. The technology sector continues to show strong momentum, while energy faces some headwinds. Here's my detailed analysis:`;
      } else if (content.toLowerCase().includes('portfolio') || content.toLowerCase().includes('investment')) {
        responseContent = `Great question about portfolio management! I'll analyze your current holdings and provide optimization recommendations. Here's what I found:`;
      } else if (content.toLowerCase().includes('risk') || content.toLowerCase().includes('volatility')) {
        responseContent = `Risk assessment is crucial for long-term success. Let me analyze the current risk factors and provide mitigation strategies:`;
      } else if (content.toLowerCase().includes('ai') || content.toLowerCase().includes('machine learning')) {
        responseContent = `AI and machine learning are revolutionizing financial analysis! Here's how these technologies are impacting markets and creating opportunities:`;
      } else if (content.toLowerCase().includes('ratio') || content.toLowerCase().includes('metric') || content.toLowerCase().includes('valuation')) {
        responseContent = `Excellent question about financial metrics! These ratios are essential tools for evaluating investment opportunities. Here's my analysis:`;
      } else if (content.toLowerCase().includes('stock price') || content.toLowerCase().includes('price of') || content.toLowerCase().includes('current price')) {
        // Check for specific company mentions
        let companyInfo = '';
        if (content.toLowerCase().includes('apple') || content.toLowerCase().includes('aapl')) {
          companyInfo = `**For Apple (AAPL) specifically:**
Apple is a technology company that trades on the NASDAQ. To get the current price, you can:
1. Visit finance.yahoo.com/quote/AAPL
2. Check marketwatch.com/investing/stock/aapl
3. Use your broker's platform

**Apple Company Overview:**
• Sector: Technology
• Industry: Consumer Electronics
• Market Cap: Large Cap (>$100B)
• Dividend: Yes (quarterly)`;
        } else if (content.toLowerCase().includes('google') || content.toLowerCase().includes('alphabet') || content.toLowerCase().includes('googl')) {
          companyInfo = `**For Alphabet/Google (GOOGL) specifically:**
Alphabet is Google's parent company that trades on the NASDAQ. To get the current price, you can:
1. Visit finance.yahoo.com/quote/GOOGL
2. Check marketwatch.com/investing/stock/googl
3. Use your broker's platform

**Alphabet Company Overview:**
• Sector: Technology
• Industry: Internet Services
• Market Cap: Large Cap (>$100B)
• Dividend: No`;
        } else {
          companyInfo = `**To get current stock prices for any company:**
1. Find the company's stock symbol (ticker)
2. Visit financial websites like Yahoo Finance or MarketWatch
3. Use your broker's trading platform
4. Check stock market apps for real-time data`;
        }
        
        responseContent = `I understand you're asking about stock prices. While I can't provide real-time stock prices (as I'm a demo system), I can help you understand how to find this information and analyze stock valuations.

**How to Get Current Stock Prices:**
• Use financial websites like Yahoo Finance, Google Finance, or MarketWatch
• Check your broker's trading platform
• Use stock market apps for real-time data
• Financial news websites often display current prices

${companyInfo}

**What I Can Help You With:**
• Stock analysis and valuation methods
• Understanding financial ratios
• Portfolio optimization strategies
• Risk assessment and management
• Market trends and sector analysis

Would you like me to explain how to analyze the company's fundamentals or discuss sector trends?`;
      } else if (content.toLowerCase().includes('stock') || content.toLowerCase().includes('shares')) {
        responseContent = `Great question about stocks and shares! Let me provide you with insights on stock analysis, valuation methods, and investment strategies. Here's what you should know:`;
      } else if (content.toLowerCase().includes('bond') || content.toLowerCase().includes('fixed income')) {
        responseContent = `Excellent question about bonds and fixed income! Bonds are crucial for portfolio diversification and income generation. Let me explain the key concepts:`;
      } else if (content.toLowerCase().includes('etf') || content.toLowerCase().includes('exchange traded fund')) {
        responseContent = `Great question about ETFs! Exchange-traded funds offer diversification and cost-effective access to various asset classes. Here's my analysis:`;
      } else {
        responseContent = `I understand you're asking about "${content}". Here's my comprehensive analysis based on current market conditions and financial data:`;
      }
      
              // Ensure we have a meaningful response even if no insights
        if (!insights || insights.length === 0) {
          // Generate a basic response for common queries
          if (content.toLowerCase().includes('hello') || content.toLowerCase().includes('hi')) {
            responseContent = `Hello! I'm your Financial AI Assistant. I can help you with financial analysis, market insights, portfolio optimization, and much more. What would you like to know about?`;
          } else if (content.toLowerCase().includes('help')) {
            responseContent = `I'm here to help! I can assist with:
• Financial ratios and metrics (P/E, ROE, etc.)
• Market analysis and trends
• Portfolio optimization strategies
• Risk assessment and management
• Investment opportunities and insights

What specific area would you like to explore?`;
          } else if (content.toLowerCase().includes('price') || content.toLowerCase().includes('cost') || content.toLowerCase().includes('worth')) {
            responseContent = `I understand you're asking about pricing or valuation. While I can't provide real-time prices or current market values, I can help you understand:

**What I Can Do:**
• Explain valuation methods and ratios
• Help analyze company fundamentals
• Guide you through investment analysis
• Explain market trends and sectors
• Provide portfolio optimization strategies

**What I Cannot Do (Demo Limitations):**
• Provide real-time stock prices
• Access live market data
• Give current exchange rates
• Show real-time portfolio values

Would you like me to explain how to find current prices or help you analyze the fundamentals instead?`;
          } else {
            responseContent = `Thank you for your question about "${content}". While I don't have specific insights for this query, I can help you with financial analysis, market trends, portfolio management, and investment strategies. Could you please rephrase your question or ask about a specific financial topic?`;
          }
        }
      
      const aiResponse = {
        content: responseContent,
        insights: insights || [],
        sources: [
          { source: 'Market Data API', url: '#', confidence: 0.95 },
          { source: 'Financial Analysis Engine', url: '#', confidence: 0.88 },
          { source: 'AI Sentiment Analysis', url: '#', confidence: 0.92 }
        ],
        context_updates: {
          last_query: content,
          timestamp: new Date().toISOString(),
          chat_mode: chatMode,
          response_quality: insights && insights.length > 0 ? 'high' : 'standard'
        },
        actions: [
          { type: 'analyze_portfolio', label: 'Analyze Portfolio', icon: '📊' },
          { type: 'risk_assessment', label: 'Risk Assessment', icon: '⚠️' },
          { type: 'market_analysis', label: 'Market Analysis', icon: '📈' },
          { type: 'ai_insights', label: 'AI Insights', icon: '🤖' }
        ]
      };
      
      const aiMessage = addMessage('assistant', aiResponse.content, {
        insights: aiResponse.insights,
        sources: aiResponse.sources,
        context_updates: aiResponse.context_updates,
        actions: aiResponse.actions
      });
      
      if (onResponse) {
        onResponse(aiResponse);
      }
    } catch (err) {
      setError(err.message);
      addMessage('assistant', 'Sorry, I encountered an error. Please try again.', { error: true });
    } finally {
      setIsLoading(false);
    }
  }, [addMessage, insightsEnabled, generateFinancialInsight, chatMode]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    setError,
    chatMode,
    setChatMode,
    insightsEnabled,
    setInsightsEnabled,
    sendMessage,
    clearMessages,
    addMessage
  };
};

// Enhanced message component with financial insights
const EnhancedChatMessage = React.memo(({ 
  message, 
  index, 
  isLast, 
  onContextUpdate,
  onSourceClick,
  onActionClick,
  showDetails = false
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showSources, setShowSources] = useState(false);
  
  const isUser = message.role === 'user';
  const hasInsights = message.insights && message.insights.length > 0;
  const hasSources = message.sources && message.sources.length > 0;
  const hasContextUpdates = message.context_updates && Object.keys(message.context_updates).length > 0;
  const hasActions = message.actions && message.actions.length > 0;
  
  const handleContextUpdate = useCallback(() => {
    if (message.context_updates) {
      onContextUpdate?.(message.context_updates);
    }
  }, [message.context_updates, onContextUpdate]);
  
  const handleSourceClick = useCallback((source) => {
    onSourceClick?.(source, message);
  }, [onSourceClick, message]);
  
  const handleActionClick = useCallback((action) => {
    onActionClick?.(action, message);
  }, [onActionClick, message]);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      layout
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          mb: 2,
          gap: 1
        }}
      >
        {/* Avatar */}
        {!isUser && (
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              width: 40,
              height: 40
            }}
          >
            <SmartToy />
          </Avatar>
        )}
        
        {/* Message Content */}
        <Box
          sx={{
            maxWidth: '70%',
            minWidth: '200px'
          }}
        >
          <Paper
            elevation={1}
            sx={{
              p: 2,
              bgcolor: isUser ? 'primary.main' : 'background.paper',
              color: isUser ? 'primary.contrastText' : 'text.primary',
              borderRadius: 2,
              position: 'relative'
            }}
          >
            {/* Message Text */}
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {message.content}
            </Typography>
            
            {/* Financial Insights */}
            {hasInsights && (
              <Box sx={{ mt: 2 }}>
                {message.insights.map((insight, idx) => (
                  <Card key={idx} variant="outlined" sx={{ mb: 1, bgcolor: 'background.default' }}>
                    <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {insight.icon}
                        <Typography variant="subtitle2" fontWeight="medium">
                          {insight.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {insight.content}
                      </Typography>
                      
                      {/* Insight Data */}
                      {insight.data && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {insight.data.slice(0, 3).map((item, dataIdx) => (
                            <Chip
                              key={dataIdx}
                              label={`${item.trend || item.factor || item.type}: ${item.confidence ? `${(item.confidence * 100).toFixed(0)}%` : item.level || item.potential}`}
                              size="small"
                              variant="outlined"
                              color={item.trend === 'bullish' || item.level === 'low' ? 'success' : item.trend === 'bearish' || item.level === 'high' ? 'error' : 'warning'}
                            />
                          ))}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
            
            {/* Error Indicator */}
            {message.error && (
              <Alert severity="error" sx={{ mt: 1, fontSize: '0.875rem' }}>
                {message.error}
              </Alert>
            )}
            
            {/* Message Metadata */}
            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary">
                {new Date(message.timestamp).toLocaleTimeString()}
              </Typography>
              
              {/* Expand Details Button */}
              {(hasSources || hasContextUpdates || hasActions) && (
                <IconButton
                  size="small"
                  onClick={() => setExpanded(!expanded)}
                  sx={{ ml: 'auto' }}
                >
                  {expanded ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              )}
            </Box>
          </Paper>
          
          {/* Expandable Details */}
          <Collapse in={expanded}>
            <Paper
              variant="outlined"
              sx={{
                mt: 1,
                p: 2,
                bgcolor: 'background.default'
              }}
            >
              {/* Sources */}
              {hasSources && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Sources
                  </Typography>
                  {message.sources.map((source, idx) => (
                    <Chip
                      key={idx}
                      label={`${source.source} (${(source.confidence * 100).toFixed(0)}%)`}
                      size="small"
                      icon={<Source />}
                      onClick={() => handleSourceClick(source)}
                      sx={{ mr: 1, mb: 1, cursor: 'pointer' }}
                    />
                  ))}
                </Box>
              )}
              
              {/* Context Updates */}
              {hasContextUpdates && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Context Updates
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {Object.entries(message.context_updates).map(([key, value]) => (
                      <Chip
                        key={key}
                        label={`${key}: ${value}`}
                        size="small"
                        variant="outlined"
                        onClick={handleContextUpdate}
                        sx={{ cursor: 'pointer' }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
              {/* Actions */}
              {hasActions && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Available Actions
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {message.actions.map((action, idx) => (
                      <Button
                        key={idx}
                        variant="outlined"
                        size="small"
                        startIcon={<span>{action.icon}</span>}
                        onClick={() => handleActionClick(action)}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </Box>
                </Box>
              )}
            </Paper>
          </Collapse>
        </Box>
        
        {/* User Avatar */}
        {isUser && (
          <Avatar
            sx={{
              bgcolor: 'secondary.main',
              width: 40,
              height: 40
            }}
          >
            <Person />
          </Avatar>
        )}
      </Box>
    </motion.div>
  );
});

// Chat controls component
const ChatControls = ({ chatMode, onChatModeChange, insightsEnabled, onInsightsToggle }) => (
  <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
    <Grid container spacing={2} alignItems="center">
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth size="small">
          <Typography variant="caption" color="text.secondary" gutterBottom>
            Chat Mode
          </Typography>
          <Select
            value={chatMode}
            onChange={(e) => onChatModeChange(e.target.value)}
            size="small"
          >
            <MenuItem value="general">General Financial</MenuItem>
            <MenuItem value="analysis">Portfolio Analysis</MenuItem>
            <MenuItem value="risk">Risk Assessment</MenuItem>
            <MenuItem value="optimization">Portfolio Optimization</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={
            <Switch
              checked={insightsEnabled}
              onChange={(e) => onInsightsToggle(e.target.checked)}
              size="small"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Lightbulb fontSize="small" />
              <Typography variant="caption">AI Insights</Typography>
            </Box>
          }
        />
      </Grid>
    </Grid>
  </Box>
);

// Main FinancialChat component
const FinancialChat = () => {
  const {
    messages,
    input,
    setInput,
    isLoading,
    error,
    setError,
    chatMode,
    setChatMode,
    insightsEnabled,
    setInsightsEnabled,
    sendMessage,
    clearMessages
  } = useEnhancedChat();
  
  // Debug logging
  console.log('FinancialChat render:', { messages, input, isLoading, error });
  
  // Test message functionality
  useEffect(() => {
    console.log('FinancialChat mounted, messages:', messages);
  }, []);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [showControls, setShowControls] = useState(true);
  
  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end',
        inline: 'nearest'
      });
    }
  }, []);
  
  useEffect(() => {
    // Only scroll if there are messages and we're not loading
    if (messages.length > 0 && !isLoading) {
      scrollToBottom();
    }
  }, [messages, isLoading, scrollToBottom]);
  
  const handleSend = useCallback(() => {
    if (input.trim()) {
      console.log('Sending message:', input);
      try {
        sendMessage(input, (response) => {
          console.log('AI Response received:', response);
        });
        // Keep focus on input after sending
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus();
          }
        }, 100);
      } catch (err) {
        console.error('Error sending message:', err);
        if (setError) {
          setError(err.message);
        }
      }
    }
  }, [input, sendMessage, setError]);
  

  
  const handleActionClick = useCallback((action, message) => {
    console.log('Action clicked:', action, message);
    // Implement action handling here
  }, []);
  
  const handleSourceClick = useCallback((source, message) => {
    console.log('Source clicked:', source, message);
    // Implement source handling here
  }, []);
  
  const handleContextUpdate = useCallback((context) => {
    console.log('Context update:', context);
    // Implement context handling here
  }, []);
  
  // Error handling
  useEffect(() => {
    if (error) {
      console.error('FinancialChat error:', error);
    }
  }, [error]);
  
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        borderBottom: 1, 
        borderColor: 'divider',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SmartToy color="primary" />
          <Typography variant="h6">Financial AI Assistant</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size="small" onClick={() => setShowControls(!showControls)}>
            <Info />
          </IconButton>
          <IconButton size="small" onClick={clearMessages}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>
      
      {/* Chat Controls */}
      {showControls && (
        <ChatControls
          chatMode={chatMode}
          onChatModeChange={setChatMode}
          insightsEnabled={insightsEnabled}
          onInsightsToggle={setInsightsEnabled}
        />
      )}
      
      {/* Messages */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        scrollBehavior: 'smooth',
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(0,0,0,0.3)',
        },
      }}>
        {/* Welcome message if no messages */}
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <SmartToy sx={{ fontSize: 48, mb: 2, opacity: 0.6 }} />
            <Typography variant="h6" gutterBottom>
              Welcome to Financial AI Assistant
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
              Ask me about financial markets, portfolio analysis, risk assessment, or optimization strategies.
            </Typography>
            
            {/* Quick response suggestions */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Try asking about:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
                {[
                  'What is P/E ratio?',
                  'What is the stock price of Apple?',
                  'What are the current market trends?',
                  'How can I optimize my portfolio?',
                  'What are the main risk factors?',
                  'Tell me about AI in finance'
                ].map((suggestion, index) => (
                  <Chip
                    key={index}
                    label={suggestion}
                    size="small"
                    variant="outlined"
                    onClick={() => setInput(suggestion)}
                    sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        )}
        
        <AnimatePresence>
          {messages.map((message, index) => (
            <EnhancedChatMessage
              key={message.id}
              message={message}
              index={index}
              isLast={index === messages.length - 1}
              onContextUpdate={handleContextUpdate}
              onSourceClick={handleSourceClick}
              onActionClick={handleActionClick}
            />
          ))}
        </AnimatePresence>
        
        {/* Loading indicator */}
        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Analyzing your request...
            </Typography>
            <Box sx={{ ml: 2 }}>
              <Typography variant="caption" color="text.secondary">
                This may take a few seconds...
              </Typography>
            </Box>
          </Box>
        )}
        
        {/* Error display */}
        {error && (
          <Alert severity="error" sx={{ m: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        
        <div ref={messagesEndRef} />
      </Box>
      
      {/* Input */}
      <Box 
        component="form" 
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}
      >
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            ref={inputRef}
            fullWidth
            multiline
            maxRows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            onFocus={(e) => {
              // Prevent any unwanted scrolling when focusing
              e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }}
            placeholder={`Ask me about ${chatMode === 'general' ? 'financial markets, investments, or portfolio management' : chatMode === 'analysis' ? 'portfolio performance and analysis' : chatMode === 'risk' ? 'risk factors and mitigation strategies' : 'portfolio optimization strategies'}...`}
            variant="outlined"
            size="small"
            disabled={isLoading}
            autoComplete="off"
            spellCheck="false"
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!input.trim() || isLoading}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            <Send />
          </Button>
        </Box>
        
        {/* Character count */}
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          {input.length}/{CHAT_CONFIG.UI.MAX_MESSAGE_LENGTH} characters
        </Typography>
      </Box>
    </Box>
  );
};

export default FinancialChat;
