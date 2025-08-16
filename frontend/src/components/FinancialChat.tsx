import React, { useState, useRef, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  IconButton,
  List,
  ListItem,
  // ListItemText, // Removed unused import
  Avatar,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Send,
  SmartToy,
  Person,
  TrendingUp,
  TrendingDown,
  Assessment
} from '@mui/icons-material';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type?: 'analysis' | 'recommendation' | 'error';
  data?: {
    symbol?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    confidence?: number;
  };
}

const FinancialChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your AI financial advisor. Ask me about stocks, market analysis, or investment strategies.',
      sender: 'bot',
      timestamp: new Date(),
      type: 'analysis'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse = generateBotResponse(inputText);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        type: botResponse.type,
        data: botResponse.data
      };

      setMessages(prev => [...prev, botMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const generateBotResponse = (userInput: string) => {
    const lowerInput = userInput.toLowerCase();
    
    if (lowerInput.includes('nvda') || lowerInput.includes('nvidia')) {
      return {
        text: 'NVIDIA (NVDA) is currently showing strong momentum in the AI and gaming sectors. The company has solid fundamentals with strong revenue growth and expanding market share in AI chips.',
        type: 'analysis' as const,
        data: {
          symbol: 'NVDA',
          sentiment: 'positive' as const,
          confidence: 0.85
        }
      };
    }
    
    if (lowerInput.includes('tsla') || lowerInput.includes('tesla')) {
      return {
        text: 'Tesla (TSLA) faces mixed signals. While EV demand remains strong, competition is increasing and regulatory challenges persist. Consider your risk tolerance before investing.',
        type: 'analysis' as const,
        data: {
          symbol: 'TSLA',
          sentiment: 'neutral' as const,
          confidence: 0.72
        }
      };
    }
    
    if (lowerInput.includes('market') && lowerInput.includes('trend')) {
      return {
        text: 'Current market trends show technology and healthcare sectors leading gains, while energy and materials face headwinds. Diversification remains key in this volatile environment.',
        type: 'recommendation' as const,
        data: {
          sentiment: 'neutral' as const,
          confidence: 0.78
        }
      };
    }
    
    if (lowerInput.includes('invest') || lowerInput.includes('investment')) {
      return {
        text: 'For investment advice, consider your risk tolerance, time horizon, and financial goals. Index funds like SPY or VTI provide broad market exposure, while individual stocks offer growth potential with higher risk.',
        type: 'recommendation' as const,
        data: {
          sentiment: 'positive' as const,
          confidence: 0.82
        }
      };
    }
    
    return {
      text: 'I understand your question about financial markets. For specific investment advice, please consult with a qualified financial advisor. I can help with general market analysis and educational content.',
      type: 'analysis' as const,
      data: {
        sentiment: 'neutral' as const,
        confidence: 0.65
      }
    };
  };

  const getMessageIcon = (message: Message) => {
    if (message.sender === 'user') {
      return <Person />;
    }
    
    switch (message.type) {
      case 'analysis':
        return <Assessment />;
      case 'recommendation':
        return message.data?.sentiment === 'positive' ? <TrendingUp /> : <TrendingDown />;
      default:
        return <SmartToy />;
    }
  };

  const getMessageColor = (message: Message) => {
    if (message.sender === 'user') return 'primary.main';
    
    switch (message.data?.sentiment) {
      case 'positive':
        return 'success.main';
      case 'negative':
        return 'error.main';
      default:
        return 'primary.main';
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SmartToy color="primary" />
            AI Financial Advisor
          </Typography>
        </Box>

        <List sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {messages.map((message) => (
            <ListItem 
              key={message.id} 
              sx={{ 
                display: 'flex', 
                justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                mb: 1
              }}
            >
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: 1,
                maxWidth: '80%'
              }}>
                {message.sender === 'bot' && (
                  <Avatar sx={{ bgcolor: getMessageColor(message), width: 32, height: 32 }}>
                    {getMessageIcon(message)}
                  </Avatar>
                )}
                
                <Box sx={{ 
                  bgcolor: message.sender === 'user' ? 'primary.main' : 'background.paper',
                  color: message.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: message.sender === 'user' ? 'primary.main' : 'divider',
                  maxWidth: '100%'
                }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>
                    {message.text}
                  </Typography>
                  
                  {message.data && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {message.data.symbol && (
                        <Chip 
                          label={message.data.symbol} 
                          size="small" 
                          variant="outlined"
                        />
                      )}
                      {message.data.sentiment && (
                        <Chip 
                          label={message.data.sentiment} 
                          size="small" 
                          color={message.data.sentiment === 'positive' ? 'success' : message.data.sentiment === 'negative' ? 'error' : 'default'}
                        />
                      )}
                      {message.data.confidence && (
                        <Chip 
                          label={`${(message.data.confidence * 100).toFixed(0)}% confidence`} 
                          size="small" 
                          variant="outlined"
                        />
                      )}
                    </Box>
                  )}
                  
                  <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mt: 1 }}>
                    {message.timestamp.toLocaleTimeString()}
                  </Typography>
                </Box>
                
                {message.sender === 'user' && (
                  <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                    <Person />
                  </Avatar>
                )}
              </Box>
            </ListItem>
          ))}
          
          {isLoading && (
            <ListItem sx={{ justifyContent: 'flex-start' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                  <SmartToy />
                </Avatar>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    Analyzing...
                  </Typography>
                </Box>
              </Box>
            </ListItem>
          )}
          
          <div ref={messagesEndRef} />
        </List>

        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Ask about stocks, market analysis, or investment strategies..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              size="small"
            />
            <IconButton 
              onClick={handleSendMessage} 
              disabled={!inputText.trim() || isLoading}
              color="primary"
            >
              <Send />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default FinancialChat;
