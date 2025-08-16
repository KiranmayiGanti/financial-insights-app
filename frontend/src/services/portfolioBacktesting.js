// Portfolio backtesting configuration
const BACKTEST_CONFIG = {
  // Time periods
  PERIODS: {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    YEARLY: 'yearly'
  },
  
  // Rebalancing strategies
  REBALANCING: {
    NONE: 'none',
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    YEARLY: 'yearly',
    THRESHOLD: 'threshold'
  },
  
  // Risk metrics
  RISK_METRICS: {
    SHARPE_RATIO: 'sharpe_ratio',
    SORTINO_RATIO: 'sortino_ratio',
    MAX_DRAWDOWN: 'max_drawdown',
    VOLATILITY: 'volatility',
    VAR: 'value_at_risk',
    CVAR: 'conditional_var'
  },
  
  // Default parameters
  DEFAULTS: {
    RISK_FREE_RATE: 0.02, // 2% annual
    CONFIDENCE_LEVEL: 0.95, // 95% for VaR
    LOOKBACK_PERIOD: 252, // Trading days in a year
    MIN_HOLDING_PERIOD: 30 // Minimum days to hold
  }
};

// Historical data generator for demonstration
class HistoricalDataGenerator {
  constructor() {
    this.baseData = {
      'AAPL': { startPrice: 150.00, volatility: 0.25, trend: 0.15 },
      'MSFT': { startPrice: 300.00, volatility: 0.22, trend: 0.18 },
      'GOOGL': { startPrice: 120.00, volatility: 0.28, trend: 0.12 },
      'AMZN': { startPrice: 130.00, volatility: 0.32, trend: 0.20 },
      'TSLA': { startPrice: 200.00, volatility: 0.45, trend: 0.25 },
      'NVDA': { startPrice: 400.00, volatility: 0.35, trend: 0.30 },
      'SPY': { startPrice: 400.00, volatility: 0.18, trend: 0.10 },
      'QQQ': { startPrice: 350.00, volatility: 0.20, trend: 0.12 },
      'IWM': { startPrice: 180.00, volatility: 0.25, trend: 0.08 },
      'GLD': { startPrice: 180.00, volatility: 0.15, trend: 0.05 }
    };
  }
  
  // Generate historical price data
  generateHistoricalData(symbol, startDate, endDate, frequency = 'daily') {
    const baseInfo = this.baseData[symbol];
    if (!baseInfo) return null;
    
    const data = [];
    const currentDate = new Date(startDate);
    const end = new Date(endDate);
    
    let currentPrice = baseInfo.startPrice;
    let dayCount = 0;
    
    while (currentDate <= end) {
      // Skip weekends
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        // Generate price movement
        const dailyReturn = this.generateDailyReturn(baseInfo.volatility, baseInfo.trend);
        const previousPrice = currentPrice;
        currentPrice = Math.max(0.01, currentPrice * (1 + dailyReturn));
        
        // Generate volume
        const volume = this.generateVolume(baseInfo.volatility);
        
        // Generate OHLC data
        const high = Math.max(previousPrice, currentPrice) * (1 + Math.random() * 0.02);
        const low = Math.min(previousPrice, currentPrice) * (1 - Math.random() * 0.02);
        const open = previousPrice;
        const close = currentPrice;
        
        data.push({
          date: new Date(currentDate),
          open,
          high,
          low,
          close,
          volume,
          return: dailyReturn,
          cumulativeReturn: (currentPrice / baseInfo.startPrice - 1) * 100
        });
        
        dayCount++;
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return data;
  }
  
  // Generate daily return
  generateDailyReturn(volatility, trend) {
    // Random walk with drift
    const randomComponent = (Math.random() - 0.5) * 2 * volatility / Math.sqrt(252);
    const trendComponent = trend / 252;
    return randomComponent + trendComponent;
  }
  
  // Generate volume
  generateVolume(volatility) {
    const baseVolume = 1000000;
    const volatilityFactor = 1 + (volatility - 0.2) * 2;
    const randomFactor = 0.5 + Math.random();
    return Math.floor(baseVolume * volatilityFactor * randomFactor);
  }
  
  // Generate benchmark data (S&P 500)
  generateBenchmarkData(startDate, endDate) {
    return this.generateHistoricalData('SPY', startDate, endDate);
  }
}

// Portfolio backtesting engine
class PortfolioBacktester {
  constructor() {
    this.dataGenerator = new HistoricalDataGenerator();
    this.results = null;
  }
  
  // Run backtest
  runBacktest(portfolio, startDate, endDate, options = {}) {
    const {
      rebalancing = BACKTEST_CONFIG.REBALANCING.QUARTERLY,
      rebalancingThreshold = 0.05, // 5% threshold
      transactionCosts = 0.001, // 0.1% per trade
      initialCapital = portfolio.total_value || 1000000,
      frequency = BACKTEST_CONFIG.PERIODS.DAILY
    } = options;
    
    // Generate historical data for all symbols
    const historicalData = {};
    const symbols = portfolio.allocations.map(a => a.symbol);
    
    symbols.forEach(symbol => {
      historicalData[symbol] = this.dataGenerator.generateHistoricalData(
        symbol, startDate, endDate, frequency
      );
    });
    
    // Generate benchmark data
    const benchmarkData = this.dataGenerator.generateBenchmarkData(startDate, endDate);
    
    // Initialize backtest
    const backtest = this.initializeBacktest(portfolio, initialCapital, historicalData);
    
    // Run simulation
    const results = this.runSimulation(backtest, historicalData, benchmarkData, {
      rebalancing,
      rebalancingThreshold,
      transactionCosts,
      frequency
    });
    
    // Calculate performance metrics
    const performanceMetrics = this.calculatePerformanceMetrics(results, benchmarkData);
    
    // Calculate risk metrics
    const riskMetrics = this.calculateRiskMetrics(results);
    
    // Store results
    this.results = {
      portfolio: results,
      benchmark: benchmarkData,
      performance: performanceMetrics,
      risk: riskMetrics,
      parameters: {
        startDate,
        endDate,
        rebalancing,
        rebalancingThreshold,
        transactionCosts,
        initialCapital,
        frequency
      }
    };
    
    return this.results;
  }
  
  // Initialize backtest
  initializeBacktest(portfolio, initialCapital, historicalData) {
    const allocations = portfolio.allocations.map(allocation => ({
      symbol: allocation.symbol,
      targetWeight: allocation.percentage / 100,
      currentWeight: allocation.percentage / 100,
      shares: 0,
      cost: 0
    }));
    
    // Calculate initial shares and cost
    allocations.forEach(allocation => {
      const symbolData = historicalData[allocation.symbol];
      if (symbolData && symbolData.length > 0) {
        const initialPrice = symbolData[0].open;
        allocation.shares = Math.floor((initialCapital * allocation.targetWeight) / initialPrice);
        allocation.cost = allocation.shares * initialPrice;
      }
    });
    
    return {
      allocations,
      cash: initialCapital - allocations.reduce((sum, a) => sum + a.cost, 0),
      totalValue: initialCapital,
      trades: [],
      rebalancingEvents: []
    };
  }
  
  // Run simulation
  runSimulation(backtest, historicalData, benchmarkData, options) {
    const { rebalancing, rebalancingThreshold, transactionCosts, frequency } = options;
    
    // Get all dates
    const dates = this.getCommonDates(historicalData);
    const results = [];
    
    let currentDate = 0;
    let lastRebalance = 0;
    
    dates.forEach((date, index) => {
      // Update portfolio values
      this.updatePortfolioValues(backtest, historicalData, date);
      
      // Check if rebalancing is needed
      const shouldRebalance = this.shouldRebalance(
        backtest, rebalancing, rebalancingThreshold, index, lastRebalance
      );
      
      if (shouldRebalance) {
        this.rebalancePortfolio(backtest, historicalData, date, transactionCosts);
        lastRebalance = index;
      }
      
      // Record daily results
      const dailyResult = this.recordDailyResult(backtest, date, index);
      results.push(dailyResult);
      
      currentDate = index;
    });
    
    return results;
  }
  
  // Get common dates across all symbols
  getCommonDates(historicalData) {
    const allDates = Object.values(historicalData).map(data => 
      data.map(d => d.date.getTime())
    );
    
    const commonDates = allDates.reduce((common, dates) => 
      common.filter(date => dates.includes(date))
    );
    
    return commonDates.sort().map(date => new Date(date));
  }
  
  // Update portfolio values for a given date
  updatePortfolioValues(backtest, historicalData, date) {
    let totalValue = backtest.cash;
    
    backtest.allocations.forEach(allocation => {
      const symbolData = historicalData[allocation.symbol];
      if (symbolData) {
        const dayData = symbolData.find(d => d.date.getTime() === date.getTime());
        if (dayData) {
          const currentValue = allocation.shares * dayData.close;
          allocation.currentWeight = currentValue / (totalValue + currentValue);
          totalValue += currentValue;
        }
      }
    });
    
    backtest.totalValue = totalValue;
  }
  
  // Check if rebalancing is needed
  shouldRebalance(backtest, rebalancing, threshold, currentIndex, lastRebalance) {
    switch (rebalancing) {
      case BACKTEST_CONFIG.REBALANCING.NONE:
        return false;
      case BACKTEST_CONFIG.REBALANCING.MONTHLY:
        return currentIndex - lastRebalance >= 21; // ~21 trading days
      case BACKTEST_CONFIG.REBALANCING.QUARTERLY:
        return currentIndex - lastRebalance >= 63; // ~63 trading days
      case BACKTEST_CONFIG.REBALANCING.YEARLY:
        return currentIndex - lastRebalance >= 252; // ~252 trading days
      case BACKTEST_CONFIG.REBALANCING.THRESHOLD:
        return backtest.allocations.some(allocation => 
          Math.abs(allocation.currentWeight - allocation.targetWeight) > threshold
        );
      default:
        return false;
    }
  }
  
  // Rebalance portfolio
  rebalancePortfolio(backtest, historicalData, date, transactionCosts) {
    const rebalanceEvent = {
      date,
      before: backtest.allocations.map(a => ({ ...a })),
      trades: []
    };
    
    backtest.allocations.forEach(allocation => {
      const symbolData = historicalData[allocation.symbol];
      if (symbolData) {
        const dayData = symbolData.find(d => d.date.getTime() === date.getTime());
        if (dayData) {
          const targetValue = backtest.totalValue * allocation.targetWeight;
          const currentValue = allocation.shares * dayData.close;
          const valueDifference = targetValue - currentValue;
          
          if (Math.abs(valueDifference) > 100) { // Minimum trade size
            const sharesToTrade = Math.floor(valueDifference / dayData.close);
            const tradeCost = Math.abs(sharesToTrade * dayData.close * transactionCosts);
            
            allocation.shares += sharesToTrade;
            allocation.cost += sharesToTrade * dayData.close;
            backtest.cash -= valueDifference + tradeCost;
            
            rebalanceEvent.trades.push({
              symbol: allocation.symbol,
              shares: sharesToTrade,
              price: dayData.close,
              cost: tradeCost
            });
          }
        }
      }
    });
    
    backtest.rebalancingEvents.push(rebalanceEvent);
  }
  
  // Record daily result
  recordDailyResult(backtest, date, index) {
    const previousValue = index > 0 ? backtest.totalValue : backtest.totalValue;
    const dailyReturn = index > 0 ? (backtest.totalValue / previousValue - 1) : 0;
    
    return {
      date,
      totalValue: backtest.totalValue,
      dailyReturn,
      cumulativeReturn: (backtest.totalValue / 1000000 - 1) * 100,
      cash: backtest.cash,
      allocations: backtest.allocations.map(a => ({ ...a }))
    };
  }
  
  // Calculate performance metrics
  calculatePerformanceMetrics(results, benchmarkData) {
    if (!results || results.length === 0) return null;
    
    const returns = results.map(r => r.dailyReturn);
    const cumulativeReturns = results.map(r => r.cumulativeReturn);
    
    // Total return
    const totalReturn = (results[results.length - 1].totalValue / 1000000 - 1) * 100;
    
    // Annualized return
    const years = results.length / 252;
    const annualizedReturn = Math.pow(1 + totalReturn / 100, 1 / years) - 1;
    
    // Volatility
    const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance * 252);
    
    // Sharpe ratio
    const riskFreeRate = BACKTEST_CONFIG.DEFAULTS.RISK_FREE_RATE;
    const sharpeRatio = (annualizedReturn - riskFreeRate) / volatility;
    
    // Benchmark comparison
    let benchmarkReturn = 0;
    let benchmarkVolatility = 0;
    if (benchmarkData && benchmarkData.length > 0) {
      const benchmarkReturns = benchmarkData.map(d => d.return);
      benchmarkReturn = (benchmarkData[benchmarkData.length - 1].close / benchmarkData[0].open - 1) * 100;
      const benchmarkMean = benchmarkReturns.reduce((sum, r) => sum + r, 0) / benchmarkReturns.length;
      const benchmarkVariance = benchmarkReturns.reduce((sum, r) => sum + Math.pow(r - benchmarkMean, 2), 0) / benchmarkReturns.length;
      benchmarkVolatility = Math.sqrt(benchmarkVariance * 252);
    }
    
    return {
      totalReturn,
      annualizedReturn,
      volatility,
      sharpeRatio,
      benchmarkReturn,
      benchmarkVolatility,
      excessReturn: totalReturn - benchmarkReturn,
      informationRatio: benchmarkVolatility > 0 ? (totalReturn - benchmarkReturn) / benchmarkVolatility : 0
    };
  }
  
  // Calculate risk metrics
  calculateRiskMetrics(results) {
    if (!results || results.length === 0) return null;
    
    const returns = results.map(r => r.dailyReturn);
    const values = results.map(r => r.totalValue);
    
    // Maximum drawdown
    let maxDrawdown = 0;
    let peak = values[0];
    
    values.forEach(value => {
      if (value > peak) {
        peak = value;
      }
      const drawdown = (peak - value) / peak;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    });
    
    // Value at Risk (VaR)
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const varIndex = Math.floor((1 - BACKTEST_CONFIG.DEFAULTS.CONFIDENCE_LEVEL) * sortedReturns.length);
    const var95 = sortedReturns[varIndex];
    
    // Conditional Value at Risk (CVaR)
    const tailReturns = sortedReturns.slice(0, varIndex);
    const cvar95 = tailReturns.reduce((sum, r) => sum + r, 0) / tailReturns.length;
    
    // Downside deviation
    const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const downsideReturns = returns.filter(r => r < meanReturn);
    const downsideDeviation = Math.sqrt(
      downsideReturns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / downsideReturns.length
    );
    
    // Sortino ratio
    const riskFreeRate = BACKTEST_CONFIG.DEFAULTS.RISK_FREE_RATE;
    const annualizedReturn = (results[results.length - 1].totalValue / 1000000 - 1) * 100;
    const sortinoRatio = (annualizedReturn - riskFreeRate) / (downsideDeviation * Math.sqrt(252));
    
    return {
      maxDrawdown: maxDrawdown * 100,
      var95: var95 * 100,
      cvar95: cvar95 * 100,
      downsideDeviation: downsideDeviation * Math.sqrt(252) * 100,
      sortinoRatio,
      worstDay: Math.min(...returns) * 100,
      bestDay: Math.max(...returns) * 100
    };
  }
  
  // Get backtest results
  getResults() {
    return this.results;
  }
  
  // Export results to CSV
  exportToCSV() {
    if (!this.results) return null;
    
    const headers = ['Date', 'Total Value', 'Daily Return', 'Cumulative Return', 'Cash'];
    const rows = this.results.portfolio.map(result => [
      result.date.toISOString().split('T')[0],
      result.totalValue.toFixed(2),
      (result.dailyReturn * 100).toFixed(4),
      result.cumulativeReturn.toFixed(2),
      result.cash.toFixed(2)
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');
    
    return csvContent;
  }
  
  // Generate scenario analysis
  generateScenarios(portfolio, startDate, endDate, scenarios = []) {
    const results = {};
    
    scenarios.forEach(scenario => {
      const { name, parameters } = scenario;
      const scenarioResults = this.runBacktest(portfolio, startDate, endDate, parameters);
      results[name] = scenarioResults;
    });
    
    return results;
  }
}

// Create singleton instance
const portfolioBacktester = new PortfolioBacktester();

// Export the service and configuration
export { portfolioBacktester, BACKTEST_CONFIG, PortfolioBacktester };
export default portfolioBacktester;
