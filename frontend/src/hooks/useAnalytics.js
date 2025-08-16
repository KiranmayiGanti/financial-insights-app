import { useEffect, useCallback, useRef } from 'react';
import analytics, { 
  track, 
  trackComponent, 
  trackQuery, 
  trackPerformance, 
  trackError, 
  trackEngagement, 
  trackFinancial, 
  trackSearch, 
  trackNavigation, 
  trackForm, 
  trackButtonClick, 
  trackFeatureUsage, 
  trackResponsiveness, 
  trackAccessibility 
} from '../services/analytics';

export function useAnalytics(componentName = 'Unknown') {
  const componentRef = useRef(null);
  const mountTime = useRef(Date.now());

  // Track component mount
  useEffect(() => {
    const mountDuration = Date.now() - mountTime.current;
    
    try {
      trackComponent(componentName, 'mounted', {
        mountDuration,
        timestamp: new Date().toISOString()
      });

      // Track performance metric
      trackPerformance('Component Mount Time', mountDuration, {
        component: componentName,
        metricType: 'mount_time'
      });
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }

    return () => {
      // Track component unmount
      try {
        const totalLifetime = Date.now() - mountTime.current;
        trackComponent(componentName, 'unmounted', {
          totalLifetime,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.warn('Analytics tracking failed:', error);
      }
    };
  }, [componentName]); // Only run when componentName changes

  // Track component visibility
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            try {
              trackComponent(componentName, 'visible', {
                visibilityRatio: entry.intersectionRatio,
                timestamp: new Date().toISOString()
              });
            } catch (error) {
              console.warn('Analytics tracking failed:', error);
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    if (componentRef.current) {
      observer.observe(componentRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [componentName]); // Only run when componentName changes

  // Track component errors
  const handleError = useCallback((error, context = {}) => {
    trackError(error, {
      component: componentName,
      ...context
    });
  }, [componentName]);

  // Track component interactions
  const trackInteraction = useCallback((action, properties = {}) => {
    return trackComponent(componentName, action, properties);
  }, [componentName]);

  // Track user queries
  const trackUserQuery = useCallback((query, properties = {}) => {
    return trackQuery(query, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track performance metrics
  const trackComponentPerformance = useCallback((metricName, value, properties = {}) => {
    return trackPerformance(metricName, value, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track user engagement
  const trackUserEngagement = useCallback((action, properties = {}) => {
    return trackEngagement(action, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track financial interactions
  const trackFinancialInteraction = useCallback((action, properties = {}) => {
    return trackFinancial(action, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track search behavior
  const trackSearchBehavior = useCallback((query, results, properties = {}) => {
    return trackSearch(query, results, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track navigation
  const trackNavigationAction = useCallback((from, to, properties = {}) => {
    return trackNavigation(from, to, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track form interactions
  const trackFormInteraction = useCallback((formName, action, properties = {}) => {
    return trackForm(formName, action, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track button clicks
  const trackButtonInteraction = useCallback((buttonName, properties = {}) => {
    return trackButtonClick(buttonName, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track feature usage
  const trackFeatureUsageAction = useCallback((featureName, properties = {}) => {
    return trackFeatureUsage(featureName, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track responsiveness
  const trackResponsivenessAction = useCallback((breakpoint, properties = {}) => {
    return trackResponsiveness(breakpoint, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track accessibility
  const trackAccessibilityAction = useCallback((action, properties = {}) => {
    return trackAccessibility(action, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Track scroll behavior
  const trackScroll = useCallback((direction, distance, properties = {}) => {
    return trackEngagement('scroll', {
      component: componentName,
      direction,
      distance,
      ...properties
    });
  }, [componentName]);

  // Track hover behavior
  const trackHover = useCallback((element, duration, properties = {}) => {
    return trackEngagement('hover', {
      component: componentName,
      element,
      duration,
      ...properties
    });
  }, [componentName]);

  // Track focus behavior
  const trackFocus = useCallback((element, properties = {}) => {
    return trackEngagement('focus', {
      component: componentName,
      element,
      ...properties
    });
  }, [componentName]);

  // Track click behavior
  const trackClick = useCallback((element, properties = {}) => {
    return trackEngagement('click', {
      component: componentName,
      element,
      ...properties
    });
  }, [componentName]);

  // Track view time
  const trackViewTime = useCallback((duration, properties = {}) => {
    return trackEngagement('view', {
      component: componentName,
      duration,
      ...properties
    });
  }, [componentName]);

  // Track custom event
  const trackCustomEvent = useCallback((eventName, properties = {}) => {
    return track(eventName, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  // Get analytics summary for this component
  const getComponentAnalytics = useCallback(() => {
    const summary = analytics.getAnalyticsSummary();
    const componentInteractions = analytics.interactions.filter(
      interaction => interaction.properties.component === componentName
    );
    
    return {
      ...summary,
      componentInteractions: componentInteractions.length,
      componentName
    };
  }, [componentName]);

  // Export component analytics
  const exportComponentAnalytics = useCallback(() => {
    const allData = analytics.exportAnalytics();
    const componentData = {
      ...allData,
      componentInteractions: analytics.interactions.filter(
        interaction => interaction.properties.component === componentName
      ),
      componentName
    };
    
    return componentData;
  }, [componentName]);

  return {
    // Ref for tracking visibility
    componentRef,
    
    // Core tracking functions
    track,
    trackComponent: trackInteraction,
    trackQuery: trackUserQuery,
    trackPerformance: trackComponentPerformance,
    trackError: handleError,
    trackEngagement: trackUserEngagement,
    trackFinancial: trackFinancialInteraction,
    trackSearch: trackSearchBehavior,
    trackNavigation: trackNavigationAction,
    trackForm: trackFormInteraction,
    trackButtonClick: trackButtonInteraction,
    trackFeatureUsage: trackFeatureUsageAction,
    trackResponsiveness: trackResponsivenessAction,
    trackAccessibility: trackAccessibilityAction,
    
    // Specific tracking functions
    trackScroll,
    trackHover,
    trackFocus,
    trackClick,
    trackViewTime,
    trackCustomEvent,
    
    // Analytics utilities
    getComponentAnalytics,
    exportComponentAnalytics,
    
    // Analytics service access
    analytics,
    
    // Component info
    componentName,
    mountTime: mountTime.current
  };
}

// Hook for tracking page views
export function usePageTracking(pageName = null) {
  useEffect(() => {
    analytics.trackPageView(pageName);
  }, [pageName]);
}

// Hook for tracking performance
export function usePerformanceTracking(componentName = 'Unknown') {
  const startTime = useRef(Date.now());

  useEffect(() => {
    const endTime = Date.now();
    const renderTime = endTime - startTime.current;
    
    trackPerformance('Render Time', renderTime, {
      component: componentName,
      metricType: 'render_time'
    });
  }, [componentName]); // Add missing dependency array

  const trackCustomPerformance = useCallback((metricName, value, properties = {}) => {
    return trackPerformance(metricName, value, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  return { trackCustomPerformance };
}

// Hook for tracking user interactions
export function useInteractionTracking(componentName = 'Unknown') {
  const trackInteraction = useCallback((action, properties = {}) => {
    return trackComponent(componentName, action, properties);
  }, [componentName]);

  const trackButtonClick = useCallback((buttonName, properties = {}) => {
    return trackButtonClick(buttonName, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  const trackFormSubmit = useCallback((formName, properties = {}) => {
    return trackForm(formName, 'submit', {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  const trackFormChange = useCallback((formName, field, properties = {}) => {
    return trackForm(formName, 'change', {
      component: componentName,
      field,
      ...properties
    });
  }, [componentName]);

  return {
    trackInteraction,
    trackButtonClick,
    trackFormSubmit,
    trackFormChange
  };
}

// Hook for tracking financial data
export function useFinancialTracking(componentName = 'Unknown') {
  const trackPortfolioView = useCallback((portfolioId, properties = {}) => {
    return trackFinancial('portfolio_view', {
      component: componentName,
      portfolioId,
      ...properties
    });
  }, [componentName]);

  const trackStockSearch = useCallback((query, results, properties = {}) => {
    return trackFinancial('stock_search', {
      component: componentName,
      query,
      resultsCount: results?.length || 0,
      ...properties
    });
  }, [componentName]);

  const trackRiskAssessment = useCallback((assessmentType, properties = {}) => {
    return trackFinancial('risk_assessment', {
      component: componentName,
      assessmentType,
      ...properties
    });
  }, [componentName]);

  const trackNewsRead = useCallback((newsId, category, properties = {}) => {
    return trackFinancial('news_read', {
      component: componentName,
      newsId,
      category,
      ...properties
    });
  }, [componentName]);

  const trackChartView = useCallback((chartType, properties = {}) => {
    return trackFinancial('chart_view', {
      component: componentName,
      chartType,
      ...properties
    });
  }, [componentName]);

  return {
    trackPortfolioView,
    trackStockSearch,
    trackRiskAssessment,
    trackNewsRead,
    trackChartView
  };
}

// Hook for tracking search behavior
export function useSearchTracking(componentName = 'Unknown') {
  const trackSearchQuery = useCallback((query, properties = {}) => {
    return trackSearch(query, null, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  const trackSearchResults = useCallback((query, results, properties = {}) => {
    return trackSearch(query, results, {
      component: componentName,
      ...properties
    });
  }, [componentName]);

  const trackSearchFilter = useCallback((filterType, filterValue, properties = {}) => {
    return trackSearch('filter_applied', null, {
      component: componentName,
      filterType,
      filterValue,
      ...properties
    });
  }, [componentName]);

  const trackSearchSort = useCallback((sortBy, sortOrder, properties = {}) => {
    return trackSearch('sort_applied', null, {
      component: componentName,
      sortBy,
      sortOrder,
      ...properties
    });
  }, [componentName]);

  return {
    trackSearchQuery,
    trackSearchResults,
    trackSearchFilter,
    trackSearchSort
  };
}

export default useAnalytics;
