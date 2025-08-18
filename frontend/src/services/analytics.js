// Analytics Service for comprehensive tracking and monitoring
class AnalyticsService {
  constructor() {
    this.isEnabled = true;
    this.pageViews = [];
    this.interactions = [];
    this.errors = [];
    this.performance = [];
    this.customEvents = [];
    this.providers = new Set();
    
    // Safe timestamp generation to prevent conflicts
    this.getTimestamp = () => {
      try {
        return Date.now();
      } catch (error) {
        console.warn('Date.now() failed, using fallback:', error);
        return new Date().getTime();
      }
    };
    
    this.getISOTimestamp = () => {
      try {
        return new Date().toISOString();
      } catch (error) {
        console.warn('Date.toISOString() failed, using fallback:', error);
        return new Date(this.getTimestamp()).toISOString();
      }
    };
    
    // Now that methods are defined, generate IDs
    this.sessionId = this.generateSessionId();
    this.userId = this.getUserId();
    
    // Initialize analytics
    this.initializeAnalytics();
    
    // Track session start
    this.track('Session Started', {
      sessionId: this.sessionId,
      userId: this.userId,
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      timestamp: this.getISOTimestamp()
    });
  }

  // Generate unique session ID
  generateSessionId() {
    try {
      return 'session_' + this.getTimestamp() + '_' + Math.random().toString(36).substr(2, 9);
    } catch (error) {
      console.warn('Failed to generate session ID with getTimestamp, using fallback:', error);
      return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
  }

  // Get user ID from localStorage or generate one
  getUserId() {
    try {
      let userId = localStorage.getItem('analytics_user_id');
      if (!userId) {
        userId = 'user_' + this.getTimestamp() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('analytics_user_id', userId);
      }
      return userId;
    } catch (error) {
      console.warn('Failed to get user ID with getTimestamp, using fallback:', error);
      let userId = localStorage.getItem('analytics_user_id');
      if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('analytics_user_id', userId);
      }
      return userId;
    }
  }

  // Get session ID
  getSessionId() {
    return this.sessionId;
  }

  // Initialize analytics providers
  initializeAnalytics() {
    if (!this.isEnabled) return;

    // Initialize Google Analytics if available
    if (window.gtag) {
      window.gtag('config', import.meta.env?.VITE_GA_MEASUREMENT_ID, {
        page_title: document.title,
        page_location: window.location.href,
        custom_map: {
          'custom_parameter_1': 'session_id',
          'custom_parameter_2': 'user_id'
        }
      });
      this.providers.add('Google Analytics');
    }

    // Initialize Mixpanel if available
    if (window.mixpanel) {
      window.mixpanel.identify(this.userId);
      window.mixpanel.track('Session Started');
      this.providers.add('Mixpanel');
    }

    // Initialize Amplitude if available
    if (window.amplitude) {
      window.amplitude.getInstance().setUserId(this.userId);
      window.amplitude.getInstance().logEvent('Session Started');
      this.providers.add('Amplitude');
    }

    // Track page view
    this.trackPageView();
  }

  // Track page view
  trackPageView(page = null) {
    const pageData = {
      page: page || window.location.pathname,
      title: document.title,
      url: window.location.href,
      referrer: document.referrer,
      timestamp: this.getISOTimestamp(),
      sessionId: this.sessionId,
      userId: this.userId
    };

    this.pageViews.push(pageData);

    // Send to analytics providers
    this.sendToProviders('Page View', pageData);

    // Track in console for development
    if (import.meta.env?.MODE === 'development') {
      console.log('📊 Page View:', pageData);
    }
  }

  // Track user interactions
  track(eventName, properties = {}) {
    if (!this.isEnabled) return;

    const eventData = {
      event: eventName,
      properties: {
        ...properties,
        sessionId: this.sessionId,
        userId: this.userId,
        timestamp: this.getISOTimestamp(),
        page: window.location.pathname,
        userAgent: navigator.userAgent
      }
    };

    this.interactions.push(eventData);

    // Send to analytics providers
    this.sendToProviders(eventName, eventData.properties);

    // Track in console for development
    if (import.meta.env?.MODE === 'development') {
      console.log('📊 Event:', eventData);
    }

    return eventData;
  }

  // Track component interactions
  trackComponent(componentName, action, properties = {}) {
    return this.track('Component Interaction', {
      component: componentName,
      action: action,
      ...properties
    });
  }

  // Track user queries and interactions
  trackQuery(query, properties = {}) {
    return this.track('User Query', {
      query: query,
      queryLength: query.length,
      queryType: this.categorizeQuery(query),
      ...properties
    });
  }

  // Track performance metrics
  trackPerformance(metricName, value, properties = {}) {
    const metricData = {
      metric: metricName,
      value: value,
      timestamp: this.getISOTimestamp(),
      ...properties
    };

    this.performance.push(metricData);

    // Send to analytics providers
    this.sendToProviders('Performance Metric', metricData);

    // Track in console for development
    if (import.meta.env?.MODE === 'development') {
      console.log('⚡ Performance:', metricData);
    }

    return metricData;
  }

  // Track errors
  trackError(error, context = {}) {
    const errorData = {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context: {
        ...context,
        page: window.location.pathname,
        timestamp: this.getISOTimestamp()
      }
    };

    this.errors.push(errorData);

    // Send to analytics providers
    this.sendToProviders('Error', errorData);

    // Track in console for development
    if (import.meta.env?.MODE === 'development') {
      console.error('❌ Error:', errorData);
    }

    return errorData;
  }

  // Track user engagement
  trackEngagement(action, properties = {}) {
    return this.track('User Engagement', {
      action: action,
      engagementType: this.categorizeEngagement(action),
      ...properties
    });
  }

  // Track financial interactions
  trackFinancial(action, properties = {}) {
    return this.track('Financial Interaction', {
      action: action,
      category: this.categorizeFinancialAction(action),
      ...properties
    });
  }

  // Track search behavior
  trackSearch(query, results, properties = {}) {
    return this.track('Search', {
      query: query,
      resultsCount: results?.length || 0,
      hasResults: (results?.length || 0) > 0,
      ...properties
    });
  }

  // Track navigation
  trackNavigation(from, to, properties = {}) {
    return this.track('Navigation', {
      from: from,
      to: to,
      navigationType: 'route_change',
      ...properties
    });
  }

  // Track form interactions
  trackForm(formName, action, properties = {}) {
    return this.track('Form Interaction', {
      form: formName,
      action: action,
      formType: this.categorizeForm(formName),
      ...properties
    });
  }

  // Track button clicks
  trackButtonClick(buttonName, properties = {}) {
    return this.track('Button Click', {
      button: buttonName,
      action: 'click',
      ...properties
    });
  }

  // Track feature usage
  trackFeatureUsage(featureName, properties = {}) {
    return this.track('Feature Usage', {
      feature: featureName,
      action: 'used',
      ...properties
    });
  }

  // Track mobile responsiveness
  trackResponsiveness(breakpoint, properties = {}) {
    return this.track('Responsiveness', {
      breakpoint: breakpoint,
      deviceType: this.getDeviceType(),
      orientation: this.getOrientation(),
      ...properties
    });
  }

  // Track accessibility interactions
  trackAccessibility(action, properties = {}) {
    return this.track('Accessibility', {
      action: action,
      accessibilityType: this.categorizeAccessibility(action),
      ...properties
    });
  }

  // Send data to analytics providers
  sendToProviders(eventName, properties) {
    // Google Analytics
    if (window.gtag) {
      window.gtag('event', eventName, {
        custom_parameter_1: this.sessionId,
        custom_parameter_2: this.userId,
        ...properties
      });
    }

    // Mixpanel
    if (window.mixpanel) {
      window.mixpanel.track(eventName, properties);
    }

    // Amplitude
    if (window.amplitude) {
      window.amplitude.getInstance().logEvent(eventName, properties);
    }

    // Custom analytics endpoint - temporarily disabled for frontend testing
    // this.sendToCustomEndpoint(eventName, properties);
  }

  // Send to custom analytics endpoint
  async sendToCustomEndpoint(eventName, properties) {
    try {
      const response = await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event: eventName,
          properties: properties,
          sessionId: this.sessionId,
          userId: this.userId,
          timestamp: this.getISOTimestamp()
        })
      });

      if (!response.ok) {
        throw new Error(`Analytics endpoint error: ${response.status}`);
      }
    } catch (error) {
      console.warn('Failed to send analytics to custom endpoint:', error);
    }
  }

  // Categorize queries for better analytics
  categorizeQuery(query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('stock') || lowerQuery.includes('price') || lowerQuery.includes('market')) {
      return 'market_data';
    } else if (lowerQuery.includes('portfolio') || lowerQuery.includes('investment') || lowerQuery.includes('allocation')) {
      return 'portfolio';
    } else if (lowerQuery.includes('risk') || lowerQuery.includes('volatility') || lowerQuery.includes('assessment')) {
      return 'risk_analysis';
    } else if (lowerQuery.includes('news') || lowerQuery.includes('sentiment') || lowerQuery.includes('trend')) {
      return 'news_sentiment';
    } else if (lowerQuery.includes('etf') || lowerQuery.includes('fund') || lowerQuery.includes('index')) {
      return 'funds_etfs';
    } else {
      return 'general';
    }
  }

  // Categorize engagement actions
  categorizeEngagement(action) {
    const engagementTypes = {
      'click': 'interaction',
      'scroll': 'navigation',
      'hover': 'exploration',
      'focus': 'accessibility',
      'submit': 'completion',
      'view': 'consumption'
    };
    
    return engagementTypes[action] || 'other';
  }

  // Categorize financial actions
  categorizeFinancialAction(action) {
    const financialCategories = {
      'portfolio_view': 'portfolio',
      'stock_search': 'research',
      'risk_assessment': 'analysis',
      'news_read': 'information',
      'chart_view': 'visualization',
      'comparison': 'analysis'
    };
    
    return financialCategories[action] || 'general';
  }

  // Categorize forms
  categorizeForm(formName) {
    const formTypes = {
      'search': 'search',
      'contact': 'communication',
      'feedback': 'feedback',
      'settings': 'preferences',
      'portfolio': 'financial',
      'authentication': 'security'
    };
    
    return formTypes[formName] || 'other';
  }

  // Categorize accessibility actions
  categorizeAccessibility(action) {
    const accessibilityTypes = {
      'keyboard_navigation': 'navigation',
      'screen_reader': 'assistive_technology',
      'high_contrast': 'visual',
      'font_size': 'visual',
      'focus_management': 'navigation'
    };
    
    return accessibilityTypes[action] || 'other';
  }

  // Get device type
  getDeviceType() {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (/mobile|android|iphone|ipad|phone/i.test(userAgent)) {
      return 'mobile';
    } else if (/tablet|ipad/i.test(userAgent)) {
      return 'tablet';
    } else {
      return 'desktop';
    }
  }

  // Get device orientation
  getOrientation() {
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }

  // Get analytics summary
  getAnalyticsSummary() {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      pageViews: this.pageViews.length,
      interactions: this.interactions.length,
      performanceMetrics: this.performance.length,
      errorLogs: this.errors.length,
      sessionDuration: this.getSessionDuration(),
      timestamp: this.getISOTimestamp()
    };
  }

  // Get session duration
  getSessionDuration() {
    if (this.pageViews.length === 0) return 0;
    
    const startTime = new Date(this.pageViews[0].timestamp);
    const currentTime = new Date();
    return Math.floor((currentTime - startTime) / 1000); // in seconds
  }

  // Export analytics data
  exportAnalytics() {
    return {
      summary: this.getAnalyticsSummary(),
      pageViews: this.pageViews,
      interactions: this.interactions,
      performanceMetrics: this.performance,
      errorLogs: this.errors
    };
  }

  // Clear analytics data
  clearAnalytics() {
    this.pageViews = [];
    this.interactions = [];
    this.performance = [];
    this.errors = [];
  }

  // Enable/disable analytics
  setEnabled(enabled) {
    this.isEnabled = enabled;
    
    if (enabled) {
      this.track('Analytics Enabled');
    } else {
      this.track('Analytics Disabled');
    }
  }

  // Get analytics status
  getStatus() {
    return {
      enabled: this.isEnabled,
      sessionId: this.sessionId,
      userId: this.userId,
      providers: {
        googleAnalytics: !!window.gtag,
        mixpanel: !!window.mixpanel,
        amplitude: !!window.amplitude
      }
    };
  }
}

// Create singleton instance
let analytics = null;

// Initialize analytics service when DOM is ready
function initializeAnalytics() {
  if (typeof window !== 'undefined' && document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      analytics = new AnalyticsService();
    });
  } else if (typeof window !== 'undefined' && document.readyState === 'complete') {
    analytics = new AnalyticsService();
  } else {
    // Fallback for immediate initialization
    analytics = new AnalyticsService();
  }
}

// Initialize immediately
initializeAnalytics();

// Export the analytics service
export default analytics;

// Export individual tracking functions for convenience
export const track = (eventName, properties) => {
  if (analytics && typeof analytics.track === 'function') {
    analytics.track(eventName, properties);
  }
};
export const trackComponent = (componentName, action, properties) => {
  if (analytics && typeof analytics.trackComponent === 'function') {
    analytics.trackComponent(componentName, action, properties);
  }
};
export const trackQuery = (query, properties) => {
  if (analytics && typeof analytics.trackQuery === 'function') {
    analytics.trackQuery(query, properties);
  }
};
export const trackPerformance = (metricName, value, properties) => {
  if (analytics && typeof analytics.trackPerformance === 'function') {
    analytics.trackPerformance(metricName, value, properties);
  }
};
export const trackError = (error, context) => {
  if (analytics && typeof analytics.trackError === 'function') {
    analytics.trackError(error, context);
  }
};
export const trackEngagement = (action, properties) => {
  if (analytics && typeof analytics.trackEngagement === 'function') {
    analytics.trackEngagement(action, properties);
  }
};
export const trackFinancial = (action, properties) => {
  if (analytics && typeof analytics.trackFinancial === 'function') {
    analytics.trackFinancial(action, properties);
  }
};
export const trackSearch = (query, results, properties) => {
  if (analytics && typeof analytics.trackSearch === 'function') {
    analytics.trackSearch(query, results, properties);
  }
};
export const trackNavigation = (from, to, properties) => {
  if (analytics && typeof analytics.trackNavigation === 'function') {
    analytics.trackNavigation(from, to, properties);
  }
};
export const trackForm = (formName, action, properties) => {
  if (analytics && typeof analytics.trackForm === 'function') {
    analytics.trackForm(formName, action, properties);
  }
};
export const trackButtonClick = (buttonName, properties) => {
  if (analytics && typeof analytics.trackButtonClick === 'function') {
    analytics.trackButtonClick(buttonName, properties);
  }
};
export const trackFeatureUsage = (featureName, properties) => {
  if (analytics && typeof analytics.trackFeatureUsage === 'function') {
    analytics.trackFeatureUsage(featureName, properties);
  }
};
export const trackResponsiveness = (breakpoint, properties) => {
  if (analytics && typeof analytics.trackResponsiveness === 'function') {
    analytics.trackResponsiveness(breakpoint, properties);
  }
};
export const trackAccessibility = (action, properties) => {
  if (analytics && typeof analytics.trackAccessibility === 'function') {
    analytics.trackAccessibility(action, properties);
  }
};
