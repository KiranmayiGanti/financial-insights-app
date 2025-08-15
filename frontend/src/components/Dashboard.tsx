import { useState } from 'react';
import { Box, Grid, ThemeProvider, createTheme, CssBaseline } from '@mui/material';

// Theme and Styling
import { lightTheme, darkTheme } from '../theme';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      type: 'ai',
      message: 'Hello! I\'m your Financial AI Assistant. Ask me anything about stocks, ETFs, market analysis, or portfolio optimization.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const theme = createTheme(isDarkMode ? darkTheme : lightTheme);

  // Handle chat submission
  const handleAskQuestion = async () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: chatInput,
      timestamp: new Date().toLocaleTimeString()
    };

    // Add user message
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsLoading(true);

    // Simulate AI response (in real implementation, this would call your MCP endpoint)
    setTimeout(() => {
      const aiResponse = {
        id: Date.now() + 1,
        type: 'ai',
        message: generateAIResponse(userMessage.message),
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1000);
  };

  // Generate mock AI response based on user input
  const generateAIResponse = (question: string) => {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('nvda') || lowerQuestion.includes('nvidia')) {
      return 'NVIDIA (NVDA) is currently showing strong momentum in the AI chip market. The company has seen significant growth due to increased demand for AI infrastructure. Consider this for a technology-focused portfolio, but be aware of current high valuations.';
    }
    
    if (lowerQuestion.includes('portfolio') || lowerQuestion.includes('allocation')) {
      return 'Based on your current portfolio, I recommend maintaining a balanced approach with 60% stocks, 30% bonds, and 10% cash. Consider rebalancing quarterly to maintain your target allocation.';
    }
    
    if (lowerQuestion.includes('risk') || lowerQuestion.includes('volatility')) {
      return 'Market volatility is currently elevated due to economic uncertainty. Consider defensive positions in consumer staples and utilities, while maintaining exposure to growth sectors like technology.';
    }
    
    if (lowerQuestion.includes('etf') || lowerQuestion.includes('fund')) {
      return 'For broad market exposure, consider SPY (S&P 500) or QQQ (NASDAQ-100). For sector-specific exposure, look at XLK (Technology), XLF (Financials), or XLV (Healthcare).';
    }
    
    if (lowerQuestion.includes('market') || lowerQuestion.includes('sentiment')) {
      return 'Current market sentiment is moderately positive at 72%. Technology and healthcare sectors are leading, while energy and materials are lagging. Monitor Fed policy changes for potential impact.';
    }
    
    return 'Thank you for your question! I\'m analyzing the current market conditions and your portfolio to provide personalized insights. For specific investment advice, please consult with a financial advisor.';
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAskQuestion();
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box className="dashboard-container" sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Header with Theme Toggle */}
        <Box className="dashboard-header" sx={{ p: 2, bgcolor: 'background.paper' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <h1 className="dashboard-title">Financial Data Platform Dashboard</h1>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="theme-toggle-btn"
            >
              {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </Box>
        </Box>

        {/* Main Dashboard Grid */}
        <Box className="dashboard-content" sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Risk Profile Card - Top Left */}
            <Grid item xs={12} md={6} lg={3}>
              <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
                <h3>Risk Profile</h3>
                <p>Balanced</p>
                <p>Portfolio Alignment: 75%</p>
              </Box>
            </Grid>

            {/* Portfolio Allocation Chart - Top Right */}
            <Grid item xs={12} md={6} lg={9}>
              <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
                <h3>Portfolio Allocation</h3>
                <p>NVDA: 15%</p>
                <p>AAPL: 10%</p>
                <p>GOOGL: 8%</p>
                <p>BOND: 45%</p>
                <p>CASH: 22%</p>
              </Box>
            </Grid>

            {/* News Sentiment Feed - Bottom Left */}
            <Grid item xs={12} lg={6}>
              <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, height: '100%' }}>
                <h3>Market Sentiment</h3>
                <p>Overall: 72% Positive</p>
                <p>Technology: 78%</p>
                <p>Healthcare: 65%</p>
                <p>Finance: 68%</p>
              </Box>
            </Grid>

            {/* Chat Interface - Bottom Right */}
            <Grid item xs={12} lg={6}>
              <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <h3>Financial AI Assistant</h3>
                
                {/* Chat Messages */}
                <Box sx={{ flex: 1, overflowY: 'auto', mb: 2, maxHeight: '300px' }}>
                  {chatMessages.map((msg) => (
                    <Box 
                      key={msg.id} 
                      sx={{ 
                        mb: 1, 
                        textAlign: msg.type === 'user' ? 'right' : 'left',
                        p: 1
                      }}
                    >
                      <Box 
                        sx={{ 
                          display: 'inline-block',
                          p: 1,
                          borderRadius: 2,
                          maxWidth: '80%',
                          bgcolor: msg.type === 'user' ? 'primary.main' : 'grey.100',
                          color: msg.type === 'user' ? 'white' : 'text.primary',
                          fontSize: '0.9rem'
                        }}
                      >
                        {msg.message}
                        <Box sx={{ fontSize: '0.7rem', opacity: 0.7, mt: 0.5 }}>
                          {msg.timestamp}
                        </Box>
                      </Box>
                    </Box>
                  ))}
                  
                  {isLoading && (
                    <Box sx={{ textAlign: 'left', p: 1 }}>
                      <Box sx={{ display: 'inline-block', p: 1, borderRadius: 2, bgcolor: 'grey.100' }}>
                        <span className="typing-cursor">AI is thinking...</span>
                      </Box>
                    </Box>
                  )}
                </Box>

                {/* Chat Input */}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your question..." 
                    style={{ 
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                      fontSize: '14px'
                    }} 
                  />
                  <button 
                    onClick={handleAskQuestion}
                    disabled={!chatInput.trim() || isLoading}
                    style={{ 
                      padding: '8px 16px',
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: chatInput.trim() && !isLoading ? '#1976d2' : '#ccc',
                      color: 'white',
                      cursor: chatInput.trim() && !isLoading ? 'pointer' : 'not-allowed',
                      fontSize: '14px'
                    }}
                  >
                    {isLoading ? '...' : 'Ask'}
                  </button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Status Bar */}
        <Box className="dashboard-status" sx={{ p: 1, bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" fontSize="0.8rem" color="text.secondary">
            <span>Last Updated: {new Date().toLocaleTimeString()}</span>
            <span>Data Source: MCP Orchestrator</span>
            <span>Status: ✅ All systems operational</span>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
