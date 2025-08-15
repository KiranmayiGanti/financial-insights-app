"""
Cache Agent Service

Manages Redis cache for Portfolio/Sentiment agents with:
- LRU eviction policy
- 1-hour TTL for cached data
- Prometheus metrics for cache performance
- MCP-compliant endpoints
"""

import asyncio
import pickle
import json
import time
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any, Union
from redis import Redis
from prometheus_client import Counter, Gauge, Histogram
from loguru import logger


class CacheAgent:
    """
    Cache Agent for managing Redis cache with LRU eviction and TTL
    
    Features:
    - LRU eviction with configurable max memory
    - 1-hour TTL for cached data
    - Prometheus metrics for performance monitoring
    - MCP-compliant cache statistics endpoint
    - Automatic cache cleanup and maintenance
    """
    
    def __init__(self, 
                 redis_host: str = "localhost",
                 redis_port: int = 6379,
                 redis_db: int = 0,
                 redis_password: Optional[str] = None,
                 max_memory: str = "2gb",
                 default_ttl: int = 3600):  # 1 hour in seconds
        """
        Initialize Cache Agent with Redis connection and Prometheus metrics
        
        Args:
            redis_host: Redis server hostname
            redis_port: Redis server port
            redis_db: Redis database number
            redis_password: Redis authentication password
            max_memory: Maximum memory limit for Redis
            default_ttl: Default TTL in seconds for cached items
        """
        self.redis = Redis(
            host=redis_host,
            port=redis_port,
            db=redis_db,
            password=redis_password,
            decode_responses=False,  # Keep binary for pickle
            socket_connect_timeout=5,
            socket_timeout=5,
            retry_on_timeout=True
        )
        
        self.default_ttl = default_ttl
        self.max_memory = max_memory
        
        # Configure Redis for LRU eviction
        self._configure_redis()
        
        # Initialize Prometheus metrics
        self.metrics = self._init_metrics()
        
        # Cache statistics
        self._stats = {
            "hits": 0,
            "misses": 0,
            "sets": 0,
            "deletes": 0,
            "expirations": 0
        }
        
        logger.info(f"Cache Agent initialized with Redis at {redis_host}:{redis_port}")
    
    def _configure_redis(self) -> None:
        """Configure Redis for LRU eviction and memory management"""
        try:
            # Set max memory policy to LRU
            self.redis.config_set("maxmemory", self.max_memory)
            self.redis.config_set("maxmemory-policy", "allkeys-lru")
            
            # Enable keyspace notifications for expiration events
            self.redis.config_set("notify-keyspace-events", "Ex")
            
            logger.info(f"Redis configured with maxmemory={self.max_memory}, policy=allkeys-lru")
            
        except Exception as e:
            logger.warning(f"Could not configure Redis settings: {e}")
    
    def _init_metrics(self) -> Dict[str, Any]:
        """Initialize Prometheus metrics for cache performance"""
        return {
            "hits": Counter("cache_hits_total", "Total cache hits", ["cache_type"]),
            "misses": Counter("cache_misses_total", "Total cache misses", ["cache_type"]),
            "sets": Counter("cache_sets_total", "Total cache sets", ["cache_type"]),
            "deletes": Counter("cache_deletes_total", "Total cache deletes", ["cache_type"]),
            "expirations": Counter("cache_expirations_total", "Total cache expirations", ["cache_type"]),
            "memory_usage": Gauge("cache_memory_bytes", "Current cache memory usage in bytes"),
            "key_count": Gauge("cache_keys_total", "Total number of keys in cache"),
            "hit_ratio": Gauge("cache_hit_ratio", "Cache hit ratio (0.0 to 1.0)"),
            "operation_duration": Histogram("cache_operation_duration_seconds", 
                                          "Cache operation duration in seconds",
                                          ["operation", "cache_type"])
        }
    
    async def get(self, key: str, cache_type: str = "general") -> Optional[Dict[str, Any]]:
        """
        MCP-compliant getter for cached data
        
        Args:
            key: Cache key to retrieve
            cache_type: Type of cache (e.g., "portfolio", "sentiment", "general")
            
        Returns:
            Cached data if found and not expired, None otherwise
        """
        start_time = time.time()
        
        try:
            # Check if key exists and get data
            data = self.redis.get(key)
            
            if data is not None:
                # Cache hit
                self._stats["hits"] += 1
                self.metrics["hits"].labels(cache_type=cache_type).inc()
                
                # Update hit ratio
                total_requests = self._stats["hits"] + self._stats["misses"]
                if total_requests > 0:
                    hit_ratio = self._stats["hits"] / total_requests
                    self.metrics["hit_ratio"].set(hit_ratio)
                
                # Deserialize and return data
                cached_data = pickle.loads(data)
                logger.debug(f"Cache HIT for key: {key} (type: {cache_type})")
                
                return cached_data
            else:
                # Cache miss
                self._stats["misses"] += 1
                self.metrics["misses"].labels(cache_type=cache_type).inc()
                
                # Update hit ratio
                total_requests = self._stats["hits"] + self._stats["misses"]
                if total_requests > 0:
                    hit_ratio = self._stats["hits"] / total_requests
                    self.metrics["hit_ratio"].set(hit_ratio)
                
                logger.debug(f"Cache MISS for key: {key} (type: {cache_type})")
                return None
                
        except Exception as e:
            logger.error(f"Error retrieving from cache for key {key}: {e}")
            return None
            
        finally:
            # Record operation duration
            duration = time.time() - start_time
            self.metrics["operation_duration"].labels(
                operation="get", cache_type=cache_type
            ).observe(duration)
    
    async def set(self, key: str, value: Any, ttl: Optional[int] = None, 
                  cache_type: str = "general") -> bool:
        """
        Set data in cache with TTL
        
        Args:
            key: Cache key
            value: Data to cache
            ttl: Time to live in seconds (uses default_ttl if None)
            cache_type: Type of cache
            
        Returns:
            True if successful, False otherwise
        """
        start_time = time.time()
        
        try:
            # Serialize data
            serialized_data = pickle.dumps(value)
            
            # Set data with TTL
            ttl_seconds = ttl if ttl is not None else self.default_ttl
            result = self.redis.setex(key, ttl_seconds, serialized_data)
            
            if result:
                self._stats["sets"] += 1
                self.metrics["sets"].labels(cache_type=cache_type).inc()
                
                # Update memory usage and key count metrics
                self._update_memory_metrics()
                
                logger.debug(f"Cache SET for key: {key} with TTL: {ttl_seconds}s (type: {cache_type})")
                return True
            else:
                logger.warning(f"Failed to set cache for key: {key}")
                return False
                
        except Exception as e:
            logger.error(f"Error setting cache for key {key}: {e}")
            return False
            
        finally:
            # Record operation duration
            duration = time.time() - start_time
            self.metrics["operation_duration"].labels(
                operation="set", cache_type=cache_type
            ).observe(duration)
    
    async def delete(self, key: str, cache_type: str = "general") -> bool:
        """
        Delete a key from cache
        
        Args:
            key: Cache key to delete
            cache_type: Type of cache
            
        Returns:
            True if successful, False otherwise
        """
        start_time = time.time()
        
        try:
            result = self.redis.delete(key)
            
            if result > 0:
                self._stats["deletes"] += 1
                self.metrics["deletes"].labels(cache_type=cache_type).inc()
                
                # Update memory usage and key count metrics
                self._update_memory_metrics()
                
                logger.debug(f"Cache DELETE for key: {key} (type: {cache_type})")
                return True
            else:
                logger.debug(f"Key not found for deletion: {key}")
                return False
                
        except Exception as e:
            logger.error(f"Error deleting cache key {key}: {e}")
            return False
            
        finally:
            # Record operation duration
            duration = time.time() - start_time
            self.metrics["operation_duration"].labels(
                operation="delete", cache_type=cache_type
            ).observe(duration)
    
    async def exists(self, key: str) -> bool:
        """Check if a key exists in cache"""
        try:
            return bool(self.redis.exists(key))
        except Exception as e:
            logger.error(f"Error checking key existence: {e}")
            return False
    
    async def ttl(self, key: str) -> int:
        """Get remaining TTL for a key in seconds"""
        try:
            ttl = self.redis.ttl(key)
            return ttl if ttl > 0 else 0
        except Exception as e:
            logger.error(f"Error getting TTL for key {key}: {e}")
            return 0
    
    async def flush(self, cache_type: Optional[str] = None) -> bool:
        """
        Flush cache (all or by type)
        
        Args:
            cache_type: If specified, only flush keys of this type
            
        Returns:
            True if successful, False otherwise
        """
        try:
            if cache_type:
                # Flush by pattern (e.g., "portfolio:*", "sentiment:*")
                pattern = f"{cache_type}:*"
                keys = self.redis.keys(pattern)
                if keys:
                    self.redis.delete(*keys)
                    logger.info(f"Flushed {len(keys)} keys for cache type: {cache_type}")
            else:
                # Flush all
                self.redis.flushdb()
                logger.info("Flushed entire cache")
            
            # Update metrics
            self._update_memory_metrics()
            return True
            
        except Exception as e:
            logger.error(f"Error flushing cache: {e}")
            return False
    
    async def stats(self) -> Dict[str, Any]:
        """
        MCP-compliant cache statistics endpoint
        
        Returns:
            Cache statistics in MCP format
        """
        try:
            # Get Redis memory info
            memory_info = self.redis.info("memory")
            
            # Get current timestamp
            current_time = datetime.now(timezone.utc)
            
            # Calculate hit ratio
            total_requests = self._stats["hits"] + self._stats["misses"]
            hit_ratio = self._stats["hits"] / total_requests if total_requests > 0 else 0.0
            
            # Get last save time (approximation for last flush)
            try:
                last_save_timestamp = self.redis.lastsave()
                if last_save_timestamp:
                    last_save = datetime.fromtimestamp(last_save_timestamp)
                    last_flush = last_save.isoformat() + "Z"
                else:
                    last_flush = "Unknown"
            except (ValueError, TypeError, OSError):
                last_flush = "Unknown"
            
            stats = {
                "hits": self._stats["hits"],
                "misses": self._stats["misses"],
                "memory_used": memory_info.get("used_memory_human", "Unknown"),
                "context": {
                    "last_flush": last_flush,
                    "max_size": self.max_memory,
                    "hit_ratio": round(hit_ratio, 3),
                    "total_keys": self.redis.dbsize(),
                    "cache_type": "Redis with LRU eviction",
                    "default_ttl": f"{self.default_ttl}s",
                    "current_time": current_time.isoformat() + "Z"
                }
            }
            
            logger.debug(f"Cache stats retrieved: {stats['hits']} hits, {stats['misses']} misses")
            return stats
            
        except Exception as e:
            logger.error(f"Error retrieving cache stats: {e}")
            return {
                "hits": 0,
                "misses": 0,
                "memory_used": "Unknown",
                "context": {
                    "last_flush": "Unknown",
                    "max_size": self.max_memory,
                    "error": str(e)
                }
            }
    
    def _update_memory_metrics(self) -> None:
        """Update Prometheus metrics for memory usage and key count"""
        try:
            # Get Redis info
            info = self.redis.info()
            
            # Update memory usage metric
            memory_bytes = info.get("used_memory", 0)
            self.metrics["memory_usage"].set(memory_bytes)
            
            # Update key count metric
            key_count = info.get("db0", {}).get("keys", 0)
            self.metrics["key_count"].set(key_count)
            
        except Exception as e:
            logger.warning(f"Could not update memory metrics: {e}")
    
    async def health_check(self) -> Dict[str, Any]:
        """Health check for the cache service"""
        try:
            # Test Redis connection
            self.redis.ping()
            
            # Get basic info
            info = self.redis.info()
            
            return {
                "status": "healthy",
                "redis_version": info.get("redis_version", "Unknown"),
                "uptime_seconds": info.get("uptime_in_seconds", 0),
                "connected_clients": info.get("connected_clients", 0),
                "memory_usage": info.get("used_memory_human", "Unknown"),
                "last_check": datetime.now(timezone.utc).isoformat() + "Z"
            }
            
        except Exception as e:
            return {
                "status": "unhealthy",
                "error": str(e),
                "last_check": datetime.now(timezone.utc).isoformat() + "Z"
            }
    
    async def cleanup_expired_keys(self) -> int:
        """Clean up expired keys (Redis handles this automatically, but we can track it)"""
        try:
            # Redis automatically removes expired keys, but we can track the process
            # This is mainly for monitoring purposes
            before_count = self.redis.dbsize()
            
            # Force a small delay to allow Redis to process expired keys
            await asyncio.sleep(0.1)
            
            after_count = self.redis.dbsize()
            expired_count = before_count - after_count
            
            if expired_count > 0:
                self._stats["expirations"] += expired_count
                self.metrics["expirations"].labels(cache_type="general").inc(expired_count)
                logger.info(f"Cleaned up {expired_count} expired keys")
            
            return expired_count
            
        except Exception as e:
            logger.error(f"Error during cleanup: {e}")
            return 0
    
    def close(self) -> None:
        """Close Redis connection"""
        try:
            self.redis.close()
            logger.info("Cache Agent Redis connection closed")
        except Exception as e:
            logger.error(f"Error closing Redis connection: {e}")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        self.close()
