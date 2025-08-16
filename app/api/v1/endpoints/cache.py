"""
Cache Agent API Endpoints

Provides MCP-compliant endpoints for cache management:
- GET /cache/stats - Cache statistics
- POST /cache/set - Set cache data
- GET /cache/get/{key} - Get cached data
- DELETE /cache/delete/{key} - Delete cached data
- POST /cache/flush - Flush cache
- GET /cache/health - Health check
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, Dict, Any
from pydantic import BaseModel
import os
import logging
from app.services.caching import recommendation_service

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_cache_root():
    """Get cache endpoint information"""
    return {
        "message": "Cache Management API Endpoint",
        "available_routes": [
            "/cache/stats - Get cache statistics",
            "/cache/health - Get cache health status",
            "/cache/invalidate/{symbol} - Invalidate cache for symbol",
            "/cache/set - Set cache data",
            "/cache/get/{key} - Get cached data",
            "/cache/delete/{key} - Delete cached data",
            "/cache/flush - Flush cache"
        ],
        "example": "/api/v1/cache/cache/stats"
    }

@router.get("/test")
async def test_cache_endpoint():
    """Public test endpoint for cache API"""
    return {
        "message": "Cache API is working!",
        "status": "active",
        "timestamp": "2025-01-01T00:00:00Z",
        "capabilities": [
            "Cache statistics and monitoring",
            "Cache invalidation",
            "TTL management",
            "Redis integration"
        ]
    }

# Pydantic models for request/response
class CacheSetRequest(BaseModel):
    key: str
    value: Any
    ttl: Optional[int] = None
    cache_type: str = "general"


class CacheResponse(BaseModel):
    success: bool
    data: Optional[Any] = None
    message: str
    cache_type: str


class CacheStatsResponse(BaseModel):
    hits: int
    misses: int
    memory_used: str
    context: Dict[str, Any]


class CacheHealthResponse(BaseModel):
    status: str
    redis_version: str
    uptime_seconds: int
    connected_clients: int
    memory_usage: str
    last_check: str


class CacheFlushRequest(BaseModel):
    cache_type: Optional[str] = None





@router.get("/cache/stats")
async def get_cache_stats() -> Dict[str, Any]:
    """Get cache performance statistics"""
    try:
        stats = recommendation_service.get_cache_stats()
        return {
            "status": "success",
            "data": stats,
            "message": "Cache statistics retrieved successfully"
        }
    except Exception as e:
        logger.error(f"Failed to get cache stats: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get cache stats: {str(e)}")

@router.get("/cache/health")
async def get_cache_health() -> Dict[str, Any]:
    """Get cache service health status"""
    try:
        health = await recommendation_service.health_check()
        return {
            "status": "success",
            "data": health,
            "message": "Cache health check completed"
        }
    except Exception as e:
        logger.error(f"Failed to get cache health: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get cache health: {str(e)}")

@router.delete("/cache/invalidate/{symbol}")
async def invalidate_cache(symbol: str) -> Dict[str, Any]:
    """Invalidate cache for a specific stock symbol"""
    try:
        await recommendation_service.invalidate_cache(symbol)
        return {
            "status": "success",
            "message": f"Cache invalidated for {symbol}",
            "symbol": symbol
        }
    except Exception as e:
        logger.error(f"Failed to invalidate cache for {symbol}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to invalidate cache: {str(e)}")

@router.delete("/cache/clear")
async def clear_all_caches() -> Dict[str, Any]:
    """Clear all caches"""
    try:
        await recommendation_service.clear_all_caches()
        return {
            "status": "success",
            "message": "All caches cleared successfully"
        }
    except Exception as e:
        logger.error(f"Failed to clear all caches: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to clear caches: {str(e)}")

@router.get("/cache/recommendation/{symbol}")
async def get_cached_recommendation(
    symbol: str, 
    force_refresh: bool = Query(False, description="Force refresh from live data")
) -> Dict[str, Any]:
    """Get recommendation with caching"""
    try:
        recommendation = await recommendation_service.get_recommendation(symbol, force_refresh)
        return {
            "status": "success",
            "data": recommendation,
            "message": f"Recommendation retrieved for {symbol}",
            "cached": not force_refresh
        }
    except Exception as e:
        logger.error(f"Failed to get recommendation for {symbol}: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get recommendation: {str(e)}")

@router.post("/cache/warmup")
async def warmup_cache(symbols: list[str]) -> Dict[str, Any]:
    """Warm up cache for multiple symbols"""
    try:
        results = []
        for symbol in symbols:
            try:
                recommendation = await recommendation_service.get_recommendation(symbol, force_refresh=True)
                results.append({
                    "symbol": symbol,
                    "status": "success",
                    "data": recommendation
                })
            except Exception as e:
                results.append({
                    "symbol": symbol,
                    "status": "error",
                    "error": str(e)
                })
        
        return {
            "status": "success",
            "data": results,
            "message": f"Cache warmup completed for {len(symbols)} symbols"
        }
    except Exception as e:
        logger.error(f"Failed to warmup cache: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to warmup cache: {str(e)}")
