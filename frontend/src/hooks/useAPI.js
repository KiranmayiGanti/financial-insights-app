import { useState, useEffect, useCallback, useRef } from 'react';
import { apiService } from '../services/apiService';

// Custom hook for API integration
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const abortControllerRef = useRef(null);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Generic API call wrapper
  const apiCall = useCallback(async (apiMethod, ...args) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiMethod(...args);
      setData(prev => ({ ...prev, [apiMethod.name]: result }));
      setLastUpdated(new Date());
      return result;
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
        console.error(`API call failed: ${apiMethod.name}`, err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Health and Status
  const getHealth = useCallback(() => apiCall(apiService.getHealth), [apiCall]);
  const getAPIStatus = useCallback(() => apiCall(apiService.getStatus), [apiCall]);

  // Stocks API
  const getStockPrice = useCallback((symbol) => apiCall(apiService.getStockPrice, symbol), [apiCall]);
  const getCompanyInfo = useCallback((symbol) => apiCall(apiService.getCompanyInfo, symbol), [apiCall]);

  // Market Data API
  const getMarketData = useCallback(() => apiCall(apiService.getMarketData), [apiCall]);

  // Analysis API
  const getTechnicalAnalysis = useCallback((symbol) => apiCall(apiService.getTechnicalAnalysis, symbol), [apiCall]);
  const getFundamentalAnalysis = useCallback((symbol) => apiCall(apiService.getFundamentalAnalysis, symbol), [apiCall]);

  // Portfolio API
  const getPortfolioOptimization = useCallback((params) => apiCall(apiService.getPortfolioOptimization, params), [apiCall]);

  // Chat API
  const sendChatMessage = useCallback((message) => apiCall(apiService.sendChatMessage, message), [apiCall]);
  const getChatStatus = useCallback(() => apiCall(apiService.getChatStatus), [apiCall]);

  // Insights API
  const getInsights = useCallback(() => apiCall(apiService.getInsights), [apiCall]);

  // Screening API
  const getStockScreening = useCallback((criteria) => apiCall(apiService.getStockScreening, criteria), [apiCall]);

  // Legacy methods for backward compatibility
  const getStocksInfo = useCallback(() => apiCall(apiService.getStockPrice, 'AAPL'), [apiCall]);
  const testStocksAPI = useCallback(() => apiCall(apiService.getStockPrice, 'AAPL'), [apiCall]);
  const getAnalysisInfo = useCallback(() => apiCall(apiService.getTechnicalAnalysis, 'AAPL'), [apiCall]);
  const testAnalysisAPI = useCallback(() => apiCall(apiService.getFundamentalAnalysis, 'AAPL'), [apiCall]);
  const getLangChainInfo = useCallback(() => apiCall(apiService.getChatStatus), [apiCall]);
  const getScreeningInfo = useCallback(() => apiCall(apiService.getStockScreening, {}), [apiCall]);
  const testScreeningAPI = useCallback(() => apiCall(apiService.getStockScreening, {}), [apiCall]);

  // Placeholder methods for features not yet implemented
  const getCacheInfo = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const testCacheAPI = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getOrchestratorInfo = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const testOrchestratorAPI = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getMCPInfo = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const testMCPAPI = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getFeedbackInfo = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const testFeedbackAPI = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getVectorCollections = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getPortfolios = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getChatHistory = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const getBatchAPIInfo = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const measureEndpointPerformance = useCallback(() => Promise.resolve({ status: 'not_implemented' }), []);
  const clearCache = useCallback(() => Promise.resolve({ status: 'cleared' }), []);

  // Search insights (placeholder)
  const searchInsights = useCallback((query) => Promise.resolve({ 
    status: 'not_implemented', 
    query,
    message: 'Search functionality coming soon'
  }), []);

  return {
    // State
    loading,
    error,
    data,
    lastUpdated,
    
    // Actions
    clearError,
    apiCall,
    
    // Health and Status
    getHealth,
    getAPIStatus,
    
    // Stocks API
    getStocksInfo,
    testStocksAPI,
    getStockPrice,
    getCompanyInfo,
    
    // Market Data
    getMarketData,
    
    // Analysis API
    getAnalysisInfo,
    testAnalysisAPI,
    getTechnicalAnalysis,
    getFundamentalAnalysis,
    
    // Portfolio API
    getPortfolioOptimization,
    
    // Chat API
    sendChatMessage,
    getChatStatus,
    
    // Insights API
    getInsights,
    searchInsights,
    
    // LangChain API
    getLangChainInfo,
    
    // Screening API
    getScreeningInfo,
    testScreeningAPI,
    getStockScreening,
    
    // Cache API
    getCacheInfo,
    testCacheAPI,
    clearCache,
    
    // Orchestrator API
    getOrchestratorInfo,
    testOrchestratorAPI,
    
    // MCP API
    getMCPInfo,
    testMCPAPI,
    
    // Feedback API
    getFeedbackInfo,
    testFeedbackAPI,
    
    // Vector API
    getVectorCollections,
    
    // Portfolio API
    getPortfolios,
    
    // Chat History
    getChatHistory,
    
    // Performance
    getBatchAPIInfo,
    measureEndpointPerformance
  };
};

export default useAPI;

// Specialized hooks for specific API sections
export const useStocksAPI = () => {
  const { getStocksInfo, testStocksAPI, getStockPrice, getCompanyInfo, loading, error, data } = useAPI();
  
  return {
    stocksInfo: data.getStocksInfo,
    stockPrice: data.getStockPrice,
    companyInfo: data.getCompanyInfo,
    loading,
    error,
    getStocksInfo,
    testStocksAPI,
    getStockPrice,
    getCompanyInfo,
  };
};

export const useAnalysisAPI = () => {
  const { getAnalysisInfo, testAnalysisAPI, loading, error, data } = useAPI();
  
  return {
    analysisInfo: data.getAnalysisInfo,
    loading,
    error,
    getAnalysisInfo,
    testAnalysisAPI,
  };
};

export const useInsightsAPI = () => {
  const { getInsights, searchInsights, loading, error, data } = useAPI();
  
  return {
    insights: data.getInsights,
    searchResults: data.searchInsights,
    loading,
    error,
    getInsights,
    searchInsights,
  };
};

export const useMCPAPI = () => {
  const { getMCPInfo, testMCPAPI, loading, error, data } = useAPI();
  
  return {
    mcpInfo: data.getMCPInfo,
    loading,
    error,
    getMCPInfo,
    testMCPAPI,
  };
};

export const useHealthAPI = () => {
  const { getHealth, getAPIStatus, loading, error, data } = useAPI();
  
  return {
    health: data.getHealth,
    apiStatus: data.getAPIStatus,
    loading,
    error,
    getHealth,
    getAPIStatus,
  };
};
