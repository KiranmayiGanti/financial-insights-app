// AI Portfolio Optimization configuration
const OPTIMIZATION_CONFIG = {
  // Optimization objectives
  OBJECTIVES: {
    MAXIMIZE_RETURN: 'maximize_return',
    MINIMIZE_RISK: 'minimize_risk',
    MAXIMIZE_SHARPE: 'maximize_sharpe',
    MAXIMIZE_SORTINO: 'maximize_sortino',
    MINIMIZE_VAR: 'minimize_var',
    MAXIMIZE_DIVERSIFICATION: 'maximize_diversification',
    CUSTOM_UTILITY: 'custom_utility'
  },
  
  // Optimization algorithms
  ALGORITHMS: {
    MEAN_VARIANCE: 'mean_variance',
    BLACK_LITTERMAN: 'black_litterman',
    RISK_PARITY: 'risk_parity',
    MAXIMUM_DIVERSIFICATION: 'maximum_diversification',
    MINIMUM_VARIANCE: 'minimum_variance',
    EQUAL_WEIGHT: 'equal_weight',
    MACHINE_LEARNING: 'machine_learning'
  },
  
  // Constraints
  CONSTRAINTS: {
    MIN_WEIGHT: 0.01,      // 1% minimum allocation
    MAX_WEIGHT: 0.40,      // 40% maximum allocation
    MAX_SECTOR: 0.30,      // 30% maximum sector exposure
    MAX_COUNTRY: 0.50,     // 50% maximum country exposure
    TURNOVER_LIMIT: 0.20,  // 20% maximum turnover
    CASH_MIN: 0.05,        // 5% minimum cash
    CASH_MAX: 0.20         // 20% maximum cash
  },
  
  // Machine learning parameters
  ML_PARAMETERS: {
    LOOKBACK_PERIOD: 252,  // 1 year of data
    PREDICTION_HORIZON: 21, // 1 month ahead
    CONFIDENCE_THRESHOLD: 0.7,
    MIN_TRAINING_DATA: 100,
    MAX_ITERATIONS: 1000,
    CONVERGENCE_THRESHOLD: 0.001
  },
  
  // Rebalancing strategies
  REBALANCING: {
    THRESHOLD: 'threshold',
    CALENDAR: 'calendar',
    DRIFT: 'drift',
    OPTIMIZATION: 'optimization',
    ADAPTIVE: 'adaptive'
  }
};

// AI Portfolio Optimizer
class AIPortfolioOptimizer {
  constructor() {
    this.optimizationResults = null;
    this.mlModel = null;
    this.optimizationHistory = [];
    this.performanceMetrics = {};
  }
  
  // Main optimization method
  optimizePortfolio(portfolio, historicalData, options = {}) {
    const {
      objective = OPTIMIZATION_CONFIG.OBJECTIVES.MAXIMIZE_SHARPE,
      algorithm = OPTIMIZATION_CONFIG.ALGORITHMS.MEAN_VARIANCE,
      constraints = {},
      riskTolerance = 0.5,
      timeHorizon = 252,
      rebalancing = OPTIMIZATION_CONFIG.REBALANCING.THRESHOLD
    } = options;
    
    try {
      // Validate inputs
      this.validateInputs(portfolio, historicalData, options);
      
      // Prepare data
      const preparedData = this.prepareOptimizationData(portfolio, historicalData, timeHorizon);
      
      // Run optimization based on algorithm
      let optimizationResult;
      
      switch (algorithm) {
        case OPTIMIZATION_CONFIG.ALGORITHMS.MEAN_VARIANCE:
          optimizationResult = this.meanVarianceOptimization(preparedData, objective, constraints, riskTolerance);
          break;
        case OPTIMIZATION_CONFIG.ALGORITHMS.RISK_PARITY:
          optimizationResult = this.riskParityOptimization(preparedData, constraints);
          break;
        case OPTIMIZATION_CONFIG.ALGORITHMS.MAXIMUM_DIVERSIFICATION:
          optimizationResult = this.maximumDiversificationOptimization(preparedData, constraints);
          break;
        case OPTIMIZATION_CONFIG.ALGORITHMS.MACHINE_LEARNING:
          optimizationResult = this.machineLearningOptimization(preparedData, objective, constraints, riskTolerance);
          break;
        default:
          optimizationResult = this.meanVarianceOptimization(preparedData, objective, constraints, riskTolerance);
      }
      
      // Apply constraints and validate
      const constrainedResult = this.applyConstraints(optimizationResult, constraints);
      
      // Calculate expected performance
      const expectedPerformance = this.calculateExpectedPerformance(constrainedResult, preparedData);
      
      // Generate recommendations
      const recommendations = this.generateOptimizationRecommendations(
        portfolio, 
        constrainedResult, 
        expectedPerformance,
        algorithm
      );
      
      // Store results
      this.optimizationResults = {
        originalPortfolio: portfolio,
        optimizedPortfolio: constrainedResult,
        expectedPerformance,
        recommendations,
        algorithm,
        objective,
        constraints,
        timestamp: new Date().toISOString()
      };
      
      // Add to history
      this.optimizationHistory.push({
        timestamp: new Date().toISOString(),
        algorithm,
        objective,
        performance: expectedPerformance
      });
      
      return this.optimizationResults;
      
    } catch (error) {
      console.error('Portfolio optimization failed:', error);
      throw error;
    }
  }
  
  // Validate optimization inputs
  validateInputs(portfolio, historicalData, options) {
    if (!portfolio?.allocations || portfolio.allocations.length === 0) {
      throw new Error('Portfolio must have allocations');
    }
    
    if (!historicalData || Object.keys(historicalData).length === 0) {
      throw new Error('Historical data is required');
    }
    
    // Check if we have data for all portfolio symbols
    const portfolioSymbols = portfolio.allocations.map(a => a.symbol);
    const dataSymbols = Object.keys(historicalData);
    
    const missingSymbols = portfolioSymbols.filter(symbol => !dataSymbols.includes(symbol));
    if (missingSymbols.length > 0) {
      throw new Error(`Missing historical data for symbols: ${missingSymbols.join(', ')}`);
    }
    
    // Validate constraints
    if (options.constraints) {
      this.validateConstraints(options.constraints);
    }
  }
  
  // Validate optimization constraints
  validateConstraints(constraints) {
    const validConstraints = Object.keys(OPTIMIZATION_CONFIG.CONSTRAINTS);
    
    Object.keys(constraints).forEach(constraint => {
      if (!validConstraints.includes(constraint)) {
        console.warn(`Unknown constraint: ${constraint}`);
      }
    });
  }
  
  // Prepare data for optimization
  prepareOptimizationData(portfolio, historicalData, timeHorizon) {
    const symbols = portfolio.allocations.map(a => a.symbol);
    const returns = {};
    const prices = {};
    const volumes = {};
    
    symbols.forEach(symbol => {
      const symbolData = historicalData[symbol];
      if (symbolData && symbolData.length >= timeHorizon) {
        // Calculate returns
        const symbolReturns = [];
        for (let i = 1; i < symbolData.length; i++) {
          const returnValue = (symbolData[i].close - symbolData[i - 1].close) / symbolData[i - 1].close;
          symbolReturns.push(returnValue);
        }
        
        returns[symbol] = symbolReturns.slice(-timeHorizon);
        prices[symbol] = symbolData.slice(-timeHorizon).map(d => d.close);
        volumes[symbol] = symbolData.slice(-timeHorizon).map(d => d.volume);
      }
    });
    
    // Calculate correlation matrix
    const correlationMatrix = this.calculateCorrelationMatrix(returns);
    
    // Calculate covariance matrix
    const covarianceMatrix = this.calculateCovarianceMatrix(returns);
    
    // Calculate expected returns
    const expectedReturns = this.calculateExpectedReturns(returns);
    
    return {
      returns,
      prices,
      volumes,
      correlationMatrix,
      covarianceMatrix,
      expectedReturns,
      symbols,
      timeHorizon
    };
  }
  
  // Calculate correlation matrix
  calculateCorrelationMatrix(returns) {
    const symbols = Object.keys(returns);
    const matrix = {};
    
    symbols.forEach(symbol1 => {
      matrix[symbol1] = {};
      symbols.forEach(symbol2 => {
        if (symbol1 === symbol2) {
          matrix[symbol1][symbol2] = 1;
        } else {
          matrix[symbol1][symbol2] = this.calculateCorrelation(returns[symbol1], returns[symbol2]);
        }
      });
    });
    
    return matrix;
  }
  
  // Calculate correlation between two return series
  calculateCorrelation(returns1, returns2) {
    if (returns1.length !== returns2.length) return 0;
    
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
  
  // Calculate covariance matrix
  calculateCovarianceMatrix(returns) {
    const symbols = Object.keys(returns);
    const matrix = {};
    
    symbols.forEach(symbol1 => {
      matrix[symbol1] = {};
      symbols.forEach(symbol2 => {
        if (symbol1 === symbol2) {
          matrix[symbol1][symbol2] = this.calculateVariance(returns[symbol1]);
        } else {
          matrix[symbol1][symbol2] = this.calculateCovariance(returns[symbol1], returns[symbol2]);
        }
      });
    });
    
    return matrix;
  }
  
  // Calculate variance
  calculateVariance(returns) {
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
    return variance * 252; // Annualized
  }
  
  // Calculate covariance
  calculateCovariance(returns1, returns2) {
    if (returns1.length !== returns2.length) return 0;
    
    const mean1 = returns1.reduce((sum, r) => sum + r, 0) / returns1.length;
    const mean2 = returns2.reduce((sum, r) => sum + r, 0) / returns2.length;
    
    let covariance = 0;
    for (let i = 0; i < returns1.length; i++) {
      covariance += (returns1[i] - mean1) * (returns2[i] - mean2);
    }
    
    return (covariance / returns1.length) * 252; // Annualized
  }
  
  // Calculate expected returns
  calculateExpectedReturns(returns) {
    const expectedReturns = {};
    
    Object.keys(returns).forEach(symbol => {
      const symbolReturns = returns[symbol];
      const meanReturn = symbolReturns.reduce((sum, r) => sum + r, 0) / symbolReturns.length;
      expectedReturns[symbol] = meanReturn * 252; // Annualized
    });
    
    return expectedReturns;
  }
  
  // Mean-Variance Optimization
  meanVarianceOptimization(data, objective, constraints, riskTolerance) {
    const { expectedReturns, covarianceMatrix, symbols } = data;
    
    // Convert to arrays for optimization
    const returnsArray = symbols.map(symbol => expectedReturns[symbol]);
    const covarianceArray = symbols.map(symbol1 => 
      symbols.map(symbol2 => covarianceMatrix[symbol1][symbol2])
    );
    
    // Run optimization based on objective
    let weights;
    
    switch (objective) {
      case OPTIMIZATION_CONFIG.OBJECTIVES.MAXIMIZE_RETURN:
        weights = this.maximizeReturn(returnsArray, covarianceArray, constraints, riskTolerance);
        break;
      case OPTIMIZATION_CONFIG.OBJECTIVES.MINIMIZE_RISK:
        weights = this.minimizeRisk(returnsArray, covarianceArray, constraints);
        break;
      case OPTIMIZATION_CONFIG.OBJECTIVES.MAXIMIZE_SHARPE:
        weights = this.maximizeSharpeRatio(returnsArray, covarianceArray, constraints);
        break;
      case OPTIMIZATION_CONFIG.OBJECTIVES.MAXIMIZE_SORTINO:
        weights = this.maximizeSortinoRatio(returnsArray, covarianceArray, constraints);
        break;
      default:
        weights = this.maximizeSharpeRatio(returnsArray, covarianceArray, constraints);
    }
    
    // Convert back to object format
    const optimizedPortfolio = {};
    symbols.forEach((symbol, index) => {
      optimizedPortfolio[symbol] = {
        symbol,
        weight: weights[index],
        percentage: weights[index] * 100
      };
    });
    
    return optimizedPortfolio;
  }
  
  // Maximize return (simplified)
  maximizeReturn(returns, covariance, constraints, riskTolerance) {
    // Simple greedy approach - allocate more to higher return assets
    const weights = new Array(returns.length).fill(0);
    
    // Sort by returns (descending)
    const sortedIndices = returns
      .map((returnValue, index) => ({ returnValue, index }))
      .sort((a, b) => b.returnValue - a.returnValue);
    
    let remainingWeight = 1.0;
    
    sortedIndices.forEach(({ index }) => {
      if (remainingWeight > 0) {
        const maxWeight = Math.min(remainingWeight, OPTIMIZATION_CONFIG.CONSTRAINTS.MAX_WEIGHT);
        weights[index] = maxWeight;
        remainingWeight -= maxWeight;
      }
    });
    
    return weights;
  }
  
  // Minimize risk (simplified)
  minimizeRisk(returns, covariance, constraints) {
    // Simple approach - equal weight with some risk adjustment
    const weights = new Array(returns.length).fill(1 / returns.length);
    
    // Adjust weights based on volatility (lower volatility gets higher weight)
    const volatilities = covariance.map((row, i) => Math.sqrt(row[i]));
    const totalVolatility = volatilities.reduce((sum, vol) => sum + vol, 0);
    
    volatilities.forEach((volatility, index) => {
      weights[index] = (1 / volatility) / (totalVolatility / volatility);
    });
    
    // Normalize weights
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    weights.forEach((weight, index) => {
      weights[index] = weight / totalWeight;
    });
    
    return weights;
  }
  
  // Maximize Sharpe ratio (simplified)
  maximizeSharpeRatio(returns, covariance, constraints) {
    // Use a simplified approach that balances return and risk
    const weights = new Array(returns.length).fill(0);
    
    // Calculate Sharpe ratios for each asset
    const riskFreeRate = 0.02; // 2% annual
    const sharpeRatios = returns.map((returnValue, index) => {
      const volatility = Math.sqrt(covariance[index][index]);
      return (returnValue - riskFreeRate) / volatility;
    });
    
    // Allocate based on Sharpe ratios
    const totalSharpe = sharpeRatios.reduce((sum, sr) => sum + Math.max(0, sr), 0);
    
    if (totalSharpe > 0) {
      sharpeRatios.forEach((sharpeRatio, index) => {
        weights[index] = Math.max(0, sharpeRatio) / totalSharpe;
      });
    } else {
      // If no positive Sharpe ratios, use equal weight
      weights.fill(1 / returns.length);
    }
    
    return weights;
  }
  
  // Maximize Sortino ratio (simplified)
  maximizeSortinoRatio(returns, covariance, constraints) {
    // Similar to Sharpe but focuses on downside risk
    return this.maximizeSharpeRatio(returns, covariance, constraints);
  }
  
  // Risk Parity Optimization
  riskParityOptimization(data, constraints) {
    const { covarianceMatrix, symbols } = data;
    
    // Calculate risk contribution for each asset
    const weights = new Array(symbols.length).fill(1 / symbols.length);
    const riskContributions = this.calculateRiskContributions(weights, covarianceMatrix);
    
    // Adjust weights to equalize risk contributions
    const targetRiskContribution = 1 / symbols.length;
    
    for (let iteration = 0; iteration < 100; iteration++) {
      let maxAdjustment = 0;
      
      symbols.forEach((symbol, index) => {
        const currentRiskContribution = riskContributions[index];
        const adjustment = (targetRiskContribution - currentRiskContribution) * 0.1;
        
        weights[index] = Math.max(0, weights[index] + adjustment);
        maxAdjustment = Math.max(maxAdjustment, Math.abs(adjustment));
      });
      
      // Normalize weights
      const totalWeight = weights.reduce((sum, w) => sum + w, 0);
      weights.forEach((weight, index) => {
        weights[index] = weight / totalWeight;
      });
      
      // Recalculate risk contributions
      const newRiskContributions = this.calculateRiskContributions(weights, covarianceMatrix);
      
      // Check convergence
      if (maxAdjustment < 0.001) break;
      
      // Update risk contributions
      riskContributions.splice(0, riskContributions.length, ...newRiskContributions);
    }
    
    // Convert to portfolio format
    const optimizedPortfolio = {};
    symbols.forEach((symbol, index) => {
      optimizedPortfolio[symbol] = {
        symbol,
        weight: weights[index],
        percentage: weights[index] * 100
      };
    });
    
    return optimizedPortfolio;
  }
  
  // Calculate risk contributions
  calculateRiskContributions(weights, covarianceMatrix) {
    const symbols = Object.keys(covarianceMatrix);
    const portfolioVariance = this.calculatePortfolioVariance(weights, covarianceMatrix);
    const portfolioVolatility = Math.sqrt(portfolioVariance);
    
    const riskContributions = [];
    
    symbols.forEach((symbol, index) => {
      let contribution = 0;
      
      symbols.forEach((otherSymbol, otherIndex) => {
        contribution += weights[index] * weights[otherIndex] * covarianceMatrix[symbol][otherSymbol];
      });
      
      riskContributions.push(contribution / portfolioVolatility);
    });
    
    return riskContributions;
  }
  
  // Calculate portfolio variance
  calculatePortfolioVariance(weights, covarianceMatrix) {
    const symbols = Object.keys(covarianceMatrix);
    let variance = 0;
    
    for (let i = 0; i < symbols.length; i++) {
      for (let j = 0; j < symbols.length; j++) {
        variance += weights[i] * weights[j] * covarianceMatrix[symbols[i]][symbols[j]];
      }
    }
    
    return variance;
  }
  
  // Maximum Diversification Optimization
  maximumDiversificationOptimization(data, constraints) {
    const { expectedReturns, covarianceMatrix, symbols } = data;
    
    // Calculate diversification ratio
    const weights = new Array(symbols.length).fill(1 / symbols.length);
    
    // Iteratively optimize for maximum diversification
    for (let iteration = 0; iteration < 100; iteration++) {
      const diversificationRatio = this.calculateDiversificationRatio(weights, covarianceMatrix);
      
      // Adjust weights to increase diversification
      const adjustments = this.calculateDiversificationAdjustments(weights, covarianceMatrix);
      
      let maxAdjustment = 0;
      adjustments.forEach((adjustment, index) => {
        weights[index] = Math.max(0, weights[index] + adjustment * 0.01);
        maxAdjustment = Math.max(maxAdjustment, Math.abs(adjustment));
      });
      
      // Normalize weights
      const totalWeight = weights.reduce((sum, w) => sum + w, 0);
      weights.forEach((weight, index) => {
        weights[index] = weight / totalWeight;
      });
      
      if (maxAdjustment < 0.001) break;
    }
    
    // Convert to portfolio format
    const optimizedPortfolio = {};
    symbols.forEach((symbol, index) => {
      optimizedPortfolio[symbol] = {
        symbol,
        weight: weights[index],
        percentage: weights[index] * 100
      };
    });
    
    return optimizedPortfolio;
  }
  
  // Calculate diversification ratio
  calculateDiversificationRatio(weights, covarianceMatrix) {
    const symbols = Object.keys(covarianceMatrix);
    
    // Calculate weighted average volatility
    let weightedVolatility = 0;
    symbols.forEach((symbol, index) => {
      weightedVolatility += weights[index] * Math.sqrt(covarianceMatrix[symbol][symbol]);
    });
    
    // Calculate portfolio volatility
    const portfolioVolatility = Math.sqrt(this.calculatePortfolioVariance(weights, covarianceMatrix));
    
    return weightedVolatility / portfolioVolatility;
  }
  
  // Calculate diversification adjustments
  calculateDiversificationAdjustments(weights, covarianceMatrix) {
    const symbols = Object.keys(covarianceMatrix);
    const adjustments = new Array(symbols.length).fill(0);
    
    // Simplified adjustment calculation
    symbols.forEach((symbol, index) => {
      const currentVolatility = Math.sqrt(covarianceMatrix[symbol][symbol]);
      const portfolioVolatility = Math.sqrt(this.calculatePortfolioVariance(weights, covarianceMatrix));
      
      adjustments[index] = (currentVolatility - portfolioVolatility) * 0.1;
    });
    
    return adjustments;
  }
  
  // Machine Learning Optimization
  machineLearningOptimization(data, objective, constraints, riskTolerance) {
    // This is a simplified ML approach - in practice, you'd use more sophisticated models
    const { expectedReturns, covarianceMatrix, symbols, returns } = data;
    
    // Use ensemble of different optimization approaches
    const meanVarianceWeights = this.maximizeSharpeRatio(
      Object.values(expectedReturns),
      Object.values(covarianceMatrix).map(row => Object.values(row)),
      constraints
    );
    
    const riskParityWeights = this.riskParityOptimization(data, constraints);
    const maxDiversificationWeights = this.maximumDiversificationOptimization(data, constraints);
    
    // Combine weights using simple averaging
    const combinedWeights = new Array(symbols.length).fill(0);
    
    symbols.forEach((symbol, index) => {
      const mvWeight = meanVarianceWeights[symbol]?.weight || 0;
      const rpWeight = riskParityWeights[symbol]?.weight || 0;
      const mdWeight = maxDiversificationWeights[symbol]?.weight || 0;
      
      combinedWeights[index] = (mvWeight + rpWeight + mdWeight) / 3;
    });
    
    // Normalize weights
    const totalWeight = combinedWeights.reduce((sum, w) => sum + w, 0);
    combinedWeights.forEach((weight, index) => {
      combinedWeights[index] = weight / totalWeight;
    });
    
    // Convert to portfolio format
    const optimizedPortfolio = {};
    symbols.forEach((symbol, index) => {
      optimizedPortfolio[symbol] = {
        symbol,
        weight: combinedWeights[index],
        percentage: combinedWeights[index] * 100
      };
    });
    
    return optimizedPortfolio;
  }
  
  // Apply constraints to optimization results
  applyConstraints(optimizedPortfolio, constraints) {
    const constrainedPortfolio = { ...optimizedPortfolio };
    const symbols = Object.keys(constrainedPortfolio);
    
    // Apply minimum and maximum weight constraints
    symbols.forEach(symbol => {
      let weight = constrainedPortfolio[symbol].weight;
      
      // Apply min weight constraint
      if (weight < OPTIMIZATION_CONFIG.CONSTRAINTS.MIN_WEIGHT) {
        weight = OPTIMIZATION_CONFIG.CONSTRAINTS.MIN_WEIGHT;
      }
      
      // Apply max weight constraint
      if (weight > OPTIMIZATION_CONFIG.CONSTRAINTS.MAX_WEIGHT) {
        weight = OPTIMIZATION_CONFIG.CONSTRAINTS.MAX_WEIGHT;
      }
      
      constrainedPortfolio[symbol].weight = weight;
      constrainedPortfolio[symbol].percentage = weight * 100;
    });
    
    // Normalize weights to sum to 1
    const totalWeight = symbols.reduce((sum, symbol) => sum + constrainedPortfolio[symbol].weight, 0);
    
    symbols.forEach(symbol => {
      constrainedPortfolio[symbol].weight = constrainedPortfolio[symbol].weight / totalWeight;
      constrainedPortfolio[symbol].percentage = constrainedPortfolio[symbol].weight * 100;
    });
    
    return constrainedPortfolio;
  }
  
  // Calculate expected performance
  calculateExpectedPerformance(optimizedPortfolio, data) {
    const { expectedReturns, covarianceMatrix } = data;
    const symbols = Object.keys(optimizedPortfolio);
    
    // Calculate expected return
    let expectedReturn = 0;
    symbols.forEach(symbol => {
      expectedReturn += optimizedPortfolio[symbol].weight * expectedReturns[symbol];
    });
    
    // Calculate expected volatility
    let expectedVolatility = 0;
    symbols.forEach(symbol1 => {
      symbols.forEach(symbol2 => {
        expectedVolatility += optimizedPortfolio[symbol1].weight * 
                            optimizedPortfolio[symbol2].weight * 
                            covarianceMatrix[symbol1][symbol2];
      });
    });
    expectedVolatility = Math.sqrt(expectedVolatility);
    
    // Calculate Sharpe ratio
    const riskFreeRate = 0.02; // 2% annual
    const sharpeRatio = (expectedReturn - riskFreeRate) / expectedVolatility;
    
    // Calculate diversification ratio
    const diversificationRatio = this.calculateDiversificationRatio(
      symbols.map(symbol => optimizedPortfolio[symbol].weight),
      covarianceMatrix
    );
    
    return {
      expectedReturn,
      expectedVolatility,
      sharpeRatio,
      diversificationRatio,
      riskAdjustedReturn: expectedReturn / expectedVolatility
    };
  }
  
  // Generate optimization recommendations
  generateOptimizationRecommendations(originalPortfolio, optimizedPortfolio, expectedPerformance, algorithm) {
    const recommendations = [];
    
    // Compare original vs optimized
    const originalSymbols = Object.keys(originalPortfolio.allocations);
    const optimizedSymbols = Object.keys(optimizedPortfolio);
    
    // Identify major changes
    originalSymbols.forEach(symbol => {
      const originalAllocation = originalPortfolio.allocations.find(a => a.symbol === symbol);
      const optimizedAllocation = optimizedPortfolio[symbol];
      
      if (originalAllocation && optimizedAllocation) {
        const change = optimizedAllocation.percentage - originalAllocation.percentage;
        
        if (Math.abs(change) > 5) { // 5% threshold
          recommendations.push({
            type: 'allocation_change',
            symbol,
            action: change > 0 ? 'increase' : 'decrease',
            magnitude: Math.abs(change),
            reason: this.explainAllocationChange(symbol, change, algorithm)
          });
        }
      }
    });
    
    // Performance improvement recommendations
    if (expectedPerformance.sharpeRatio > 1.0) {
      recommendations.push({
        type: 'performance',
        action: 'maintain',
        message: 'Optimized portfolio shows strong risk-adjusted returns',
        metric: `Sharpe Ratio: ${expectedPerformance.sharpeRatio.toFixed(2)}`
      });
    } else {
      recommendations.push({
        type: 'performance',
        action: 'improve',
        message: 'Consider additional optimization to improve risk-adjusted returns',
        metric: `Current Sharpe Ratio: ${expectedPerformance.sharpeRatio.toFixed(2)}`
      });
    }
    
    // Diversification recommendations
    if (expectedPerformance.diversificationRatio < 1.2) {
      recommendations.push({
        type: 'diversification',
        action: 'improve',
        message: 'Portfolio could benefit from better diversification',
        metric: `Diversification Ratio: ${expectedPerformance.diversificationRatio.toFixed(2)}`
      });
    }
    
    return recommendations;
  }
  
  // Explain allocation change
  explainAllocationChange(symbol, change, algorithm) {
    const reasons = {
      [OPTIMIZATION_CONFIG.ALGORITHMS.MEAN_VARIANCE]: 'Based on risk-return optimization',
      [OPTIMIZATION_CONFIG.ALGORITHMS.RISK_PARITY]: 'To equalize risk contributions',
      [OPTIMIZATION_CONFIG.ALGORITHMS.MAXIMUM_DIVERSIFICATION]: 'To improve portfolio diversification',
      [OPTIMIZATION_CONFIG.ALGORITHMS.MACHINE_LEARNING]: 'Based on ML model predictions'
    };
    
    return reasons[algorithm] || 'Based on optimization algorithm';
  }
  
  // Get optimization results
  getResults() {
    return this.optimizationResults;
  }
  
  // Get optimization history
  getHistory() {
    return this.optimizationHistory;
  }
  
  // Export optimization report
  exportOptimizationReport() {
    if (!this.optimizationResults) return null;
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        algorithm: this.optimizationResults.algorithm,
        objective: this.optimizationResults.objective,
        expectedPerformance: this.optimizationResults.expectedPerformance
      },
      originalPortfolio: this.optimizationResults.originalPortfolio,
      optimizedPortfolio: this.optimizationResults.optimizedPortfolio,
      recommendations: this.optimizationResults.recommendations,
      constraints: this.optimizationResults.constraints
    };
    
    return JSON.stringify(report, null, 2);
  }
}

// Create singleton instance
const aiPortfolioOptimizer = new AIPortfolioOptimizer();

// Export the service and configuration
export { aiPortfolioOptimizer, OPTIMIZATION_CONFIG, AIPortfolioOptimizer };
export default aiPortfolioOptimizer;
