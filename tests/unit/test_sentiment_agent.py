#!/usr/bin/env python3
"""
Unit Tests for Sentiment Agent

Tests individual functionality in isolation using mocks.
Focuses on:
- Sentiment analysis accuracy
- Fallback mechanisms on Weaviate failure
- MCP contract compliance
- Error handling and recovery
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from datetime import datetime, timezone

from app.services.sentiment.sentiment_agent import SentimentAgent


class TestSentimentAgent:
    """Test suite for SentimentAgent functionality."""
    
    @pytest.fixture
    def mock_weaviate_client(self):
        """Mock Weaviate client for testing."""
        mock_client = Mock()
        mock_collection = Mock()
        mock_response = Mock()
        
        # Mock collection and response
        mock_client.collections.get.return_value = mock_collection
        mock_collection.query.fetch_objects.return_value = mock_response
        mock_response.objects = [
            Mock(properties={"content": "AI demand surges", "sentiment": 0.8}),
            Mock(properties={"content": "Chip shortage concerns", "sentiment": 0.3}),
            Mock(properties={"content": "Innovation breakthrough", "sentiment": 0.9})
        ]
        
        return mock_client
    
    @pytest.fixture
    def mock_neo4j_driver(self):
        """Mock Neo4j driver for testing."""
        mock_driver = Mock()
        mock_session = Mock()
        mock_result = Mock()
        
        # Mock session and result
        mock_driver.session.return_value.__enter__.return_value = mock_session
        mock_driver.session.return_value.__exit__.return_value = None
        mock_session.run.return_value = mock_result
        mock_result.data.return_value = [
            {"sector": "Technology", "competitors": ["AMD", "INTC"]}
        ]
        
        return mock_driver
    
    @pytest.fixture
    def sentiment_agent(self, mock_weaviate_client, mock_neo4j_driver):
        """Create SentimentAgent instance with mocked dependencies."""
        agent = SentimentAgent(
            weaviate_client=mock_weaviate_client,
            neo4j_driver=mock_neo4j_driver
        )
        return agent
    
    def test_sentiment_agent_initialization(self, sentiment_agent):
        """Test SentimentAgent initializes correctly."""
        assert sentiment_agent is not None
        assert hasattr(sentiment_agent, 'weaviate_client')
        assert hasattr(sentiment_agent, 'neo4j_driver')
        assert hasattr(sentiment_agent, 'sentiment_pipeline')
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_sector_sentiment_analysis(self, sentiment_agent, mock_weaviate_client):
        """Test SentimentAgent analyzes sector sentiment correctly."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Verify Weaviate was queried
        mock_weaviate_client.collections.get.assert_called()
        
        # Verify response structure
        assert isinstance(response, dict)
        assert "sentiment" in response
        assert "trending_topics" in response
        assert "sector" in response
        assert "context" in response
        
        # Verify sentiment score is valid
        assert 0 <= response["sentiment"] <= 1
        assert isinstance(response["sentiment"], (int, float))
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_fallback_on_weaviate_failure(self, sentiment_agent, mock_weaviate_client):
        """Test SentimentAgent falls back when Weaviate fails."""
        # Make Weaviate throw an error
        mock_weaviate_client.collections.get.side_effect = Exception("Weaviate connection failed")
        
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Should still return a response with fallback data
        assert isinstance(response, dict)
        assert "sentiment" in response
        assert "trending_topics" in response
        assert "sector" in response
        
        # Verify fallback behavior
        assert response["sentiment"] == 0.5  # Neutral fallback
        assert "fallback" in response.get("context", {}).get("note", "")
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_neo4j_integration(self, sentiment_agent, mock_neo4j_driver):
        """Test SentimentAgent integrates with Neo4j for sector data."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Verify Neo4j was queried for sector information
        mock_neo4j_driver.session.return_value.run.assert_called()
        
        # Verify sector information is included
        assert "sector" in response
        assert response["sector"] == "Technology"
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_trending_topics_extraction(self, sentiment_agent):
        """Test SentimentAgent extracts trending topics correctly."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Verify trending topics are extracted
        assert "trending_topics" in response
        assert isinstance(response["trending_topics"], list)
        assert len(response["trending_topics"]) > 0
        
        # Verify topics are relevant
        topics = response["trending_topics"]
        assert any("AI" in topic or "chip" in topic or "innovation" in topic for topic in topics)
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_market_sentiment_aggregation(self, sentiment_agent):
        """Test SentimentAgent aggregates market sentiment correctly."""
        response = await sentiment_agent.get_market_sentiment()
        
        # Verify market sentiment response
        assert isinstance(response, dict)
        assert "overall_sentiment" in response
        assert "sector_breakdown" in response
        assert "trending_topics" in response
        assert "context" in response
        
        # Verify sentiment scores are valid
        overall_sentiment = response["overall_sentiment"]
        assert 0 <= overall_sentiment <= 1
        assert isinstance(overall_sentiment, (int, float))
    
    @pytest.mark.asyncio
    async def test_sentiment_agent_error_handling(self, sentiment_agent, mock_weaviate_client, mock_neo4j_driver):
        """Test SentimentAgent handles errors gracefully."""
        # Make both services fail
        mock_weaviate_client.collections.get.side_effect = Exception("Weaviate error")
        mock_neo4j_driver.session.return_value.run.side_effect = Exception("Neo4j error")
        
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Should still return a response with error handling
        assert isinstance(response, dict)
        assert "sentiment" in response
        assert "error" in response.get("context", {})
    
    def test_sentiment_agent_close_method(self, sentiment_agent):
        """Test SentimentAgent closes connections properly."""
        # Mock the close method if it exists
        if hasattr(sentiment_agent, 'close'):
            sentiment_agent.close()
            # Add assertions if needed


class TestSentimentAgentMCPCompliance:
    """Test suite for MCP contract compliance."""
    
    @pytest.fixture
    def mock_weaviate_client(self):
        """Mock Weaviate client for MCP testing."""
        mock_client = Mock()
        mock_collection = Mock()
        mock_response = Mock()
        
        # Mock successful response
        mock_client.collections.get.return_value = mock_collection
        mock_collection.query.fetch_objects.return_value = mock_response
        mock_response.objects = [
            Mock(properties={"content": "Positive news", "sentiment": 0.8})
        ]
        
        return mock_client
    
    @pytest.fixture
    def mock_neo4j_driver(self):
        """Mock Neo4j driver for MCP testing."""
        mock_driver = Mock()
        mock_session = Mock()
        mock_result = Mock()
        
        mock_driver.session.return_value.__enter__.return_value = mock_session
        mock_driver.session.return_value.__exit__.return_value = None
        mock_session.run.return_value = mock_result
        mock_result.data.return_value = [{"sector": "Technology"}]
        
        return mock_driver
    
    @pytest.fixture
    def sentiment_agent(self, mock_weaviate_client, mock_neo4j_driver):
        """Create SentimentAgent for MCP testing."""
        agent = SentimentAgent(
            weaviate_client=mock_weaviate_client,
            neo4j_driver=mock_neo4j_driver
        )
        return agent
    
    @pytest.mark.asyncio
    async def test_mcp_contract_structure(self, sentiment_agent):
        """Test SentimentAgent response follows MCP contract."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        # Required MCP fields
        required_fields = ["sector", "sentiment", "trending_topics", "context"]
        for field in required_fields:
            assert field in response, f"Missing required MCP field: {field}"
    
    @pytest.mark.asyncio
    async def test_mcp_sentiment_field_type(self, sentiment_agent):
        """Test sentiment field is numeric and in valid range."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        sentiment = response["sentiment"]
        assert isinstance(sentiment, (int, float)), "Sentiment must be numeric"
        assert 0 <= sentiment <= 1, "Sentiment must be in range [0, 1]"
    
    @pytest.mark.asyncio
    async def test_mcp_trending_topics_field_type(self, sentiment_agent):
        """Test trending_topics field is a list."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        trending_topics = response["trending_topics"]
        assert isinstance(trending_topics, list), "trending_topics must be a list"
    
    @pytest.mark.asyncio
    async def test_mcp_context_field_structure(self, sentiment_agent):
        """Test context field contains required metadata."""
        ticker = "NVDA"
        
        response = await sentiment_agent.get_sector_sentiment(ticker)
        
        context = response["context"]
        assert isinstance(context, dict), "Context must be a dictionary"
        
        # Context should contain processing metadata
        assert "timestamp" in context or "processing_time" in context


class TestSentimentAgentFallbackStrategies:
    """Test suite for fallback strategy validation."""
    
    @pytest.fixture
    def sentiment_agent_with_failures(self):
        """Create SentimentAgent with failing dependencies."""
        mock_weaviate_client = Mock()
        mock_neo4j_driver = Mock()
        
        # Make both services fail
        mock_weaviate_client.collections.get.side_effect = Exception("Weaviate failure")
        mock_neo4j_driver.session.return_value.run.side_effect = Exception("Neo4j failure")
        
        agent = SentimentAgent(
            weaviate_client=mock_weaviate_client,
            neo4j_driver=mock_neo4j_driver
        )
        return agent
    
    @pytest.mark.asyncio
    async def test_fallback_on_complete_failure(self, sentiment_agent_with_failures):
        """Test SentimentAgent provides fallback when all services fail."""
        ticker = "NVDA"
        
        response = await sentiment_agent_with_failures.get_sector_sentiment(ticker)
        
        # Should provide fallback response
        assert isinstance(response, dict)
        assert "sentiment" in response
        assert "sector" in response
        assert "trending_topics" in response
        
        # Fallback values should be reasonable
        assert response["sentiment"] == 0.5  # Neutral fallback
        assert response["sector"] == "Unknown"  # Default sector
        assert len(response["trending_topics"]) == 0  # Empty topics list
    
    @pytest.mark.asyncio
    async def test_fallback_response_structure(self, sentiment_agent_with_failures):
        """Test fallback response maintains MCP contract structure."""
        ticker = "NVDA"
        
        response = await sentiment_agent_with_failures.get_sector_sentiment(ticker)
        
        # Should still follow MCP contract
        required_fields = ["sector", "sentiment", "trending_topics", "context"]
        for field in required_fields:
            assert field in response, f"Fallback response missing field: {field}"
        
        # Context should indicate fallback usage
        context = response["context"]
        assert "fallback" in str(context).lower() or "error" in str(context).lower()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
