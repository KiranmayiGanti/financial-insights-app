import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class PolygonService:
    def __init__(self):
        self.base_url = settings.POLYGON_BASE_URL
        self.api_key = settings.POLYGON_API_KEY
    
    async def get_real_time_price(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get real-time stock price from Polygon"""
        if not self.api_key:
            logger.warning("Polygon API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/v2/snapshot/locale/us/markets/stocks/tickers/{symbol}"
            params = {"apikey": self.api_key}
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("results"):
                            result = data["results"]
                            return {
                                "symbol": symbol,
                                "price": result.get("c"),  # Close price
                                "volume": result.get("v"),  # Volume
                                "open": result.get("o"),    # Open price
                                "high": result.get("h"),    # High price
                                "low": result.get("l"),     # Low price
                                "timestamp": result.get("t"),  # Timestamp
                                "prev_close": result.get("p"),  # Previous close
                                "change": result.get("c") - result.get("p") if result.get("c") and result.get("p") else None,
                                "change_percent": ((result.get("c") - result.get("p")) / result.get("p") * 100) if result.get("c") and result.get("p") else None
                            }
                    else:
                        logger.error(f"Polygon API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching real-time price from Polygon: {e}")
            return None
    
    async def get_aggregates(
        self, 
        symbol: str, 
        multiplier: int, 
        timespan: str, 
        from_date: str, 
        to_date: str
    ) -> Optional[List[Dict[str, Any]]]:
        """Get aggregated stock data from Polygon"""
        if not self.api_key:
            logger.warning("Polygon API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/v2/aggs/ticker/{symbol}/range/{multiplier}/{timespan}/{from_date}/{to_date}"
            params = {"apikey": self.api_key}
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("results"):
                            return [
                                {
                                    "timestamp": item.get("t"),
                                    "open": item.get("o"),
                                    "high": item.get("h"),
                                    "low": item.get("l"),
                                    "close": item.get("c"),
                                    "volume": item.get("v"),
                                    "vwap": item.get("vw"),
                                    "transactions": item.get("n")
                                }
                                for item in data["results"]
                            ]
                    else:
                        logger.error(f"Polygon API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching aggregates from Polygon: {e}")
            return None
    
    async def get_company_details(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company details from Polygon"""
        if not self.api_key:
            logger.warning("Polygon API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/v3/reference/tickers/{symbol}"
            params = {"apikey": self.api_key}
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("results"):
                            result = data["results"]
                            return {
                                "symbol": result.get("ticker"),
                                "company_name": result.get("name"),
                                "market": result.get("market"),
                                "locale": result.get("locale"),
                                "primary_exchange": result.get("primary_exchange"),
                                "type": result.get("type"),
                                "active": result.get("active"),
                                "currency_name": result.get("currency_name"),
                                "cik": result.get("cik"),
                                "composite_figi": result.get("composite_figi"),
                                "share_class_figi": result.get("share_class_figi"),
                                "market_cap": result.get("market_cap"),
                                "phone_number": result.get("phone_number"),
                                "address": result.get("address"),
                                "description": result.get("description"),
                                "sic_code": result.get("sic_code"),
                                "sic_description": result.get("sic_description"),
                                "ticker_root": result.get("ticker_root"),
                                "homepage_url": result.get("homepage_url"),
                                "total_employees": result.get("total_employees"),
                                "list_date": result.get("list_date"),
                                "branding": result.get("branding"),
                                "share_class_shares_outstanding": result.get("share_class_shares_outstanding"),
                                "weighted_shares_outstanding": result.get("weighted_shares_outstanding")
                            }
                    else:
                        logger.error(f"Polygon API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching company details from Polygon: {e}")
            return None
    
    async def get_news(self, symbol: str, limit: int = 10) -> Optional[List[Dict[str, Any]]]:
        """Get news articles for a symbol from Polygon"""
        if not self.api_key:
            logger.warning("Polygon API key not configured")
            return None
        
        try:
            url = f"{self.base_url}/v2/reference/news"
            params = {
                "apikey": self.api_key,
                "ticker": symbol,
                "limit": limit
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("results"):
                            return [
                                {
                                    "id": item.get("id"),
                                    "publisher": item.get("publisher"),
                                    "title": item.get("title"),
                                    "author": item.get("author"),
                                    "published_utc": item.get("published_utc"),
                                    "article_url": item.get("article_url"),
                                    "tickers": item.get("tickers"),
                                    "image_url": item.get("image_url"),
                                    "description": item.get("description"),
                                    "keywords": item.get("keywords")
                                }
                                for item in data["results"]
                            ]
                    else:
                        logger.error(f"Polygon API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching news from Polygon: {e}")
            return None
