import { useState, useEffect, useCallback } from 'react';
import simpleRealTimePortfolioService from '../services/simpleRealTimePortfolio';

interface Allocation {
  asset: string;
  symbol?: string;
  percentage: number;
  value: number;
  color: string;
}

interface PortfolioData {
  allocations: Allocation[];
}

interface RealTimeData {
  [key: string]: {
    price: number;
    change: number;
    changePercent: number;
    lastUpdated: string;
  };
}

interface PortfolioChange {
  change: number;
  changePercent: number;
}

interface PortfolioMessage {
  type: string;
  data: {
    portfolio: {
      totalValue: number;
      holdings: Array<{
        symbol: string;
        currentPrice: number;
        change: number;
        changePercent: number;
      }>;
      lastUpdated: string;
    };
  };
}

export const useSimpleRealTimePortfolio = (portfolioData: PortfolioData | null = null) => {
  const [realTimeData, setRealTimeData] = useState<RealTimeData>({});
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [totalValue, setTotalValue] = useState<number>(0);
  const [portfolioChange, setPortfolioChange] = useState<PortfolioChange>({ change: 0, changePercent: 0 });

  // Connect to real-time service
  useEffect(() => {
    // Start the service
    simpleRealTimePortfolioService.start();
    setIsConnected(true);

    // Subscribe to updates
    const unsubscribe = simpleRealTimePortfolioService.subscribe((message: PortfolioMessage) => {
      if (message.type === 'portfolio_update') {
        const { portfolio } = message.data;
        
        // Update real-time data for individual holdings
        if (portfolio.holdings) {
          const holdingsData: RealTimeData = {};
          portfolio.holdings.forEach((holding) => {
            holdingsData[holding.symbol] = {
              price: holding.currentPrice,
              change: holding.change,
              changePercent: holding.changePercent,
              lastUpdated: portfolio.lastUpdated
            };
          });
          setRealTimeData(holdingsData);
        }
        
        // Update total value and change
        setTotalValue(portfolio.totalValue);
        setLastUpdate(portfolio.lastUpdated);
        
        // Calculate portfolio change
        if (portfolioData && portfolioData.allocations) {
          const baseValue = portfolioData.allocations.reduce((sum: number, item: Allocation) => sum + item.value, 0);
          const change = portfolio.totalValue - baseValue;
          const changePercent = baseValue > 0 ? (change / baseValue) * 100 : 0;
          
          setPortfolioChange({
            change: change,
            changePercent: changePercent
          });
        }
      }
    });

    // Cleanup on unmount
    return () => {
      unsubscribe();
      simpleRealTimePortfolioService.stop();
      setIsConnected(false);
    };
  }, [portfolioData]);

  // Manually refresh data
  const refreshData = useCallback(() => {
    if (isConnected) {
      simpleRealTimePortfolioService.sendPortfolioUpdate();
    }
  }, [isConnected]);

  // Get real-time data for a specific symbol
  const getRealTimeData = useCallback((symbol: string) => {
    return realTimeData[symbol] || null;
  }, [realTimeData]);

  return {
    // Real-time data
    realTimeData,
    lastUpdate,
    totalValue,
    portfolioChange,
    
    // Connection status
    isConnected,
    
    // Methods
    refreshData,
    getRealTimeData,
    
    // Service
    service: simpleRealTimePortfolioService
  };
};
