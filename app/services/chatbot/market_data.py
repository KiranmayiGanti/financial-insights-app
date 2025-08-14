#!/usr/bin/env python3
"""
Market Data Service for Enhanced Chatbot Agent
Provides real-time stock data with fallback mechanisms
"""

import os
import asyncio
from datetime import datetime, timedelta
from typing import Dict, Optional, Any
import yfinance as yf
from loguru import logger
from tenacity import retry, stop_after_attempt, wait_exponential

class MarketDataService:
    """Service for fetching real-time market data with fallback mechanisms"""
    
    def __init__(self):
        self.polygon_key = os.getenv("POLYGON_API_KEY")
        self._init_polygon_client()
        
    def _init_polygon_client(self):
        """Initialize Polygon client if API key is available"""
        try:
            if self.polygon_key:
                from polygon import RESTClient
                self.polygon_client = RESTClient(self.polygon_key)
                logger.info("Polygon client initialized")
            else:
                self.polygon_client = None
                logger.warning("Polygon API key not found, using Yahoo Finance fallback only")
        except ImportError:
            self.polygon_client = None
            logger.warning("Polygon library not installed, using Yahoo Finance fallback only")
    
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=4, max=10))
    async def get_stock_data(self, ticker: str) -> Dict[str, Any]:
        """Fetch real-time market data with fallback"""
        ticker = ticker.upper()
        logger.info(f"Fetching market data for {ticker}")
        
        try:
            # Primary source: Polygon (if available)
            if self.polygon_client:
                data = await self._fetch_polygon_data(ticker)
                if data:
                    return data
        except Exception as e:
            logger.warning(f"Polygon API failed for {ticker}: {e}")
        
        # Fallback to Yahoo Finance
        try:
            data = await self._fetch_yahoo_finance_data(ticker)
            if data:
                return data
        except Exception as e:
            logger.warning(f"Yahoo Finance failed for {ticker}: {e}")
        
        # Final fallback: synthetic data with disclaimer
        logger.warning(f"All data sources failed for {ticker}, using synthetic data")
        return self._generate_synthetic_data(ticker)
    
    async def get_advanced_metrics(self, ticker: str) -> Dict[str, Any]:
        """Fetch advanced financial metrics including P/E ratio, RSI, etc."""
        ticker = ticker.upper()
        logger.info(f"Fetching advanced metrics for {ticker}")
        
        try:
            # Use yfinance for advanced metrics
            stock = yf.Ticker(ticker)
            
            # Get basic info
            info = stock.info
            
            # Get historical data for technical indicators
            hist = stock.history(period="30d")
            
            if hist.empty:
                return self._generate_synthetic_metrics(ticker)
            
            # Calculate technical indicators
            rsi = self._calculate_rsi(hist['Close'])
            macd, signal = self._calculate_macd(hist['Close'])
            sma_20 = hist['Close'].rolling(window=20).mean().iloc[-1]
            sma_50 = hist['Close'].rolling(window=50).mean().iloc[-1] if len(hist) >= 50 else None
            
            # Get fundamental metrics
            pe_ratio = info.get('trailingPE', None)
            forward_pe = info.get('forwardPE', None)
            market_cap = info.get('marketCap', None)
            price_to_book = info.get('priceToBook', None)
            dividend_yield = info.get('dividendYield', None)
            
            return {
                "ticker": ticker,
                "fundamentals": {
                    "pe_ratio": pe_ratio,
                    "forward_pe": forward_pe,
                    "market_cap": market_cap,
                    "price_to_book": price_to_book,
                    "dividend_yield": dividend_yield
                },
                "technical_indicators": {
                    "rsi": rsi,
                    "macd": macd,
                    "macd_signal": signal,
                    "sma_20": sma_20,
                    "sma_50": sma_50,
                    "rsi_status": self._interpret_rsi(rsi),
                    "macd_status": self._interpret_macd(macd, signal)
                },
                "updated": datetime.now().isoformat(),
                "source": "yfinance",
                "reliable": True
            }
            
        except Exception as e:
            logger.error(f"Error fetching advanced metrics for {ticker}: {e}")
            return self._generate_synthetic_metrics(ticker)
    
    def _calculate_rsi(self, prices, period: int = 14) -> float:
        """Calculate RSI (Relative Strength Index)"""
        try:
            if len(prices) < period + 1:
                return 50.0  # Neutral RSI if insufficient data
            
            # Calculate price changes
            delta = prices.diff()
            
            # Separate gains and losses
            gains = delta.where(delta > 0, 0)
            losses = -delta.where(delta < 0, 0)
            
            # Calculate average gains and losses
            avg_gains = gains.rolling(window=period).mean()
            avg_losses = losses.rolling(window=period).mean()
            
            # Calculate RS and RSI
            rs = avg_gains / avg_losses
            rsi = 100 - (100 / (1 + rs))
            
            return float(rsi.iloc[-1])
        except Exception as e:
            logger.warning(f"Error calculating RSI: {e}")
            return 50.0
    
    def _calculate_macd(self, prices, fast: int = 12, slow: int = 26, signal: int = 9) -> tuple:
        """Calculate MACD (Moving Average Convergence Divergence)"""
        try:
            if len(prices) < slow + signal:
                return 0.0, 0.0  # Insufficient data
            
            # Calculate EMAs
            ema_fast = prices.ewm(span=fast).mean()
            ema_slow = prices.ewm(span=slow).mean()
            
            # Calculate MACD line
            macd_line = ema_fast - ema_slow
            
            # Calculate signal line
            signal_line = macd_line.ewm(span=signal).mean()
            
            return float(macd_line.iloc[-1]), float(signal_line.iloc[-1])
        except Exception as e:
            logger.warning(f"Error calculating MACD: {e}")
            return 0.0, 0.0
    
    def _interpret_rsi(self, rsi: float) -> str:
        """Interpret RSI values"""
        if rsi >= 70:
            return "overbought"
        elif rsi <= 30:
            return "oversold"
        else:
            return "neutral"
    
    def _interpret_macd(self, macd: float, signal: float) -> str:
        """Interpret MACD values"""
        if macd > signal:
            return "bullish"
        elif macd < signal:
            return "bearish"
        else:
            return "neutral"
    
    def _generate_synthetic_metrics(self, ticker: str) -> Dict[str, Any]:
        """Generate synthetic advanced metrics when data is unavailable"""
        return {
            "ticker": ticker,
            "fundamentals": {
                "pe_ratio": None,
                "forward_pe": None,
                "market_cap": None,
                "price_to_book": None,
                "dividend_yield": None
            },
            "technical_indicators": {
                "rsi": 50.0,
                "macd": 0.0,
                "macd_signal": 0.0,
                "sma_20": None,
                "sma_50": None,
                "rsi_status": "neutral",
                "macd_status": "neutral"
            },
            "updated": datetime.now().isoformat(),
            "source": "synthetic",
            "reliable": False,
            "disclaimer": "Advanced metrics unavailable - using placeholder values"
        }
    
    async def _fetch_polygon_data(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Fetch data from Polygon API"""
        try:
            # Get latest daily data
            aggs = self.polygon_client.get_aggs(
                ticker=ticker,
                multiplier=1,
                timespan="day",
                limit=1
            )
            
            if aggs and len(aggs) > 0:
                latest = aggs[0]
                return {
                    "ticker": ticker,
                    "price": latest.close,
                    "open": latest.open,
                    "high": latest.high,
                    "low": latest.low,
                    "volume": latest.volume,
                    "change": latest.close - latest.open,
                    "change_percent": ((latest.close - latest.open) / latest.open) * 100,
                    "updated": datetime.now().isoformat(),
                    "source": "polygon",
                    "reliable": True
                }
        except Exception as e:
            logger.error(f"Polygon API error for {ticker}: {e}")
            raise
        
        return None
    
    async def _fetch_yahoo_finance_data(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Fetch data from Yahoo Finance API"""
        try:
            # Use yfinance to get latest data
            stock = yf.Ticker(ticker)
            hist = stock.history(period="5d")
            
            if not hist.empty:
                latest = hist.iloc[-1]
                prev = hist.iloc[-2] if len(hist) > 1 else latest
                
                return {
                    "ticker": ticker,
                    "price": float(latest['Close']),
                    "open": float(latest['Open']),
                    "high": float(latest['High']),
                    "low": float(latest['Low']),
                    "volume": int(latest['Volume']),
                    "change": float(latest['Close'] - prev['Close']),
                    "change_percent": float(((latest['Close'] - prev['Close']) / prev['Close']) * 100),
                    "updated": datetime.now().isoformat(),
                    "source": "yfinance",
                    "reliable": True
                }
        except Exception as e:
            logger.error(f"Yahoo Finance error for {ticker}: {e}")
            raise
        
        return None
    
    def _generate_synthetic_data(self, ticker: str) -> Dict[str, Any]:
        """Generate synthetic data when all sources fail"""
        return {
            "ticker": ticker,
            "price": 0.0,
            "open": 0.0,
            "high": 0.0,
            "low": 0.0,
            "volume": 0,
            "change": 0.0,
            "change_percent": 0.0,
            "updated": datetime.now().isoformat(),
            "source": "synthetic",
            "reliable": False,
            "disclaimer": "Data unavailable - using placeholder values"
        }
    
    async def get_market_sentiment(self, ticker: str) -> Dict[str, Any]:
        """Get market sentiment indicators for a ticker"""
        try:
            data = await self.get_stock_data(ticker)
            
            if not data.get("reliable", False):
                return {
                    "ticker": ticker,
                    "sentiment": "neutral",
                    "confidence": "low",
                    "reason": "Limited data availability"
                }
            
            # Simple sentiment based on price movement
            change_percent = data.get("change_percent", 0)
            
            if change_percent > 2:
                sentiment = "bullish"
            elif change_percent < -2:
                sentiment = "bearish"
            else:
                sentiment = "neutral"
            
            return {
                "ticker": ticker,
                "sentiment": sentiment,
                "confidence": "medium",
                "change_percent": change_percent,
                "volume_trend": "normal" if data.get("volume", 0) > 0 else "low"
            }
            
        except Exception as e:
            logger.error(f"Error getting sentiment for {ticker}: {e}")
            return {
                "ticker": ticker,
                "sentiment": "unknown",
                "confidence": "low",
                "error": str(e)
            }
    
    async def get_multiple_stocks(self, tickers: list) -> Dict[str, Dict[str, Any]]:
        """Fetch data for multiple stocks concurrently"""
        tasks = [self.get_stock_data(ticker) for ticker in tickers]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        data = {}
        for i, result in enumerate(results):
            ticker = tickers[i]
            if isinstance(result, Exception):
                logger.error(f"Failed to fetch {ticker}: {result}")
                data[ticker] = self._generate_synthetic_data(ticker)
            else:
                data[ticker] = result
        
        return data
    
    def close(self):
        """Clean up resources"""
        if hasattr(self, 'polygon_client') and self.polygon_client:
            try:
                self.polygon_client.close()
                logger.info("Polygon client closed")
            except Exception as e:
                logger.warning(f"Error closing Polygon client: {e}")
