import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from fastapi import BackgroundTasks
from app.services.market_data_service import market_data_service
from app.services.symbol_extraction import symbol_extractor
from app.core.config import settings

logger = logging.getLogger(__name__)

class SymbolUpdaterService:
    """Service for automated symbol list updates and maintenance"""
    
    def __init__(self):
        self.last_update = datetime.now()
        self.update_interval = timedelta(hours=24)  # Daily updates
        self.is_running = False
        self.update_history: List[Dict[str, Any]] = []
        
    async def start_scheduled_updates(self):
        """Start the scheduled symbol update service"""
        if self.is_running:
            logger.warning("Symbol updater service is already running")
            return
        
        self.is_running = True
        logger.info("Starting scheduled symbol update service")
        
        try:
            while self.is_running:
                await self._perform_update()
                await asyncio.sleep(self.update_interval.total_seconds())
        except Exception as e:
            logger.error(f"Symbol updater service error: {e}")
            self.is_running = False
        finally:
            logger.info("Symbol updater service stopped")
    
    async def stop_scheduled_updates(self):
        """Stop the scheduled symbol update service"""
        self.is_running = False
        logger.info("Stopping symbol updater service")
    
    async def _perform_update(self):
        """Perform a single symbol update cycle"""
        try:
            start_time = datetime.now()
            logger.info("Starting symbol update cycle")
            
            # Fetch all available symbols
            symbols = await market_data_service.fetch_all_symbols()
            
            # Update symbol extractor with new symbols
            updated_count = await self._update_symbol_extractor(symbols)
            
            # Refresh market data service cache
            await market_data_service.refresh_symbol_cache()
            
            # Record update
            update_record = {
                'timestamp': start_time.isoformat(),
                'duration_seconds': (datetime.now() - start_time).total_seconds(),
                'total_symbols': len(symbols),
                'updated_count': updated_count,
                'status': 'success'
            }
            
            self.update_history.append(update_record)
            self.last_update = start_time
            
            # Keep only last 30 updates
            if len(self.update_history) > 30:
                self.update_history = self.update_history[-30:]
            
            logger.info(f"Symbol update completed: {updated_count} symbols updated in {update_record['duration_seconds']:.2f}s")
            
        except Exception as e:
            logger.error(f"Symbol update failed: {e}")
            
            # Record failed update
            update_record = {
                'timestamp': datetime.now().isoformat(),
                'duration_seconds': 0,
                'total_symbols': 0,
                'updated_count': 0,
                'status': 'failed',
                'error': str(e)
            }
            
            self.update_history.append(update_record)
    
    async def _update_symbol_extractor(self, symbols: List[str]) -> int:
        """Update the symbol extractor with new symbols"""
        try:
            updated_count = 0
            
            # Add new symbols to appropriate sectors
            for symbol in symbols:
                if symbol not in symbol_extractor.all_valid_symbols:
                    # Determine sector based on symbol characteristics
                    sector = self._determine_sector(symbol)
                    
                    if sector:
                        symbol_extractor.sector_symbols[sector].add(symbol)
                        updated_count += 1
                        logger.debug(f"Added {symbol} to {sector.value} sector")
                    
                    # Update the master list
                    symbol_extractor.all_valid_symbols.add(symbol)
            
            return updated_count
            
        except Exception as e:
            logger.error(f"Error updating symbol extractor: {e}")
            return 0
    
    def _determine_sector(self, symbol: str) -> symbol_extractor.Sector:
        """Determine the sector for a symbol based on characteristics"""
        try:
            # This is a simplified sector determination
            # In production, you might use ML models or external APIs
            
            # Check if it's an ETF
            if symbol in symbol_extractor.etf_symbols:
                return symbol_extractor.Sector.CONSUMER  # ETFs don't have specific sectors
            
            # Simple pattern matching for sector determination
            symbol_upper = symbol.upper()
            
            # Technology sector patterns
            if any(pattern in symbol_upper for pattern in ['TECH', 'SOFT', 'DATA', 'AI', 'ML']):
                return symbol_extractor.Sector.TECHNOLOGY
            
            # Financial sector patterns
            if any(pattern in symbol_upper for pattern in ['BANK', 'FIN', 'INS', 'CAP']):
                return symbol_extractor.Sector.FINANCE
            
            # Healthcare sector patterns
            if any(pattern in symbol_upper for pattern in ['MED', 'BIO', 'PHAR', 'HEALTH']):
                return symbol_extractor.Sector.HEALTHCARE
            
            # Energy sector patterns
            if any(pattern in symbol_upper for pattern in ['OIL', 'GAS', 'ENERGY', 'POWER']):
                return symbol_extractor.Sector.ENERGY
            
            # Consumer sector patterns
            if any(pattern in symbol_upper for pattern in ['FOOD', 'RETAIL', 'CONS', 'SHOP']):
                return symbol_extractor.Sector.CONSUMER
            
            # Default to technology for unknown symbols (many new companies are tech)
            return symbol_extractor.Sector.TECHNOLOGY
            
        except Exception as e:
            logger.warning(f"Could not determine sector for {symbol}: {e}")
            return symbol_extractor.Sector.TECHNOLOGY
    
    async def force_update(self):
        """Force an immediate symbol update"""
        logger.info("Forcing immediate symbol update")
        await self._perform_update()
    
    def get_update_status(self) -> Dict[str, Any]:
        """Get the current status of the symbol updater service"""
        return {
            'is_running': self.is_running,
            'last_update': self.last_update.isoformat(),
            'next_update': (self.last_update + self.update_interval).isoformat(),
            'update_interval_hours': self.update_interval.total_seconds() / 3600,
            'update_history': self.update_history[-5:],  # Last 5 updates
            'total_updates': len(self.update_history)
        }
    
    async def health_check(self) -> Dict[str, Any]:
        """Health check for the symbol updater service"""
        try:
            return {
                'status': 'healthy',
                'service': 'Symbol Updater',
                'is_running': self.is_running,
                'last_update': self.last_update.isoformat(),
                'symbol_count': len(symbol_extractor.all_valid_symbols),
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            return {
                'status': 'unhealthy',
                'service': 'Symbol Updater',
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            }

# Global instance
symbol_updater_service = SymbolUpdaterService()

# Background task functions for FastAPI
async def start_symbol_updater_background():
    """Start symbol updater in background"""
    try:
        await symbol_updater_service.start_scheduled_updates()
    except Exception as e:
        logger.error(f"Background symbol updater failed: {e}")

def start_symbol_updater_task(background_tasks: BackgroundTasks):
    """Add symbol updater to FastAPI background tasks"""
    background_tasks.add_task(start_symbol_updater_background)
