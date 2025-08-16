import asyncio
import logging
import hashlib
from typing import Set, List, Optional, Dict, Any
from datetime import datetime, timedelta
import redis.asyncio as redis
from pybloom_live import ScalableBloomFilter, BloomFilter
import json

from app.core.config import settings
from app.services.symbol_extraction import symbol_extractor
from app.services.market_data_service import market_data_service

logger = logging.getLogger(__name__)

class RedisBloomFilter:
    """Distributed Bloom filter using Redis for symbol validation"""
    
    def __init__(self, redis_conn: redis.Redis, key: str = "symbols_bloom"):
        self.redis = redis_conn
        self.key = key
        self.bit_size = 2**32  # 4 billion bits
        self.hash_count = 7     # Number of hash functions
        
    async def add(self, symbol: str) -> bool:
        """Add a symbol to the bloom filter"""
        try:
            symbol = symbol.upper()
            positions = self._get_hash_positions(symbol)
            
            # Set bits using Redis pipeline for efficiency
            pipeline = self.redis.pipeline()
            for pos in positions:
                pipeline.setbit(self.key, pos, 1)
            await pipeline.execute()
            
            logger.debug(f"Added {symbol} to bloom filter at positions {positions}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to add {symbol} to bloom filter: {e}")
            return False
    
    async def contains(self, symbol: str) -> bool:
        """Check if symbol is in the bloom filter"""
        try:
            symbol = symbol.upper()
            positions = self._get_hash_positions(symbol)
            
            # Check all bit positions
            pipeline = self.redis.pipeline()
            for pos in positions:
                pipeline.getbit(self.key, pos)
            results = await pipeline.execute()
            
            # Symbol is in filter if all positions are set to 1
            return all(bit == 1 for bit in results)
            
        except Exception as e:
            logger.error(f"Failed to check {symbol} in bloom filter: {e}")
            return False
    
    async def add_batch(self, symbols: List[str]) -> Dict[str, bool]:
        """Add multiple symbols to the bloom filter"""
        try:
            results = {}
            pipeline = self.redis.pipeline()
            
            for symbol in symbols:
                symbol = symbol.upper()
                positions = self._get_hash_positions(symbol)
                
                for pos in positions:
                    pipeline.setbit(self.key, pos, 1)
                
                results[symbol] = True
            
            await pipeline.execute()
            logger.info(f"Added {len(symbols)} symbols to bloom filter in batch")
            return results
            
        except Exception as e:
            logger.error(f"Failed to add batch to bloom filter: {e}")
            return {symbol: False for symbol in symbols}
    
    async def get_stats(self) -> Dict[str, Any]:
        """Get bloom filter statistics"""
        try:
            # Count set bits
            pipeline = self.redis.pipeline()
            pipeline.bitcount(self.key)
            pipeline.strlen(self.key)
            
            results = await pipeline.execute()
            bit_count = results[0] if results else 0
            str_len = results[1] if len(results) > 1 else 0
            
            # Calculate false positive rate
            false_positive_rate = self._calculate_false_positive_rate(bit_count)
            
            return {
                'total_bits': self.bit_size,
                'set_bits': bit_count,
                'utilization': bit_count / self.bit_size,
                'false_positive_rate': false_positive_rate,
                'hash_functions': self.hash_count,
                'estimated_capacity': self._estimate_capacity(bit_count),
                'redis_key': self.key,
                'redis_size_bytes': str_len
            }
            
        except Exception as e:
            logger.error(f"Failed to get bloom filter stats: {e}")
            return {}
    
    def _get_hash_positions(self, symbol: str) -> List[int]:
        """Get hash positions for a symbol"""
        positions = []
        
        # Use multiple hash functions for better distribution
        for i in range(self.hash_count):
            # Create different hash by adding salt
            salted = f"{symbol}_{i}"
            hash_obj = hashlib.md5(salted.encode())
            hash_int = int(hash_obj.hexdigest(), 16)
            position = hash_int % self.bit_size
            positions.append(position)
        
        return positions
    
    def _calculate_false_positive_rate(self, set_bits: int) -> float:
        """Calculate false positive rate based on set bits"""
        if set_bits == 0:
            return 0.0
        
        # Formula: (1 - e^(-k * m / n))^k
        # where k = hash_count, m = set_bits, n = total_bits
        k = self.hash_count
        m = set_bits
        n = self.bit_size
        
        try:
            rate = (1 - (2.71828 ** (-k * m / n))) ** k
            return min(rate, 1.0)  # Ensure rate doesn't exceed 1.0
        except:
            return 1.0
    
    def _estimate_capacity(self, set_bits: int) -> int:
        """Estimate current capacity of the bloom filter"""
        if set_bits == 0:
            return 0
        
        # Rough estimation based on utilization
        utilization = set_bits / self.bit_size
        estimated_items = int(utilization * self.bit_size / self.hash_count)
        return max(estimated_items, 0)

class BloomFilterService:
    """Service for managing bloom filters and symbol validation"""
    
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.bloom_filter: Optional[RedisBloomFilter] = None
        self.local_bloom: Optional[BloomFilter] = None
        self.last_warmup = None
        self.warmup_interval = timedelta(hours=6)  # Warm up every 6 hours
        self.is_initialized = False
        
        # Performance metrics
        self.metrics = {
            'bloom_hits': 0,
            'bloom_misses': 0,
            'redis_hits': 0,
            'redis_misses': 0,
            'validation_time_ms': 0,
            'total_validations': 0
        }
    
    async def initialize(self) -> bool:
        """Initialize the bloom filter service"""
        try:
            # Initialize Redis connection
            self.redis_client = redis.Redis(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                db=settings.REDIS_DB,
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5
            )
            
            # Test Redis connection
            await self.redis_client.ping()
            logger.info("Redis connection established for bloom filter")
            
            # Initialize Redis bloom filter
            self.bloom_filter = RedisBloomFilter(self.redis_client)
            
            # Initialize local bloom filter as backup
            self.local_bloom = BloomFilter(
                capacity=10000,
                error_rate=0.01
            )
            
            # Warm up filters
            await self.warmup_filters()
            
            self.is_initialized = True
            logger.info("Bloom filter service initialized successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to initialize bloom filter service: {e}")
            self.is_initialized = False
            return False
    
    async def warmup_filters(self) -> bool:
        """Warm up bloom filters with known valid symbols"""
        try:
            if not self.is_initialized:
                logger.warning("Bloom filter service not initialized, skipping warmup")
                return False
            
            start_time = datetime.now()
            logger.info("Starting bloom filter warmup...")
            
            # Get symbols from multiple sources
            symbols_to_add = set()
            
            # 1. From symbol extractor
            symbols_to_add.update(symbol_extractor.all_valid_symbols)
            
            # 2. From market data service (if available)
            try:
                market_symbols = await market_data_service.fetch_all_symbols()
                symbols_to_add.update(market_symbols)
            except Exception as e:
                logger.warning(f"Failed to fetch market symbols for warmup: {e}")
            
            # 3. Add ETF symbols
            symbols_to_add.update(symbol_extractor.etf_symbols)
            
            # Convert to list and filter out None/empty values
            symbols_list = [s for s in symbols_to_add if s and len(s.strip()) > 0]
            
            if not symbols_list:
                logger.warning("No symbols found for warmup")
                return False
            
            # Add to Redis bloom filter
            redis_results = await self.bloom_filter.add_batch(symbols_list)
            redis_success = sum(1 for success in redis_results.values() if success)
            
            # Add to local bloom filter
            local_success = 0
            for symbol in symbols_list:
                try:
                    self.local_bloom.add(symbol)
                    local_success += 1
                except Exception as e:
                    logger.warning(f"Failed to add {symbol} to local bloom filter: {e}")
            
            # Update warmup timestamp
            self.last_warmup = datetime.now()
            warmup_time = (self.last_warmup - start_time).total_seconds() * 1000
            
            logger.info(f"Bloom filter warmup completed in {warmup_time:.2f}ms")
            logger.info(f"Redis: {redis_success}/{len(symbols_list)} symbols added")
            logger.info(f"Local: {local_success}/{len(symbols_list)} symbols added")
            
            return True
            
        except Exception as e:
            logger.error(f"Bloom filter warmup failed: {e}")
            return False
    
    async def validate_symbol(self, symbol: str) -> bool:
        """Validate a symbol using bloom filters and fallback methods"""
        if not self.is_initialized:
            logger.warning("Bloom filter service not initialized, using fallback validation")
            return symbol_extractor.is_valid_symbol(symbol)
        
        start_time = datetime.now()
        
        try:
            symbol = symbol.upper()
            
            # 1. Check local bloom filter first (fastest)
            if self.local_bloom and symbol in self.local_bloom:
                self.metrics['bloom_hits'] += 1
                validation_time = (datetime.now() - start_time).total_seconds() * 1000
                self.metrics['validation_time_ms'] += validation_time
                self.metrics['total_validations'] += 1
                return True
            
            # 2. Check Redis bloom filter
            if self.bloom_filter:
                try:
                    redis_result = await self.bloom_filter.contains(symbol)
                    if redis_result:
                        self.metrics['redis_hits'] += 1
                        validation_time = (datetime.now() - start_time).total_seconds() * 1000
                        self.metrics['validation_time_ms'] += validation_time
                        self.metrics['total_validations'] += 1
                        return True
                    else:
                        self.metrics['redis_misses'] += 1
                except Exception as e:
                    logger.warning(f"Redis bloom filter check failed for {symbol}: {e}")
            
            # 3. Fallback to symbol extractor
            fallback_result = symbol_extractor.is_valid_symbol(symbol)
            if not fallback_result:
                self.metrics['bloom_misses'] += 1
            
            validation_time = (datetime.now() - start_time).total_seconds() * 1000
            self.metrics['validation_time_ms'] += validation_time
            self.metrics['total_validations'] += 1
            
            return fallback_result
            
        except Exception as e:
            logger.error(f"Symbol validation failed for {symbol}: {e}")
            self.metrics['total_validations'] += 1
            return False
    
    async def add_symbol(self, symbol: str) -> bool:
        """Add a new symbol to the bloom filters"""
        if not self.is_initialized:
            logger.warning("Bloom filter service not initialized, cannot add symbol")
            return False
        
        try:
            symbol = symbol.upper()
            success = True
            
            # Add to Redis bloom filter
            if self.bloom_filter:
                redis_success = await self.bloom_filter.add(symbol)
                success = success and redis_success
            
            # Add to local bloom filter
            if self.local_bloom:
                try:
                    self.local_bloom.add(symbol)
                except Exception as e:
                    logger.warning(f"Failed to add {symbol} to local bloom filter: {e}")
                    success = False
            
            if success:
                logger.info(f"Successfully added {symbol} to bloom filters")
            else:
                logger.warning(f"Partially failed to add {symbol} to bloom filters")
            
            return success
            
        except Exception as e:
            logger.error(f"Failed to add {symbol} to bloom filters: {e}")
            return False
    
    async def get_stats(self) -> Dict[str, Any]:
        """Get bloom filter service statistics"""
        try:
            stats = {
                'service_status': 'healthy' if self.is_initialized else 'unhealthy',
                'is_initialized': self.is_initialized,
                'last_warmup': self.last_warmup.isoformat() if self.last_warmup else None,
                'warmup_interval_hours': self.warmup_interval.total_seconds() / 3600,
                'metrics': self.metrics.copy()
            }
            
            # Add Redis bloom filter stats if available
            if self.bloom_filter:
                bloom_stats = await self.bloom_filter.get_stats()
                stats['bloom_filter'] = bloom_stats
            
            # Add local bloom filter stats
            if self.local_bloom:
                stats['local_bloom'] = {
                    'capacity': self.local_bloom.capacity,
                    'error_rate': self.local_bloom.error_rate,
                    'num_bits': self.local_bloom.num_bits,
                    'num_hash_functions': self.local_bloom.num_hash_functions
                }
            
            # Calculate average validation time
            if self.metrics['total_validations'] > 0:
                stats['avg_validation_time_ms'] = (
                    self.metrics['validation_time_ms'] / self.metrics['total_validations']
                )
            else:
                stats['avg_validation_time_ms'] = 0
            
            return stats
            
        except Exception as e:
            logger.error(f"Failed to get bloom filter stats: {e}")
            return {
                'service_status': 'error',
                'error': str(e)
            }
    
    async def health_check(self) -> Dict[str, Any]:
        """Health check for the bloom filter service"""
        try:
            if not self.is_initialized:
                return {
                    'status': 'unhealthy',
                    'service': 'Bloom Filter Service',
                    'timestamp': datetime.now().isoformat(),
                    'error': 'Service not initialized'
                }
            
            # Check Redis connection
            redis_healthy = False
            if self.redis_client:
                try:
                    await self.redis_client.ping()
                    redis_healthy = True
                except Exception as e:
                    logger.warning(f"Redis health check failed: {e}")
            
            # Check if warmup is needed
            warmup_needed = False
            if self.last_warmup:
                time_since_warmup = datetime.now() - self.last_warmup
                warmup_needed = time_since_warmup > self.warmup_interval
            
            return {
                'status': 'healthy' if redis_healthy else 'degraded',
                'service': 'Bloom Filter Service',
                'timestamp': datetime.now().isoformat(),
                'redis_connection': 'healthy' if redis_healthy else 'unhealthy',
                'warmup_needed': warmup_needed,
                'last_warmup': self.last_warmup.isoformat() if self.last_warmup else None,
                'local_bloom_available': self.local_bloom is not None
            }
            
        except Exception as e:
            logger.error(f"Bloom filter health check failed: {e}")
            return {
                'status': 'unhealthy',
                'service': 'Bloom Filter Service',
                'timestamp': datetime.now().isoformat(),
                'error': str(e)
            }
    
    async def cleanup(self):
        """Cleanup resources"""
        try:
            if self.redis_client:
                await self.redis_client.aclose()
                logger.info("Bloom filter Redis connection closed")
        except Exception as e:
            logger.error(f"Failed to cleanup bloom filter service: {e}")

# Global bloom filter service instance
bloom_filter_service = BloomFilterService()

# FastAPI startup event handler
async def startup_bloom_filter():
    """Initialize bloom filter service on startup"""
    try:
        success = await bloom_filter_service.initialize()
        if success:
            logger.info("Bloom filter service started successfully")
        else:
            logger.error("Bloom filter service failed to start")
    except Exception as e:
        logger.error(f"Bloom filter startup failed: {e}")

# FastAPI shutdown event handler
async def shutdown_bloom_filter():
    """Cleanup bloom filter service on shutdown"""
    try:
        await bloom_filter_service.cleanup()
        logger.info("Bloom filter service shutdown completed")
    except Exception as e:
        logger.error(f"Bloom filter shutdown failed: {e}")

# Background warmup task
async def warmup_bloom_filter_background():
    """Background task for periodic bloom filter warmup"""
    try:
        while True:
            await asyncio.sleep(21600)  # 6 hours
            if bloom_filter_service.is_initialized:
                await bloom_filter_service.warmup_filters()
    except asyncio.CancelledError:
        logger.info("Bloom filter background warmup cancelled")
    except Exception as e:
        logger.error(f"Bloom filter background warmup failed: {e}")

# Utility function for other services
async def is_symbol_valid_fast(symbol: str) -> bool:
    """Fast symbol validation using bloom filters"""
    return await bloom_filter_service.validate_symbol(symbol)
