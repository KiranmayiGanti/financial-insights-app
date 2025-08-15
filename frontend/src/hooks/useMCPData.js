import useSWR from 'swr';
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from './useAnalytics';
import { useState, useEffect } from 'react';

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
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 30000, // Profile data changes less frequently
    dedupingInterval: 60000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('profile_data_fetched', {
        profileId: data?.id,
        hasPreferences: !!data?.preferences,
        hasPortfolioSummary: !!data?.portfolio_summary,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.trackFinancial('profile_data_requested', { source: 'swr_hook' });
        return await getProfile(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'profile_data_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Portfolio Data Hook
export const usePortfolioData = (context = {}) => {
  const { getPortfolio } = useMCPClient();
  const analytics = useAnalytics('PortfolioDataHook');
  
  const swrKey = ['/portfolio', context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 15000, // Portfolio data updates more frequently
    dedupingInterval: 30000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('portfolio_data_fetched', {
        holdingsCount: data?.holdings?.length || 0,
        totalValue: data?.total_value,
        performancePeriod: '1Y',
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.trackFinancial('portfolio_data_requested', { source: 'swr_hook' });
        return await getPortfolio(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'portfolio_data_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Portfolio Optimization Hook
export const usePortfolioOptimization = (constraints = {}, context = {}) => {
  const { getPortfolioOptimization } = useMCPClient();
  const analytics = useAnalytics('PortfolioOptimizationHook');
  
  const swrKey = ['/portfolio/optimize', constraints, context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh optimization results
    revalidateOnFocus: false,
    dedupingInterval: 300000, // 5 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('portfolio_optimization_fetched', {
        expectedReturn: data?.expected_return,
        riskLevel: data?.risk_level,
        rebalancingNeeded: data?.rebalancing_needed,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, constraints, ctx]) => {
      try {
        analytics.trackFinancial('portfolio_optimization_requested', { 
          constraints: Object.keys(constraints),
          source: 'swr_hook'
        });
        return await getPortfolioOptimization(constraints, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'portfolio_optimization_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Market Data Hook
export const useMarketData = (symbols = [], context = {}) => {
  const { getMarketData } = useMCPClient();
  const analytics = useAnalytics('MarketDataHook');
  
  const swrKey = ['/market/data', symbols, context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 5000, // Market data updates very frequently
    dedupingInterval: 10000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('market_data_fetched', {
        symbolsCount: Object.keys(data).length,
        hasTechnicalIndicators: true,
        hasFundamentals: true,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, symbols, ctx]) => {
      try {
        analytics.trackFinancial('market_data_requested', { 
          symbolsCount: symbols.length,
          symbols,
          source: 'swr_hook'
        });
        return await getMarketData(symbols, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'market_data_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Market News Hook
export const useMarketNews = (symbols = [], context = {}) => {
  const { getMarketNews } = useMCPClient();
  const analytics = useAnalytics('MarketNewsHook');
  
  const swrKey = ['/market/news', symbols, context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 60000, // News updates every minute
    dedupingInterval: 30000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('market_news_fetched', {
        articlesCount: data?.length || 0,
        averageSentiment: calculateAverageSentiment(data),
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, symbols, ctx]) => {
      try {
        analytics.trackFinancial('market_news_requested', { 
          symbolsCount: symbols.length,
          symbols,
          source: 'swr_hook'
        });
        return await getMarketNews(symbols, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'market_news_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Sentiment Analysis Hook
export const useSentimentData = (query, context = {}) => {
  const { analyzeSentiment } = useMCPClient();
  const analytics = useAnalytics('SentimentDataHook');
  
  const swrKey = query ? ['/sentiment', query, context] : null;
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh sentiment analysis
    revalidateOnFocus: false,
    dedupingInterval: 300000, // 5 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('sentiment_data_fetched', {
        query: query,
        confidence: data?.confidence,
        hasSources: data?.sources?.length > 0,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, query, ctx]) => {
      try {
        analytics.trackFinancial('sentiment_data_requested', { 
          query,
          source: 'swr_hook'
        });
        return await analyzeSentiment(query, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'sentiment_data_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Risk Assessment Hook
export const useRiskAssessment = (portfolioData = null, context = {}) => {
  const { getRiskAssessment } = useMCPClient();
  const analytics = useAnalytics('RiskAssessmentHook');
  
  const swrKey = portfolioData ? ['/risk/assess', portfolioData, context] : null;
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh risk assessment
    revalidateOnFocus: false,
    dedupingInterval: 600000, // 10 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('risk_assessment_fetched', {
        riskScore: data?.risk_score,
        riskLevel: data?.risk_level,
        recommendationsCount: data?.recommendations?.length || 0,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, portfolioData, ctx]) => {
      try {
        analytics.trackFinancial('risk_assessment_requested', { 
          hasPortfolioData: !!portfolioData,
          source: 'swr_hook'
        });
        return await getRiskAssessment(portfolioData, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'risk_assessment_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Risk Profile Hook
export const useRiskProfile = (context = {}) => {
  const { getRiskProfile } = useMCPClient();
  const analytics = useAnalytics('RiskProfileHook');
  
  const swrKey = ['/risk/profile', context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh risk profile
    revalidateOnFocus: false,
    dedupingInterval: 600000, // 10 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('risk_profile_fetched', {
        riskLevel: data?.risk_level,
        hasQuestionnaire: !!data?.questionnaire,
        hasRecommendations: data?.recommendations?.length > 0,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.trackFinancial('risk_profile_requested', { source: 'swr_hook' });
        return await getRiskProfile(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'risk_profile_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Stock Screening Hook
export const useStockScreening = (criteria = {}, context = {}) => {
  const { screenStocks } = useMCPClient();
  const analytics = useAnalytics('StockScreeningHook');
  
  const swrKey = Object.keys(criteria).length > 0 ? ['/screening/stocks', criteria, context] : null;
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh screening results
    revalidateOnFocus: false,
    dedupingInterval: 300000, // 5 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('stock_screening_fetched', {
        criteriaCount: Object.keys(criteria).length,
        resultsCount: data?.length || 0,
        hasRankings: !!data?.rankings,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, criteria, ctx]) => {
      try {
        analytics.trackFinancial('stock_screening_requested', { 
          criteria: Object.keys(criteria),
          source: 'swr_hook'
        });
        return await screenStocks(criteria, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'stock_screening_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Company Profile Hook
export const useCompanyProfile = (symbol, context = {}) => {
  const { getCompanyProfile } = useMCPClient();
  const analytics = useAnalytics('CompanyProfileHook');
  
  const swrKey = symbol ? ['/company/profile', symbol, context] : null;
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 300000, // Company data updates every 5 minutes
    dedupingInterval: 60000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('company_profile_fetched', {
        symbol,
        hasFinancials: !!data?.financials,
        hasNews: !!data?.news,
        hasCompetitors: !!data?.competitors,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, symbol, ctx]) => {
      try {
        analytics.trackFinancial('company_profile_requested', { 
          symbol,
          source: 'swr_hook'
        });
        return await getCompanyProfile(symbol, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'company_profile_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// AI Insights Hook
export const useAIInsights = (symbol, context = {}) => {
  const { getAIInsights } = useMCPClient();
  const analytics = useAnalytics('AIInsightsHook');
  
  const swrKey = symbol ? ['/ai/insights', symbol, context] : null;
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh AI insights
    revalidateOnFocus: false,
    dedupingInterval: 600000, // 10 minutes
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('ai_insights_fetched', {
        symbol,
        hasAnalysis: !!data?.analysis,
        hasPredictions: !!data?.predictions,
        hasRiskFactors: !!data?.risk_factors,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, symbol, ctx]) => {
      try {
        analytics.trackFinancial('ai_insights_requested', { 
          symbol,
          source: 'swr_hook'
        });
        return await getAIInsights(symbol, ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'ai_insights_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// User Recommendations Hook
export const useUserRecommendations = (context = {}) => {
  const { getUserRecommendations } = useMCPClient();
  const analytics = useAnalytics('UserRecommendationsHook');
  
  const swrKey = ['/recommendations', context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 300000, // Recommendations update every 5 minutes
    dedupingInterval: 120000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('user_recommendations_fetched', {
        hasPortfolioSuggestions: !!data?.portfolio_suggestions,
        hasLearningResources: !!data?.learning_resources,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.trackFinancial('user_recommendations_requested', { source: 'swr_hook' });
        return await getUserRecommendations(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'user_recommendations_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Chat History Hook
export const useChatHistory = (context = {}) => {
  const { getChatHistory } = useMCPClient();
  const analytics = useAnalytics('ChatHistoryHook');
  
  const swrKey = ['/chat/history', context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 0, // Don't auto-refresh chat history
    revalidateOnFocus: true, // Refresh when user returns to app
    dedupingInterval: 60000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.trackFinancial('chat_history_fetched', {
        messagesCount: data?.length || 0,
        hasMetadata: !!data?.metadata,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.trackFinancial('chat_history_requested', { source: 'swr_hook' });
        return await getChatHistory(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'chat_history_fetch' });
        throw error;
      }
    },
    swrConfig
  );
};

// Health Check Hook
export const useHealthCheck = (context = {}) => {
  const { healthCheck } = useMCPClient();
  const analytics = useAnalytics('HealthCheckHook');
  
  const swrKey = ['/health', context];
  const swrConfig = {
    ...MCP_SWR_CONFIG,
    refreshInterval: 60000, // Health check every minute
    dedupingInterval: 30000,
    analytics,
    onSuccess: (data, key, config) => {
      analytics.track('health_check_success', {
        services: data?.services,
        performance: data?.performance,
        source: 'swr_hook'
      });
    }
  };

  return useSWR(
    swrKey,
    async ([, ctx]) => {
      try {
        analytics.track('health_check_requested', { source: 'swr_hook' });
        return await healthCheck(ctx);
      } catch (error) {
        analytics.trackError(error, { context: 'health_check_fetch' });
        throw error;
      }
    },
    swrConfig
  );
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
        ws = new WebSocket(process.env.REACT_APP_WS_ENDPOINT);
        
        ws.onopen = () => {
          setIsConnected(true);
          analytics.track('websocket_connected', { 
            endpoint: process.env.REACT_APP_WS_ENDPOINT,
            dataSource 
          });
        };
        
        ws.onmessage = (event) => {
          const newData = JSON.parse(event.data);
          setData(newData);
          
          analytics.trackFinancial('real_time_data_received', {
            dataSource,
            dataSize: JSON.stringify(newData).length,
            source: 'websocket'
          });
        };
        
        ws.onclose = () => {
          setIsConnected(false);
          analytics.track('websocket_disconnected', { dataSource });
          startFallback();
        };
        
      } catch (error) {
        analytics.trackError(error, { context: 'websocket_connection' });
        startFallback();
      }
    };
    
    const startFallback = () => {
      analytics.track('fallback_mode_activated', { 
        method: 'polling',
        dataSource 
      });
      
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
          
          analytics.trackFinancial('fallback_data_received', {
            dataSource,
            dataSize: JSON.stringify(newData).length,
            source: 'polling'
          });
          
        } catch (error) {
          analytics.trackError(error, { context: 'fallback_polling' });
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
