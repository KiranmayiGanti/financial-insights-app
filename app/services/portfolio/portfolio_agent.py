#!/usr/bin/env python3
"""
Portfolio Agent - Modern Portfolio Theory optimization with CVXPY
"""

import asyncio
import pickle
import json
import os
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
import numpy as np
import pandas as pd
import yfinance as yf
import cvxpy as cp
from loguru import logger

from app.core.robustness_toolkit import circuit_breaker

class PortfolioAgent:
    """Modern Portfolio Theory optimization agent using CVXPY"""
    
    def __init__(self, redis_client):
        self.redis = redis_client
        self.cov_matrix = None
        self.expected_returns = None
        self.risk_free_rate = 0.05  # 5% risk-free rate
        self.cache_ttl = 3600  # 1 hour cache
        
        # Default portfolio assets
        self.default_assets = ["VTI", "BND", "VEA", "VWO", "AGG"]
        
        # Risk profile configurations
        self.risk_profiles = {
            "conservative": {
                "max_volatility": 0.08,
                "target_return": 0.04,
                "assets": ["BND", "VTI", "AGG"]
            },
            "balanced": {
                "max_volatility": 0.12,
                "target_return": 0.06,
                "assets": ["VTI", "BND", "VEA", "AGG"]
            },
            "aggressive": {
                "max_volatility": 0.18,
                "target_return": 0.08,
                "assets": ["VTI", "VEA", "VWO", "QQQ", "BND"]
            }
        }
    
    async def update_market_data(self, assets: Optional[List[str]] = None) -> bool:
        """
        Refresh market data and update covariance matrix
        
        Args:
            assets: List of asset symbols to update
            
        Returns:
            Success status
        """
        try:
            if assets is None:
                assets = self.default_assets
            
            logger.info(f"Updating market data for {len(assets)} assets: {assets}")
            
            # Try Yahoo Finance first
            try:
                data = await self._fetch_yahoo_finance_data(assets)
                if data is not None:
                    await self._process_market_data(data, assets)
                    return True
                    
            except Exception as e:
                logger.warning(f"Yahoo Finance failed: {e}")
            
            # Fallback to Tiingo
            try:
                data = await self._fetch_tiingo_data(assets)
                if data is not None:
                    await self._process_market_data(data, assets)
                    return True
                    
            except Exception as e:
                logger.warning(f"Tiingo fallback failed: {e}")
            
            # If both fail, use historical data from cache or generate synthetic data
            logger.warning("Both data sources failed, using cached or synthetic data")
            return await self._use_cached_or_synthetic_data(assets)
            
        except Exception as e:
            logger.error(f"Failed to update market data: {e}")
            return False
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=300, name="yahoo_finance")
    async def _fetch_yahoo_finance_data(self, assets: List[str]) -> Optional[pd.DataFrame]:
        """Fetch data from Yahoo Finance API"""
        try:
            # Download historical data
            data = yf.download(
                assets, 
                period="1y", 
                interval="1d",
                progress=False
            )['Close']  # Use 'Close' since auto_adjust=True by default
            
            if data.empty:
                logger.warning("Yahoo Finance returned empty data")
                return None
            
            # Calculate returns
            returns = data.pct_change().dropna()
            
            logger.info(f"Successfully fetched Yahoo Finance data: {returns.shape}")
            return returns
            
        except Exception as e:
            logger.error(f"Yahoo Finance API error: {e}")
            raise
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=300, name="tiingo_api")
    async def _fetch_tiingo_data(self, assets: List[str]) -> Optional[pd.DataFrame]:
        """Fetch data from Tiingo API (fallback)"""
        try:
            # Get Tiingo API key from environment
            tiingo_token = os.getenv("TIINGO_API_KEY", "60aac89f037a99e20fa1a49376118af387709ab3")
            if not tiingo_token:
                raise ValueError("Tiingo API key not configured")
            
            logger.info("Fetching market data from Tiingo API...")
            
            # Calculate date range (1 year of data)
            end_date = datetime.now()
            start_date = end_date - timedelta(days=365)
            
            # Fetch data for each asset
            all_data = {}
            for asset in assets:
                try:
                    # Tiingo daily prices endpoint
                    url = f"https://api.tiingo.com/tiingo/daily/{asset}/prices"
                    headers = {"Authorization": f"Token {tiingo_token}"}
                    params = {
                        "startDate": start_date.strftime("%Y-%m-%d"),
                        "endDate": end_date.strftime("%Y-%m-%d"),
                        "format": "json"
                    }
                    
                    # Make API request
                    response = requests.get(url, headers=headers, params=params, timeout=10)
                    response.raise_for_status()
                    
                    data = response.json()
                    if not data:
                        logger.warning(f"No data returned for {asset}")
                        continue
                    
                    # Extract adjusted close prices and dates
                    prices = []
                    dates = []
                    for item in data:
                        if 'adjClose' in item and 'date' in item:
                            prices.append(item['adjClose'])
                            dates.append(pd.to_datetime(item['date']))
                    
                    if prices:
                        all_data[asset] = dict(zip(dates, prices))
                        logger.info(f"Fetched {len(prices)} data points for {asset}")
                    else:
                        logger.warning(f"No valid price data for {asset}")
                        
                except Exception as e:
                    logger.warning(f"Failed to fetch data for {asset}: {e}")
                    continue
            
            if not all_data:
                logger.warning("No data fetched from Tiingo API")
                return None
            
            # Convert to DataFrame
            df = pd.DataFrame(all_data)
            
            # Forward fill missing values and drop rows with all NaN
            df = df.fillna(method='ffill').dropna()
            
            if df.empty:
                logger.warning("No valid data after processing")
                return None
            
            # Calculate returns
            returns = df.pct_change().dropna()
            
            logger.info(f"Successfully fetched Tiingo data: {returns.shape}")
            return returns
            
        except Exception as e:
            logger.error(f"Tiingo API error: {e}")
            raise
    
    async def _process_market_data(self, returns_data: pd.DataFrame, assets: List[str]) -> None:
        """Process market data and update internal state"""
        try:
            # Calculate covariance matrix
            self.cov_matrix = returns_data.cov()
            
            # Calculate expected returns (annualized)
            self.expected_returns = returns_data.mean() * 252
            
            # Cache the data
            await self._cache_market_data(returns_data, assets)
            
            logger.info(f"Market data processed: covariance matrix {self.cov_matrix.shape}")
            
        except Exception as e:
            logger.error(f"Failed to process market data: {e}")
            raise
    
    async def _cache_market_data(self, returns_data: pd.DataFrame, assets: List[str]) -> None:
        """Cache market data in Redis"""
        try:
            # Cache covariance matrix
            cov_matrix_bytes = pickle.dumps(self.cov_matrix)
            await self.redis.set("cov_matrix", cov_matrix_bytes, ex=self.cache_ttl)
            
            # Cache expected returns
            expected_returns_bytes = pickle.dumps(self.expected_returns)
            await self.redis.set("expected_returns", expected_returns_bytes, ex=self.cache_ttl)
            
            # Cache returns data
            returns_bytes = pickle.dumps(returns_data)
            await self.redis.set("returns_data", returns_bytes, ex=self.cache_ttl)
            
            # Cache assets list
            await self.redis.set("assets", json.dumps(assets), ex=self.cache_ttl)
            
            logger.info("Market data cached in Redis successfully")
            
        except Exception as e:
            logger.warning(f"Failed to cache market data: {e}")
    
    async def _use_cached_or_synthetic_data(self, assets: List[str]) -> bool:
        """Use cached data or generate synthetic data"""
        try:
            # Try to get cached data
            cached_cov = await self.redis.get("cov_matrix")
            cached_returns = await self.redis.get("expected_returns")
            
            if cached_cov and cached_returns:
                self.cov_matrix = pickle.loads(cached_cov)
                self.expected_returns = pickle.loads(cached_returns)
                logger.info("Using cached market data")
                return True
            
            # Generate synthetic data if no cache
            logger.info("Generating synthetic market data")
            await self._generate_synthetic_data(assets)
            return True
            
        except Exception as e:
            logger.error(f"Failed to use cached or synthetic data: {e}")
            return False
    
    async def _generate_synthetic_data(self, assets: List[str]) -> None:
        """Generate synthetic market data for testing"""
        try:
            n_assets = len(assets)
            
            # Generate synthetic covariance matrix
            np.random.seed(42)
            random_matrix = np.random.randn(n_assets, n_assets)
            self.cov_matrix = pd.DataFrame(
                random_matrix @ random_matrix.T / n_assets,
                index=assets,
                columns=assets
            )
            
            # Generate synthetic expected returns
            self.expected_returns = pd.Series(
                np.random.uniform(0.02, 0.12, n_assets),
                index=assets
            )
            
            logger.info("Synthetic market data generated successfully")
            
        except Exception as e:
            logger.error(f"Failed to generate synthetic data: {e}")
            raise
    
    async def optimize(self, risk_profile: str = "balanced", 
                      custom_assets: Optional[List[str]] = None) -> Dict[str, Any]:
        """
        Optimize portfolio using Modern Portfolio Theory
        
        Args:
            risk_profile: Risk profile ('conservative', 'balanced', 'aggressive')
            custom_assets: Custom list of assets to optimize
            
        Returns:
            MCP-compliant portfolio optimization result
        """
        try:
            # Validate risk profile
            if risk_profile not in self.risk_profiles:
                raise ValueError(f"Invalid risk profile: {risk_profile}")
            
            # Use custom assets or profile-specific assets
            assets = custom_assets or self.risk_profiles[risk_profile]["assets"]
            
            # Check cache first
            cache_key = f"portfolio_{risk_profile}_{'_'.join(sorted(assets))}"
            cached_result = await self.redis.get(cache_key)
            
            if cached_result:
                logger.info(f"Returning cached portfolio for {risk_profile}")
                return pickle.loads(cached_result)
            
            # Ensure market data is available
            if self.cov_matrix is None or self.expected_returns is None:
                await self.update_market_data(assets)
            
            # Filter data for requested assets
            cov_matrix = self.cov_matrix.loc[assets, assets]
            expected_returns = self.expected_returns[assets]
            
            # Run optimization
            optimization_result = await self._run_optimization(
                assets, cov_matrix, expected_returns, risk_profile
            )
            
            # Cache the result
            await self.redis.set(
                cache_key, 
                pickle.dumps(optimization_result), 
                ex=self.cache_ttl
            )
            
            logger.info(f"Portfolio optimization completed for {risk_profile}")
            return optimization_result
            
        except Exception as e:
            logger.error(f"Portfolio optimization failed: {e}")
            raise
    
    async def _run_optimization(self, assets: List[str], cov_matrix: pd.DataFrame, 
                               expected_returns: pd.Series, risk_profile: str) -> Dict[str, Any]:
        """Run CVXPY optimization"""
        try:
            n_assets = len(assets)
            
            # Get risk profile constraints
            profile_config = self.risk_profiles[risk_profile]
            max_volatility = profile_config["max_volatility"]
            target_return = profile_config["target_return"]
            
            # Define optimization variables
            weights = cp.Variable(n_assets)
            
            # Expected portfolio return
            portfolio_return = expected_returns @ weights
            
            # Portfolio volatility (risk)
            portfolio_volatility = cp.sqrt(cp.quad_form(weights, cov_matrix.values))
            
            # Sharpe ratio objective (maximize)
            sharpe_objective = (portfolio_return - self.risk_free_rate) / portfolio_volatility
            
            # Constraints
            constraints = [
                cp.sum(weights) == 1,  # Weights sum to 1
                weights >= 0,  # No short selling
                portfolio_volatility <= max_volatility,  # Risk constraint
                portfolio_return >= target_return  # Return constraint
            ]
            
            # Optimization problem
            problem = cp.Problem(
                cp.Maximize(sharpe_objective),
                constraints
            )
            
            # Solve the problem
            problem.solve()
            
            if problem.status not in ["infeasible", "unbounded"]:
                # Extract results
                optimal_weights = weights.value
                optimal_return = portfolio_return.value
                optimal_volatility = portfolio_volatility.value
                
                # Calculate Sharpe ratio
                sharpe_ratio = (optimal_return - self.risk_free_rate) / optimal_volatility
                
                # Create portfolio dictionary
                portfolio = dict(zip(assets, optimal_weights))
                
                # MCP-compliant response
                result = {
                    "portfolio": portfolio,
                    "sharpe_ratio": round(float(sharpe_ratio), 3),
                    "context": {
                        "risk_free_rate": self.risk_free_rate,
                        "last_updated": datetime.now().isoformat(),
                        "risk_profile": risk_profile,
                        "expected_return": round(float(optimal_return), 4),
                        "volatility": round(float(optimal_volatility), 4),
                        "assets_count": len(assets)
                    }
                }
                
                return result
            else:
                raise ValueError(f"Optimization problem {problem.status}")
                
        except Exception as e:
            logger.error(f"Optimization failed: {e}")
            raise
    
    async def get_portfolio_metrics(self, portfolio: Dict[str, float], 
                                  assets: Optional[List[str]] = None) -> Dict[str, Any]:
        """Calculate portfolio metrics for given weights"""
        try:
            if assets is None:
                assets = list(portfolio.keys())
            
            if self.cov_matrix is None or self.expected_returns is None:
                await self.update_market_data(assets)
            
            # Filter data for portfolio assets
            cov_matrix = self.cov_matrix.loc[assets, assets]
            expected_returns = self.expected_returns[assets]
            
            # Convert portfolio to numpy array
            weights = np.array([portfolio[asset] for asset in assets])
            
            # Calculate metrics
            expected_return = float(expected_returns @ weights)
            volatility = float(np.sqrt(weights @ cov_matrix.values @ weights))
            sharpe_ratio = (expected_return - self.risk_free_rate) / volatility
            
            return {
                "expected_return": round(expected_return, 4),
                "volatility": round(volatility, 4),
                "sharpe_ratio": round(sharpe_ratio, 3),
                "risk_free_rate": self.risk_free_rate,
                "assets": assets,
                "weights": portfolio
            }
            
        except Exception as e:
            logger.error(f"Failed to calculate portfolio metrics: {e}")
            raise
    
    async def get_available_risk_profiles(self) -> Dict[str, Any]:
        """Get available risk profiles and their configurations"""
        try:
            profiles = {}
            for name, config in self.risk_profiles.items():
                profiles[name] = {
                    "max_volatility": config["max_volatility"],
                    "target_return": config["target_return"],
                    "assets": config["assets"],
                    "description": f"{name.capitalize()} risk profile with {config['max_volatility']*100:.1f}% max volatility"
                }
            
            return {
                "risk_profiles": profiles,
                "total_profiles": len(profiles),
                "context": {
                    "last_updated": datetime.now().isoformat(),
                    "description": "Available risk profiles for portfolio optimization"
                }
            }
            
        except Exception as e:
            logger.error(f"Failed to get risk profiles: {e}")
            raise
    
    async def close(self):
        """Close connections"""
        try:
            if hasattr(self.redis, 'close'):
                await self.redis.close()
        except Exception as e:
            logger.warning(f"Error closing Redis connection: {e}")
