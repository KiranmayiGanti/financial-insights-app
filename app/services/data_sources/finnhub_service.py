#!/usr/bin/env python3
"""
Finnhub.io Data Source Service
Provides access to real-time and historical financial market data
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
        """Get real-time quote for a symbol"""
        endpoint = "/quote"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_profile(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company profile information"""
        endpoint = "/stock/profile2"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_profile_by_isin(self, isin: str) -> Optional[Dict[str, Any]]:
        """Get company profile by ISIN"""
        endpoint = "/stock/profile2"
        params = {"isin": isin}
        return await self._make_request(endpoint, params)
    
    async def get_company_profile_by_cusip(self, cusip: str) -> Optional[Dict[str, Any]]:
        """Get company profile by CUSIP"""
        endpoint = "/stock/profile2"
        params = {"cusip": cusip}
        return await self._make_request(endpoint, params)
    
    async def get_company_executives(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company executives information"""
        endpoint = "/stock/executive"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_peers(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company peers"""
        endpoint = "/stock/peers"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_metrics(self, symbol: str, metric: str = "all") -> Optional[Dict[str, Any]]:
        """Get company metrics"""
        endpoint = "/stock/metric"
        params = {"symbol": symbol, "metric": metric}
        return await self._make_request(endpoint, params)
    
    async def get_company_sentiment(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company sentiment scores"""
        endpoint = "/stock/sentiment"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_company_earnings(self, symbol: str, limit: int = 4) -> Optional[Dict[str, Any]]:
        """Get company earnings data"""
        endpoint = "/stock/earnings"
        params = {"symbol": symbol, "limit": limit}
        return await self._make_request(endpoint, params)
    
    async def get_company_financials(self, symbol: str, statement: str = "bs", freq: str = "annual") -> Optional[Dict[str, Any]]:
        """Get company financial statements"""
        endpoint = "/stock/financials"
        params = {"symbol": symbol, "statement": statement, "freq": freq}
        return await self._make_request(endpoint, params)
    
    async def get_company_insider_transactions(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get company insider transactions"""
        endpoint = "/stock/insider-transactions"
        params = {"symbol": symbol}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    async def get_company_insider_sentiment(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get company insider sentiment"""
        endpoint = "/stock/insider-sentiment"
        params = {"symbol": symbol}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    # Market Data
    async def get_market_status(self, exchange: str = "US") -> Optional[Dict[str, Any]]:
        """Get market status"""
        endpoint = "/stock/market-status"
        params = {"exchange": exchange}
        return await self._make_request(endpoint, params)
    
    async def get_exchanges(self) -> Optional[Dict[str, Any]]:
        """Get available exchanges"""
        endpoint = "/stock/exchange"
        return await self._make_request(endpoint, {})
    
    async def get_symbols(self, exchange: str) -> Optional[Dict[str, Any]]:
        """Get symbols for an exchange"""
        endpoint = "/stock/symbol"
        params = {"exchange": exchange}
        return await self._make_request(endpoint, params)
    
    async def get_candles(self, symbol: str, resolution: str = "D", from_timestamp: int = None, to_timestamp: int = None) -> Optional[Dict[str, Any]]:
        """Get candlestick data"""
        endpoint = "/stock/candle"
        params = {"symbol": symbol, "resolution": resolution}
        if from_timestamp:
            params["from"] = from_timestamp
        if to_timestamp:
            params["to"] = to_timestamp
        return await self._make_request(endpoint, params)
    
    async def get_tick_data(self, symbol: str, date: str, limit: int = 1000) -> Optional[Dict[str, Any]]:
        """Get tick data for a symbol"""
        endpoint = "/stock/tick"
        params = {"symbol": symbol, "date": date, "limit": limit}
        return await self._make_request(endpoint, params)
    
    # News and Sentiment
    async def get_company_news(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get company news"""
        endpoint = "/company-news"
        params = {"symbol": symbol}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    async def get_market_news(self, category: str = "general", min_id: int = 0) -> Optional[Dict[str, Any]]:
        """Get market news"""
        endpoint = "/news"
        params = {"category": category, "minId": min_id}
        return await self._make_request(endpoint, params)
    
    async def get_news_sentiment(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get news sentiment for a symbol"""
        endpoint = "/news-sentiment"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Economic Data
    async def get_economic_calendar(self, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get economic calendar"""
        endpoint = "/calendar/economic"
        params = {}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    async def get_earnings_calendar(self, from_date: str = None, to_date: str = None, symbol: str = None) -> Optional[Dict[str, Any]]:
        """Get earnings calendar"""
        endpoint = "/calendar/earnings"
        params = {}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        if symbol:
            params["symbol"] = symbol
        return await self._make_request(endpoint, params)
    
    async def get_ipo_calendar(self, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get IPO calendar"""
        endpoint = "/calendar/ipo"
        params = {}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    # Forex Data
    async def get_forex_rates(self, base: str = "USD") -> Optional[Dict[str, Any]]:
        """Get forex rates"""
        endpoint = "/forex/rates"
        params = {"base": base}
        return await self._make_request(endpoint, params)
    
    async def get_forex_symbols(self, exchange: str = "oanda") -> Optional[Dict[str, Any]]:
        """Get forex symbols"""
        endpoint = "/forex/symbol"
        params = {"exchange": exchange}
        return await self._make_request(endpoint, params)
    
    async def get_forex_candles(self, symbol: str, resolution: str = "D", from_timestamp: int = None, to_timestamp: int = None) -> Optional[Dict[str, Any]]:
        """Get forex candlestick data"""
        endpoint = "/forex/candle"
        params = {"symbol": symbol, "resolution": resolution}
        if from_timestamp:
            params["from"] = from_timestamp
        if to_timestamp:
            params["to"] = to_timestamp
        return await self._make_request(endpoint, params)
    
    # Crypto Data
    async def get_crypto_symbols(self, exchange: str = "binance") -> Optional[Dict[str, Any]]:
        """Get cryptocurrency symbols"""
        endpoint = "/crypto/symbol"
        params = {"exchange": exchange}
        return await self._make_request(endpoint, params)
    
    async def get_crypto_candles(self, symbol: str, resolution: str = "D", from_timestamp: int = None, to_timestamp: int = None) -> Optional[Dict[str, Any]]:
        """Get cryptocurrency candlestick data"""
        endpoint = "/crypto/candle"
        params = {"symbol": symbol, "resolution": resolution}
        if from_timestamp:
            params["from"] = from_timestamp
        if to_timestamp:
            params["to"] = to_timestamp
        return await self._make_request(endpoint, params)
    
    # Technical Indicators
    async def get_technical_indicators(self, symbol: str, resolution: str = "D", from_timestamp: int = None, to_timestamp: int = None, indicator: str = "sma", indicator_params: Dict[str, Any] = None) -> Optional[Dict[str, Any]]:
        """Get technical indicators"""
        endpoint = "/indicator"
        params = {"symbol": symbol, "resolution": resolution, "indicator": indicator}
        if from_timestamp:
            params["from"] = from_timestamp
        if to_timestamp:
            params["to"] = to_timestamp
        if indicator_params:
            params.update(indicator_params)
        return await self._make_request(endpoint, params)
    
    # Social Sentiment
    async def get_social_sentiment(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get social sentiment for a symbol"""
        endpoint = "/stock/social-sentiment"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Institutional Data
    async def get_institutional_sentiment(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get institutional sentiment for a symbol"""
        endpoint = "/stock/institutional-sentiment"
        params = {"symbol": symbol}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    async def get_fund_ownership(self, symbol: str, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get fund ownership for a symbol"""
        endpoint = "/stock/fund-ownership"
        params = {"symbol": symbol, "limit": limit}
        return await self._make_request(endpoint, params)
    
    async def get_institutional_ownership(self, symbol: str, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get institutional ownership for a symbol"""
        endpoint = "/stock/institutional-ownership"
        params = {"symbol": symbol, "limit": limit}
        return await self._make_request(endpoint, params)
    
    # Bond Data
    async def get_bond_profile(self, isin: str) -> Optional[Dict[str, Any]]:
        """Get bond profile by ISIN"""
        endpoint = "/bond/profile"
        params = {"isin": isin}
        return await self._make_request(endpoint, params)
    
    async def get_bond_price(self, isin: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get bond price data"""
        endpoint = "/bond/price"
        params = {"isin": isin}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    # ETF Data
    async def get_etf_profile(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF profile"""
        endpoint = "/etf/profile"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_etf_holdings(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF holdings"""
        endpoint = "/etf/holdings"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_etf_sector_exposure(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF sector exposure"""
        endpoint = "/etf/sector-exposure"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_etf_country_exposure(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF country exposure"""
        endpoint = "/etf/country-exposure"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Mutual Fund Data
    async def get_mutual_fund_profile(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get mutual fund profile"""
        endpoint = "/mutual-fund/profile"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_mutual_fund_holdings(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get mutual fund holdings"""
        endpoint = "/mutual-fund/holdings"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_mutual_fund_sector_exposure(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get mutual fund sector exposure"""
        endpoint = "/mutual-fund/sector-exposure"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    # Commodity Data
    async def get_commodity_profile(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get commodity profile"""
        endpoint = "/commodity/profile"
        params = {"symbol": symbol}
        return await self._make_request(endpoint, params)
    
    async def get_commodity_price(self, symbol: str, from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get commodity price data"""
        endpoint = "/commodity/price"
        params = {"symbol": symbol}
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
        return await self._make_request(endpoint, params)
    
    # Bulk Operations
    async def get_bulk_quotes(self, symbols: List[str]) -> Optional[Dict[str, Any]]:
        """Get quotes for multiple symbols"""
        results = {}
        tasks = []
        
        for symbol in symbols:
            task = self.get_quote(symbol)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            symbol = symbols[i]
            if isinstance(response, Exception):
                results[symbol] = {"error": str(response)}
            else:
                results[symbol] = response
        
        return results
    
    async def get_bulk_profiles(self, symbols: List[str]) -> Optional[Dict[str, Any]]:
        """Get profiles for multiple symbols"""
        results = {}
        tasks = []
        
        for symbol in symbols:
            task = self.get_company_profile(symbol)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            symbol = symbols[i]
            if isinstance(response, Exception):
                results[symbol] = {"error": str(response)}
            else:
                results[symbol] = response
        
        return results
    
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
