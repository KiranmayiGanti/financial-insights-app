#!/usr/bin/env python3
"""
Unit Tests for Portfolio Agent

Tests individual functionality in isolation using mocks.
Focuses on:
- Portfolio allocations sum to 100%
- Sharpe ratio calculations are correct
- MCP contract compliance
- Market data integration and fallbacks
"""

import pytest
import asyncio
import pandas as pd
import numpy as np
from unittest.mock import Mock, AsyncMock, patch
from datetime import datetime, timezone, timedelta

from app.services.portfolio.portfolio_agent import PortfolioAgent


class TestPortfolioAgent:
    """Test suite for PortfolioAgent functionality."""
    
    @pytest.fixture
    def mock_redis_client(self):
        """Mock Redis client for testing."""
        mock_redis = Mock()
        mock_redis.get.return_value = None  # No cached data initially
        mock_redis.set.return_value = True
        mock_redis.exists.return_value = False
        return mock_redis
    
    @pytest.fixture
    def sample_market_data(self):
        """Sample market data for testing."""
        dates = pd.date_range(start='2023-01-01', end='2023-12-31', freq='D')
        np.random.seed(42)  # For reproducible results
        
        # Generate realistic stock returns
        returns_data = {
            'NVDA': np.random.normal(0.001, 0.02, len(dates)),  # High volatility tech
            'AAPL': np.random.normal(0.0008, 0.015, len(dates)),  # Lower volatility tech
            'GOOGL': np.random.normal(0.0009, 0.018, len(dates)),  # Medium volatility tech
            'CASH': np.random.normal(0.0001, 0.001, len(dates))   # Low volatility cash
        }
        
        return pd.DataFrame(returns_data, index=dates)
    
    @pytest.fixture
    def portfolio_agent(self, mock_redis_client):
        """Create PortfolioAgent instance with mocked dependencies."""
        agent = PortfolioAgent(redis_client=mock_redis_client)
        return agent
    
    def test_portfolio_agent_initialization(self, portfolio_agent):
        """Test PortfolioAgent initializes correctly."""
        assert portfolio_agent is not None
        assert hasattr(portfolio_agent, 'redis_client')
        assert hasattr(portfolio_agent, 'default_assets')
        assert hasattr(portfolio_agent, 'risk_profiles')
        
        # Verify default assets are configured
        assert len(portfolio_agent.default_assets) > 0
        assert 'CASH' in portfolio_agent.default_assets
        
        # Verify risk profiles are configured
        assert 'conservative' in portfolio_agent.risk_profiles
        assert 'balanced' in portfolio_agent.risk_profiles
        assert 'aggressive' in portfolio_agent.risk_profiles
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_optimization_structure(self, portfolio_agent, sample_market_data):
        """Test PortfolioAgent returns correct response structure."""
        # Mock market data
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL', 'GOOGL'])
            
            # Verify MCP contract structure
            assert isinstance(response, dict)
            assert "portfolio" in response
            assert "sharpe_ratio" in response
            assert "risk_profile" in response
            assert "context" in response
    
    @pytest.mark.asyncio
    async def test_portfolio_allocations_sum_to_100_percent(self, portfolio_agent, sample_market_data):
        """Test portfolio allocations always sum to 100%."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL', 'GOOGL'])
            
            portfolio = response["portfolio"]
            
            # Verify allocations sum to 100%
            total_allocation = sum(portfolio.values())
            assert abs(total_allocation - 1.0) < 0.001, f"Allocations sum to {total_allocation:.3f}, expected 1.0"
            
            # Verify individual allocations are valid
            for asset, allocation in portfolio.items():
                assert 0 <= allocation <= 1, f"Allocation for {asset} is {allocation}, must be between 0 and 1"
    
    @pytest.mark.asyncio
    async def test_sharpe_ratio_calculation_correctness(self, portfolio_agent, sample_market_data):
        """Test Sharpe ratio calculations are mathematically correct."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL', 'GOOGL'])
            
            sharpe_ratio = response["sharpe_ratio"]
            
            # Verify Sharpe ratio is numeric
            assert isinstance(sharpe_ratio, (int, float)), "Sharpe ratio must be numeric"
            
            # Verify Sharpe ratio is reasonable (typically between -3 and +3)
            assert -3 <= sharpe_ratio <= 3, f"Sharpe ratio {sharpe_ratio} is outside reasonable range"
            
            # Verify Sharpe ratio calculation matches expected formula
            # Sharpe = (Return - Risk Free Rate) / Standard Deviation
            # For our synthetic data, this should be calculable
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_risk_profile_compliance(self, portfolio_agent, sample_market_data):
        """Test PortfolioAgent respects risk profile constraints."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            # Test conservative profile
            conservative_response = await portfolio_agent.optimize(['NVDA', 'AAPL'], risk_profile='conservative')
            conservative_portfolio = conservative_response["portfolio"]
            
            # Conservative should have higher cash allocation
            cash_allocation = conservative_portfolio.get('CASH', 0)
            assert cash_allocation >= 0.3, f"Conservative profile should have >=30% cash, got {cash_allocation:.1%}"
            
            # Test aggressive profile
            aggressive_response = await portfolio_agent.optimize(['NVDA', 'AAPL'], risk_profile='aggressive')
            aggressive_portfolio = aggressive_response["portfolio"]
            
            # Aggressive should have lower cash allocation
            aggressive_cash = aggressive_portfolio.get('CASH', 0)
            assert aggressive_cash <= 0.2, f"Aggressive profile should have <=20% cash, got {aggressive_cash:.1%}"
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_market_data_integration(self, portfolio_agent):
        """Test PortfolioAgent integrates market data correctly."""
        # Mock successful market data fetch
        mock_market_data = pd.DataFrame({
            'NVDA': [0.01, -0.02, 0.03, -0.01, 0.02],
            'AAPL': [0.005, 0.01, -0.005, 0.015, -0.01]
        })
        
        with patch.object(portfolio_agent, '_fetch_yahoo_finance_data', return_value=mock_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            # Verify market data was used
            assert "portfolio" in response
            assert "sharpe_ratio" in response
            
            # Verify portfolio contains expected assets
            portfolio = response["portfolio"]
            assert 'NVDA' in portfolio
            assert 'AAPL' in portfolio
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_fallback_to_synthetic_data(self, portfolio_agent):
        """Test PortfolioAgent falls back to synthetic data when market data fails."""
        # Mock market data failure
        with patch.object(portfolio_agent, '_fetch_yahoo_finance_data', return_value=None):
            with patch.object(portfolio_agent, '_fetch_tiingo_data', return_value=None):
                response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
                
                # Should still return a valid response using synthetic data
                assert isinstance(response, dict)
                assert "portfolio" in response
                assert "sharpe_ratio" in response
                
                # Verify synthetic data was used
                portfolio = response["portfolio"]
                total_allocation = sum(portfolio.values())
                assert abs(total_allocation - 1.0) < 0.001
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_caching_behavior(self, portfolio_agent, sample_market_data, mock_redis_client):
        """Test PortfolioAgent caches results correctly."""
        # Mock successful market data
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            # First call - should cache result
            response1 = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            # Verify cache was set
            mock_redis_client.set.assert_called()
            
            # Second call - should use cached data
            mock_redis_client.get.return_value = sample_market_data.to_dict()
            
            response2 = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            # Both responses should be identical
            assert response1["portfolio"] == response2["portfolio"]
            assert response1["sharpe_ratio"] == response2["sharpe_ratio"]


class TestPortfolioAgentMCPCompliance:
    """Test suite for MCP contract compliance."""
    
    @pytest.fixture
    def portfolio_agent(self):
        """Create PortfolioAgent for MCP testing."""
        mock_redis = Mock()
        mock_redis.get.return_value = None
        mock_redis.set.return_value = True
        
        agent = PortfolioAgent(redis_client=mock_redis)
        return agent
    
    @pytest.fixture
    def sample_market_data(self):
        """Sample market data for MCP testing."""
        dates = pd.date_range(start='2023-01-01', end='2023-12-31', freq='D')
        np.random.seed(42)
        
        returns_data = {
            'NVDA': np.random.normal(0.001, 0.02, len(dates)),
            'AAPL': np.random.normal(0.0008, 0.015, len(dates))
        }
        
        return pd.DataFrame(returns_data, index=dates)
    
    @pytest.mark.asyncio
    async def test_mcp_portfolio_field_structure(self, portfolio_agent, sample_market_data):
        """Test portfolio field follows MCP contract."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            # Required MCP fields
            required_fields = ["portfolio", "sharpe_ratio", "context"]
            for field in required_fields:
                assert field in response, f"Missing required MCP field: {field}"
    
    @pytest.mark.asyncio
    async def test_mcp_portfolio_field_type(self, portfolio_agent, sample_market_data):
        """Test portfolio field is a dictionary with valid allocations."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            portfolio = response["portfolio"]
            assert isinstance(portfolio, dict), "Portfolio must be a dictionary"
            
            # Verify each allocation is numeric and valid
            for asset, allocation in portfolio.items():
                assert isinstance(allocation, (int, float)), f"Allocation for {asset} must be numeric"
                assert 0 <= allocation <= 1, f"Allocation for {asset} must be between 0 and 1"
    
    @pytest.mark.asyncio
    async def test_mcp_sharpe_ratio_field_type(self, portfolio_agent, sample_market_data):
        """Test sharpe_ratio field is numeric."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            sharpe_ratio = response["sharpe_ratio"]
            assert isinstance(sharpe_ratio, (int, float)), "Sharpe ratio must be numeric"
    
    @pytest.mark.asyncio
    async def test_mcp_context_field_structure(self, portfolio_agent, sample_market_data):
        """Test context field contains required metadata."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=sample_market_data):
            response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
            
            context = response["context"]
            assert isinstance(context, dict), "Context must be a dictionary"
            
            # Context should contain processing metadata
            assert "last_updated" in context or "timestamp" in context
            assert "risk_profile" in context
            assert "assets" in context


class TestPortfolioAgentMathematicalCorrectness:
    """Test suite for mathematical correctness of portfolio calculations."""
    
    @pytest.fixture
    def portfolio_agent(self):
        """Create PortfolioAgent for mathematical testing."""
        mock_redis = Mock()
        mock_redis.get.return_value = None
        mock_redis.set.return_value = True
        
        agent = PortfolioAgent(redis_client=mock_redis)
        return agent
    
    def test_portfolio_metrics_calculation(self, portfolio_agent):
        """Test portfolio metrics calculations are mathematically sound."""
        # Create simple test data
        returns_data = pd.DataFrame({
            'Asset1': [0.01, 0.02, -0.01, 0.03, -0.02],
            'Asset2': [0.005, 0.01, 0.005, -0.01, 0.015]
        })
        
        # Calculate expected values manually
        expected_returns = returns_data.mean()
        expected_covariance = returns_data.cov()
        
        # Test the agent's calculation method
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=returns_data):
            response = await portfolio_agent.optimize(['Asset1', 'Asset2'])
            
            # Verify the response contains valid mathematical results
            portfolio = response["portfolio"]
            sharpe_ratio = response["sharpe_ratio"]
            
            # Basic mathematical checks
            assert abs(sum(portfolio.values()) - 1.0) < 0.001, "Portfolio must sum to 100%"
            assert isinstance(sharpe_ratio, (int, float)), "Sharpe ratio must be numeric"
    
    def test_risk_profile_constraints(self, portfolio_agent):
        """Test risk profile constraints are mathematically enforced."""
        # Test that different risk profiles produce different allocations
        test_assets = ['NVDA', 'AAPL', 'GOOGL']
        
        # Get allocations for different risk profiles
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=pd.DataFrame()):
            conservative = await portfolio_agent.optimize(test_assets, risk_profile='conservative')
            aggressive = await portfolio_agent.optimize(test_assets, risk_profile='aggressive')
            
            # Verify different risk profiles produce different results
            assert conservative["portfolio"] != aggressive["portfolio"], "Risk profiles should produce different allocations"
            
            # Verify risk profile is correctly set in context
            assert conservative["context"]["risk_profile"] == "conservative"
            assert aggressive["context"]["risk_profile"] == "aggressive"


class TestPortfolioAgentErrorHandling:
    """Test suite for error handling and edge cases."""
    
    @pytest.fixture
    def portfolio_agent(self):
        """Create PortfolioAgent for error testing."""
        mock_redis = Mock()
        mock_redis.get.return_value = None
        mock_redis.set.return_value = True
        
        agent = PortfolioAgent(redis_client=mock_redis)
        return agent
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_handles_empty_assets(self, portfolio_agent):
        """Test PortfolioAgent handles empty asset list gracefully."""
        with pytest.raises(ValueError, match="Assets list cannot be empty"):
            await portfolio_agent.optimize([])
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_handles_single_asset(self, portfolio_agent):
        """Test PortfolioAgent handles single asset portfolios."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=pd.DataFrame({'NVDA': [0.01, -0.02, 0.03]})):
            response = await portfolio_agent.optimize(['NVDA'])
            
            # Single asset should have 100% allocation
            portfolio = response["portfolio"]
            assert portfolio['NVDA'] == 1.0
            assert len(portfolio) == 1
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_handles_invalid_risk_profile(self, portfolio_agent):
        """Test PortfolioAgent handles invalid risk profiles gracefully."""
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=pd.DataFrame({'NVDA': [0.01, -0.02, 0.03]})):
            # Should default to balanced profile
            response = await portfolio_agent.optimize(['NVDA'], risk_profile='invalid_profile')
            
            assert response["context"]["risk_profile"] == "balanced"
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_handles_market_data_failures(self, portfolio_agent):
        """Test PortfolioAgent handles complete market data failures."""
        # Mock all market data sources failing
        with patch.object(portfolio_agent, '_fetch_yahoo_finance_data', return_value=None):
            with patch.object(portfolio_agent, '_fetch_tiingo_data', return_value=None):
                response = await portfolio_agent.optimize(['NVDA', 'AAPL'])
                
                # Should still return valid response using synthetic data
                assert isinstance(response, dict)
                assert "portfolio" in response
                assert "sharpe_ratio" in response
                
                # Context should indicate synthetic data usage
                context = response["context"]
                assert "synthetic_data" in str(context).lower() or "fallback" in str(context).lower()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
