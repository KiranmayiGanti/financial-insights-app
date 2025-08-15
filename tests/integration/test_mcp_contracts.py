#!/usr/bin/env python3
"""
Integration Tests for MCP Contracts

Tests inter-agent communication and MCP contract compliance.
Focuses on:
- Portfolio agent response structure
- Orchestrator response merging
- Contract validation across all agents
- End-to-end contract compliance
"""

import pytest
import asyncio
import json
from unittest.mock import Mock, AsyncMock, patch
from datetime import datetime, timezone

from app.services.portfolio.portfolio_agent import PortfolioAgent
from app.services.orchestrator.orchestrator_service import OrchestratorService
from app.services.chatbot.enhanced_chatbot_agent import EnhancedChatbotAgent
from app.services.sentiment.sentiment_agent import SentimentAgent
from app.services.user_profiling.user_profiling_agent import UserProfilingAgent


class TestMCPContractValidation:
    """Test suite for MCP contract validation across all agents."""
    
    @pytest.fixture
    def mock_redis_client(self):
        """Mock Redis client for integration testing."""
        mock_redis = Mock()
        mock_redis.get.return_value = None
        mock_redis.set.return_value = True
        mock_redis.exists.return_value = False
        mock_redis.ttl.return_value = 3600
        return mock_redis
    
    @pytest.fixture
    def mock_neo4j_driver(self):
        """Mock Neo4j driver for integration testing."""
        mock_driver = Mock()
        mock_session = Mock()
        mock_result = Mock()
        
        mock_driver.session.return_value.__enter__.return_value = mock_session
        mock_driver.session.return_value.__exit__.return_value = None
        mock_session.run.return_value = mock_result
        mock_result.data.return_value = [
            {"sector": "Technology", "competitors": ["AMD", "INTC"]}
        ]
        return mock_driver
    
    @pytest.fixture
    def mock_weaviate_client(self):
        """Mock Weaviate client for integration testing."""
        mock_client = Mock()
        mock_collection = Mock()
        mock_response = Mock()
        
        mock_client.collections.get.return_value = mock_collection
        mock_collection.query.fetch_objects.return_value = mock_response
        mock_response.objects = [
            Mock(properties={"content": "AI demand surges", "sentiment": 0.8})
        ]
        return mock_client
    
    @pytest.fixture
    def portfolio_agent(self, mock_redis_client):
        """Create PortfolioAgent for MCP testing."""
        agent = PortfolioAgent(redis_client=mock_redis_client)
        return agent
    
    @pytest.fixture
    def orchestrator_agent(self, mock_redis_client, mock_neo4j_driver, mock_weaviate_client):
        """Create OrchestratorService for MCP testing."""
        # Mock all agents
        with patch('app.services.chatbot.enhanced_chatbot_agent.OpenAI') as mock_openai:
            mock_openai.return_value = Mock()
            
            chatbot_agent = EnhancedChatbotAgent(
                neo4j_driver=mock_neo4j_driver,
                market_data_service=Mock(),
                market_detector=Mock()
            )
            
            sentiment_agent = SentimentAgent(
                weaviate_client=mock_weaviate_client,
                neo4j_driver=mock_neo4j_driver
            )
            
            user_profiling_agent = UserProfilingAgent(
                neo4j_driver=mock_neo4j_driver
            )
            
            portfolio_agent = PortfolioAgent(redis_client=mock_redis_client)
            
            orchestrator = OrchestratorService(
                cache_agent=mock_redis_client,
                chatbot_agent=chatbot_agent,
                sentiment_agent=sentiment_agent,
                user_profiling_agent=user_profiling_agent,
                portfolio_agent=portfolio_agent
            )
            
            return orchestrator
    
    @pytest.mark.asyncio
    async def test_portfolio_agent_response_structure(self, portfolio_agent):
        """Test PortfolioAgent response follows MCP contract exactly."""
        # Mock market data
        with patch.object(portfolio_agent, '_use_cached_or_synthetic_data', return_value=None):
            response = await portfolio_agent.optimize(["NVDA", "AAPL"])
            
            # Required MCP fields
            assert "portfolio" in response, "Missing required MCP field: portfolio"
            assert "sharpe_ratio" in response, "Missing required MCP field: sharpe_ratio"
            assert "context" in response, "Missing required MCP field: context"
            
            # Verify portfolio field structure
            portfolio = response["portfolio"]
            assert isinstance(portfolio, dict), "Portfolio must be a dictionary"
            
            # Verify all allocations are numeric and valid
            total_allocation = 0
            for asset, allocation in portfolio.items():
                assert isinstance(allocation, (int, float)), f"Allocation for {asset} must be numeric"
                assert 0 <= allocation <= 1, f"Allocation for {asset} must be between 0 and 1"
                total_allocation += allocation
            
            # Verify allocations sum to 100%
            assert abs(total_allocation - 1.0) < 0.001, f"Allocations sum to {total_allocation:.3f}, expected 1.0"
            
            # Verify sharpe_ratio field
            sharpe_ratio = response["sharpe_ratio"]
            assert isinstance(sharpe_ratio, (int, float)), "Sharpe ratio must be numeric"
            assert -3 <= sharpe_ratio <= 3, f"Sharpe ratio {sharpe_ratio} is outside reasonable range"
            
            # Verify context field structure
            context = response["context"]
            assert isinstance(context, dict), "Context must be a dictionary"
            assert "last_updated" in context or "timestamp" in context, "Context must contain timestamp"
            assert "risk_profile" in context, "Context must contain risk profile"
            assert "assets" in context, "Context must contain assets list"
    
    @pytest.mark.asyncio
    async def test_orchestrator_merges_contracts_correctly(self, orchestrator_agent):
        """Test Orchestrator merges all agent responses per MCP specification."""
        question = "Analyze NVDA for my aggressive portfolio"
        user_id = "user123"
        
        response = await orchestrator_agent.process_question(question, user_id)
        
        # Verify top-level MCP structure
        required_top_level = ["question", "answer", "components", "execution_metadata", "orchestration_metadata"]
        for field in required_top_level:
            assert field in response, f"Missing required top-level field: {field}"
        
        # Verify question field
        assert response["question"] == question
        
        # Verify answer field
        answer = response["answer"]
        assert isinstance(answer, str), "Answer must be a string"
        assert len(answer) > 0, "Answer cannot be empty"
        
        # Verify components structure
        components = response["components"]
        required_components = ["chatbot_analysis", "sentiment_analysis", "user_profile", "portfolio_recommendation"]
        for component in required_components:
            assert component in components, f"Missing required component: {component}"
        
        # Verify chatbot analysis contract
        chatbot_data = components["chatbot_analysis"]
        assert "answer" in chatbot_data, "Chatbot analysis missing answer field"
        assert "confidence" in chatbot_data, "Chatbot analysis missing confidence field"
        assert "sources" in chatbot_data, "Chatbot analysis missing sources field"
        
        # Verify sentiment analysis contract
        sentiment_data = components["sentiment_analysis"]
        assert "sentiment" in sentiment_data, "Sentiment analysis missing sentiment field"
        assert "trending_topics" in sentiment_data, "Sentiment analysis missing trending_topics field"
        assert "sector" in sentiment_data, "Sentiment analysis missing sector field"
        
        # Verify user profile contract
        user_profile_data = components["user_profile"]
        assert "risk_profile" in user_profile_data, "User profile missing risk_profile field"
        assert "recommended_assets" in user_profile_data, "User profile missing recommended_assets field"
        
        # Verify portfolio recommendation contract
        portfolio_data = components["portfolio_recommendation"]
        assert "portfolio" in portfolio_data, "Portfolio recommendation missing portfolio field"
        assert "sharpe_ratio" in portfolio_data, "Portfolio recommendation missing sharpe_ratio field"
        assert "risk_profile" in portfolio_data, "Portfolio recommendation missing risk_profile field"
    
    @pytest.mark.asyncio
    async def test_mcp_contract_data_types(self, orchestrator_agent):
        """Test all MCP contract fields have correct data types."""
        question = "What's the market sentiment for tech stocks?"
        
        response = await orchestrator_agent.process_question(question)
        
        # Verify data types for top-level fields
        assert isinstance(response["question"], str), "Question must be string"
        assert isinstance(response["answer"], str), "Answer must be string"
        assert isinstance(response["components"], dict), "Components must be dictionary"
        assert isinstance(response["execution_metadata"], dict), "Execution metadata must be dictionary"
        assert isinstance(response["orchestration_metadata"], dict), "Orchestration metadata must be dictionary"
        
        # Verify data types for components
        components = response["components"]
        assert isinstance(components["chatbot_analysis"], dict), "Chatbot analysis must be dictionary"
        assert isinstance(components["sentiment_analysis"], dict), "Sentiment analysis must be dictionary"
        assert isinstance(components["user_profile"], dict), "User profile must be dictionary"
        assert isinstance(components["portfolio_recommendation"], dict), "Portfolio recommendation must be dictionary"
        
        # Verify data types for execution metadata
        execution_metadata = response["execution_metadata"]
        assert isinstance(execution_metadata["total_time"], (int, float)), "Total time must be numeric"
        assert isinstance(execution_metadata["agent_times"], dict), "Agent times must be dictionary"
        assert isinstance(execution_metadata["successful_agents"], int), "Successful agents must be integer"
        assert isinstance(execution_metadata["total_agents"], int), "Total agents must be integer"
        
        # Verify data types for orchestration metadata
        orchestration_metadata = response["orchestration_metadata"]
        assert isinstance(orchestration_metadata["cache_key"], str), "Cache key must be string"
        assert isinstance(orchestration_metadata["total_processing_time"], (int, float)), "Processing time must be numeric"
        assert isinstance(orchestration_metadata["cache_ttl"], int), "Cache TTL must be integer"
        assert isinstance(orchestration_metadata["orchestrator_version"], str), "Version must be string"
    
    @pytest.mark.asyncio
    async def test_mcp_contract_field_validation(self, orchestrator_agent):
        """Test MCP contract fields contain valid data."""
        question = "Analyze NVDA for investment"
        
        response = await orchestrator_agent.process_question(question)
        
        # Verify confidence values are in valid range
        chatbot_data = components["chatbot_analysis"]
        if "confidence" in chatbot_data:
            confidence = chatbot_data["confidence"]
            assert 0 <= confidence <= 1, f"Confidence {confidence} must be between 0 and 1"
        
        # Verify sentiment scores are in valid range
        sentiment_data = components["sentiment_analysis"]
        if "sentiment" in sentiment_data:
            sentiment = sentiment_data["sentiment"]
            assert 0 <= sentiment <= 1, f"Sentiment {sentiment} must be between 0 and 1"
        
        # Verify trending topics is a list
        if "trending_topics" in sentiment_data:
            trending_topics = sentiment_data["trending_topics"]
            assert isinstance(trending_topics, list), "Trending topics must be a list"
        
        # Verify portfolio allocations sum to 100%
        portfolio_data = components["portfolio_recommendation"]
        if "portfolio" in portfolio_data:
            portfolio = portfolio_data["portfolio"]
            total_allocation = sum(portfolio.values())
            assert abs(total_allocation - 1.0) < 0.001, f"Portfolio allocations must sum to 100%, got {total_allocation:.3f}"
        
        # Verify sharpe ratio is reasonable
        if "sharpe_ratio" in portfolio_data:
            sharpe_ratio = portfolio_data["sharpe_ratio"]
            assert -3 <= sharpe_ratio <= 3, f"Sharpe ratio {sharpe_ratio} must be in reasonable range [-3, 3]"
    
    @pytest.mark.asyncio
    async def test_mcp_contract_error_handling(self, orchestrator_agent):
        """Test MCP contract compliance even when agents fail."""
        # Mock some agent failures
        with patch.object(orchestrator_agent.chatbot_agent, 'answer', 
                         side_effect=Exception("Chatbot unavailable")):
            with patch.object(orchestrator_agent.sentiment_agent, 'get_sector_sentiment',
                            side_effect=Exception("Sentiment unavailable")):
                
                question = "What's NVDA's current status?"
                user_id = "user123"
                
                response = await orchestrator_agent.process_question(question, user_id)
                
                # Should still maintain MCP contract structure
                required_fields = ["question", "answer", "components", "execution_metadata", "orchestration_metadata"]
                for field in required_fields:
                    assert field in response, f"Missing required field after errors: {field}"
                
                # Components should still be present (with fallback data)
                components = response["components"]
                assert "chatbot_analysis" in components
                assert "sentiment_analysis" in components
                assert "user_profile" in components
                assert "portfolio_recommendation" in components
                
                # Recovery metadata should indicate recovery attempts
                assert "recovery_metadata" in response
                recovery_metadata = response["recovery_metadata"]
                assert recovery_metadata["recovery_attempted"] == True
                
                # Service health should reflect recovery status
                service_health = recovery_metadata["service_health"]
                assert service_health["chatbot"] == "recovered"
                assert service_health["sentiment"] == "recovered"


class TestMCPContractEndToEnd:
    """Test suite for end-to-end MCP contract validation."""
    
    @pytest.fixture
    def full_orchestrator_setup(self, mock_redis_client, mock_neo4j_driver, mock_weaviate_client):
        """Create full orchestrator setup for end-to-end testing."""
        # Mock all external dependencies
        with patch('app.services.chatbot.enhanced_chatbot_agent.OpenAI') as mock_openai:
            with patch('app.services.chatbot.enhanced_chatbot_agent.MarketDataService') as mock_market_data:
                with patch('app.services.chatbot.enhanced_chatbot_agent.MarketDetector') as mock_detector:
                    
                    mock_openai.return_value = Mock()
                    mock_market_data.return_value = Mock()
                    mock_detector.return_value = Mock()
                    
                    # Create all agents
                    chatbot_agent = EnhancedChatbotAgent(
                        neo4j_driver=mock_neo4j_driver,
                        market_data_service=mock_market_data.return_value,
                        market_detector=mock_detector.return_value
                    )
                    
                    sentiment_agent = SentimentAgent(
                        weaviate_client=mock_weaviate_client,
                        neo4j_driver=mock_neo4j_driver
                    )
                    
                    user_profiling_agent = UserProfilingAgent(
                        neo4j_driver=mock_neo4j_driver
                    )
                    
                    portfolio_agent = PortfolioAgent(redis_client=mock_redis_client)
                    
                    # Create orchestrator
                    orchestrator = OrchestratorService(
                        cache_agent=mock_redis_client,
                        chatbot_agent=chatbot_agent,
                        sentiment_agent=sentiment_agent,
                        user_profiling_agent=user_profiling_agent,
                        portfolio_agent=portfolio_agent
                    )
                    
                    return orchestrator
    
    @pytest.mark.asyncio
    async def test_full_mcp_contract_compliance(self, full_orchestrator_setup):
        """Test complete MCP contract compliance across all agents."""
        question = "Should I buy NVDA now? What's the market sentiment and portfolio recommendation?"
        user_id = "user123"
        
        response = await full_orchestrator_setup.process_question(question, user_id)
        
        # Verify complete MCP contract compliance
        self._verify_mcp_contract_structure(response)
        self._verify_mcp_contract_data_types(response)
        self._verify_mcp_contract_field_validation(response)
        self._verify_mcp_contract_error_handling(response)
        
        # Verify response is JSON serializable (important for API responses)
        try:
            json.dumps(response)
        except (TypeError, ValueError) as e:
            pytest.fail(f"Response is not JSON serializable: {e}")
    
    def _verify_mcp_contract_structure(self, response):
        """Verify MCP contract structure is correct."""
        required_fields = ["question", "answer", "components", "execution_metadata", "orchestration_metadata"]
        for field in required_fields:
            assert field in response, f"Missing required MCP field: {field}"
        
        components = response["components"]
        required_components = ["chatbot_analysis", "sentiment_analysis", "user_profile", "portfolio_recommendation"]
        for component in required_components:
            assert component in components, f"Missing required component: {component}"
    
    def _verify_mcp_contract_data_types(self, response):
        """Verify MCP contract data types are correct."""
        assert isinstance(response["question"], str)
        assert isinstance(response["answer"], str)
        assert isinstance(response["components"], dict)
        assert isinstance(response["execution_metadata"], dict)
        assert isinstance(response["orchestration_metadata"], dict)
    
    def _verify_mcp_contract_field_validation(self, response):
        """Verify MCP contract fields contain valid data."""
        # Basic validation - more specific tests can be added
        assert len(response["answer"]) > 0
        assert response["execution_metadata"]["total_agents"] > 0
        assert response["execution_metadata"]["successful_agents"] > 0
    
    def _verify_mcp_contract_error_handling(self, response):
        """Verify MCP contract handles errors gracefully."""
        # Should always have a response, even if some agents failed
        assert "answer" in response
        assert len(response["answer"]) > 0
        
        # Should have execution metadata
        assert "execution_metadata" in response
        execution_metadata = response["execution_metadata"]
        assert execution_metadata["total_agents"] > 0
        assert execution_metadata["successful_agents"] >= 0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
