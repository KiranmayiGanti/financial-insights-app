import { backendConfig, getAPIUrl } from '../config/backend';

// Base API service configuration
const API_CONFIG = {
  baseURL: backendConfig.baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
};

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const url = getAPIUrl(endpoint);
  
  const config = {
    ...API_CONFIG,
    ...options,
    headers: {
      ...API_CONFIG.headers,
      ...options.headers,
    }
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    throw error;
  }
};

// API methods
export const apiService = {
  // Market Data
  getStockPrice: (symbol) => apiCall(`stocks/price/${symbol}`),
  getCompanyInfo: (symbol) => apiCall(`stocks/company/${symbol}`),
  getMarketData: () => apiCall('market-data/'),
  
  // Analysis
  getTechnicalAnalysis: (symbol) => apiCall(`analysis/technical/${symbol}`),
  getFundamentalAnalysis: (symbol) => apiCall(`analysis/fundamental/${symbol}`),
  
  // Portfolio
  getPortfolioOptimization: (params) => apiCall('portfolio/optimize', {
    method: 'POST',
    body: JSON.stringify(params)
  }),
  
  // Chat
  sendChatMessage: (message) => apiCall('langchain/chat/send', {
    method: 'POST',
    body: JSON.stringify({ message })
  }),
  
  getChatStatus: () => apiCall('langchain/chat/status'),
  
  // Insights
  getInsights: () => apiCall('insights/'),
  
  // Screening
  getStockScreening: (criteria) => apiCall('screening/stocks', {
    method: 'POST',
    body: JSON.stringify(criteria)
  }),
  
  // Health check
  getHealth: () => fetch(`${backendConfig.baseURL}/health`).then(r => r.json()),
  
  // Status
  getStatus: () => apiCall('status'),
};

export default apiService;
