#!/usr/bin/env python3
"""
Finnhub.io Data Source Service
Provides access to real-time financial data, news, and sentiment analysis
"""

import logging
import asyncio
import aiohttp
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

class FinnhubService:
    """Finnhub.io financial data service"""
    
    def __init__(self):
        """Initialize Finnhub service with API key"""
        self.api_key = settings.FINNHUB_API_KEY
        self.base_url = "https://finnhub.io/api/v1"
        self.session = None
        
        # Debug logging
        logger.info(f"Finnhub service initialized with API key: {self.api_key[:10]}...")
        if not self.api_key:
            logger.error("No Finnhub API key configured!")
    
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
        """Make HTTP request to Finnhub API"""
        try:
            session = await self._get_session()
            
            # Add API key to params
            if params is None:
                params = {}
            params["token"] = self.api_key
            
            url = f"{self.base_url}{endpoint}"
            
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return data
                elif response.status == 429:
                    logger.warning("Rate limit exceeded, waiting before retry...")
                    await asyncio.sleep(1)
                    return await self._make_request(endpoint, params)
                else:
                    logger.error(f"API request failed: {response.status} - {await response.text()}")
                    return None
                    
        except Exception as e:
            logger.error(f"Request failed: {e}")
            return None
    
    # Stock Market Data
    async def get_quote(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get real-time quote for a stock"""
        endpoint = f"/quote"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_profile(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company profile and fundamentals"""
        endpoint = f"/stock/profile2"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_financials(self, symbol: str, statement: str = "income") -> Optional[Dict[str, Any]]:
        """Get financial statements"""
        endpoint = f"/stock/financials"
        params = {
            "symbol": symbol,
            "statement": statement
        }
        return await self._make_request(endpoint, params)
    
    # News and Sentiment
    async def get_company_news(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get company-specific news"""
        endpoint = f"/company-news"
        params = {"symbol": symbol}
        
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        
        return await self._make_request(endpoint, params)
    
    async def get_market_news(self, category: str = "general") -> Optional[Dict[str, Any]]:
        """Get general market news"""
        endpoint = f"/news"
        params = {"category": category}
        return await self._make_request(endpoint, params)
    
    async def get_sentiment(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get news sentiment for a stock"""
        endpoint = f"/news/sentiment"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Market Data
    async def get_market_status(self) -> Optional[Dict[str, Any]]:
        """Get market status (open/closed)"""
        endpoint = f"/stock/market-status"
        return await self._make_request(endpoint)
    
    async def get_calendar(self, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get earnings calendar"""
        endpoint = f"/calendar/earnings"
        params = {}
        
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        
        return await self._make_request(endpoint, params)
    
    # Alternative Data
    async def get_insider_transactions(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get insider trading data"""
        endpoint = f"/stock/insider-transactions"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_institutional_sentiment(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get institutional sentiment"""
        endpoint = f"/stock/institutional-sentiment"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Enhanced Methods
    async def get_comprehensive_stock_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive stock data from multiple endpoints"""
        try:
            # Get quote data
            quote = await self.get_quote(symbol)
            
            # Get company profile
            profile = await self.get_company_profile(symbol)
            
            # Get news sentiment
            sentiment = await self.get_sentiment(symbol)
            
            # Get recent news
            news = await self.get_company_news(symbol)
            
            return {
                "symbol": symbol,
                "quote": quote,
                "profile": profile,
                "sentiment": sentiment,
                "news": news,
                "timestamp": datetime.now().isoformat(),
                "source": "finnhub"
            }
        except Exception as e:
            logger.error(f"Error getting comprehensive data for {symbol}: {e}")
            return None
    
    async def get_market_summary(self) -> Optional[Dict[str, Any]]:
        """Get market summary and overview"""
        try:
            # Get market status
            market_status = await self.get_market_status()
            
            # Get general news
            news = await self.get_market_news("general")
            
            # Get earnings calendar
            calendar = await self.get_calendar()
            
            return {
                "market_status": market_status,
                "news": news,
                "earnings_calendar": calendar,
                "timestamp": datetime.now().isoformat(),
                "source": "finnhub"
            }
        except Exception as e:
            logger.error(f"Error getting market summary: {e}")
            return None
    
    # Utility Methods
    def format_date(self, date_obj: Union[date, datetime, str]) -> str:
        """Format date for Finnhub API"""
        if isinstance(date_obj, str):
            return date_obj
        elif isinstance(date_obj, datetime):
            return date_obj.strftime("%Y-%m-%d")
        elif isinstance(date_obj, date):
            return date_obj.strftime("%Y-%m-%d")
        else:
            raise ValueError("Invalid date format")
    
    def get_trading_dates(self, days: int = 30) -> List[str]:
        """Get list of trading dates (excluding weekends)"""
        dates = []
        current_date = datetime.now()
        
        for i in range(days):
            check_date = current_date - timedelta(days=i)
            if check_date.weekday() < 5:  # Monday = 0, Friday = 4
                dates.append(self.format_date(check_date))
        
        return dates
    
    def timestamp_to_date(self, timestamp: int) -> str:
        """Convert Unix timestamp to date string"""
        return datetime.fromtimestamp(timestamp).strftime("%Y-%m-%d")
    
    def date_to_timestamp(self, date_str: str) -> int:
        """Convert date string to Unix timestamp"""
        return int(datetime.strptime(date_str, "%Y-%m-%d").timestamp())
    
    async def test_connection(self) -> bool:
        """Test API connection"""
        try:
            result = await self.get_quote("AAPL")
            return result is not None and "c" in result
        except Exception as e:
            logger.error(f"Connection test failed: {e}")
            return False
    
    def __enter__(self):
        return self
    
    async def __aenter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.session and not self.session.closed:
            asyncio.create_task(self.close())
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.close()
