#!/usr/bin/env python3
"""
API Rate Limiter Service
Handles intelligent throttling and fallback strategies for multiple financial APIs
"""
import asyncio
import time
import logging
from typing import Dict, Any, Optional, Callable, List
from dataclasses import dataclass
from enum import Enum
import random

logger = logging.getLogger(__name__)

class APIStatus(Enum):
    HEALTHY = "healthy"
    DEGRADED = "degraded"
    RATE_LIMITED = "rate_limited"
    ERROR = "error"
    UNKNOWN = "unknown"

@dataclass
class APIConfig:
    name: str
    max_requests_per_minute: int
    max_requests_per_hour: int
    cooldown_period: int  # seconds to wait after rate limit
    priority: int  # lower number = higher priority
    retry_attempts: int = 3
    backoff_multiplier: float = 2.0

class APIRateLimiter:
    """Intelligent rate limiter for multiple financial APIs"""
    
    def __init__(self):
        # Configure API limits based on free tier constraints
        self.api_configs = {
            "polygon": APIConfig(
                name="Polygon.io",
                max_requests_per_minute=5,  # Conservative for free tier
                max_requests_per_hour=100,
                cooldown_period=60,
                priority=1,
                retry_attempts=2
            ),
            "finnhub": APIConfig(
                name="Finnhub.io",
                max_requests_per_minute=60,  # More generous
                max_requests_per_hour=1000,
                cooldown_period=30,
                priority=2,
                retry_attempts=3
            ),
            "marketstack": APIConfig(
                name="Marketstack.io",
                max_requests_per_minute=30,
                max_requests_per_hour=500,
                cooldown_period=45,
                priority=3,
                retry_attempts=2
            )
        }
        
        # Track API usage
        self.api_usage = {}
        self.api_status = {}
        self.api_cooldowns = {}
        
        # Initialize tracking
        for api_name in self.api_configs:
            self.api_usage[api_name] = {
                "requests_this_minute": 0,
                "requests_this_hour": 0,
                "last_request_time": 0,
                "consecutive_failures": 0,
                "total_requests": 0,
                "successful_requests": 0
            }
            self.api_status[api_name] = APIStatus.UNKNOWN
            self.api_cooldowns[api_name] = 0
    
    async def can_make_request(self, api_name: str) -> bool:
        """Check if we can make a request to the specified API"""
        if api_name not in self.api_configs:
            return False
        
        config = self.api_configs[api_name]
        usage = self.api_usage[api_name]
        current_time = time.time()
        
        # Check if API is in cooldown
        if current_time < self.api_cooldowns[api_name]:
            logger.debug(f"{api_name} is in cooldown until {self.api_cooldowns[api_name]}")
            return False
        
        # Reset counters if minute/hour has passed
        if current_time - usage["last_request_time"] >= 60:
            usage["requests_this_minute"] = 0
        
        if current_time - usage["last_request_time"] >= 3600:
            usage["requests_this_hour"] = 0
        
        # Check rate limits
        if usage["requests_this_minute"] >= config.max_requests_per_minute:
            logger.warning(f"{api_name} rate limit exceeded (minute): {usage['requests_this_minute']}/{config.max_requests_per_minute}")
            return False
        
        if usage["requests_this_hour"] >= config.max_requests_per_hour:
            logger.warning(f"{api_name} rate limit exceeded (hour): {usage['requests_this_hour']}/{config.max_requests_per_hour}")
            return False
        
        return True
    
    async def record_request(self, api_name: str, success: bool):
        """Record a request attempt and update API status"""
        if api_name not in self.api_usage:
            return
        
        usage = self.api_usage[api_name]
        current_time = time.time()
        
        # Update counters
        usage["requests_this_minute"] += 1
        usage["requests_this_hour"] += 1
        usage["last_request_time"] = current_time
        usage["total_requests"] += 1
        
        if success:
            usage["successful_requests"] += 1
            usage["consecutive_failures"] = 0
            self.api_status[api_name] = APIStatus.HEALTHY
        else:
            usage["consecutive_failures"] += 1
            
            # Update status based on failure pattern
            if usage["consecutive_failures"] >= 3:
                self.api_status[api_name] = APIStatus.ERROR
            elif usage["consecutive_failures"] >= 1:
                self.api_status[api_name] = APIStatus.DEGRADED
    
    async def handle_rate_limit(self, api_name: str):
        """Handle rate limiting for an API"""
        if api_name not in self.api_configs:
            return
        
        config = self.api_configs[api_name]
        current_time = time.time()
        
        # Set cooldown period
        cooldown_duration = config.cooldown_period
        if self.api_usage[api_name]["consecutive_failures"] > 0:
            # Exponential backoff for repeated failures
            cooldown_duration = min(
                cooldown_duration * (config.backoff_multiplier ** self.api_usage[api_name]["consecutive_failures"]),
                300  # Max 5 minutes
            )
        
        self.api_cooldowns[api_name] = current_time + cooldown_duration
        self.api_status[api_name] = APIStatus.RATE_LIMITED
        
        logger.warning(f"{api_name} rate limited, cooldown until {self.api_cooldowns[api_name]}")
    
    async def get_available_apis(self) -> List[str]:
        """Get list of APIs that can currently handle requests"""
        available = []
        current_time = time.time()
        
        for api_name, config in self.api_configs.items():
            # Check if API is available (not in cooldown and not in error state)
            if (current_time >= self.api_cooldowns[api_name] and 
                self.api_status[api_name] != APIStatus.ERROR):
                available.append(api_name)
        
        # Sort by priority
        available.sort(key=lambda x: self.api_configs[x].priority)
        return available
    
    async def get_api_status(self) -> Dict[str, Any]:
        """Get comprehensive status of all APIs"""
        current_time = time.time()
        status = {
            "timestamp": current_time,
            "apis": {},
            "overall_status": "healthy",
            "available_apis": await self.get_available_apis()
        }
        
        for api_name, config in self.api_configs.items():
            usage = self.api_usage[api_name]
            cooldown_remaining = max(0, self.api_cooldowns[api_name] - current_time)
            
            api_status = {
                "name": config.name,
                "status": self.api_status[api_name].value,
                "priority": config.priority,
                "rate_limits": {
                    "minute": f"{usage['requests_this_minute']}/{config.max_requests_per_minute}",
                    "hour": f"{usage['requests_this_hour']}/{config.max_requests_per_hour}"
                },
                "cooldown_remaining": cooldown_remaining,
                "consecutive_failures": usage["consecutive_failures"],
                "success_rate": (usage["successful_requests"] / usage["total_requests"] * 100) if usage["total_requests"] > 0 else 0
            }
            
            status["apis"][api_name] = api_status
            
            # Update overall status
            if self.api_status[api_name] == APIStatus.ERROR:
                status["overall_status"] = "degraded"
            elif self.api_status[api_name] == APIStatus.RATE_LIMITED:
                status["overall_status"] = "degraded"
        
        return status
    
    async def execute_with_fallback(self, api_functions: Dict[str, Callable], *args, **kwargs) -> Optional[Dict[str, Any]]:
        """Execute API calls with automatic fallback to available APIs"""
        available_apis = await self.get_available_apis()
        
        if not available_apis:
            logger.error("No APIs available for fallback")
            return None
        
        # Try APIs in priority order
        for api_name in available_apis:
            if api_name not in api_functions:
                continue
            
            try:
                if await self.can_make_request(api_name):
                    logger.info(f"Attempting request with {api_name}")
                    result = await api_functions[api_name](*args, **kwargs)
                    
                    if result:
                        await self.record_request(api_name, True)
                        logger.info(f"Successfully got data from {api_name}")
                        return result
                    else:
                        await self.record_request(api_name, False)
                        logger.warning(f"{api_name} returned no data")
                else:
                    logger.debug(f"{api_name} not available due to rate limiting")
                    
            except Exception as e:
                await self.record_request(api_name, False)
                logger.error(f"Error with {api_name}: {e}")
                
                # Handle rate limiting specifically
                if "rate limit" in str(e).lower() or "429" in str(e):
                    await self.handle_rate_limit(api_name)
        
        logger.warning("All APIs failed, no data available")
        return None

# Global instance
api_rate_limiter = APIRateLimiter()
