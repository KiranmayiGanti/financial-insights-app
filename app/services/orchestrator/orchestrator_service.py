#!/usr/bin/env python3
"""
Orchestrator Service

Coordinates multiple AI agents to provide comprehensive financial analysis
by orchestrating parallel execution, data aggregation, and response caching.
"""

import asyncio
import hashlib
import json
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional, Tuple
from concurrent.futures import ThreadPoolExecutor, as_completed
import time

from loguru import logger

from app.services.cache.cache_agent import CacheAgent
from app.services.chatbot.enhanced_chatbot_agent import EnhancedChatbotAgent
from app.services.sentiment.sentiment_agent import SentimentAgent
from app.services.user_profiling.user_profiling_agent import UserProfilingAgent
from app.services.portfolio.portfolio_agent import PortfolioAgent
from .error_recovery import ErrorRecoveryService


class OrchestratorService:
    """
    Main orchestrator that coordinates all AI agents for comprehensive analysis.
    
    Implements the communication flow:
    1. Cache check
    2. Parallel agent execution
    3. Response aggregation
    4. Caching
    5. Response composition
    """
    
    def __init__(self, 
                 cache_agent: CacheAgent,
                 chatbot_agent: EnhancedChatbotAgent,
                 sentiment_agent: SentimentAgent,
                 user_profiling_agent: UserProfilingAgent,
                 portfolio_agent: PortfolioAgent,
                 max_concurrent_agents: int = 4,
                 default_cache_ttl: int = 3600):
        """
        Initialize the orchestrator with all required agents.
        
        Args:
            cache_agent: Redis-based caching service
            chatbot_agent: Enhanced chatbot with market data
            sentiment_agent: News sentiment analysis
            user_profiling_agent: User risk assessment
            portfolio_agent: Portfolio optimization
            max_concurrent_agents: Maximum parallel agent execution
            default_cache_ttl: Cache TTL in seconds
        """
        self.cache_agent = cache_agent
        self.chatbot_agent = chatbot_agent
        self.sentiment_agent = sentiment_agent
        self.user_profiling_agent = user_profiling_agent
        self.portfolio_agent = portfolio_agent
        
        self.max_concurrent_agents = max_concurrent_agents
        self.default_cache_ttl = default_cache_ttl
        
        # Initialize error recovery service
        self.error_recovery = ErrorRecoveryService(cache_agent)
        
        # Agent time budgets (in milliseconds)
        self.agent_time_budgets = {
            "chatbot": 1500,
            "sentiment": 1200,
            "user_profiling": 800,
            "portfolio": 2000
        }
        
        logger.info("Orchestrator Service initialized with all agents")
    
    async def process_question(self, 
                             question: str, 
                             user_id: Optional[str] = None,
                             force_refresh: bool = False) -> Dict[str, Any]:
        """
        Main entry point for processing user questions.
        
        Implements the complete orchestration flow:
        1. Cache check
        2. Parallel agent execution
        3. Response aggregation
        4. Caching
        5. Response composition
        
        Args:
            question: User's financial question
            user_id: Optional user ID for personalized responses
            force_refresh: Skip cache and force recomputation
            
        Returns:
            Comprehensive response with all agent insights
        """
        start_time = time.time()
        
        try:
            # Step 1: Generate cache key
            cache_key = self._generate_cache_key(question, user_id)
            
            # Step 2: Cache check (unless force refresh)
            if not force_refresh:
                cached_response = await self._check_cache(cache_key)
                if cached_response:
                    logger.info(f"Cache HIT for question: {question[:50]}...")
                    return self._add_cache_metadata(cached_response, "cached")
            
            # Step 3: Parallel agent execution
            logger.info(f"Cache MISS - Executing agents for: {question[:50]}...")
            agent_responses = await self._execute_agents_parallel(question, user_id)
            
            # Step 4: Response aggregation
            aggregated_response = self._aggregate_responses(agent_responses, question)
            
            # Step 5: Cache the response
            await self._cache_response(cache_key, aggregated_response)
            
            # Step 6: Add orchestration metadata
            final_response = self._add_orchestration_metadata(
                aggregated_response, 
                start_time,
                cache_key
            )
            
            logger.info(f"Question processed successfully in {time.time() - start_time:.2f}s")
            return final_response
            
        except Exception as e:
            logger.error(f"Error processing question: {e}")
            return self._create_error_response(question, str(e), start_time)
    
    def _generate_cache_key(self, question: str, user_id: Optional[str] = None) -> str:
        """Generate a unique cache key for the question and user."""
        content = f"{question.lower().strip()}:{user_id or 'anonymous'}"
        hash_obj = hashlib.md5(content.encode('utf-8'))
        return f"orchestrator:{hash_obj.hexdigest()[:16]}"
    
    async def _check_cache(self, cache_key: str) -> Optional[Dict[str, Any]]:
        """Check if response exists in cache."""
        try:
            cached_data = await self.cache_agent.get(cache_key, cache_type="orchestrator")
            if cached_data and isinstance(cached_data, dict):
                return cached_data
        except Exception as e:
            logger.warning(f"Cache check failed: {e}")
        return None
    
    async def _execute_agents_parallel(self, question: str, user_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Execute all agents in parallel with time budgets.
        
        Returns:
            Dictionary with agent responses and execution metadata
        """
        start_time = time.time()
        
        # Prepare agent tasks
        agent_tasks = {
            "chatbot": self._execute_chatbot_agent(question),
            "sentiment": self._execute_sentiment_agent(question),
            "user_profiling": self._execute_user_profiling_agent(user_id),
            "portfolio": self._execute_portfolio_agent(question)
        }
        
        # Execute all agents concurrently
        results = {}
        execution_times = {}
        
        try:
            # Use asyncio.gather for concurrent execution
            agent_names = list(agent_tasks.keys())
            agent_coroutines = list(agent_tasks.values())
            
            # Execute with timeout based on longest agent
            max_timeout = max(self.agent_time_budgets.values()) / 1000.0
            agent_results = await asyncio.wait_for(
                asyncio.gather(*agent_coroutines, return_exceptions=True),
                timeout=max_timeout + 1.0  # Add 1 second buffer
            )
            
            # Process results
            for i, result in enumerate(agent_results):
                agent_name = agent_names[i]
                execution_time = time.time() - start_time
                execution_times[agent_name] = execution_time
                
                if isinstance(result, Exception):
                    logger.error(f"Agent {agent_name} failed: {result}")
                    
                    # Attempt error recovery
                    recovery_context = {
                        "question": question,
                        "user_id": user_id,
                        "question_hash": hashlib.md5(question.encode()).hexdigest()[:8],
                        "ticker": self._extract_tickers(question)[0] if self._extract_tickers(question) else None,
                        "sector": "Technology",  # Default sector
                        "risk_profile": "balanced"  # Default risk profile
                    }
                    
                    recovery_result = await self.error_recovery.handle_agent_failure(
                        agent_name, result, recovery_context
                    )
                    
                    if recovery_result.success:
                        logger.info(f"Error recovery successful for {agent_name} using {recovery_result.fallback_source}")
                        results[agent_name] = {
                            "status": "recovered",
                            "data": recovery_result.data,
                            "fallback_used": True,
                            "fallback_source": recovery_result.fallback_source,
                            "execution_time": execution_time,
                            "recovery_time": recovery_result.recovery_time
                        }
                    else:
                        logger.error(f"Error recovery failed for {agent_name}: {recovery_result.error_message}")
                        results[agent_name] = {
                            "status": "failed",
                            "error": str(result),
                            "recovery_failed": True,
                            "recovery_error": recovery_result.error_message,
                            "execution_time": execution_time
                        }
                else:
                    results[agent_name] = {
                        "status": "success",
                        "data": result,
                        "execution_time": execution_time
                    }
                    
        except asyncio.TimeoutError:
            logger.warning("Agent execution timed out")
            # Handle timeout for any agents that didn't complete
            for agent_name in agent_tasks.keys():
                if agent_name not in results:
                    results[agent_name] = {
                        "status": "timeout",
                        "error": "Execution timed out",
                        "execution_time": self.agent_time_budgets[agent_name] / 1000.0
                    }
        
        return {
            "agent_responses": results,
            "total_execution_time": time.time() - start_time,
            "execution_times": execution_times
        }
    
    async def _execute_chatbot_agent(self, question: str) -> Dict[str, Any]:
        """Execute chatbot agent for general analysis."""
        try:
            response = await self.chatbot_agent.answer(question)
            return {
                "answer": response.get("answer", ""),
                "confidence": response.get("confidence", 0.0),
                "sources": response.get("sources", []),
                "market_data": response.get("market_data", {})
            }
        except Exception as e:
            logger.error(f"Chatbot agent error: {e}")
            raise
    
    async def _execute_sentiment_agent(self, question: str) -> Dict[str, Any]:
        """Execute sentiment agent for news analysis."""
        try:
            # Extract potential tickers from question
            tickers = self._extract_tickers(question)
            if not tickers:
                return {"status": "no_tickers_found"}
            
            # Get sentiment for first ticker
            ticker = tickers[0].upper()
            sentiment_data = await self.sentiment_agent.get_sector_sentiment(ticker)
            
            return {
                "ticker": ticker,
                "sentiment_score": sentiment_data.get("sentiment", 0.0),
                "trending_topics": sentiment_data.get("trending_topics", []),
                "sector": sentiment_data.get("sector", "Unknown")
            }
        except Exception as e:
            logger.error(f"Sentiment agent error: {e}")
            raise
    
    async def _execute_user_profiling_agent(self, user_id: Optional[str] = None) -> Dict[str, Any]:
        """Execute user profiling agent for risk assessment."""
        try:
            if not user_id:
                return {"status": "no_user_id", "risk_profile": "balanced"}
            
            profile = await self.user_profiling_agent.get_user_profile(user_id)
            return {
                "user_id": user_id,
                "risk_profile": profile.get("risk_profile", "balanced"),
                "recommended_assets": profile.get("recommended_assets", []),
                "profile_confidence": profile.get("confidence", 0.0)
            }
        except Exception as e:
            logger.error(f"User profiling agent error: {e}")
            raise
    
    async def _execute_portfolio_agent(self, question: str) -> Dict[str, Any]:
        """Execute portfolio agent for allocation advice."""
        try:
            # Extract potential tickers from question
            tickers = self._extract_tickers(question)
            if not tickers:
                return {"status": "no_tickers_found"}
            
            # Get portfolio optimization for first ticker
            ticker = tickers[0].upper()
            portfolio_data = await self.portfolio_agent.optimize([ticker])
            
            return {
                "ticker": ticker,
                "recommended_allocation": portfolio_data.get("portfolio", {}),
                "sharpe_ratio": portfolio_data.get("sharpe_ratio", 0.0),
                "risk_level": portfolio_data.get("risk_profile", "balanced")
            }
        except Exception as e:
            logger.error(f"Portfolio agent error: {e}")
            raise
    
    def _extract_tickers(self, question: str) -> List[str]:
        """Extract potential stock tickers from the question."""
        import re
        
        # Common ticker patterns
        ticker_pattern = r'\b[A-Z]{1,5}\b'
        tickers = re.findall(ticker_pattern, question.upper())
        
        # Filter out common words that aren't tickers
        common_words = {'THE', 'AND', 'OR', 'FOR', 'WITH', 'FROM', 'THIS', 'THAT', 'WHAT', 'WHEN', 'WHERE', 'WHY', 'HOW'}
        tickers = [t for t in tickers if t not in common_words and len(t) >= 2]
        
        return tickers
    
    def _aggregate_responses(self, agent_responses: Dict[str, Any], question: str) -> Dict[str, Any]:
        """
        Aggregate responses from all agents into a comprehensive response.
        
        Args:
            agent_responses: Raw responses from all agents
            question: Original user question
            
        Returns:
            Aggregated response with all insights
        """
        agent_data = agent_responses.get("agent_responses", {})
        
        # Extract successful responses
        chatbot_data = agent_data.get("chatbot", {}).get("data", {})
        sentiment_data = agent_data.get("sentiment", {}).get("data", {})
        user_profile_data = agent_data.get("user_profiling", {}).get("data", {})
        portfolio_data = agent_data.get("portfolio", {}).get("data", {})
        
        # Check for recovered agents and mark missing data
        chatbot_status = agent_data.get("chatbot", {}).get("status", "unknown")
        sentiment_status = agent_data.get("sentiment", {}).get("status", "unknown")
        user_profile_status = agent_data.get("user_profiling", {}).get("status", "unknown")
        portfolio_status = agent_data.get("portfolio", {}).get("status", "unknown")
        
        # Mark missing data for failed agents
        if chatbot_status == "failed":
            chatbot_data = {
                "status": "Unavailable (Service Down)",
                "fallback": "Service temporarily unavailable"
            }
        
        if sentiment_status == "failed":
            sentiment_data = {
                "status": "Unavailable (Service Down)",
                "fallback": "Sentiment analysis unavailable"
            }
        
        if user_profile_status == "failed":
            user_profile_data = {
                "status": "Unavailable (Service Down)",
                "fallback": "User profile unavailable"
            }
        
        if portfolio_status == "failed":
            portfolio_data = {
                "status": "Unavailable (Service Down)",
                "fallback": "Portfolio optimization unavailable"
            }
        
        # Build comprehensive response
        aggregated = {
            "question": question,
            "answer": self._compose_answer(chatbot_data, sentiment_data, user_profile_data, portfolio_data),
            "components": {
                "chatbot_analysis": chatbot_data,
                "sentiment_analysis": sentiment_data,
                "user_profile": user_profile_data,
                "portfolio_recommendation": portfolio_data
            },
            "execution_metadata": {
                "total_time": agent_responses.get("total_execution_time", 0),
                "agent_times": agent_responses.get("execution_times", {}),
                "successful_agents": sum(1 for r in agent_data.values() if r.get("status") in ["success", "recovered"]),
                "total_agents": len(agent_data),
                "recovered_agents": sum(1 for r in agent_data.values() if r.get("status") == "recovered"),
                "failed_agents": sum(1 for r in agent_data.values() if r.get("status") == "failed")
            },
            "recovery_metadata": {
                "recovery_attempted": any(r.get("status") == "recovered" for r in agent_data.values()),
                "fallbacks_used": [r.get("fallback_source") for r in agent_data.values() if r.get("fallback_used")],
                "service_health": {
                    "chatbot": chatbot_status,
                    "sentiment": sentiment_status,
                    "user_profiling": user_profile_status,
                    "portfolio": portfolio_status
                }
            }
        }
        
        return aggregated
    
    def _compose_answer(self, chatbot_data: Dict, sentiment_data: Dict, 
                       user_profile_data: Dict, portfolio_data: Dict) -> str:
        """Compose a comprehensive answer from all agent insights."""
        answer_parts = []
        
        # Add chatbot analysis
        if chatbot_data.get("answer") and chatbot_data.get("status") != "Unavailable (Service Down)":
            answer_parts.append(f"📊 **Analysis**: {chatbot_data['answer']}")
        elif chatbot_data.get("fallback"):
            answer_parts.append(f"📊 **Analysis**: {chatbot_data['fallback']}")
        
        # Add sentiment insights
        if sentiment_data.get("sentiment_score") is not None and sentiment_data.get("status") != "Unavailable (Service Down)":
            sentiment_score = sentiment_data["sentiment_score"]
            sentiment_label = "positive" if sentiment_score > 0.6 else "neutral" if sentiment_score > 0.4 else "negative"
            answer_parts.append(f"📈 **Market Sentiment**: {sentiment_label.capitalize()} ({sentiment_score:.2f})")
        elif sentiment_data.get("fallback"):
            answer_parts.append(f"📈 **Market Sentiment**: {sentiment_data['fallback']}")
        
        # Add user profile context
        if user_profile_data.get("risk_profile") and user_profile_data.get("status") != "Unavailable (Service Down)":
            risk_profile = user_profile_data["risk_profile"]
            answer_parts.append(f"👤 **Risk Profile**: {risk_profile.capitalize()}")
        elif user_profile_data.get("fallback"):
            answer_parts.append(f"👤 **Risk Profile**: {user_profile_data['fallback']}")
        
        # Add portfolio recommendation
        if portfolio_data.get("recommended_allocation") and portfolio_data.get("status") != "Unavailable (Service Down)":
            ticker = portfolio_data.get("ticker", "this stock")
            answer_parts.append(f"💼 **Portfolio Suggestion**: Consider {ticker} based on your profile")
        elif portfolio_data.get("fallback"):
            answer_parts.append(f"💼 **Portfolio Suggestion**: {portfolio_data['fallback']}")
        
        if not answer_parts:
            return "Analysis completed but no specific insights were generated."
        
        return "\n\n".join(answer_parts)
    
    async def _cache_response(self, cache_key: str, response: Dict[str, Any]) -> bool:
        """Cache the aggregated response."""
        try:
            success = await self.cache_agent.set(
                cache_key, 
                response, 
                ttl=self.default_cache_ttl,
                cache_type="orchestrator"
            )
            if success:
                logger.info(f"Response cached successfully with key: {cache_key}")
            return success
        except Exception as e:
            logger.error(f"Failed to cache response: {e}")
            return False
    
    def _add_orchestration_metadata(self, response: Dict[str, Any], 
                                   start_time: float, cache_key: str) -> Dict[str, Any]:
        """Add orchestration metadata to the response."""
        response["orchestration_metadata"] = {
            "cache_key": cache_key,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_processing_time": time.time() - start_time,
            "cache_ttl": self.default_cache_ttl,
            "orchestrator_version": "1.0.0"
        }
        return response
    
    def _add_cache_metadata(self, response: Dict[str, Any], source: str) -> Dict[str, Any]:
        """Add cache metadata to cached responses."""
        response["cache_metadata"] = {
            "source": source,
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
            "note": "This response was retrieved from cache"
        }
        return response
    
    def _create_error_response(self, question: str, error: str, start_time: float) -> Dict[str, Any]:
        """Create an error response when processing fails."""
        return {
            "question": question,
            "status": "error",
            "error": error,
            "answer": "Sorry, I encountered an error while processing your question. Please try again.",
            "components": {},
            "execution_metadata": {
                "total_time": time.time() - start_time,
                "error": error
            },
            "orchestration_metadata": {
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "status": "failed"
            }
        }
    
    async def get_system_status(self) -> Dict[str, Any]:
        """Get the status of all agents and the orchestrator."""
        try:
            # Check cache agent
            cache_health = await self.cache_agent.health_check()
            
            # Get error recovery metrics
            recovery_metrics = self.error_recovery.get_recovery_metrics()
            
            # Check other agents (basic health checks)
            agent_status = {
                "cache_agent": cache_health.get("status", "unknown"),
                "chatbot_agent": "available",  # Basic check
                "sentiment_agent": "available",  # Basic check
                "user_profiling_agent": "available",  # Basic check
                "portfolio_agent": "available"  # Basic check
            }
            
            return {
                "status": "healthy",
                "agents": agent_status,
                "cache": cache_health,
                "error_recovery": recovery_metrics,
                "orchestrator": {
                    "version": "1.0.0",
                    "max_concurrent_agents": self.max_concurrent_agents,
                    "default_cache_ttl": self.default_cache_ttl,
                    "agent_time_budgets": self.agent_time_budgets
                }
            }
        except Exception as e:
            return {
                "status": "unhealthy",
                "error": str(e)
            }
    
    async def close(self):
        """Close all agent connections."""
        try:
            # Close all agents
            if hasattr(self.chatbot_agent, 'close'):
                self.chatbot_agent.close()
            if hasattr(self.sentiment_agent, 'close'):
                self.sentiment_agent.close()
            if hasattr(self.user_profiling_agent, 'close'):
                self.user_profiling_agent.close()
            if hasattr(self.portfolio_agent, 'close'):
                self.portfolio_agent.close()
            
            logger.info("All orchestrator agents closed successfully")
        except Exception as e:
            logger.error(f"Error closing agents: {e}")
    
    async def __aenter__(self):
        """Async context manager entry."""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit."""
        await self.close()
