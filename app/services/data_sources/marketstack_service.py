#!/usr/bin/env python3
"""
Marketstack.io Data Source Service
Provides access to real-time and historical financial market data
"""

import logging
import asyncio
import aiohttp
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

class MarketstackService:
    """Marketstack.io financial data service"""
    
    def __init__(self):
        """Initialize Marketstack service with API key"""
        self.api_key = settings.MARKETSTACK_API_KEY
        self.base_url = "http://api.marketstack.com/v1"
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
                    await asyncio.sleep(1)
                    return await self._make_request(endpoint, params)
                else:
                    logger.error(f"API request failed: {response.status} - {await response.text()}")
                    return None
                    
        except Exception as e:
            logger.error(f"Request failed: {e}")
            return None
    
    # Real-time Data
    async def get_intraday_data(self, symbol: str, interval: str = "1min", limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get intraday data for a symbol"""
        endpoint = "/intraday"
        params = {
            "symbols": symbol,
            "interval": interval,
            "limit": limit
        }
        return await self._make_request(endpoint, params)
    
    async def get_eod_data(self, symbol: str, date_from: str = None, date_to: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a symbol"""
        endpoint = "/eod"
        params = {
            "symbols": symbol,
            "limit": limit
        }
        if date_from:
            params["date_from"] = date_from
        if date_to:
            params["date_to"] = date_to
        return await self._make_request(endpoint, params)
    
    async def get_ticker_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a specific date"""
        endpoint = "/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Historical Data
    async def get_historical_data(self, symbol: str, date_from: str, date_to: str) -> Optional[Dict[str, Any]]:
        """Get historical data for a symbol"""
        endpoint = "/eod"
        params = {
            "symbols": symbol,
            "date_from": date_from,
            "date_to": date_to
        }
        return await self._make_request(endpoint, params)
    
    async def get_historical_data_by_date(self, symbol: str, date: str) -> Optional[Dict[str, Any]]:
        """Get data for a specific date"""
        endpoint = "/eod"
        params = {
            "symbols": symbol,
            "date": date
        }
        return await self._make_request(endpoint, params)
    
    # Market Data
    async def get_market_status(self) -> Optional[Dict[str, Any]]:
        """Get market status information"""
        endpoint = "/market_status"
        return await self._make_request(endpoint)
    
    async def get_exchanges(self) -> Optional[Dict[str, Any]]:
        """Get list of available exchanges"""
        endpoint = "/exchanges"
        return await self._make_request(endpoint)
    
    async def get_tickers(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get list of available tickers"""
        endpoint = "/tickers"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_ticker_details(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a ticker"""
        endpoint = "/tickers"
        params = {"symbols": symbol}
        return await self._make_request(endpoint, params)
    
    # Currency Data
    async def get_currency_rates(self, base: str = "USD", target: str = None) -> Optional[Dict[str, Any]]:
        """Get currency exchange rates"""
        endpoint = "/currency"
        params = {"base": base}
        if target:
            params["target"] = target
        return await self._make_request(endpoint, params)
    
    async def get_currency_convert(self, from_currency: str, to_currency: str, amount: float = 1.0) -> Optional[Dict[str, Any]]:
        """Convert currency amounts"""
        endpoint = "/currency/convert"
        params = {
            "from": from_currency,
            "to": to_currency,
            "amount": amount
        }
        return await self._make_request(endpoint, params)
    
    # Market Indices
    async def get_market_indices(self, symbol: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get market indices data"""
        endpoint = "/indices"
        params = {"limit": limit}
        if symbol:
            params["symbols"] = symbol
        return await self._make_request(endpoint, params)
    
    async def get_index_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a market index"""
        endpoint = "/indices/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # ETFs
    async def get_etfs(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get ETF data"""
        endpoint = "/etfs"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_etf_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for an ETF"""
        endpoint = "/etfs/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Bonds
    async def get_bonds(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get bond data"""
        endpoint = "/bonds"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_bond_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a bond"""
        endpoint = "/bonds/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Commodities
    async def get_commodities(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get commodities data"""
        endpoint = "/commodities"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_commodity_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a commodity"""
        endpoint = "/commodities/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Crypto
    async def get_crypto(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get cryptocurrency data"""
        endpoint = "/crypto"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_crypto_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a cryptocurrency"""
        endpoint = "/crypto/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Options
    async def get_options(self, underlying_symbol: str = None, exchange: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get options data"""
        endpoint = "/options"
        params = {"limit": limit}
        if underlying_symbol:
            params["underlying_symbol"] = underlying_symbol
        if exchange:
            params["exchange"] = exchange
        return await self._make_request(endpoint, params)
    
    async def get_option_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for an option"""
        endpoint = "/options/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Futures
    async def get_futures(self, exchange: str = None, search: str = None, limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get futures data"""
        endpoint = "/futures"
        params = {"limit": limit}
        if exchange:
            params["exchange"] = exchange
        if search:
            params["search"] = search
        return await self._make_request(endpoint, params)
    
    async def get_future_eod(self, symbol: str, date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for a future"""
        endpoint = "/futures/eod/latest"
        params = {"symbols": symbol}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    # Technical Indicators
    async def get_sma(self, symbol: str, interval: str = "daily", time_period: int = 20, series_type: str = "close") -> Optional[Dict[str, Any]]:
        """Get Simple Moving Average"""
        endpoint = "/indicators/sma"
        params = {
            "symbols": symbol,
            "interval": interval,
            "time_period": time_period,
            "series_type": series_type
        }
        return await self._make_request(endpoint, params)
    
    async def get_ema(self, symbol: str, interval: str = "daily", time_period: int = 20, series_type: str = "close") -> Optional[Dict[str, Any]]:
        """Get Exponential Moving Average"""
        endpoint = "/indicators/ema"
        params = {
            "symbols": symbol,
            "interval": interval,
            "time_period": time_period,
            "series_type": series_type
        }
        return await self._make_request(endpoint, params)
    
    async def get_rsi(self, symbol: str, interval: str = "daily", time_period: int = 14, series_type: str = "close") -> Optional[Dict[str, Any]]:
        """Get Relative Strength Index"""
        endpoint = "/indicators/rsi"
        params = {
            "symbols": symbol,
            "interval": interval,
            "time_period": time_period,
            "series_type": series_type
        }
        return await self._make_request(endpoint, params)
    
    async def get_macd(self, symbol: str, interval: str = "daily", series_type: str = "close", 
                       fast_period: int = 12, slow_period: int = 26, signal_period: int = 9) -> Optional[Dict[str, Any]]:
        """Get MACD (Moving Average Convergence Divergence)"""
        endpoint = "/indicators/macd"
        params = {
            "symbols": symbol,
            "interval": interval,
            "series_type": series_type,
            "fast_period": fast_period,
            "slow_period": slow_period,
            "signal_period": signal_period
        }
        return await self._make_request(endpoint, params)
    
    # Bulk Operations
    async def get_bulk_eod(self, symbols: List[str], date: str = None) -> Optional[Dict[str, Any]]:
        """Get end-of-day data for multiple symbols"""
        endpoint = "/eod/latest"
        params = {"symbols": ",".join(symbols)}
        if date:
            params["date"] = date
        return await self._make_request(endpoint, params)
    
    async def get_bulk_intraday(self, symbols: List[str], interval: str = "1min", limit: int = 100) -> Optional[Dict[str, Any]]:
        """Get intraday data for multiple symbols"""
        endpoint = "/intraday"
        params = {
            "symbols": ",".join(symbols),
            "interval": interval,
            "limit": limit
        }
        return await self._make_request(endpoint, params)
    
    # Utility Methods
    def format_date(self, date_obj: Union[date, datetime, str]) -> str:
        """Format date for Marketstack API"""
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
            return result is not None and "market_status" in result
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
