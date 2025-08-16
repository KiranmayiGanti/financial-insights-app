#!/usr/bin/env python3
"""
Marketstack.io Data Source Service
Provides access to real-time and historical financial data
"""
import logging
import asyncio
import aiohttp
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

class MarketstackService:
    def __init__(self):
        self.api_key = settings.MARKETSTACK_API_KEY
        self.base_url = "https://api.marketstack.com/v1"
        self.session = None
        
        if self.api_key:
            logger.info(f"Marketstack service initialized with API key: {self.api_key[:10]}...")
        else:
            logger.error("No Marketstack API key configured!")
    
    async def _get_session(self):
        """Get or create aiohttp session"""
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=30),
                headers={
                    "User-Agent": "FinancialInsightsApp/1.0",
                    "Accept": "application/json"
                }
            )
        return self.session
    
    async def close(self):
        """Close the service session"""
        if self.session and not self.session.closed:
            await self.session.close()
    
    async def _make_request(self, endpoint: str, params: Dict[str, Any] = None) -> Optional[Dict[str, Any]]:
        """Make HTTP request to Marketstack API"""
        try:
            session = await self._get_session()
            
            # Add API key to params
            if params is None:
                params = {}
            params["access_key"] = self.api_key
            
            url = f"{self.base_url}{endpoint}"
            
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return data
                elif response.status == 429:
                    logger.warning("Rate limit exceeded, waiting before retry...")
                    await asyncio.sleep(2)
                    return await self._make_request(endpoint, params)
                elif response.status == 401:
                    logger.error("Unauthorized - check API key")
                    return None
                else:
                    logger.error(f"API request failed: {response.status} - {await response.text()}")
                    return None
                    
        except Exception as e:
            logger.error(f"Request failed: {e}")
            return None
    
    async def get_real_time_quote(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get real-time stock quote"""
        endpoint = "/intraday/latest"
        params = {"symbols": symbol}
        
        data = await self._make_request(endpoint, params)
        if data and "data" in data and data["data"]:
            quote = data["data"][0]
            return {
                "symbol": quote.get("symbol"),
                "price": quote.get("close", 0),
                "change": quote.get("close", 0) - quote.get("open", 0),
                "change_percent": ((quote.get("close", 0) - quote.get("open", 0)) / quote.get("open", 1)) * 100 if quote.get("open") else 0,
                "open": quote.get("open", 0),
                "high": quote.get("high", 0),
                "low": quote.get("low", 0),
                "volume": quote.get("volume", 0),
                "timestamp": quote.get("date", datetime.now().isoformat()),
                "source": "marketstack",
                "note": "Real-time data from Marketstack.io"
            }
        return None
    
    async def get_eod_quote(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get end-of-day stock quote"""
        endpoint = "/eod/latest"
        params = {"symbols": symbol}
        
        data = await self._make_request(endpoint, params)
        if data and "data" in data and data["data"]:
            quote = data["data"][0]
            return {
                "symbol": quote.get("symbol"),
                "price": quote.get("close", 0),
                "change": quote.get("close", 0) - quote.get("open", 0),
                "change_percent": ((quote.get("close", 0) - quote.get("open", 0)) / quote.get("open", 1)) * 100 if quote.get("open") else 0,
                "open": quote.get("open", 0),
                "high": quote.get("high", 0),
                "low": quote.get("low", 0),
                "volume": quote.get("volume", 0),
                "timestamp": quote.get("date", datetime.now().isoformat()),
                "source": "marketstack_eod",
                "note": "End-of-day data from Marketstack.io"
            }
        return None
    
    async def get_historical_data(self, symbol: str, start_date: str, end_date: str) -> Optional[Dict[str, Any]]:
        """Get historical stock data"""
        endpoint = "/eod"
        params = {
            "symbols": symbol,
            "date_from": start_date,
            "date_to": end_date
        }
        
        data = await self._make_request(endpoint, params)
        if data and "data" in data:
            return {
                "symbol": symbol,
                "data": data["data"],
                "total": len(data["data"]),
                "source": "marketstack",
                "note": "Historical data from Marketstack.io"
            }
        return None
    
    async def get_ticker_info(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ticker information"""
        endpoint = "/tickers"
        params = {"symbols": symbol}
        
        data = await self._make_request(endpoint, params)
        if data and "data" in data and data["data"]:
            ticker = data["data"][0]
            return {
                "symbol": ticker.get("symbol"),
                "name": ticker.get("name"),
                "exchange": ticker.get("exchange"),
                "currency": ticker.get("currency"),
                "country": ticker.get("country"),
                "type": ticker.get("type"),
                "source": "marketstack"
            }
        return None
    
    async def get_exchanges(self) -> Optional[Dict[str, Any]]:
        """Get list of supported exchanges"""
        endpoint = "/exchanges"
        return await self._make_request(endpoint)
    
    async def get_currencies(self) -> Optional[Dict[str, Any]]:
        """Get list of supported currencies"""
        endpoint = "/currencies"
        return await self._make_request(endpoint)
    
    async def health_check(self) -> Dict[str, Any]:
        """Check service health"""
        try:
            # Test with a simple API call
            test_data = await self.get_ticker_info("AAPL")
            return {
                "service": "Marketstack",
                "status": "healthy" if test_data else "degraded",
                "api_key_configured": bool(self.api_key),
                "test_response": bool(test_data),
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "service": "Marketstack",
                "status": "error",
                "api_key_configured": bool(self.api_key),
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

# Global instance
marketstack_service = MarketstackService()
