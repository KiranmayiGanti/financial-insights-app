// Simple EventEmitter implementation for browser compatibility
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }

  removeAllListeners(event = null) {
    if (event) {
      // Remove all listeners for a specific event
      this.events[event] = [];
    } else {
      // Remove all listeners for all events
      this.events = {};
    }
  }

  emit(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }
}

// Market data configuration
const MARKET_CONFIG = {
  // Update frequencies
  UPDATE_FREQUENCIES: {
    PRICE: 1000,        // 1 second for price updates
    VOLUME: 5000,       // 5 seconds for volume updates
    NEWS: 10000,        // 10 seconds for news updates
    SENTIMENT: 15000,   // 15 seconds for sentiment updates
    PORTFOLIO: 2000     // 2 seconds for portfolio updates
  },
  
  // Market hours (EST)
  MARKET_HOURS: {
    OPEN: '09:30',
    CLOSE: '16:00',
    PRE_MARKET: '04:00',
    AFTER_HOURS: '20:00'
  },
  
  // Data sources
  DATA_SOURCES: {
    PRICE: 'market_data_api',
    NEWS: 'news_api',
    SENTIMENT: 'sentiment_engine',
    PORTFOLIO: 'portfolio_system'
  }
};

// Mock market data generator for demonstration
class MockMarketDataGenerator {
  constructor() {
    this.basePrices = {
      'AAPL': 175.50,
      'MSFT': 380.25,
      'GOOGL': 140.75,
      'AMZN': 145.30,
      'TSLA': 245.80,
      'NVDA': 485.90,
      'SPY': 456.78,
      'QQQ': 389.45,
      'IWM': 189.23,
      'GLD': 195.67
    };
    
    this.volatility = {
      'AAPL': 0.02,
      'MSFT': 0.015,
      'GOOGL': 0.025,
      'AMZN': 0.03,
      'TSLA': 0.045,
      'NVDA': 0.035,
      'SPY': 0.012,
      'QQQ': 0.018,
      'IWM': 0.022,
      'GLD': 0.008
    };
  }
  
  // Generate realistic price movement
  generatePriceChange(symbol) {
    const basePrice = this.basePrices[symbol];
    const volatility = this.volatility[symbol];
    
    // Random walk with mean reversion
    const randomChange = (Math.random() - 0.5) * 2 * volatility;
    const meanReversion = (basePrice - this.basePrices[symbol]) * 0.01;
    const totalChange = randomChange + meanReversion;
    
    // Update base price
    this.basePrices[symbol] = Math.max(0.01, this.basePrices[symbol] * (1 + totalChange));
    
    return {
      price: this.basePrices[symbol],
      change: totalChange * 100,
      changePercent: totalChange * 100,
      volume: Math.floor(Math.random() * 1000000) + 100000,
      timestamp: new Date().toISOString()
    };
  }
  
  // Generate volume data
  generateVolume(symbol) {
    const baseVolume = 500000;
    const randomFactor = 0.5 + Math.random();
    return Math.floor(baseVolume * randomFactor);
  }
  
  // Generate market depth
  generateMarketDepth(symbol) {
    const basePrice = this.basePrices[symbol];
    const levels = [];
    
    for (let i = 1; i <= 5; i++) {
      const bidPrice = basePrice * (1 - i * 0.001);
      const askPrice = basePrice * (1 + i * 0.001);
      
      levels.push({
        bid: {
          price: bidPrice,
          size: Math.floor(Math.random() * 1000) + 100
        },
        ask: {
          price: askPrice,
          size: Math.floor(Math.random() * 1000) + 100
        }
      });
    }
    
    return levels;
  }
  
  // Generate technical indicators
  generateTechnicalIndicators(symbol) {
    const basePrice = this.basePrices[symbol];
    
    return {
      rsi: 30 + Math.random() * 40, // RSI between 30-70
      macd: (Math.random() - 0.5) * 2,
      bollingerUpper: basePrice * 1.02,
      bollingerLower: basePrice * 0.98,
      movingAverage20: basePrice * (0.99 + Math.random() * 0.02),
      movingAverage50: basePrice * (0.98 + Math.random() * 0.04)
    };
  }
}

// Real-time market data service
class RealTimeMarketDataService extends EventEmitter {
  constructor() {
    super();
    this.dataGenerator = new MockMarketDataGenerator();
    this.subscribers = new Map();
    this.updateIntervals = new Map();
    this.isRunning = false;
    this.marketStatus = 'closed';
    this.lastUpdate = new Date();
    
    // Initialize market status
    this.updateMarketStatus();
    
    // Set up periodic market status updates
    setInterval(() => this.updateMarketStatus(), 60000); // Check every minute
  }
  
  // Start real-time data streaming
  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.emit('status', { status: 'started', timestamp: new Date() });
    
    // Start price updates
    this.startPriceUpdates();
    
    // Start volume updates
    this.startVolumeUpdates();
    
    // Start news updates
    this.startNewsUpdates();
    
    // Start sentiment updates
    this.startSentimentUpdates();
    
    console.log('Real-time market data service started');
  }
  
  // Stop real-time data streaming
  stop() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    
    // Clear all intervals
    this.updateIntervals.forEach(interval => clearInterval(interval));
    this.updateIntervals.clear();
    
    this.emit('status', { status: 'stopped', timestamp: new Date() });
    console.log('Real-time market data service stopped');
  }
  
  // Start price updates
  startPriceUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;
      
      const symbols = Array.from(this.subscribers.keys());
      symbols.forEach(symbol => {
        const priceData = this.dataGenerator.generatePriceChange(symbol);
        this.emit('price', { symbol, ...priceData });
      });
      
      this.lastUpdate = new Date();
    }, MARKET_CONFIG.UPDATE_FREQUENCIES.PRICE);
    
    this.updateIntervals.set('price', interval);
  }
  
  // Start volume updates
  startVolumeUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;
      
      const symbols = Array.from(this.subscribers.keys());
      symbols.forEach(symbol => {
        const volumeData = {
          symbol,
          volume: this.dataGenerator.generateVolume(symbol),
          timestamp: new Date().toISOString()
        };
        this.emit('volume', volumeData);
      });
    }, MARKET_CONFIG.UPDATE_FREQUENCIES.VOLUME);
    
    this.updateIntervals.set('volume', interval);
  }
  
  // Start news updates
  startNewsUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;
      
      // Simulate news events
      const newsEvents = [
        'Market volatility increases amid economic data release',
        'Tech sector shows strong momentum in afternoon trading',
        'Federal Reserve comments impact bond yields',
        'Earnings season begins with mixed results',
        'Global markets respond to geopolitical developments'
      ];
      
      const randomNews = newsEvents[Math.floor(Math.random() * newsEvents.length)];
      const newsData = {
        id: Date.now(),
        headline: randomNews,
        timestamp: new Date().toISOString(),
        impact: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        symbols: Array.from(this.subscribers.keys()).slice(0, 3)
      };
      
      this.emit('news', newsData);
    }, MARKET_CONFIG.UPDATE_FREQUENCIES.NEWS);
    
    this.updateIntervals.set('news', interval);
  }
  
  // Start sentiment updates
  startSentimentUpdates() {
    const interval = setInterval(() => {
      if (!this.isRunning) return;
      
      const symbols = Array.from(this.subscribers.keys());
      symbols.forEach(symbol => {
        const sentimentData = {
          symbol,
          sentiment: (Math.random() - 0.5) * 2, // -1 to 1
          confidence: 0.7 + Math.random() * 0.3, // 0.7 to 1.0
          timestamp: new Date().toISOString(),
          sources: ['social_media', 'news_analysis', 'market_sentiment']
        };
        this.emit('sentiment', sentimentData);
      });
    }, MARKET_CONFIG.UPDATE_FREQUENCIES.SENTIMENT);
    
    this.updateIntervals.set('sentiment', interval);
  }
  
  // Subscribe to symbol updates
  subscribe(symbol) {
    if (!this.subscribers.has(symbol)) {
      this.subscribers.set(symbol, {
        timestamp: new Date(),
        lastPrice: null,
        lastVolume: null,
        lastSentiment: null
      });
      
      // Emit initial data
      const priceData = this.dataGenerator.generatePriceChange(symbol);
      this.emit('price', { symbol, ...priceData });
      
      console.log(`Subscribed to ${symbol}`);
    }
  }
  
  // Unsubscribe from symbol updates
  unsubscribe(symbol) {
    if (this.subscribers.has(symbol)) {
      this.subscribers.delete(symbol);
      console.log(`Unsubscribed from ${symbol}`);
    }
  }
  
  // Get current market data for a symbol
  getCurrentData(symbol) {
    if (!this.subscribers.has(symbol)) return null;
    
    const priceData = this.dataGenerator.generatePriceChange(symbol);
    const volumeData = this.dataGenerator.generateVolume(symbol);
    const technicalData = this.dataGenerator.generateTechnicalIndicators(symbol);
    const marketDepth = this.dataGenerator.generateMarketDepth(symbol);
    
    return {
      symbol,
      price: priceData.price,
      change: priceData.change,
      changePercent: priceData.changePercent,
      volume: volumeData,
      technical: technicalData,
      marketDepth,
      timestamp: new Date().toISOString()
    };
  }
  
  // Get market status
  getMarketStatus() {
    return {
      status: this.marketStatus,
      isOpen: this.marketStatus === 'open',
      lastUpdate: this.lastUpdate,
      subscribers: this.subscribers.size,
      isRunning: this.isRunning
    };
  }
  
  // Update market status based on current time
  updateMarketStatus() {
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { 
      hour12: false, 
      timeZone: 'America/New_York' 
    });
    
    let newStatus = 'closed';
    
    if (currentTime >= MARKET_CONFIG.MARKET_HOURS.OPEN && currentTime <= MARKET_CONFIG.MARKET_HOURS.CLOSE) {
      newStatus = 'open';
    } else if (currentTime >= MARKET_CONFIG.MARKET_HOURS.PRE_MARKET && currentTime < MARKET_CONFIG.MARKET_HOURS.OPEN) {
      newStatus = 'pre_market';
    } else if (currentTime > MARKET_CONFIG.MARKET_HOURS.CLOSE && currentTime <= MARKET_CONFIG.MARKET_HOURS.AFTER_HOURS) {
      newStatus = 'after_hours';
    }
    
    if (newStatus !== this.marketStatus) {
      this.marketStatus = newStatus;
      this.emit('market_status', { status: newStatus, timestamp: now });
    }
  }
  
  // Get portfolio performance data
  getPortfolioPerformance(portfolio) {
    if (!portfolio?.allocations) return null;
    
    const performance = portfolio.allocations.map(allocation => {
      const currentData = this.getCurrentData(allocation.symbol);
      if (!currentData) return null;
      
      const currentValue = allocation.percentage * portfolio.total_value / 100;
      const previousValue = currentValue / (1 + currentData.changePercent / 100);
      const valueChange = currentValue - previousValue;
      
      return {
        symbol: allocation.symbol,
        allocation: allocation.percentage,
        currentValue,
        previousValue,
        valueChange,
        changePercent: currentData.changePercent,
        contribution: (valueChange / portfolio.total_value) * 100
      };
    }).filter(Boolean);
    
    const totalChange = performance.reduce((sum, item) => sum + item.valueChange, 0);
    const totalChangePercent = (totalChange / portfolio.total_value) * 100;
    
    return {
      performance,
      totalChange,
      totalChangePercent,
      timestamp: new Date().toISOString()
    };
  }
  
  // Get market overview
  getMarketOverview() {
    const symbols = Array.from(this.subscribers.keys());
    const overview = symbols.map(symbol => {
      const data = this.getCurrentData(symbol);
      return {
        symbol,
        price: data.price,
        change: data.change,
        changePercent: data.changePercent,
        volume: data.volume
      };
    });
    
    const gainers = overview
      .filter(item => item.changePercent > 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 5);
    
    const losers = overview
      .filter(item => item.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);
    
    const mostActive = overview
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 5);
    
    return {
      overview,
      gainers,
      losers,
      mostActive,
      timestamp: new Date().toISOString()
    };
  }
}

// Create singleton instance
const realTimeMarketDataService = new RealTimeMarketDataService();

// Export the service and configuration
export { realTimeMarketDataService, MARKET_CONFIG };
export default realTimeMarketDataService;
