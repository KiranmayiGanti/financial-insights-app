import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Divider,
  Paper,
  Collapse,
  Alert,
  Skeleton,
  LinearProgress,
  Tooltip,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Switch,
  FormControlLabel,
  Slider,
  Menu,
  MenuItem,
  ListItemIcon,
  CircularProgress
} from '@mui/material';
import {
  Send,
  AttachFile,
  Mic,
  MicOff,
  Settings,
  Refresh,
  Clear,
  ExpandMore,
  ExpandLess,
  TrendingUp,
  TrendingDown,
  Psychology,
  Analytics,
  Timeline,
  AccountBalance,
  ShowChart,
  Visibility,
  VisibilityOff,
  SmartToy,
  Person,
  AutoAwesome,
  Lightbulb,
  Info,
  Warning,
  Error,
  CheckCircle,
  History,
  Bookmark,
  Share,
  Download,
  MoreVert,
  Stop,
  PlayArrow,
  Pause
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from 'ai/react';

import { useMCPClient } from '../services/mcpClient';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Chat configuration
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
  
  // MCP settings
  MCP: {
    TIMEOUT: 30000,
    MAX_RETRIES: 3,
    CONTEXT_UPDATE_THRESHOLD: 0.8
  }
};

// Context-aware message component
const ChatMessage = React.memo(({ 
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
            minWidth: 200
          }}
        >
          <Paper
            elevation={2}
            sx={{
              p: 2,
              bgcolor: isUser ? 'primary.main' : 'background.paper',
              color: isUser ? 'primary.contrastText' : 'text.primary',
              borderRadius: 2,
              position: 'relative'
            }}
          >
            {/* Message Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" color={isUser ? 'primary.contrastText' : 'text.secondary'}>
                {isUser ? 'You' : 'MCP Assistant'}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {hasContextUpdates && (
                  <Tooltip title="Context Updated">
                    <Chip
                      label="Context"
                      size="small"
                      color="success"
                      variant="outlined"
                      icon={<AutoAwesome />}
                      onClick={handleContextUpdate}
                      sx={{ cursor: 'pointer' }}
                    />
                  </Tooltip>
                )}
                
                {hasSources && (
                  <Tooltip title="Toggle Sources">
                    <IconButton
                      size="small"
                      onClick={() => setShowSources(!showSources)}
                    >
                      {showSources ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Tooltip>
                )}
                
                {showDetails && (
                  <Tooltip title="Toggle Details">
                    <IconButton
                      size="small"
                      onClick={() => setExpanded(!expanded)}
                    >
                      {expanded ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
            
            {/* Message Content */}
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {message.content}
            </Typography>
            
            {/* Context Updates */}
            {hasContextUpdates && expanded && (
              <Collapse in={expanded}>
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Context Updates
                  </Typography>
                  <Grid container spacing={1}>
                    {Object.entries(message.context_updates).map(([key, value]) => (
                      <Grid item xs={12} sm={6} key={key}>
                        <Chip
                          label={`${key}: ${typeof value === 'object' ? JSON.stringify(value).slice(0, 20) + '...' : value}`}
                          size="small"
                          variant="outlined"
                          color="info"
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Collapse>
            )}
            
            {/* Sources */}
            {hasSources && (
              <Collapse in={showSources}>
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Sources
                  </Typography>
                  <List dense>
                    {message.sources.map((source, idx) => (
                      <ListItem key={idx} sx={{ px: 0 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                            {idx + 1}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={source.title || source.source}
                          secondary={source.url}
                          primaryTypographyProps={{ variant: 'body2' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                        <ListItemSecondaryAction>
                          <IconButton
                            size="small"
                            onClick={() => handleSourceClick(source)}
                          >
                            <Visibility />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Collapse>
            )}
            
            {/* Actions */}
            {hasActions && (
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Suggested Actions
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {message.actions.map((action, idx) => (
                    <Button
                      key={idx}
                      variant="outlined"
                      size="small"
                      startIcon={action.icon ? <action.icon /> : <Lightbulb />}
                      onClick={() => handleActionClick(action)}
                      sx={{ textTransform: 'none' }}
                    >
                      {action.label}
                    </Button>
                  ))}
                </Box>
              </Box>
            )}
            
            {/* Timestamp */}
            <Typography variant="caption" color={isUser ? 'primary.contrastText' : 'text.secondary'} sx={{ mt: 1, display: 'block' }}>
              {new Date(message.createdAt || Date.now()).toLocaleTimeString()}
            </Typography>
          </Paper>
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

ChatMessage.displayName = 'ChatMessage';

// Context display component
const ContextDisplay = ({ context, onContextUpdate, showDetails = false }) => {
  const [expanded, setExpanded] = useState(false);
  
  const contextSummary = useMemo(() => {
    const summary = {
      risk_profile: context.risk_profile ? 'Set' : 'Not Set',
      current_holdings: context.current_holdings?.length || 0,
      conversation_history: context.conversation_history?.length || 0,
      portfolio_value: context.portfolio_value ? `$${context.portfolio_value.toLocaleString()}` : 'Unknown',
      last_update: context.last_update ? new Date(context.last_update).toLocaleString() : 'Never'
    };
    
    return summary;
  }, [context]);
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Conversation Context</Typography>
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
        
        {/* Context Summary */}
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {contextSummary.risk_profile}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Risk Profile
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {contextSummary.current_holdings}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Holdings
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {contextSummary.conversation_history}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Messages
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main">
                {contextSummary.portfolio_value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Portfolio Value
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        {/* Expanded Context Details */}
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Detailed Context
            </Typography>
            
            <Grid container spacing={2}>
              {/* Risk Profile */}
              <Grid item xs={12} md={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Risk Profile:</strong>
                </Typography>
                {context.risk_profile ? (
                  <Paper variant="outlined" sx={{ p: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">
                      {JSON.stringify(context.risk_profile, null, 2)}
                    </Typography>
                  </Paper>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No risk profile set
                  </Typography>
                )}
              </Grid>
              
              {/* Current Holdings */}
              <Grid item xs={12} md={6}>
                <Typography variant="body2" gutterBottom>
                  <strong>Current Holdings:</strong>
                </Typography>
                {context.current_holdings?.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {context.current_holdings.slice(0, 5).map((holding, idx) => (
                      <Chip
                        key={idx}
                        label={`${holding.symbol}: ${holding.percentage}%`}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    ))}
                    {context.current_holdings.length > 5 && (
                      <Chip
                        label={`+${context.current_holdings.length - 5} more`}
                        size="small"
                        variant="outlined"
                        color="secondary"
                      />
                    )}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No holdings data
                  </Typography>
                )}
              </Grid>
              
              {/* Context Actions */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Refresh />}
                    onClick={() => onContextUpdate({ last_update: new Date().toISOString() })}
                  >
                    Refresh Context
                  </Button>
                  
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Clear />}
                    onClick={() => onContextUpdate({ conversation_history: [] })}
                  >
                    Clear History
                  </Button>
                  
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Download />}
                    onClick={() => {
                      const dataStr = JSON.stringify(context, null, 2);
                      const dataBlob = new Blob([dataStr], { type: 'application/json' });
                      const url = URL.createObjectURL(dataBlob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = 'chat_context.json';
                      link.click();
                    }}
                  >
                    Export Context
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

// Main FinancialChat component
export const FinancialChat = ({
  showContext = true,
  showControls = true,
  enableRealTime = true,
  enablePerformanceOptimization = true,
  maxHistory = CHAT_CONFIG.CONTEXT.MAX_HISTORY,
  onContextUpdate = null,
  onMessageSent = null,
  onSourceClick = null,
  onActionClick = null,
  compact = false
}) => {
  const analytics = useAnalytics('FinancialChat');
  const { trackPerformance } = useMCPContext();
  const { askQuestion } = useMCPClient();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: enablePerformanceOptimization,
    enablePreloading: enablePerformanceOptimization,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('FinancialChat', 'batch_completed', batchInfo);
    }
  });
  
  // Chat state
  const [context, setContext] = useState({
    risk_profile: null,
    current_holdings: [],
    conversation_history: [],
    portfolio_value: null,
    last_update: null,
    user_preferences: {},
    market_context: {}
  });
  
  const [showDetails, setShowDetails] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  
  const messagesEndRef = useRef();
  const inputRef = useRef();
  
  // Enhanced useChat with MCP context
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop } = useChat({
    api: async (messages) => {
      const startTime = performance.now();
      const lastMessage = messages[messages.length - 1];
      
      try {
        // Track performance
        trackPerformance('chat_request_start', startTime, 'info');
        
        // Prepare enhanced context
        const enhancedContext = {
          ...context,
          conversation_history: messages.slice(0, -1),
          current_timestamp: new Date().toISOString(),
          user_agent: navigator.userAgent,
          session_id: sessionStorage.getItem('session_id') || Date.now().toString()
        };
        
        // Ask MCP with enhanced context
        const response = await askQuestion(lastMessage.content, enhancedContext);
        
        // Update context from MCP response
        if (response.context_updates) {
          const updatedContext = {
            ...context,
            ...response.context_updates,
            last_update: new Date().toISOString()
          };
          
          setContext(updatedContext);
          onContextUpdate?.(updatedContext);
          
          // Persist context
          localStorage.setItem(CHAT_CONFIG.CONTEXT.PERSISTENCE_KEY, JSON.stringify(updatedContext));
          
          analytics.trackComponent('FinancialChat', 'context_updated', {
            updates: Object.keys(response.context_updates),
            contextSize: JSON.stringify(updatedContext).length
          });
        }
        
        // Track performance
        const duration = performance.now() - startTime;
        trackPerformance('chat_request_complete', duration, 'success');
        
        analytics.trackComponent('FinancialChat', 'message_sent', {
          messageLength: lastMessage.content.length,
          responseTime: duration,
          hasContextUpdates: !!response.context_updates
        });
        
        return new Response(JSON.stringify({
          content: response.answer,
          sources: response.sources || [],
          context_updates: response.context_updates || {},
          actions: response.actions || [],
          metadata: {
            response_time: duration,
            context_size: JSON.stringify(enhancedContext).length,
            mcp_version: response.mcp_version || '1.0'
          }
        }));
        
      } catch (error) {
        const duration = performance.now() - startTime;
        trackPerformance('chat_request_error', duration, 'error');
        
        analytics.trackComponent('FinancialChat', 'message_error', {
          error: error.message,
          duration
        });
        
        throw error;
      }
    },
    onFinish: (message) => {
      setIsTyping(false);
      if (typingTimeout) {
        clearTimeout(typingTimeout);
        setTypingTimeout(null);
      }
      
      onMessageSent?.(message, context);
    },
    onError: (error) => {
      setIsTyping(false);
      if (typingTimeout) {
        clearTimeout(typingTimeout);
        setTypingTimeout(null);
      }
      
      analytics.trackComponent('FinancialChat', 'chat_error', {
        error: error.message
      });
    }
  });
  
  // Load context from localStorage
  useEffect(() => {
    try {
      const savedContext = localStorage.getItem(CHAT_CONFIG.CONTEXT.PERSISTENCE_KEY);
      if (savedContext) {
        const parsedContext = JSON.parse(savedContext);
        setContext(parsedContext);
        onContextUpdate?.(parsedContext);
      }
    } catch (error) {
      console.warn('Failed to load chat context:', error);
    }
  }, [onContextUpdate]);
  
  // Auto-save context
  useEffect(() => {
    const interval = setInterval(() => {
      if (Object.keys(context).length > 0) {
        localStorage.setItem(CHAT_CONFIG.CONTEXT.PERSISTENCE_KEY, JSON.stringify(context));
      }
    }, CHAT_CONFIG.CONTEXT.AUTO_SAVE_INTERVAL);
    
    return () => clearInterval(interval);
  }, [context]);
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Typing indicator
  useEffect(() => {
    if (isLoading) {
      setIsTyping(true);
    } else {
      const timeout = setTimeout(() => setIsTyping(false), CHAT_CONFIG.UI.TYPING_INDICATOR_DELAY);
      setTypingTimeout(timeout);
    }
    
    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [isLoading, typingTimeout]);
  
  // Handle context updates
  const handleContextUpdate = useCallback((updates) => {
    const updatedContext = { ...context, ...updates };
    setContext(updatedContext);
    onContextUpdate?.(updatedContext);
    
    analytics.trackComponent('FinancialChat', 'context_manual_update', {
      updates: Object.keys(updates)
    });
  }, [context, onContextUpdate, analytics]);
  
  // Handle source clicks
  const handleSourceClick = useCallback((source, message) => {
    onSourceClick?.(source, message);
    
    analytics.trackComponent('FinancialChat', 'source_clicked', {
      source: source.source || source.title,
      messageId: message.id
    });
  }, [onSourceClick, analytics]);
  
  // Handle action clicks
  const handleActionClick = useCallback((action, message) => {
    onActionClick?.(action, message);
    
    analytics.trackComponent('FinancialChat', 'action_clicked', {
      action: action.label,
      messageId: message.id
    });
  }, [onActionClick, analytics]);
  
  // Handle input change with typing detection
  const handleInputChangeWithTyping = useCallback((e) => {
    handleInputChange(e);
    
    if (!isTyping && e.target.value.length > 0) {
      setIsTyping(true);
    }
  }, [handleInputChange, isTyping]);
  
  // Handle form submission
  const handleFormSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!input.trim()) return;
    
    // Track message
    analytics.trackComponent('FinancialChat', 'message_submitted', {
      messageLength: input.length,
      hasContext: Object.keys(context).length > 0
    });
    
    // Submit message
    await handleSubmit(e);
    
    // Clear input
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [input, handleSubmit, context, analytics]);
  
  // Clear chat history
  const handleClearHistory = useCallback(() => {
    setContext(prev => ({ ...prev, conversation_history: [] }));
    
    analytics.trackComponent('FinancialChat', 'history_cleared');
  }, [analytics]);
  
  return (
    <MCPErrorBoundary agent="FinancialChat">
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Context Display */}
        {showContext && !compact && (
          <ContextDisplay
            context={context}
            onContextUpdate={handleContextUpdate}
            showDetails={showDetails}
          />
        )}
        
        {/* Controls */}
        {showControls && (
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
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
              
              <FormControlLabel
                control={
                  <Switch
                    checked={enablePerformanceOptimization}
                    onChange={() => {}} // Read-only for now
                    color="primary"
                  />
                }
                label="Performance Optimization"
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Clear History">
                <IconButton size="small" onClick={handleClearHistory}>
                  <Clear />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Refresh Context">
                <IconButton size="small" onClick={() => handleContextUpdate({ last_update: new Date().toISOString() })}>
                  <Refresh />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Settings">
                <IconButton size="small">
                  <Settings />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )}
        
        {/* Messages Container */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 2,
            bgcolor: 'grey.50',
            borderRadius: 1,
            mb: 2
          }}
        >
          {messages.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Welcome to Financial Chat
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ask me about your portfolio, market analysis, or financial planning
              </Typography>
            </Box>
          ) : (
            <>
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id || index}
                  message={message}
                  index={index}
                  isLast={index === messages.length - 1}
                  onContextUpdate={handleContextUpdate}
                  onSourceClick={handleSourceClick}
                  onActionClick={handleActionClick}
                  showDetails={showDetails}
                />
              ))}
              
              {/* Typing Indicator */}
              {isTyping && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 5, mb: 2 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    MCP is thinking...
                  </Typography>
                </Box>
              )}
              
              <div ref={messagesEndRef} />
            </>
          )}
        </Box>
        
        {/* Input Form */}
        <Paper elevation={3} sx={{ p: 2 }}>
          <form onSubmit={handleFormSubmit}>
            <Grid container spacing={2} alignItems="flex-end">
              <Grid item xs>
                <TextField
                  ref={inputRef}
                  fullWidth
                  multiline
                  maxRows={4}
                  value={input}
                  onChange={handleInputChangeWithTyping}
                  placeholder="Ask about your portfolio, market analysis, or financial planning..."
                  variant="outlined"
                  disabled={isLoading}
                  InputProps={{
                    endAdornment: (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {isTyping && (
                          <CircularProgress size={20} />
                        )}
                        <Typography variant="caption" color="text.secondary">
                          {input.length}/{CHAT_CONFIG.UI.MAX_MESSAGE_LENGTH}
                        </Typography>
                      </Box>
                    )
                  }}
                />
              </Grid>
              
              <Grid item>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {isLoading ? (
                    <Button
                      variant="contained"
                      color="error"
                      onClick={stop}
                      startIcon={<Stop />}
                    >
                      Stop
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={!input.trim() || isLoading}
                      startIcon={<Send />}
                    >
                      Send
                    </Button>
                  )}
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
        
        {/* Performance Metrics (Development) */}
        {process.env.NODE_ENV === 'development' && (
          <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Performance: {performance.getPerformanceMetrics().averageResponseTime.toFixed(0)}ms | 
              Cache Hit Rate: {performance.getPerformanceMetrics().cacheHitRate.toFixed(1)}% | 
              Context Size: {JSON.stringify(context).length} chars | 
              Messages: {messages.length}
            </Typography>
          </Box>
        )}
      </Box>
    </MCPErrorBoundary>
  );
};

export default FinancialChat;
