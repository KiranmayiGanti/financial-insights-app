import asyncio
import json
import logging
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from functools import wraps
import redis.asyncio as redis
from app.core.config import settings

logger = logging.getLogger(__name__)

def cached(ttl: int = 300, key_builder=None):
    """Decorator for caching with TTL and custom key building"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Build cache key
            if key_builder:
                cache_key = key_builder(func, *args, **kwargs)
            else:
                cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            # Try to get from cache first
            cached_result = await get_from_cache(cache_key)
            if cached_result:
                logger.info(f"Cache hit for key: {cache_key}")
                return cached_result
            
            # Execute function and cache result
            result = await func(*args, **kwargs)
            await set_cache(cache_key, result, ttl)
            logger.info(f"Cached result for key: {cache_key} with TTL: {ttl}s")
            return result
        return wrapper
    return decorator

class RecommendationService:
    """Three-layer caching recommendation service"""
    
    def __init__(self):
        self._memory_cache: Dict[str, Any] = {}
        self._memory_cache_ttl: Dict[str, datetime] = {}
        self._redis_client: Optional[redis.Redis] = None
        self._cache_stats = {
            'memory_hits': 0,
            'redis_hits': 0,
            'live_calls': 0,
            'cache_misses': 0
        }
    
    async def _get_redis_client(self) -> redis.Redis:
        """Lazy initialization of Redis client"""
        if not self._redis_client:
            try:
                self._redis_client = redis.Redis(
                    host=settings.REDIS_HOST,
                    port=settings.REDIS_PORT,
                    db=settings.REDIS_DB,
                    decode_responses=True,
                    socket_connect_timeout=5,
                    socket_timeout=5
                )
                # Test connection
                await self._redis_client.ping()
                logger.info("Redis connection established")
            except Exception as e:
                logger.error(f"Redis connection failed: {e}")
                self._redis_client = None
        return self._redis_client
    
    def _is_memory_cache_valid(self, symbol: str) -> bool:
        """Check if memory cache entry is still valid"""
        if symbol not in self._memory_cache_ttl:
            return False
        return datetime.now() < self._memory_cache_ttl[symbol]
    
    async def get_recommendation(self, symbol: str, force_refresh: bool = False) -> Dict[str, Any]:
        """Get recommendation with three-layer caching"""
        symbol = symbol.upper()
        
        # L1: In-memory cache (fastest)
        if not force_refresh and symbol in self._memory_cache and self._is_memory_cache_valid(symbol):
            self._cache_stats['memory_hits'] += 1
            logger.info(f"Memory cache hit for {symbol}")
            return self._memory_cache[symbol]
        
        # L2: Redis cache (medium speed)
        redis_client = await self._get_redis_client()
        if redis_client and not force_refresh:
            try:
                cached_data = await redis_client.get(f"rec:{symbol}")
                if cached_data:
                    parsed_data = json.loads(cached_data)
                    # Update memory cache
                    self._memory_cache[symbol] = parsed_data
                    self._memory_cache_ttl[symbol] = datetime.now() + timedelta(minutes=5)
                    self._cache_stats['redis_hits'] += 1
                    logger.info(f"Redis cache hit for {symbol}")
                    return parsed_data
            except Exception as e:
                logger.warning(f"Redis cache error for {symbol}: {e}")
        
        # L3: Live data (slowest, but most current)
        self._cache_stats['live_calls'] += 1
        logger.info(f"Live data call for {symbol}")
        
        try:
            live_data = await self._compute_recommendation(symbol)
            
            # Cache in both layers
            self._memory_cache[symbol] = live_data
            self._memory_cache_ttl[symbol] = datetime.now() + timedelta(minutes=5)
            
            if redis_client:
                try:
                    await redis_client.setex(
                        f"rec:{symbol}", 
                        300,  # 5 minutes TTL
                        json.dumps(live_data)
                    )
                except Exception as e:
                    logger.warning(f"Failed to cache in Redis for {symbol}: {e}")
            
            return live_data
            
        except Exception as e:
            self._cache_stats['cache_misses'] += 1
            logger.error(f"Failed to get live data for {symbol}: {e}")
            raise
    
    async def _compute_recommendation(self, symbol: str) -> Dict[str, Any]:
        """Compute live recommendation data"""
        # Simulate API call delay
        await asyncio.sleep(0.1)
        
        # Mock recommendation data - in production this would call real APIs
        return {
            'symbol': symbol,
            'recommendation': 'HOLD',
            'confidence': 0.75,
            'reasoning': f'Analysis for {symbol} based on current market conditions',
            'timestamp': datetime.now().isoformat(),
            'data_sources': {
                'market_data': True,
                'sentiment_analysis': True,
                'technical_analysis': True
            }
        }
    
    async def invalidate_cache(self, symbol: str):
        """Invalidate cache for a specific symbol"""
        symbol = symbol.upper()
        
        # Clear memory cache
        if symbol in self._memory_cache:
            del self._memory_cache[symbol]
        if symbol in self._memory_cache_ttl:
            del self._memory_cache_ttl[symbol]
        
        # Clear Redis cache
        redis_client = await self._get_redis_client()
        if redis_client:
            try:
                await redis_client.delete(f"rec:{symbol}")
                logger.info(f"Cache invalidated for {symbol}")
            except Exception as e:
                logger.warning(f"Failed to invalidate Redis cache for {symbol}: {e}")
    
    async def clear_all_caches(self):
        """Clear all caches"""
        self._memory_cache.clear()
        self._memory_cache_ttl.clear()
        
        redis_client = await self._get_redis_client()
        if redis_client:
            try:
                # Clear all recommendation keys
                keys = await redis_client.keys("rec:*")
                if keys:
                    await redis_client.delete(*keys)
                logger.info("All caches cleared")
            except Exception as e:
                logger.warning(f"Failed to clear Redis caches: {e}")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache performance statistics"""
        total_requests = (
            self._cache_stats['memory_hits'] + 
            self._cache_stats['redis_hits'] + 
            self._cache_stats['live_calls']
        )
        
        if total_requests == 0:
            hit_rate = 0.0
        else:
            hit_rate = (
                (self._cache_stats['memory_hits'] + self._cache_stats['redis_hits']) / 
                total_requests * 100
            )
        
        return {
            **self._cache_stats,
            'total_requests': total_requests,
            'hit_rate_percent': round(hit_rate, 2),
            'memory_cache_size': len(self._memory_cache),
            'memory_cache_keys': list(self._memory_cache.keys())
        }
    
    async def health_check(self) -> Dict[str, Any]:
        """Health check for the caching service"""
        redis_client = await self._get_redis_client()
        redis_status = "healthy" if redis_client else "unavailable"
        
        return {
            'status': 'healthy',
            'memory_cache': 'healthy',
            'redis_cache': redis_status,
            'cache_stats': self.get_cache_stats(),
            'timestamp': datetime.now().isoformat()
        }

# Global instance
recommendation_service = RecommendationService()
