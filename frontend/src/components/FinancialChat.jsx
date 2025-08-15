import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Skeleton,
  Collapse,
  FormControlLabel,
  Switch,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  LinearProgress,
  Avatar,
  Badge
} from '@mui/material';
import {
  Send,
  SmartToy,
  Person,
  Refresh,
  ContentCopy,
  Share,
  Download,
  Lightbulb,
  Psychology,
  TrendingUp,
  Assessment,
  AccountBalance,
  ShowChart,
  MoreVert,
  ExpandMore,
  ExpandLess,
  Star,
  StarBorder,
  Bookmark,
  BookmarkBorder,
  Visibility,
  VisibilityOff,
  FileDownload,
  Print,
  Email,
  WhatsApp,
  Twitter,
  Code,
  Language
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from 'ai/react';
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';
import { Typewriter } from './Typewriter';

// Message types for different financial queries
const MESSAGE_TYPES = {
  PORTFOLIO_ANALYSIS: 'portfolio_analysis',
  MARKET_ANALYSIS: 'market_analysis',
  RISK_ASSESSMENT: 'risk_assessment',
  INVESTMENT_ADVICE: 'investment_advice',
  TECHNICAL_ANALYSIS: 'technical_analysis',
  FUNDAMENTAL_ANALYSIS: 'fundamental_analysis',
  GENERAL_QUERY: 'general_query'
};

// Suggested questions for different categories
const SUGGESTED_QUESTIONS = {
  portfolio: [
    "How is my portfolio performing?",
    "What's my current asset allocation?",
    "Which stocks should I consider selling?",
    "How can I rebalance my portfolio?"
  ],
  market: [
    "What's the current market sentiment?",
    "Which sectors are trending up?",
    "What are the market risks today?",
    "How is the tech sector performing?"
  ],
  analysis: [
    "Analyze NVDA's recent performance",
    "Compare AAPL vs GOOGL fundamentals",
    "What's the outlook for TSLA?",
    "Should I invest in emerging markets?"
  ],
  risk: [
    "What's my current risk exposure?",
    "How can I reduce portfolio risk?",
    "What's the risk-return profile?",
    "Am I overexposed to tech stocks?"
  ]
};

// Chat message component
const ChatMessage = ({ message, context, onSourceClick, onExport, onBookmark, onRate }) => {
  const [expanded, setExpanded] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [rating, setRating] = useState(0);
  
  const isUser = message.role === 'user';
  const hasSources = message.sources && message.sources.length > 0;
  const hasSentiment = message.sentiment !== undefined;
  const hasConfidence = message.confidence !== undefined;
  
  // Extract message metadata
  const messageType = message.metadata?.type || MESSAGE_TYPES.GENERAL_QUERY;
  const timestamp = message.createdAt ? new Date(message.createdAt).toLocaleString() : '';
  
  // Get message type icon and color
  const getMessageTypeInfo = (type) => {
    const typeConfig = {
      [MESSAGE_TYPES.PORTFOLIO_ANALYSIS]: { icon: <AccountBalance />, color: 'primary' },
      [MESSAGE_TYPES.MARKET_ANALYSIS]: { icon: <ShowChart />, color: 'success' },
      [MESSAGE_TYPES.RISK_ASSESSMENT]: { icon: <Assessment />, color: 'warning' },
      [MESSAGE_TYPES.INVESTMENT_ADVICE]: { icon: <TrendingUp />, color: 'info' },
      [MESSAGE_TYPES.TECHNICAL_ANALYSIS]: { icon: <Psychology />, color: 'secondary' },
      [MESSAGE_TYPES.FUNDAMENTAL_ANALYSIS]: { icon: <Assessment />, color: 'error' },
      [MESSAGE_TYPES.GENERAL_QUERY]: { icon: <Lightbulb />, color: 'default' }
    };
    return typeConfig[type] || typeConfig[MESSAGE_TYPES.GENERAL_QUERY];
  };
  
  const typeInfo = getMessageTypeInfo(messageType);
  
  // Handle source click
  const handleSourceClick = (source) => {
    onSourceClick?.(source);
    setShowSources(!showSources);
  };
  
  // Handle bookmark toggle
  const handleBookmarkToggle = () => {
    setIsBookmarked(!isBookmarked);
    onBookmark?.(message, !isBookmarked);
  };
  
  // Handle rating
  const handleRating = (newRating) => {
    setRating(newRating);
    onRate?.(message, newRating);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Paper 
        sx={{ 
          p: 2, 
          mb: 2,
          bgcolor: isUser ? 'primary.light' : 'background.paper',
          border: isUser ? '1px solid' : '1px solid',
          borderColor: isUser ? 'primary.main' : 'divider'
        }}
      >
        {/* Message Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar 
              sx={{ 
                bgcolor: isUser ? 'primary.main' : 'secondary.main',
                width: 32,
                height: 32
              }}
            >
              {isUser ? <Person /> : <SmartToy />}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight="bold">
                {isUser ? 'You' : 'Financial AI'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {timestamp}
              </Typography>
            </Box>
          </Box>
          
          {!isUser && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip 
                icon={typeInfo.icon}
                label={messageType.replace(/_/g, ' ')}
                size="small"
                color={typeInfo.color}
                variant="outlined"
              />
              
              {hasSentiment && (
                <Chip 
                  label={`Sentiment: ${message.sentiment}`}
                  size="small"
                  color={message.sentiment === 'positive' ? 'success' : 
                         message.sentiment === 'negative' ? 'error' : 'default'}
                  variant="outlined"
                />
              )}
              
              {hasConfidence && (
                <Chip 
                  label={`${(message.confidence * 100).toFixed(0)}% confidence`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              )}
            </Box>
          )}
        </Box>
        
        {/* Message Content */}
        <Box sx={{ mb: 2 }}>
          {isUser ? (
            <Typography variant="body1">
              {message.content}
            </Typography>
          ) : (
            <Box>
              {context.simplify ? (
                <Typography variant="body1" color="text.secondary">
                  <Typewriter text={message.content} speed={30} />
                </Typography>
              ) : (
                <Typography variant="body1">
                  <Typewriter text={message.content} speed={20} />
                </Typography>
              )}
            </Box>
          )}
        </Box>
        
        {/* Message Actions */}
        {!isUser && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Bookmark message">
                <IconButton 
                  size="small" 
                  onClick={handleBookmarkToggle}
                  color={isBookmarked ? 'primary' : 'default'}
                >
                  {isBookmarked ? <Bookmark /> : <BookmarkBorder />}
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Rate response">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <IconButton
                      key={star}
                      size="small"
                      onClick={() => handleRating(star)}
                      color={star <= rating ? 'warning' : 'default'}
                    >
                      {star <= rating ? <Star /> : <StarBorder />}
                    </IconButton>
                  ))}
                </Box>
              </Tooltip>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              {hasSources && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setShowSources(!showSources)}
                  endIcon={showSources ? <ExpandLess /> : <ExpandMore />}
                >
                  Sources ({message.sources.length})
                </Button>
              )}
              
              <Tooltip title="Export message">
                <IconButton size="small" onClick={() => onExport?.(message)}>
                  <Download />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )}
        
        {/* Sources Section */}
        {hasSources && showSources && (
          <Collapse in={showSources}>
            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" gutterBottom>
                Sources & References
              </Typography>
              <List dense>
                {message.sources.map((source, index) => (
                  <ListItem 
                    key={index}
                    button
                    onClick={() => handleSourceClick(source)}
                    sx={{ borderRadius: 1, mb: 1 }}
                  >
                    <ListItemIcon>
                      <Chip 
                        label={source.type || 'data'} 
                        size="small" 
                        variant="outlined"
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={source.title || source.url}
                      secondary={source.description || source.url}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          </Collapse>
        )}
        
        {/* Message Metadata */}
        {!isUser && message.metadata && (
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              Analysis ID: {message.id} | 
              Processing time: {message.metadata.processingTime || 'N/A'}ms |
              Model: {message.metadata.model || 'N/A'}
            </Typography>
          </Box>
        )}
      </Paper>
    </motion.div>
  );
};

// Export dialog component
const ExportDialog = ({ open, onClose, message, onExport }) => {
  const [exportFormat, setExportFormat] = useState('pdf');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeSources, setIncludeSources] = useState(true);
  
  const exportFormats = [
    { value: 'pdf', label: 'PDF Document', icon: <FileDownload /> },
    { value: 'txt', label: 'Plain Text', icon: <Download /> },
    { value: 'json', label: 'JSON Data', icon: <Code /> },
    { value: 'html', label: 'HTML Report', icon: <Language /> }
  ];
  
  const handleExport = () => {
    onExport?.(message, {
      format: exportFormat,
      includeMetadata,
      includeSources
    });
    onClose();
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Export Chat Message</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Export Format
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {exportFormats.map((format) => (
              <Button
                key={format.value}
                variant={exportFormat === format.value ? 'contained' : 'outlined'}
                startIcon={format.icon}
                onClick={() => setExportFormat(format.value)}
                sx={{ minWidth: 120 }}
              >
                {format.label}
              </Button>
            ))}
          </Box>
        </Box>
        
        <Box sx={{ mb: 3 }}>
          <FormControlLabel
            control={
              <Switch
                checked={includeMetadata}
                onChange={(e) => setIncludeMetadata(e.target.checked)}
              />
            }
            label="Include message metadata (timestamp, ID, etc.)"
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={includeSources}
                onChange={(e) => setIncludeSources(e.target.checked)}
              />
            }
            label="Include sources and references"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleExport} variant="contained">
          Export
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const FinancialChat = ({ 
  onInteraction,
  onFeatureUsage,
  showSuggestions = true,
  maxMessages = 50,
  autoScroll = true,
  compact = false 
}) => {
  const analytics = useAnalytics('FinancialChat');
  const { askQuestion } = useMCPClient();
  const chatEndRef = useRef(null);
  const [context, setContext] = useState({
    simplify: false,
    include_sources: true,
    include_sentiment: true,
    include_confidence: true,
    conversation_id: null,
    previous_messages: []
  });
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  
  // Track component interactions
  const handleInputChange = (e) => {
    setInput(e.target.value);
    analytics.trackComponent('FinancialChat', 'input_changed', { 
      inputLength: e.target.value.length 
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      createdAt: new Date(),
      metadata: {
        type: MESSAGE_TYPES.GENERAL_QUERY,
        inputLength: input.length
      }
    };
    
    // Add user message
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    analytics.trackComponent('FinancialChat', 'question_asked', {
      question: input.trim(),
      context: context
    });
    
    try {
      // Send to MCP client
      const response = await askQuestion(input.trim(), {
        ...context,
        conversation_id: context.conversation_id,
        previous_messages: context.previous_messages
      });
      
      // Create AI response message
      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.answer || response.content || 'I apologize, but I couldn\'t generate a response.',
        createdAt: new Date(),
        sources: response.sources || [],
        sentiment: response.sentiment,
        confidence: response.confidence,
        metadata: {
          type: response.type || MESSAGE_TYPES.GENERAL_QUERY,
          processingTime: response.processing_time,
          model: response.model,
          conversation_id: response.conversation_id
        }
      };
      
      // Add AI message
      setMessages(prev => [...prev, aiMessage]);
      
      // Update context
      setContext(prev => ({
        ...prev,
        conversation_id: response.conversation_id || prev.conversation_id,
        previous_messages: [...prev.previous_messages, userMessage, aiMessage].slice(-6)
      }));
      
      analytics.trackComponent('FinancialChat', 'response_received', {
        responseLength: aiMessage.content.length,
        hasSources: !!aiMessage.sources?.length,
        sentiment: aiMessage.sentiment,
        confidence: aiMessage.confidence
      });
      
    } catch (error) {
      console.error('Chat error:', error);
      
      // Add error message
      const errorMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error while processing your request. Please try again.',
        createdAt: new Date(),
        metadata: {
          type: 'error',
          error: error.message
        }
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      analytics.trackComponent('FinancialChat', 'error_occurred', {
        error: error.message,
        context: context
      });
      
    } finally {
      setIsLoading(false);
    }
  };
  
  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, autoScroll]);
  
  // Track feature usage
  useEffect(() => {
    if (messages.length > 0) {
      onFeatureUsage?.('financial_chat_used', {
        messageCount: messages.length,
        hasSources: messages.some(m => m.sources?.length > 0),
        hasSentiment: messages.some(m => m.sentiment),
        hasConfidence: messages.some(m => m.confidence !== undefined)
      });
    }
  }, [messages, onFeatureUsage]);
  
  // Handle source click
  const handleSourceClick = (source) => {
    analytics.trackComponent('FinancialChat', 'source_clicked', { source });
    onInteraction?.('source_clicked', { source });
    
    // Open source in new tab or handle navigation
    if (source.url) {
      window.open(source.url, '_blank');
    }
  };
  
  // Handle export
  const handleExport = (message, options = {}) => {
    analytics.trackComponent('FinancialChat', 'message_exported', { 
      messageId: message.id,
      format: options.format,
      includeMetadata: options.includeMetadata,
      includeSources: options.includeSources
    });
    
    // Implement export logic based on format
    switch (options.format) {
      case 'pdf':
        // Generate PDF export
        break;
      case 'txt':
        // Generate text export
        break;
      case 'json':
        // Generate JSON export
        break;
      case 'html':
        // Generate HTML export
        break;
    }
    
    setSnackbar({
      open: true,
      message: `Message exported as ${options.format.toUpperCase()}`,
      severity: 'success'
    });
  };
  
  // Handle bookmark
  const handleBookmark = (message, isBookmarked) => {
    analytics.trackComponent('FinancialChat', 'message_bookmarked', {
      messageId: message.id,
      isBookmarked
    });
    
    setSnackbar({
      open: true,
      message: isBookmarked ? 'Message bookmarked' : 'Bookmark removed',
      severity: 'info'
    });
  };
  
  // Handle rating
  const handleRate = (message, rating) => {
    analytics.trackComponent('FinancialChat', 'message_rated', {
      messageId: message.id,
      rating
    });
    
    setSnackbar({
      open: true,
      message: `Response rated ${rating} stars`,
      severity: 'success'
    });
  };
  
  // Handle context toggle
  const handleContextToggle = (key) => {
    setContext(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    
    analytics.trackComponent('FinancialChat', 'context_toggled', {
      key,
      value: !context[key]
    });
  };
  
  // Handle suggested question
  const handleSuggestedQuestion = (question) => {
    setInput(question);
    analytics.trackComponent('FinancialChat', 'suggested_question_used', { question });
  };
  
  // Clear chat
  const handleClearChat = () => {
    setMessages([]);
    setContext(prev => ({
      ...prev,
      conversation_id: null,
      previous_messages: []
    }));
    
    analytics.trackComponent('FinancialChat', 'chat_cleared');
  };
  
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
        {/* Chat Header */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              💬 Financial AI Chat
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Toggle simple mode">
                <IconButton 
                  size="small"
                  onClick={() => handleContextToggle('simplify')}
                  color={context.simplify ? 'primary' : 'default'}
                >
                  <Lightbulb />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Toggle sources">
                <IconButton 
                  size="small"
                  onClick={() => handleContextToggle('include_sources')}
                  color={context.include_sources ? 'primary' : 'default'}
                >
                  <Visibility />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Clear chat">
                <IconButton size="small" onClick={handleClearChat}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          
          {/* Context Controls */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={context.simplify}
                  onChange={() => handleContextToggle('simplify')}
                />
              }
              label="Simple Mode"
            />
            
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={context.include_sources}
                  onChange={() => handleContextToggle('include_sources')}
                />
              }
              label="Include Sources"
            />
            
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={context.include_sentiment}
                  onChange={() => handleContextToggle('include_sentiment')}
                />
              }
              label="Sentiment Analysis"
            />
            
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={context.include_confidence}
                  onChange={() => handleContextToggle('include_confidence')}
                />
              }
              label="Confidence Scores"
            />
          </Box>
        </Box>
        
        {/* Messages Container */}
        <Box sx={{ 
          flexGrow: 1, 
          overflow: 'auto', 
          p: 2,
          maxHeight: compact ? 400 : 600
        }}>
          {messages.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <SmartToy sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Welcome to Financial AI Chat
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ask me anything about stocks, portfolios, market analysis, or investment strategies.
              </Typography>
            </Box>
          ) : (
            <AnimatePresence>
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  context={context}
                  onSourceClick={handleSourceClick}
                  onExport={handleExport}
                  onBookmark={handleBookmark}
                  onRate={handleRate}
                />
              ))}
            </AnimatePresence>
          )}
          
          {isLoading && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
              <SmartToy sx={{ color: 'primary.main' }} />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Analyzing your question...
                </Typography>
                <LinearProgress sx={{ mt: 1 }} />
              </Box>
            </Box>
          )}
          
          <div ref={chatEndRef} />
        </Box>
        
        {/* Suggested Questions */}
        {showSuggestions && messages.length === 0 && (
          <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              💡 Suggested Questions
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {Object.entries(SUGGESTED_QUESTIONS).map(([category, questions]) => (
                <Box key={category} sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Typography>
                  {questions.map((question, index) => (
                    <Button
                      key={index}
                      size="small"
                      variant="outlined"
                      onClick={() => handleSuggestedQuestion(question)}
                      sx={{ mr: 1, mb: 1 }}
                    >
                      {question}
                    </Button>
                  ))}
                </Box>
              ))}
            </Box>
          </Box>
        )}
        
        {/* Input Form */}
        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                value={input}
                onChange={handleInputChange}
                placeholder="Ask about stocks, portfolios, market analysis..."
                disabled={isLoading}
                multiline
                maxRows={3}
                sx={{ flexGrow: 1 }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={isLoading || !input.trim()}
                sx={{ minWidth: 100 }}
              >
                {isLoading ? 'Analyzing...' : 'Ask'}
              </Button>
            </Box>
          </form>
        </Box>
      </CardContent>
      
      {/* Export Dialog */}
      <ExportDialog
        open={showExportDialog}
        onClose={() => setShowExportDialog(false)}
        message={selectedMessage}
        onExport={handleExport}
      />
      
      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Card>
  );
};

export default FinancialChat;
