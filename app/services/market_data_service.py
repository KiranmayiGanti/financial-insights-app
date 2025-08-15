import asyncio
import logging
from typing import Dict, Any, Set, Optional, List
from datetime import datetime, timedelta
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.finnhub_service import FinnhubService
from app.services.symbol_extraction import symbol_extractor
from app.core.config import settings

logger = logging.getLogger(__name__)

class APIConnectionError(Exception):
    """Custom exception for API connection failures"""
    pass

class MarketDataService:
    """Service for market data operations with symbol validation"""
    
    def __init__(self):
        self.polygon_service = PolygonService()
        self.finnhub_service = FinnhubService()
        self._valid_symbols_cache: Set[str] = set()
        self._cache_expiry: Dict[str, datetime] = {}
        self._cache_ttl = timedelta(hours=24)  # 24 hour cache
        
        # Initialize with known valid symbols from symbol extractor
        self._valid_symbols_cache.update(symbol_extractor.all_valid_symbols)
    
    async def symbol_exists(self, symbol: str) -> bool:
        """
        Check if symbol is valid using:
        1. Local cache
        2. Market API
        3. Symbol extractor fallback
        """
        symbol = symbol.upper()
        
        # Check cache first
        if symbol in self._valid_symbols_cache and self._is_cache_valid(symbol):
            return True
        
        # Check market API
        try:
            data = await self._validate_symbol_via_api(symbol)
            if data['valid']:
                self._add_to_cache(symbol)
                return True
        except APIConnectionError:
            logger.warning(f"API validation failed for {symbol}, using fallback")
            # Fallback to symbol extractor
            return await self._validate_symbol_via_extractor(symbol)
        
        return False
    
    async def _validate_symbol_via_api(self, symbol: str) -> Dict[str, Any]:
        """Validate symbol using market APIs"""
        try:
            # Try Polygon first
            try:
                quote = await self.polygon_service.get_quote(symbol)
                if quote and 'last' in quote and quote['last'] > 0:
                    return {
                        'valid': True,
                        'source': 'polygon',
                        'price': quote['last'],
                        'timestamp': datetime.now().isoformat()
                    }
            except Exception as e:
                logger.debug(f"Polygon validation failed for {symbol}: {e}")
            
            # Try Finnhub as fallback
            try:
                quote = await self.finnhub_service.get_quote(symbol)
                if quote and 'c' in quote and quote['c'] > 0:
                    return {
                        'valid': True,
                        'source': 'finnhub',
                        'price': quote['c'],
                        'timestamp': datetime.now().isoformat()
                    }
            except Exception as e:
                logger.debug(f"Finnhub validation failed for {symbol}: {e}")
            
            # Symbol not found in either API
            return {
                'valid': False,
                'source': 'none',
                'reason': 'Symbol not found in market data'
            }
            
        except Exception as e:
            logger.error(f"API validation error for {symbol}: {e}")
            raise APIConnectionError(f"Failed to validate {symbol}: {str(e)}")
    
    async def _validate_symbol_via_extractor(self, symbol: str) -> bool:
        """Validate symbol using symbol extractor as fallback"""
        try:
            symbol_info = symbol_extractor.get_symbol_info(symbol)
            if symbol_info:
                self._add_to_cache(symbol)
                return True
            
            # Check if symbol looks like it could be valid
            if symbol_extractor._looks_like_valid_symbol(symbol):
                logger.info(f"Symbol {symbol} looks valid but not in known list")
                self._add_to_cache(symbol)
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"Symbol extractor validation error for {symbol}: {e}")
            return False
    
    def _add_to_cache(self, symbol: str):
        """Add symbol to validation cache"""
        self._valid_symbols_cache.add(symbol)
        self._cache_expiry[symbol] = datetime.now() + self._cache_ttl
        logger.debug(f"Added {symbol} to validation cache")
    
    def _is_cache_valid(self, symbol: str) -> bool:
        """Check if cached symbol is still valid"""
        if symbol not in self._cache_expiry:
            return False
        return datetime.now() < self._cache_expiry[symbol]
    
    async def get_symbol_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive data for a symbol"""
        try:
            if not await self.symbol_exists(symbol):
                return None
            
            # Get data from multiple sources
            data = {
                'symbol': symbol,
                'timestamp': datetime.now().isoformat(),
                'sources': {}
            }
            
            # Try Polygon
            try:
                quote = await self.polygon_service.get_quote(symbol)
                if quote:
                    data['sources']['polygon'] = {
                        'price': quote.get('last', 0),
                        'volume': quote.get('volume', 0),
                        'change': quote.get('change', 0)
                    }
            except Exception as e:
                logger.warning(f"Failed to get Polygon data for {symbol}: {e}")
            
            # Try Finnhub
            try:
                quote = await self.finnhub_service.get_quote(symbol)
                if quote:
                    data['sources']['finnhub'] = {
                        'price': quote.get('c', 0),
                        'volume': quote.get('v', 0),
                        'change': quote.get('dp', 0)
                    }
            except Exception as e:
                logger.warning(f"Failed to get Finnhub data for {symbol}: {e}")
            
            # Get symbol info
            symbol_info = symbol_extractor.get_symbol_info(symbol)
            if symbol_info:
                data['info'] = {
                    'sector': symbol_info.sector.value,
                    'exchange': symbol_info.exchange,
                    'is_etf': symbol_info.is_etf,
                    'market_cap_category': symbol_extractor.get_market_cap_category(symbol)
                }
            
            return data
            
        except Exception as e:
            logger.error(f"Error getting symbol data for {symbol}: {e}")
            return None
    
    async def fetch_all_symbols(self) -> List[str]:
        """Fetch all available symbols from APIs"""
        try:
            all_symbols = set()
            
            # Get symbols from symbol extractor
            all_symbols.update(symbol_extractor.all_valid_symbols)
            
            # Could add API calls to get more symbols here
            # For now, return the comprehensive list we have
            
            logger.info(f"Fetched {len(all_symbols)} symbols")
            return list(all_symbols)
            
        except Exception as e:
            logger.error(f"Error fetching all symbols: {e}")
            return list(symbol_extractor.all_valid_symbols)
    
    async def refresh_symbol_cache(self):
        """Refresh the symbol validation cache"""
        try:
            # Clear expired entries
            expired_symbols = [
                symbol for symbol, expiry in self._cache_expiry.items()
                if datetime.now() > expiry
            ]
            
            for symbol in expired_symbols:
                self._valid_symbols_cache.discard(symbol)
                del self._cache_expiry[symbol]
            
            logger.info(f"Cleared {len(expired_symbols)} expired symbols from cache")
            
            # Refresh with current data
            symbols = await self.fetch_all_symbols()
            self._valid_symbols_cache.update(symbols)
            
            logger.info(f"Refreshed symbol cache with {len(symbols)} symbols")
            
        except Exception as e:
            logger.error(f"Error refreshing symbol cache: {e}")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        return {
            'total_symbols': len(self._valid_symbols_cache),
            'cache_size': len(self._cache_expiry),
            'expired_entries': len([
                symbol for symbol, expiry in self._cache_expiry.items()
                if datetime.now() > expiry
            ])
        }
    
    async def health_check(self) -> Dict[str, Any]:
        """Health check for the market data service"""
        try:
            # Test API connectivity
            polygon_status = "unknown"
            finnhub_status = "unknown"
            
            try:
                await self.polygon_service.get_quote("AAPL")
                polygon_status = "healthy"
            except Exception as e:
                polygon_status = f"unhealthy: {str(e)}"
            
            try:
                await self.finnhub_service.get_quote("AAPL")
                finnhub_status = "healthy"
            except Exception as e:
                finnhub_status = f"unhealthy: {str(e)}"
            
            return {
                'status': 'healthy',
                'polygon_api': polygon_status,
                'finnhub_api': finnhub_status,
                'cache_stats': self.get_cache_stats(),
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            return {
                'status': 'unhealthy',
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }

# Global instance
market_data_service = MarketDataService()
