"""
Phase 2: Market Data Ingestion Service
Focus: Price data with fallback chains
- Polygon.io → Marketstack.io → Finnhub.io (with retry logic)
- All data stored in Neo4j for graph analytics
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional, Callable
from functools import wraps
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.marketstack_service import MarketstackService
from app.services.data_sources.finnhub_service import FinnhubService

logger = logging.getLogger(__name__)

def retry_on_failure(max_attempts: int = 3, delay: float = 1.0):
    """Decorator for retrying failed operations with exponential backoff"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs):
            last_exception = None
            
            for attempt in range(max_attempts):
                try:
                    return await func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if attempt < max_attempts - 1:
                        wait_time = delay * (2 ** attempt)  # Exponential backoff
                        logger.warning(f"Attempt {attempt + 1} failed for {func.__name__}: {e}. Retrying in {wait_time}s...")
                        await asyncio.sleep(wait_time)
                    else:
                        logger.error(f"All {max_attempts} attempts failed for {func.__name__}: {e}")
            
            raise last_exception
        return wrapper
    return decorator

class MarketDataIngestionService:
    def __init__(self):
        self.neo4j_service = Neo4jGraphService()
        self.polygon_service = PolygonService()
        self.marketstack_service = MarketstackService()
        self.finnhub_service = FinnhubService()
        
        # Configuration
        self.batch_size = 50
        self.max_symbols = 500  # Limit for initial ingestion
        self.retry_attempts = 3
        self.retry_delay = 1.0
        
        # Data source priority (highest to lowest)
        self.data_sources = [
            ("Polygon", self._get_polygon_data),
            ("Marketstack", self._get_marketstack_data),
            ("Finnhub", self._get_finnhub_data)
        ]
    
    async def ingest_market_data(self, symbols: Optional[List[str]] = None) -> Dict[str, Any]:
        """Main ingestion method for Phase 2 market data"""
        logger.info("🚀 Starting Phase 2: Market Data Ingestion")
        
        results = {
            "market_data_ingestion": {"status": "pending", "count": 0, "errors": []},
            "start_time": datetime.now().isoformat(),
            "end_time": None,
            "overall_status": "pending",
            "source_breakdown": {}
        }
        
        try:
            # Get symbols to process
            if not symbols:
                symbols = await self._get_default_symbols()
            
            # Limit symbols for initial ingestion
            symbols_to_process = symbols[:self.max_symbols]
            logger.info(f"📊 Processing {len(symbols_to_process)} symbols for market data")
            
            # Process symbols in batches
            processed_count = 0
            source_breakdown = {source_name: 0 for source_name, _ in self.data_sources}
            
            for i in range(0, len(symbols_to_process), self.batch_size):
                batch = symbols_to_process[i:i + self.batch_size]
                batch_results = await self._process_market_data_batch(batch)
                
                if batch_results["success"]:
                    processed_count += batch_results["count"]
                    # Update source breakdown
                    for source_name, count in batch_results["source_breakdown"].items():
                        source_breakdown[source_name] += count
                else:
                    results["market_data_ingestion"]["errors"].extend(batch_results["errors"])
            
            results["market_data_ingestion"]["count"] = processed_count
            results["market_data_ingestion"]["status"] = "success" if processed_count > 0 else "failed"
            results["source_breakdown"] = source_breakdown
            
            # Set overall status
            if processed_count > 0:
                results["overall_status"] = "success"
            else:
                results["overall_status"] = "failed"
                
        except Exception as e:
            logger.error(f"Market data ingestion failed: {e}")
            results["overall_status"] = "failed"
            results["errors"] = [str(e)]
        finally:
            results["end_time"] = datetime.now().isoformat()
            
        logger.info(f"🏁 Phase 2 Market Data Ingestion completed with status: {results['overall_status']}")
        return results
    
    async def _get_default_symbols(self) -> List[str]:
        """Get default symbols for market data ingestion"""
        # Start with major indices and popular stocks
        default_symbols = [
            "AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "BRK.A", "UNH", "JNJ",
            "JPM", "V", "PG", "HD", "MA", "PFE", "ABBV", "BAC", "KO", "PEP",
            "AVGO", "TMO", "COST", "MRK", "WMT", "ACN", "DHR", "VZ", "ADBE", "CRM"
        ]
        
        try:
            # Try to get additional symbols from Financialmodelingprep if available
            # This would require importing the service, but keeping it simple for now
            return default_symbols
        except Exception as e:
            logger.warning(f"Could not fetch additional symbols: {e}")
            return default_symbols
    
    async def _process_market_data_batch(self, symbols: List[str]) -> Dict[str, Any]:
        """Process a batch of symbols for market data"""
        result = {
            "success": False,
            "count": 0,
            "errors": [],
            "source_breakdown": {source_name: 0 for source_name, _ in self.data_sources},
            "processed_symbols": []
        }
        
        try:
            # Process each symbol with fallback logic
            for symbol in symbols:
                try:
                    symbol_result = await self._get_market_data_with_fallback(symbol)
                    
                    if symbol_result["success"]:
                        result["count"] += 1
                        result["source_breakdown"][symbol_result["source"]] += 1
                        result["processed_symbols"].append({
                            "symbol": symbol,
                            "source": symbol_result["source"],
                            "data_type": symbol_result["data_type"]
                        })
                    else:
                        result["errors"].append(f"Failed to get data for {symbol}: {symbol_result['error']}")
                        
                except Exception as e:
                    logger.warning(f"Failed to process symbol {symbol}: {e}")
                    result["errors"].append(f"Symbol processing error for {symbol}: {e}")
                    continue
            
            result["success"] = result["count"] > 0
            
        except Exception as e:
            logger.error(f"Market data batch processing failed: {e}")
            result["errors"].append(str(e))
        
        return result
    
    async def _get_market_data_with_fallback(self, symbol: str) -> Dict[str, Any]:
        """Get market data for a symbol with automatic fallback"""
        result = {
            "success": False,
            "source": "None",
            "data_type": "None",
            "error": None,
            "data": None
        }
        
        # Try each data source in priority order
        for source_name, source_func in self.data_sources:
            try:
                logger.debug(f"Trying {source_name} for symbol {symbol}")
                
                data = await source_func(symbol)
                
                if data and self._validate_market_data(data):
                    # Store data in Neo4j
                    storage_success = await self._store_market_data_in_neo4j(symbol, data, source_name)
                    
                    if storage_success:
                        result["success"] = True
                        result["source"] = source_name
                        result["data_type"] = self._determine_data_type(data)
                        result["data"] = data
                        logger.info(f"✅ Successfully retrieved market data for {symbol} from {source_name}")
                        break
                    else:
                        logger.warning(f"Failed to store data for {symbol} from {source_name}")
                        continue
                else:
                    logger.warning(f"Invalid data received from {source_name} for {symbol}")
                    continue
                    
            except Exception as e:
                logger.warning(f"Failed to get data from {source_name} for {symbol}: {e}")
                result["error"] = f"{source_name} error: {str(e)}"
                continue
        
        if not result["success"]:
            result["error"] = "All data sources failed"
            logger.error(f"❌ All data sources failed for symbol {symbol}")
        
        return result
    
    @retry_on_failure(max_attempts=3, delay=1.0)
    async def _get_polygon_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get market data from Polygon.io"""
        try:
            # Try to get current price data
            current_data = await self.polygon_service.get_stock_price(symbol)
            
            if current_data:
                return {
                    "symbol": symbol,
                    "price": current_data.get("price", 0.0),
                    "volume": current_data.get("volume", 0),
                    "timestamp": current_data.get("timestamp", datetime.now().isoformat()),
                    "source": "Polygon",
                    "data_type": "current_price"
                }
            
            # Fallback to historical data for most recent price
            historical_data = await self.polygon_service.get_historical_data(
                symbol, "1", "day", limit=1
            )
            
            if historical_data and "results" in historical_data:
                latest = historical_data["results"][0]
                return {
                    "symbol": symbol,
                    "price": latest.get("c", 0.0),  # Close price
                    "volume": latest.get("v", 0),    # Volume
                    "timestamp": latest.get("t", datetime.now().timestamp()),
                    "source": "Polygon",
                    "data_type": "historical_price"
                }
            
            return None
            
        except Exception as e:
            logger.error(f"Polygon data retrieval failed for {symbol}: {e}")
            raise
    
    @retry_on_failure(max_attempts=3, delay=1.0)
    async def _get_marketstack_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get market data from Marketstack.io"""
        try:
            # Try to get current EOD data
            eod_data = await self.marketstack_service.get_eod_data(symbol)
            
            if eod_data and "data" in eod_data:
                latest = eod_data["data"][0]
                return {
                    "symbol": symbol,
                    "price": latest.get("close", 0.0),
                    "volume": latest.get("volume", 0),
                    "timestamp": latest.get("date", datetime.now().isoformat()),
                    "source": "Marketstack",
                    "data_type": "eod_price"
                }
            
            return None
            
        except Exception as e:
            logger.error(f"Marketstack data retrieval failed for {symbol}: {e}")
            raise
    
    @retry_on_failure(max_attempts=3, delay=1.0)
    async def _get_finnhub_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get market data from Finnhub.io"""
        try:
            # Get current quote
            quote_data = await self.finnhub_service.get_quote(symbol)
            
            if quote_data:
                return {
                    "symbol": symbol,
                    "price": quote_data.get("c", 0.0),  # Current price
                    "volume": quote_data.get("v", 0),    # Volume
                    "timestamp": quote_data.get("t", datetime.now().timestamp()),
                    "source": "Finnhub",
                    "data_type": "quote_price"
                }
            
            return None
            
        except Exception as e:
            logger.error(f"Finnhub data retrieval failed for {symbol}: {e}")
            raise
    
    def _validate_market_data(self, data: Dict[str, Any]) -> bool:
        """Validate market data before storage"""
        required_fields = ["symbol", "price", "timestamp"]
        
        # Check required fields
        for field in required_fields:
            if field not in data or data[field] is None:
                return False
        
        # Validate price
        if not isinstance(data["price"], (int, float)) or data["price"] <= 0:
            return False
        
        # Validate timestamp
        if not data["timestamp"]:
            return False
        
        return True
    
    def _determine_data_type(self, data: Dict[str, Any]) -> str:
        """Determine the type of market data"""
        data_type = data.get("data_type", "unknown")
        
        # Map data types to standardized categories
        type_mapping = {
            "current_price": "real_time",
            "historical_price": "historical",
            "eod_price": "end_of_day",
            "quote_price": "quote"
        }
        
        return type_mapping.get(data_type, "unknown")
    
    async def _store_market_data_in_neo4j(self, symbol: str, data: Dict[str, Any], source: str) -> bool:
        """Store market data in Neo4j"""
        try:
            # Create or update company node
            company_data = {
                "symbol": symbol,
                "lastPrice": data["price"],
                "lastVolume": data.get("volume", 0),
                "lastUpdated": datetime.now().isoformat(),
                "dataSource": source
            }
            
            # Update company with latest market data
            success = await self.neo4j_service.update_company_market_data(symbol, company_data)
            
            if success:
                logger.debug(f"Successfully stored market data for {symbol} in Neo4j")
                return True
            else:
                logger.warning(f"Failed to store market data for {symbol} in Neo4j")
                return False
                
        except Exception as e:
            logger.error(f"Error storing market data for {symbol} in Neo4j: {e}")
            return False
    
    async def get_market_data_summary(self) -> Dict[str, Any]:
        """Get summary of market data ingestion"""
        try:
            # Get statistics from Neo4j
            stats = await self.neo4j_service.get_graph_statistics()
            
            # Get source breakdown from recent ingestion
            source_stats = {
                "Polygon": 0,
                "Marketstack": 0,
                "Finnhub": 0
            }
            
            # This would typically come from a database query
            # For now, return basic structure
            return {
                "total_companies": stats.get("company_count", 0),
                "companies_with_market_data": 0,  # Would query for this
                "source_breakdown": source_stats,
                "last_updated": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Failed to get market data summary: {e}")
            return {}
    
    async def close(self):
        """Close all service connections"""
        try:
            self.neo4j_service.close()  # Neo4j service close is synchronous
            await self.polygon_service.close()
            await self.marketstack_service.close()
            await self.finnhub_service.close()
        except Exception as e:
            logger.warning(f"Error closing services: {e}")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        await self.close()
