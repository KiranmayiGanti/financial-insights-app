#!/usr/bin/env python3
"""
Polygon.io Data Source Service
Provides access to real-time and historical financial market data
"""

import logging
import asyncio
import aiohttp
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

class PolygonService:
    """Polygon.io financial data service"""
    
    def __init__(self):
        """Initialize Polygon service with API key"""
        self.api_key = settings.POLYGON_API_KEY
        self.base_url = "https://api.polygon.io"
        self.session = None
        self._retry_count = 0 # Initialize retry count
        
        # Debug logging
        logger.info(f"Polygon service initialized with API key: {self.api_key[:10]}...")
        if not self.api_key:
            logger.error("No Polygon API key configured!")
        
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
        """Make HTTP request to Polygon API with improved rate limiting"""
        try:
            session = await self._get_session()
            
            # Add API key to params
            if params is None:
                params = {}
            params["apiKey"] = self.api_key
            
            url = f"{self.base_url}{endpoint}"
            
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    self._retry_count = 0  # Reset retry count on success
                    return data
                elif response.status == 429:
                    # Rate limit exceeded - wait longer and use exponential backoff
                    wait_time = min(5 * (2 ** min(self._retry_count, 3)), 30)  # Max 30 seconds
                    logger.warning(f"Rate limit exceeded, waiting {wait_time}s before retry... (attempt {self._retry_count + 1})")
                    self._retry_count += 1
                    await asyncio.sleep(wait_time)
                    
                    # Only retry up to 2 times to avoid infinite loops
                    if self._retry_count <= 2:
                        return await self._make_request(endpoint, params)
                    else:
                        logger.error("Max retry attempts reached for rate limiting")
                        self._retry_count = 0  # Reset for next request
                        return None
                elif response.status == 403:
                    logger.error("API key invalid or insufficient permissions")
                    self._retry_count = 0  # Reset retry count
                    return None
                elif response.status == 401:
                    logger.error("Unauthorized - check API key")
                    self._retry_count = 0  # Reset retry count
                    return None
                else:
                    logger.error(f"API request failed: {response.status} - {await response.text()}")
                    self._retry_count = 0  # Reset retry count
                    return None
                    
        except Exception as e:
            logger.error(f"Request failed: {e}")
            self._retry_count = 0  # Reset retry count
            return None
    
    # Stock Market Data
    async def get_stock_details(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a stock"""
        endpoint = f"/v3/reference/tickers/{ticker}"
        return await self._make_request(endpoint)
    
    async def get_stock_financials(self, ticker: str, period: str = "annual", limit: int = 10) -> Optional[Dict[str, Any]]:
        """Get financial statements for a stock"""
        endpoint = f"/v2/reference/financials/{ticker}"
        params = {
            "period": period,
            "limit": limit
        }
        return await self._make_request(endpoint, params)
    
    async def get_stock_news(self, ticker: str, published_utc: str = None, limit: int = 10) -> Optional[Dict[str, Any]]:
        """Get news articles for a stock"""
        endpoint = f"/v2/reference/news"
        params = {
            "ticker": ticker,
            "limit": limit,
            "order": "desc"  # Most recent first
        }
        if published_utc:
            params["published_utc"] = published_utc
        return await self._make_request(endpoint, params)
    
    async def get_market_news(self, limit: int = 10) -> Optional[Dict[str, Any]]:
        """Get general market news (not ticker specific)"""
        endpoint = f"/v2/reference/news"
        params = {
            "limit": limit,
            "order": "desc"
        }
        return await self._make_request(endpoint, params)
    
    async def get_news(self, ticker: str, limit: int = 10) -> Optional[Dict[str, Any]]:
        """Get news articles for a stock (alias for get_stock_news)"""
        return await self.get_stock_news(ticker, limit=limit)
    
    async def get_stock_price(self, ticker: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get current or historical stock price"""
        if date:
            endpoint = f"/v1/open-close/{ticker}/{date}"
        else:
            endpoint = f"/v2/snapshot/locale/us/markets/stocks/tickers/{ticker}"
        return await self._make_request(endpoint)
    
    async def get_stock_snapshot(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get real-time stock snapshot (most accurate)"""
        endpoint = f"/v2/snapshot/locale/us/markets/stocks/tickers/{ticker}"
        return await self._make_request(endpoint)
    
    async def get_previous_close(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get previous close data (free tier friendly)"""
        endpoint = f"/v2/aggs/ticker/{ticker}/prev"
        return await self._make_request(endpoint)
    
    async def get_real_time_price(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get real-time stock price with enhanced API integration"""
        try:
            # Method 1: Try real-time snapshot (most accurate)
            snapshot_data = await self.get_stock_snapshot(ticker)
            if snapshot_data and snapshot_data.get('status') == 'OK':
                results = snapshot_data.get('results', {})
                if results:
                    return {
                        "symbol": ticker,
                        "price": results.get('c', 0),  # Current price
                        "change": results.get('ch', 0),  # Change
                        "change_percent": results.get('chp', 0),  # Change percent
                        "open": results.get('o', 0),  # Open
                        "high": results.get('h', 0),  # High
                        "low": results.get('l', 0),  # Low
                        "volume": results.get('v', 0),  # Volume
                        "timestamp": datetime.now().isoformat(),
                        "source": "polygon_realtime",
                        "note": "Real-time data from Polygon.io"
                    }
            
            # Method 2: Try previous close (free tier)
            prev_close = await self.get_previous_close(ticker)
            if prev_close and prev_close.get('status') == 'OK':
                results = prev_close.get('results', {})
                if results:
                    return {
                        "symbol": ticker,
                        "price": results.get('c', 0),
                        "change": results.get('ch', 0),
                        "change_percent": results.get('chp', 0),
                        "open": results.get('o', 0),
                        "high": results.get('h', 0),
                        "low": results.get('l', 0),
                        "volume": results.get('v', 0),
                        "timestamp": datetime.now().isoformat(),
                        "source": "polygon_prev_close",
                        "note": "Previous close data from Polygon.io"
                    }
            
            # Method 3: Fallback to latest available data from historical endpoint
            today = datetime.now().strftime('%Y-%m-%d')
            yesterday = (datetime.now() - timedelta(days=1)).strftime('%Y-%m-%d')
            
            historical_data = await self.get_stock_aggregates(ticker, 1, "day", yesterday, today)
            if historical_data and historical_data.get('results'):
                latest = historical_data['results'][-1]
                return {
                    "symbol": ticker,
                    "price": latest['c'],  # Close price
                    "open": latest['o'],
                    "high": latest['h'],
                    "low": latest['l'],
                    "volume": latest['v'],
                    "timestamp": latest['t'],
                    "source": "polygon_historical",
                    "note": "Latest available data from Polygon.io"
                }
            
            return None
        except Exception as e:
            logger.error(f"Error getting real-time price for {ticker}: {e}")
            return None
    
    async def get_company_details(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get company details and information with enhanced data"""
        try:
            company_data = await self.get_stock_details(ticker)
            if company_data and company_data.get('status') == 'OK':
                results = company_data.get('results', {})
                return {
                    "symbol": results.get('ticker'),
                    "name": results.get('name'),
                    "market": results.get('market'),
                    "exchange": results.get('primary_exchange'),
                    "type": results.get('type'),
                    "active": results.get('active'),
                    "currency": results.get('currency_name'),
                    "market_cap": results.get('market_cap'),
                    "description": results.get('description'),
                    "employees": results.get('total_employees'),
                    "founded": results.get('list_date'),
                    "website": results.get('homepage_url'),
                    "address": results.get('address'),
                    "branding": results.get('branding'),
                    "source": "polygon",
                    "note": "Company information from Polygon.io"
                }
            return None
        except Exception as e:
            logger.error(f"Error getting company details for {ticker}: {e}")
            return None
    
    async def get_historical_data(self, ticker: str, start_date: str, end_date: str) -> Optional[Dict[str, Any]]:
        """Get historical stock data"""
        return await self.get_stock_aggregates(ticker, 1, "day", start_date, end_date)
    
    async def get_aggregates(self, ticker: str, multiplier: int, timespan: str, start_date: str, end_date: str) -> Optional[Dict[str, Any]]:
        """Get aggregated stock data (alias for get_stock_aggregates)"""
        return await self.get_stock_aggregates(ticker, multiplier, timespan, start_date, end_date)
    
    async def get_stock_aggregates(self, ticker: str, multiplier: int = 1, timespan: str = "day", 
                                  from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get aggregated stock data (OHLCV)"""
        endpoint = f"/v2/aggs/ticker/{ticker}/range/{multiplier}/{timespan}/{from_date}/{to_date}"
        return await self._make_request(endpoint)
    
    # Market Data
    async def get_market_status(self) -> Optional[Dict[str, Any]]:
        """Get current market status (open/closed)"""
        endpoint = "/v1/marketstatus/now"
        return await self._make_request(endpoint)
    
    async def get_market_holidays(self) -> Optional[Dict[str, Any]]:
        """Get market holidays"""
        endpoint = "/v1/marketstatus/upcoming"
        return await self._make_request(endpoint)
    
    async def get_ticker_types(self) -> Optional[Dict[str, Any]]:
        """Get available ticker types"""
    
    async def get_gainers_losers(self, direction: str = "gainers") -> Optional[Dict[str, Any]]:
        """Get top gainers or losers for the day"""
        endpoint = f"/v2/snapshot/locale/us/markets/stocks/{direction}"
        return await self._make_request(endpoint)
    
    async def get_market_overview(self) -> Optional[Dict[str, Any]]:
        """Get market overview and summary"""
        try:
            # Get market status
            market_status = await self.get_market_status()
            
            # Get top gainers and losers
            gainers = await self.get_gainers_losers("gainers")
            losers = await self.get_gainers_losers("losers")
            
            return {
                "market_status": market_status,
                "top_gainers": gainers,
                "top_losers": losers,
                "timestamp": datetime.now().isoformat(),
                "source": "polygon"
            }
        except Exception as e:
            logger.error(f"Error getting market overview: {e}")
            return None
    
    async def get_ticker_types(self) -> Optional[Dict[str, Any]]:
        """Get available ticker types"""
        endpoint = "/v3/reference/ticker/types"
        return await self._make_request(endpoint)
    
    async def get_ticker_types_v2(self) -> Optional[Dict[str, Any]]:
        """Get available ticker types (alternative endpoint)"""
        endpoint = "/v2/reference/types"
        return await self._make_request(endpoint)
    
    # Options Data
    async def get_options_contracts(self, underlying_asset: str, contract_type: str = None, 
                                   expiration_date: str = None, strike_price: float = None) -> Optional[Dict[str, Any]]:
        """Get options contracts for a stock"""
        endpoint = f"/v3/reference/options/contracts"
        params = {
            "underlying_asset": underlying_asset
        }
        if contract_type:
            params["contract_type"] = contract_type
        if expiration_date:
            params["expiration_date"] = expiration_date
        if strike_price:
            params["strike_price"] = strike_price
        return await self._make_request(endpoint, params)
    
    async def get_options_chain(self, underlying_asset: str, expiration_date: str) -> Optional[Dict[str, Any]]:
        """Get options chain for a specific expiration"""
        endpoint = f"/v3/snapshot/options/{underlying_asset}"
        params = {
            "expiration_date": expiration_date
        }
        return await self._make_request(endpoint, params)
    
    # Forex Data
    async def get_forex_quotes(self, from_currency: str, to_currency: str) -> Optional[Dict[str, Any]]:
        """Get forex quotes"""
        endpoint = f"/v2/snapshot/locale/global/markets/forex/tickers/{from_currency}:{to_currency}"
        return await self._make_request(endpoint)
    
    async def get_forex_aggregates(self, from_currency: str, to_currency: str, multiplier: int = 1, 
                                  timespan: str = "day", from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get aggregated forex data"""
        endpoint = f"/v2/aggs/ticker/{from_currency}:{to_currency}/range/{multiplier}/{timespan}/{from_date}/{to_date}"
        return await self._make_request(endpoint)
    
    # Crypto Data
    async def get_crypto_quotes(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get crypto quotes"""
        endpoint = f"/v2/snapshot/locale/global/markets/crypto/tickers/{ticker}"
        return await self._make_request(endpoint)
    
    async def get_crypto_aggregates(self, ticker: str, multiplier: int = 1, timespan: str = "day",
                                   from_date: str = None, to_date: str = None) -> Optional[Dict[str, Any]]:
        """Get aggregated crypto data"""
        endpoint = f"/v2/aggs/ticker/{ticker}/range/{multiplier}/{timespan}/{from_date}/{to_date}"
        return await self._make_request(endpoint)
    
    # Reference Data
    async def search_tickers(self, search_term: str, type: str = None, market: str = None, 
                            active: bool = True, limit: int = 10) -> Optional[Dict[str, Any]]:
        """Search for tickers"""
        endpoint = "/v3/reference/tickers"
        params = {
            "search": search_term,
            "active": active,
            "limit": limit
        }
        if type:
            params["type"] = type
        if market:
            params["market"] = market
        return await self._make_request(endpoint, params)
    
    async def get_ticker_news(self, ticker: str, published_utc: str = None, order: str = "desc", 
                              limit: int = 10) -> Optional[Dict[str, Any]]:
        """Get news for a specific ticker"""
        endpoint = f"/v2/reference/news"
        params = {
            "ticker": ticker,
            "order": order,
            "limit": limit
        }
        if published_utc:
            params["published_utc"] = published_utc
        return await self._make_request(endpoint, params)
    
    # Technical Indicators
    async def get_sma(self, ticker: str, window: int = 20, timespan: str = "day") -> Optional[Dict[str, Any]]:
        """Get Simple Moving Average"""
        endpoint = f"/v1/indicators/sma/{ticker}"
        params = {
            "window": window,
            "timespan": timespan
        }
        return await self._make_request(endpoint, params)
    
    async def get_ema(self, ticker: str, window: int = 20, timespan: str = "day") -> Optional[Dict[str, Any]]:
        """Get Exponential Moving Average"""
        endpoint = f"/v1/indicators/ema/{ticker}"
        params = {
            "window": window,
            "timespan": timespan
        }
        return await self._make_request(endpoint, params)
    
    async def get_rsi(self, ticker: str, window: int = 14, timespan: str = "day") -> Optional[Dict[str, Any]]:
        """Get Relative Strength Index"""
        endpoint = f"/v1/indicators/rsi/{ticker}"
        params = {
            "window": window,
            "timespan": timespan
        }
        return await self._make_request(endpoint, params)
    
    # Bulk Data Operations
    async def get_bulk_stock_prices(self, tickers: List[str], date: str = None) -> Dict[str, Any]:
        """Get prices for multiple stocks"""
        results = {}
        tasks = []
        
        for ticker in tickers:
            if date:
                task = self.get_stock_price(ticker, date)
            else:
                task = self.get_stock_price(ticker)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            ticker = tickers[i]
            if isinstance(response, Exception):
                results[ticker] = {"error": str(response)}
            else:
                results[ticker] = response
        
        return results
    
    async def get_bulk_stock_news(self, tickers: List[str], limit_per_ticker: int = 5) -> Dict[str, Any]:
        """Get news for multiple stocks"""
        results = {}
        tasks = []
        
        for ticker in tickers:
            task = self.get_stock_news(ticker, limit=limit_per_ticker)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            ticker = tickers[i]
            if isinstance(response, Exception):
                results[ticker] = {"error": str(response)}
            else:
                results[ticker] = response
        
        return results
    
    # Utility Methods
    def format_date(self, date_obj: Union[date, datetime, str]) -> str:
        """Format date for Polygon API"""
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
    
    async def test_connection(self) -> bool:
        """Test API connection"""
        try:
            result = await self.get_market_status()
            return result is not None and "status" in result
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
