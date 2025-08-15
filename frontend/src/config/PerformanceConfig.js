import React, { Suspense, useRef, useMemo } from 'react';
import { CircularProgress, Box } from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useWindowSize } from '../hooks/useWindowSize';

// Performance configuration constants
export const PERF_CONFIG = {
  // Data fetching
  SWR: {
    default: {
      refreshInterval: 30000,
      revalidateOnFocus: false,
      dedupingInterval: 15000,
      focusThrottleInterval: 30000,
      errorRetryInterval: 10000,
      errorRetryCount: 3
    },
    critical: {
      refreshInterval: 10000,
      dedupingInterval: 5000
    },
    marketData: {
      refreshInterval: 5000,
      dedupingInterval: 2000,
      errorRetryCount: 5
    },
    portfolio: {
      refreshInterval: 15000,
      dedupingInterval: 10000,
      errorRetryCount: 2
    }
  },

  // Virtualization
  VIRTUALIZATION: {
    newsFeed: {
      windowSize: 10,
      itemSize: 120,
      overscan: 5
    },
    holdingsList: {
      windowSize: 15,
      itemSize: 60,
      overscan: 10
    },
    marketData: {
      windowSize: 20,
      itemSize: 80,
      overscan: 8
    },
    transactions: {
      windowSize: 25,
      itemSize: 50,
      overscan: 12
    }
  },

  // Code splitting
  LAZY_LOAD: {
    charts: () => import('../components/Charts'),
    complexVisualizations: () => import('../components/Visualizations'),
    advancedAnalytics: () => import('../components/AdvancedAnalytics'),
    portfolioOptimizer: () => import('../components/PortfolioOptimizer'),
    riskAssessment: () => import('../components/RiskAssessment')
  },

  // Animation
  WILL_CHANGE: ['transform', 'opacity'],
  
  // Debounce and throttle
  DEBOUNCE: {
    search: 300,
    resize: 150,
    scroll: 100
  },
  
  // Throttle
  THROTTLE: {
    scroll: 16, // 60fps
    resize: 100,
    api: 1000
  },

  // Cache
  CACHE: {
    localStorage: {
      portfolio: 300000, // 5 minutes
      marketData: 60000,  // 1 minute
      userPreferences: 3600000 // 1 hour
    },
    memory: {
      maxSize: 100,
      ttl: 300000 // 5 minutes
    }
  },

  // Bundle splitting
  BUNDLE_SPLITS: {
    vendor: ['react', 'react-dom'],
    ui: ['@mui/material', '@mui/icons-material'],
    charts: ['recharts', 'd3'],
    utils: ['lodash', 'date-fns']
  }
};

// Optimized News Feed with virtualization
export const OptimizedNewsFeed = React.memo(function NewsFeed({ 
  items, 
  onItemClick,
  showSentiment = true,
  maxHeight = 400 
}) {
  const { height: windowHeight } = useWindowSize();
  const scrollRef = useRef();
  
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    estimateSize: () => PERF_CONFIG.VIRTUALIZATION.newsFeed.itemSize,
    overscan: PERF_CONFIG.VIRTUALIZATION.newsFeed.overscan,
    getScrollElement: () => scrollRef.current,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  // Memoize virtual items to prevent unnecessary re-renders
  const virtualRows = useMemo(() => virtualItems, [virtualItems]);

  return (
    <Box 
      ref={scrollRef} 
      sx={{ 
        height: Math.min(maxHeight, windowHeight * 0.6), 
        overflow: 'auto',
        '&::-webkit-scrollbar': {
          width: '8px'
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent'
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '4px'
        }
      }}
    >
      <div
        style={{
          height: totalSize,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualRows.map(virtualRow => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: virtualRow.size,
              transform: `translateY(${virtualRow.start}px)`,
              willChange: PERF_CONFIG.WILL_CHANGE.join(', ')
            }}
          >
            <NewsCard 
              item={items[virtualRow.index]} 
              onClick={onItemClick}
              showSentiment={showSentiment}
            />
          </div>
        ))}
      </div>
    </Box>
  );
});

// Optimized Holdings List with virtualization
export const OptimizedHoldingsList = React.memo(function HoldingsList({ 
  holdings, 
  onHoldingClick,
  showPerformance = true 
}) {
  const scrollRef = useRef();
  
  const rowVirtualizer = useVirtualizer({
    count: holdings.length,
    estimateSize: () => PERF_CONFIG.VIRTUALIZATION.holdingsList.itemSize,
    overscan: PERF_CONFIG.VIRTUALIZATION.holdingsList.overscan,
    getScrollElement: () => scrollRef.current,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  return (
    <Box 
      ref={scrollRef} 
      sx={{ 
        height: 400, 
        overflow: 'auto',
        '&::-webkit-scrollbar': {
          width: '6px'
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent'
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '3px'
        }
      }}
    >
      <div
        style={{
          height: totalSize,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map(virtualRow => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: virtualRow.size,
              transform: `translateY(${virtualRow.start}px)`,
              willChange: PERF_CONFIG.WILL_CHANGE.join(', ')
            }}
          >
            <HoldingCard 
              holding={holdings[virtualRow.index]} 
              onClick={onHoldingClick}
              showPerformance={showPerformance}
            />
          </div>
        ))}
      </div>
    </Box>
  );
});

// Optimized Market Data Grid
export const OptimizedMarketDataGrid = React.memo(function MarketDataGrid({ 
  marketData, 
  columns = 4,
  onItemClick 
}) {
  const { width: windowWidth } = useWindowSize();
  
  // Responsive grid layout
  const gridConfig = useMemo(() => {
    if (windowWidth < 600) return { columns: 1, itemSize: 200 };
    if (windowWidth < 960) return { columns: 2, itemSize: 180 };
    if (windowWidth < 1280) return { columns: 3, itemSize: 160 };
    return { columns: columns, itemSize: 140 };
  }, [windowWidth, columns]);

  const virtualizer = useVirtualizer({
    count: Math.ceil(marketData.length / gridConfig.columns),
    estimateSize: () => gridConfig.itemSize,
    overscan: 5,
  });

  return (
    <Box sx={{ height: 600, overflow: 'auto' }}>
      <div
        style={{
          height: virtualizer.getTotalSize(),
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map(virtualRow => {
          const startIndex = virtualRow.index * gridConfig.columns;
          const rowItems = marketData.slice(startIndex, startIndex + gridConfig.columns);
          
          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: virtualRow.size,
                transform: `translateY(${virtualRow.start}px)`,
                willChange: PERF_CONFIG.WILL_CHANGE.join(', ')
              }}
            >
              <Box sx={{ 
                display: 'grid', 
                gridTemplateColumns: `repeat(${gridConfig.columns}, 1fr)`,
                gap: 2,
                p: 1
              }}>
                {rowItems.map((item, index) => (
                  <MarketDataCard 
                    key={startIndex + index}
                    item={item} 
                    onClick={onItemClick}
                  />
                ))}
              </Box>
            </div>
          );
        })}
      </div>
    </Box>
  );
});

// Lazy-loaded components with Suspense
export function LazyCharts({ data, fallback = <CircularProgress /> }) {
  const Chart = React.lazy(PERF_CONFIG.LAZY_LOAD.charts);
  
  return (
    <Suspense fallback={fallback}>
      <Chart data={data} />
    </Suspense>
  );
}

export function LazyVisualizations({ data, fallback = <CircularProgress /> }) {
  const Visualization = React.lazy(PERF_CONFIG.LAZY_LOAD.complexVisualizations);
  
  return (
    <Suspense fallback={fallback}>
      <Visualization data={data} />
    </Suspense>
  );
}

export function LazyAdvancedAnalytics({ data, fallback = <CircularProgress /> }) {
  const Analytics = React.lazy(PERF_CONFIG.LAZY_LOAD.advancedAnalytics);
  
  return (
    <Suspense fallback={fallback}>
      <Analytics data={data} />
    </Suspense>
  );
}

export function LazyPortfolioOptimizer({ data, fallback = <CircularProgress /> }) {
  const Optimizer = React.lazy(PERF_CONFIG.LAZY_LOAD.portfolioOptimizer);
  
  return (
    <Suspense fallback={fallback}>
      <Optimizer data={data} />
    </Suspense>
  );
}

export function LazyRiskAssessment({ data, fallback = <CircularProgress /> }) {
  const RiskAssessment = React.lazy(PERF_CONFIG.LAZY_LOAD.riskAssessment);
  
  return (
    <Suspense fallback={fallback}>
      <RiskAssessment data={data} />
    </Suspense>
  );
}

// Usage examples in components
export function PortfolioAllocation() {
  const { data } = useSWR(
    '/mcp/portfolio', 
    fetcher, 
    PERF_CONFIG.SWR.portfolio
  );

  const Chart = React.lazy(PERF_CONFIG.LAZY_LOAD.charts);

  return (
    <Suspense fallback={<CircularProgress />}>
      <Chart data={data} />
    </Suspense>
  );
}

export function MarketDataDashboard() {
  const { data } = useSWR(
    '/mcp/market-data', 
    fetcher, 
    PERF_CONFIG.SWR.marketData
  );

  return (
    <Box>
      <LazyCharts data={data} />
      <LazyVisualizations data={data} />
    </Box>
  );
}

// Performance monitoring utilities
export const PerformanceMonitor = {
  // Measure component render time
  measureRender: (componentName, callback) => {
    const start = performance.now();
    const result = callback();
    const end = performance.now();
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} render time: ${(end - start).toFixed(2)}ms`);
    }
    
    return result;
  },

  // Measure API response time
  measureAPI: async (apiCall, name) => {
    const start = performance.now();
    try {
      const result = await apiCall();
      const end = performance.now();
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`${name} API time: ${(end - start).toFixed(2)}ms`);
      }
      
      return result;
    } catch (error) {
      const end = performance.now();
      console.error(`${name} API failed after ${(end - start).toFixed(2)}ms:`, error);
      throw error;
    }
  },

  // Memory usage monitoring
  getMemoryUsage: () => {
    if ('memory' in performance) {
      const memory = performance.memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1048576 * 100) / 100,
        total: Math.round(memory.totalJSHeapSize / 1048576 * 100) / 100,
        limit: Math.round(memory.jsHeapSizeLimit / 1048576 * 100) / 100
      };
    }
    return null;
  }
};

// Debounce utility
export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Throttle utility
export function useThrottle(value, delay) {
  const [throttledValue, setThrottledValue] = React.useState(value);
  const lastExecuted = React.useRef(Date.now());

  React.useEffect(() => {
    const handler = setTimeout(() => {
      const now = Date.now();
      if (now - lastExecuted.current >= delay) {
        setThrottledValue(value);
        lastExecuted.current = now;
      }
    }, delay - (Date.now() - lastExecuted.current));

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return throttledValue;
}

// Intersection Observer for lazy loading
export function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const [ref, setRef] = React.useState(null);

  React.useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(ref);

    return () => {
      observer.disconnect();
    };
  }, [ref, options]);

  return [setRef, isIntersecting];
}

// Export all utilities
export default {
  PERF_CONFIG,
  OptimizedNewsFeed,
  OptimizedHoldingsList,
  OptimizedMarketDataGrid,
  LazyCharts,
  LazyVisualizations,
  LazyAdvancedAnalytics,
  LazyPortfolioOptimizer,
  LazyRiskAssessment,
  PerformanceMonitor,
  useDebounce,
  useThrottle,
  useIntersectionObserver
};
