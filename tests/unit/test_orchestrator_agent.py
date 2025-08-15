#!/usr/bin/env python3
"""
Unit Tests for Orchestrator Agent

Tests individual functionality in isolation using mocks.
Focuses on:
- Merges responses per MCP spec
- Circuit breakers trigger appropriately
- Error recovery and fallbacks
- Response aggregation and composition
"""

import pytest
import asyncio
import time
from unittest.mock import Mock, AsyncMock, patch, MagicMock
from datetime import datetime, timezone

from app.services.orchestrator.orchestrator_service import OrchestratorService
from app.services.orchestrator.error_recovery import ErrorRecoveryService


class TestOrchestratorAgent:
    """Test suite for OrchestratorAgent functionality."""
    
    @pytest.fixture
    def mock_cache_agent(self):
        """Mock CacheAgent for testing."""
        mock_cache = Mock()
        mock_cache.get.return_value = None  # No cached data initially
        mock_cache.set.return_value = True
        mock_cache.exists.return_value = False
        mock_cache.ttl.return_value = 3600
        mock_cache.health_check.return_value = {"status": "healthy"}
        return mock_cache
    
    @pytest.fixture
    def mock_chatbot_agent(self):
        """Mock EnhancedChatbotAgent for testing."""
        mock_agent = Mock()
        mock_agent.answer.return_value = {
            "answer": "NVDA shows strong AI momentum with positive technical indicators.",
            "confidence": 0.85,
            "sources": ["market_data", "technical_analysis"],
            "market_data": {"current_price": 488.50, "trend": "bullish"}
        }
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def mock_sentiment_agent(self):
        """Mock SentimentAgent for testing."""
        mock_agent = Mock()
        mock_agent.get_sector_sentiment.return_value = {
            "sentiment": 0.78,
            "trending_topics": ["AI demand", "chip shortage", "innovation"],
            "sector": "Technology"
        }
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def mock_user_profiling_agent(self):
        """Mock UserProfilingAgent for testing."""
        mock_agent = Mock()
        mock_agent.get_user_profile.return_value = {
            "risk_profile": "aggressive",
            "recommended_assets": ["stocks", "crypto", "commodities"],
            "confidence": 0.92
        }
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def mock_portfolio_agent(self):
        """Mock PortfolioAgent for testing."""
        mock_agent = Mock()
        mock_agent.optimize.return_value = {
            "portfolio": {"NVDA": 0.15, "AAPL": 0.10, "CASH": 0.75},
            "sharpe_ratio": 1.25,
            "risk_profile": "aggressive"
        }
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def orchestrator_agent(self, mock_cache_agent, mock_chatbot_agent, 
                          mock_sentiment_agent, mock_user_profiling_agent, mock_portfolio_agent):
        """Create OrchestratorService instance with mocked dependencies."""
        orchestrator = OrchestratorService(
            cache_agent=mock_cache_agent,
            chatbot_agent=mock_chatbot_agent,
            sentiment_agent=mock_sentiment_agent,
            user_profiling_agent=mock_user_profiling_agent,
            portfolio_agent=mock_portfolio_agent
        )
        return orchestrator
    
    def test_orchestrator_agent_initialization(self, orchestrator_agent):
        """Test OrchestratorService initializes correctly."""
        assert orchestrator_agent is not None
        assert hasattr(orchestrator_agent, 'cache_agent')
        assert hasattr(orchestrator_agent, 'chatbot_agent')
        assert hasattr(orchestrator_agent, 'sentiment_agent')
        assert hasattr(orchestrator_agent, 'user_profiling_agent')
        assert hasattr(orchestrator_agent, 'portfolio_agent')
        assert hasattr(orchestrator_agent, 'error_recovery')
        
        # Verify agent time budgets are configured
        assert "chatbot" in orchestrator_agent.agent_time_budgets
        assert "sentiment" in orchestrator_agent.agent_time_budgets
        assert "user_profiling" in orchestrator_agent.agent_time_budgets
        assert "portfolio" in orchestrator_agent.agent_time_budgets
    
    @pytest.mark.asyncio
    async def test_orchestrator_merges_responses_per_mcp_spec(self, orchestrator_agent):
        """Test Orchestrator merges all agent responses per MCP specification."""
        question = "Should I buy NVDA now? What's the market sentiment?"
        user_id = "user123"
        
        response = await orchestrator_agent.process_question(question, user_id)
        
        # Verify MCP contract structure
        assert "question" in response
        assert "answer" in response
        assert "components" in response
        assert "execution_metadata" in response
        assert "orchestration_metadata" in response
        
        # Verify all agent components are present
        components = response["components"]
        assert "chatbot_analysis" in components
        assert "sentiment_analysis" in components
        assert "user_profile" in components
        assert "portfolio_recommendation" in components
        
        # Verify chatbot analysis
        chatbot_data = components["chatbot_analysis"]
        assert "answer" in chatbot_data
        assert "confidence" in chatbot_data
        assert "sources" in chatbot_data
        
        # Verify sentiment analysis
        sentiment_data = components["sentiment_analysis"]
        assert "sentiment" in sentiment_data
        assert "trending_topics" in sentiment_data
        assert "sector" in sentiment_data
        
        # Verify user profile
        user_profile_data = components["user_profile"]
        assert "risk_profile" in user_profile_data
        assert "recommended_assets" in user_profile_data
        
        # Verify portfolio recommendation
        portfolio_data = components["portfolio_recommendation"]
        assert "portfolio" in portfolio_data
        assert "sharpe_ratio" in portfolio_data
        assert "risk_profile" in portfolio_data
    
    @pytest.mark.asyncio
    async def test_orchestrator_response_aggregation(self, orchestrator_agent):
        """Test Orchestrator correctly aggregates responses from all agents."""
        question = "Analyze NVDA for my aggressive portfolio"
        
        response = await orchestrator_agent.process_question(question)
        
        # Verify execution metadata
        execution_metadata = response["execution_metadata"]
        assert "total_time" in execution_metadata
        assert "agent_times" in execution_metadata
        assert "successful_agents" in execution_metadata
        assert "total_agents" in execution_metadata
        
        # Verify all agents executed successfully
        assert execution_metadata["successful_agents"] == 4
        assert execution_metadata["total_agents"] == 4
        
        # Verify agent execution times are tracked
        agent_times = execution_metadata["agent_times"]
        assert "chatbot" in agent_times
        assert "sentiment" in agent_times
        assert "user_profiling" in agent_times
        assert "portfolio" in agent_times
    
    @pytest.mark.asyncio
    async def test_orchestrator_answer_composition(self, orchestrator_agent):
        """Test Orchestrator composes comprehensive answers from all agents."""
        question = "What's the current market sentiment for tech stocks?"
        
        response = await orchestrator_agent.process_question(question)
        
        answer = response["answer"]
        
        # Verify answer contains insights from all agents
        assert "📊 **Analysis**" in answer  # Chatbot analysis
        assert "📈 **Market Sentiment**" in answer  # Sentiment analysis
        assert "👤 **Risk Profile**" in answer  # User profile
        assert "💼 **Portfolio Suggestion**" in answer  # Portfolio recommendation
        
        # Verify specific content is included
        assert "NVDA" in answer or "tech" in answer.lower()
        assert "Technology" in answer
        assert "aggressive" in answer.lower()
    
    @pytest.mark.asyncio
    async def test_orchestrator_caching_behavior(self, orchestrator_agent, mock_cache_agent):
        """Test Orchestrator caches responses correctly."""
        question = "Should I invest in NVDA?"
        user_id = "user123"
        
        # First call - should cache result
        response1 = await orchestrator_agent.process_question(question, user_id)
        
        # Verify cache was set
        mock_cache_agent.set.assert_called()
        
        # Mock cache hit for second call
        mock_cache_agent.get.return_value = response1
        
        # Second call - should use cached data
        response2 = await orchestrator_agent.process_question(question, user_id)
        
        # Both responses should be identical
        assert response1["answer"] == response2["answer"]
        assert response1["components"] == response2["components"]
        
        # Verify cache metadata is added
        assert "cache_metadata" in response2
        assert response2["cache_metadata"]["source"] == "cached"
    
    @pytest.mark.asyncio
    async def test_orchestrator_force_refresh(self, orchestrator_agent, mock_cache_agent):
        """Test Orchestrator respects force_refresh parameter."""
        question = "What's NVDA's current price?"
        user_id = "user456"
        
        # Mock cached response
        cached_response = {"answer": "Cached answer", "components": {}}
        mock_cache_agent.get.return_value = cached_response
        
        # Call with force_refresh=True
        response = await orchestrator_agent.process_question(question, user_id, force_refresh=True)
        
        # Should not use cache, should execute all agents
        assert response["answer"] != "Cached answer"
        assert "📊 **Analysis**" in response["answer"]  # Fresh chatbot analysis


class TestOrchestratorCircuitBreakers:
    """Test suite for circuit breaker functionality."""
    
    @pytest.fixture
    def mock_failing_chatbot_agent(self):
        """Mock ChatbotAgent that fails."""
        mock_agent = Mock()
        mock_agent.answer.side_effect = Exception("Chatbot service unavailable")
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def mock_failing_sentiment_agent(self):
        """Mock SentimentAgent that fails."""
        mock_agent = Mock()
        mock_agent.get_sector_sentiment.side_effect = Exception("Sentiment service unavailable")
        mock_agent.close.return_value = None
        return mock_agent
    
    @pytest.fixture
    def orchestrator_with_failures(self, mock_cache_agent, mock_failing_chatbot_agent,
                                 mock_failing_sentiment_agent, mock_user_profiling_agent, mock_portfolio_agent):
        """Create OrchestratorService with some failing agents."""
        orchestrator = OrchestratorService(
            cache_agent=mock_cache_agent,
            chatbot_agent=mock_failing_chatbot_agent,
            sentiment_agent=mock_failing_sentiment_agent,
            user_profiling_agent=mock_user_profiling_agent,
            portfolio_agent=mock_portfolio_agent
        )
        return orchestrator
    
    @pytest.mark.asyncio
    async def test_circuit_breakers_trigger_on_agent_failures(self, orchestrator_with_failures):
        """Test circuit breakers trigger when agents fail."""
        question = "What's the market sentiment for NVDA?"
        
        response = await orchestrator_with_failures.process_question(question)
        
        # Verify error recovery was attempted
        execution_metadata = response["execution_metadata"]
        assert execution_metadata["successful_agents"] == 2  # 2 working, 2 failed
        assert execution_metadata["recovered_agents"] == 2  # 2 recovered via fallbacks
        
        # Verify recovery metadata
        recovery_metadata = response["recovery_metadata"]
        assert recovery_metadata["recovery_attempted"] == True
        assert len(recovery_metadata["fallbacks_used"]) == 2
        
        # Verify service health status
        service_health = recovery_metadata["service_health"]
        assert service_health["chatbot"] == "recovered"
        assert service_health["sentiment"] == "recovered"
        assert service_health["user_profiling"] == "success"
        assert service_health["portfolio"] == "success"
    
    @pytest.mark.asyncio
    async def test_circuit_breakers_graceful_degradation(self, orchestrator_with_failures):
        """Test circuit breakers enable graceful degradation."""
        question = "Analyze NVDA for investment"
        
        response = await orchestrator_with_failures.process_question(question)
        
        # Should still provide a response despite failures
        assert "answer" in response
        assert len(response["answer"]) > 0
        
        # Verify fallback data is used
        components = response["components"]
        
        # Chatbot should have fallback data
        chatbot_data = components["chatbot_analysis"]
        assert "fallback" in str(chatbot_data).lower() or "unavailable" in str(chatbot_data).lower()
        
        # Sentiment should have fallback data
        sentiment_data = components["sentiment_analysis"]
        assert "fallback" in str(sentiment_data).lower() or "unavailable" in str(sentiment_data).lower()
        
        # Working agents should have normal data
        user_profile_data = components["user_profile"]
        assert user_profile_data["risk_profile"] == "aggressive"
        
        portfolio_data = components["portfolio_recommendation"]
        assert "portfolio" in portfolio_data
        assert "sharpe_ratio" in portfolio_data
    
    @pytest.mark.asyncio
    async def test_circuit_breakers_timeout_handling(self, orchestrator_with_failures):
        """Test circuit breakers handle timeouts correctly."""
        # Mock agents to simulate timeouts
        orchestrator_with_failures.agent_time_budgets = {
            "chatbot": 100,  # Very short timeout
            "sentiment": 100,
            "user_profiling": 100,
            "portfolio": 100
        }
        
        question = "Quick analysis of NVDA"
        
        response = await orchestrator_with_failures.process_question(question)
        
        # Should handle timeouts gracefully
        assert "answer" in response
        assert "execution_metadata" in response
        
        # Verify timeout handling in metadata
        execution_metadata = response["execution_metadata"]
        assert execution_metadata["total_agents"] == 4


class TestOrchestratorErrorRecovery:
    """Test suite for error recovery integration."""
    
    @pytest.fixture
    def orchestrator_with_error_recovery(self, mock_cache_agent, mock_chatbot_agent,
                                       mock_sentiment_agent, mock_user_profiling_agent, mock_portfolio_agent):
        """Create OrchestratorService with error recovery."""
        orchestrator = OrchestratorService(
            cache_agent=mock_cache_agent,
            chatbot_agent=mock_chatbot_agent,
            sentiment_agent=mock_sentiment_agent,
            user_profiling_agent=mock_user_profiling_agent,
            portfolio_agent=mock_portfolio_agent
        )
        return orchestrator
    
    @pytest.mark.asyncio
    async def test_error_recovery_metrics_integration(self, orchestrator_with_error_recovery):
        """Test error recovery metrics are included in system status."""
        status = await orchestrator_with_error_recovery.get_system_status()
        
        # Verify error recovery metrics are included
        assert "error_recovery" in status
        error_recovery_metrics = status["error_recovery"]
        
        # Verify key metrics are present
        assert "total_failures" in error_recovery_metrics
        assert "successful_recoveries" in error_recovery_metrics
        assert "fallback_usage" in error_recovery_metrics
        assert "sre_alerts" in error_recovery_metrics
    
    @pytest.mark.asyncio
    async def test_error_recovery_fallback_strategies(self, orchestrator_with_error_recovery):
        """Test error recovery provides appropriate fallback strategies."""
        # Mock a failure scenario
        with patch.object(orchestrator_with_error_recovery.chatbot_agent, 'answer', 
                         side_effect=Exception("Service unavailable")):
            question = "What's NVDA's current status?"
            
            response = await orchestrator_with_error_recovery.process_question(question)
            
            # Verify recovery was attempted
            recovery_metadata = response["recovery_metadata"]
            assert recovery_metadata["recovery_attempted"] == True
            
            # Verify fallbacks were used
            assert len(recovery_metadata["fallbacks_used"]) > 0
            
            # Verify service health reflects recovery
            service_health = recovery_metadata["service_health"]
            assert service_health["chatbot"] == "recovered"


class TestOrchestratorMCPContractCompliance:
    """Test suite for MCP contract compliance."""
    
    @pytest.fixture
    def orchestrator_agent(self, mock_cache_agent, mock_chatbot_agent,
                          mock_sentiment_agent, mock_user_profiling_agent, mock_portfolio_agent):
        """Create OrchestratorService for MCP testing."""
        orchestrator = OrchestratorService(
            cache_agent=mock_cache_agent,
            chatbot_agent=mock_chatbot_agent,
            sentiment_agent=mock_sentiment_agent,
            user_profiling_agent=mock_user_profiling_agent,
            portfolio_agent=mock_portfolio_agent
        )
        return orchestrator
    
    @pytest.mark.asyncio
    async def test_mcp_contract_structure(self, orchestrator_agent):
        """Test Orchestrator response follows MCP contract structure."""
        question = "Analyze NVDA for investment"
        
        response = await orchestrator_agent.process_question(question)
        
        # Required MCP fields
        required_fields = ["question", "answer", "components", "execution_metadata", "orchestration_metadata"]
        for field in required_fields:
            assert field in response, f"Missing required MCP field: {field}"
    
    @pytest.mark.asyncio
    async def test_mcp_components_structure(self, orchestrator_agent):
        """Test components field contains all required agent responses."""
        question = "What's the market sentiment for tech stocks?"
        
        response = await orchestrator_agent.process_question(question)
        
        components = response["components"]
        
        # All agent components must be present
        required_components = ["chatbot_analysis", "sentiment_analysis", "user_profile", "portfolio_recommendation"]
        for component in required_components:
            assert component in components, f"Missing required component: {component}"
    
    @pytest.mark.asyncio
    async def test_mcp_execution_metadata_structure(self, orchestrator_agent):
        """Test execution_metadata contains required performance data."""
        question = "Quick analysis of NVDA"
        
        response = await orchestrator_agent.process_question(question)
        
        execution_metadata = response["execution_metadata"]
        
        # Required execution metadata fields
        required_fields = ["total_time", "agent_times", "successful_agents", "total_agents"]
        for field in required_fields:
            assert field in execution_metadata, f"Missing execution metadata field: {field}"
        
        # Verify data types
        assert isinstance(execution_metadata["total_time"], (int, float))
        assert isinstance(execution_metadata["successful_agents"], int)
        assert isinstance(execution_metadata["total_agents"], int)
        assert isinstance(execution_metadata["agent_times"], dict)
    
    @pytest.mark.asyncio
    async def test_mcp_orchestration_metadata_structure(self, orchestrator_agent):
        """Test orchestration_metadata contains required orchestration data."""
        question = "Analyze NVDA for aggressive portfolio"
        
        response = await orchestrator_agent.process_question(question)
        
        orchestration_metadata = response["orchestration_metadata"]
        
        # Required orchestration metadata fields
        required_fields = ["cache_key", "generated_at", "total_processing_time", "cache_ttl", "orchestrator_version"]
        for field in required_fields:
            assert field in orchestration_metadata, f"Missing orchestration metadata field: {field}"
        
        # Verify data types and values
        assert isinstance(orchestration_metadata["cache_key"], str)
        assert isinstance(orchestration_metadata["total_processing_time"], (int, float))
        assert isinstance(orchestration_metadata["cache_ttl"], int)
        assert orchestration_metadata["orchestrator_version"] == "1.0.0"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
