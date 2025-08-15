import { useState, useRef, useEffect } from 'react';
import { useChat } from 'ai/react';
import { 
  Box, 
  TextField, 
  Button, 
  IconButton, 
  Typography, 
  Paper, 
  List, 
  ListItem,
  Chip,
  Tooltip,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent
} from '@mui/material';
import { 
  Send,
  SmartToy,
  Person,
  TrendingUp,
  TrendingDown,
  Assessment,
  Lightbulb,
  PictureAsPdf,
  Refresh,
  ContentCopy,
  Share
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Typewriter } from './Typewriter';
import { PdfIcon } from './PdfIcon';
import { LightbulbIcon } from './LightbulbIcon';

export function FinancialChat() {
  const [messages, setMessages] = useState([]);
  const [simpleMode, setSimpleMode] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const [chatHistory, setChatHistory] = useState([]);
  const chatEndRef = useRef(null);

  const { input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/mcp/ask',
    body: { simplify: simpleMode },
    onFinish: (message) => {
      const enhancedMessage = {
        ...message,
        id: Date.now(),
        timestamp: new Date(),
        sources: extractSources(message.content),
        sentiment: analyzeSentiment(message.content),
        confidence: calculateConfidence(message.content)
      };
      
      setMessages(prev => [...prev, enhancedMessage]);
      setChatHistory(prev => [...prev, enhancedMessage]);
      scrollToBottom();
    },
    onError: (error) => {
      console.error('Chat error:', error);
      // Handle error gracefully
    }
  });

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestedQuestions = [
    "Explain NVDA's P/E ratio",
    "Best tech ETFs for my portfolio",
    "Current market sentiment",
    "Compare NVDA vs AMD",
    "What's the risk of investing in crypto?",
    "How to diversify my portfolio?",
    "Explain dollar-cost averaging",
    "What are the best dividend stocks?"
  ];

  const extractSources = (content) => {
    // Extract sources from AI response
    const sourcePatterns = [
      /(?:source|from|according to|per)\s+([A-Z][a-zA-Z\s]+)/gi,
      /([A-Z][a-zA-Z\s]+)\s+(?:reports|says|indicates)/gi
    ];
    
    const sources = [];
    sourcePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        sources.push(...matches.map(match => match.replace(/(?:source|from|according to|per|reports|says|indicates)/gi, '').trim()));
      }
    });
    
    return sources.length > 0 ? [...new Set(sources)] : ['AI Analysis'];
  };

  const analyzeSentiment = (content) => {
    const positiveWords = ['bullish', 'positive', 'growth', 'strong', 'up', 'gain', 'profit', 'opportunity'];
    const negativeWords = ['bearish', 'negative', 'decline', 'weak', 'down', 'loss', 'risk', 'concern'];
    
    const lowerContent = content.toLowerCase();
    const positiveCount = positiveWords.filter(word => lowerContent.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerContent.includes(word)).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  };

  const calculateConfidence = (content) => {
    // Simple confidence calculation based on content length and structure
    const hasNumbers = /\d/.test(content);
    const hasSpecifics = /(?:P\/E|ratio|ETF|stock|market|portfolio)/i.test(content);
    const hasAnalysis = /(?:because|since|therefore|however|although)/i.test(content);
    
    let confidence = 0.5; // Base confidence
    if (hasNumbers) confidence += 0.2;
    if (hasSpecifics) confidence += 0.2;
    if (hasAnalysis) confidence += 0.1;
    
    return Math.min(confidence, 0.95);
  };

  const exportToPDF = async () => {
    try {
      // Create PDF content
      const pdfContent = {
        title: 'Financial Chat Analysis',
        date: new Date().toLocaleDateString(),
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp?.toLocaleString(),
          sources: msg.sources
        }))
      };
      
      // Simulate PDF generation
      console.log('Exporting to PDF:', pdfContent);
      
      // In a real implementation, you would use a library like jsPDF or send to backend
      alert('PDF export functionality would be implemented here. Check console for content.');
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Failed to export PDF');
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // Show success feedback
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const shareChat = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Financial Analysis Chat',
          text: `Financial chat analysis from ${new Date().toLocaleDateString()}`,
          url: window.location.href
        });
      } else {
        // Fallback for browsers without native sharing
        copyToClipboard(window.location.href);
        alert('Chat URL copied to clipboard!');
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return 'success';
      case 'negative': return 'error';
      default: return 'default';
    }
  };

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'positive': return <TrendingUp />;
      case 'negative': return <TrendingDown />;
      default: return <Assessment />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Chat Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SmartToy color="primary" />
            AI Financial Advisor
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Toggle simple mode">
              <IconButton 
                size="small" 
                onClick={() => setSimpleMode(!simpleMode)}
                color={simpleMode ? 'primary' : 'default'}
              >
                <LightbulbIcon />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Toggle sources display">
              <IconButton 
                size="small" 
                onClick={() => setShowSources(!showSources)}
                color={showSources ? 'primary' : 'default'}
              >
                <Assessment />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        {simpleMode && (
          <Alert severity="info" sx={{ py: 0 }}>
            <Typography variant="caption">
              Simple mode enabled - responses will be more concise and beginner-friendly
            </Typography>
          </Alert>
        )}
      </Box>

      {/* Messages Display */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
        {messages.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <SmartToy sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" gutterBottom>
              Welcome to your AI Financial Advisor
            </Typography>
            <Typography variant="body2" gutterBottom>
              Ask questions about stocks, ETFs, market analysis, or investment strategies.
            </Typography>
            <Typography variant="caption">
              Try one of the suggested questions below to get started
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={msg.id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <ListItem sx={{ 
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    mb: 2
                  }}>
                    <Paper 
                      elevation={2} 
                      sx={{ 
                        p: 2, 
                        maxWidth: '80%',
                        bgcolor: msg.role === 'user' ? 'primary.main' : 'background.paper',
                        color: msg.role === 'user' ? 'primary.contrastText' : 'text.primary',
                        borderRadius: 2,
                        position: 'relative'
                      }}
                    >
                      {/* Message Header */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {msg.role === 'assistant' ? (
                          <SmartToy color="primary" sx={{ fontSize: 20 }} />
                        ) : (
                          <Person color="primary" sx={{ fontSize: 20 }} />
                        )}
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                          {msg.role === 'user' ? 'You' : 'AI Advisor'}
                        </Typography>
                        {msg.timestamp && (
                          <Typography variant="caption" sx={{ opacity: 0.7 }}>
                            {msg.timestamp.toLocaleTimeString()}
                          </Typography>
                        )}
                      </Box>

                      {/* Message Content */}
                      <Box sx={{ mb: 1 }}>
                        {msg.role === 'assistant' ? (
                          <Typewriter text={msg.content} speed={10} />
                        ) : (
                          <Typography variant="body2">{msg.content}</Typography>
                        )}
                      </Box>

                      {/* Message Metadata */}
                      {msg.role === 'assistant' && (
                        <Box sx={{ mt: 2, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                            {msg.sentiment && (
                              <Chip
                                icon={getSentimentIcon(msg.sentiment)}
                                label={msg.sentiment}
                                size="small"
                                color={getSentimentColor(msg.sentiment)}
                                variant="outlined"
                              />
                            )}
                            
                            {msg.confidence && (
                              <Chip
                                label={`${(msg.confidence * 100).toFixed(0)}% confidence`}
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>

                          {showSources && msg.sources && (
                            <Box sx={{ mb: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                Sources: {msg.sources.join(', ')}
                              </Typography>
                            </Box>
                          )}

                          {/* Action Buttons */}
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Copy response">
                              <IconButton
                                size="small"
                                onClick={() => copyToClipboard(msg.content)}
                                sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                              >
                                <ContentCopy fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Share response">
                              <IconButton
                                size="small"
                                onClick={() => shareChat()}
                                sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                              >
                                <Share fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      )}
                    </Paper>
                  </ListItem>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {/* Loading Indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ListItem sx={{ justifyContent: 'flex-start' }}>
                  <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CircularProgress size={20} />
                      <Typography variant="body2" color="text.secondary">
                        Analyzing your question...
                      </Typography>
                    </Box>
                  </Paper>
                </ListItem>
              </motion.div>
            )}
            
            <div ref={chatEndRef} />
          </List>
        )}
      </Box>

      {/* Input Form */}
      <Box component="form" onSubmit={handleSubmit} sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <TextField
            fullWidth
            value={input}
            onChange={handleInputChange}
            placeholder="Ask about stocks, ETFs, market analysis, or investment strategies..."
            disabled={isLoading}
            multiline
            maxRows={3}
            size="small"
          />
          <Button 
            type="submit" 
            variant="contained" 
            disabled={isLoading || !input.trim()}
            sx={{ minWidth: 80 }}
          >
            {isLoading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Ask'
            )}
          </Button>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <Tooltip title="Export chat to PDF">
            <IconButton 
              onClick={exportToPDF}
              disabled={messages.length === 0}
              color="primary"
            >
              <PictureAsPdf />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Share chat">
            <IconButton 
              onClick={shareChat}
              disabled={messages.length === 0}
              color="primary"
            >
              <Share />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Clear chat">
            <IconButton 
              onClick={() => setMessages([])}
              disabled={messages.length === 0}
              color="error"
            >
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Suggested Questions */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {suggestedQuestions.map((question, i) => (
            <Button 
              key={i} 
              variant="outlined" 
              size="small"
              onClick={() => handleInputChange({ target: { value: question } })}
              disabled={isLoading}
              sx={{ mb: 1 }}
            >
              {question}
            </Button>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default FinancialChat;
