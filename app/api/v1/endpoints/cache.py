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

from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional, Dict, Any
from pydantic import BaseModel
import os

from app.services.cache.cache_agent import CacheAgent

router = APIRouter()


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


# Dependency to get cache agent instance
def get_cache_agent() -> CacheAgent:
    """Get configured cache agent instance"""
    redis_host = os.getenv("REDIS_HOST", "localhost")
    redis_port = int(os.getenv("REDIS_PORT", "6379"))
    redis_password = os.getenv("REDIS_PASSWORD")
    max_memory = os.getenv("REDIS_MAX_MEMORY", "2gb")
    
    return CacheAgent(
        redis_host=redis_host,
        redis_port=redis_port,
        redis_password=redis_password,
        max_memory=max_memory
    )


@router.get("/stats", response_model=CacheStatsResponse, tags=["cache"])
async def get_cache_stats(cache_agent: CacheAgent = Depends(get_cache_agent)):
    """
    Get cache statistics (MCP endpoint /cache/stats)
    
    Returns:
        Cache statistics including hits, misses, memory usage, and context
    """
    try:
        stats = await cache_agent.stats()
        return CacheStatsResponse(**stats)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get cache stats: {str(e)}")


@router.post("/set", response_model=CacheResponse, tags=["cache"])
async def set_cache_data(
    request: CacheSetRequest,
    cache_agent: CacheAgent = Depends(get_cache_agent)
):
    """
    Set data in cache with TTL
    
    Args:
        request: Cache set request with key, value, TTL, and cache type
        
    Returns:
        Success status and message
    """
    try:
        success = await cache_agent.set(
            key=request.key,
            value=request.value,
            ttl=request.ttl,
            cache_type=request.cache_type
        )
        
        if success:
            return CacheResponse(
                success=True,
                message=f"Successfully cached data for key: {request.key}",
                cache_type=request.cache_type
            )
        else:
            raise HTTPException(status_code=500, detail="Failed to set cache data")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cache set error: {str(e)}")


@router.get("/get/{key}", response_model=CacheResponse, tags=["cache"])
async def get_cache_data(
    key: str,
    cache_type: str = Query("general", description="Type of cache"),
    cache_agent: CacheAgent = Depends(get_cache_agent)
):
    """
    Get cached data by key
    
    Args:
        key: Cache key to retrieve
        cache_type: Type of cache (e.g., "portfolio", "sentiment", "general")
        
    Returns:
        Cached data if found, None if not found or expired
    """
    try:
        data = await cache_agent.get(key, cache_type=cache_type)
        
        if data is not None:
            return CacheResponse(
                success=True,
                data=data,
                message=f"Cache hit for key: {key}",
                cache_type=cache_type
            )
        else:
            return CacheResponse(
                success=False,
                data=None,
                message=f"Cache miss for key: {key}",
                cache_type=cache_type
            )
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cache get error: {str(e)}")


@router.delete("/delete/{key}", response_model=CacheResponse, tags=["cache"])
async def delete_cache_data(
    key: str,
    cache_type: str = Query("general", description="Type of cache"),
    cache_agent: CacheAgent = Depends(get_cache_agent)
):
    """
    Delete cached data by key
    
    Args:
        key: Cache key to delete
        cache_type: Type of cache
        
    Returns:
        Success status and message
    """
    try:
        success = await cache_agent.delete(key, cache_type=cache_type)
        
        if success:
            return CacheResponse(
                success=True,
                message=f"Successfully deleted cache key: {key}",
                cache_type=cache_type
            )
        else:
            return CacheResponse(
                success=False,
                message=f"Key not found or already deleted: {key}",
                cache_type=cache_type
            )
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cache delete error: {str(e)}")


@router.post("/flush", response_model=CacheResponse, tags=["cache"])
async def flush_cache(
    request: CacheFlushRequest,
    cache_agent: CacheAgent = Depends(get_cache_agent)
):
    """
    Flush cache (all or by type)
    
    Args:
        request: Flush request with optional cache type
        
    Returns:
        Success status and message
    """
    try:
        success = await cache_agent.flush(cache_type=request.cache_type)
        
        if success:
            if request.cache_type:
                message = f"Successfully flushed cache type: {request.cache_type}"
            else:
                message = "Successfully flushed entire cache"
                
            return CacheResponse(
                success=True,
                message=message,
                cache_type=request.cache_type or "all"
            )
        else:
            raise HTTPException(status_code=500, detail="Failed to flush cache")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cache flush error: {str(e)}")


@router.get("/health", response_model=CacheHealthResponse, tags=["cache"])
async def get_cache_health(cache_agent: CacheAgent = Depends(get_cache_agent)):
    """
    Get cache service health status
    
    Returns:
        Health information including Redis status and metrics
    """
    try:
        health = await cache_agent.health_check()
        return CacheHealthResponse(**health)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")


@router.get("/keys", tags=["cache"])
async def list_cache_keys(
    pattern: str = Query("*", description="Key pattern to search for"),
    cache_agent: CacheAgent = Depends(get_cache_agent)
):
    """
    List cache keys matching a pattern
    
    Args:
        pattern: Redis key pattern (e.g., "portfolio:*", "sentiment:*")
        
    Returns:
        List of matching keys
    """
    try:
        # This would need to be implemented in CacheAgent
        # For now, return a placeholder
        return {
            "pattern": pattern,
            "keys": [],
            "message": "Key listing not yet implemented"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list keys: {str(e)}")


@router.get("/info", tags=["cache"])
async def get_cache_info(cache_agent: CacheAgent = Depends(get_cache_agent)):
    """
    Get detailed cache information
    
    Returns:
        Comprehensive cache information and configuration
    """
    try:
        # Get Redis info
        redis_info = cache_agent.redis.info()
        
        # Get cache stats
        stats = await cache_agent.stats()
        
        return {
            "redis_info": {
                "version": redis_info.get("redis_version"),
                "uptime": redis_info.get("uptime_in_seconds"),
                "connected_clients": redis_info.get("connected_clients"),
                "used_memory": redis_info.get("used_memory_human"),
                "max_memory": cache_agent.max_memory,
                "max_memory_policy": "allkeys-lru"
            },
            "cache_stats": stats,
            "configuration": {
                "default_ttl": f"{cache_agent.default_ttl}s",
                "max_memory": cache_agent.max_memory,
                "eviction_policy": "LRU (Least Recently Used)"
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get cache info: {str(e)}")


@router.post("/cleanup", tags=["cache"])
async def cleanup_expired_keys(cache_agent: CacheAgent = Depends(get_cache_agent)):
    """
    Manually trigger cleanup of expired keys
    
    Returns:
        Number of expired keys cleaned up
    """
    try:
        expired_count = await cache_agent.cleanup_expired_keys()
        return {
            "message": f"Cleanup completed",
            "expired_keys_removed": expired_count,
            "timestamp": cache_agent.redis.time()[0]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cleanup failed: {str(e)}")
