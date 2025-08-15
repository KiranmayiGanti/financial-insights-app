import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Button,
  TextField,
  Alert,
  Paper,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Container
} from '@mui/material';
import {
  Wifi,
  WifiOff,
  Refresh,
  Add,
  Remove,
  TrendingUp,
  TrendingDown,
  SignalCellular4Bar,
  SignalCellular3Bar,
  SignalCellular2Bar,
  SignalCellular1Bar,
  SignalCellular0Bar,
  Speed,
  Timeline,
  Settings
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStream, useMultiMarketStream, WS_STATES, MESSAGE_TYPES } from '../hooks/useMarketStream';
import { useAnalytics } from '../hooks/useAnalytics';

// Connection status indicator component
const ConnectionStatus = ({ status, onReconnect }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return 'success';
      case 'CONNECTING': return 'warning';
      case 'RECONNECTING': return 'warning';
      case 'CLOSED': return 'error';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'OPEN': return <Wifi color="success" />;
      case 'CONNECTING': return <Wifi color="warning" />;
      case 'RECONNECTING': return <Wifi color="warning" />;
      case 'CLOSED': return <WifiOff color="error" />;
      case 'FAILED': return <WifiOff color="error" />;
      default: return <WifiOff />;
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {getStatusIcon(status)}
      <Chip 
        label={status} 
        size="small" 
        color={getStatusColor(status)}
        variant="outlined"
      />
      {status === 'CLOSED' && onReconnect && (
        <Button 
          size="small" 
          variant="outlined" 
          onClick={onReconnect}
          startIcon={<Refresh />}
        >
          Reconnect
        </Button>
      )}
    </Box>
  );
};

// Connection quality indicator component
const ConnectionQuality = ({ quality, messageCount, latency }) => {
  const getQualityIcon = (quality) => {
    switch (quality) {
      case 'excellent': return <SignalCellular4Bar color="success" />;
      case 'good': return <SignalCellular3Bar color="success" />;
      case 'fair': return <SignalCellular2Bar color="warning" />;
      case 'poor': return <SignalCellular1Bar color="error" />;
      case 'disconnected': return <SignalCellular0Bar color="error" />;
      default: return <SignalCellular0Bar color="disabled" />;
    }
  };

  const getQualityColor = (quality) => {
    switch (quality) {
      case 'excellent': return 'success.main';
      case 'good': return 'success.main';
      case 'fair': return 'warning.main';
      case 'poor': return 'error.main';
      case 'disconnected': return 'error.main';
      default: return 'text.disabled';
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {getQualityIcon(quality)}
      <Box>
        <Typography variant="caption" color="text.secondary">
          Quality: {quality}
        </Typography>
        <Typography variant="caption" display="block" color="text.secondary">
          Messages: {messageCount} | Latency: {latency ? `${latency}ms` : 'N/A'}
        </Typography>
      </Box>
    </Box>
  );
};

// Market data display component
const MarketDataDisplay = ({ data, isRealTime = false }) => {
  if (!data) return null;

  const isPositive = data.change >= 0;
  const color = isPositive ? 'success.main' : 'error.main';
  const icon = isPositive ? <TrendingUp /> : <TrendingDown />;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Paper 
        sx={{ 
          p: 2, 
          border: isRealTime ? '2px solid' : '1px solid',
          borderColor: isRealTime ? 'primary.main' : 'divider',
          '&:hover': {
            boxShadow: 2,
            transform: 'translateY(-1px)',
            transition: 'all 0.2s ease-in-out'
          }
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6" fontWeight="bold">
            {data.symbol}
          </Typography>
          {isRealTime && (
            <Chip 
              label="LIVE" 
              size="small" 
              color="primary" 
              variant="outlined"
            />
          )}
        </Box>
        
        <Typography variant="h5" gutterBottom>
          ${data.price?.toFixed(2) || 'N/A'}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Box sx={{ color, display: 'flex', alignItems: 'center' }}>
            {icon}
          </Box>
          <Typography 
            variant="body1" 
            sx={{ color, fontWeight: 'bold' }}
          >
            {isPositive ? '+' : ''}{data.change?.toFixed(2) || 'N/A'}%
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Volume: {data.volume?.toLocaleString() || 'N/A'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'N/A'}
          </Typography>
        </Box>
        
        {data.latency && (
          <Typography variant="caption" color="text.secondary" display="block">
            Latency: {data.latency}ms
          </Typography>
        )}
      </Paper>
    </motion.div>
  );
};

// Message log component
const MessageLog = ({ messages = [], maxMessages = 50 }) => {
  const [expanded, setExpanded] = useState(false);
  
  const displayedMessages = expanded ? messages : messages.slice(-maxMessages);
  
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Message Log ({messages.length})
          </Typography>
          <Button
            size="small"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show Recent' : 'Show All'}
          </Button>
        </Box>
        
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 300 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Time</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Symbol</TableCell>
                <TableCell>Data</TableCell>
                <TableCell>Latency</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayedMessages.map((msg, index) => (
                <TableRow key={index}>
                  <TableCell>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={msg.type || 'unknown'} 
                      size="small" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{msg.symbol || 'N/A'}</TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                      {JSON.stringify(msg).substring(0, 100)}...
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {msg.latency ? `${msg.latency}ms` : 'N/A'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

// Performance metrics component
const PerformanceMetrics = ({ metrics }) => {
  if (!metrics) return null;
  
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Performance Metrics
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {metrics.messagesPerSecond?.toFixed(2) || 'N/A'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Msgs/sec
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {metrics.avgLatency?.toFixed(0) || 'N/A'}ms
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Avg Latency
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main">
                {metrics.maxLatency?.toFixed(0) || 'N/A'}ms
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Max Latency
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={6} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {metrics.uptime?.toFixed(1) || 'N/A'}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Uptime
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export const WebSocketDemo = () => {
  const analytics = useAnalytics('WebSocketDemo');
  const [symbols, setSymbols] = useState(['AAPL', 'GOOGL', 'MSFT', 'TSLA']);
  const [newSymbol, setNewSymbol] = useState('');
  const [showPerformance, setShowPerformance] = useState(true);
  const [showMessageLog, setShowMessageLog] = useState(true);
  const [maxMessages, setMaxMessages] = useState(50);
  
  // Single stream hook
  const singleStream = useMarketStream(symbols, {
    onMessage: (message) => {
      analytics.track('websocket_demo_message', {
        symbol: message.symbol,
        messageType: message.type || 'unknown'
      });
    }
  });
  
  // Multi-stream hook for different symbol groups
  const multiStream = useMultiMarketStream({
    tech: ['AAPL', 'GOOGL', 'MSFT'],
    automotive: ['TSLA', 'F', 'GM'],
    finance: ['JPM', 'BAC', 'WFC']
  });
  
  // Message log state
  const [messageLog, setMessageLog] = useState([]);
  
  // Track messages for log
  useEffect(() => {
    if (singleStream.data) {
      setMessageLog(prev => [...prev, {
        ...singleStream.data,
        timestamp: Date.now(),
        type: singleStream.data.type || 'price_update'
      }]);
    }
  }, [singleStream.data]);
  
  // Performance metrics calculation
  const performanceMetrics = useMemo(() => {
    if (messageLog.length === 0) return null;
    
    const latencies = messageLog
      .filter(msg => msg.latency)
      .map(msg => msg.latency);
    
    const now = Date.now();
    const firstMessage = messageLog[0];
    const uptime = firstMessage ? ((now - firstMessage.timestamp) / (1000 * 60 * 60)) * 100 : 0;
    
    return {
      messagesPerSecond: messageLog.length / (uptime / 100),
      avgLatency: latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0,
      maxLatency: latencies.length > 0 ? Math.max(...latencies) : 0,
      uptime: Math.min(uptime, 100)
    };
  }, [messageLog]);
  
  // Handle adding new symbol
  const handleAddSymbol = () => {
    if (newSymbol.trim() && !symbols.includes(newSymbol.toUpperCase())) {
      const symbol = newSymbol.toUpperCase();
      setSymbols(prev => [...prev, symbol]);
      setNewSymbol('');
      
      analytics.track('websocket_demo_symbol_added', { symbol });
    }
  };
  
  // Handle removing symbol
  const handleRemoveSymbol = (symbolToRemove) => {
    setSymbols(prev => prev.filter(s => s !== symbolToRemove));
    analytics.track('websocket_demo_symbol_removed', { symbol: symbolToRemove });
  };
  
  // Handle manual reconnection
  const handleReconnect = () => {
    singleStream.reconnect();
    analytics.track('websocket_demo_manual_reconnect');
  };
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" gutterBottom>
          🌐 WebSocket Integration Demo
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Real-time market data streaming with comprehensive monitoring and error handling
        </Typography>
      </Box>

      {/* Connection Status */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Single Stream Status
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <ConnectionStatus 
                  status={singleStream.status} 
                  onReconnect={handleReconnect}
                />
                <ConnectionQuality 
                  quality={singleStream.connectionQuality}
                  messageCount={singleStream.messageCount}
                  latency={singleStream.latency}
                />
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={`${symbols.length} symbols`}
                  size="small"
                  variant="outlined"
                />
                <Chip 
                  label={`${singleStream.connectionAttempts} attempts`}
                  size="small"
                  variant="outlined"
                  color={singleStream.connectionAttempts > 0 ? 'warning' : 'default'}
                />
                {singleStream.fallbackMode && (
                  <Chip 
                    label="Fallback Mode"
                    size="small"
                    color="error"
                    variant="outlined"
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Multi-Stream Status
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2">
                  {multiStream.overallStatus.connectedStreams} / {multiStream.overallStatus.totalStreams} connected
                </Typography>
                <Typography variant="body2" color="primary">
                  {multiStream.overallStatus.connectionRate.toFixed(1)}% success rate
                </Typography>
              </Box>
              
              <LinearProgress 
                variant="determinate" 
                value={multiStream.overallStatus.connectionRate} 
                sx={{ mb: 2 }}
              />
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {Object.entries(multiStream.streams).map(([groupName, stream]) => (
                  <Chip
                    key={groupName}
                    label={groupName}
                    size="small"
                    color={stream.isConnected ? 'success' : 'error'}
                    variant="outlined"
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Symbol Management */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Symbol Management
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Enter symbol (e.g., NVDA)"
              value={newSymbol}
              onChange={(e) => setNewSymbol(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddSymbol()}
              sx={{ minWidth: 200 }}
            />
            <Button
              variant="contained"
              onClick={handleAddSymbol}
              disabled={!newSymbol.trim() || symbols.includes(newSymbol.toUpperCase())}
              startIcon={<Add />}
            >
              Add
            </Button>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {symbols.map((symbol) => (
              <Chip
                key={symbol}
                label={symbol}
                onDelete={() => handleRemoveSymbol(symbol)}
                deleteIcon={<Remove />}
                color="primary"
                variant="outlined"
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Market Data Display */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {symbols.map((symbol) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={symbol}>
            <MarketDataDisplay
              data={singleStream.data?.symbol === symbol ? singleStream.data : null}
              isRealTime={singleStream.isConnected}
            />
          </Grid>
        ))}
      </Grid>

      {/* Configuration and Controls */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Display Controls
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showPerformance}
                      onChange={(e) => setShowPerformance(e.target.checked)}
                    />
                  }
                  label="Show Performance Metrics"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={showMessageLog}
                      onChange={(e) => setShowMessageLog(e.target.checked)}
                    />
                  }
                  label="Show Message Log"
                />
                
                <FormControl size="small">
                  <InputLabel>Max Messages</InputLabel>
                  <Select
                    value={maxMessages}
                    onChange={(e) => setMaxMessages(e.target.value)}
                    label="Max Messages"
                  >
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                    <MenuItem value={200}>200</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Stream Controls
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => singleStream.subscribe(['AAPL', 'GOOGL'])}
                  disabled={!singleStream.isConnected}
                  startIcon={<Add />}
                >
                  Subscribe to AAPL, GOOGL
                </Button>
                
                <Button
                  variant="outlined"
                  onClick={() => singleStream.unsubscribe(['TSLA'])}
                  disabled={!singleStream.isConnected}
                  startIcon={<Remove />}
                >
                  Unsubscribe from TSLA
                </Button>
                
                <Button
                  variant="outlined"
                  onClick={() => multiStream.reconnectAll()}
                  startIcon={<Refresh />}
                >
                  Reconnect All Streams
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Metrics */}
      {showPerformance && (
        <Box sx={{ mb: 4 }}>
          <PerformanceMetrics metrics={performanceMetrics} />
        </Box>
      )}

      {/* Message Log */}
      {showMessageLog && (
        <Box sx={{ mb: 4 }}>
          <MessageLog messages={messageLog} maxMessages={maxMessages} />
        </Box>
      )}

      {/* Multi-Stream Data */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Multi-Stream Data
          </Typography>
          
          <Grid container spacing={2}>
            {Object.entries(multiStream.aggregatedData).map(([groupName, data]) => (
              <Grid item xs={12} md={4} key={groupName}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    {groupName.toUpperCase()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {data.symbol}: ${data.price?.toFixed(2) || 'N/A'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Updated: {data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'N/A'}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Error Display */}
      {singleStream.hasError && (
        <Alert severity="error" sx={{ mb: 4 }}>
          <Typography variant="body1" gutterBottom>
            WebSocket connection has errors. Check the connection status above.
          </Typography>
          <Typography variant="body2">
            Current status: {singleStream.subscriptionStatus} | 
            Connection attempts: {singleStream.connectionAttempts} |
            Fallback mode: {singleStream.fallbackMode ? 'Active' : 'Inactive'}
          </Typography>
        </Alert>
      )}

      {/* Analytics Summary (Development Only) */}
      {process.env.NODE_ENV === 'development' && (
        <Box sx={{ mt: 4, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Analytics Summary (Dev Only)
          </Typography>
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(analytics.getComponentAnalytics(), null, 2)}
          </pre>
        </Box>
      )}
    </Container>
  );
};

export default WebSocketDemo;
