// Storybook mocks for MCP system testing
export const mockMCP = {
  // User profile data
  profile: {
    user_id: 'user_12345',
    session_id: 'session_67890',
    request_id: 'req_abc123',
    timestamp: new Date().toISOString(),
    device_info: {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      platform: 'MacIntel',
      language: 'en-US',
      screenResolution: '1920x1080'
    },
    user_preferences: {
      theme: 'dark',
      language: 'en',
      notifications: true,
      autoRefresh: true
    },
    risk_level: 'Aggressive',
    alignment_score: 87,
    investment_horizon: '5-10 years',
    preferred_assets: ['stocks', 'etfs', 'crypto']
  },
  
  // Portfolio data
  portfolio: {
    allocations: [
      { symbol: 'NVDA', percentage: 35.2, name: 'NVIDIA Corporation', sector: 'Technology' },
      { symbol: 'AAPL', percentage: 24.8, name: 'Apple Inc.', sector: 'Technology' },
      { symbol: 'TSLA', percentage: 18.5, name: 'Tesla Inc.', sector: 'Automotive' },
      { symbol: 'MSFT', percentage: 12.3, name: 'Microsoft Corporation', sector: 'Technology' },
      { symbol: 'GOOGL', percentage: 9.2, name: 'Alphabet Inc.', sector: 'Technology' }
    ],
    total_value: 125000,
    daily_change: 1250,
    daily_change_percent: 1.01,
    performance: {
      '1d': 1.01,
      '1w': 3.45,
      '1m': 8.92,
      '3m': 15.67,
      '1y': 28.34
    }
  },
  
  // Market data
  market: {
    indices: {
      'S&P 500': { value: 4567.89, change: 12.34, changePercent: 0.27 },
      'NASDAQ': { value: 14234.56, change: 45.67, changePercent: 0.32 },
      'DOW': { value: 34567.89, change: 89.12, changePercent: 0.26 }
    },
    sectors: {
      'Technology': { performance: 2.34, momentum: 'bullish' },
      'Healthcare': { performance: -0.67, momentum: 'bearish' },
      'Financial': { performance: 1.23, momentum: 'neutral' },
      'Energy': { performance: -1.45, momentum: 'bearish' }
    },
    sentiment: {
      overall: 'bullish',
      confidence: 0.78,
      fear_greed_index: 65
    }
  },
  
  // News and sentiment data
  news: {
    items: [
      {
        id: 'news_1',
        headline: 'NVIDIA Reports Record Q4 Earnings, AI Demand Soars',
        summary: 'NVIDIA Corporation reported exceptional Q4 results driven by unprecedented AI chip demand.',
        source: 'Financial Times',
        url: 'https://example.com/news1',
        timestamp: new Date().toISOString(),
        sentiment: 0.85,
        impact_score: 0.92,
        symbols: ['NVDA'],
        category: 'earnings'
      },
      {
        id: 'news_2',
        headline: 'Federal Reserve Signals Potential Rate Cuts in 2024',
        summary: 'The Federal Reserve indicated possible interest rate reductions as inflation shows signs of cooling.',
        source: 'Wall Street Journal',
        url: 'https://example.com/news2',
        timestamp: new Date().toISOString(),
        sentiment: 0.45,
        impact_score: 0.78,
        symbols: [],
        category: 'monetary_policy'
      },
      {
        id: 'news_3',
        headline: 'Tech Sector Faces Regulatory Scrutiny Over AI Ethics',
        summary: 'Major technology companies face increased regulatory oversight regarding AI development and deployment.',
        source: 'Reuters',
        url: 'https://example.com/news3',
        timestamp: new Date().toISOString(),
        sentiment: -0.23,
        impact_score: 0.65,
        symbols: ['AAPL', 'GOOGL', 'MSFT'],
        category: 'regulation'
      }
    ],
    summary: {
      total_items: 3,
      sentiment_distribution: {
        positive: 1,
        neutral: 1,
        negative: 1
      },
      top_symbols: ['NVDA', 'AAPL', 'GOOGL', 'MSFT'],
      market_impact: 'moderate'
    }
  },
  
  // Chat and conversation data
  chat: {
    conversation_history: [
      {
        id: 'msg_1',
        role: 'user',
        content: 'How is my portfolio performing today?',
        timestamp: new Date(Date.now() - 300000).toISOString()
      },
      {
        id: 'msg_2',
        role: 'assistant',
        content: 'Your portfolio is performing well today with a 1.01% gain (+$1,250). NVIDIA (NVDA) is leading the gains with strong AI demand driving the stock higher.',
        timestamp: new Date(Date.now() - 240000).toISOString(),
        sources: [
          { title: 'Portfolio Performance', url: '/portfolio' },
          { title: 'NVDA Stock Analysis', url: '/stocks/NVDA' }
        ],
        context_updates: {
          portfolio_value: 125000,
          daily_change: 1250
        }
      }
    ],
    context: {
      risk_profile: 'Aggressive',
      current_holdings: 5,
      portfolio_value: 125000,
      last_analysis: new Date().toISOString()
    }
  },
  
  // Search results
  search: {
    query: 'portfolio analysis',
    results: [
      {
        id: 'result_1',
        title: 'Portfolio Performance Analysis',
        description: 'Comprehensive analysis of your current portfolio allocation and performance metrics.',
        url: '/portfolio/analysis',
        relevance: 0.95,
        category: 'portfolio'
      },
      {
        id: 'result_2',
        title: 'Asset Allocation Recommendations',
        description: 'AI-powered recommendations for optimizing your portfolio allocation based on current market conditions.',
        url: '/portfolio/recommendations',
        relevance: 0.87,
        category: 'recommendations'
      },
      {
        id: 'result_3',
        title: 'Risk Assessment Report',
        description: 'Detailed risk analysis of your current portfolio and suggestions for risk management.',
        url: '/portfolio/risk',
        relevance: 0.82,
        category: 'risk'
      }
    ],
    total_results: 3,
    search_time: 45
  }
};

// Mock MCP client for Storybook
export const mockMCPClient = {
  // Profile methods
  getProfile: async (context) => {
    await simulateNetworkDelay(200);
    return mockMCP.profile;
  },
  
  updateProfile: async (updates, context) => {
    await simulateNetworkDelay(300);
    return { ...mockMCP.profile, ...updates, updated_at: new Date().toISOString() };
  },
  
  // Portfolio methods
  getPortfolio: async (context) => {
    await simulateNetworkDelay(400);
    return mockMCP.portfolio;
  },
  
  updatePortfolio: async (updates, context) => {
    await simulateNetworkDelay(500);
    return { ...mockMCP.portfolio, ...updates, last_updated: new Date().toISOString() };
  },
  
  // Market methods
  getMarketData: async (symbols, context) => {
    await simulateNetworkDelay(300);
    return mockMCP.market;
  },
  
  // News methods
  getNews: async (filters, context) => {
    await simulateNetworkDelay(600);
    return mockMCP.news;
  },
  
  // Chat methods
  askQuestion: async (question, context) => {
    await simulateNetworkDelay(800);
    
    // Generate contextual response based on question
    const response = generateContextualResponse(question, context);
    return response;
  },
  
  // Search methods
  search: async (query, context) => {
    await simulateNetworkDelay(400);
    return { ...mockMCP.search, query };
  },
  
  // Generic get method
  get: async (endpoint, context) => {
    await simulateNetworkDelay(300);
    
    const path = endpoint.split('/')[1];
    if (mockMCP[path]) {
      return mockMCP[path];
    }
    
    throw new Error(`Endpoint not found: ${endpoint}`);
  }
};

// Network simulation utilities
export const simulateNetworkDelay = (minDelay = 200, maxDelay = 800) => {
  const delay = Math.random() * (maxDelay - minDelay) + minDelay;
  return new Promise(resolve => setTimeout(resolve, delay));
};

export const simulateNetworkError = (errorRate = 0.1) => {
  if (Math.random() < errorRate) {
    throw new Error('Simulated network error');
  }
};

export const simulateNetworkThrottling = (speed = 'fast') => {
  const speeds = {
    fast: { min: 100, max: 300 },
    slow: { min: 1000, max: 3000 },
    verySlow: { min: 3000, max: 8000 }
  };
  
  const { min, max } = speeds[speed] || speeds.fast;
  return simulateNetworkDelay(min, max);
};

// Error simulation utilities
export const simulateError = (errorType = 'random') => {
  const errors = {
    network: new Error('Network connection failed'),
    timeout: new Error('Request timed out'),
    server: new Error('Internal server error'),
    validation: new Error('Invalid data format'),
    auth: new Error('Authentication failed'),
    rateLimit: new Error('Rate limit exceeded')
  };
  
  if (errorType === 'random') {
    const errorKeys = Object.keys(errors);
    const randomKey = errorKeys[Math.floor(Math.random() * errorKeys.length)];
    return errors[randomKey];
  }
  
  return errors[errorType] || errors.network;
};

// Contextual response generation
export const generateContextualResponse = (question, context) => {
  const questionLower = question.toLowerCase();
  
  if (questionLower.includes('portfolio') || questionLower.includes('performance')) {
    return {
      answer: `Your portfolio is currently valued at $${context?.portfolio_value || 125000} with a daily gain of $${context?.daily_change || 1250} (${context?.daily_change_percent || 1.01}%). NVIDIA (NVDA) is your top performer today, up 2.5% on strong AI demand.`,
      sources: [
        { title: 'Portfolio Dashboard', url: '/portfolio' },
        { title: 'NVDA Stock Analysis', url: '/stocks/NVDA' }
      ],
      context_updates: {
        portfolio_value: context?.portfolio_value || 125000,
        daily_change: context?.daily_change || 1250,
        last_analysis: new Date().toISOString()
      },
      actions: [
        { label: 'View Full Analysis', icon: 'ShowChart', action: 'navigate_to_portfolio' },
        { label: 'Rebalance Portfolio', icon: 'AutoFixHigh', action: 'open_rebalancing' }
      ]
    };
  }
  
  if (questionLower.includes('risk') || questionLower.includes('exposure')) {
    return {
      answer: `Your current risk profile is ${context?.risk_profile || 'Aggressive'} with moderate exposure to technology stocks (78%). Consider diversifying into healthcare and financial sectors to reduce concentration risk.`,
      sources: [
        { title: 'Risk Assessment', url: '/portfolio/risk' },
        { title: 'Sector Analysis', url: '/market/sectors' }
      ],
      context_updates: {
        risk_assessment: 'completed',
        diversification_score: 0.65,
        last_risk_check: new Date().toISOString()
      },
      actions: [
        { label: 'Risk Analysis', icon: 'Security', action: 'open_risk_analysis' },
        { label: 'Diversification Tips', icon: 'Lightbulb', action: 'show_diversification' }
      ]
    };
  }
  
  if (questionLower.includes('market') || questionLower.includes('trend')) {
    return {
      answer: `The market is showing bullish sentiment today with the S&P 500 up 0.27%. Technology sector leads gains (+2.34%) while healthcare shows weakness (-0.67%). AI-related stocks continue to outperform.`,
      sources: [
        { title: 'Market Overview', url: '/market' },
        { title: 'Sector Performance', url: '/market/sectors' }
      ],
      context_updates: {
        market_sentiment: 'bullish',
        sector_performance: 'technology_leading',
        last_market_update: new Date().toISOString()
      },
      actions: [
        { label: 'Market Dashboard', icon: 'TrendingUp', action: 'navigate_to_market' },
        { label: 'Sector Analysis', icon: 'PieChart', action: 'open_sector_analysis' }
      ]
    };
  }
  
  // Default response
  return {
    answer: `I can help you with portfolio analysis, market insights, risk assessment, and investment recommendations. What specific information would you like to know?`,
    sources: [
      { title: 'Help Center', url: '/help' },
      { title: 'Getting Started', url: '/onboarding' }
    ],
    context_updates: {
      conversation_started: true,
      last_interaction: new Date().toISOString()
    },
    actions: [
      { label: 'Portfolio Overview', icon: 'ShowChart', action: 'navigate_to_portfolio' },
      { label: 'Market Analysis', icon: 'TrendingUp', action: 'navigate_to_market' }
    ]
  };
};

// Performance simulation utilities
export const simulatePerformanceIssues = (issueType = 'random') => {
  const issues = {
    slowRender: () => {
      const start = performance.now();
      // Simulate heavy computation
      for (let i = 0; i < 1000000; i++) {
        Math.random() * Math.random();
      }
      return performance.now() - start;
    },
    
    memoryLeak: () => {
      const arr = [];
      for (let i = 0; i < 10000; i++) {
        arr.push(new Array(1000).fill(Math.random()));
      }
      return arr.length;
    },
    
    networkTimeout: () => {
      return new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 100);
      });
    }
  };
  
  if (issueType === 'random') {
    const issueKeys = Object.keys(issues);
    const randomKey = issueKeys[Math.floor(Math.random() * issueKeys.length)];
    return issues[randomKey]();
  }
  
  return issues[issueType]?.() || issues.slowRender();
};

// Storybook decorators
export const withMCPContext = (Story, context) => {
  // Set up global MCP context
  window.mcpContext = mockMCP.profile;
  window.mcpClient = mockMCPClient;
  
  // Mock analytics
  window.analytics = {
    track: (event, properties) => console.log('Analytics:', event, properties)
  };
  
  // Mock SWR
  window.mutate = (key, data, options) => {
    console.log('SWR Mutate:', key, data, options);
  };
  
  return <Story {...context} />;
};

export const withNetworkSimulation = (Story, context) => {
  const [networkSpeed, setNetworkSpeed] = useState('fast');
  const [errorRate, setErrorRate] = useState(0);
  
  useEffect(() => {
    // Override fetch for network simulation
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      // Simulate network delay
      await simulateNetworkThrottling(networkSpeed);
      
      // Simulate errors
      if (Math.random() < errorRate) {
        throw simulateError('network');
      }
      
      return originalFetch(...args);
    };
    
    return () => {
      window.fetch = originalFetch;
    };
  }, [networkSpeed, errorRate]);
  
  return (
    <div>
      <div style={{ padding: '16px', borderBottom: '1px solid #ccc' }}>
        <label>
          Network Speed:
          <select value={networkSpeed} onChange={(e) => setNetworkSpeed(e.target.value)}>
            <option value="fast">Fast</option>
            <option value="slow">Slow</option>
            <option value="verySlow">Very Slow</option>
          </select>
        </label>
        <label style={{ marginLeft: '16px' }}>
          Error Rate: {errorRate * 100}%
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.1"
            value={errorRate}
            onChange={(e) => setErrorRate(parseFloat(e.target.value))}
          />
        </label>
      </div>
      <Story {...context} />
    </div>
  );
};

// Export all mocks
export default {
  mockMCP,
  mockMCPClient,
  simulateNetworkDelay,
  simulateNetworkError,
  simulateNetworkThrottling,
  simulateError,
  generateContextualResponse,
  simulatePerformanceIssues,
  withMCPContext,
  withNetworkSimulation
};
