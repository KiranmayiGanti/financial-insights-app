import aiohttp
import asyncio
import websockets
import json
from typing import List, Dict, Any, Optional, Callable
from datetime import datetime, timedelta
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class TiingoService:
    def __init__(self):
        self.base_url = settings.TIINGO_BASE_URL
        self.api_key = settings.TIINGO_API_KEY
        self.ws_url = "wss://ws.tiingo.com"
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Token {self.api_key}"
        }
        self._ws_connection = None
        self._ws_callbacks = []
    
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
                                "close": latest.get("close"),
                                "adjClose": latest.get("adjClose"),
                                "adjHigh": latest.get("adjHigh"),
                                "adjLow": latest.get("adjLow"),
                                "adjOpen": latest.get("adjOpen"),
                                "adjVolume": latest.get("adjVolume")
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
        end_date: str,
        frequency: str = "daily"
    ) -> Optional[List[Dict[str, Any]]]:
        """Get historical stock data from Tiingo
        
        Args:
            symbol: Stock symbol
            start_date: Start date in YYYY-MM-DD format
            end_date: End date in YYYY-MM-DD format
            frequency: Data frequency (daily, weekly, monthly)
        """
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
                                "adjClose": item.get("adjClose"),
                                "adjHigh": item.get("adjHigh"),
                                "adjLow": item.get("adjLow"),
                                "adjOpen": item.get("adjOpen"),
                                "adjVolume": item.get("adjVolume")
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
                            "end_date": data.get("endDate"),
                            "description": data.get("description")
                        }
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching company info from Tiingo: {e}")
            return None
    
    # News method removed - requires higher subscription tier
    # async def get_news(self, symbol: str, limit: int = 10) -> Optional[List[Dict[str, Any]]]:
    
    # Crypto method removed - requires higher subscription tier
    # async def get_crypto_price(self, symbol: str) -> Optional[Dict[str, Any]]:
    
    async def get_etf_info(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get ETF information from Tiingo"""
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
                            "name": data.get("name"),
                            "exchange": data.get("exchangeCode"),
                            "start_date": data.get("startDate"),
                            "end_date": data.get("endDate"),
                            "description": data.get("description")
                        }
                    else:
                        logger.error(f"Tiingo API error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error fetching ETF info from Tiingo: {e}")
            return None
    
    # WebSocket Methods
    async def connect_websocket(self):
        """Connect to Tiingo WebSocket for real-time data"""
        try:
            self._ws_connection = await websockets.connect(
                f"{self.ws_url}?token={self.api_key}"
            )
            logger.info("Connected to Tiingo WebSocket")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to Tiingo WebSocket: {e}")
            return False
    
    async def subscribe_to_stocks(self, symbols: List[str]):
        """Subscribe to real-time stock data"""
        if not self._ws_connection:
            if not await self.connect_websocket():
                return False
        
        try:
            subscription_message = {
                "eventName": "subscribe",
                "authorization": self.api_key,
                "eventData": {
                    "thresholdLevel": 5,
                    "tickers": symbols
                }
            }
            
            await self._ws_connection.send(json.dumps(subscription_message))
            logger.info(f"Subscribed to symbols: {symbols}")
            return True
        except Exception as e:
            logger.error(f"Failed to subscribe to stocks: {e}")
            return False
    
    async def add_websocket_callback(self, callback: Callable):
        """Add a callback function to handle WebSocket messages"""
        self._ws_callbacks.append(callback)
    
    async def listen_websocket(self):
        """Listen for WebSocket messages and call registered callbacks"""
        if not self._ws_connection:
            logger.error("WebSocket not connected")
            return
        
        try:
            async for message in self._ws_connection:
                data = json.loads(message)
                
                # Call all registered callbacks
                for callback in self._ws_callbacks:
                    try:
                        await callback(data)
                    except Exception as e:
                        logger.error(f"Error in WebSocket callback: {e}")
                        
        except websockets.exceptions.ConnectionClosed:
            logger.info("Tiingo WebSocket connection closed")
        except Exception as e:
            logger.error(f"Error listening to WebSocket: {e}")
    
    async def close_websocket(self):
        """Close the WebSocket connection"""
        if self._ws_connection:
            await self._ws_connection.close()
            self._ws_connection = None
            logger.info("Tiingo WebSocket connection closed")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        await self.close_websocket()
