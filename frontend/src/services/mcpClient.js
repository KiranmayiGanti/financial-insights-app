import { useMCPError } from '../contexts/MCPErrorContext';
import { useMCPContext } from '../contexts/MCPContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { backendConfig } from '../config/backend';

// MCP Client Configuration
const MCP_CONFIG = {
  BASE_URL: import.meta.env?.VITE_MCP_ENDPOINT || `${backendConfig.baseURL}/mcp`,
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  BATCH_SIZE: 10,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
  PERFORMANCE_THRESHOLDS: {
    SLOW: 1000,
    VERY_SLOW: 3000,
    CRITICAL: 10000
  }
};

// Request priority levels
export const REQUEST_PRIORITY = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low'
};

// Request types for categorization
export const REQUEST_TYPES = {
  USER_DATA: 'user_data',
  FINANCIAL_DATA: 'financial_data',
  MARKET_DATA: 'market_data',
  ANALYSIS: 'analysis',
  AI_INTERACTION: 'ai_interaction',
  HEALTH_CHECK: 'health_check',
  BATCH_OPERATION: 'batch_operation'
};

// Enhanced MCP client hook with context integration
export const useMCPClient = () => {
  const analytics = useAnalytics('MCPClient');
  const { addError, removeError, getErrors } = useMCPError();
  const {
    getRequestContext,
    trackPerformance,
    updateConnectionStatus,
    updateCacheStatus,
    isConnected,
    performance
  } = useMCPContext();

  // Enhanced fetch with comprehensive error handling and performance tracking
  const fetchWithContext = async (endpoint, context = {}, options = {}) => {
    const startTime = Date.now();
    const requestId = crypto.randomUUID();
    
    // Generate comprehensive request context
    const requestContext = getRequestContext(endpoint, {
      ...context,
      request_id: requestId,
      priority: options.priority || 'medium',
      retry_count: 0
    });

    try {
      // Update connection status
      updateConnectionStatus('connecting');
      
      // Prepare request options
      const requestOptions = {
        method: options.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
          'X-Request-Priority': requestContext.priority,
          'X-Request-Type': requestContext.request_type,
          'X-Client-Version': '1.0.0',
          'X-Device-Type': requestContext.device_type,
          ...options.headers
        },
        body: JSON.stringify({
          context: requestContext,
          data: options.data || {},
          ...options.body
        }),
        signal: AbortSignal.timeout(options.timeout || MCP_CONFIG.TIMEOUT)
      };

      // Track request start
      analytics.trackComponent('MCPClient', 'request_started', {
        endpoint,
        requestId,
        priority: requestContext.priority,
        requestType: requestContext.request_type
      });

      // Make the request
      const response = await fetch(`${MCP_CONFIG.BASE_URL}${endpoint}`, requestOptions);
      
      // Calculate response time
      const duration = Date.now() - startTime;
      
      // Update connection status
      updateConnectionStatus('connected');
      
      // Track performance
      trackPerformance(endpoint, duration, response.ok ? 'success' : 'error');
      
      // Handle response
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        const error = {
          agent: endpoint.split('/')[1] || 'unknown',
          code: response.status,
          message: errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
          endpoint,
          requestId,
          duration,
          context: requestContext,
          metadata: {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries())
          }
        };
        
        // Add error to context
        addError(error);
        
        // Track error analytics
        analytics.trackComponent('MCPClient', 'request_error', {
          endpoint,
          status: response.status,
          duration,
          error: error.message
        });
        
        throw new Error(error.message);
      }
      
      // Parse response
      const data = await response.json();
      
      // Track successful request
      analytics.trackComponent('MCPClient', 'request_success', {
        endpoint,
        duration,
        dataSize: JSON.stringify(data).length
      });
      
      // Update cache status if response includes cache info
      if (data.cache_info) {
        updateCacheStatus('enabled', {
          hitRate: data.cache_info.hit_rate,
          size: data.cache_info.size
        });
      }
      
      return data;
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Handle different error types
      if (error.name === 'AbortError') {
        updateConnectionStatus('error', { reason: 'timeout' });
        analytics.trackComponent('MCPClient', 'request_timeout', {
          endpoint,
          duration,
          timeout: options.timeout || MCP_CONFIG.TIMEOUT
        });
      } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        updateConnectionStatus('error', { reason: 'network' });
        analytics.trackComponent('MCPClient', 'network_error', {
          endpoint,
          duration
        });
      } else {
        updateConnectionStatus('error', { reason: 'unknown' });
      }
      
      // Track performance for failed requests
      trackPerformance(endpoint, duration, 'error');
      
      // Re-throw error for component handling
      throw error;
    }
  };

  // Retry mechanism with exponential backoff
  const fetchWithRetry = async (endpoint, context = {}, options = {}) => {
    const maxRetries = options.retryAttempts || MCP_CONFIG.RETRY_ATTEMPTS;
    let lastError;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fetchWithContext(endpoint, {
          ...context,
          retry_attempt: attempt
        }, options);
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries) {
          break;
        }
        
        // Don't retry on certain errors
        if (error.code === 400 || error.code === 401 || error.code === 403) {
          break;
        }
        
        // Calculate delay with exponential backoff and jitter
        const delay = Math.min(
          MCP_CONFIG.RETRY_DELAY * Math.pow(2, attempt) + Math.random() * 1000,
          10000
        );
        
        analytics.trackComponent('MCPClient', 'retry_attempt', {
          endpoint,
          attempt: attempt + 1,
          delay,
          error: error.message
        });
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  };

  // Batch request handler
  const batchRequest = async (requests, options = {}) => {
    const batchId = crypto.randomUUID();
    const results = [];
    const errors = [];
    
    analytics.trackComponent('MCPClient', 'batch_started', {
      batchId,
      requestCount: requests.length,
      priority: options.priority || 'medium'
    });
    
    // Group requests by priority
    const groupedRequests = requests.reduce((groups, request) => {
      const priority = request.priority || 'medium';
      if (!groups[priority]) groups[priority] = [];
      groups[priority].push(request);
      return groups;
    }, {});
    
    // Process requests by priority
    const priorities = [REQUEST_PRIORITY.CRITICAL, REQUEST_PRIORITY.HIGH, REQUEST_PRIORITY.MEDIUM, REQUEST_PRIORITY.LOW];
    
    for (const priority of priorities) {
      const priorityRequests = groupedRequests[priority] || [];
      
      if (priorityRequests.length === 0) continue;
      
      // Process in batches
      for (let i = 0; i < priorityRequests.length; i += MCP_CONFIG.BATCH_SIZE) {
        const batch = priorityRequests.slice(i, i + MCP_CONFIG.BATCH_SIZE);
        
        const batchPromises = batch.map(async (request) => {
          try {
            const result = await fetchWithContext(request.endpoint, request.context, {
              ...request.options,
              priority
            });
            
            results.push({
              endpoint: request.endpoint,
              data: result,
              status: 'success'
            });
            
            return result;
          } catch (error) {
            errors.push({
              endpoint: request.endpoint,
              error: error.message,
              status: 'error'
            });
            
            throw error;
          }
        });
        
        // Wait for batch to complete
        await Promise.allSettled(batchPromises);
        
        // Small delay between batches to prevent overwhelming
        if (i + MCP_CONFIG.BATCH_SIZE < priorityRequests.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
    }
    
    analytics.trackComponent('MCPClient', 'batch_completed', {
      batchId,
      successCount: results.length,
      errorCount: errors.length,
      totalCount: requests.length
    });
    
    return {
      batchId,
      results,
      errors,
      summary: {
        total: requests.length,
        successful: results.length,
        failed: errors.length,
        successRate: (results.length / requests.length) * 100
      }
    };
  };

  // Preload critical data
  const preloadData = async (endpoints, context = {}) => {
    const baseContext = {
      ...context,
      preload: true,
      priority: REQUEST_PRIORITY.HIGH
    };
    
    const requests = endpoints.map(endpoint => ({
      endpoint,
      context: baseContext,
      options: { priority: REQUEST_PRIORITY.HIGH }
    }));
    
    return batchRequest(requests, { priority: REQUEST_PRIORITY.HIGH });
  };

  // Real-time data integration
  const subscribeToStream = async (streamId, symbols, context = {}) => {
    try {
      const response = await fetchWithContext('/stream/subscribe', {
        ...context,
        stream_id: streamId,
        symbols: Array.isArray(symbols) ? symbols : [symbols]
      });
      
      analytics.trackComponent('MCPClient', 'stream_subscribed', {
        streamId,
        symbolCount: symbols.length
      });
      
      return response;
    } catch (error) {
      analytics.trackComponent('MCPClient', 'stream_subscription_failed', {
        streamId,
        error: error.message
      });
      throw error;
    }
  };

  // Health check with performance monitoring
  const healthCheck = async (context = {}) => {
    const startTime = Date.now();
    
    try {
      const response = await fetchWithContext('/health', {
        ...context,
        priority: REQUEST_PRIORITY.CRITICAL
      }, {
        timeout: 5000,
        priority: REQUEST_PRIORITY.CRITICAL
      });
      
      const duration = Date.now() - startTime;
      
      // Track health check performance
      analytics.trackComponent('MCPClient', 'health_check', {
        status: 'success',
        duration,
        response: response.status
      });
      
      return {
        ...response,
        performance: {
          responseTime: duration,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      
      analytics.trackComponent('MCPClient', 'health_check', {
        status: 'error',
        duration,
        error: error.message
      });
      
      throw error;
    }
  };

  // Specialized methods for each agent
  return {
    // Core methods
    fetchWithContext,
    fetchWithRetry,
    batchRequest,
    preloadData,
    subscribeToStream,
    healthCheck,
    
    // Profile agent
    getProfile: (context) => fetchWithContext('/profile', context),
    updateProfile: (data, context) => fetchWithContext('/profile/update', context, { data }),
    
    // Portfolio agent
    getPortfolio: (context) => fetchWithContext('/portfolio', context),
    optimizePortfolio: (constraints, context) => fetchWithContext('/portfolio/optimize', context, { data: constraints }),
    addHolding: (holding, context) => fetchWithContext('/portfolio/holdings/add', context, { data: holding }),
    
    // Market data agent
    getMarketData: (symbols, context) => fetchWithContext('/market/data', context, { data: { symbols } }),
    getMarketNews: (symbols, context) => fetchWithContext('/market/news', context, { data: { symbols } }),
    getMarketSentiment: (symbols, context) => fetchWithContext('/market/sentiment', context, { data: { symbols } }),
    
    // Sentiment agent
    analyzeSentiment: (query, context) => fetchWithContext('/sentiment/analyze', context, { data: { query } }),
    getSentimentHistory: (symbol, context) => fetchWithContext('/sentiment/history', context, { data: { symbol } }),
    
    // AI chat agent
    askQuestion: (question, context) => fetchWithContext('/chat/ask', context, { data: { question } }),
    getChatHistory: (context) => fetchWithContext('/chat/history', context),
    
    // Risk assessment agent
    assessRisk: (portfolio, context) => fetchWithContext('/risk/assess', context, { data: { portfolio } }),
    getRiskProfile: (context) => fetchWithContext('/risk/profile', context),
    
    // Stock screening agent
    screenStocks: (criteria, context) => fetchWithContext('/screening/screen', context, { data: { criteria } }),
    getScreeningHistory: (context) => fetchWithContext('/screening/history', context),
    
    // Company analysis agent
    analyzeCompany: (symbol, context) => fetchWithContext('/company/analyze', context, { data: { symbol } }),
    getCompanyProfile: (symbol, context) => fetchWithContext('/company/profile', context, { data: { symbol } }),
    
    // AI insights agent
    getInsights: (symbols, context) => fetchWithContext('/insights/generate', context, { data: { symbols } }),
    getRecommendations: (context) => fetchWithContext('/insights/recommendations', context),
    
    // Feedback agent
    submitFeedback: (feedback, context) => fetchWithContext('/feedback/submit', context, { data: feedback }),
    getFeedbackHistory: (context) => fetchWithContext('/feedback/history', context),
    
    // Utility methods
    isConnected,
    getPerformanceMetrics: () => performance,
    clearCache: () => updateCacheStatus('disabled'),
    enableCache: () => updateCacheStatus('enabled')
  };
};

// Standalone MCP client class for non-hook usage
export class MCPClient {
  constructor(baseURL = MCP_CONFIG.BASE_URL) {
    this.baseURL = baseURL;
    this.performance = {
      responseTimes: {},
      totalRequests: 0,
      errors: 0
    };
  }
  
  async request(endpoint, context = {}, options = {}) {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: options.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': crypto.randomUUID(),
          ...options.headers
        },
        body: JSON.stringify({ context, ...options.body }),
        signal: AbortSignal.timeout(options.timeout || MCP_CONFIG.TIMEOUT)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      const duration = Date.now() - startTime;
      
      // Track performance
      this.trackPerformance(endpoint, duration, 'success');
      
      return data;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.trackPerformance(endpoint, duration, 'error');
      throw error;
    }
  }
  
  trackPerformance(endpoint, duration, status) {
    if (!this.performance.responseTimes[endpoint]) {
      this.performance.responseTimes[endpoint] = { count: 0, total: 0, average: 0 };
    }
    
    const endpointStats = this.performance.responseTimes[endpoint];
    endpointStats.count++;
    endpointStats.total += duration;
    endpointStats.average = endpointStats.total / endpointStats.count;
    
    this.performance.totalRequests++;
    if (status === 'error') this.performance.errors++;
  }
  
  getPerformanceMetrics() {
    return this.performance;
  }
}

// Utility functions
export const createMCPContext = (overrides = {}) => ({
  user_id: null,
  session_id: crypto.randomUUID(),
  device_type: /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 'mobile' : 'desktop',
  timestamp: Date.now(),
  source: 'web',
  version: '1.0.0',
  ...overrides
});

export const validateMCPResponse = (response, schema) => {
  // Basic validation - in production, use a proper validation library
  if (!response || typeof response !== 'object') {
    throw new Error('Invalid response format');
  }
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  return response;
};

export default useMCPClient;
