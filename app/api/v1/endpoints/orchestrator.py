#!/usr/bin/env python3
"""
Orchestrator API Endpoints

Provides endpoints for the main orchestration service that coordinates
all AI agents for comprehensive financial analysis.
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
import os
from datetime import datetime, timezone

from app.services.orchestrator.orchestrator_service import OrchestratorService

router = APIRouter()

@router.get("/")
async def get_orchestrator_root():
    """Get orchestrator endpoint information"""
    return {
        "message": "Orchestrator API Endpoint",
        "available_routes": [
            "/question - Process financial questions",
            "/status - Get system status",
            "/cache-stats - Get cache statistics",
            "/health - Health check"
        ],
        "example": "/api/v1/orchestrator/status"
    }

@router.get("/test")
async def test_orchestrator_endpoint():
    """Public test endpoint for orchestrator API"""
    return {
        "message": "Orchestrator API is working!",
        "status": "active",
        "timestamp": "2025-01-01T00:00:00Z",
        "capabilities": [
            "AI agent coordination",
            "Financial question processing",
            "System status monitoring",
            "Cache management"
        ]
    }

# Pydantic Models
class OrchestratorQuestionRequest(BaseModel):
    """Request model for orchestrator questions."""
    question: str = Field(..., description="User's financial question", min_length=5, max_length=1000)
    user_id: Optional[str] = Field(None, description="Optional user ID for personalized responses")
    force_refresh: bool = Field(False, description="Skip cache and force recomputation")


class OrchestratorResponse(BaseModel):
    """Response model for orchestrator analysis."""
    question: str
    answer: str
    components: Dict[str, Any]
    execution_metadata: Dict[str, Any]
    orchestration_metadata: Dict[str, Any]
    cache_metadata: Optional[Dict[str, Any]] = None


class SystemStatusResponse(BaseModel):
    """System status response model."""
    status: str
    agents: Dict[str, str]
    cache: Dict[str, Any]
    orchestrator: Dict[str, Any]


class CacheStatsResponse(BaseModel):
    """Cache statistics response."""
    cache_key: str
    ttl: int
    cache_type: str
    status: str


# Dependencies
def get_orchestrator_service() -> OrchestratorService:
    """Get configured OrchestratorService instance."""
    try:
        # Import all required services
        from app.services.cache.cache_agent import CacheAgent
        from app.services.chatbot.enhanced_chatbot_agent import EnhancedChatbotAgent
        from app.services.sentiment.sentiment_agent import SentimentAgent
        from app.services.user_profiling.user_profiling_agent import UserProfilingAgent
        from app.services.portfolio.portfolio_agent import PortfolioAgent
        
        # Initialize cache agent
        cache_agent = CacheAgent(
            redis_host=os.getenv("REDIS_HOST", "localhost"),
            redis_port=int(os.getenv("REDIS_PORT", "6379")),
            redis_password=os.getenv("REDIS_PASSWORD"),
            max_memory=os.getenv("REDIS_MAX_MEMORY", "2gb"),
            default_ttl=int(os.getenv("REDIS_DEFAULT_TTL", "3600"))
        )
        
        # Initialize all agents
        chatbot_agent = EnhancedChatbotAgent()
        sentiment_agent = SentimentAgent()
        user_profiling_agent = UserProfilingAgent()
        portfolio_agent = PortfolioAgent()
        
        # Create orchestrator
        orchestrator = OrchestratorService(
            cache_agent=cache_agent,
            chatbot_agent=chatbot_agent,
            sentiment_agent=sentiment_agent,
            user_profiling_agent=user_profiling_agent,
            portfolio_agent=portfolio_agent,
            max_concurrent_agents=int(os.getenv("MAX_CONCURRENT_AGENTS", "4")),
            default_cache_ttl=int(os.getenv("ORCHESTRATOR_CACHE_TTL", "3600"))
        )
        
        return orchestrator
        
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to initialize orchestrator: {str(e)}"
        )


# API Endpoints
@router.post("/ask", response_model=OrchestratorResponse, tags=["orchestrator"])
async def ask_orchestrator(
    request: OrchestratorQuestionRequest,
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Main endpoint for comprehensive financial analysis.
    
    This endpoint orchestrates all AI agents to provide:
    - Chatbot analysis with market data
    - News sentiment analysis
    - User risk profile assessment
    - Portfolio optimization recommendations
    
    The response is cached for performance and can be force-refreshed.
    """
    try:
        response = await orchestrator.process_question(
            question=request.question,
            user_id=request.user_id,
            force_refresh=request.force_refresh
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Orchestrator processing failed: {str(e)}"
        )


@router.get("/ask/simple", tags=["orchestrator"])
async def ask_simple(
    question: str = Query(..., description="Financial question"),
    user_id: Optional[str] = Query(None, description="Optional user ID"),
    force_refresh: bool = Query(False, description="Skip cache"),
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Simple GET endpoint for quick questions.
    
    Useful for simple queries without complex request bodies.
    """
    try:
        response = await orchestrator.process_question(
            question=question,
            user_id=user_id,
            force_refresh=force_refresh
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Simple question processing failed: {str(e)}"
        )


@router.get("/status", response_model=SystemStatusResponse, tags=["orchestrator"])
async def get_system_status(
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Get the health status of all agents and the orchestrator.
    
    Returns:
    - Overall system status
    - Individual agent statuses
    - Cache health information
    - Orchestrator configuration
    """
    try:
        status = await orchestrator.get_system_status()
        return status
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Status check failed: {str(e)}"
        )


@router.get("/cache/stats/{cache_key}", response_model=CacheStatsResponse, tags=["orchestrator"])
async def get_cache_stats(
    cache_key: str,
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Get cache statistics for a specific response.
    
    Args:
        cache_key: The cache key to check
        
    Returns:
        Cache information including TTL and status
    """
    try:
        # Check if key exists in cache
        cached_data = await orchestrator.cache_agent.exists(cache_key)
        
        if cached_data:
            ttl = await orchestrator.cache_agent.ttl(cache_key)
            return CacheStatsResponse(
                cache_key=cache_key,
                ttl=ttl,
                cache_type="orchestrator",
                status="exists"
            )
        else:
            return CacheStatsResponse(
                cache_key=cache_key,
                ttl=0,
                cache_type="orchestrator",
                status="not_found"
            )
            
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Cache stats retrieval failed: {str(e)}"
        )


@router.delete("/cache/{cache_key}", tags=["orchestrator"])
async def delete_cached_response(
    cache_key: str,
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Delete a cached response.
    
    Args:
        cache_key: The cache key to delete
        
    Returns:
        Deletion status
    """
    try:
        success = await orchestrator.cache_agent.delete(cache_key, cache_type="orchestrator")
        
        if success:
            return {"message": f"Cache key {cache_key} deleted successfully", "status": "success"}
        else:
            return {"message": f"Cache key {cache_key} not found", "status": "not_found"}
            
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Cache deletion failed: {str(e)}"
        )


@router.post("/cache/flush", tags=["orchestrator"])
async def flush_orchestrator_cache(
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Flush all orchestrator cache entries.
    
    This will force all future requests to recompute responses.
    """
    try:
        success = await orchestrator.cache_agent.flush(cache_type="orchestrator")
        
        if success:
            return {"message": "Orchestrator cache flushed successfully", "status": "success"}
        else:
            return {"message": "Cache flush failed", "status": "failed"}
            
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Cache flush failed: {str(e)}"
        )


@router.get("/health", tags=["orchestrator"])
async def health_check(
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Simple health check endpoint.
    
    Returns basic health status without detailed agent checks.
    """
    try:
        # Quick health check
        return {
            "status": "healthy",
            "service": "orchestrator",
            "timestamp": "2024-01-01T00:00:00Z"
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "service": "orchestrator",
            "error": str(e),
            "timestamp": "2024-01-01T00:00:00Z"
        }


@router.get("/capabilities", tags=["orchestrator"])
async def get_capabilities():
    """
    Get orchestrator capabilities and supported features.
    
    Returns information about what the orchestrator can do.
    """
    return {
        "service": "Financial Analysis Orchestrator",
        "version": "1.0.0",
        "capabilities": [
            "Multi-agent coordination",
            "Parallel execution",
            "Smart caching",
            "Response aggregation",
            "Real-time market data",
            "Sentiment analysis",
            "User risk profiling",
            "Portfolio optimization"
        ],
        "agents": [
            "Enhanced Chatbot Agent",
            "Sentiment Analysis Agent", 
            "User Profiling Agent",
            "Portfolio Optimization Agent"
        ],
        "data_sources": [
            "Neo4j Graph Database",
            "Weaviate Vector Database",
            "Redis Cache",
            "Market APIs (Polygon, Yahoo Finance)",
            "News APIs"
        ],
        "cache_strategy": {
            "default_ttl": 3600,
            "cache_type": "Redis with LRU eviction",
            "cache_key_strategy": "MD5 hash of question + user_id"
        }
    }


@router.get("/recovery/metrics", tags=["orchestrator"])
async def get_recovery_metrics(
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Get error recovery metrics and statistics.
    
    Returns:
        Detailed error recovery metrics including:
        - Total failures and successful recoveries
        - Fallback usage statistics
        - SRE alert counts
        - Per-agent failure tracking
    """
    try:
        metrics = orchestrator.error_recovery.get_recovery_metrics()
        return {
            "service": "Error Recovery Metrics",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "metrics": metrics
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve recovery metrics: {str(e)}"
        )


@router.post("/recovery/reset", tags=["orchestrator"])
async def reset_recovery_metrics(
    orchestrator: OrchestratorService = Depends(get_orchestrator_service)
):
    """
    Reset error recovery metrics (useful for testing).
    
    Returns:
        Confirmation of metrics reset
    """
    try:
        orchestrator.error_recovery.reset_metrics()
        return {
            "message": "Recovery metrics reset successfully",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to reset recovery metrics: {str(e)}"
        )
