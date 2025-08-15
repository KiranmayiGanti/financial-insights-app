# MCP Integration Guide

This guide demonstrates how to integrate your UI components with the enhanced Model Context Protocol (MCP) client service.

## 🚀 Quick Start

### 1. Basic MCP Client Usage

```jsx
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';

function Dashboard() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('Dashboard');

  useEffect(() => {
    // Track component mount
    analytics.trackComponent('Dashboard', 'mounted');
    
    // Fetch user profile
    const fetchProfile = async () => {
      try {
        const profile = await mcp.getProfile({
          include_portfolio_summary: true,
          include_preferences: true
        });
        
        analytics.trackFinancial('profile_view', { profileId: profile.id });
      } catch (error) {
        analytics.trackError(error, { context: 'profile_fetch' });
      }
    };

    fetchProfile();
  }, []);

  return <div>Dashboard Content</div>;
}
```

### 2. Enhanced Financial Chat Integration

```jsx
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';

function FinancialChat() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('FinancialChat');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuestion = async (question) => {
    setIsLoading(true);
    
    try {
      // Track user query
      analytics.trackQuery(question, {
        queryType: 'financial_advice',
        component: 'chat'
      });

      // Send to MCP
      const response = await mcp.askQuestion(question, {
        user_context: 'financial_advisor',
        include_sources: true,
        include_confidence: true
      });

      // Track successful response
      analytics.trackFinancial('chat_response', {
        questionLength: question.length,
        responseLength: response.answer?.length || 0,
        hasSources: response.sources?.length > 0,
        confidence: response.confidence
      });

      const newMessage = {
        id: Date.now(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        confidence: response.confidence,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, newMessage]);

    } catch (error) {
      analytics.trackError(error, { context: 'chat_question' });
      
      // Add error message
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        isError: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Chat UI */}
      <ChatMessages messages={messages} />
      <ChatInput onSubmit={handleQuestion} isLoading={isLoading} />
    </div>
  );
}
```

### 3. Portfolio Management with MCP

```jsx
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';

function PortfolioManager() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('PortfolioManager');
  const [portfolio, setPortfolio] = useState(null);
  const [optimization, setOptimization] = useState(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        analytics.trackFinancial('portfolio_view', { viewType: 'full' });
        
        const portfolioData = await mcp.getPortfolio({
          include_holdings: true,
          include_performance: true,
          include_allocation: true
        });

        setPortfolio(portfolioData);
        
        // Track portfolio data
        analytics.trackFinancial('portfolio_data_loaded', {
          holdingsCount: portfolioData.holdings?.length || 0,
          totalValue: portfolioData.total_value,
          performancePeriod: '1Y'
        });

      } catch (error) {
        analytics.trackError(error, { context: 'portfolio_fetch' });
      }
    };

    fetchPortfolio();
  }, []);

  const handleOptimization = async (constraints) => {
    try {
      analytics.trackFinancial('portfolio_optimization_requested', {
        constraints: Object.keys(constraints),
        riskTolerance: constraints.risk_tolerance
      });

      const optimizationData = await mcp.getPortfolioOptimization(constraints, {
        optimization_type: 'risk_adjusted_return',
        time_horizon: '5Y'
      });

      setOptimization(optimizationData);
      
      analytics.trackFinancial('portfolio_optimization_completed', {
        expectedReturn: optimizationData.expected_return,
        riskLevel: optimizationData.risk_level,
        rebalancingNeeded: optimizationData.rebalancing_needed
      });

    } catch (error) {
      analytics.trackError(error, { context: 'portfolio_optimization' });
    }
  };

  return (
    <div>
      <PortfolioOverview data={portfolio} />
      <PortfolioOptimizer onOptimize={handleOptimization} />
      <OptimizationResults data={optimization} />
    </div>
  );
}
```

### 4. Market Data Integration

```jsx
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';

function MarketDataDashboard() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('MarketDataDashboard');
  const [marketData, setMarketData] = useState({});
  const [news, setNews] = useState([]);

  const fetchMarketData = async (symbols) => {
    try {
      analytics.trackFinancial('market_data_requested', {
        symbolsCount: symbols.length,
        symbols: symbols
      });

      const data = await mcp.getMarketData(symbols, {
        include_technical_indicators: true,
        include_fundamentals: true,
        update_frequency: 'real_time'
      });

      setMarketData(data);
      
      analytics.trackFinancial('market_data_loaded', {
        symbolsCount: Object.keys(data).length,
        hasTechnicalIndicators: true,
        hasFundamentals: true
      });

    } catch (error) {
      analytics.trackError(error, { context: 'market_data_fetch' });
    }
  };

  const fetchNews = async (symbols = []) => {
    try {
      analytics.trackFinancial('news_requested', {
        symbolsCount: symbols.length,
        includeSentiment: true
      });

      const newsData = await mcp.getMarketNews(symbols, {
        limit: 20,
        include_sentiment: true,
        time_range: '24h'
      });

      setNews(newsData);
      
      analytics.trackFinancial('news_loaded', {
        articlesCount: newsData.length,
        averageSentiment: calculateAverageSentiment(newsData)
      });

    } catch (error) {
      analytics.trackError(error, { context: 'news_fetch' });
    }
  };

  return (
    <div>
      <MarketDataGrid data={marketData} onRefresh={() => fetchMarketData(Object.keys(marketData))} />
      <NewsFeed news={news} onRefresh={() => fetchNews()} />
    </div>
  );
}
```

### 5. Risk Assessment Integration

```jsx
import { useMCPClient } from '../services/mcpClient';
import { useAnalytics } from '../hooks/useAnalytics';

function RiskAssessment() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('RiskAssessment');
  const [riskProfile, setRiskProfile] = useState(null);
  const [assessment, setAssessment] = useState(null);

  useEffect(() => {
    const fetchRiskProfile = async () => {
      try {
        analytics.trackFinancial('risk_profile_requested', { profileType: 'user' });
        
        const profile = await mcp.getRiskProfile({
          include_questionnaire: true,
          include_recommendations: true
        });

        setRiskProfile(profile);
        
        analytics.trackFinancial('risk_profile_loaded', {
          riskLevel: profile.risk_level,
          hasRecommendations: profile.recommendations?.length > 0
        });

      } catch (error) {
        analytics.trackError(error, { context: 'risk_profile_fetch' });
      }
    };

    fetchRiskProfile();
  }, []);

  const performAssessment = async (answers) => {
    try {
      analytics.trackFinancial('risk_assessment_started', {
        questionsCount: answers.length,
        assessmentType: 'questionnaire'
      });

      const assessmentData = await mcp.getRiskAssessment({
        questionnaire_answers: answers,
        portfolio_data: null // Will use current portfolio
      }, {
        assessment_type: 'comprehensive',
        include_recommendations: true
      });

      setAssessment(assessmentData);
      
      analytics.trackFinancial('risk_assessment_completed', {
        riskScore: assessmentData.risk_score,
        riskLevel: assessmentData.risk_level,
        recommendationsCount: assessmentData.recommendations?.length || 0
      });

    } catch (error) {
      analytics.trackError(error, { context: 'risk_assessment' });
    }
  };

  return (
    <div>
      <RiskProfileDisplay profile={riskProfile} />
      <RiskQuestionnaire onSubmit={performAssessment} />
      <RiskAssessmentResults data={assessment} />
    </div>
  );
}
```

## 🔧 Advanced Integration Patterns

### 1. Batch Operations

```jsx
function BatchOperations() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('BatchOperations');

  const performBatchOperations = async () => {
    try {
      const requests = [
        { endpoint: '/profile', data: {} },
        { endpoint: '/portfolio', data: {} },
        { endpoint: '/market/data', data: { symbols: ['AAPL', 'GOOGL'] } }
      ];

      analytics.track('batch_operations_started', {
        operationsCount: requests.length,
        operations: requests.map(r => r.endpoint)
      });

      const results = await mcp.batchRequest(requests, {
        batch_type: 'parallel',
        timeout: 30000
      });

      analytics.track('batch_operations_completed', {
        successCount: results.filter(r => !r.error).length,
        totalCount: results.length
      });

      return results;

    } catch (error) {
      analytics.trackError(error, { context: 'batch_operations' });
      throw error;
    }
  };

  return <button onClick={performBatchOperations}>Run Batch Operations</button>;
}
```

### 2. Real-time Updates with WebSocket Fallback

```jsx
function RealTimeMarketData() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('RealTimeMarketData');
  const [data, setData] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  useEffect(() => {
    let ws = null;
    let fallbackInterval = null;

    const connectWebSocket = () => {
      try {
        ws = new WebSocket(process.env.REACT_APP_WS_ENDPOINT);
        
        ws.onopen = () => {
          setConnectionStatus('connected');
          analytics.track('websocket_connected', { endpoint: process.env.REACT_APP_WS_ENDPOINT });
        };

        ws.onmessage = (event) => {
          const marketData = JSON.parse(event.data);
          setData(marketData);
          
          analytics.trackFinancial('real_time_data_received', {
            symbolsCount: Object.keys(marketData).length,
            dataType: 'websocket'
          });
        };

        ws.onclose = () => {
          setConnectionStatus('disconnected');
          analytics.track('websocket_disconnected');
          startFallback();
        };

      } catch (error) {
        analytics.trackError(error, { context: 'websocket_connection' });
        startFallback();
      }
    };

    const startFallback = () => {
      setConnectionStatus('fallback');
      analytics.track('fallback_mode_activated', { method: 'polling' });
      
      fallbackInterval = setInterval(async () => {
        try {
          const marketData = await mcp.getMarketData(['AAPL', 'GOOGL', 'MSFT'], {
            update_frequency: 'real_time'
          });
          
          setData(marketData);
          
          analytics.trackFinancial('fallback_data_received', {
            symbolsCount: Object.keys(marketData).length,
            dataType: 'polling'
          });

        } catch (error) {
          analytics.trackError(error, { context: 'fallback_polling' });
        }
      }, 5000); // Poll every 5 seconds
    };

    connectWebSocket();

    return () => {
      if (ws) ws.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []);

  return (
    <div>
      <ConnectionStatus status={connectionStatus} />
      <MarketDataDisplay data={data} />
    </div>
  );
}
```

### 3. Error Handling and Retry Logic

```jsx
function ResilientMCPComponent() {
  const mcp = useMCPClient();
  const analytics = useAnalytics('ResilientMCPComponent');
  const [data, setData] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  const fetchWithRetry = async (fetchFunction, retryAttempt = 0) => {
    try {
      const result = await fetchFunction();
      setData(result);
      setRetryCount(0);
      
      if (retryAttempt > 0) {
        analytics.track('retry_successful', {
          retryAttempt,
          component: 'ResilientMCPComponent'
        });
      }
      
      return result;

    } catch (error) {
      analytics.trackError(error, { 
        context: 'fetch_with_retry',
        retryAttempt,
        maxRetries
      });

      if (retryAttempt < maxRetries) {
        const delay = Math.pow(2, retryAttempt) * 1000; // Exponential backoff
        
        analytics.track('retry_attempt', {
          retryAttempt: retryAttempt + 1,
          delay,
          component: 'ResilientMCPComponent'
        });

        setTimeout(() => {
          fetchWithRetry(fetchFunction, retryAttempt + 1);
        }, delay);
      } else {
        analytics.track('max_retries_exceeded', {
          component: 'ResilientMCPComponent',
          finalRetryAttempt: retryAttempt
        });
        
        setRetryCount(maxRetries);
        throw error;
      }
    }
  };

  const handleFetch = () => {
    fetchWithRetry(() => mcp.getProfile());
  };

  return (
    <div>
      <button onClick={handleFetch} disabled={retryCount >= maxRetries}>
        Fetch Data {retryCount > 0 && `(Retry ${retryCount}/${maxRetries})`}
      </button>
      {data && <DataDisplay data={data} />}
    </div>
  );
}
```

## 📊 Analytics Integration

### 1. Component Lifecycle Tracking

```jsx
function AnalyticsEnhancedComponent() {
  const analytics = useAnalytics('AnalyticsEnhancedComponent');
  const { componentRef } = analytics;

  // Component automatically tracks mount/unmount
  // Component automatically tracks visibility

  const handleInteraction = (action, data) => {
    analytics.trackInteraction(action, data);
  };

  const handleButtonClick = (buttonName) => {
    analytics.trackButtonClick(buttonName, { context: 'main_action' });
  };

  const handleFormSubmit = (formName, formData) => {
    analytics.trackForm(formName, 'submit', { fieldsCount: Object.keys(formData).length });
  };

  return (
    <div ref={componentRef}>
      <button onClick={() => handleButtonClick('primary_action')}>
        Primary Action
      </button>
      <form onSubmit={(e) => {
        e.preventDefault();
        handleFormSubmit('main_form', { field1: 'value1' });
      }}>
        <input type="text" />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
```

### 2. Performance Monitoring

```jsx
function PerformanceMonitoredComponent() {
  const analytics = useAnalytics('PerformanceMonitoredComponent');
  const performanceTracking = usePerformanceTracking('PerformanceMonitoredComponent');

  useEffect(() => {
    // Track custom performance metrics
    const measureOperation = async () => {
      const startTime = performance.now();
      
      // Perform some operation
      await someAsyncOperation();
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      performanceTracking.trackCustomPerformance('Async Operation Duration', duration, {
        operationType: 'data_processing'
      });
    };

    measureOperation();
  }, []);

  return <div>Performance Monitored Component</div>;
}
```

## 🎯 Best Practices

### 1. Error Context Integration

```jsx
// Always use the MCP client with error context
const mcp = useMCPClient(); // Automatically integrates with MCPErrorContext

// Errors are automatically tracked and displayed
try {
  await mcp.getProfile();
} catch (error) {
  // Error is automatically added to error context
  // No need to manually call addError
}
```

### 2. Analytics Integration

```jsx
// Use analytics hooks for automatic tracking
const analytics = useAnalytics('ComponentName');

// Track component-specific events
analytics.trackFinancial('portfolio_view', { portfolioId: '123' });
analytics.trackSearch('stock_search', results, { query: 'AAPL' });
analytics.trackEngagement('scroll', { direction: 'down', distance: 100 });
```

### 3. Context Enrichment

```jsx
// Always provide rich context for better analytics
const profile = await mcp.getProfile({
  include_preferences: true,
  include_portfolio_summary: true,
  user_context: 'dashboard_view',
  device_context: 'mobile'
});
```

### 4. Performance Optimization

```jsx
// Use batch operations for multiple requests
const results = await mcp.batchRequest([
  { endpoint: '/profile', data: {} },
  { endpoint: '/portfolio', data: {} }
]);

// Use real-time connections when possible
// Fall back to polling for reliability
```

## 🔍 Debugging and Monitoring

### 1. Development Console

```jsx
// All MCP requests are logged in development
// Check console for detailed request/response logs
// Analytics events are logged with 📊 emoji
// Performance metrics are logged with ⚡ emoji
// Errors are logged with ❌ emoji
```

### 2. Error Context Display

```jsx
// Use the error context to display errors
import { MCPErrorContext } from '../contexts/MCPErrorContext';

function ErrorDisplay() {
  const { errors, clearAllErrors } = useContext(MCPErrorContext);
  
  return (
    <div>
      {errors.map(error => (
        <div key={error.id}>
          {error.message} - {error.agent}
        </div>
      ))}
      <button onClick={clearAllErrors}>Clear All</button>
    </div>
  );
}
```

### 3. Analytics Dashboard

```jsx
// Export analytics data for monitoring
const analyticsData = analytics.exportAnalytics();
console.log('Analytics Summary:', analyticsData.summary);
console.log('Component Interactions:', analyticsData.interactions);
console.log('Performance Metrics:', analyticsData.performanceMetrics);
```

This integration guide provides a comprehensive approach to connecting your UI components with the enhanced MCP client service, including analytics tracking, error handling, and performance monitoring.
