// Mock Real-time Data Service for Development
// This simulates live portfolio updates when WebSocket backend is not available

class MockRealTimeDataService {
  constructor() {
    this.subscribers = new Set();
    this.isRunning = false;
    this.updateInterval = null;
    this.mockData = {
      STOCKS: { price: 150.00, change: 2.50, changePercent: 1.69, volume: 1000000 },
      BONDS: { price: 98.50, change: -0.25, changePercent: -0.25, volume: 500000 },
      CASH: { price: 1.00, change: 0.00, changePercent: 0.00, volume: 0 },
      REAL: { price: 45.75, change: 0.75, changePercent: 1.67, volume: 250000 }
    };
    this.baseValues = { ...this.mockData };
  }

  // Start mock data updates
  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('🚀 Starting mock real-time data service');
    
    // Update data every 3 seconds
    this.updateInterval = setInterval(() => {
      this.generateMockUpdates();
    }, 3000);
    
    // Send initial data
    this.sendPortfolioUpdate();
  }

  // Stop mock data updates
  stop() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    console.log('🛑 Stopping mock real-time data service');
    
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Generate realistic mock updates
  generateMockUpdates() {
    Object.keys(this.mockData).forEach(symbol => {
      if (symbol === 'CASH') return; // Cash doesn't change
      
      const baseValue = this.baseValues[symbol];
      const volatility = this.getVolatility(symbol);
      
      // Generate random price movement
      const changePercent = (Math.random() - 0.5) * volatility;
      const newPrice = baseValue.price * (1 + changePercent / 100);
      const change = newPrice - baseValue.price;
      
      // Update mock data
      this.mockData[symbol] = {
        price: parseFloat(newPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        volume: Math.floor(baseValue.volume * (0.8 + Math.random() * 0.4)),
        lastUpdated: new Date().toISOString()
      };
    });
    
    // Send updates to subscribers
    this.sendPortfolioUpdate();
    this.sendPriceUpdates();
  }

  // Get volatility based on asset type
  getVolatility(symbol) {
    switch (symbol) {
      case 'STOCKS': return 2.0; // Higher volatility
      case 'BONDS': return 0.5;  // Lower volatility
      case 'REAL': return 1.5;   // Medium volatility
      default: return 1.0;
    }
  }

  // Send portfolio update
  sendPortfolioUpdate() {
    const portfolioData = {
      type: 'portfolio_update',
      portfolio: {
        totalValue: this.calculateTotalValue(),
        holdings: Object.entries(this.mockData).map(([symbol, data]) => ({
          symbol,
          currentPrice: data.price,
          change: data.change,
          changePercent: data.changePercent,
          volume: data.volume
        })),
        lastUpdated: new Date().toISOString()
      }
    };
    
    this.notifySubscribers(portfolioData);
  }

  // Send price updates
  sendPriceUpdates() {
    const priceData = {
      type: 'price_update',
      prices: this.mockData,
      timestamp: new Date().toISOString()
    };
    
    this.notifySubscribers(priceData);
  }

  // Calculate total portfolio value
  calculateTotalValue() {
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
  subscribe(callback) {
    this.subscribers.add(callback);
    
    // Send initial connection status
    callback({ type: 'connection', status: 'connected' });
    
    // Send initial data
    this.sendPortfolioUpdate();
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  // Notify all subscribers
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Mock subscriber callback error:', error);
      }
    });
  }

  // Simulate connection
  connect() {
    console.log('🔌 Mock WebSocket connection established');
    this.start();
  }

  // Simulate disconnection
  disconnect() {
    console.log('🔌 Mock WebSocket connection closed');
    this.stop();
  }

  // Get connection status
  getStatus() {
    return {
      isConnected: this.isRunning,
      status: this.isRunning ? 'connected' : 'disconnected',
      reconnectAttempts: 0
    };
  }

  // Request portfolio update
  requestPortfolioUpdate(symbols = []) {
    console.log('📊 Mock portfolio update requested for:', symbols);
    this.sendPortfolioUpdate();
  }

  // Request price updates
  requestPriceUpdates(symbols) {
    console.log('💰 Mock price updates requested for:', symbols);
    this.sendPriceUpdates();
  }
}

// Create singleton instance
const mockRealTimeDataService = new MockRealTimeDataService();

export default mockRealTimeDataService;
