"""
Phase 3: Supplemental Data Ingestion Service
Focus: Lower-priority endpoints with backup fallbacks
- Finnhub.io → NewsAPI.org (Company news fallback)
- Polygon.io → Marketstack.io (Ticker reference fallback)
- All data stored in appropriate databases (Weaviate/Neo4j)
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Callable
from functools import wraps
from app.services.vector.weaviate_service import WeaviateService
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.data_sources.finnhub_service import FinnhubService
from app.services.data_sources.newsapi_service import NewsAPIService
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.marketstack_service import MarketstackService

logger = logging.getLogger(__name__)

def backup_fallback(primary_func: Callable, fallback_func: Callable, fallback_name: str = "Fallback"):
    """Decorator for implementing backup fallback logic"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs):
            try:
                # Try primary function first
                result = await primary_func(*args, **kwargs)
                if result and _validate_result(result):
                    logger.info(f"✅ Primary source successful for {func.__name__}")
                    return result
                else:
                    logger.warning(f"⚠️ Primary source returned invalid data for {func.__name__}")
                    raise ValueError("Invalid data from primary source")
                    
            except Exception as e:
                logger.warning(f"🔄 Primary source failed for {func.__name__}: {e}")
                logger.info(f"🔄 Attempting {fallback_name} fallback...")
                
                try:
                    # Try fallback function
                    fallback_result = await fallback_func(*args, **kwargs)
                    if fallback_result and _validate_result(fallback_result):
                        logger.info(f"✅ {fallback_name} fallback successful for {func.__name__}")
                        return fallback_result
                    else:
                        logger.warning(f"⚠️ {fallback_name} fallback returned invalid data for {func.__name__}")
                        return None
                        
                except Exception as fallback_error:
                    logger.error(f"❌ {fallback_name} fallback also failed for {func.__name__}: {fallback_error}")
                    return None
        
        return wrapper
    return decorator

def _validate_result(result: Any) -> bool:
    """Basic validation for API results"""
    if result is None:
        return False
    
    # Check if result is a dict with content
    if isinstance(result, dict):
        return len(result) > 0
    
    # Check if result is a list with content
    if isinstance(result, list):
        return len(result) > 0
    
    return True

class SupplementalDataIngestionService:
    def __init__(self):
        self.weaviate_service = WeaviateService()
        self.neo4j_service = Neo4jGraphService()
        self.finnhub_service = FinnhubService()
        self.newsapi_service = NewsAPIService()
        self.polygon_service = PolygonService()
        self.marketstack_service = MarketstackService()
        
        # Configuration
        self.batch_size = 25  # Smaller batches for supplemental data
        self.max_symbols = 100  # Limited scope for supplemental data
        self.retry_attempts = 2  # Fewer retries for lower priority
        self.retry_delay = 2.0  # Longer delays for lower priority
        
        # Data source priority mapping
        self.news_sources = [
            ("Finnhub", self._get_finnhub_company_news),
            ("NewsAPI", self._get_newsapi_company_news)
        ]
        
        self.ticker_sources = [
            ("Polygon", self._get_polygon_tickers),
            ("Marketstack", self._get_marketstack_tickers)
        ]
    
    async def ingest_supplemental_data(self, symbols: Optional[List[str]] = None) -> Dict[str, Any]:
        """Main ingestion method for Phase 3 supplemental data"""
        logger.info("🚀 Starting Phase 3: Supplemental Data Ingestion")
        
        results = {
            "news_ingestion": {"status": "pending", "count": 0, "errors": []},
            "ticker_ingestion": {"status": "pending", "count": 0, "errors": []},
            "start_time": datetime.now().isoformat(),
            "end_time": None,
            "overall_status": "pending",
            "source_breakdown": {}
        }
        
        try:
            # Get symbols to process
            if not symbols:
                symbols = await self._get_default_symbols()
            
            # Limit symbols for supplemental data
            symbols_to_process = symbols[:self.max_symbols]
            logger.info(f"📊 Processing {len(symbols_to_process)} symbols for supplemental data")
            
            # 1. Company News Ingestion (Finnhub → NewsAPI fallback)
            logger.info("📰 Starting company news ingestion...")
            news_results = await self._ingest_company_news(symbols_to_process)
            results["news_ingestion"] = news_results
            
            # 2. Ticker Reference Ingestion (Polygon → Marketstack fallback)
            logger.info("🏷️ Starting ticker reference ingestion...")
            ticker_results = await self._ingest_ticker_references()
            results["ticker_ingestion"] = ticker_results
            
            # Set overall status
            if (news_results["status"] == "success" or 
                ticker_results["status"] == "success"):
                results["overall_status"] = "success"
            else:
                results["overall_status"] = "failed"
            
            # Source breakdown
            results["source_breakdown"] = {
                "news": news_results.get("source_breakdown", {}),
                "ticker": ticker_results.get("source_breakdown", {})
            }
                
        except Exception as e:
            logger.error(f"Supplemental data ingestion failed: {e}")
            results["overall_status"] = "failed"
            results["errors"] = [str(e)]
        finally:
            results["end_time"] = datetime.now().isoformat()
            
        logger.info(f"🏁 Phase 3 Supplemental Data Ingestion completed with status: {results['overall_status']}")
        return results
    
    async def _get_default_symbols(self) -> List[str]:
        """Get default symbols for supplemental data ingestion"""
        # Focus on major companies for supplemental data
        default_symbols = [
            "AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "BRK.A", "UNH", "JNJ",
            "JPM", "V", "PG", "HD", "MA", "PFE", "ABBV", "BAC", "KO", "PEP"
        ]
        return default_symbols[:self.max_symbols]
    
    async def _ingest_company_news(self, symbols: List[str]) -> Dict[str, Any]:
        """Ingest company news with Finnhub → NewsAPI fallback"""
        result = {
            "status": "pending",
            "count": 0,
            "errors": [],
            "source_breakdown": {"Finnhub": 0, "NewsAPI": 0},
            "processed_news": []
        }
        
        try:
            processed_count = 0
            
            for i in range(0, len(symbols), self.batch_size):
                batch = symbols[i:i + self.batch_size]
                batch_results = await self._process_news_batch(batch)
                
                if batch_results["success"]:
                    processed_count += batch_results["count"]
                    # Update source breakdown
                    for source_name, count in batch_results["source_breakdown"].items():
                        result["source_breakdown"][source_name] += count
                    result["processed_news"].extend(batch_results["processed_news"])
                else:
                    result["errors"].extend(batch_results["errors"])
            
            result["count"] = processed_count
            result["status"] = "success" if processed_count > 0 else "failed"
            
        except Exception as e:
            logger.error(f"Company news ingestion failed: {e}")
            result["status"] = "failed"
            result["errors"].append(str(e))
        
        return result
    
    async def _process_news_batch(self, symbols: List[str]) -> Dict[str, Any]:
        """Process a batch of symbols for company news"""
        result = {
            "success": False,
            "count": 0,
            "errors": [],
            "source_breakdown": {"Finnhub": 0, "NewsAPI": 0},
            "processed_news": []
        }
        
        try:
            for symbol in symbols:
                try:
                    # Try to get company news with fallback
                    news_data = await self._get_company_news_with_fallback(symbol)
                    
                    if news_data and news_data["success"]:
                        result["count"] += 1
                        result["source_breakdown"][news_data["source"]] += 1
                        result["processed_news"].append({
                            "symbol": symbol,
                            "source": news_data["source"],
                            "article_count": len(news_data.get("articles", []))
                        })
                        
                        # Store news in Weaviate
                        if news_data.get("articles"):
                            await self._store_news_in_weaviate(symbol, news_data["articles"], news_data["source"])
                    else:
                        result["errors"].append(f"Failed to get news for {symbol}")
                        
                except Exception as e:
                    logger.warning(f"Failed to process news for {symbol}: {e}")
                    result["errors"].append(f"News processing error for {symbol}: {e}")
                    continue
            
            result["success"] = result["count"] > 0
            
        except Exception as e:
            logger.error(f"News batch processing failed: {e}")
            result["errors"].append(str(e))
        
        return result
    
    async def _get_company_news_with_fallback(self, symbol: str) -> Dict[str, Any]:
        """Get company news with automatic fallback"""
        # Try Finnhub first, then NewsAPI
        try:
            # Try Finnhub company news
            finnhub_news = await self.finnhub_service.get_company_news(symbol)
            
            if finnhub_news and _validate_result(finnhub_news):
                return {
                    "success": True,
                    "source": "Finnhub",
                    "articles": finnhub_news
                }
            
        except Exception as e:
            logger.debug(f"Finnhub news failed for {symbol}: {e}")
        
        try:
            # Fallback to NewsAPI
            newsapi_news = await self.newsapi_service.get_everything(
                query=f"{symbol} stock",
                language="en",
                page_size=20
            )
            
            if newsapi_news and "articles" in newsapi_news:
                return {
                    "success": True,
                    "source": "NewsAPI",
                    "articles": newsapi_news["articles"]
                }
            
        except Exception as e:
            logger.debug(f"NewsAPI fallback also failed for {symbol}: {e}")
        
        return {"success": False, "error": "Both news sources failed"}
    
    async def _store_news_in_weaviate(self, symbol: str, articles: List[Dict[str, Any]], source: str) -> bool:
        """Store company news in Weaviate"""
        try:
            # Prepare articles for Weaviate
            weaviate_articles = []
            
            for article in articles:
                try:
                    content = self._extract_article_content(article)
                    if not content:
                        continue
                    
                    weaviate_article = {
                        "content": content,
                        "source": source,
                        "publishedDate": self._format_date(article.get("publishedAt")),
                        "title": article.get("title", ""),
                        "url": article.get("url", ""),
                        "author": article.get("author", "Unknown"),
                        "description": article.get("description", ""),
                        "ticker": [symbol],
                        "sectors": self._extract_sectors(content),
                        "sentimentScore": self._calculate_sentiment_score(content)
                    }
                    
                    weaviate_articles.append(weaviate_article)
                    
                except Exception as e:
                    logger.warning(f"Failed to process article for {symbol}: {e}")
                    continue
            
            if weaviate_articles:
                # Insert articles to Weaviate
                success_count = await self.weaviate_service.insert_market_news_batch(weaviate_articles)
                logger.debug(f"Stored {success_count} news articles for {symbol} in Weaviate")
                return success_count > 0
            
            return False
            
        except Exception as e:
            logger.error(f"Error storing news for {symbol} in Weaviate: {e}")
            return False
    
    async def _ingest_ticker_references(self) -> Dict[str, Any]:
        """Ingest ticker reference data with Polygon → Marketstack fallback"""
        result = {
            "status": "pending",
            "count": 0,
            "errors": [],
            "source_breakdown": {"Polygon": 0, "Marketstack": 0},
            "processed_tickers": []
        }
        
        try:
            # Try to get ticker references with fallback
            ticker_data = await self._get_ticker_references_with_fallback()
            
            if ticker_data and ticker_data["success"]:
                result["count"] = len(ticker_data.get("tickers", []))
                result["source_breakdown"][ticker_data["source"]] = result["count"]
                result["processed_tickers"] = ticker_data.get("tickers", [])
                
                # Store ticker data in Neo4j
                if ticker_data.get("tickers"):
                    await self._store_tickers_in_neo4j(ticker_data["tickers"], ticker_data["source"])
                
                result["status"] = "success"
            else:
                result["status"] = "failed"
                result["errors"].append("Failed to get ticker references from all sources")
            
        except Exception as e:
            logger.error(f"Ticker reference ingestion failed: {e}")
            result["status"] = "failed"
            result["errors"].append(str(e))
        
        return result
    
    async def _get_ticker_references_with_fallback(self) -> Dict[str, Any]:
        """Get ticker references with automatic fallback"""
        # Try Polygon first, then Marketstack
        try:
            # Try Polygon ticker reference
            polygon_tickers = await self.polygon_service.get_ticker_reference()
            
            if polygon_tickers and _validate_result(polygon_tickers):
                return {
                    "success": True,
                    "source": "Polygon",
                    "tickers": polygon_tickers
                }
            
        except Exception as e:
            logger.debug(f"Polygon tickers failed: {e}")
        
        try:
            # Fallback to Marketstack tickers
            marketstack_tickers = await self.marketstack_service.get_tickers()
            
            if marketstack_tickers and _validate_result(marketstack_tickers):
                return {
                    "success": True,
                    "source": "Marketstack",
                    "tickers": marketstack_tickers
                }
            
        except Exception as e:
            logger.debug(f"Marketstack fallback also failed: {e}")
        
        return {"success": False, "error": "Both ticker sources failed"}
    
    async def _get_finnhub_company_news(self, symbol: str) -> Dict[str, Any]:
        """Get company news from Finnhub"""
        try:
            news = await self.finnhub_service.get_company_news(symbol)
            if news and _validate_result(news):
                return {
                    "success": True,
                    "source": "Finnhub",
                    "articles": news
                }
            return {"success": False, "error": "No valid news data"}
        except Exception as e:
            logger.debug(f"Finnhub news failed for {symbol}: {e}")
            return {"success": False, "error": str(e)}
    
    async def _get_newsapi_company_news(self, symbol: str) -> Dict[str, Any]:
        """Get company news from NewsAPI"""
        try:
            news = await self.newsapi_service.get_everything(
                q=f"{symbol} stock",
                language="en",
                page_size=20
            )
            if news and "articles" in news:
                return {
                    "success": True,
                    "source": "NewsAPI",
                    "articles": news["articles"]
                }
            return {"success": False, "error": "No valid news data"}
        except Exception as e:
            logger.debug(f"NewsAPI news failed for {symbol}: {e}")
            return {"success": False, "error": str(e)}
    
    async def _get_polygon_tickers(self) -> Dict[str, Any]:
        """Get ticker references from Polygon"""
        try:
            tickers = await self.polygon_service.get_ticker_reference()
            if tickers and _validate_result(tickers):
                return {
                    "success": True,
                    "source": "Polygon",
                    "tickers": tickers
                }
            return {"success": False, "error": "No valid ticker data"}
        except Exception as e:
            logger.debug(f"Polygon tickers failed: {e}")
            return {"success": False, "error": str(e)}
    
    async def _get_marketstack_tickers(self) -> Dict[str, Any]:
        """Get ticker references from Marketstack"""
        try:
            tickers = await self.marketstack_service.get_tickers()
            if tickers and _validate_result(tickers):
                return {
                    "success": True,
                    "source": "Marketstack",
                    "tickers": tickers
                }
            return {"success": False, "error": "No valid ticker data"}
        except Exception as e:
            logger.debug(f"Marketstack tickers failed: {e}")
            return {"success": False, "error": str(e)}
    
    async def _store_tickers_in_neo4j(self, tickers: List[Dict[str, Any]], source: str) -> bool:
        """Store ticker reference data in Neo4j"""
        try:
            # Prepare ticker data for Neo4j
            neo4j_tickers = []
            
            for ticker in tickers:
                try:
                    # Extract relevant ticker information
                    neo4j_ticker = {
                        "symbol": ticker.get("ticker", ticker.get("symbol", "")),
                        "name": ticker.get("name", ""),
                        "exchange": ticker.get("exchange", ""),
                        "type": ticker.get("type", "stock"),
                        "source": source,
                        "lastUpdated": datetime.now().isoformat()
                    }
                    
                    # Validate required fields
                    if not neo4j_ticker["symbol"]:
                        continue
                    
                    neo4j_tickers.append(neo4j_ticker)
                    
                except Exception as e:
                    logger.warning(f"Failed to process ticker: {e}")
                    continue
            
            if neo4j_tickers:
                # Insert tickers to Neo4j
                success_count = await self.neo4j_service.create_companies_batch(neo4j_tickers)
                logger.debug(f"Stored {success_count} ticker references in Neo4j")
                return success_count > 0
            
            return False
            
        except Exception as e:
            logger.error(f"Error storing tickers in Neo4j: {e}")
            return False
    
    def _extract_article_content(self, article: Dict[str, Any]) -> Optional[str]:
        """Extract and combine article content"""
        title = article.get("title", "")
        description = article.get("description", "")
        content = article.get("content", "")
        
        # Combine available content
        combined = []
        if title:
            combined.append(title)
        if description:
            combined.append(description)
        if content:
            combined.append(content)
        
        return "\n".join(combined) if combined else None
    
    def _format_date(self, date_string: str) -> str:
        """Format date string for Weaviate"""
        if not date_string:
            return datetime.now().isoformat()
        
        try:
            # Parse and format date
            parsed_date = datetime.fromisoformat(date_string.replace('Z', '+00:00'))
            return parsed_date.isoformat()
        except:
            return datetime.now().isoformat()
    
    def _extract_sectors(self, content: str) -> List[str]:
        """Extract sectors from content (basic implementation)"""
        sectors = []
        content_lower = content.lower()
        
        sector_keywords = {
            'technology': ['tech', 'software', 'ai', 'artificial intelligence', 'digital'],
            'finance': ['banking', 'financial', 'investment', 'trading'],
            'healthcare': ['health', 'medical', 'pharmaceutical', 'biotech'],
            'energy': ['oil', 'gas', 'renewable', 'solar', 'wind'],
            'consumer': ['retail', 'consumer', 'ecommerce', 'shopping']
        }
        
        for sector, keywords in sector_keywords.items():
            if any(keyword in content_lower for keyword in keywords):
                sectors.append(sector)
        
        return sectors[:5]  # Limit to 5 sectors
    
    def _calculate_sentiment_score(self, content: str) -> float:
        """Calculate basic sentiment score (basic implementation)"""
        positive_words = ['up', 'rise', 'gain', 'positive', 'growth', 'profit', 'success']
        negative_words = ['down', 'fall', 'loss', 'negative', 'decline', 'risk', 'failure']
        
        content_lower = content.lower()
        positive_count = sum(1 for word in positive_words if word in content_lower)
        negative_count = sum(1 for word in negative_words if word in content_lower)
        
        if positive_count == 0 and negative_count == 0:
            return 0.0
        
        total = positive_count + negative_count
        score = (positive_count - negative_count) / total
        
        return round(score, 3)  # Return score between -1 and 1
    
    async def get_supplemental_data_summary(self) -> Dict[str, Any]:
        """Get summary of supplemental data ingestion"""
        try:
            # Get statistics from databases
            weaviate_stats = await self.weaviate_service.get_collection_stats("MarketNews")
            neo4j_stats = await self.neo4j_service.get_graph_statistics()
            
            return {
                "news_articles": weaviate_stats.get("total_objects", 0),
                "total_companies": neo4j_stats.get("company_count", 0),
                "last_updated": datetime.now().isoformat(),
                "data_sources": {
                    "news": ["Finnhub", "NewsAPI"],
                    "tickers": ["Polygon", "Marketstack"]
                }
            }
            
        except Exception as e:
            logger.error(f"Failed to get supplemental data summary: {e}")
            return {}
    
    async def close(self):
        """Close all service connections"""
        try:
            await self.weaviate_service.close()
            self.neo4j_service.close()  # Neo4j service close is synchronous
            await self.finnhub_service.close()
            await self.newsapi_service.close()
            await self.polygon_service.close()
            await self.marketstack_service.close()
        except Exception as e:
            logger.warning(f"Error closing services: {e}")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        await self.close()
