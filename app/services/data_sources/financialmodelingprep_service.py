import aiohttp
import asyncio
import json
from typing import List, Dict, Any, Optional, Callable
from datetime import datetime, timedelta
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class FinancialModelingPrepService:
    def __init__(self):
        self.base_url = settings.FINANCIALMODELINGPREP_BASE_URL
        self.api_key = settings.FINANCIALMODELINGPREP_API_KEY
        self.headers = {
            "Content-Type": "application/json"
        }
    
    async def _make_request(self, endpoint: str, params: Dict[str, Any] = None) -> Optional[Dict[str, Any]]:
        """Make API request to Financialmodelingprep"""
        if not self.api_key:
            logger.warning("Financialmodelingprep API key not configured")
            return None
        
        try:
            # Add API key to params
            if params is None:
                params = {}
            params['apikey'] = self.api_key
            
            url = f"{self.base_url}{endpoint}"
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params, headers=self.headers) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data
                    elif response.status == 401:
                        logger.error("API key invalid or expired")
                        return None
                    elif response.status == 403:
                        logger.error("Access forbidden - subscription tier limitation")
                        return None
                    elif response.status == 429:
                        logger.warning("Rate limit exceeded")
                        return None
                    else:
                        error_text = await response.text()
                        logger.error(f"API error {response.status}: {error_text}")
                        return None
                        
        except Exception as e:
            logger.error(f"Request failed: {e}")
            return None
    
    async def get_stock_price(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get current stock price from Financialmodelingprep"""
        endpoint = f"/stock/real-time-price/{symbol}"
        
        data = await self._make_request(endpoint)
        
        if data and "companiesPriceList" in data and len(data["companiesPriceList"]) > 0:
            latest = data["companiesPriceList"][0]
            return {
                "symbol": latest.get("symbol"),
                "price": latest.get("price"),
                "source": "Financialmodelingprep"
            }
        return None
    
    async def get_historical_data(
        self, 
        symbol: str, 
        start_date: str = None, 
        end_date: str = None,
        frequency: str = "daily"
    ) -> Optional[List[Dict[str, Any]]]:
        """Get historical stock data from Financialmodelingprep
        
        Args:
            symbol: Stock symbol
            start_date: Start date in YYYY-MM-DD format (optional)
            end_date: End date in YYYY-MM-DD format (optional)
            frequency: Data frequency (daily, weekly, monthly)
        """
        endpoint = f"/historical-price-full/{symbol}"
        params = {}
        
        if start_date:
            params["from"] = start_date
        if end_date:
            params["to"] = end_date
        
        data = await self._make_request(endpoint, params)
        
        if data and "historical" in data:
            historical_data = data["historical"]
            return [
                {
                    "date": item.get("date"),
                    "open": item.get("open"),
                    "high": item.get("high"),
                    "low": item.get("low"),
                    "close": item.get("close"),
                    "volume": item.get("volume"),
                    "adjClose": item.get("adjClose"),
                    "unadjustedVolume": item.get("unadjustedVolume"),
                    "change": item.get("change"),
                    "changePercent": item.get("changePercent"),
                    "vwap": item.get("vwap"),
                    "label": item.get("label"),
                    "changeOverTime": item.get("changeOverTime")
                }
                for item in historical_data
            ]
        return None
    
    async def get_company_info(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company information from Financialmodelingprep"""
        endpoint = f"/company/profile/{symbol}"
        
        data = await self._make_request(endpoint)
        
        if data and "profile" in data:
            profile = data["profile"]
            return {
                "symbol": data.get("symbol"),
                "company_name": profile.get("companyName"),
                "exchange": profile.get("exchange"),
                "industry": profile.get("industry"),
                "website": profile.get("website"),
                "description": profile.get("description"),
                "ceo": profile.get("ceo"),
                "sector": profile.get("sector"),
                "country": profile.get("country"),
                "employees": profile.get("fullTimeEmployees"),
                "phone": profile.get("phone"),
                "address": profile.get("address"),
                "city": profile.get("city"),
                "state": profile.get("state"),
                "zip": profile.get("zip"),
                "market_cap": profile.get("mktCap"),
                "beta": profile.get("beta"),
                "price": profile.get("price"),
                "volume": profile.get("volAvg"),
                "ipo_date": profile.get("ipoDate"),
                "currency": profile.get("currency")
            }
        return None
    
    async def get_etf_info(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF information from Financialmodelingprep"""
        # Note: ETF profile endpoint returns empty data on free tier
        # Using stock list endpoint to get basic ETF info
        endpoint = "/etf/list"
        
        data = await self._make_request(endpoint)
        
        if data and isinstance(data, list):
            for etf in data:
                if etf.get("symbol") == symbol:
                    return {
                        "symbol": etf.get("symbol"),
                        "name": etf.get("name"),
                        "exchange": etf.get("exchange"),
                        "price": etf.get("price"),
                        "type": etf.get("type")
                    }
        return None
    
    async def get_company_financials(self, symbol: str, statement: str = "income-statement") -> Optional[List[Dict[str, Any]]]:
        """Get company financial statements
        
        Args:
            symbol: Stock symbol
            statement: Type of statement (income-statement, balance-sheet-statement, cash-flow-statement)
        """
        endpoint = f"/{statement}/{symbol}"
        params = {"limit": 5}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_company_ratios(self, symbol: str) -> Optional[List[Dict[str, Any]]]:
        """Get company financial ratios"""
        endpoint = f"/ratios/{symbol}"
        params = {"limit": 5}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_company_valuation(self, symbol: str) -> Optional[List[Dict[str, Any]]]:
        """Get company valuation metrics"""
        endpoint = f"/key-metrics/{symbol}"
        params = {"limit": 5}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_enterprise_values(self, symbol: str) -> Optional[List[Dict[str, Any]]]:
        """Get company enterprise values"""
        endpoint = f"/enterprise-values/{symbol}"
        params = {"limit": 5}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_stock_list(self) -> Optional[List[Dict[str, Any]]]:
        """Get comprehensive stock list"""
        endpoint = "/stock/list"
        
        data = await self._make_request(endpoint)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_etf_list(self) -> Optional[List[Dict[str, Any]]]:
        """Get comprehensive ETF list"""
        endpoint = "/etf/list"
        
        data = await self._make_request(endpoint)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def search_companies(self, query: str) -> Optional[List[Dict[str, Any]]]:
        """Search for companies by name or symbol"""
        endpoint = "/search"
        params = {"query": query}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def search_by_ticker(self, query: str) -> Optional[List[Dict[str, Any]]]:
        """Search for companies by ticker symbol"""
        endpoint = "/search-ticker"
        params = {"query": query}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def search_by_name(self, query: str) -> Optional[List[Dict[str, Any]]]:
        """Search for companies by company name"""
        endpoint = "/search-name"
        params = {"query": query}
        
        data = await self._make_request(endpoint, params)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_financial_statement_symbols(self) -> Optional[List[str]]:
        """Get list of symbols with available financial statements"""
        endpoint = "/financial-statement-symbol-lists"
        
        data = await self._make_request(endpoint)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def get_insider_trading(self, symbol: str = None) -> Optional[List[Dict[str, Any]]]:
        """Get insider trading data"""
        if symbol:
            endpoint = f"/insider-trading/{symbol}"
        else:
            endpoint = "/insider-trading"
            params = {"symbol": symbol} if symbol else {}
            return await self._make_request(endpoint, params)
        
        data = await self._make_request(endpoint)
        
        if data and isinstance(data, list):
            return data
        return None
    
    async def test_connection(self) -> bool:
        """Test API connection"""
        try:
            # Test with a simple endpoint that works on free tier
            data = await self.get_stock_list()
            return data is not None and len(data) > 0
        except Exception as e:
            logger.error(f"Connection test failed: {e}")
            return False
    
    async def get_api_status(self) -> Dict[str, Any]:
        """Get API status and available features"""
        return {
            "service": "Financialmodelingprep",
            "tier": "Free",
            "working_endpoints": [
                "Stock real-time price",
                "Company profile",
                "Historical data",
                "Financial statements",
                "Financial ratios",
                "Key metrics",
                "Enterprise values",
                "Stock list",
                "ETF list",
                "Company search",
                "Financial statement symbols",
                "Insider trading"
            ],
            "limited_endpoints": [
                "Market indices (requires premium)",
                "Crypto prices (requires premium)",
                "Forex rates (requires premium)",
                "Commodity prices (requires premium)",
                "Earnings calendar (requires premium)",
                "Economic calendar (requires premium)",
                "IPO calendar (requires premium)"
            ],
            "rate_limits": "Not specified for free tier",
            "data_coverage": "US and international stocks, ETFs, financial data"
        }
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        pass
