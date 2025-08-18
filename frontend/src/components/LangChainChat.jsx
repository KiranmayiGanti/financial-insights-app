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
  Speed,
  Refresh
} from '@mui/icons-material';
import HelpGuide from './HelpGuide.jsx';
import useOptimizedScroll from '../hooks/useOptimizedScroll';
import aiService from '../services/aiService.js';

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
  const [status, setStatus] = useState('available');
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Use optimized scroll hook to prevent anchoring issues
  const { scrollToElement } = useOptimizedScroll(
    { threshold: 20, debounceMs: 150, maxCallsPerSecond: 3 },
    { behavior: 'instant', block: 'end' }
  );

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current && messages.length > 0) {
      scrollToElement(messagesEndRef.current);
    }
  }, [messages.length, scrollToElement]);

  // Only scroll when messages change, not on every render
  useEffect(() => {
    if (messages.length > 0 && !isLoading) {
      // Add a small delay to ensure DOM is updated
      const timer = setTimeout(() => {
        scrollToBottom();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [messages.length, isLoading, scrollToBottom]);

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
      // Build analysis context with portfolio data
      const context = {
        portfolio_value: 250000, // Demo portfolio value - in production this comes from real data
        daily_change: 1250,
        daily_change_percent: 0.5,
      };
      
      // Try to get real AI response
      let aiResponse;
      try {
        aiResponse = await aiService.generateFinancialAnalysis(message, context);
        console.log('✅ Real AI response received:', aiResponse);
      } catch (aiError) {
        console.warn('⚠️ AI service failed, using fallback:', aiError);
        aiResponse = await aiService.fallbackResponse(message);
      }
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse.response,
        sources: aiResponse.sources || [],
        confidence: aiResponse.confidence || 0.8,
        tokens_used: aiResponse.tokens_used || 0,
        model: aiResponse.model || 'ai-service',
        timestamp: new Date().toISOString(),
        isRealAI: aiResponse.isRealAI || false
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update chat history
      setChatHistory(prev => [...prev, userMessage, assistantMessage]);
      
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to send message');
      
      // Add error message to chat
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `**Error** ❌\n\nI encountered an error while processing your request: ${err.message}\n\nPlease try again or contact support if the issue persists.`,
        sources: [],
        confidence: 0,
        tokens_used: 0,
        model: 'error-handler',
        timestamp: new Date().toISOString(),
        isRealAI: false,
        isError: true
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Build context for AI analysis
  const buildAnalysisContext = () => {
    const context = {};
    
    // Add portfolio context if available
    if (chatHistory.length > 0) {
      const portfolioMessages = chatHistory.filter(msg => 
        msg.content.includes('portfolio') || 
        msg.content.includes('allocation') ||
        msg.content.includes('holdings')
      );
      
      if (portfolioMessages.length > 0) {
        context.portfolio = {
          total_value: 100000, // This could come from real portfolio data
          allocations: [
            { symbol: 'AAPL', percentage: 30, sector: 'Technology' },
            { symbol: 'MSFT', percentage: 25, sector: 'Technology' },
            { symbol: 'GOOGL', percentage: 20, sector: 'Technology' },
            { symbol: 'AMZN', percentage: 15, sector: 'Consumer' },
            { symbol: 'TSLA', percentage: 10, sector: 'Automotive' }
          ]
        };
      }
    }
    
    // Add market context
    context.marketData = {
      status: 'active',
      timestamp: new Date().toISOString()
    };
    
    // Add user preferences context
    context.userPreferences = {
      riskLevel: 'moderate',
      goals: 'balanced growth'
    };
    
    return context;
  };

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      sendMessage(input);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  const clearChatHistory = () => {
    setChatHistory([]);
    setChatSummary('');
  };

  const toggleHistory = () => {
    setShowHistory(!showHistory);
  };

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Psychology color="primary" />
          <Typography variant="h6">AI Financial Assistant</Typography>
          <Chip
            label={aiService.isConfigured() ? "Real AI" : "Live Mode"}
            size="small"
            color={aiService.isConfigured() ? "success" : "warning"}
            variant="outlined"
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            icon={<TrendingUp />}
            label={status === 'available' ? 'Available' : 'Simulation Mode'}
            color={status === 'available' ? 'success' : 'warning'}
            size="small"
            variant="outlined"
          />
          <IconButton size="small" onClick={toggleHistory} color="primary">
            <History />
          </IconButton>
          <IconButton size="small" onClick={clearChat} color="error">
            <Clear />
          </IconButton>
        </Box>
      </Box>
      
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Chip
          label="General"
          color={chatMode === 'general' ? 'primary' : 'default'}
          onClick={() => setChatMode('general')}
          size="small"
          variant={chatMode === 'general' ? 'filled' : 'outlined'}
        />
        <Chip
          label="Analysis"
          color={chatMode === 'analysis' ? 'primary' : 'default'}
          onClick={() => setChatMode('analysis')}
          size="small"
          variant={chatMode === 'analysis' ? 'filled' : 'outlined'}
        />
        <Chip
          label="Portfolio"
          color={chatMode === 'portfolio' ? 'primary' : 'default'}
          onClick={() => setChatMode('portfolio')}
          size="small"
          variant={chatMode === 'portfolio' ? 'filled' : 'outlined'}
        />
      </Box>

      {/* Messages */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <Psychology sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" gutterBottom>
              Welcome to Financial AI Chat
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Ask me about portfolio management, market analysis, or financial concepts.
            </Typography>
            <Typography variant="caption" display="block">
              💡 Try asking: "What's my portfolio's risk profile?" or "Explain P/E ratios"
            </Typography>
          </Box>
        )}
        
        {messages.map((message) => (
          <Box
            key={message.id}
            sx={{
              mb: 2,
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <Box
              sx={{
                maxWidth: '80%',
                p: 2,
                borderRadius: 2,
                bgcolor: message.role === 'user' ? 'primary.main' : 'background.paper',
                color: message.role === 'user' ? 'primary.contrastText' : 'text.primary',
                border: message.role === 'user' ? 'none' : 1,
                borderColor: 'divider',
                whiteSpace: 'pre-wrap'
              }}
            >
              <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    mb: 1
                  }}>
                    <Typography variant="body1" component="div" sx={{ flex: 1 }}>
                      {message.content}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
                      {message.isRealAI && (
                        <Chip
                          label="AI"
                          size="small"
                          color="success"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      )}
                      {message.isError && (
                        <Chip
                          label="Error"
                          size="small"
                          color="error"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
              
              {message.sources && message.sources.length > 0 && (
                <Accordion sx={{ mt: 1, bgcolor: 'transparent' }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Source fontSize="small" />
                      <Typography variant="caption">Sources & Tools</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {message.sources.map((source, index) => (
                        <ListItem key={index} sx={{ py: 0 }}>
                          <ListItemIcon>
                            <Assessment fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={source.tool}
                            secondary={source.result}
                            primaryTypographyProps={{ variant: 'caption', fontWeight: 'bold' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </AccordionDetails>
                </Accordion>
              )}
              
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1, opacity: 0.7 }}>
                {message.confidence && (
                  <Chip
                    label={`${(message.confidence * 100).toFixed(0)}% confidence`}
                    size="small"
                    variant="outlined"
                  />
                )}
                {message.tokens_used && (
                  <Chip
                    label={`${message.tokens_used} tokens`}
                    size="small"
                    variant="outlined"
                  />
                )}
              </Box>
            </Box>
          </Box>
        ))}
        
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  AI is thinking...
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ m: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Input Area */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <TextField
            ref={inputRef}
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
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
              Financial AI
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
