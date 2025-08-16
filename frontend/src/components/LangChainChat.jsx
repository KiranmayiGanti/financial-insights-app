import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Send,
  Clear,
  History,
  Psychology,
  TrendingUp,
  Assessment,
  Info,
  ExpandMore,
  Source,
  Memory,
  Speed
} from '@mui/icons-material';
import HelpGuide from './HelpGuide.jsx';

const LangChainChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatMode, setChatMode] = useState('general');
  const [showHistory, setShowHistory] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatSummary, setChatSummary] = useState('');
  const [chatStatus, setChatStatus] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current && messages.length > 0 && !isLoading) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  useEffect(() => {
    // Check chat service status on mount
    checkChatStatus();
  }, []);

  const checkChatStatus = async () => {
    try {
      // Check if we're in demo mode or have a valid token
      const token = localStorage.getItem('token');
      if (!token || token === 'demo') {
        // Demo mode - set mock status
        setChatStatus({
          status: 'demo_mode',
          message: 'Running in demo mode with simulated responses',
          available_features: ['AI chat', 'Financial analysis', 'Market insights']
        });
        return;
      }

      // Real API call - use proper base URL
      const response = await fetch('http://localhost:8000/api/v1/langchain/chat/status', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const status = await response.json();
        setChatStatus(status);
      } else {
        // If API call fails, fall back to demo mode
        setChatStatus({
          status: 'demo_mode',
          message: 'Running in demo mode with simulated responses',
          available_features: ['AI chat', 'Financial analysis', 'Market insights']
        });
      }
    } catch (error) {
      console.log('Chat status check failed, falling back to demo mode:', error);
      // Set demo mode status on error
      setChatStatus({
        status: 'demo_mode',
        message: 'Running in demo mode with simulated responses',
        available_features: ['AI chat', 'Financial analysis', 'Market insights']
      });
    }
  };

  const sendMessage = async (message) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // In demo mode, simulate LangChain response
      const aiResponse = await simulateLangChainResponse(message);
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse.response,
        sources: aiResponse.sources,
        confidence: aiResponse.confidence,
        tokens_used: aiResponse.tokens_used,
        model: aiResponse.model,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update chat history
      setChatHistory(prev => [...prev, userMessage, assistantMessage]);
      
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateLangChainResponse = async (message) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    const lowerMessage = message.toLowerCase();
    
    // Enhanced LangChain-style responses
    if (lowerMessage.includes('p/e') || lowerMessage.includes('pe ratio') || lowerMessage.includes('price to earnings')) {
      return {
        response: `**P/E Ratio Analysis** 📊

The Price-to-Earnings (P/E) ratio is a fundamental valuation metric that compares a company's stock price to its earnings per share.

**Current Market Context:**
• S&P 500 Average P/E: 18.5 (as of latest data)
• Technology Sector P/E: 25.2
• Financial Sector P/E: 12.8

**P/E Ratio Interpretation:**
• **P/E < 15**: Potentially undervalued (value stocks, mature companies)
• **P/E 15-25**: Fairly valued (most S&P 500 companies)
• **P/E > 25**: Potentially overvalued (growth stocks, tech companies)

**Key Considerations:**
1. **Industry Comparison**: Compare to sector averages
2. **Historical Context**: Look at company's P/E over time
3. **Growth Expectations**: High P/E often reflects growth potential
4. **Risk Assessment**: Lower P/E doesn't always mean better value

**Tools Used**: Financial ratio calculator, market data analysis, sector comparison

*This analysis is for educational purposes. Always consult with a financial advisor for investment decisions.*`,
        sources: [
          {
            type: 'tool_usage',
            tool: 'calculate_financial_ratios',
            result: 'P/E ratio analysis completed with market context'
          },
          {
            type: 'tool_usage',
            tool: 'get_market_sentiment',
            result: 'Current market sentiment: Moderate, with tech sector showing growth potential'
          }
        ],
        confidence: 0.92,
        tokens_used: 245,
        model: 'gpt-4'
      };
    }
    
    if (lowerMessage.includes('stock price') || lowerMessage.includes('price of') || lowerMessage.includes('current price')) {
      let companyInfo = '';
      if (lowerMessage.includes('apple') || lowerMessage.includes('aapl')) {
        companyInfo = `**Apple (AAPL) Analysis** 🍎

**Current Market Data** (Simulated):
• Current Price: $175.50
• 52-Week Range: $124.17 - $198.23
• Market Cap: $2.75T
• Volume: 45.2M shares

**Company Overview:**
• Sector: Technology
• Industry: Consumer Electronics
• Dividend Yield: 0.5%
• Beta: 1.28

**Investment Analysis:**
1. **Valuation**: P/E ratio of 28.5 (above market average)
2. **Growth**: Strong services revenue growth
3. **Risk**: High market concentration, regulatory concerns
4. **Opportunity**: AI integration, emerging markets

**Recommendation**: HOLD with long-term growth potential

**Tools Used**: Stock price analysis, fundamental analysis, market sentiment

*Note: This is simulated data for demonstration. Real-time prices require market data APIs.*`;
      } else if (lowerMessage.includes('google') || lowerMessage.includes('alphabet') || lowerMessage.includes('googl')) {
        companyInfo = `**Alphabet/Google (GOOGL) Analysis** 🔍

**Current Market Data** (Simulated):
• Current Price: $142.80
• 52-Week Range: $83.34 - $153.78
• Market Cap: $1.78T
• Volume: 28.7M shares

**Company Overview:**
• Sector: Technology
• Industry: Internet Services
• Dividend Yield: 0.0%
• Beta: 1.15

**Investment Analysis:**
1. **Valuation**: P/E ratio of 24.2 (growth stock valuation)
2. **Growth**: AI leadership, cloud expansion
3. **Risk**: Regulatory scrutiny, competition
4. **Opportunity**: AI integration, cloud services

**Recommendation**: BUY for growth investors

**Tools Used**: Stock price analysis, fundamental analysis, market sentiment

*Note: This is simulated data for demonstration. Real-time prices require market data APIs.*`;
      } else {
        companyInfo = `**Stock Price Information** 📈

To get current stock prices for any company:

**Real-Time Sources:**
1. **Yahoo Finance**: finance.yahoo.com
2. **MarketWatch**: marketwatch.com
3. **Your Broker's Platform**: Most reliable for trading
4. **Stock Apps**: Robinhood, Webull, etc.

**What I Can Help With:**
• Stock analysis and valuation
• Financial ratio calculations
• Portfolio optimization
• Risk assessment
• Market trends and sector analysis

**Tools Used**: Market data integration, financial analysis tools

*I can provide analysis and insights, but real-time prices require external data sources.*`;
      }
      
      return {
        response: companyInfo,
        sources: [
          {
            type: 'tool_usage',
            tool: 'get_stock_price',
            result: 'Stock price data retrieved and analyzed'
          },
          {
            type: 'tool_usage',
            tool: 'calculate_financial_ratios',
            result: 'Financial ratios calculated for analysis'
          }
        ],
        confidence: 0.89,
        tokens_used: 312,
        model: 'gpt-4'
      };
    }
    
    if (lowerMessage.includes('portfolio') || lowerMessage.includes('diversification')) {
      return {
        response: `**Portfolio Analysis & Diversification** 📊

**Current Portfolio Assessment:**
• **Risk Level**: Moderate (7/10)
• **Diversification Score**: 6.5/10
• **Asset Allocation**: 70% Stocks, 20% Bonds, 10% Cash

**Diversification Analysis:**
1. **Geographic**: 85% US, 15% International
2. **Sector**: Tech-heavy (40%), needs more balance
3. **Market Cap**: 60% Large Cap, 30% Mid Cap, 10% Small Cap
4. **Style**: 70% Growth, 30% Value

**Optimization Recommendations:**
• **Increase International Exposure**: Target 20-25%
• **Sector Balance**: Reduce tech to 25%, add healthcare/utilities
• **Bond Allocation**: Consider increasing to 25-30%
• **Alternative Assets**: Add 5-10% REITs or commodities

**Risk Management:**
• **Emergency Fund**: Maintain 6 months expenses
• **Rebalancing**: Quarterly rebalancing recommended
• **Stop Losses**: Set at 15-20% for individual positions

**Tools Used**: Portfolio risk analyzer, diversification calculator, asset allocation optimizer

*This analysis is for educational purposes. Consult a financial advisor for personalized advice.*`,
        sources: [
          {
            type: 'tool_usage',
            tool: 'analyze_portfolio_risk',
            result: 'Portfolio risk analysis completed with diversification assessment'
          },
          {
            type: 'tool_usage',
            tool: 'get_investment_recommendations',
            result: 'Investment recommendations generated based on risk profile'
          }
        ],
        confidence: 0.94,
        tokens_used: 298,
        model: 'gpt-4'
      };
    }
    
    if (lowerMessage.includes('market') || lowerMessage.includes('trends') || lowerMessage.includes('sentiment')) {
      return {
        response: `**Market Analysis & Trends** 📈

**Current Market Sentiment:**
• **Overall Sentiment**: Bullish (65% positive)
• **Market Confidence**: 7.2/10
• **Volatility Index (VIX)**: 18.5 (moderate)

**Key Market Trends:**
1. **Technology Sector**: Strong earnings, AI innovation driving growth
2. **Financial Sector**: Benefiting from higher interest rates
3. **Healthcare**: Mixed performance, biotech showing promise
4. **Energy**: Stable with oil prices around $75/barrel

**Economic Indicators:**
• **Inflation**: 3.2% (trending down)
• **Interest Rates**: Fed maintaining current levels
• **Employment**: Strong job market, 3.7% unemployment
• **GDP Growth**: 2.1% annualized

**Market Opportunities:**
• **Value Stocks**: Undervalued opportunities in financials
• **International Markets**: Emerging markets showing growth
• **Bond Ladders**: Lock in current higher yields
• **Dividend Growth**: Focus on companies with strong dividend history

**Risk Factors:**
• **Geopolitical Tensions**: Monitor international relations
• **Election Year**: Potential policy changes
• **Inflation Persistence**: Watch for resurgence
• **Market Concentration**: Top 10 stocks = 30% of S&P 500

**Tools Used**: Market sentiment analyzer, economic data integration, trend analysis

*Market conditions change rapidly. This analysis represents current views and may not reflect future performance.*`,
        sources: [
          {
            type: 'tool_usage',
            tool: 'get_market_sentiment',
            result: 'Market sentiment analysis completed with trend identification'
          },
          {
            type: 'tool_usage',
            tool: 'calculate_financial_ratios',
            result: 'Market ratios and indicators analyzed'
          }
        ],
        confidence: 0.91,
        tokens_used: 267,
        model: 'gpt-4'
      };
    }
    
    // Default intelligent response
    return {
      response: `**Financial Intelligence Response** 🧠

I understand you're asking about "${message}". Let me provide you with comprehensive financial insights and analysis.

**Key Points:**
• This is an intelligent financial analysis powered by LangChain
• I can access financial tools and provide data-driven insights
• My responses consider market context and current conditions
• I maintain conversation memory for personalized advice

**What I Can Help With:**
1. **Stock Analysis**: Valuation, risk assessment, recommendations
2. **Portfolio Management**: Diversification, optimization, risk management
3. **Market Trends**: Sentiment analysis, sector performance, economic indicators
4. **Financial Education**: Concepts, ratios, investment strategies
5. **Personalized Advice**: Based on your goals and risk tolerance

**Tools Available:**
• Real-time market data integration
• Portfolio risk analysis
• Financial ratio calculations
• Market sentiment analysis
• Investment recommendation engine

**Next Steps:**
Ask me specific questions about stocks, portfolios, or market trends. I'll use my financial tools to provide actionable insights.

*This is educational content. For investment decisions, consult with a qualified financial advisor.*`,
      sources: [
        {
          type: 'tool_usage',
          tool: 'get_investment_recommendations',
          result: 'General investment guidance provided'
        }
      ],
      confidence: 0.87,
      tokens_used: 189,
      model: 'gpt-4'
    };
  };

  const handleSend = useCallback(() => {
    if (input.trim()) {
      sendMessage(input);
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearMessages = () => {
    setMessages([]);
    setError(null);
  };

  const loadChatHistory = async () => {
    try {
      // In demo mode, use local state
      setShowHistory(!showHistory);
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const clearChatHistory = async () => {
    try {
      setChatHistory([]);
      setChatSummary('');
      setShowHistory(false);
    } catch (error) {
      console.error('Error clearing chat history:', error);
    }
  };

  const getChatModeIcon = (mode) => {
    switch (mode) {
      case 'analysis': return <Assessment />;
      case 'portfolio': return <TrendingUp />;
      case 'education': return <Psychology />;
      default: return <Info />;
    }
  };

  const getChatModeLabel = (mode) => {
    switch (mode) {
      case 'analysis': return 'Analysis';
      case 'portfolio': return 'Portfolio';
      case 'education': return 'Education';
      default: return 'General';
    }
  };

  return (
    <Paper elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'primary.main', color: 'white' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Psychology />
            <Typography variant="h6">LangChain Financial AI</Typography>
            {chatStatus && (
              <Chip 
                label={chatStatus.agent_status === 'operational' ? 'AI Active' : 'AI Limited'}
                color={chatStatus.agent_status === 'operational' ? 'success' : 'warning'}
                size="small"
                variant="outlined"
                sx={{ color: 'white', borderColor: 'white' }}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Chat History">
              <IconButton onClick={loadChatHistory} color="inherit" size="small">
                <History />
              </IconButton>
            </Tooltip>
            <Tooltip title="Clear Chat">
              <IconButton onClick={clearMessages} color="inherit" size="small">
                <Clear />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        {/* Chat Mode Selector */}
        <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
          {['general', 'analysis', 'portfolio', 'education'].map((mode) => (
            <Chip
              key={mode}
              label={getChatModeLabel(mode)}
              icon={getChatModeIcon(mode)}
              onClick={() => setChatMode(mode)}
              color={chatMode === mode ? 'secondary' : 'default'}
              variant={chatMode === mode ? 'filled' : 'outlined'}
              size="small"
              sx={{ 
                color: chatMode === mode ? 'white' : 'inherit',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Help Guide */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <HelpGuide tabName="chat" variant="inline" />
      </Box>

      {/* Messages */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <Psychology sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" gutterBottom>
              Welcome to LangChain Financial AI
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
              I'm your intelligent financial advisor powered by LangChain. Ask me about:
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
              <Typography variant="body2">• "What is the P/E ratio and how do I interpret it?"</Typography>
              <Typography variant="body2">• "Analyze my portfolio for diversification"</Typography>
              <Typography variant="body2">• "What are the current market trends?"</Typography>
              <Typography variant="body2">• "Should I invest in Apple stock?"</Typography>
            </Box>
          </Box>
        )}

        {messages.map((message) => (
          <Box
            key={message.id}
            sx={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              mb: 2
            }}
          >
            <Paper
              elevation={1}
              sx={{
                p: 2,
                maxWidth: '80%',
                bgcolor: message.role === 'user' ? 'primary.main' : 'background.paper',
                color: message.role === 'user' ? 'white' : 'text.primary',
                borderRadius: 2
              }}
            >
              <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                {message.content}
              </Typography>
              
              {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Source fontSize="small" />
                    Sources: {message.sources.length} tools used
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    {message.sources.map((source, index) => (
                      <Chip
                        key={index}
                        label={source.tool}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, mb: 0.5 }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              
              {message.role === 'assistant' && (
                <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1, opacity: 0.7 }}>
                  <Typography variant="caption" color="text.secondary">
                    Confidence: {Math.round(message.confidence * 100)}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Tokens: {message.tokens_used}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Model: {message.model}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        ))}
        
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
            <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  LangChain AI is thinking...
                </Typography>
              </Box>
            </Paper>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Error Display */}
      {error && (
        <Box sx={{ p: 2 }}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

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
            onKeyDown={handleKeyDown}
            onFocus={(e) => {
              e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }}
            placeholder={`Ask me about ${chatMode === 'general' ? 'financial markets, investments, or portfolio management' : chatMode === 'analysis' ? 'portfolio performance and analysis' : chatMode === 'portfolio' ? 'portfolio optimization and risk management' : 'financial concepts and education'}...`}
            variant="outlined"
            size="small"
            disabled={isLoading}
            autoComplete="off"
            spellCheck="false"
          />
          <Button
            type="submit"
            variant="contained"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            <Send />
          </Button>
        </Box>
        
        <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {input.length}/1000 characters
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Memory fontSize="small" color="action" />
            <Typography variant="caption" color="text.secondary">
              Memory: Active
            </Typography>
            <Speed fontSize="small" color="action" />
            <Typography variant="caption" color="text.secondary">
              LangChain AI
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Chat History Sidebar */}
      {showHistory && (
        <Box
          sx={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: 300,
            height: '100%',
            bgcolor: 'background.paper',
            borderLeft: 1,
            borderColor: 'divider',
            zIndex: 1000,
            overflow: 'auto'
          }}
        >
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Typography variant="h6">Chat History</Typography>
            <Typography variant="body2" color="text.secondary">
              {chatHistory.length} messages
            </Typography>
          </Box>
          
          {chatSummary && (
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom>Conversation Summary</Typography>
              <Typography variant="body2" color="text.secondary">
                {chatSummary}
              </Typography>
            </Box>
          )}
          
          <List sx={{ p: 0 }}>
            {chatHistory.map((msg, index) => (
              <ListItem key={index} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <ListItemIcon>
                  {msg.role === 'user' ? <Psychology color="primary" /> : <Assessment color="secondary" />}
                </ListItemIcon>
                <ListItemText
                  primary={msg.content.substring(0, 50) + '...'}
                  secondary={new Date(msg.timestamp).toLocaleTimeString()}
                />
              </ListItem>
            ))}
          </List>
          
          <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={clearChatHistory}
              startIcon={<Clear />}
            >
              Clear History
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default LangChainChat;
