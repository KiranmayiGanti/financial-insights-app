import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class TiingoService:
    def __init__(self):
        self.base_url = settings.TIINGO_BASE_URL
        self.api_key = settings.TIINGO_API_KEY
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Token {self.api_key}"
        }
    
    async def get_stock_price(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get current stock price from Tiingo"""
        if not self.api_key:
            logger.warning("Tiingo API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/tiingo/daily/{symbol}/prices"
            params = {
                "token": self.api_key,
                "format": "json"
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, headers=self.headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data:
                            latest = data[0]
                            return {
                                "symbol": symbol,
                                "price": latest.get("close"),
                                "volume": latest.get("volume"),
                                "date": latest.get("date"),
                                "open": latest.get("open"),
                                "high": latest.get("high"),
                                "low": latest.get("low"),
                                "close": latest.get("close")
                            }
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching stock price from Tiingo: {e}")
            return None
    
    async def get_historical_data(
        self, 
        symbol: str, 
        start_date: str, 
        end_date: str
    ) -> Optional[List[Dict[str, Any]]]:
        """Get historical stock data from Tiingo"""
        if not self.api_key:
            logger.warning("Tiingo API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/tiingo/daily/{symbol}/prices"
            params = {
                "token": self.api_key,
                "startDate": start_date,
                "endDate": end_date,
                "format": "json"
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, headers=self.headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        return [
                            {
                                "date": item.get("date"),
                                "open": item.get("open"),
                                "high": item.get("high"),
                                "low": item.get("low"),
                                "close": item.get("close"),
                                "volume": item.get("volume"),
                                "adjClose": item.get("adjClose")
                            }
                            for item in data
                        ]
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching historical data from Tiingo: {e}")
            return None
    
    async def get_company_info(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company information from Tiingo"""
        if not self.api_key:
            logger.warning("Tiingo API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/tiingo/daily/{symbol}"
            params = {
                "token": self.api_key,
                "format": "json"
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, headers=self.headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        return {
                            "symbol": data.get("ticker"),
                            "company_name": data.get("name"),
                            "exchange": data.get("exchangeCode"),
                            "start_date": data.get("startDate"),
                            "end_date": data.get("endDate")
                        }
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching company info from Tiingo: {e}")
            return None
    
    async def get_news(self, symbol: str, limit: int = 10) -> Optional[List[Dict[str, Any]]]:
        """Get news articles for a symbol from Tiingo"""
        if not self.api_key:
            logger.warning("Tiingo API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/news"
            params = {
                "token": self.api_key,
                "tickers": symbol,
                "limit": limit,
                "format": "json"
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, headers=self.headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        return [
                            {
                                "title": item.get("title"),
                                "description": item.get("description"),
                                "url": item.get("url"),
                                "published_date": item.get("publishedDate"),
                                "source": item.get("source")
                            }
                            for item in data
                        ]
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching news from Tiingo: {e}")
            return None
