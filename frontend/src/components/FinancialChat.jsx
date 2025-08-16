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
  ]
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
      
      const aiResponse = {
        content: `I understand you're asking about "${content}". Here's my analysis based on current market conditions and financial data.`,
        insights: insights,
        sources: [
          { source: 'Market Data API', url: '#', confidence: 0.95 },
          { source: 'Financial Analysis Engine', url: '#', confidence: 0.88 }
        ],
        context_updates: {
          last_query: content,
          timestamp: new Date().toISOString(),
          chat_mode: chatMode
        },
        actions: [
          { type: 'analyze_portfolio', label: 'Analyze Portfolio', icon: '📊' },
          { type: 'risk_assessment', label: 'Risk Assessment', icon: '⚠️' },
          { type: 'market_analysis', label: 'Market Analysis', icon: '📈' }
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
export const FinancialChat = () => {
  const {
    messages,
    input,
    setInput,
    isLoading,
    error,
    chatMode,
    setChatMode,
    insightsEnabled,
    setInsightsEnabled,
    sendMessage,
    clearMessages
  } = useEnhancedChat();
  
  const messagesEndRef = useRef(null);
  const [showControls, setShowControls] = useState(true);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSend = useCallback(() => {
    if (input.trim()) {
      sendMessage(input);
    }
  }, [input, sendMessage]);
  
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);
  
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
        gap: 1
      }}>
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
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>
      
      {/* Input */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask me about ${chatMode === 'general' ? 'financial markets, investments, or portfolio management' : chatMode === 'analysis' ? 'portfolio performance and analysis' : chatMode === 'risk' ? 'risk factors and mitigation strategies' : 'portfolio optimization strategies'}...`}
            variant="outlined"
            size="small"
            disabled={isLoading}
          />
          <Button
            variant="contained"
            onClick={handleSend}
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
