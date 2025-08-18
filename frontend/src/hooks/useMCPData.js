import React, { useState, useEffect, useRef, useCallback } from 'react';
import { backendConfig, getWebSocketUrl } from '../config/backend';
import { useMockData } from './useMockData';
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from './useAnalytics';

// Base SWR configuration for MCP requests
const MCP_SWR_CONFIG = {
  // Default refresh intervals
  refreshInterval: 30000,
  revalidateOnFocus: false,
  dedupingInterval: 15000,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  
  // Error handling
  onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
    // Don't retry on 404 errors
    if (error.status === 404) return;
    
    // Don't retry on authentication errors
    if (error.status === 401 || error.status === 403) return;
    
    // Don't retry on server errors after max attempts
    if (retryCount >= config.errorRetryCount) return;
    
    // Exponential backoff with jitter
    const delay = Math.min(
      config.errorRetryInterval * Math.pow(2, retryCount) + Math.random() * 1000,
      30000
    );
    
    setTimeout(() => revalidate({ retryCount }), delay);
  },
  
  // Success handling
  onSuccess: (data, key, config) => {
    // Track successful data fetch
    if (config.analytics) {
      config.analytics.trackFinancial('data_fetched', {
        endpoint: key[0],
        dataSize: JSON.stringify(data).length,
        source: 'swr_hook'
      });
    }
  },
  
  // Error handling
  onError: (error, key, config) => {
    // Track data fetch errors
    if (config.analytics) {
      config.analytics.trackError(error, {
        context: 'swr_data_fetch',
        endpoint: key[0],
        retryCount: config.retryCount || 0
      });
    }
  }
};

// Profile Data Hook
export const useProfileData = (context = {}) => {
  const { getProfile } = useMCPClient();
  const analytics = useAnalytics('ProfileDataHook');
  
  const swrKey = ['/profile', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      id: 'mock-profile-id',
      name: 'Mock User',
      preferences: { theme: 'dark' },
      portfolio_summary: { total_value: 100000 }
    };
  };

  return useMockData(swrKey, fetcher);
};

// Portfolio Data Hook
export const usePortfolioData = (context = {}) => {
  const { getPortfolio } = useMCPClient();
  const analytics = useAnalytics('PortfolioDataHook');
  
  const swrKey = ['/portfolio', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    console.log('🔍 usePortfolioData: Fetcher called with key:', swrKey);
    const mockData = {
      total_value: 100000,
      allocations: [
        { symbol: 'AAPL', name: 'Apple Inc.', percentage: 30, current_price: 150, change_percent: 2.5, sector: 'Technology' },
        { symbol: 'MSFT', name: 'Microsoft Corp.', percentage: 25, current_price: 300, change_percent: 1.8, sector: 'Technology' },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', percentage: 20, current_price: 2800, change_percent: -0.5, sector: 'Technology' },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', percentage: 15, current_price: 3200, change_percent: 3.2, sector: 'Consumer' },
        { symbol: 'TSLA', name: 'Tesla Inc.', percentage: 10, current_price: 800, change_percent: 5.1, sector: 'Automotive' }
      ]
    };
    console.log('🔍 usePortfolioData: Returning mock data:', mockData);
    return mockData;
  };

  const result = useMockData(swrKey, fetcher);
  console.log('🔍 usePortfolioData: Hook result:', result);
  return result;
};

// Portfolio Optimization Hook
export const usePortfolioOptimization = (constraints = {}, context = {}) => {
  const { getPortfolioOptimization } = useMCPClient();
  const analytics = useAnalytics('PortfolioOptimizationHook');
  
  const swrKey = ['/portfolio/optimize', constraints, context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      expected_return: 0.08,
      risk_level: 'moderate',
      rebalancing_needed: true,
      recommendations: [
        { symbol: 'AAPL', action: 'buy', quantity: 10 },
        { symbol: 'MSFT', action: 'hold', quantity: 0 }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Market Data Hook
export const useMarketData = (symbols = [], context = {}) => {
  const { getMarketData } = useMCPClient();
  const analytics = useAnalytics('MarketDataHook');
  
  const swrKey = ['/market/data', symbols, context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    const mockData = {};
    symbols.forEach(symbol => {
      mockData[symbol] = {
        price: Math.random() * 1000 + 100,
        change: (Math.random() - 0.5) * 10,
        volume: Math.floor(Math.random() * 1000000),
        timestamp: new Date().toISOString()
      };
    });
    return mockData;
  };

  return useMockData(swrKey, fetcher);
};

// Market News Hook
export const useMarketNews = (symbols = [], context = {}) => {
  const { getMarketNews } = useMCPClient();
  const analytics = useAnalytics('MarketNewsHook');
  
  const swrKey = ['/market/news', symbols, context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      items: [
        {
          id: '1',
          title: 'Market Update: Tech Stocks Rally',
          summary: 'Technology stocks showed strong performance today...',
          sentiment: 0.8,
          confidence: 0.9,
          timestamp: new Date().toISOString(),
          symbol: symbols[0] || 'AAPL'
        }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Sentiment Analysis Hook
export const useSentimentData = (query, context = {}) => {
  const { analyzeSentiment } = useMCPClient();
  const analytics = useAnalytics('SentimentDataHook');
  
  const swrKey = query ? ['/sentiment', query, context] : null;
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      items: [
        {
          id: '1',
          headline: 'Market Sentiment Analysis',
          summary: 'Overall market sentiment is positive with technology stocks leading gains.',
          sentiment: 0.7,
          confidence: 0.85,
          timestamp: new Date().toISOString(),
          symbol: 'AAPL',
          source: 'Market Analysis',
          keywords: ['technology', 'positive', 'gains']
        },
        {
          id: '2',
          headline: 'Economic Outlook',
          summary: 'Economic indicators suggest continued growth in the coming quarters.',
          sentiment: 0.6,
          confidence: 0.78,
          timestamp: new Date().toISOString(),
          symbol: 'SPY',
          source: 'Economic Review',
          keywords: ['growth', 'economic', 'indicators']
        }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Risk Assessment Hook
export const useRiskAssessment = (portfolioData = null, context = {}) => {
  const { getRiskAssessment } = useMCPClient();
  const analytics = useAnalytics('RiskAssessmentHook');
  
  const swrKey = portfolioData ? ['/risk/assess', portfolioData, context] : null;
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      risk_score: 0.65,
      risk_level: 'moderate',
      recommendations: [
        { type: 'diversification', description: 'Consider adding more bonds' },
        { type: 'rebalancing', description: 'Reduce tech sector exposure' }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Risk Profile Hook
export const useRiskProfile = (context = {}) => {
  const { getRiskProfile } = useMCPClient();
  const analytics = useAnalytics('RiskProfileHook');
  
  const swrKey = ['/risk/profile', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      risk_level: 'moderate',
      questionnaire: [
        { question: 'What is your investment timeline?', answer: '5-10 years' },
        { question: 'How do you feel about market volatility?', answer: 'Somewhat comfortable' }
      ],
      recommendations: [
        { type: 'asset_allocation', description: '60% stocks, 40% bonds' }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Stock Screening Hook
export const useStockScreening = (criteria = {}, context = {}) => {
  const { screenStocks } = useMCPClient();
  const analytics = useAnalytics('StockScreeningHook');
  
  const swrKey = Object.keys(criteria).length > 0 ? ['/screening/stocks', criteria, context] : null;
  
  // Mock fetcher for now
  const fetcher = async () => {
    return [
      { symbol: 'AAPL', score: 0.85, sector: 'Technology' },
      { symbol: 'MSFT', score: 0.82, sector: 'Technology' },
      { symbol: 'GOOGL', score: 0.78, sector: 'Technology' }
    ];
  };

  return useMockData(swrKey, fetcher);
};

// Company Profile Hook
export const useCompanyProfile = (symbol, context = {}) => {
  const { getCompanyProfile } = useMCPClient();
  const analytics = useAnalytics('CompanyProfileHook');
  
  const swrKey = symbol ? ['/company/profile', symbol, context] : null;
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      symbol,
      name: `${symbol} Company`,
      financials: {
        revenue: 1000000000,
        profit_margin: 0.15,
        pe_ratio: 25
      },
      news: [
        { title: 'Company Reports Strong Q4 Results', sentiment: 0.8 }
      ],
      competitors: ['COMP1', 'COMP2', 'COMP3']
    };
  };

  return useMockData(swrKey, fetcher);
};

// AI Insights Hook
export const useAIInsights = (symbol, context = {}) => {
  const { getAIInsights } = useMCPClient();
  const analytics = useAnalytics('AIInsightsHook');
  
  const swrKey = symbol ? ['/ai/insights', symbol, context] : null;
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      symbol,
      analysis: {
        sentiment: 'positive',
        confidence: 0.85,
        summary: 'Strong fundamentals with positive outlook'
      },
      predictions: {
        price_target: 180,
        timeframe: '3 months',
        confidence: 0.75
      },
      risk_factors: [
        'Market volatility',
        'Sector rotation',
        'Economic uncertainty'
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// User Recommendations Hook
export const useUserRecommendations = (context = {}) => {
  const { getUserRecommendations } = useMCPClient();
  const analytics = useAnalytics('UserRecommendationsHook');
  
  const swrKey = ['/recommendations', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      portfolio_suggestions: [
        { type: 'buy', symbol: 'BOND', reason: 'Diversification' },
        { type: 'sell', symbol: 'TECH', reason: 'Overweight' }
      ],
      learning_resources: [
        { title: 'Understanding Risk Management', type: 'article' },
        { title: 'Portfolio Diversification Basics', type: 'video' }
      ]
    };
  };

  return useMockData(swrKey, fetcher);
};

// Chat History Hook
export const useChatHistory = (context = {}) => {
  const { getChatHistory } = useMCPClient();
  const analytics = useAnalytics('ChatHistoryHook');
  
  const swrKey = ['/chat/history', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return [
      {
        id: '1',
        message: 'What is the current market sentiment?',
        response: 'The market sentiment is currently positive...',
        timestamp: new Date().toISOString()
      }
    ];
  };

  return useMockData(swrKey, fetcher);
};

// Health Check Hook
export const useHealthCheck = (context = {}) => {
  const { healthCheck } = useMCPClient();
  const analytics = useAnalytics('HealthCheckHook');
  
  const swrKey = ['/health', context];
  
  // Mock fetcher for now
  const fetcher = async () => {
    return {
      services: {
        mcp: 'healthy',
        database: 'healthy',
        websocket: 'healthy'
      },
      performance: {
        response_time: 150,
        uptime: 99.9
      }
    };
  };

  return useMockData(swrKey, fetcher);
};

// Utility function to calculate average sentiment
const calculateAverageSentiment = (newsData) => {
  if (!newsData || newsData.length === 0) return 0;
  
  const totalSentiment = newsData.reduce((sum, item) => {
    return sum + (item.sentiment_score || 0);
  }, 0);
  
  return Math.round((totalSentiment / newsData.length) * 100) / 100;
};

// Hook for managing multiple data sources
export const useMultipleDataSources = (dataSources) => {
  const results = {};
  
  // Create individual SWR hooks for each data source
  Object.entries(dataSources).forEach(([key, config]) => {
    const { hook, params, context } = config;
    
    switch (hook) {
      case 'profile':
        results[key] = useProfileData(context);
        break;
      case 'portfolio':
        results[key] = usePortfolioData(context);
        break;
      case 'marketData':
        results[key] = useMarketData(params?.symbols || [], context);
        break;
      case 'news':
        results[key] = useMarketNews(params?.symbols || [], context);
        break;
      case 'sentiment':
        results[key] = useSentimentData(params?.query, context);
        break;
      case 'riskAssessment':
        results[key] = useRiskAssessment(params?.portfolioData, context);
        break;
      case 'companyProfile':
        results[key] = useCompanyProfile(params?.symbol, context);
        break;
      case 'aiInsights':
        results[key] = useAIInsights(params?.symbol, context);
        break;
      default:
        console.warn(`Unknown data source hook: ${hook}`);
    }
  });
  
  return results;
};

// Hook for real-time data updates
export const useRealTimeData = (dataSource, updateInterval = 5000) => {
  const [data, setData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const analytics = useAnalytics('RealTimeDataHook');
  
  useEffect(() => {
    let ws = null;
    let fallbackInterval = null;
    
    const connectWebSocket = () => {
      try {
        // Try to connect to WebSocket, but don't fail if it's not available
        ws = new WebSocket(getWebSocketUrl());
        
        ws.onopen = () => {
          console.log('MCP WebSocket connected');
          setIsConnected(true);
          try {
            analytics.track('websocket_connected', { 
              endpoint: getWebSocketUrl(),
              dataSource 
            });
          } catch (error) {
            console.warn('Analytics tracking failed:', error);
          }
        };
        
        ws.onmessage = (event) => {
          const newData = JSON.parse(event.data);
          setData(newData);
          
          try {
            analytics.trackFinancial('real_time_data_received', {
              dataSource,
              dataSize: JSON.stringify(newData).length,
              source: 'websocket'
            });
          } catch (error) {
            console.warn('Analytics tracking failed:', error);
          }
        };
        
        ws.onclose = () => {
          setIsConnected(false);
          try {
            analytics.track('websocket_disconnected', { dataSource });
          } catch (error) {
            console.warn('Analytics tracking failed:', error);
          }
          startFallback();
        };
        
        ws.onerror = (error) => {
          console.log('WebSocket not available, using fallback mode');
          setIsConnected(false);
          // Don't show error, just start fallback mode
          startFallback();
        };
        
      } catch (error) {
        console.log('WebSocket connection failed, using fallback mode');
        setIsConnected(false);
        // Don't show error, just start fallback mode
        startFallback();
      }
    };
    
    const startFallback = () => {
      try {
        analytics.track('fallback_mode_activated', { 
          method: 'polling',
          dataSource 
        });
      } catch (error) {
        console.warn('Analytics tracking failed:', error);
      }
      
      fallbackInterval = setInterval(async () => {
        try {
          // Use appropriate MCP client method based on data source
          const mcp = useMCPClient();
          let newData;
          
          switch (dataSource) {
            case 'market':
              newData = await mcp.getMarketData(['AAPL', 'GOOGL', 'MSFT']);
              break;
            case 'portfolio':
              newData = await mcp.getPortfolio();
              break;
            default:
              return;
          }
          
          setData(newData);
          
          try {
            analytics.trackFinancial('fallback_data_received', {
              dataSource,
              dataSize: JSON.stringify(newData).length,
              source: 'polling'
            });
          } catch (error) {
            console.warn('Analytics tracking failed:', error);
          }
          
        } catch (error) {
          try {
            analytics.trackError(error, { context: 'fallback_polling' });
          } catch (analyticsError) {
            console.warn('Analytics tracking failed:', analyticsError);
          }
        }
      }, updateInterval);
    };
    
    connectWebSocket();
    
    return () => {
      if (ws) ws.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [dataSource, updateInterval, analytics]);
  
  return { data, isConnected };
};

export default {
  useProfileData,
  usePortfolioData,
  usePortfolioOptimization,
  useMarketData,
  useMarketNews,
  useSentimentData,
  useRiskAssessment,
  useRiskProfile,
  useStockScreening,
  useCompanyProfile,
  useAIInsights,
  useUserRecommendations,
  useChatHistory,
  useHealthCheck,
  useMultipleDataSources,
  useRealTimeData
};
