import { useContext } from 'react';
import { MCPErrorContext } from '../contexts/MCPErrorContext';
import analytics from './analytics';

const BASE_URL = process.env.REACT_APP_MCP_ENDPOINT || '/mcp';

export const useMCPClient = () => {
  const { addError } = useContext(MCPErrorContext);

  // Enhanced fetch with comprehensive error handling and analytics
  const fetchWithContext = async (endpoint, context = {}, options = {}) => {
    const requestId = crypto.randomUUID();
    const startTime = Date.now();
    
    try {
      // Track MCP request start
      analytics.track('MCP Request Started', {
        endpoint,
        requestId,
        context,
        timestamp: new Date().toISOString()
      });

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
          'X-Client-Version': process.env.REACT_APP_VERSION || '1.0.0',
          'X-Device-Type': getDeviceType(),
          'X-Platform': 'web',
          ...options.headers
        },
        body: JSON.stringify({
          context: {
            user_id: getCurrentUserId(),
            session_id: getCurrentSessionId(),
            device_type: navigator.userAgent,
            viewport: `${window.innerWidth}x${window.innerHeight}`,
            timestamp: new Date().toISOString(),
            ...context
          },
          ...options.body
        })
      });

      const responseTime = Date.now() - startTime;

      if (!response.ok) {
        const error = await response.json();
        
        // Track MCP request error
        analytics.track('MCP Request Error', {
          endpoint,
          requestId,
          status: response.status,
          error: error.detail || 'MCP request failed',
          responseTime,
          context
        });

        // Add error to error context
        addError({
          agent: endpoint.split('/')[1] || 'unknown',
          code: response.status,
          message: error.detail || 'MCP request failed',
          requestId,
          endpoint,
          context
        });

        throw new Error(error.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Track successful MCP request
      analytics.track('MCP Request Success', {
        endpoint,
        requestId,
        responseTime,
        dataSize: JSON.stringify(data).length,
        context
      });

      // Track performance metric
      analytics.trackPerformance('MCP Response Time', responseTime, {
        endpoint,
        requestId,
        context
      });

      return data;

    } catch (err) {
      const responseTime = Date.now() - startTime;
      
      // Track MCP request failure
      analytics.track('MCP Request Failure', {
        endpoint,
        requestId,
        error: err.message,
        responseTime,
        context
      });

      // Add error to error context
      addError({
        agent: 'orchestrator',
        code: 'NETWORK',
        message: err.message,
        requestId,
        endpoint,
        context
      });

      throw err;
    }
  };

  // Get current user ID from auth context or localStorage
  const getCurrentUserId = () => {
    // This should be replaced with actual auth context
    return localStorage.getItem('user_id') || 'anonymous';
  };

  // Get current session ID
  const getCurrentSessionId = () => {
    return analytics.sessionId || 'unknown';
  };

  // Get device type for context
  const getDeviceType = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/mobile|android|iphone|ipad|phone/i.test(userAgent)) return 'mobile';
    if (/tablet|ipad/i.test(userAgent)) return 'tablet';
    return 'desktop';
  };

  // Specialized methods for each agent with enhanced context
  return {
    // Profile and User Management
    getProfile: (context = {}) => 
      fetchWithContext('/profile', {
        ...context,
        include_preferences: true,
        include_portfolio_summary: true
      }),

    updateProfile: (profileData, context = {}) =>
      fetchWithContext('/profile/update', {
        ...context,
        profile_data: profileData
      }),

    // Portfolio Management
    getPortfolio: (context = {}) => 
      fetchWithContext('/portfolio', {
        ...context,
        include_holdings: true,
        include_performance: true,
        include_allocation: true
      }),

    getPortfolioOptimization: (constraints = {}, context = {}) =>
      fetchWithContext('/portfolio/optimize', {
        ...context,
        optimization_constraints: constraints
      }),

    updatePortfolio: (portfolioData, context = {}) =>
      fetchWithContext('/portfolio/update', {
        ...context,
        portfolio_data: portfolioData
      }),

    // Sentiment Analysis
    analyzeSentiment: (query, context = {}) => 
      fetchWithContext('/sentiment', { 
        ...context, 
        query,
        include_confidence: true,
        include_sources: true
      }),

    getSentimentTrends: (symbols, timeframe = '7d', context = {}) =>
      fetchWithContext('/sentiment/trends', {
        ...context,
        symbols,
        timeframe
      }),

    // AI Chat and Q&A
    askQuestion: (question, context = {}) => 
      fetchWithContext('/ask', { 
        ...context, 
        question,
        include_sources: true,
        include_confidence: true,
        response_format: 'detailed'
      }),

    getChatHistory: (context = {}) =>
      fetchWithContext('/chat/history', {
        ...context,
        limit: 50,
        include_metadata: true
      }),

    // Market Data
    getMarketData: (symbols, context = {}) =>
      fetchWithContext('/market/data', { 
        ...context, 
        symbols,
        include_technical_indicators: true,
        include_fundamentals: true
      }),

    getMarketNews: (symbols = [], context = {}) =>
      fetchWithContext('/market/news', {
        ...context,
        symbols,
        limit: 20,
        include_sentiment: true
      }),

    // Risk Assessment
    getRiskAssessment: (portfolioData, context = {}) =>
      fetchWithContext('/risk/assess', {
        ...context,
        portfolio_data: portfolioData,
        include_recommendations: true
      }),

    getRiskProfile: (context = {}) =>
      fetchWithContext('/risk/profile', {
        ...context,
        include_questionnaire: true,
        include_recommendations: true
      }),

    // Stock Screening
    screenStocks: (criteria, context = {}) =>
      fetchWithContext('/screening/stocks', {
        ...context,
        screening_criteria: criteria,
        include_rankings: true
      }),

    // Company Analysis
    getCompanyProfile: (symbol, context = {}) =>
      fetchWithContext('/company/profile', {
        ...context,
        symbol,
        include_financials: true,
        include_news: true,
        include_competitors: true
      }),

    // AI Insights
    getAIInsights: (symbol, context = {}) =>
      fetchWithContext('/ai/insights', {
        ...context,
        symbol,
        include_analysis: true,
        include_predictions: true,
        include_risk_factors: true
      }),

    // User Behavior and Recommendations
    getUserRecommendations: (context = {}) =>
      fetchWithContext('/recommendations', {
        ...context,
        include_portfolio_suggestions: true,
        include_learning_resources: true
      }),

    // Feedback and Learning
    submitFeedback: (feedbackData, context = {}) =>
      fetchWithContext('/feedback', {
        ...context,
        feedback_data: feedbackData
      }),

    // Batch Operations
    batchRequest: (requests, context = {}) =>
      fetchWithContext('/batch', {
        ...context,
        requests,
        batch_size: requests.length
      }),

    // Health Check
    healthCheck: (context = {}) =>
      fetchWithContext('/health', {
        ...context,
        include_services: true,
        include_performance: true
      }),

    // Utility method for custom endpoints
    customRequest: (endpoint, data, context = {}) =>
      fetchWithContext(endpoint, {
        ...context,
        custom_data: data
      })
  };
};

// Standalone MCP client for use outside of React components
export class MCPClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.sessionId = crypto.randomUUID();
  }

  async request(endpoint, data = {}, options = {}) {
    const requestId = crypto.randomUUID();
    const startTime = Date.now();

    try {
      analytics.track('MCP Standalone Request', {
        endpoint,
        requestId,
        timestamp: new Date().toISOString()
      });

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
          'X-Session-ID': this.sessionId,
          ...options.headers
        },
        body: JSON.stringify({
          ...data,
          session_id: this.sessionId,
          timestamp: new Date().toISOString()
        })
      });

      const responseTime = Date.now() - startTime;

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || `HTTP ${response.status}`);
      }

      const result = await response.json();

      analytics.track('MCP Standalone Success', {
        endpoint,
        requestId,
        responseTime
      });

      return result;

    } catch (error) {
      analytics.track('MCP Standalone Error', {
        endpoint,
        requestId,
        error: error.message
      });
      throw error;
    }
  }

  // Convenience methods
  async getProfile() {
    return this.request('/profile');
  }

  async getPortfolio() {
    return this.request('/portfolio');
  }

  async askQuestion(question) {
    return this.request('/ask', { question });
  }

  async analyzeSentiment(query) {
    return this.request('/sentiment', { query });
  }
}

// Export default instance
export const mcpClient = new MCPClient();

// Export utility functions
export const createMCPRequest = (endpoint, data, context = {}) => ({
  endpoint,
  data,
  context,
  timestamp: new Date().toISOString(),
  requestId: crypto.randomUUID()
});

export const validateMCPResponse = (response) => {
  if (!response || typeof response !== 'object') {
    throw new Error('Invalid MCP response format');
  }
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  return response;
};

// Export types for TypeScript support
export const MCP_ENDPOINTS = {
  PROFILE: '/profile',
  PORTFOLIO: '/portfolio',
  SENTIMENT: '/sentiment',
  ASK: '/ask',
  MARKET_DATA: '/market/data',
  MARKET_NEWS: '/market/news',
  RISK_ASSESSMENT: '/risk/assess',
  RISK_PROFILE: '/risk/profile',
  STOCK_SCREENING: '/screening/stocks',
  COMPANY_PROFILE: '/company/profile',
  AI_INSIGHTS: '/ai/insights',
  RECOMMENDATIONS: '/recommendations',
  FEEDBACK: '/feedback',
  BATCH: '/batch',
  HEALTH: '/health'
} as const;

export default useMCPClient;
