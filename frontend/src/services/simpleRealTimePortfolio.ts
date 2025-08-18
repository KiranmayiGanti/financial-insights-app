// Simple Real-time Portfolio Service
// This provides basic real-time updates using setInterval for demonstration

interface MockData {
  [key: string]: {
    price: number;
    change: number;
    changePercent: number;
    lastUpdated?: string;
  };
}

interface PortfolioData {
  totalValue: number;
  holdings: Array<{
    symbol: string;
    currentPrice: number;
    change: number;
    changePercent: number;
  }>;
  lastUpdated: string;
}

interface PortfolioMessage {
  type: string;
  data: {
    portfolio: PortfolioData;
  };
}

class SimpleRealTimePortfolioService {
  private subscribers: Set<(message: PortfolioMessage) => void>;
  private isRunning: boolean;
  private updateInterval: NodeJS.Timeout | null;
  private mockData: MockData;
  private baseValues: MockData;
  private isUpdating: boolean; // Prevent recursive updates

  constructor() {
    this.subscribers = new Set();
    this.isRunning = false;
    this.updateInterval = null;
    this.isUpdating = false;
    this.mockData = {
      STOCKS: { price: 150.00, change: 2.50, changePercent: 1.69 },
      BONDS: { price: 98.50, change: -0.25, changePercent: -0.25 },
      CASH: { price: 1.00, change: 0.00, changePercent: 0.00 },
      REAL: { price: 45.75, change: 0.75, changePercent: 1.67 }
    };
    this.baseValues = { ...this.mockData };
  }

  // Start mock data updates
  start(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Starting simple real-time portfolio service');
    
    // TEMPORARILY DISABLED: Update data every 10 seconds (increased interval to reduce frequency)
    // this.updateInterval = setInterval(() => {
    //   if (!this.isUpdating) {
    //     this.generateMockUpdates();
    //   }
    // }, 10000);
    
    // Send initial data only once
    this.sendPortfolioUpdate(true);
  }

  // Stop mock data updates
  stop(): void {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    console.log('🛑 Stopping simple real-time portfolio service');
    
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    
    // Reset update flag
    this.isUpdating = false;
  }

  // Generate realistic mock updates (temporarily disabled)
  // private generateMockUpdates(): void {
  //   if (this.isUpdating) return; // Prevent concurrent updates
  //   
  //   this.isUpdating = true;
  //   
  //   try {
  //     Object.keys(this.mockData).forEach(symbol => {
  //       if (symbol === 'CASH') return; // Cash doesn't change
  //       
  //       const baseValue = this.baseValues[symbol];
  //       const volatility = this.getVolatility(symbol);
  //       
  //       // Generate random price movement
  //       const changePercent = (Math.random() - 0.5) * volatility;
  //       const newPrice = baseValue.price * (1 + changePercent / 100);
  //       const change = newPrice - baseValue.price;
  //       
  //       // Update mock data
  //       this.mockData[symbol] = {
  //         price: parseFloat(newPrice.toFixed(2)),
  //         change: parseFloat(change.toFixed(2)),
  //         changePercent: parseFloat(changePercent.toFixed(2)),
  //         lastUpdated: new Date().toISOString()
  //     };
  //   });
  //   
  //   // Send updates to subscribers
  //   this.sendPortfolioUpdate(false);
  // } finally {
  //   // Always reset the flag
  //   this.isUpdating = false;
  // }
  // }

  // Get volatility based on asset type (temporarily disabled)
  // private getVolatility(symbol: string): number {
  //   switch (symbol) {
  //     case 'STOCKS': return 1.5; // Reduced volatility
  //     case 'BONDS': return 0.3;  // Reduced volatility
  //     case 'REAL': return 1.0;   // Reduced volatility
  //     default: return 0.8;
  //   }
  // }

  // Send portfolio update
  sendPortfolioUpdate(isInitial: boolean = false): void {
    if (this.isUpdating && !isInitial) return; // Prevent recursive calls
    
    const portfolioData: PortfolioMessage = {
      type: 'portfolio_update',
      data: {
        portfolio: {
          totalValue: this.calculateTotalValue(),
          holdings: Object.entries(this.mockData).map(([symbol, data]) => ({
            symbol,
            currentPrice: data.price,
            change: data.change,
            changePercent: data.changePercent
          })),
          lastUpdated: new Date().toISOString()
        }
      }
    };
    
    this.notifySubscribers(portfolioData);
  }

  // Calculate total portfolio value
  private calculateTotalValue(): number {
    const allocations = [
      { symbol: 'STOCKS', value: 60000, basePrice: this.baseValues.STOCKS.price },
      { symbol: 'BONDS', value: 25000, basePrice: this.baseValues.BONDS.price },
      { symbol: 'CASH', value: 10000, basePrice: 1.00 },
      { symbol: 'REAL', value: 5000, basePrice: this.baseValues.REAL.price }
    ];
    
    return allocations.reduce((total, item) => {
      const currentPrice = this.mockData[item.symbol]?.price || item.basePrice;
      const shares = item.value / item.basePrice;
      return total + (shares * currentPrice);
    }, 0);
  }

  // Subscribe to updates
  subscribe(callback: (message: PortfolioMessage) => void): () => void {
    this.subscribers.add(callback);
    
    // Send initial data
    this.sendPortfolioUpdate();
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  // Notify all subscribers
  private notifySubscribers(data: PortfolioMessage): void {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Subscriber callback error:', error);
      }
    });
  }

  // Get connection status
  getStatus(): { isConnected: boolean; status: string } {
    return {
      isConnected: this.isRunning,
      status: this.isRunning ? 'connected' : 'disconnected'
    };
  }

  // Disconnect
  disconnect(): void {
    this.stop();
  }
}

// Create singleton instance
const simpleRealTimePortfolioService = new SimpleRealTimePortfolioService();

export default simpleRealTimePortfolioService;
