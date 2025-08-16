import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  apiService,
  getHealth as apiGetHealth,
  getAPIStatus as apiGetAPIStatus,
  getStocksInfo as apiGetStocksInfo,
  testStocksAPI as apiTestStocksAPI,
  getStockPrice as apiGetStockPrice,
  getCompanyInfo as apiGetCompanyInfo,
  getAnalysisInfo as apiGetAnalysisInfo,
  testAnalysisAPI as apiTestAnalysisAPI,
  getInsights as apiGetInsights,
  searchInsights as apiSearchInsights,
  getLangChainInfo as apiGetLangChainInfo,
  getScreeningInfo as apiGetScreeningInfo,
  testScreeningAPI as apiTestScreeningAPI,
  getCacheInfo as apiGetCacheInfo,
  testCacheAPI as apiTestCacheAPI,
  getOrchestratorInfo as apiGetOrchestratorInfo,
  testOrchestratorAPI as apiTestOrchestratorAPI,
  getMCPInfo as apiGetMCPInfo,
  testMCPAPI as apiTestMCPAPI,
  getFeedbackInfo as apiGetFeedbackInfo,
  testFeedbackAPI as apiTestFeedbackAPI,
  getVectorCollections as apiGetVectorCollections,
  getPortfolios as apiGetPortfolios,
  getChatHistory as apiGetChatHistory,
  getBatchAPIInfo as apiGetBatchAPIInfo,
  measureEndpointPerformance as apiMeasureEndpointPerformance,
  clearCache as apiClearCache
} from '../services/apiService';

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
  const getHealth = useCallback(() => apiCall(apiGetHealth), [apiCall]);
  const getAPIStatus = useCallback(() => apiCall(apiGetAPIStatus), [apiCall]);

  // Stocks API
  const getStocksInfo = useCallback(() => apiCall(apiGetStocksInfo), [apiCall]);
  const testStocksAPI = useCallback(() => apiCall(apiTestStocksAPI), [apiCall]);
  const getStockPrice = useCallback((symbol) => apiCall(apiGetStockPrice, symbol), [apiCall]);
  const getCompanyInfo = useCallback((symbol) => apiCall(apiGetCompanyInfo, symbol), [apiCall]);

  // Analysis API
  const getAnalysisInfo = useCallback(() => apiCall(apiGetAnalysisInfo), [apiCall]);
  const testAnalysisAPI = useCallback(() => apiCall(apiTestAnalysisAPI), [apiCall]);

  // Insights API
  const getInsights = useCallback(() => apiCall(apiGetInsights), [apiCall]);
  const searchInsights = useCallback((query) => apiCall(apiSearchInsights, query), [apiCall]);

  // LangChain API
  const getLangChainInfo = useCallback(() => apiCall(apiGetLangChainInfo), [apiCall]);

  // Screening API
  const getScreeningInfo = useCallback(() => apiCall(apiGetScreeningInfo), [apiCall]);
  const testScreeningAPI = useCallback(() => apiCall(apiTestScreeningAPI), [apiCall]);

  // Cache API
  const getCacheInfo = useCallback(() => apiCall(apiGetCacheInfo), [apiCall]);
  const testCacheAPI = useCallback(() => apiCall(apiTestCacheAPI), [apiCall]);

  // Orchestrator API
  const getOrchestratorInfo = useCallback(() => apiCall(apiGetOrchestratorInfo), [apiCall]);
  const testOrchestratorAPI = useCallback(() => apiCall(apiTestOrchestratorAPI), [apiCall]);

  // MCP API
  const getMCPInfo = useCallback(() => apiCall(apiGetMCPInfo), [apiCall]);
  const testMCPAPI = useCallback(() => apiCall(apiTestMCPAPI), [apiCall]);

  // Feedback API
  const getFeedbackInfo = useCallback(() => apiCall(apiGetFeedbackInfo), [apiCall]);
  const testFeedbackAPI = useCallback(() => apiCall(apiTestFeedbackAPI), [apiCall]);

  // Protected endpoints
  const getVectorCollections = useCallback(() => apiCall(apiGetVectorCollections), [apiCall]);
  const getPortfolios = useCallback(() => apiCall(apiGetPortfolios), [apiCall]);
  const getChatHistory = useCallback(() => apiCall(apiGetChatHistory), [apiCall]);

  // Batch operations
  const getBatchAPIInfo = useCallback(() => apiCall(apiGetBatchAPIInfo), [apiCall]);

  // Performance monitoring
  const measureEndpointPerformance = useCallback((endpoint) => 
    apiCall(apiMeasureEndpointPerformance, endpoint), [apiCall]);

  // Cache management
  const clearCache = useCallback(() => {
    apiClearCache();
    setData({});
    setLastUpdated(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // State
    loading,
    error,
    data,
    lastUpdated,
    
    // Actions
    clearError,
    clearCache,
    
    // Health and Status
    getHealth,
    getAPIStatus,
    
    // Stocks API
    getStocksInfo,
    testStocksAPI,
    getStockPrice,
    getCompanyInfo,
    
    // Analysis API
    getAnalysisInfo,
    testAnalysisAPI,
    
    // Insights API
    getInsights,
    searchInsights,
    
    // LangChain API
    getLangChainInfo,
    
    // Screening API
    getScreeningInfo,
    testScreeningAPI,
    
    // Cache API
    getCacheInfo,
    testCacheAPI,
    
    // Orchestrator API
    getOrchestratorInfo,
    testOrchestratorAPI,
    
    // MCP API
    getMCPInfo,
    testMCPAPI,
    
    // Feedback API
    getFeedbackInfo,
    testFeedbackAPI,
    
    // Protected endpoints
    getVectorCollections,
    getPortfolios,
    getChatHistory,
    
    // Batch operations
    getBatchAPIInfo,
    
    // Performance monitoring
    measureEndpointPerformance,
  };
};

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
