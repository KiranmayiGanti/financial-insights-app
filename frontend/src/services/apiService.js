// API Service for Financial Insights Platform
// Connects to the working FastAPI backend

const API_CONFIG = {
  BASE_URL: import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
};

// Request headers
const getHeaders = (includeAuth = false) => {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  if (includeAuth) {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  return headers;
};

// Enhanced fetch with timeout and retry logic
const fetchWithRetry = async (url, options = {}, retryCount = 0) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeout || API_CONFIG.TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      if (response.status === 401 && retryCount < API_CONFIG.RETRY_ATTEMPTS) {
        // Retry on auth failure
        await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_DELAY));
        return fetchWithRetry(url, options, retryCount + 1);
      }
      
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    
    if (retryCount < API_CONFIG.RETRY_ATTEMPTS && !error.message.includes('401')) {
      await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_DELAY));
      return fetchWithRetry(url, options, retryCount + 1);
    }
    
    throw error;
  }
};

// API Service Class
class APIService {
  constructor() {
    this.cache = new Map();
    this.cacheTimestamps = new Map();
  }
  
  // Cache management
  getCached(key) {
    const timestamp = this.cacheTimestamps.get(key);
    if (timestamp && Date.now() - timestamp < API_CONFIG.CACHE_TTL) {
      return this.cache.get(key);
    }
    return null;
  }
  
  setCached(key, data) {
    this.cache.set(key, data);
    this.cacheTimestamps.set(key, Date.now());
  }
  
  clearCache() {
    this.cache.clear();
    this.cacheTimestamps.clear();
  }
  
  // Health and Status
  async getHealth() {
    const cached = this.getCached('health');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/health`);
    const data = await response.json();
    this.setCached('health', data);
    return data;
  }
  
  async getAPIStatus() {
    const cached = this.getCached('api_status');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/status`);
    const data = await response.json();
    this.setCached('api_status', data);
    return data;
  }
  
  // Stocks API
  async getStocksInfo() {
    const cached = this.getCached('stocks_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/stocks/`);
    const data = await response.json();
    this.setCached('stocks_info', data);
    return data;
  }
  
  async testStocksAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/stocks/test`);
    return await response.json();
  }
  
  async getStockPrice(symbol) {
    try {
      const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/stocks/price/${symbol}`);
      return await response.json();
    } catch (error) {
      console.warn(`Stock price fetch failed for ${symbol}:`, error.message);
      return { error: error.message, symbol, price: null };
    }
  }
  
  async getCompanyInfo(symbol) {
    try {
      const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/stocks/company/${symbol}`);
      return await response.json();
    } catch (error) {
      console.warn(`Company info fetch failed for ${symbol}:`, error.message);
      return { error: error.message, symbol, info: null };
    }
  }
  
  // Analysis API
  async getAnalysisInfo() {
    const cached = this.getCached('analysis_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/analysis/`);
    const data = await response.json();
    this.setCached('analysis_info', data);
    return data;
  }
  
  async testAnalysisAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/analysis/test`);
    return await response.json();
  }
  
  // Insights API
  async getInsights() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/insights/`);
    return await response.json();
  }
  
  async searchInsights(query) {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/insights/search?query=${encodeURIComponent(query)}`);
    return await response.json();
  }
  
  // LangChain API
  async getLangChainInfo() {
    const cached = this.getCached('langchain_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/langchain/`);
    const data = await response.json();
    this.setCached('langchain_info', data);
    return data;
  }
  
  // Screening API
  async getScreeningInfo() {
    const cached = this.getCached('screening_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/screening/`);
    const data = await response.json();
    this.setCached('screening_info', data);
    return data;
  }
  
  async testScreeningAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/screening/test`);
    return await response.json();
  }
  
  // Cache API
  async getCacheInfo() {
    const cached = this.getCached('cache_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/cache/`);
    const data = await response.json();
    this.setCached('cache_info', data);
    return data;
  }
  
  async testCacheAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/cache/test`);
    return await response.json();
  }
  
  // Orchestrator API
  async getOrchestratorInfo() {
    const cached = this.getCached('orchestrator_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/orchestrator/`);
    const data = await response.json();
    this.setCached('orchestrator_info', data);
    return data;
  }
  
  async testOrchestratorAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/orchestrator/test`);
    return await response.json();
  }
  
  // MCP API
  async getMCPInfo() {
    const cached = this.getCached('mcp_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/mcp/`);
    const data = await response.json();
    this.setCached('mcp_info', data);
    return data;
  }
  
  async testMCPAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/mcp/test`);
    return await response.json();
  }
  
  // Feedback API
  async getFeedbackInfo() {
    const cached = this.getCached('feedback_info');
    if (cached) return cached;
    
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/feedback/`);
    const data = await response.json();
    this.setCached('feedback_info', data);
    return data;
  }
  
  async testFeedbackAPI() {
    const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/feedback/test`);
    return await response.json();
  }
  
  // Protected endpoints (require authentication)
  async getVectorCollections() {
    const response = await fetchWithRetry(
      `${API_CONFIG.BASE_URL}/api/v1/vector/collections`,
      { headers: getHeaders(true) }
    );
    return await response.json();
  }
  
  async getPortfolios() {
    const response = await fetchWithRetry(
      `${API_CONFIG.BASE_URL}/api/v1/portfolios/`,
      { headers: getHeaders(true) }
    );
    return await response.json();
  }
  
  async getChatHistory() {
    const response = await fetchWithRetry(
      `${API_CONFIG.BASE_URL}/api/v1/langchain/chat/history`,
      { headers: getHeaders(true) }
    );
    return await response.json();
  }
  
  // Batch operations for performance
  async getBatchAPIInfo() {
    const endpoints = [
      'stocks', 'analysis', 'screening', 'cache', 
      'orchestrator', 'mcp', 'feedback'
    ];
    
    const promises = endpoints.map(async (endpoint) => {
      try {
        const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}/api/v1/${endpoint}/`);
        const data = await response.json();
        return { endpoint, data, status: 'success' };
      } catch (error) {
        return { endpoint, error: error.message, status: 'error' };
      }
    });
    
    const results = await Promise.allSettled(promises);
    return results.map(result => 
      result.status === 'fulfilled' ? result.value : { status: 'error', error: result.reason }
    );
  }
  
  // Performance monitoring
  async measureEndpointPerformance(endpoint) {
    const startTime = performance.now();
    try {
      const response = await fetchWithRetry(`${API_CONFIG.BASE_URL}${endpoint}`);
      const data = await response.json();
      const endTime = performance.now();
      return {
        endpoint,
        responseTime: endTime - startTime,
        status: 'success',
        data
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        endpoint,
        responseTime: endTime - startTime,
        status: 'error',
        error: error.message
      };
    }
  }
}

// Create singleton instance
const apiService = new APIService();

// Export both the class and the instance
export { APIService, apiService };

// Export individual methods for direct use (bound to maintain context)
export const getHealth = apiService.getHealth.bind(apiService);
export const getAPIStatus = apiService.getAPIStatus.bind(apiService);
export const getStocksInfo = apiService.getStocksInfo.bind(apiService);
export const testStocksAPI = apiService.testStocksAPI.bind(apiService);
export const getStockPrice = apiService.getStockPrice.bind(apiService);
export const getCompanyInfo = apiService.getCompanyInfo.bind(apiService);
export const getAnalysisInfo = apiService.getAnalysisInfo.bind(apiService);
export const testAnalysisAPI = apiService.testAnalysisAPI.bind(apiService);
export const getInsights = apiService.getInsights.bind(apiService);
export const searchInsights = apiService.searchInsights.bind(apiService);
export const getLangChainInfo = apiService.getLangChainInfo.bind(apiService);
export const getScreeningInfo = apiService.getScreeningInfo.bind(apiService);
export const testScreeningAPI = apiService.testScreeningAPI.bind(apiService);
export const getCacheInfo = apiService.getCacheInfo.bind(apiService);
export const testCacheAPI = apiService.testCacheAPI.bind(apiService);
export const getOrchestratorInfo = apiService.getOrchestratorInfo.bind(apiService);
export const testOrchestratorAPI = apiService.testOrchestratorAPI.bind(apiService);
export const getMCPInfo = apiService.getMCPInfo.bind(apiService);
export const testMCPAPI = apiService.testMCPAPI.bind(apiService);
export const getFeedbackInfo = apiService.getFeedbackInfo.bind(apiService);
export const testFeedbackAPI = apiService.testFeedbackAPI.bind(apiService);
export const getVectorCollections = apiService.getVectorCollections.bind(apiService);
export const getPortfolios = apiService.getPortfolios.bind(apiService);
export const getChatHistory = apiService.getChatHistory.bind(apiService);
export const getBatchAPIInfo = apiService.getBatchAPIInfo.bind(apiService);
export const measureEndpointPerformance = apiService.measureEndpointPerformance.bind(apiService);
export const clearCache = apiService.clearCache.bind(apiService);
