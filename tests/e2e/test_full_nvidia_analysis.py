#!/usr/bin/env python3
"""
End-to-End Test for Full NVIDIA Analysis Workflow

Tests real-world scenarios with live dependencies.
Focuses on:
- Complete data flow from Neo4j to Weaviate to Orchestrator
- Real-time market data integration
- Full agent orchestration
- Production-like performance
"""

import pytest
import asyncio
import time
import os
from datetime import datetime, timezone
from typing import Dict, Any

from app.services.orchestrator.orchestrator_service import OrchestratorService
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService
from app.services.cache.cache_agent import CacheAgent
from app.services.chatbot.enhanced_chatbot_agent import EnhancedChatbotAgent
from app.services.sentiment.sentiment_agent import SentimentAgent
from app.services.user_profiling.user_profiling_agent import UserProfilingAgent
from app.services.portfolio.portfolio_agent import PortfolioAgent


@pytest.mark.e2e
class TestFullNvidiaAnalysisWorkflow:
    """Test suite for complete NVIDIA analysis workflow."""
    
    @pytest.fixture(scope="class")
    def test_environment(self):
        """Set up test environment variables."""
        # Test database connections
        os.environ["NEO4J_URI"] = os.getenv("NEO4J_TEST_URI", "bolt://localhost:7688")
        os.environ["NEO4J_USER"] = os.getenv("NEO4J_TEST_USER", "neo4j")
        os.environ["NEO4J_PASSWORD"] = os.getenv("NEO4J_TEST_PASSWORD", "password")
        
        os.environ["WEAVIATE_URL"] = os.getenv("WEAVIATE_TEST_URL", "http://localhost:8081")
        os.environ["WEAVIATE_API_KEY"] = os.getenv("WEAVIATE_TEST_API_KEY", "sk-1234567890abcdef")
        
        os.environ["REDIS_HOST"] = os.getenv("REDIS_TEST_HOST", "localhost")
        os.environ["REDIS_PORT"] = os.getenv("REDIS_TEST_PORT", "6380")
        os.environ["REDIS_PASSWORD"] = os.getenv("REDIS_TEST_PASSWORD", "")
        
        return {
            "neo4j_uri": os.environ["NEO4J_URI"],
            "weaviate_url": os.environ["WEAVIATE_URL"],
            "redis_host": os.environ["REDIS_HOST"],
            "redis_port": os.environ["REDIS_PORT"]
        }
    
    @pytest.fixture(scope="class")
    async def neo4j_service(self, test_environment):
        """Create Neo4j service for testing."""
        service = Neo4jGraphService(
            uri=test_environment["neo4j_uri"],
            user=os.environ["NEO4J_USER"],
            password=os.environ["NEO4J_PASSWORD"]
        )
        
        # Initialize test data
        await self._seed_neo4j_test_data(service)
        
        yield service
        
        # Cleanup
        await self._cleanup_neo4j_test_data(service)
        service.close()
    
    @pytest.fixture(scope="class")
    async def weaviate_service(self, test_environment):
        """Create Weaviate service for testing."""
        service = WeaviateService(
            url=test_environment["weaviate_url"],
            api_key=os.environ["WEAVIATE_API_KEY"]
        )
        
        # Initialize test data
        await self._seed_weaviate_test_data(service)
        
        yield service
        
        # Cleanup
        await self._cleanup_weaviate_test_data(service)
        service.close()
    
    @pytest.fixture(scope="class")
    async def cache_agent(self, test_environment):
        """Create CacheAgent for testing."""
        agent = CacheAgent(
            host=test_environment["redis_host"],
            port=int(test_environment["redis_port"]),
            password=os.environ["REDIS_PASSWORD"]
        )
        
        yield agent
        
        # Cleanup
        agent.close()
    
    @pytest.fixture(scope="class")
    async def orchestrator_service(self, neo4j_service, weaviate_service, cache_agent):
        """Create OrchestratorService with all agents for testing."""
        # Create individual agents
        chatbot_agent = EnhancedChatbotAgent(
            neo4j_driver=neo4j_service.driver,
            market_data_service=None,  # Mock for testing
            market_detector=None
        )
        
        sentiment_agent = SentimentAgent(
            weaviate_client=weaviate_service.client,
            neo4j_driver=neo4j_service.driver
        )
        
        user_profiling_agent = UserProfilingAgent(
            neo4j_driver=neo4j_service.driver
        )
        
        portfolio_agent = PortfolioAgent(
            redis_client=cache_agent.redis
        )
        
        # Create orchestrator
        orchestrator = OrchestratorService(
            cache_agent=cache_agent,
            chatbot_agent=chatbot_agent,
            sentiment_agent=sentiment_agent,
            user_profiling_agent=user_profiling_agent,
            portfolio_agent=portfolio_agent
        )
        
        yield orchestrator
        
        # Cleanup
        orchestrator.close()
    
    async def _seed_neo4j_test_data(self, neo4j_service):
        """Seed Neo4j with test data for NVIDIA analysis."""
        # Create company nodes
        await neo4j_service.execute_query("""
            CREATE (nvidia:Company {
                symbol: "NVDA",
                name: "NVIDIA Corporation",
                sector: "Technology",
                industry: "Semiconductors",
                marketCap: "1.2T",
                description: "Leading AI and graphics computing company"
            })
        """)
        
        # Create sector node
        await neo4j_service.execute_query("""
            CREATE (tech:Sector {
                name: "Technology",
                description: "Technology sector including semiconductors, software, and hardware"
            })
        """)
        
        # Create relationships
        await neo4j_service.execute_query("""
            MATCH (nvidia:Company {symbol: "NVDA"})
            MATCH (tech:Sector {name: "Technology"})
            CREATE (nvidia)-[:IN_SECTOR]->(tech)
        """)
        
        # Create competitor relationships
        await neo4j_service.execute_query("""
            CREATE (amd:Company {symbol: "AMD", name: "Advanced Micro Devices", sector: "Technology"})
            CREATE (intel:Company {symbol: "INTC", name: "Intel Corporation", sector: "Technology"})
            CREATE (nvidia)-[:COMPETES_WITH]->(amd)
            CREATE (nvidia)-[:COMPETES_WITH]->(intel)
        """)
        
        # Create financial concepts
        await neo4j_service.execute_query("""
            CREATE (ai:FinancialConcept {
                name: "Artificial Intelligence",
                description: "AI and machine learning technologies",
                category: "Technology Trend"
            })
            CREATE (semiconductors:FinancialConcept {
                name: "Semiconductors",
                description: "Chip manufacturing and design",
                category: "Industry"
            })
            CREATE (nvidia)-[:RELATED_TO]->(ai)
            CREATE (nvidia)-[:RELATED_TO]->(semiconductors)
        """)
    
    async def _seed_weaviate_test_data(self, weaviate_service):
        """Seed Weaviate with test data for NVIDIA analysis."""
        # Create MarketNews collection if it doesn't exist
        await weaviate_service.create_market_news_collection()
        
        # Add test news articles
        test_news = [
            {
                "content": "NVIDIA AI chips demand surges as companies adopt generative AI",
                "ticker": ["NVDA"],
                "sentiment": 0.8,
                "published_date": datetime.now(timezone.utc).isoformat(),
                "source": "TechNews",
                "url": "https://example.com/nvidia-ai-demand"
            },
            {
                "content": "Chip shortage concerns impact NVIDIA supply chain",
                "ticker": ["NVDA"],
                "sentiment": 0.3,
                "published_date": datetime.now(timezone.utc).isoformat(),
                "source": "MarketWatch",
                "url": "https://example.com/nvidia-supply-chain"
            },
            {
                "content": "NVIDIA breakthrough in quantum computing research",
                "ticker": ["NVDA"],
                "sentiment": 0.9,
                "published_date": datetime.now(timezone.utc).isoformat(),
                "source": "ScienceDaily",
                "url": "https://example.com/nvidia-quantum"
            }
        ]
        
        for news in test_news:
            await weaviate_service.store_market_news(news)
        
        # Create CompanyProfile collection if it doesn't exist
        await weaviate_service.create_company_profile_collection()
        
        # Add NVIDIA company profile
        nvidia_profile = {
            "symbol": "NVDA",
            "name": "NVIDIA Corporation",
            "sector": "Technology",
            "industry": "Semiconductors",
            "description": "Leading AI and graphics computing company",
            "marketCap": "1.2T",
            "employees": 26000,
            "headquarters": "Santa Clara, CA"
        }
        
        # Generate embedding for company profile
        embedding = [0.1] * 768  # Mock embedding
        await weaviate_service.store_company_profile(nvidia_profile, embedding)
    
    async def _cleanup_neo4j_test_data(self, neo4j_service):
        """Clean up Neo4j test data."""
        await neo4j_service.execute_query("MATCH (n) DETACH DELETE n")
    
    async def _cleanup_weaviate_test_data(self, weaviate_service):
        """Clean up Weaviate test data."""
        # Clean up collections
        try:
            await weaviate_service.client.collections.delete("MarketNews")
        except:
            pass
        
        try:
            await weaviate_service.client.collections.delete("CompanyProfile")
        except:
            pass
    
    @pytest.mark.asyncio
    async def test_full_nvidia_analysis_flow(self, orchestrator_service, neo4j_service, weaviate_service):
        """Test complete NVIDIA analysis workflow from data ingestion to orchestrated response."""
        # 1. Verify test data is seeded
        neo4j_result = await neo4j_service.execute_query("""
            MATCH (nvidia:Company {symbol: "NVDA"})
            RETURN nvidia.symbol as symbol, nvidia.sector as sector
        """)
        
        assert len(neo4j_result) > 0, "Neo4j test data not seeded properly"
        assert neo4j_result[0]["symbol"] == "NVDA"
        assert neo4j_result[0]["sector"] == "Technology"
        
        # 2. Verify Weaviate test data
        weaviate_stats = await weaviate_service.get_collection_stats("MarketNews")
        assert weaviate_stats["total_objects"] >= 3, "Weaviate test data not seeded properly"
        
        # 3. Make orchestrated request
        question = "Should I buy NVDA now? What's the market sentiment and portfolio recommendation?"
        user_id = "test_user_123"
        
        start_time = time.time()
        response = await orchestrator_service.process_question(question, user_id)
        end_time = time.time()
        
        # 4. Verify response structure
        assert "question" in response, "Response missing question field"
        assert "answer" in response, "Response missing answer field"
        assert "components" in response, "Response missing components field"
        assert "execution_metadata" in response, "Response missing execution metadata"
        
        # 5. Verify question processing
        assert response["question"] == question, "Question not preserved in response"
        
        # 6. Verify answer content
        answer = response["answer"]
        assert len(answer) > 0, "Answer cannot be empty"
        assert "NVDA" in answer, "Answer should mention NVDA"
        assert "Technology" in answer, "Answer should mention Technology sector"
        
        # 7. Verify all agent components are present
        components = response["components"]
        required_components = ["chatbot_analysis", "sentiment_analysis", "user_profile", "portfolio_recommendation"]
        for component in required_components:
            assert component in components, f"Missing required component: {component}"
        
        # 8. Verify chatbot analysis
        chatbot_data = components["chatbot_analysis"]
        assert "answer" in chatbot_data, "Chatbot analysis missing answer"
        assert "confidence" in chatbot_data, "Chatbot analysis missing confidence"
        assert "sources" in chatbot_data, "Chatbot analysis missing sources"
        
        # 9. Verify sentiment analysis
        sentiment_data = components["sentiment_analysis"]
        assert "sentiment" in sentiment_data, "Sentiment analysis missing sentiment score"
        assert "trending_topics" in sentiment_data, "Sentiment analysis missing trending topics"
        assert "sector" in sentiment_data, "Sentiment analysis missing sector"
        
        # Verify sentiment score is valid
        sentiment_score = sentiment_data["sentiment"]
        assert 0 <= sentiment_score <= 1, f"Sentiment score {sentiment_score} must be between 0 and 1"
        
        # 10. Verify user profile
        user_profile_data = components["user_profile"]
        assert "risk_profile" in user_profile_data, "User profile missing risk profile"
        assert "recommended_assets" in user_profile_data, "User profile missing recommended assets"
        
        # 11. Verify portfolio recommendation
        portfolio_data = components["portfolio_recommendation"]
        assert "portfolio" in portfolio_data, "Portfolio recommendation missing portfolio"
        assert "sharpe_ratio" in portfolio_data, "Portfolio recommendation missing sharpe ratio"
        assert "risk_profile" in portfolio_data, "Portfolio recommendation missing risk profile"
        
        # Verify portfolio allocations sum to 100%
        portfolio = portfolio_data["portfolio"]
        total_allocation = sum(portfolio.values())
        assert abs(total_allocation - 1.0) < 0.001, f"Portfolio allocations must sum to 100%, got {total_allocation:.3f}"
        
        # Verify sharpe ratio is reasonable
        sharpe_ratio = portfolio_data["sharpe_ratio"]
        assert isinstance(sharpe_ratio, (int, float)), "Sharpe ratio must be numeric"
        assert -3 <= sharpe_ratio <= 3, f"Sharpe ratio {sharpe_ratio} must be in reasonable range [-3, 3]"
        
        # 12. Verify execution metadata
        execution_metadata = response["execution_metadata"]
        assert "total_time" in execution_metadata, "Execution metadata missing total time"
        assert "agent_times" in execution_metadata, "Execution metadata missing agent times"
        assert "successful_agents" in execution_metadata, "Execution metadata missing successful agents count"
        assert "total_agents" in execution_metadata, "Execution metadata missing total agents count"
        
        # Verify all agents executed successfully
        assert execution_metadata["successful_agents"] == 4, "All 4 agents should execute successfully"
        assert execution_metadata["total_agents"] == 4, "Total agents should be 4"
        
        # 13. Verify performance
        total_time = execution_metadata["total_time"]
        assert total_time < 30.0, f"Total execution time {total_time}s exceeds 30s threshold"
        
        # 14. Verify orchestration metadata
        orchestration_metadata = response["orchestration_metadata"]
        assert "cache_key" in orchestration_metadata, "Orchestration metadata missing cache key"
        assert "generated_at" in orchestration_metadata, "Orchestration metadata missing generation timestamp"
        assert "total_processing_time" in orchestration_metadata, "Orchestration metadata missing processing time"
        assert "cache_ttl" in orchestration_metadata, "Orchestration metadata missing cache TTL"
        assert "orchestrator_version" in orchestration_metadata, "Orchestration metadata missing version"
        
        # 15. Verify cache functionality
        cache_key = orchestration_metadata["cache_key"]
        assert len(cache_key) > 0, "Cache key should not be empty"
        
        # 16. Verify response is JSON serializable
        try:
            import json
            json.dumps(response)
        except (TypeError, ValueError) as e:
            pytest.fail(f"Response is not JSON serializable: {e}")
        
        # 17. Performance assertions
        processing_time = orchestration_metadata["total_processing_time"]
        assert processing_time < 25.0, f"Processing time {processing_time}s exceeds 25s threshold"
        
        # 18. Verify data consistency across agents
        # Sentiment should be consistent with news data
        if sentiment_score > 0.6:
            assert "positive" in answer.lower() or "bullish" in answer.lower(), "High sentiment should reflect positive language"
        
        # Portfolio should include NVDA if sentiment is positive
        if sentiment_score > 0.5 and "NVDA" in portfolio:
            nvidia_allocation = portfolio["NVDA"]
            assert nvidia_allocation > 0, "Positive sentiment should result in NVDA allocation"
        
        print(f"\n✅ Full NVIDIA Analysis Completed Successfully!")
        print(f"📊 Total Time: {total_time:.2f}s")
        print(f"⚡ Processing Time: {processing_time:.2f}s")
        print(f"🎯 Sentiment Score: {sentiment_score:.2f}")
        print(f"📈 Sharpe Ratio: {sharpe_ratio:.2f}")
        print(f"💼 Portfolio Allocation: {dict(portfolio)}")
    
    @pytest.mark.asyncio
    async def test_nvidia_analysis_performance_benchmarks(self, orchestrator_service):
        """Test NVIDIA analysis meets performance benchmarks."""
        question = "Analyze NVDA for aggressive portfolio with market sentiment"
        user_id = "perf_test_user"
        
        # Run multiple iterations for performance testing
        times = []
        for i in range(3):
            start_time = time.time()
            response = await orchestrator_service.process_question(question, user_id)
            end_time = time.time()
            
            execution_time = end_time - start_time
            times.append(execution_time)
            
            # Verify response quality
            assert "answer" in response
            assert len(response["answer"]) > 0
            assert "components" in response
        
        # Calculate performance metrics
        avg_time = sum(times) / len(times)
        min_time = min(times)
        max_time = max(times)
        
        # Performance assertions
        assert avg_time < 20.0, f"Average execution time {avg_time:.2f}s exceeds 20s benchmark"
        assert min_time < 15.0, f"Minimum execution time {min_time:.2f}s exceeds 15s benchmark"
        assert max_time < 30.0, f"Maximum execution time {max_time:.2f}s exceeds 30s benchmark"
        
        print(f"\n🚀 Performance Benchmarks:")
        print(f"📊 Average Time: {avg_time:.2f}s")
        print(f"⚡ Min Time: {min_time:.2f}s")
        print(f"🐌 Max Time: {max_time:.2f}s")
    
    @pytest.mark.asyncio
    async def test_nvidia_analysis_error_recovery(self, orchestrator_service):
        """Test NVIDIA analysis error recovery and graceful degradation."""
        # Test with a complex question that might trigger edge cases
        question = "What's NVDA's current price, sentiment, and should I buy it for my aggressive portfolio?"
        user_id = "error_test_user"
        
        try:
            response = await orchestrator_service.process_question(question, user_id)
            
            # Should always return a response, even if some components fail
            assert "answer" in response, "Response should always contain an answer"
            assert len(response["answer"]) > 0, "Answer should not be empty"
            
            # Should have execution metadata
            assert "execution_metadata" in response
            execution_metadata = response["execution_metadata"]
            
            # Should have components (even if some failed)
            assert "components" in response
            components = response["components"]
            
            # At least some components should be present
            assert len(components) > 0, "At least some components should be present"
            
            print(f"\n🛡️ Error Recovery Test Completed Successfully!")
            print(f"📊 Successful Agents: {execution_metadata.get('successful_agents', 0)}")
            print(f"🔄 Total Agents: {execution_metadata.get('total_agents', 0)}")
            
        except Exception as e:
            pytest.fail(f"Error recovery test failed with exception: {e}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "-m", "e2e"])
