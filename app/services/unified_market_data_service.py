#!/usr/bin/env python3
"""
Unified Market Data Service
Combines data from multiple financial APIs (Polygon, Finnhub) for comprehensive market insights
"""

import logging
import asyncio
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, timedelta
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.finnhub_service import FinnhubService
from app.services.data_sources.marketstack_service import marketstack_service
from app.services.api_rate_limiter import api_rate_limiter
from app.core.config import settings

logger = logging.getLogger(__name__)

class UnifiedMarketDataService:
    """Unified service for market data from multiple sources"""
    
    def __init__(self):
        """Initialize unified market data service"""
        self.polygon_service = PolygonService()
        self.finnhub_service = FinnhubService()
        self.primary_source = "polygon"  # Default primary source
        self.fallback_source = "finnhub"  # Fallback source
        
        logger.info("Unified Market Data Service initialized")
    
    async def close(self):
        """Close all service sessions"""
        await self.polygon_service.close()
        await self.finnhub_service.close()
    
    async def get_stock_price(self, symbol: str, use_fallback: bool = True) -> Optional[Dict[str, Any]]:
        """Get stock price from multiple sources with intelligent rate limiting and fallback"""
        try:
            # Define API functions for the rate limiter
            api_functions = {
                "polygon": lambda: self.polygon_service.get_real_time_price(symbol),
                "finnhub": lambda: self.finnhub_service.get_quote(symbol),
                "marketstack": lambda: marketstack_service.get_real_time_quote(symbol)
            }
            
            # Try to get data using the rate limiter with fallback
            result = await api_rate_limiter.execute_with_fallback(api_functions)
            
            if result:
                # Format the result based on the source
                if hasattr(result, 'get') and result.get('source') == 'finnhub':
                    # Format Finnhub data to match our standard format
                    return {
                        "symbol": symbol,
                        "price": result.get('c', 0),
                        "change": result.get('d', 0),
                        "change_percent": result.get('dp', 0),
                        "open": result.get('o', 0),
                        "high": result.get('h', 0),
                        "low": result.get('l', 0),
                        "volume": result.get('v', 0),
                        "timestamp": result.get('timestamp', datetime.now().isoformat()),
                        "source": "finnhub",
                        "note": "Real-time data from Finnhub.io"
                    }
                elif hasattr(result, 'get') and result.get('source') == 'marketstack':
                    # Marketstack data is already in our format
                    return result
                else:
                    # Polygon data is already in our format
                    return result
            
            # If all APIs failed, use demo data as last resort
            logger.info(f"Using demo data for {symbol} (all APIs unavailable)")
            return self._get_demo_stock_data(symbol)
            
        except Exception as e:
            logger.error(f"Error getting stock price for {symbol}: {e}")
            # Return demo data on error
            return self._get_demo_stock_data(symbol)
    
    async def _get_yahoo_finance_quote(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get stock quote from Yahoo Finance (web scraping fallback)"""
        try:
            # This would require implementing web scraping
            # For now, return None to indicate it's not implemented
            return None
        except Exception as e:
            logger.warning(f"Yahoo Finance scraping not implemented: {e}")
            return None
    
    def _get_demo_stock_data(self, symbol: str) -> Dict[str, Any]:
        """Generate demo stock data for development/testing"""
        import random
        
        # Base prices for common stocks
        base_prices = {
            "AAPL": 180.0, "GOOGL": 140.0, "MSFT": 380.0, 
            "TSLA": 250.0, "NVDA": 500.0, "AMZN": 150.0,
            "META": 300.0, "NFLX": 500.0, "AMD": 120.0
        }
        
        base_price = base_prices.get(symbol, 100.0)
        
        # Generate realistic price movement
        change_percent = random.uniform(-3.0, 3.0)
        change = base_price * (change_percent / 100)
        new_price = base_price + change
        
        return {
            "symbol": symbol,
            "price": round(new_price, 2),
            "change": round(change, 2),
            "change_percent": round(change_percent, 2),
            "open": round(base_price, 2),
            "high": round(new_price * 1.02, 2),
            "low": round(new_price * 0.98, 2),
            "volume": random.randint(1000000, 10000000),
            "timestamp": datetime.now().isoformat(),
            "source": "demo",
            "note": "Demo data - APIs rate limited or unavailable"
        }
    
    async def get_company_info(self, symbol: str, use_fallback: bool = True) -> Optional[Dict[str, Any]]:
        """Get company information from multiple sources"""
        try:
            # Try Polygon first
            polygon_data = await self.polygon_service.get_company_details(symbol)
            if polygon_data:
                return polygon_data
            
            # Try Finnhub if enabled
            if use_fallback:
                finnhub_data = await self.finnhub_service.get_company_profile(symbol)
                if finnhub_data:
                    return {
                        "symbol": symbol,
                        "name": finnhub_data.get('name', ''),
                        "market": finnhub_data.get('market', ''),
                        "exchange": finnhub_data.get('exchange', ''),
                        "type": finnhub_data.get('finnhubIndustry', ''),
                        "active": True,
                        "currency": finnhub_data.get('currency', 'USD'),
                        "market_cap": finnhub_data.get('marketCapitalization', 0),
                        "description": finnhub_data.get('finnhubIndustry', ''),
                        "employees": finnhub_data.get('employeeTotal', 0),
                        "founded": finnhub_data.get('ipo', ''),
                        "website": finnhub_data.get('weburl', ''),
                        "source": "finnhub",
                        "note": "Company information from Finnhub"
                    }
            
            return None
            
        except Exception as e:
            logger.error(f"Error getting company info for {symbol}: {e}")
            return None
    
    async def get_market_news(self, symbol: str = None, limit: int = 10, use_fallback: bool = True) -> Optional[Dict[str, Any]]:
        """Get market news from multiple sources with comprehensive fallback"""
        try:
            news_data = []
            
            # Method 1: Try Polygon news (company-specific or general)
            try:
                if symbol:
                    polygon_news = await self.polygon_service.get_stock_news(symbol, limit=limit//2)
                    if polygon_news and polygon_news.get('results'):
                        for article in polygon_news['results'][:limit//2]:
                            news_data.append({
                                "symbol": symbol,
                                "title": article.get('title', ''),
                                "summary": article.get('summary', '')[:200],
                                "published": article.get('published_utc', ''),
                                "url": article.get('article_url', ''),
                                "sentiment": "neutral",  # Polygon doesn't provide sentiment
                                "source": "polygon"
                            })
                else:
                    # General market news
                    polygon_news = await self.polygon_service.get_market_news(limit=limit//2)
                    if polygon_news and polygon_news.get('results'):
                        for article in polygon_news['results'][:limit//2]:
                            news_data.append({
                                "symbol": "MARKET",
                                "title": article.get('title', ''),
                                "summary": article.get('summary', '')[:200],
                                "published": article.get('published_utc', ''),
                                "url": article.get('article_url', ''),
                                "sentiment": "neutral",
                                "source": "polygon"
                            })
                logger.info(f"Got {len(news_data)} news articles from Polygon")
            except Exception as e:
                logger.warning(f"Polygon news failed: {e}")
            
            # Method 2: Try Finnhub news (with sentiment analysis)
            if len(news_data) < limit and use_fallback:
                try:
                    if symbol:
                        finnhub_news = await self.finnhub_service.get_company_news(symbol, limit=limit-len(news_data))
                    else:
                        finnhub_news = await self.finnhub_service.get_market_news(limit=limit-len(news_data))
                    
                    if finnhub_news:
                        for article in finnhub_news[:limit-len(news_data)]:
                            news_data.append({
                                "symbol": symbol or "MARKET",
                                "title": article.get('headline', ''),
                                "summary": article.get('summary', '')[:200] if article.get('summary') else '',
                                "published": article.get('datetime', ''),
                                "url": article.get('url', ''),
                                "sentiment": article.get('sentiment', 'neutral'),
                                "source": "finnhub"
                            })
                        logger.info(f"Got {len(news_data)} total news articles (including Finnhub)")
                except Exception as e:
                    logger.warning(f"Finnhub news failed: {e}")
            
            # Method 3: Try alternative news sources
            if len(news_data) < limit:
                try:
                    alt_news = await self._get_alternative_news(symbol, limit-len(news_data))
                    if alt_news:
                        news_data.extend(alt_news)
                        logger.info(f"Got {len(news_data)} total news articles (including alternatives)")
                except Exception as e:
                    logger.warning(f"Alternative news failed: {e}")
            
            # Method 4: Demo news if all sources fail
            if not news_data:
                logger.info("Using demo news (all APIs unavailable)")
                news_data = self._get_demo_news(limit)
            
            return {
                "news": news_data,
                "total": len(news_data),
                "sources_used": list(set([article.get('source', 'unknown') for article in news_data])),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error getting market news: {e}")
            # Return demo news on error
            return {
                "news": self._get_demo_news(limit),
                "total": limit,
                "sources_used": ["demo"],
                "timestamp": datetime.now().isoformat(),
                "note": "Demo news due to API errors"
            }
    
    async def _get_alternative_news(self, symbol: str = None, limit: int = 5) -> List[Dict[str, Any]]:
        """Get news from alternative sources (placeholder for future implementation)"""
        # This could include:
        # - NewsAPI.org
        # - MarketWatch RSS feeds
        # - Reuters RSS feeds
        # - Bloomberg RSS feeds
        return []
    
    def _get_demo_news(self, limit: int = 5) -> List[Dict[str, Any]]:
        """Generate demo news for development/testing"""
        demo_news = [
            {
                "symbol": "MARKET",
                "title": "Tech Stocks Rally on Strong Earnings Reports",
                "summary": "Major technology companies exceeded analyst expectations, driving market gains across the sector.",
                "published": datetime.now().isoformat(),
                "url": "#",
                "sentiment": "positive",
                "source": "demo"
            },
            {
                "symbol": "MARKET",
                "title": "Federal Reserve Signals Potential Rate Changes",
                "summary": "Central bank officials hint at possible policy adjustments in response to economic indicators.",
                "published": datetime.now().isoformat(),
                "url": "#",
                "sentiment": "neutral",
                "source": "demo"
            },
            {
                "symbol": "MARKET",
                "title": "Oil Prices Stabilize After Recent Volatility",
                "summary": "Energy markets find equilibrium following supply chain disruptions and geopolitical tensions.",
                "published": datetime.now().isoformat(),
                "url": "#",
                "sentiment": "neutral",
                "source": "demo"
            },
            {
                "symbol": "MARKET",
                "title": "Cryptocurrency Markets Show Mixed Signals",
                "summary": "Digital assets experience varied performance as regulatory clarity remains uncertain.",
                "published": datetime.now().isoformat(),
                "url": "#",
                "sentiment": "mixed",
                "source": "demo"
            },
            {
                "symbol": "MARKET",
                "title": "Global Markets React to Economic Data",
                "summary": "International exchanges respond to key economic indicators and policy announcements.",
                "published": datetime.now().isoformat(),
                "url": "#",
                "sentiment": "neutral",
                "source": "demo"
            }
        ]
        return demo_news[:limit]
    
    async def get_market_overview(self) -> Optional[Dict[str, Any]]:
        """Get comprehensive market overview from multiple sources"""
        try:
            overview = {
                "timestamp": datetime.now().isoformat(),
                "sources": []
            }
            
            # Get Polygon market overview
            try:
                polygon_overview = await self.polygon_service.get_market_overview()
                if polygon_overview:
                    overview["polygon"] = polygon_overview
                    overview["sources"].append("polygon")
            except Exception as e:
                logger.warning(f"Failed to get Polygon market overview: {e}")
            
            # Get Finnhub market summary
            try:
                finnhub_summary = await self.finnhub_service.get_market_summary()
                if finnhub_summary:
                    overview["finnhub"] = finnhub_summary
                    overview["sources"].append("finnhub")
            except Exception as e:
                logger.warning(f"Failed to get Finnhub market summary: {e}")
            
            return overview
            
        except Exception as e:
            logger.error(f"Error getting market overview: {e}")
            return None
    
    async def get_bulk_stock_data(self, symbols: List[str], use_fallback: bool = True) -> Dict[str, Any]:
        """Get stock data for multiple symbols efficiently"""
        try:
            results = {}
            tasks = []
            
            # Create tasks for all symbols
            for symbol in symbols:
                task = self.get_stock_price(symbol, use_fallback)
                tasks.append((symbol, task))
            
            # Execute all tasks concurrently
            for symbol, task in tasks:
                try:
                    data = await task
                    results[symbol] = data
                except Exception as e:
                    logger.error(f"Error getting data for {symbol}: {e}")
                    results[symbol] = {"error": str(e)}
            
            return {
                "results": results,
                "total_requested": len(symbols),
                "total_received": len([r for r in results.values() if 'error' not in r]),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in bulk stock data request: {e}")
            return {"error": str(e)}
    
    async def get_comprehensive_stock_analysis(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive analysis for a single stock"""
        try:
            analysis = {
                "symbol": symbol,
                "timestamp": datetime.now().isoformat(),
                "sources": []
            }
            
            # Get price data
            price_data = await self.get_stock_price(symbol)
            if price_data:
                analysis["price_data"] = price_data
                analysis["sources"].append(price_data.get("source", "unknown"))
            
            # Get company information
            company_info = await self.get_company_info(symbol)
            if company_info:
                analysis["company_info"] = company_info
                analysis["sources"].append(company_info.get("source", "unknown"))
            
            # Get news and sentiment
            news_data = await self.get_market_news(symbol, limit=5)
            if news_data:
                analysis["news"] = news_data
                analysis["sources"].extend(news_data.get("sources_used", []))
            
            # Get financial data from Finnhub
            try:
                finnhub_financials = await self.finnhub_service.get_financials(symbol)
                if finnhub_financials:
                    analysis["financials"] = finnhub_financials
                    analysis["sources"].append("finnhub")
            except Exception as e:
                logger.warning(f"Failed to get financials for {symbol}: {e}")
            
            # Remove duplicates from sources
            analysis["sources"] = list(set(analysis["sources"]))
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error getting comprehensive analysis for {symbol}: {e}")
            return None
    
    async def health_check(self) -> Dict[str, Any]:
        """Check health status of all data sources"""
        try:
            health_status = {
                "service": "Unified Market Data Service",
                "status": "healthy",
                "timestamp": datetime.now().isoformat(),
                "sources": {},
                "working_sources": 0,
                "total_sources": 3
            }
            
            # Check Polygon
            try:
                polygon_test = await self.polygon_service.get_stock_snapshot("AAPL")
                if polygon_test and polygon_test.get('price'):
                    health_status["sources"]["polygon"] = {
                        "status": "healthy",
                        "response": True,
                        "note": "Real-time data available"
                    }
                    health_status["working_sources"] += 1
                else:
                    health_status["sources"]["polygon"] = {
                        "status": "degraded",
                        "response": False,
                        "note": "No data returned"
                    }
            except Exception as e:
                health_status["sources"]["polygon"] = {
                    "status": "error",
                    "response": False,
                    "error": str(e),
                    "note": "Service unavailable"
                }
            
            # Check Finnhub
            try:
                finnhub_test = await self.finnhub_service.get_quote("AAPL")
                if finnhub_test and finnhub_test.get('c'):
                    health_status["sources"]["finnhub"] = {
                        "status": "healthy",
                        "response": True,
                        "note": "Real-time data available"
                    }
                    health_status["working_sources"] += 1
                else:
                    health_status["sources"]["finnhub"] = {
                        "status": "degraded",
                        "response": False,
                        "note": "No data returned"
                    }
            except Exception as e:
                health_status["sources"]["finnhub"] = {
                    "status": "error",
                    "response": False,
                    "error": str(e),
                    "note": "Service unavailable"
                }
            
            # Check Marketstack
            try:
                marketstack_test = await marketstack_service.get_real_time_quote("AAPL")
                if marketstack_test and marketstack_test.get('price'):
                    health_status["sources"]["marketstack"] = {
                        "status": "healthy",
                        "response": True,
                        "note": "Real-time data available"
                    }
                    health_status["working_sources"] += 1
                else:
                    health_status["sources"]["marketstack"] = {
                        "status": "degraded",
                        "response": False,
                        "note": "No data returned"
                    }
            except Exception as e:
                health_status["sources"]["marketstack"] = {
                    "status": "error",
                    "response": False,
                    "error": str(e),
                    "note": "Service unavailable"
                }
            
            # Overall status
            if health_status["working_sources"] == 0:
                health_status["status"] = "error"
                health_status["note"] = "All data sources unavailable - using demo data"
            elif health_status["working_sources"] < health_status["total_sources"]:
                health_status["status"] = "degraded"
                health_status["note"] = f"{health_status['working_sources']}/{health_status['total_sources']} sources working - some fallbacks available"
            else:
                health_status["status"] = "healthy"
                health_status["note"] = "All data sources working normally"
            
            return health_status
            
        except Exception as e:
            logger.error(f"Health check failed: {e}")
            return {
                "service": "Unified Market Data Service",
                "status": "error",
                "timestamp": datetime.now().isoformat(),
                "error": str(e),
                "note": "Health check failed - service may be unavailable"
            }

# Global instance
unified_market_data_service = UnifiedMarketDataService()
