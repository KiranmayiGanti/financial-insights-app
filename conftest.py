"""
Pytest configuration and fixtures for comprehensive testing strategy.
Provides test containers, mock data, and utility functions for all test types.
"""

import pytest
import asyncio
import os
from typing import Generator, Dict, Any
from unittest.mock import Mock, AsyncMock

# Test container imports (if available)
try:
    from testcontainers.neo4j import Neo4jContainer
    from testcontainers.weaviate import WeaviateContainer
    CONTAINERS_AVAILABLE = True
except ImportError:
    CONTAINERS_AVAILABLE = False
    Neo4jContainer = Mock
    WeaviateContainer = Mock

# Import our services
from app.services.cross_database.cross_database_service import CrossDatabaseService
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService
from app.core.robustness_toolkit import CircuitBreaker, DataIngestionMetrics


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="module")
def neo4j_container():
    """Neo4j test container fixture."""
    if not CONTAINERS_AVAILABLE:
        pytest.skip("Test containers not available")
    
    with Neo4jContainer() as container:
        yield container


@pytest.fixture(scope="module")
def weaviate_container():
    """Weaviate test container fixture."""
    if not CONTAINERS_AVAILABLE:
        pytest.skip("Test containers not available")
    
    with WeaviateContainer() as container:
        yield container


@pytest.fixture
def mock_neo4j_driver():
    """Mock Neo4j driver for unit testing."""
    driver = Mock()
    session = Mock()
    transaction = Mock()
    
    # Mock session methods
    session.execute_read = AsyncMock()
    session.execute_write = AsyncMock()
    session.close = AsyncMock()
    
    # Mock driver methods
    driver.session = Mock(return_value=session)
    driver.verify_connectivity = AsyncMock(return_value=True)
    
    return driver


@pytest.fixture
def mock_weaviate_client():
    """Mock Weaviate client for unit testing."""
    client = Mock()
    collection = Mock()
    
    # Mock collection methods
    collection.query.fetch_objects = Mock(return_value=Mock())
    collection.data.insert = Mock(return_value=Mock())
    collection.data.update = Mock(return_value=Mock())
    collection.data.delete = Mock(return_value=Mock())
    
    # Mock client methods
    client.collections.get = Mock(return_value=collection)
    client.collections.create = Mock(return_value=collection)
    
    return client


@pytest.fixture
def test_company_data() -> Dict[str, Any]:
    """Sample company data for testing."""
    return {
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "description": "Consumer electronics giant",
        "sector": "Technology",
        "subSector": "Consumer Electronics",
        "founded": "1976-04-01",
        "marketCap": 2800000000000,
        "aliases": ["Apple", "iPhone maker"],
        "riskRating": 3,
        "lastUpdated": "2024-01-15T00:00:00Z"
    }


@pytest.fixture
def test_news_data() -> Dict[str, Any]:
    """Sample news data for testing."""
    return {
        "content": "Apple beats earnings expectations with strong iPhone sales",
        "source": "Bloomberg",
        "publishedDate": "2024-01-15T00:00:00Z",
        "sentimentScore": 0.8,
        "ticker": ["AAPL"],
        "sectors": ["Technology", "Consumer Electronics"]
    }


@pytest.fixture
def test_concept_data() -> Dict[str, Any]:
    """Sample financial concept data for testing."""
    return {
        "name": "Price-to-Earnings Ratio",
        "definition": "A valuation ratio that compares a company's stock price to its earnings per share",
        "complexityLevel": "Beginner",
        "relatedConcepts": ["PEG Ratio", "Earnings Yield", "Valuation Metrics"]
    }


@pytest.fixture
def test_user_portfolio_data() -> Dict[str, Any]:
    """Sample user portfolio data for testing."""
    return {
        "userId": "user_123",
        "riskTolerance": "Moderate",
        "holdings": ["AAPL", "MSFT", "GOOGL"],
        "investmentGoals": ["Retirement", "Wealth Growth"]
    }


@pytest.fixture
def mock_circuit_breaker():
    """Mock circuit breaker for testing."""
    cb = Mock(spec=CircuitBreaker)
    cb.is_open = Mock(return_value=False)
    cb.is_closed = Mock(return_value=True)
    cb.is_half_open = Mock(return_value=False)
    cb.record_success = Mock()
    cb.record_failure = Mock()
    cb.call = AsyncMock()
    cb.call_async = AsyncMock()
    return cb


@pytest.fixture
def mock_metrics():
    """Mock metrics collector for testing."""
    metrics = Mock(spec=DataIngestionMetrics)
    metrics.record_api_call = Mock()
    metrics.record_data_processed = Mock()
    metrics.record_database_operation = Mock()
    metrics.record_error = Mock()
    metrics.record_cross_database_operation = Mock()
    return metrics


@pytest.fixture
def test_competitor_data():
    """Sample competitor relationship data for testing."""
    return [
        {
            "source": "AAPL",
            "target": "MSFT",
            "intensity": 0.8,
            "since": "1980-01-01"
        },
        {
            "source": "AAPL",
            "target": "GOOGL",
            "intensity": 0.7,
            "since": "2004-08-19"
        }
    ]


@pytest.fixture
def test_sector_companies():
    """Sample sector companies data for testing."""
    return [
        {"symbol": "AAPL", "sector": "Technology", "name": "Apple Inc."},
        {"symbol": "MSFT", "sector": "Technology", "name": "Microsoft Corporation"},
        {"symbol": "GOOGL", "sector": "Technology", "name": "Alphabet Inc."},
        {"symbol": "NVDA", "sector": "Technology", "name": "NVIDIA Corporation"},
        {"symbol": "TSLA", "sector": "Technology", "name": "Tesla Inc."}
    ]


@pytest.fixture
def test_market_sentiment_data():
    """Sample market sentiment data for testing."""
    return {
        "overall_sentiment": 0.65,
        "sector_sentiments": {
            "Technology": 0.75,
            "Healthcare": 0.45,
            "Finance": 0.60
        },
        "top_positive_news": [
            {"title": "Tech earnings beat expectations", "sentiment": 0.9},
            {"title": "Market rally continues", "sentiment": 0.8}
        ],
        "top_negative_news": [
            {"title": "Fed signals rate concerns", "sentiment": -0.3},
            {"title": "Supply chain disruptions", "sentiment": -0.4}
        ]
    }


@pytest.fixture
def test_company_resolution_candidates():
    """Sample company resolution candidates for testing."""
    return [
        {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "confidence": 0.95,
            "description": "Consumer electronics giant"
        },
        {
            "symbol": "APLE",
            "name": "Apple Hospitality REIT Inc.",
            "confidence": 0.75,
            "description": "Real estate investment trust"
        }
    ]


@pytest.fixture
def test_concept_resolution_candidates():
    """Sample concept resolution candidates for testing."""
    return [
        {
            "name": "Price-to-Earnings Ratio",
            "definition": "A valuation ratio comparing stock price to earnings per share",
            "complexityLevel": "Beginner",
            "confidence": 0.92
        },
        {
            "name": "PEG Ratio",
            "definition": "Price/Earnings to Growth ratio for growth stock valuation",
            "complexityLevel": "Intermediate",
            "confidence": 0.78
        }
    ]


@pytest.fixture
def mock_cross_database_service(mock_neo4j_driver, mock_weaviate_client, mock_circuit_breaker, mock_metrics):
    """Mock cross-database service for testing."""
    service = Mock(spec=CrossDatabaseService)
    
    # Mock async context manager
    service.__aenter__ = AsyncMock(return_value=service)
    service.__aexit__ = AsyncMock(return_value=None)
    
    # Mock main methods
    service.get_competitor_news = AsyncMock()
    service.get_sector_insights = AsyncMock()
    service.get_market_sentiment_analysis = AsyncMock()
    service.resolve_company = AsyncMock()
    service.resolve_financial_concept = AsyncMock()
    
    return service


@pytest.fixture
def test_environment():
    """Set up test environment variables."""
    original_env = os.environ.copy()
    
    # Set test environment variables
    os.environ.update({
        "NEO4J_URI": "bolt://localhost:7687",
        "NEO4J_USER": "neo4j",
        "NEO4J_PASSWORD": "test_password",
        "WEAVIATE_URL": "http://localhost:8080",
        "WEAVIATE_API_KEY": "test_key",
        "OPENAI_API_KEY": "test_openai_key"
    })
    
    yield os.environ
    
    # Restore original environment
    os.environ.clear()
    os.environ.update(original_env)


@pytest.fixture
def performance_test_data():
    """Large dataset for performance testing."""
    return {
        "companies": [{"symbol": f"COMP{i}", "name": f"Company {i}"} for i in range(1000)],
        "news_articles": [{"content": f"News article {i}", "ticker": [f"COMP{i % 100}"]} for i in range(5000)],
        "concepts": [{"name": f"Concept {i}", "definition": f"Definition {i}"} for i in range(500)]
    }


# Utility functions for testing
def create_mock_response(data: Any, status_code: int = 200) -> Mock:
    """Create a mock HTTP response."""
    response = Mock()
    response.json = Mock(return_value=data)
    response.status_code = status_code
    response.raise_for_status = Mock()
    return response


def create_mock_async_response(data: Any, status_code: int = 200) -> AsyncMock:
    """Create a mock async HTTP response."""
    response = AsyncMock()
    response.json = AsyncMock(return_value=data)
    response.status = status_code
    response.raise_for_status = Mock()
    return response


def assert_circuit_breaker_state(cb: Mock, expected_state: str):
    """Assert circuit breaker is in expected state."""
    if expected_state == "open":
        assert cb.is_open.return_value is True
        assert cb.is_closed.return_value is False
        assert cb.is_half_open.return_value is False
    elif expected_state == "closed":
        assert cb.is_closed.return_value is True
        assert cb.is_open.return_value is False
        assert cb.is_half_open.return_value is False
    elif expected_state == "half_open":
        assert cb.is_half_open.return_value is True
        assert cb.is_open.return_value is False
        assert cb.is_closed.return_value is False


def assert_metrics_recorded(metrics: Mock, operation: str, status: str = "success"):
    """Assert that metrics were recorded for an operation."""
    metrics.record_cross_database_operation.assert_called_with(
        operation, status, pytest.approx(0.0, abs=1.0)
    )
