import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Slider,
  Chip,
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField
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
  PsychologyAlt,
  Assessment,
  Insights,
  TrendingUp as TrendingUpIcon2,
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
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Send,
  Chat,
  Message,
  Forum
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { FinancialChat } from './FinancialChat';
import { useMCPContext } from '../contexts/MCPContext';
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization';
import { useAnalytics } from '../hooks/useAnalytics';
import { MCPErrorBoundary } from './MCPErrorBoundary';

// Demo configuration
const DEMO_CONFIG = {
  // Chat simulation
  CHAT: {
    RESPONSE_DELAY: 2000,
    CONTEXT_UPDATE_RATE: 0.3,
    SOURCE_INCLUSION_RATE: 0.7,
    ACTION_INCLUSION_RATE: 0.4
  },
  
  // Performance simulation
  PERFORMANCE: {
    REQUEST_DELAY: 800,
    ERROR_RATE: 0.02,
    CACHE_HIT_RATE: 0.9
  },
  
  // Demo context
  DEMO_CONTEXT: {
    risk_profile: {
      risk_tolerance: 'moderate',
      investment_horizon: '5-10 years',
      preferred_assets: ['stocks', 'bonds', 'etfs']
    },
    current_holdings: [
      { symbol: 'AAPL', percentage: 25, sector: 'Technology' },
      { symbol: 'GOOGL', percentage: 20, sector: 'Technology' },
      { symbol: 'MSFT', percentage: 18, sector: 'Technology' },
      { symbol: 'TSLA', percentage: 15, sector: 'Automotive' },
      { symbol: 'NVDA', percentage: 12, sector: 'Technology' },
      { symbol: 'JPM', percentage: 10, sector: 'Financial' }
    ],
    portfolio_value: 125000,
    user_preferences: {
      include_sources: true,
      include_actions: true,
      detail_level: 'comprehensive'
    }
  }
};

// Chat analytics dashboard
const ChatAnalytics = ({ messages, context, performance }) => {
  const analytics = useAnalytics('ChatAnalytics');
  
  const metrics = useMemo(() => {
    if (!messages) return null;
    
    const totalMessages = messages.length;
    const userMessages = messages.filter(m => m.role === 'user').length;
    const assistantMessages = messages.filter(m => m.role === 'assistant').length;
    
    // Context update analysis
    const contextUpdates = messages.filter(m => m.context_updates && Object.keys(m.context_updates).length > 0);
    const contextUpdateRate = totalMessages > 0 ? (contextUpdates.length / totalMessages) * 100 : 0;
    
    // Source analysis
    const messagesWithSources = messages.filter(m => m.sources && m.sources.length > 0);
    const sourceInclusionRate = totalMessages > 0 ? (messagesWithSources.length / totalMessages) * 100 : 0;
    
    // Action analysis
    const messagesWithActions = messages.filter(m => m.actions && m.actions.length > 0);
    const actionInclusionRate = totalMessages > 0 ? (messagesWithActions.length / totalMessages) * 100 : 0;
    
    // Performance metrics
    const perfMetrics = performance.getPerformanceMetrics();
    
    return {
      totalMessages,
      userMessages,
      assistantMessages,
      contextUpdateRate,
      sourceInclusionRate,
      actionInclusionRate,
      performance: perfMetrics,
      contextSize: JSON.stringify(context).length,
      averageMessageLength: messages.reduce((sum, m) => sum + (m.content?.length || 0), 0) / totalMessages || 0
    };
  }, [messages, context, performance]);
  
  if (!metrics) return null;
  
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Chat Analytics Dashboard
        </Typography>
        
        <Grid container spacing={3}>
          {/* Message Metrics */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Message Metrics
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Total Messages:</Typography>
                <Typography variant="h6" color="primary">
                  {metrics.totalMessages}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">User Messages:</Typography>
                <Typography variant="h6" color="success.main">
                  {metrics.userMessages}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Assistant Messages:</Typography>
                <Typography variant="h6" color="info.main">
                  {metrics.assistantMessages}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Avg Message Length:</Typography>
                <Typography variant="h6" color="warning.main">
                  {metrics.averageMessageLength.toFixed(0)} chars
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          {/* Quality Metrics */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>
              Quality Metrics
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Context Updates:</Typography>
                <Typography variant="h6" color="success.main">
                  {metrics.contextUpdateRate.toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Source Inclusion:</Typography>
                <Typography variant="h6" color="info.main">
                  {metrics.sourceInclusionRate.toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Action Inclusion:</Typography>
                <Typography variant="h6" color="secondary.main">
                  {metrics.actionInclusionRate.toFixed(1)}%
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2">Context Size:</Typography>
                <Typography variant="h6" color="warning.main">
                  {metrics.contextSize} chars
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
        
        {/* Performance Metrics */}
        <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" gutterBottom>
            Performance Metrics
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary">
                  {metrics.performance.averageResponseTime.toFixed(0)}ms
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Avg Response Time
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="success.main">
                  {metrics.performance.cacheHitRate.toFixed(1)}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Cache Hit Rate
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="info.main">
                  {metrics.performance.totalRequests}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Requests
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="warning.main">
                  {metrics.performance.batchedRequests}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Batched Requests
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};

// Context simulation controls
const ContextSimulationControls = ({ 
  isEnabled, 
  onToggle, 
  contextUpdateRate, 
  onContextUpdateRateChange,
  sourceInclusionRate,
  onSourceInclusionRateChange,
  actionInclusionRate,
  onActionInclusionRateChange
}) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Context Simulation Controls
        </Typography>
        
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} sm={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={isEnabled}
                  onChange={onToggle}
                  color="primary"
                />
              }
              label="Enable Simulation"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Context Update Rate: {(contextUpdateRate * 100).toFixed(0)}%
            </Typography>
            <Slider
              value={contextUpdateRate}
              onChange={(_, value) => onContextUpdateRateChange(value)}
              min={0}
              max={1}
              step={0.1}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Source Inclusion: {(sourceInclusionRate * 100).toFixed(0)}%
            </Typography>
            <Slider
              value={sourceInclusionRate}
              onChange={(_, value) => onSourceInclusionRateChange(value)}
              min={0}
              max={1}
              step={0.1}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" gutterBottom>
              Action Inclusion: {(actionInclusionRate * 100).toFixed(0)}%
            </Typography>
            <Slider
              value={actionInclusionRate}
              onChange={(_, value) => onActionInclusionRateChange(value)}
              min={0}
              max={1}
              step={0.1}
              disabled={!isEnabled}
              valueLabelDisplay="auto"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

// Performance controls
const PerformanceControls = ({ 
  performance,
  onClearCache,
  onClearQueues,
  onResetMetrics 
}) => {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Performance Controls
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Memory />}
              onClick={onClearCache}
              fullWidth
            >
              Clear Cache
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Speed />}
              onClick={onClearQueues}
              fullWidth
            >
              Clear Queues
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={onResetMetrics}
              fullWidth
            >
              Reset Metrics
            </Button>
          </Grid>
          
          <Grid item xs={12} sm={3}>
            <Button
              variant="outlined"
              startIcon={<Analytics />}
              onClick={() => performance.getPerformanceMetrics()}
              fullWidth
            >
              Get Metrics
            </Button>
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Queue Status: {performance.getQueueStatus().requestQueue.totalPending} pending, 
            {performance.getQueueStatus().processingQueue.size} processing
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

// Main demo component
export const AdvancedChatDemo = () => {
  const analytics = useAnalytics('AdvancedChatDemo');
  const { trackPerformance } = useMCPContext();
  
  // Performance optimization
  const performance = usePerformanceOptimization({
    enableBatching: true,
    enablePreloading: true,
    enableCaching: true,
    enableMonitoring: true,
    onBatchComplete: (batchInfo) => {
      analytics.trackComponent('AdvancedChatDemo', 'batch_completed', batchInfo);
    },
    onPerformanceAlert: (alert) => {
      analytics.trackComponent('AdvancedChatDemo', 'performance_alert', alert);
    }
  });
  
  // Demo state
  const [activeTab, setActiveTab] = useState(0);
  const [isSimulationEnabled, setIsSimulationEnabled] = useState(true);
  const [contextUpdateRate, setContextUpdateRate] = useState(DEMO_CONFIG.CHAT.CONTEXT_UPDATE_RATE);
  const [sourceInclusionRate, setSourceInclusionRate] = useState(DEMO_CONFIG.CHAT.SOURCE_INCLUSION_RATE);
  const [actionInclusionRate, setActionInclusionRate] = useState(DEMO_CONFIG.CHAT.ACTION_INCLUSION_RATE);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [showContext, setShowContext] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatContext, setChatContext] = useState(DEMO_CONFIG.DEMO_CONTEXT);
  
  // Simulate chat interactions
  useEffect(() => {
    if (!isSimulationEnabled) return;
    
    const interval = setInterval(() => {
      // Simulate context updates
      if (Math.random() < contextUpdateRate) {
        const updates = {
          last_update: new Date().toISOString(),
          portfolio_value: chatContext.portfolio_value + (Math.random() - 0.5) * 1000,
          market_context: {
            sentiment: Math.random() > 0.5 ? 'bullish' : 'bearish',
            volatility: Math.random() * 0.1,
            last_updated: new Date().toISOString()
          }
        };
        
        setChatContext(prev => ({ ...prev, ...updates }));
        
        analytics.trackComponent('AdvancedChatDemo', 'context_simulated_update', {
          updates: Object.keys(updates)
        });
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [isSimulationEnabled, contextUpdateRate, chatContext.portfolio_value, analytics]);
  
  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    analytics.trackComponent('AdvancedChatDemo', 'tab_changed', { tab: newValue });
  };
  
  // Handle simulation toggle
  const handleSimulationToggle = () => {
    setIsSimulationEnabled(!isSimulationEnabled);
    analytics.trackComponent('AdvancedChatDemo', 'simulation_toggled', { enabled: !isSimulationEnabled });
  };
  
  // Handle performance actions
  const handleClearCache = () => {
    performance.clearCache();
    analytics.trackComponent('AdvancedChatDemo', 'cache_cleared');
  };
  
  const handleClearQueues = () => {
    performance.clearQueues();
    analytics.trackComponent('AdvancedChatDemo', 'queues_cleared');
  };
  
  const handleResetMetrics = () => {
    performance.resetMetrics();
    analytics.trackComponent('AdvancedChatDemo', 'metrics_reset');
  };
  
  // Handle chat events
  const handleContextUpdate = (updates) => {
    setChatContext(prev => ({ ...prev, ...updates }));
    analytics.trackComponent('AdvancedChatDemo', 'chat_context_updated', {
      updates: Object.keys(updates)
    });
  };
  
  const handleMessageSent = (message, context) => {
    setChatMessages(prev => [...prev, message]);
    analytics.trackComponent('AdvancedChatDemo', 'chat_message_sent', {
      messageId: message.id,
      role: message.role,
      hasContextUpdates: !!(message.context_updates && Object.keys(message.context_updates).length > 0)
    });
  };
  
  const handleSourceClick = (source, message) => {
    analytics.trackComponent('AdvancedChatDemo', 'chat_source_clicked', {
      source: source.source || source.title,
      messageId: message.id
    });
  };
  
  const handleActionClick = (action, message) => {
    analytics.trackComponent('AdvancedChatDemo', 'chat_action_clicked', {
      action: action.label,
      messageId: message.id
    });
  };
  
  return (
    <MCPErrorBoundary agent="AdvancedChatDemo">
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Advanced Chat Interface Demo
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          This demo showcases advanced MCP chat integration with context-aware conversations, 
          real-time updates, and comprehensive analytics.
        </Typography>
        
        {/* Controls Toggle */}
        <Box sx={{ mb: 2, textAlign: 'right' }}>
          <Button
            variant="outlined"
            startIcon={<Settings />}
            onClick={() => setShowControls(!showControls)}
            size="small"
          >
            {showControls ? 'Hide' : 'Show'} Controls
          </Button>
        </Box>
        
        {/* Controls Section */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Analytics Dashboard */}
              {showAnalytics && (
                <ChatAnalytics
                  messages={chatMessages}
                  context={chatContext}
                  performance={performance}
                />
              )}
              
              {/* Context Simulation Controls */}
              <ContextSimulationControls
                isEnabled={isSimulationEnabled}
                onToggle={handleSimulationToggle}
                contextUpdateRate={contextUpdateRate}
                onContextUpdateRateChange={setContextUpdateRate}
                sourceInclusionRate={sourceInclusionRate}
                onSourceInclusionRateChange={setSourceInclusionRate}
                actionInclusionRate={actionInclusionRate}
                onActionInclusionRateChange={setActionInclusionRate}
              />
              
              {/* Performance Controls */}
              <PerformanceControls
                performance={performance}
                onClearCache={handleClearCache}
                onClearQueues={handleClearQueues}
                onResetMetrics={handleResetMetrics}
              />
              
              {/* Display Options */}
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Display Options
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={showContext}
                            onChange={(e) => setShowContext(e.target.checked)}
                            color="primary"
                          />
                        }
                        label="Show Context"
                      />
                    </Grid>
                    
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
                    
                    <Grid item xs={12} sm={3}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={showAnalytics}
                            onChange={(e) => setShowAnalytics(e.target.checked)}
                            color="primary"
                          />
                        }
                        label="Show Analytics"
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={3}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={isSimulationEnabled}
                            onChange={handleSimulationToggle}
                            color="primary"
                          />
                        }
                        label="Enable Simulation"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Chat Interface */}
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Financial Chat Interface</Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip
                      label={isSimulationEnabled ? 'Live' : 'Static'}
                      size="small"
                      color={isSimulationEnabled ? 'success' : 'default'}
                      icon={isSimulationEnabled ? <PlayArrowIcon /> : <PauseIcon />}
                    />
                    <Chip
                      label={`${chatMessages.length} messages`}
                      size="small"
                      variant="outlined"
                      color="primary"
                      icon={<Message />}
                    />
                  </Box>
                </Box>
                
                <FinancialChat
                  showContext={showContext}
                  showControls={false}
                  enableRealTime={isSimulationEnabled}
                  enablePerformanceOptimization={true}
                  onContextUpdate={handleContextUpdate}
                  onMessageSent={handleMessageSent}
                  onSourceClick={handleSourceClick}
                  onActionClick={handleActionClick}
                  compact={false}
                />
              </CardContent>
            </Card>
          </Grid>
          
          {/* Sidebar */}
          <Grid item xs={12} lg={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* System Status */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    System Status
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Simulation</Typography>
                      <Chip
                        label={isSimulationEnabled ? 'Active' : 'Inactive'}
                        size="small"
                        color={isSimulationEnabled ? 'success' : 'default'}
                        icon={isSimulationEnabled ? <PlayArrowIcon /> : <PauseIcon />}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Performance Optimization</Typography>
                      <Chip
                        label="Active"
                        size="small"
                        color="success"
                        icon={<Speed />}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Cache Status</Typography>
                      <Chip
                        label={`${performance.getQueueStatus().cache.size} items`}
                        size="small"
                        color="primary"
                        icon={<Memory />}
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
              
              {/* Context Preview */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Context Preview
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Portfolio Value</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${chatContext.portfolio_value?.toLocaleString() || 'Unknown'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Holdings</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {chatContext.current_holdings?.length || 0}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Risk Profile</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {chatContext.risk_profile?.risk_tolerance || 'Not Set'}
                      </Typography>
                    </Box>
                    
                    {chatContext.market_context?.sentiment && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Market Sentiment</Typography>
                        <Chip
                          label={chatContext.market_context.sentiment}
                          size="small"
                          color={chatContext.market_context.sentiment === 'bullish' ? 'success' : 'error'}
                          variant="outlined"
                        />
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
              
              {/* Recent Messages */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recent Messages
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {chatMessages.slice(-3).reverse().map((message, index) => (
                      <Box key={message.id || index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar
                          sx={{
                            width: 24,
                            height: 24,
                            bgcolor: message.role === 'user' ? 'secondary.main' : 'primary.main'
                          }}
                        >
                          {message.role === 'user' ? <Person /> : <SmartToy />}
                        </Avatar>
                        <Typography variant="body2" sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {message.content?.slice(0, 50)}...
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(message.createdAt || Date.now()).toLocaleTimeString()}
                        </Typography>
                      </Box>
                    ))}
                    
                    {chatMessages.length === 0 && (
                      <Typography variant="body2" color="text.secondary">
                        No messages yet
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
        
        {/* Information Section */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Demo Features
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Context Management
                </Typography>
                <ul>
                  <li>Dynamic context updates during conversations</li>
                  <li>Persistent context storage with localStorage</li>
                  <li>Real-time context synchronization</li>
                  <li>Context-aware MCP responses</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Performance Optimization
                </Typography>
                <ul>
                  <li>Batch request processing</li>
                  <li>Intelligent caching with TTL</li>
                  <li>Performance monitoring and metrics</li>
                  <li>Queue management and optimization</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Advanced UI Features
                </Typography>
                <ul>
                  <li>Real-time typing indicators</li>
                  <li>Expandable message details</li>
                  <li>Source attribution and actions</li>
                  <li>Responsive design with animations</li>
                </ul>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" gutterBottom>
                  Analytics & Monitoring
                </Typography>
                <ul>
                  <li>Comprehensive chat analytics</li>
                  <li>Performance metrics tracking</li>
                  <li>Context update monitoring</li>
                  <li>User interaction analytics</li>
                </ul>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </MCPErrorBoundary>
  );
};

export default AdvancedChatDemo;
