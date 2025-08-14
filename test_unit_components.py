"""
Unit Testing for Isolated Components.
Tests individual methods in isolation using pytest and unittest.mock.
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from typing import Dict, Any

from app.core.robustness_toolkit import (
    CircuitBreaker, CircuitBreakerConfig, CircuitState,
    CompanyData, NewsArticleData, MarketData,
    validate_data, measure_execution_time
)
from app.services.cross_database.cross_database_service import CrossDatabaseService, CrossDatabaseResult
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService


class TestCircuitBreakerUnit:
    """Unit tests for CircuitBreaker in isolation."""

    def test_circuit_breaker_initial_state(self):
        """Test circuit breaker starts in closed state."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        assert cb.is_closed() is True
        assert cb.is_open() is False
        assert cb.is_half_open() is False
        assert cb.state == CircuitState.CLOSED

    def test_circuit_breaker_trips_after_failures(self):
        """Test circuit breaker opens after consecutive failures."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Simulate failures
        for _ in range(3):
            cb.record_failure()
        
        # Circuit breaker should be open
        assert cb.is_open() is True
        assert cb.is_closed() is False
        assert cb.is_half_open() is False
        assert cb.state == CircuitState.OPEN

    def test_circuit_breaker_recovery_after_timeout(self):
        """Test circuit breaker transitions to half-open after timeout."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=1,  # Short timeout for testing
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Simulate failures to open circuit
        for _ in range(3):
            cb.record_failure()
        assert cb.is_open() is True
        
        # Wait for recovery timeout
        import time
        time.sleep(1.1)
        
        # Circuit breaker should be half-open
        assert cb.is_half_open() is True
        assert cb.state == CircuitState.HALF_OPEN

    def test_circuit_breaker_successful_recovery(self):
        """Test circuit breaker closes after successful call in half-open state."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=1,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Open circuit
        for _ in range(3):
            cb.record_failure()
        
        # Wait for timeout
        import time
        time.sleep(1.1)
        assert cb.is_half_open() is True
        
        # Record success
        cb.record_success()
        assert cb.is_closed() is True
        assert cb.state == CircuitState.CLOSED

    def test_circuit_breaker_failure_in_half_open(self):
        """Test circuit breaker reopens after failure in half-open state."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=1,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Open circuit
        for _ in range(3):
            cb.record_failure()
        
        # Wait for timeout
        import time
        time.sleep(1.1)
        assert cb.is_half_open() is True
        
        # Record failure in half-open state
        cb.record_failure()
        assert cb.is_open() is True
        assert cb.state == CircuitState.OPEN

    def test_circuit_breaker_call_method(self):
        """Test circuit breaker call method with successful function."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Mock successful function
        def successful_func():
            return "success"
        
        # Call should succeed
        result = cb.call(successful_func)
        assert result == "success"
        assert cb.is_closed() is True

    def test_circuit_breaker_call_method_failure(self):
        """Test circuit breaker call method with failing function."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=ValueError
        )
        
        cb = CircuitBreaker(config)
        
        # Mock failing function
        def failing_func():
            raise ValueError("Test error")
        
        # Call should fail and record failure
        with pytest.raises(ValueError):
            cb.call(failing_func)
        
        assert cb.failure_count == 1

    @pytest.mark.asyncio
    async def test_circuit_breaker_call_async_method(self):
        """Test circuit breaker call_async method with successful async function."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=Exception
        )
        
        cb = CircuitBreaker(config)
        
        # Mock successful async function
        async def successful_async_func():
            return "async success"
        
        # Call should succeed
        result = await cb.call_async(successful_async_func)
        assert result == "async success"
        assert cb.is_closed() is True

    @pytest.mark.asyncio
    async def test_circuit_breaker_call_async_method_failure(self):
        """Test circuit breaker call_async method with failing async function."""
        config = CircuitBreakerConfig(
            failure_threshold=3,
            recovery_timeout=60,
            expected_exception=ValueError
        )
        
        cb = CircuitBreaker(config)
        
        # Mock failing async function
        async def failing_async_func():
            raise ValueError("Async test error")
        
        # Call should fail and record failure
        with pytest.raises(ValueError):
            await cb.call_async(failing_async_func)
        
        assert cb.failure_count == 1


class TestDataValidationUnit:
    """Unit tests for data validation in isolation."""

    def test_company_data_validation_success(self):
        """Test successful company data validation."""
        valid_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": 2800000000000,
            "riskRating": 3
        }
        
        company = CompanyData(**valid_data)
        
        assert company.symbol == "AAPL"
        assert company.name == "Apple Inc."
        assert company.sector == "Technology"
        assert company.marketCap == 2800000000000
        assert company.riskRating == 3

    def test_company_data_validation_symbol_uppercase(self):
        """Test company symbol validation (must be uppercase)."""
        invalid_data = {
            "symbol": "aapl",  # Lowercase
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": 2800000000000,
            "riskRating": 3
        }
        
        with pytest.raises(ValueError, match="Symbol must be uppercase"):
            CompanyData(**invalid_data)

    def test_company_data_validation_market_cap_positive(self):
        """Test company market cap validation (must be positive)."""
        invalid_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": -1000000,  # Negative
            "riskRating": 3
        }
        
        with pytest.raises(ValueError, match="Market cap must be positive"):
            CompanyData(**invalid_data)

    def test_company_data_validation_risk_rating_range(self):
        """Test company risk rating validation (must be 1-5)."""
        invalid_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": 2800000000000,
            "riskRating": 6  # Out of range
        }
        
        with pytest.raises(ValueError, match="Risk rating must be between 1 and 5"):
            CompanyData(**invalid_data)

    def test_news_article_data_validation_success(self):
        """Test successful news article data validation."""
        valid_data = {
            "content": "Apple beats earnings expectations",
            "source": "Bloomberg",
            "publishedDate": "2024-01-15T00:00:00Z",
            "sentimentScore": 0.8,
            "ticker": ["AAPL"],
            "sectors": ["Technology"]
        }
        
        news = NewsArticleData(**valid_data)
        
        assert news.content == "Apple beats earnings expectations"
        assert news.source == "Bloomberg"
        assert news.sentimentScore == 0.8
        assert news.ticker == ["AAPL"]

    def test_news_article_data_validation_sentiment_range(self):
        """Test news article sentiment validation (must be -1 to 1)."""
        invalid_data = {
            "content": "Apple beats earnings expectations",
            "source": "Bloomberg",
            "publishedDate": "2024-01-15T00:00:00Z",
            "sentimentScore": 1.5,  # Out of range
            "ticker": ["AAPL"],
            "sectors": ["Technology"]
        }
        
        with pytest.raises(ValueError, match="Sentiment score must be between -1 and 1"):
            NewsArticleData(**invalid_data)

    def test_market_data_validation_success(self):
        """Test successful market data validation."""
        valid_data = {
            "symbol": "AAPL",
            "price": 150.50,
            "volume": 1000000,
            "timestamp": "2024-01-15T14:30:00Z",
            "exchange": "NASDAQ"
        }
        
        market = MarketData(**valid_data)
        
        assert market.symbol == "AAPL"
        assert market.price == 150.50
        assert market.volume == 1000000
        assert market.exchange == "NASDAQ"

    def test_market_data_validation_price_positive(self):
        """Test market data price validation (must be positive)."""
        invalid_data = {
            "symbol": "AAPL",
            "price": -150.50,  # Negative
            "volume": 1000000,
            "timestamp": "2024-01-15T14:30:00Z",
            "exchange": "NASDAQ"
        }
        
        with pytest.raises(ValueError, match="Price must be positive"):
            MarketData(**invalid_data)

    def test_validate_data_utility_function(self):
        """Test validate_data utility function."""
        valid_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": 2800000000000,
            "riskRating": 3
        }
        
        result = validate_data(valid_data, CompanyData)
        
        assert isinstance(result, CompanyData)
        assert result.symbol == "AAPL"

    def test_validate_data_utility_function_invalid(self):
        """Test validate_data utility function with invalid data."""
        invalid_data = {
            "symbol": "aapl",  # Lowercase
            "name": "Apple Inc.",
            "description": "Consumer electronics giant",
            "sector": "Technology",
            "marketCap": 2800000000000,
            "riskRating": 3
        }
        
        result = validate_data(invalid_data, CompanyData)
        
        assert isinstance(result, list)  # Validation errors
        assert len(result) > 0
        assert "Symbol must be uppercase" in str(result[0])


class TestNeo4jConnectorUnit:
    """Unit tests for Neo4j connector in isolation."""

    @pytest.mark.asyncio
    async def test_company_resolution_verification(self, mock_neo4j_driver):
        """Test company resolution verification in isolation."""
        # Mock Neo4j response
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"exists": True}
        ]
        
        # Create Neo4j service
        neo4j_service = Neo4jGraphService()
        neo4j_service.driver = mock_neo4j_driver
        
        # Test company verification
        result = await neo4j_service.verify_company_exists("AAPL")
        
        assert result is True
        
        # Verify the query was called correctly
        mock_neo4j_driver.session.return_value.execute_read.assert_called_once()

    @pytest.mark.asyncio
    async def test_company_creation_isolation(self, mock_neo4j_driver):
        """Test company creation in isolation."""
        # Mock Neo4j response
        mock_neo4j_driver.session.return_value.execute_write.return_value = [
            {"c": {"symbol": "AAPL", "name": "Apple Inc."}}
        ]
        
        # Create Neo4j service
        neo4j_service = Neo4jGraphService()
        neo4j_service.driver = mock_neo4j_driver
        
        # Test company creation
        company_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "sector": "Technology"
        }
        
        result = await neo4j_service.create_company(company_data)
        
        assert result is not None
        assert result["symbol"] == "AAPL"
        
        # Verify the write query was called
        mock_neo4j_driver.session.return_value.execute_write.assert_called_once()

    @pytest.mark.asyncio
    async def test_relationship_creation_isolation(self, mock_neo4j_driver):
        """Test relationship creation in isolation."""
        # Mock Neo4j response
        mock_neo4j_driver.session.return_value.execute_write.return_value = [
            {"r": {"intensity": 0.8}}
        ]
        
        # Create Neo4j service
        neo4j_service = Neo4jGraphService()
        neo4j_service.driver = mock_neo4j_driver
        
        # Test relationship creation
        result = await neo4j_service.create_competitor_relationship("AAPL", "MSFT", 0.8)
        
        assert result is not None
        assert result["intensity"] == 0.8
        
        # Verify the write query was called
        mock_neo4j_driver.session.return_value.execute_write.assert_called_once()


class TestWeaviateConnectorUnit:
    """Unit tests for Weaviate connector in isolation."""

    @pytest.mark.asyncio
    async def test_news_search_isolation(self, mock_weaviate_client):
        """Test news search in isolation."""
        # Mock Weaviate response
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Apple beats earnings",
                            "ticker": ["AAPL"],
                            "source": "Bloomberg"
                        }
                    ]
                }
            }
        }
        
        # Create Weaviate service
        weaviate_service = WeaviateService()
        weaviate_service.client = mock_weaviate_client
        
        # Test news search
        result = await weaviate_service.search_market_news("Apple", limit=5)
        
        assert result is not None
        assert len(result) > 0
        assert "Apple beats earnings" in result[0]["content"]
        
        # Verify the query was called
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.assert_called_once()

    @pytest.mark.asyncio
    async def test_company_search_isolation(self, mock_weaviate_client):
        """Test company search in isolation."""
        # Mock Weaviate response
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "CompanyProfile": [
                        {
                            "symbol": "AAPL",
                            "name": "Apple Inc.",
                            "description": "Consumer electronics giant"
                        }
                    ]
                }
            }
        }
        
        # Create Weaviate service
        weaviate_service = WeaviateService()
        weaviate_service.client = mock_weaviate_client
        
        # Test company search
        result = await weaviate_service.search_company_profiles("Apple", limit=5)
        
        assert result is not None
        assert len(result) > 0
        assert result[0]["symbol"] == "AAPL"
        
        # Verify the query was called
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.assert_called_once()


class TestUtilityFunctionsUnit:
    """Unit tests for utility functions in isolation."""

    def test_measure_execution_time_decorator(self):
        """Test measure_execution_time decorator."""
        @measure_execution_time
        def test_function():
            import time
            time.sleep(0.1)  # Simulate work
            return "success"
        
        result = test_function()
        
        assert result == "success"
        # Note: In a real test, we'd verify the timing was recorded

    def test_validate_data_with_empty_data(self):
        """Test validate_data with empty data."""
        empty_data = {}
        
        result = validate_data(empty_data, CompanyData)
        
        assert isinstance(result, list)  # Validation errors
        assert len(result) > 0

    def test_validate_data_with_none(self):
        """Test validate_data with None data."""
        result = validate_data(None, CompanyData)
        
        assert isinstance(result, list)  # Validation errors
        assert len(result) > 0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
