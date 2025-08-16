// Advanced risk analytics configuration
const RISK_CONFIG = {
  // Risk metrics
  METRICS: {
    VOLATILITY: 'volatility',
    VAR: 'value_at_risk',
    CVAR: 'conditional_var',
    MAX_DRAWDOWN: 'max_drawdown',
    SHARPE_RATIO: 'sharpe_ratio',
    SORTINO_RATIO: 'sortino_ratio',
    CALMAR_RATIO: 'calmar_ratio',
    INFORMATION_RATIO: 'information_ratio',
    BETA: 'beta',
    ALPHA: 'alpha',
    CORRELATION: 'correlation',
    COVARIANCE: 'covariance'
  },
  
  // Confidence levels for VaR calculations
  CONFIDENCE_LEVELS: {
    LEVEL_90: 0.90,
    LEVEL_95: 0.95,
    LEVEL_99: 0.99
  },
  
  // Time horizons
  TIME_HORIZONS: {
    DAILY: 1,
    WEEKLY: 5,
    MONTHLY: 21,
    QUARTERLY: 63,
    YEARLY: 252
  },
  
  // Stress test scenarios
  STRESS_SCENARIOS: {
    MARKET_CRASH: 'market_crash',
    INTEREST_RATE_SPIKE: 'interest_rate_spike',
    CURRENCY_CRISIS: 'currency_crisis',
    SECTOR_ROTATION: 'sector_rotation',
    LIQUIDITY_CRISIS: 'liquidity_crisis',
    GEOPOLITICAL_SHOCK: 'geopolitical_shock'
  },
  
  // Default parameters
  DEFAULTS: {
    RISK_FREE_RATE: 0.02,
    LOOKBACK_PERIOD: 252,
    MIN_OBSERVATIONS: 30,
    CORRELATION_THRESHOLD: 0.7
  }
};

// Advanced risk analytics engine
class AdvancedRiskAnalytics {
  constructor() {
    this.riskMetrics = new Map();
    this.stressTestResults = new Map();
    this.portfolioRiskProfile = null;
  }
  
  // Calculate comprehensive risk metrics for a portfolio
  calculatePortfolioRisk(portfolio, historicalData, options = {}) {
    const {
      riskFreeRate = RISK_CONFIG.DEFAULTS.RISK_FREE_RATE,
      lookbackPeriod = RISK_CONFIG.DEFAULTS.LOOKBACK_PERIOD,
      confidenceLevel = RISK_CONFIG.CONFIDENCE_LEVELS.LEVEL_95
    } = options;
    
    if (!portfolio?.allocations || !historicalData) {
      throw new Error('Portfolio and historical data are required');
    }
    
    // Calculate individual asset risks
    const assetRisks = this.calculateAssetRisks(portfolio.allocations, historicalData);
    
    // Calculate portfolio-level risks
    const portfolioRisks = this.calculatePortfolioLevelRisks(
      portfolio, 
      assetRisks, 
      historicalData,
      { riskFreeRate, lookbackPeriod, confidenceLevel }
    );
    
    // Generate risk profile
    const riskProfile = this.generateRiskProfile(portfolioRisks, assetRisks);
    
    // Store results
    this.portfolioRiskProfile = {
      portfolio: portfolioRisks,
      assets: assetRisks,
      profile: riskProfile,
      timestamp: new Date().toISOString()
    };
    
    return this.portfolioRiskProfile;
  }
  
  // Calculate risk metrics for individual assets
  calculateAssetRisks(allocations, historicalData) {
    const assetRisks = {};
    
    allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const symbolData = historicalData[symbol];
      
      if (symbolData && symbolData.length > 0) {
        const returns = this.calculateReturns(symbolData);
        const riskMetrics = this.calculateAssetRiskMetrics(returns, allocation);
        
        assetRisks[symbol] = {
          ...riskMetrics,
          allocation: allocation.percentage,
          symbol
        };
      }
    });
    
    return assetRisks;
  }
  
  // Calculate returns from price data
  calculateReturns(priceData) {
    const returns = [];
    
    for (let i = 1; i < priceData.length; i++) {
      const returnValue = (priceData[i].close - priceData[i - 1].close) / priceData[i - 1].close;
      returns.push(returnValue);
    }
    
    return returns;
  }
  
  // Calculate comprehensive risk metrics for an asset
  calculateAssetRiskMetrics(returns, allocation) {
    const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance * 252);
    
    // Sort returns for percentile calculations
    const sortedReturns = [...returns].sort((a, b) => a - b);
    
    // Value at Risk (VaR)
    const var95Index = Math.floor((1 - 0.95) * sortedReturns.length);
    const var95 = sortedReturns[var95Index];
    const var99Index = Math.floor((1 - 0.99) * sortedReturns.length);
    const var99 = sortedReturns[var99Index];
    
    // Conditional Value at Risk (CVaR)
    const tailReturns95 = sortedReturns.slice(0, var95Index);
    const cvar95 = tailReturns95.reduce((sum, r) => sum + r, 0) / tailReturns95.length;
    const tailReturns99 = sortedReturns.slice(0, var99Index);
    const cvar99 = tailReturns99.reduce((sum, r) => sum + r, 0) / tailReturns99.length;
    
    // Downside deviation
    const downsideReturns = returns.filter(r => r < meanReturn);
    const downsideDeviation = Math.sqrt(
      downsideReturns.reduce((sum, r) => sum + Math.pow(r - meanReturn, 2), 0) / downsideReturns.length
    );
    
    // Skewness and kurtosis
    const skewness = this.calculateSkewness(returns, meanReturn);
    const kurtosis = this.calculateKurtosis(returns, meanReturn);
    
    return {
      meanReturn,
      volatility,
      var95,
      var99,
      cvar95,
      cvar99,
      downsideDeviation: downsideDeviation * Math.sqrt(252),
      skewness,
      kurtosis,
      minReturn: Math.min(...returns),
      maxReturn: Math.max(...returns),
      observations: returns.length
    };
  }
  
  // Calculate skewness
  calculateSkewness(returns, mean) {
    const n = returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);
    
    if (stdDev === 0) return 0;
    
    const skewness = returns.reduce((sum, r) => sum + Math.pow((r - mean) / stdDev, 3), 0) / n;
    return skewness;
  }
  
  // Calculate kurtosis
  calculateKurtosis(returns, mean) {
    const n = returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);
    
    if (stdDev === 0) return 0;
    
    const kurtosis = returns.reduce((sum, r) => sum + Math.pow((r - mean) / stdDev, 4), 0) / n;
    return kurtosis - 3; // Excess kurtosis
  }
  
  // Calculate portfolio-level risk metrics
  calculatePortfolioLevelRisks(portfolio, assetRisks, historicalData, options) {
    const { riskFreeRate, lookbackPeriod, confidenceLevel } = options;
    
    // Calculate portfolio weights
    const weights = portfolio.allocations.map(a => a.percentage / 100);
    const symbols = portfolio.allocations.map(a => a.symbol);
    
    // Calculate correlation matrix
    const correlationMatrix = this.calculateCorrelationMatrix(symbols, historicalData);
    
    // Calculate portfolio volatility
    const portfolioVolatility = this.calculatePortfolioVolatility(weights, assetRisks, correlationMatrix);
    
    // Calculate portfolio VaR
    const portfolioVaR = this.calculatePortfolioVaR(weights, assetRisks, correlationMatrix, confidenceLevel);
    
    // Calculate portfolio CVaR
    const portfolioCVaR = this.calculatePortfolioCVaR(weights, assetRisks, correlationMatrix, confidenceLevel);
    
    // Calculate portfolio beta and alpha
    const { beta, alpha } = this.calculatePortfolioBetaAlpha(portfolio, assetRisks, historicalData);
    
    // Calculate diversification metrics
    const diversificationMetrics = this.calculateDiversificationMetrics(weights, correlationMatrix);
    
    return {
      volatility: portfolioVolatility,
      var: portfolioVaR,
      cvar: portfolioCVaR,
      beta,
      alpha,
      correlationMatrix,
      diversificationMetrics,
      weights,
      symbols
    };
  }
  
  // Calculate correlation matrix
  calculateCorrelationMatrix(symbols, historicalData) {
    const matrix = {};
    
    symbols.forEach(symbol1 => {
      matrix[symbol1] = {};
      symbols.forEach(symbol2 => {
        if (symbol1 === symbol2) {
          matrix[symbol1][symbol2] = 1;
        } else {
          matrix[symbol1][symbol2] = this.calculateCorrelation(
            historicalData[symbol1],
            historicalData[symbol2]
          );
        }
      });
    });
    
    return matrix;
  }
  
  // Calculate correlation between two assets
  calculateCorrelation(data1, data2) {
    if (!data1 || !data2 || data1.length !== data2.length) return 0;
    
    const returns1 = this.calculateReturns(data1);
    const returns2 = this.calculateReturns(data2);
    
    const mean1 = returns1.reduce((sum, r) => sum + r, 0) / returns1.length;
    const mean2 = returns2.reduce((sum, r) => sum + r, 0) / returns2.length;
    
    let numerator = 0;
    let denominator1 = 0;
    let denominator2 = 0;
    
    for (let i = 0; i < returns1.length; i++) {
      const diff1 = returns1[i] - mean1;
      const diff2 = returns2[i] - mean2;
      
      numerator += diff1 * diff2;
      denominator1 += diff1 * diff1;
      denominator2 += diff2 * diff2;
    }
    
    if (denominator1 === 0 || denominator2 === 0) return 0;
    
    return numerator / Math.sqrt(denominator1 * denominator2);
  }
  
  // Calculate portfolio volatility
  calculatePortfolioVolatility(weights, assetRisks, correlationMatrix) {
    let portfolioVariance = 0;
    
    for (let i = 0; i < weights.length; i++) {
      for (let j = 0; j < weights.length; j++) {
        const weightI = weights[i];
        const weightJ = weights[j];
        const volatilityI = assetRisks[Object.keys(assetRisks)[i]].volatility;
        const volatilityJ = assetRisks[Object.keys(assetRisks)[j]].volatility;
        const correlation = correlationMatrix[Object.keys(assetRisks)[i]][Object.keys(assetRisks)[j]];
        
        portfolioVariance += weightI * weightJ * volatilityI * volatilityJ * correlation;
      }
    }
    
    return Math.sqrt(portfolioVariance);
  }
  
  // Calculate portfolio VaR
  calculatePortfolioVaR(weights, assetRisks, correlationMatrix, confidenceLevel) {
    // Simplified VaR calculation using normal distribution assumption
    const portfolioVolatility = this.calculatePortfolioVolatility(weights, assetRisks, correlationMatrix);
    const zScore = this.getZScore(confidenceLevel);
    
    return zScore * portfolioVolatility * Math.sqrt(1/252); // Daily VaR
  }
  
  // Calculate portfolio CVaR
  calculatePortfolioCVaR(weights, assetRisks, correlationMatrix, confidenceLevel) {
    // Simplified CVaR calculation
    const portfolioVaR = this.calculatePortfolioVaR(weights, assetRisks, correlationMatrix, confidenceLevel);
    const portfolioVolatility = this.calculatePortfolioVolatility(weights, assetRisks, correlationMatrix);
    
    // CVaR is typically 1.25 to 1.5 times VaR for normal distributions
    return portfolioVaR * 1.4;
  }
  
  // Calculate portfolio beta and alpha
  calculatePortfolioBetaAlpha(portfolio, assetRisks, historicalData) {
    // This is a simplified calculation - in practice, you'd use market data
    const marketReturn = 0.10; // Assume 10% annual market return
    const marketVolatility = 0.15; // Assume 15% annual market volatility
    
    let portfolioBeta = 0;
    let portfolioAlpha = 0;
    
    portfolio.allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const weight = allocation.percentage / 100;
      const assetRisk = assetRisks[symbol];
      
      if (assetRisk) {
        // Simplified beta calculation
        const assetBeta = assetRisk.volatility / marketVolatility;
        portfolioBeta += weight * assetBeta;
        
        // Simplified alpha calculation
        const assetAlpha = assetRisk.meanReturn - (assetBeta * marketReturn);
        portfolioAlpha += weight * assetAlpha;
      }
    });
    
    return { beta: portfolioBeta, alpha: portfolioAlpha };
  }
  
  // Calculate diversification metrics
  calculateDiversificationMetrics(weights, correlationMatrix) {
    const symbols = Object.keys(correlationMatrix);
    let totalCorrelation = 0;
    let correlationPairs = 0;
    
    for (let i = 0; i < symbols.length; i++) {
      for (let j = i + 1; j < symbols.length; j++) {
        totalCorrelation += Math.abs(correlationMatrix[symbols[i]][symbols[j]]);
        correlationPairs++;
      }
    }
    
    const averageCorrelation = totalCorrelation / correlationPairs;
    const diversificationRatio = 1 - averageCorrelation;
    
    // Calculate effective number of positions
    const effectivePositions = 1 / weights.reduce((sum, w) => sum + w * w, 0);
    
    return {
      averageCorrelation,
      diversificationRatio,
      effectivePositions,
      concentrationRisk: weights.reduce((sum, w) => sum + w * w, 0)
    };
  }
  
  // Get Z-score for confidence level
  getZScore(confidenceLevel) {
    const zScores = {
      0.90: 1.282,
      0.95: 1.645,
      0.99: 2.326
    };
    
    return zScores[confidenceLevel] || 1.645;
  }
  
  // Generate comprehensive risk profile
  generateRiskProfile(portfolioRisks, assetRisks) {
    const riskLevel = this.assessRiskLevel(portfolioRisks);
    const riskDecomposition = this.decomposeRisk(portfolioRisks, assetRisks);
    const riskRecommendations = this.generateRiskRecommendations(portfolioRisks, assetRisks);
    
    return {
      riskLevel,
      riskDecomposition,
      recommendations: riskRecommendations,
      summary: this.generateRiskSummary(portfolioRisks, assetRisks)
    };
  }
  
  // Assess overall risk level
  assessRiskLevel(portfolioRisks) {
    const { volatility, var: varValue, beta } = portfolioRisks;
    
    let riskScore = 0;
    
    // Volatility scoring
    if (volatility < 0.10) riskScore += 1;
    else if (volatility < 0.15) riskScore += 2;
    else if (volatility < 0.20) riskScore += 3;
    else if (volatility < 0.25) riskScore += 4;
    else riskScore += 5;
    
    // VaR scoring
    if (Math.abs(varValue) < 0.02) riskScore += 1;
    else if (Math.abs(varValue) < 0.03) riskScore += 2;
    else if (Math.abs(varValue) < 0.04) riskScore += 3;
    else if (Math.abs(varValue) < 0.05) riskScore += 4;
    else riskScore += 5;
    
    // Beta scoring
    if (beta < 0.8) riskScore += 1;
    else if (beta < 1.0) riskScore += 2;
    else if (beta < 1.2) riskScore += 3;
    else if (beta < 1.4) riskScore += 4;
    else riskScore += 5;
    
    const averageScore = riskScore / 3;
    
    if (averageScore <= 1.5) return 'Very Low';
    else if (averageScore <= 2.5) return 'Low';
    else if (averageScore <= 3.5) return 'Moderate';
    else if (averageScore <= 4.5) return 'High';
    else return 'Very High';
  }
  
  // Decompose portfolio risk by asset
  decomposeRisk(portfolioRisks, assetRisks) {
    const { weights, symbols, volatility } = portfolioRisks;
    const riskContribution = {};
    
    symbols.forEach((symbol, index) => {
      const weight = weights[index];
      const assetRisk = assetRisks[symbol];
      
      if (assetRisk) {
        // Calculate marginal contribution to risk
        const marginalContribution = weight * assetRisk.volatility;
        const percentageContribution = (marginalContribution / volatility) * 100;
        
        riskContribution[symbol] = {
          weight: weight * 100,
          volatility: assetRisk.volatility,
          marginalContribution,
          percentageContribution,
          riskPerDollar: assetRisk.volatility / weight
        };
      }
    });
    
    return riskContribution;
  }
  
  // Generate risk recommendations
  generateRiskRecommendations(portfolioRisks, assetRisks) {
    const recommendations = [];
    const { volatility, var: varValue, beta, diversificationMetrics } = portfolioRisks;
    
    // Volatility recommendations
    if (volatility > 0.20) {
      recommendations.push({
        type: 'volatility',
        priority: 'high',
        message: 'Portfolio volatility is high. Consider adding defensive assets or reducing exposure to high-volatility positions.',
        action: 'Reduce portfolio volatility through diversification or hedging strategies.'
      });
    }
    
    // VaR recommendations
    if (Math.abs(varValue) > 0.04) {
      recommendations.push({
        type: 'var',
        priority: 'high',
        message: 'Portfolio Value at Risk is elevated. Review position sizing and consider risk management strategies.',
        action: 'Implement position limits and consider stop-loss strategies.'
      });
    }
    
    // Beta recommendations
    if (beta > 1.2) {
      recommendations.push({
        type: 'beta',
        priority: 'medium',
        message: 'Portfolio has high market sensitivity. Consider adding low-beta assets for diversification.',
        action: 'Add defensive assets like bonds or low-beta stocks to reduce market sensitivity.'
      });
    }
    
    // Diversification recommendations
    if (diversificationMetrics.averageCorrelation > 0.6) {
      recommendations.push({
        type: 'diversification',
        priority: 'medium',
        message: 'Portfolio assets are highly correlated. Consider adding uncorrelated assets for better diversification.',
        action: 'Add assets from different sectors, geographies, or asset classes.'
      });
    }
    
    return recommendations;
  }
  
  // Generate risk summary
  generateRiskSummary(portfolioRisks, assetRisks) {
    const { volatility, var: varValue, beta, diversificationMetrics } = portfolioRisks;
    
    return {
      overallRisk: this.assessRiskLevel(portfolioRisks),
      keyMetrics: {
        volatility: `${(volatility * 100).toFixed(2)}%`,
        dailyVaR: `${(Math.abs(varValue) * 100).toFixed(2)}%`,
        beta: beta.toFixed(2),
        diversification: `${(diversificationMetrics.diversificationRatio * 100).toFixed(1)}%`
      },
      strengths: this.identifyStrengths(portfolioRisks, assetRisks),
      weaknesses: this.identifyWeaknesses(portfolioRisks, assetRisks)
    };
  }
  
  // Identify portfolio strengths
  identifyStrengths(portfolioRisks, assetRisks) {
    const strengths = [];
    
    if (portfolioRisks.volatility < 0.15) {
      strengths.push('Low overall volatility');
    }
    
    if (Math.abs(portfolioRisks.var) < 0.03) {
      strengths.push('Controlled downside risk');
    }
    
    if (portfolioRisks.diversificationMetrics.effectivePositions > 8) {
      strengths.push('Good diversification');
    }
    
    return strengths;
  }
  
  // Identify portfolio weaknesses
  identifyWeaknesses(portfolioRisks, assetRisks) {
    const weaknesses = [];
    
    if (portfolioRisks.volatility > 0.20) {
      weaknesses.push('High volatility');
    }
    
    if (Math.abs(portfolioRisks.var) > 0.04) {
      weaknesses.push('Elevated downside risk');
    }
    
    if (portfolioRisks.diversificationMetrics.averageCorrelation > 0.7) {
      weaknesses.push('High asset correlation');
    }
    
    return weaknesses;
  }
  
  // Run stress tests
  runStressTests(portfolio, historicalData, scenarios = []) {
    const stressTestResults = {};
    
    scenarios.forEach(scenario => {
      const result = this.runStressTest(portfolio, historicalData, scenario);
      stressTestResults[scenario.name] = result;
    });
    
    this.stressTestResults = stressTestResults;
    return stressTestResults;
  }
  
  // Run individual stress test
  runStressTest(portfolio, historicalData, scenario) {
    const { name, type, parameters } = scenario;
    
    switch (type) {
      case RISK_CONFIG.STRESS_SCENARIOS.MARKET_CRASH:
        return this.stressTestMarketCrash(portfolio, historicalData, parameters);
      case RISK_CONFIG.STRESS_SCENARIOS.INTEREST_RATE_SPIKE:
        return this.stressTestInterestRateSpike(portfolio, historicalData, parameters);
      case RISK_CONFIG.STRESS_SCENARIOS.SECTOR_ROTATION:
        return this.stressTestSectorRotation(portfolio, historicalData, parameters);
      default:
        return this.stressTestGeneric(portfolio, historicalData, parameters);
    }
  }
  
  // Market crash stress test
  stressTestMarketCrash(portfolio, historicalData, parameters) {
    const { marketDecline = 0.20, correlationIncrease = 0.3 } = parameters;
    
    // Simulate market crash impact
    const stressedReturns = {};
    const symbols = portfolio.allocations.map(a => a.symbol);
    
    symbols.forEach(symbol => {
      const assetRisk = this.portfolioRiskProfile?.assets[symbol];
      if (assetRisk) {
        // Increase volatility and correlation during crash
        const stressedVolatility = assetRisk.volatility * (1 + correlationIncrease);
        const stressedReturn = assetRisk.meanReturn - (marketDecline * assetRisk.beta || 1);
        
        stressedReturns[symbol] = {
          originalReturn: assetRisk.meanReturn,
          stressedReturn,
          originalVolatility: assetRisk.volatility,
          stressedVolatility
        };
      }
    });
    
    return {
      scenario: 'Market Crash',
      parameters: { marketDecline, correlationIncrease },
      impact: stressedReturns,
      portfolioImpact: this.calculateStressTestPortfolioImpact(portfolio, stressedReturns)
    };
  }
  
  // Interest rate spike stress test
  stressTestInterestRateSpike(portfolio, historicalData, parameters) {
    const { rateIncrease = 0.02, duration = 0.1 } = parameters;
    
    // Simulate interest rate impact on different asset classes
    const stressedReturns = {};
    
    portfolio.allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const assetRisk = this.portfolioRiskProfile?.assets[symbol];
      
      if (assetRisk) {
        let stressedReturn = assetRisk.meanReturn;
        
        // Bonds and rate-sensitive assets
        if (symbol.includes('BOND') || symbol.includes('TLT')) {
          stressedReturn -= rateIncrease * duration;
        }
        // Growth stocks
        else if (symbol.includes('GROWTH') || symbol.includes('TECH')) {
          stressedReturn -= rateIncrease * 0.5;
        }
        
        stressedReturns[symbol] = {
          originalReturn: assetRisk.meanReturn,
          stressedReturn,
          rateSensitivity: symbol.includes('BOND') ? 'high' : 'low'
        };
      }
    });
    
    return {
      scenario: 'Interest Rate Spike',
      parameters: { rateIncrease, duration },
      impact: stressedReturns,
      portfolioImpact: this.calculateStressTestPortfolioImpact(portfolio, stressedReturns)
    };
  }
  
  // Sector rotation stress test
  stressTestSectorRotation(portfolio, historicalData, parameters) {
    const { sectorOutflows = 0.15, sectorInflows = 0.10 } = parameters;
    
    // Simulate sector rotation impact
    const stressedReturns = {};
    
    portfolio.allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const assetRisk = this.portfolioRiskProfile?.assets[symbol];
      
      if (assetRisk) {
        let stressedReturn = assetRisk.meanReturn;
        
        // Apply sector-specific stress
        if (allocation.sector === 'Technology') {
          stressedReturn -= sectorOutflows;
        } else if (allocation.sector === 'Healthcare') {
          stressedReturn += sectorInflows;
        }
        
        stressedReturns[symbol] = {
          originalReturn: assetRisk.meanReturn,
          stressedReturn,
          sector: allocation.sector || 'Unknown'
        };
      }
    });
    
    return {
      scenario: 'Sector Rotation',
      parameters: { sectorOutflows, sectorInflows },
      impact: stressedReturns,
      portfolioImpact: this.calculateStressTestPortfolioImpact(portfolio, stressedReturns)
    };
  }
  
  // Generic stress test
  stressTestGeneric(portfolio, historicalData, parameters) {
    const { returnShock = 0.10, volatilityMultiplier = 1.5 } = parameters;
    
    const stressedReturns = {};
    
    portfolio.allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const assetRisk = this.portfolioRiskProfile?.assets[symbol];
      
      if (assetRisk) {
        const stressedReturn = assetRisk.meanReturn - returnShock;
        const stressedVolatility = assetRisk.volatility * volatilityMultiplier;
        
        stressedReturns[symbol] = {
          originalReturn: assetRisk.meanReturn,
          stressedReturn,
          originalVolatility: assetRisk.volatility,
          stressedVolatility
        };
      }
    });
    
    return {
      scenario: 'Generic Stress Test',
      parameters: { returnShock, volatilityMultiplier },
      impact: stressedReturns,
      portfolioImpact: this.calculateStressTestPortfolioImpact(portfolio, stressedReturns)
    };
  }
  
  // Calculate portfolio impact from stress test
  calculateStressTestPortfolioImpact(portfolio, stressedReturns) {
    let totalImpact = 0;
    let weightedImpact = 0;
    
    portfolio.allocations.forEach(allocation => {
      const symbol = allocation.symbol;
      const stressedData = stressedReturns[symbol];
      
      if (stressedData) {
        const returnImpact = stressedData.stressedReturn - stressedData.originalReturn;
        const weight = allocation.percentage / 100;
        
        totalImpact += returnImpact;
        weightedImpact += returnImpact * weight;
      }
    });
    
    return {
      totalReturnImpact: totalImpact,
      weightedReturnImpact: weightedImpact,
      portfolioValueImpact: portfolio.total_value * weightedImpact
    };
  }
  
  // Get risk analytics results
  getResults() {
    return {
      portfolioRiskProfile: this.portfolioRiskProfile,
      stressTestResults: this.stressTestResults
    };
  }
  
  // Export risk report
  exportRiskReport() {
    if (!this.portfolioRiskProfile) return null;
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: this.portfolioRiskProfile.profile.summary,
      metrics: this.portfolioRiskProfile.portfolio,
      assets: this.portfolioRiskProfile.assets,
      recommendations: this.portfolioRiskProfile.profile.recommendations,
      stressTests: this.stressTestResults
    };
    
    return JSON.stringify(report, null, 2);
  }
}

// Create singleton instance
const advancedRiskAnalytics = new AdvancedRiskAnalytics();

// Export the service and configuration
export { advancedRiskAnalytics, RISK_CONFIG, AdvancedRiskAnalytics };
export default advancedRiskAnalytics;
