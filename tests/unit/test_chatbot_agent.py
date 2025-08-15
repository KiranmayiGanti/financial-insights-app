#!/usr/bin/env python3
"""
Unit Tests for Chatbot Agent

Tests individual functionality in isolation using mocks.
Focuses on:
- Market data request handling
- LLM response generation
- Error handling and fallbacks
- Response structure validation
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from datetime import datetime, timezone

from app.services.chatbot.chatbot_agent import ChatbotAgent
from app.services.chatbot.enhanced_chatbot_agent import EnhancedChatbotAgent


class TestChatbotAgent:
    """Test suite for basic ChatbotAgent functionality."""
    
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
            {"concept": "AI", "description": "Artificial Intelligence"},
            {"concept": "ML", "description": "Machine Learning"}
        ]
        
        return mock_driver
    
    @pytest.fixture
    def mock_llm_client(self):
        """Mock OpenAI client for testing."""
        mock_client = Mock()
        mock_response = Mock()
        mock_response.choices = [Mock()]
        mock_response.choices[0].message.content = "This is a test response from the LLM."
        mock_client.chat.completions.create.return_value = mock_response
        
        return mock_client
    
    @pytest.fixture
    def chatbot_agent(self, mock_neo4j_driver, mock_llm_client):
        """Create ChatbotAgent instance with mocked dependencies."""
        with patch('app.services.chatbot.chatbot_agent.OpenAI') as mock_openai:
            mock_openai.return_value = mock_llm_client
            agent = ChatbotAgent(neo4j_driver=mock_neo4j_driver)
            return agent
    
    def test_chatbot_agent_initialization(self, chatbot_agent):
        """Test ChatbotAgent initializes correctly."""
        assert chatbot_agent is not None
        assert hasattr(chatbot_agent, 'neo4j_driver')
        assert hasattr(chatbot_agent, 'llm_client')
    
    @pytest.mark.asyncio
    async def test_chatbot_handles_basic_questions(self, chatbot_agent):
        """Test ChatbotAgent handles basic questions correctly."""
        question = "What is artificial intelligence?"
        
        response = await chatbot_agent.answer(question)
        
        assert isinstance(response, dict)
        assert "answer" in response
        assert "confidence" in response
        assert "sources" in response
        assert "context" in response
        assert "This is a test response from the LLM." in response["answer"]
    
    @pytest.mark.asyncio
    async def test_chatbot_neo4j_context_retrieval(self, chatbot_agent, mock_neo4j_driver):
        """Test ChatbotAgent retrieves context from Neo4j."""
        question = "Explain AI and ML concepts"
        
        response = await chatbot_agent.answer(question)
        
        # Verify Neo4j was queried
        mock_neo4j_driver.session.return_value.run.assert_called()
        
        # Verify response contains context
        assert "AI" in response["answer"] or "ML" in response["answer"]
    
    @pytest.mark.asyncio
    async def test_chatbot_confidence_calculation(self, chatbot_agent):
        """Test ChatbotAgent calculates confidence correctly."""
        question = "What is the stock market?"
        
        response = await chatbot_agent.answer(question)
        
        assert "confidence" in response
        assert isinstance(response["confidence"], (int, float))
        assert 0 <= response["confidence"] <= 1
    
    @pytest.mark.asyncio
    async def test_chatbot_error_handling(self, chatbot_agent, mock_neo4j_driver):
        """Test ChatbotAgent handles Neo4j errors gracefully."""
        # Make Neo4j throw an error
        mock_neo4j_driver.session.return_value.run.side_effect = Exception("Neo4j error")
        
        question = "What is blockchain?"
        
        response = await chatbot_agent.answer(question)
        
        # Should still return a response with fallback context
        assert isinstance(response, dict)
        assert "answer" in response
        assert "context" in response
    
    def test_chatbot_close_method(self, chatbot_agent, mock_neo4j_driver):
        """Test ChatbotAgent closes connections properly."""
        chatbot_agent.close()
        
        # Verify Neo4j driver was closed
        mock_neo4j_driver.close.assert_called_once()


class TestEnhancedChatbotAgent:
    """Test suite for EnhancedChatbotAgent with market data integration."""
    
    @pytest.fixture
    def mock_market_data_service(self):
        """Mock MarketDataService for testing."""
        mock_service = Mock()
        mock_service.get_stock_data.return_value = {
            "ticker": "NVDA",
            "current_price": 488.50,
            "change": 12.30,
            "change_percent": 2.58,
            "volume": 45000000,
            "market_cap": "1.2T"
        }
        mock_service.get_advanced_metrics.return_value = {
            "pe_ratio": 90.2,
            "rsi": 65.4,
            "macd": 2.15,
            "sma_20": 475.80,
            "sma_50": 460.25
        }
        return mock_service
    
    @pytest.fixture
    def mock_market_detector(self):
        """Mock MarketDetector for testing."""
        mock_detector = Mock()
        mock_detector.needs_market_data.return_value = True
        mock_detector.extract_tickers.return_value = ["NVDA"]
        mock_detector.classify_question_type.return_value = "stock_price"
        return mock_detector
    
    @pytest.fixture
    def enhanced_chatbot_agent(self, mock_neo4j_driver, mock_llm_client, 
                              mock_market_data_service, mock_market_detector):
        """Create EnhancedChatbotAgent instance with mocked dependencies."""
        with patch('app.services.chatbot.enhanced_chatbot_agent.OpenAI') as mock_openai:
            mock_openai.return_value = mock_llm_client
            
            agent = EnhancedChatbotAgent(
                neo4j_driver=mock_neo4j_driver,
                market_data_service=mock_market_data_service,
                market_detector=mock_market_detector
            )
            return agent
    
    @pytest.mark.asyncio
    async def test_enhanced_chatbot_handles_market_data_requests(self, enhanced_chatbot_agent, 
                                                                mock_market_data_service):
        """Test EnhancedChatbotAgent handles market data requests correctly."""
        question = "What's NVDA's current price?"
        
        response = await enhanced_chatbot_agent.answer(question)
        
        # Verify market data service was called
        mock_market_data_service.get_stock_data.assert_called_with("NVDA")
        
        # Verify response contains market data
        assert "answer" in response
        assert "market_data" in response
        assert "NVDA" in response["answer"]
    
    @pytest.mark.asyncio
    async def test_enhanced_chatbot_market_data_integration(self, enhanced_chatbot_agent, 
                                                           mock_market_data_service):
        """Test EnhancedChatbotAgent integrates market data correctly."""
        question = "Show me NVDA's P/E ratio and RSI"
        
        response = await enhanced_chatbot_agent.answer(question)
        
        # Verify advanced metrics were fetched
        mock_market_data_service.get_advanced_metrics.assert_called_with("NVDA")
        
        # Verify response structure
        assert "market_data" in response
        assert "advanced_metrics" in response.get("market_data", {})
    
    @pytest.mark.asyncio
    async def test_enhanced_chatbot_fallback_on_market_data_failure(self, enhanced_chatbot_agent, 
                                                                   mock_market_data_service):
        """Test EnhancedChatbotAgent falls back when market data fails."""
        # Make market data service fail
        mock_market_data_service.get_stock_data.side_effect = Exception("Market data error")
        
        question = "What's NVDA's current price?"
        
        response = await enhanced_chatbot_agent.answer(question)
        
        # Should still return a response (fallback to base chatbot)
        assert isinstance(response, dict)
        assert "answer" in response
        
        # Verify fallback behavior
        assert "market_data" not in response or response["market_data"] == {}
    
    @pytest.mark.asyncio
    async def test_enhanced_chatbot_non_market_questions(self, enhanced_chatbot_agent, 
                                                        mock_market_detector):
        """Test EnhancedChatbotAgent handles non-market questions normally."""
        # Configure detector to not detect market data request
        mock_market_detector.needs_market_data.return_value = False
        
        question = "What is artificial intelligence?"
        
        response = await enhanced_chatbot_agent.answer(question)
        
        # Should use base chatbot functionality
        assert isinstance(response, dict)
        assert "answer" in response
        assert "This is a test response from the LLM." in response["answer"]
    
    def test_enhanced_chatbot_close_method(self, enhanced_chatbot_agent, 
                                          mock_market_data_service, mock_neo4j_driver):
        """Test EnhancedChatbotAgent closes all connections properly."""
        enhanced_chatbot_agent.close()
        
        # Verify all services were closed
        mock_market_data_service.close.assert_called_once()
        mock_neo4j_driver.close.assert_called_once()


class TestChatbotResponseStructure:
    """Test suite for response structure validation."""
    
    @pytest.fixture
    def sample_response(self):
        """Sample response structure for testing."""
        return {
            "answer": "NVDA is currently trading at $488.50 with positive momentum.",
            "confidence": 0.85,
            "sources": ["market_data", "technical_analysis", "neo4j_knowledge"],
            "context": {
                "model": "llama2-via-ollama",
                "question_type": "stock_price",
                "tickers_detected": ["NVDA"],
                "processing_time": 0.15
            },
            "market_data": {
                "current_price": 488.50,
                "change": 12.30,
                "change_percent": 2.58
            }
        }
    
    def test_response_has_required_fields(self, sample_response):
        """Test response contains all required fields."""
        required_fields = ["answer", "confidence", "sources", "context"]
        
        for field in required_fields:
            assert field in sample_response, f"Missing required field: {field}"
    
    def test_confidence_is_valid_range(self, sample_response):
        """Test confidence is within valid range [0, 1]."""
        confidence = sample_response["confidence"]
        assert 0 <= confidence <= 1, f"Confidence {confidence} is outside valid range [0, 1]"
    
    def test_sources_is_list(self, sample_response):
        """Test sources field is a list."""
        assert isinstance(sample_response["sources"], list), "Sources should be a list"
        assert len(sample_response["sources"]) > 0, "Sources list should not be empty"
    
    def test_context_has_model_info(self, sample_response):
        """Test context contains model information."""
        context = sample_response["context"]
        assert "model" in context, "Context should contain model information"
        assert context["model"] in ["llama2-via-ollama", "gpt-3.5-turbo"], "Invalid model"
    
    def test_market_data_structure(self, sample_response):
        """Test market data structure when present."""
        if "market_data" in sample_response:
            market_data = sample_response["market_data"]
            assert "current_price" in market_data, "Market data should contain current price"
            assert isinstance(market_data["current_price"], (int, float)), "Price should be numeric"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
