import re
import logging
import asyncio
from typing import List, Dict, Set, Optional, Any, Tuple
from dataclasses import dataclass
from enum import Enum
from datetime import datetime, timedelta
from functools import lru_cache

logger = logging.getLogger(__name__)

class Sector(Enum):
    """Stock market sectors"""
    TECHNOLOGY = "technology"
    FINANCE = "finance"
    HEALTHCARE = "healthcare"
    ENERGY = "energy"
    CONSUMER = "consumer"
    INDUSTRIAL = "industrial"
    MATERIALS = "materials"
    UTILITIES = "utilities"
    REAL_ESTATE = "real_estate"
    COMMUNICATION = "communication"

@dataclass
class SymbolInfo:
    """Information about a stock symbol"""
    symbol: str
    company_name: str
    sector: Sector
    exchange: str
    is_etf: bool = False
    is_index: bool = False

class EnhancedSymbolExtractor:
    """Enhanced stock symbol extraction with multi-layer filtering and performance optimization"""
    
    def __init__(self):
        # Performance optimization: Pre-compiled regex patterns
        # Enhanced pattern for symbol extraction (handles dollar signs, alphabetic and numeric symbols)
        self._symbol_pattern = re.compile(r'\$([A-Z]{1,5}|\d{4,6})\b|\b([A-Z]{1,5}|\d{4,6})\b')
        self._word_boundary_pattern = re.compile(r'\b\w+\b')
        
        # Symbol validation cache with TTL
        self.SYMBOL_CACHE: Dict[str, Tuple[bool, datetime]] = {}
        self.CACHE_TTL = timedelta(hours=24)
        
        # Comprehensive exclusion lists for multi-layer filtering
        self.COMMON_WORDS = {
            'BUY', 'SELL', 'HOLD', 'WHAT', 'WHEN', 'WHERE', 'WHY', 'HOW',
            'GOOD', 'BAD', 'BEST', 'WORST', 'NEW', 'OLD', 'BIG', 'SMALL',
            'IS', 'ARE', 'WAS', 'WERE', 'BEEN', 'BEING', 'HAVE', 'HAS', 'HAD',
            'VS', 'VERSUS', 'COMPARE', 'COMPARISON', 'ANALYSIS', 'OUTLOOK',
            'ETF', 'STOCK', 'SHARES', 'INVESTMENT', 'PORTFOLIO', 'MARKET',
            'NO', 'YES', 'NOT', 'HERE', 'THERE', 'THIS', 'THAT', 'THESE', 'THOSE',
            'CASE', 'WITH', 'FROM', 'INTO', 'UPON', 'WITHIN', 'WITHOUT',
            'ABOUT', 'ABOVE', 'BELOW', 'BEFORE', 'AFTER', 'DURING', 'SINCE',
            'LOOKING', 'PERFORMANCE', 'PRICE', 'VALUE', 'GROWTH', 'INCOME',
            'THE', 'AND', 'OR', 'FOR', 'YOU', 'YOUR', 'THEY', 'THEIR', 'MY', 'ME',
            'CAN', 'WILL', 'SHOULD', 'WOULD', 'COULD', 'MIGHT', 'MAY', 'MUST',
            'IT', 'TO', 'IN', 'ON', 'AT', 'BY', 'OF', 'FOR', 'ABOUT', 'AGAINST',
            'BETWEEN', 'AMONG', 'THROUGH', 'DURING', 'BEFORE', 'AFTER', 'SINCE',
            'UNTIL', 'WHILE', 'ALTHOUGH', 'BECAUSE', 'UNLESS', 'IF', 'WHEN',
            # Additional common words that are not stock symbols
            'TREND', 'TRENDS', 'TRENDING', 'NOW', 'THEN', 'LATER', 'SOON',
            'TODAY', 'TOMORROW', 'YESTERDAY', 'WEEK', 'MONTH', 'YEAR',
            'TIME', 'TIMES', 'MOMENT', 'PERIOD', 'DURATION', 'LENGTH',
            'SIZE', 'AMOUNT', 'QUANTITY', 'NUMBER', 'COUNT', 'TOTAL',
            'SUM', 'AVERAGE', 'MEAN', 'MEDIAN', 'MODE', 'RANGE', 'LIMIT',
            'BOUND', 'BOUNDARY', 'EDGE', 'SIDE', 'PART', 'SECTION',
            'AREA', 'REGION', 'ZONE', 'LOCATION', 'PLACE', 'SPOT',
            'POINT', 'LINE', 'CIRCLE', 'SQUARE', 'TRIANGLE', 'SHAPE',
            'FORM', 'STYLE', 'TYPE', 'KIND', 'SORT', 'VARIETY', 'CLASS',
            'CATEGORY', 'GROUP', 'TEAM', 'SQUAD', 'CREW', 'STAFF',
            'WORK', 'JOB', 'TASK', 'DUTY', 'RESPONSIBILITY', 'ROLE',
            'FUNCTION', 'PURPOSE', 'GOAL', 'OBJECTIVE', 'TARGET', 'AIM',
            'PLAN', 'STRATEGY', 'METHOD', 'APPROACH', 'WAY', 'MEANS',
            'TOOL', 'INSTRUMENT', 'DEVICE', 'MACHINE', 'EQUIPMENT',
            'SYSTEM', 'PROCESS', 'PROCEDURE', 'STEP', 'STAGE', 'PHASE',
            'LEVEL', 'DEGREE', 'EXTENT', 'SCOPE', 'RANGE', 'SPAN',
            'DISTANCE', 'LENGTH', 'WIDTH', 'HEIGHT', 'DEPTH', 'VOLUME',
            'WEIGHT', 'MASS', 'FORCE', 'ENERGY', 'POWER', 'STRENGTH',
            'SPEED', 'VELOCITY', 'ACCELERATION', 'DIRECTION', 'PATH',
            'ROUTE', 'WAY', 'ROAD', 'STREET', 'AVENUE', 'BOULEVARD',
            'CITY', 'TOWN', 'VILLAGE', 'STATE', 'PROVINCE', 'COUNTRY',
            'NATION', 'WORLD', 'EARTH', 'PLANET', 'STAR', 'SUN', 'MOON',
            'SKY', 'AIR', 'WATER', 'FIRE', 'EARTH', 'METAL', 'WOOD',
            'STONE', 'GLASS', 'PLASTIC', 'PAPER', 'CLOTH', 'LEATHER',
            'COLOR', 'COLOUR', 'RED', 'BLUE', 'GREEN', 'YELLOW', 'BLACK',
            'WHITE', 'GRAY', 'GREY', 'BROWN', 'PINK', 'PURPLE', 'ORANGE',
            'LIGHT', 'DARK', 'BRIGHT', 'DULL', 'SHINY', 'ROUGH', 'SMOOTH',
            'HARD', 'SOFT', 'WARM', 'COLD', 'HOT', 'COOL', 'FRESH',
            'OLD', 'NEW', 'YOUNG', 'ANCIENT', 'MODERN', 'CURRENT',
            'FUTURE', 'PAST', 'PRESENT', 'HISTORY', 'TRADITION', 'CULTURE',
            'LANGUAGE', 'SPEECH', 'TALK', 'CONVERSATION', 'DISCUSSION',
            'DEBATE', 'ARGUMENT', 'DISAGREEMENT', 'AGREEMENT', 'CONSENT',
            'OPINION', 'VIEW', 'PERSPECTIVE', 'ATTITUDE', 'FEELING',
            'EMOTION', 'MOOD', 'SPIRIT', 'SOUL', 'MIND', 'BRAIN',
            'THOUGHT', 'IDEA', 'CONCEPT', 'NOTION', 'BELIEF', 'FAITH',
            'TRUST', 'HOPE', 'LOVE', 'HATE', 'FEAR', 'ANGER', 'JOY',
            'SADNESS', 'HAPPINESS', 'SORROW', 'GRIEF', 'PAIN', 'PLEASURE',
            'COMFORT', 'DISCOMFORT', 'EASE', 'DIFFICULTY', 'SIMPLICITY',
            'COMPLEXITY', 'CLARITY', 'CONFUSION', 'UNDERSTANDING', 'KNOWLEDGE',
            'WISDOM', 'INTELLIGENCE', 'SMART', 'CLEVER', 'BRILLIANT',
            'STUPID', 'FOOLISH', 'IGNORANT', 'EDUCATED', 'LEARNED',
            'EXPERIENCED', 'SKILLED', 'TALENTED', 'GIFTED', 'NATURAL',
            'ARTIFICIAL', 'REAL', 'FAKE', 'TRUE', 'FALSE', 'CORRECT',
            'WRONG', 'RIGHT', 'LEFT', 'UP', 'DOWN', 'FORWARD', 'BACKWARD',
            'INSIDE', 'OUTSIDE', 'ABOVE', 'BELOW', 'OVER', 'UNDER',
            'BEFORE', 'AFTER', 'DURING', 'WHILE', 'UNTIL', 'SINCE',
            'BECAUSE', 'ALTHOUGH', 'UNLESS', 'IF', 'WHEN', 'WHERE',
            'WHY', 'HOW', 'WHAT', 'WHO', 'WHICH', 'WHOSE', 'WHOM'
        }
        
        # Special cases: Sector terms that should not be treated as symbols
        self.SECTOR_KEYWORDS = {
            'TECH', 'FINANCE', 'HEALTH', 'ENERGY', 'ETF', 'FUND', 'INDEX',
            'SECTOR', 'INDUSTRY', 'MARKET', 'STOCKS', 'SHARES', 'BONDS',
            'COMMODITIES', 'CURRENCIES', 'DERIVATIVES', 'OPTIONS', 'FUTURES',
            'REITS', 'MUTUAL', 'HEDGE', 'PRIVATE', 'VENTURE', 'ANGEL'
        }
        
        # Futures and derivatives symbols that should be filtered out
        self.FUTURES_SYMBOLS = {
            'ES', 'NQ', 'YM', 'RTY', 'CL', 'GC', 'SI', 'HG', 'ZC', 'ZS',
            'ZW', 'LE', 'HE', 'GF', 'SF', 'CC', 'KC', 'CT', 'SB', 'DX'
        }
        
        # Special cases: Words ending with X (common false positives)
        self.X_ENDING_WORDS = {
            'TAX', 'BOX', 'FIX', 'MIX', 'SIX', 'LAX', 'PAX', 'RAX', 'SAX',
            'WAX', 'ZAX', 'FAX', 'MAX', 'MIN', 'PIN', 'TIN', 'WIN', 'BIN',
            'DIN', 'FIN', 'GIN', 'HIN', 'JIN', 'KIN', 'LIN', 'NIN', 'QIN',
            'RIN', 'SIN', 'VIN', 'YIN', 'ZIN'
        }
        
        # Valid 2-letter symbols (whitelist approach for better accuracy)
        self.VALID_TWO_LETTER_SYMBOLS = {
            'NV', 'TS', 'PL', 'SQ', 'UP', 'OK', 'BY', 'AT', 'ON', 'IN', 'TO',
            'GO', 'DO', 'IT', 'AS', 'IF', 'OF', 'SO', 'AM', 'PM', 'TV', 'PC',
            'HP', 'GM', 'GE', 'AT', 'UK', 'EU', 'JP', 'CN', 'RU', 'BR',
            'CA', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'SE', 'NO', 'DK', 'FI'
        }
        
        # Comprehensive sector-based symbol mappings
        self.sector_symbols: Dict[Sector, Set[str]] = {
            Sector.TECHNOLOGY: {
                'NVDA', 'AAPL', 'MSFT', 'GOOGL', 'META', 'AMZN', 'TSLA', 'AMD', 'INTC', 'QCOM',
                'BLSH', 'CRM', 'ADBE', 'ORCL', 'CSCO', 'IBM', 'HPQ', 'DELL', 'VMW', 'SNOW'
            },
            Sector.FINANCE: {
                'JPM', 'BAC', 'WFC', 'GS', 'MS', 'C', 'USB', 'PNC', 'TFC', 'COF',
                'AXP', 'BLK', 'SCHW', 'TROW', 'BK', 'STT', 'NTRS', 'BEN', 'IVZ', 'AMG'
            },
            Sector.HEALTHCARE: {
                'JNJ', 'PFE', 'UNH', 'ABBV', 'TMO', 'ABT', 'DHR', 'LLY', 'BMY', 'AMGN',
                'GILD', 'CVS', 'CI', 'ANTM', 'HUM', 'CNC', 'WBA', 'MCK', 'ABC', 'CAH'
            },
            Sector.ENERGY: {
                'XOM', 'CVX', 'COP', 'EOG', 'SLB', 'PSX', 'VLO', 'MPC', 'OXY', 'HAL',
                'BKR', 'KMI', 'WMB', 'OKE', 'ET', 'ENB', 'TRP', 'PPL', 'DUK', 'SO'
            },
            Sector.CONSUMER: {
                'PG', 'KO', 'PEP', 'WMT', 'HD', 'MCD', 'SBUX', 'NKE', 'DIS', 'CMCSA',
                'T', 'VZ', 'TMUS', 'CHTR', 'CME', 'ICE', 'SPGI', 'MCO', 'FIS', 'FISV'
            },
            Sector.INDUSTRIAL: {
                'BA', 'CAT', 'MMM', 'GE', 'HON', 'UPS', 'FDX', 'RTX', 'LMT', 'NOC',
                'GD', 'EMR', 'ETN', 'ITW', 'PH', 'DOV', 'XYL', 'FTV', 'AME', 'DHR'
            },
            Sector.MATERIALS: {
                'LIN', 'APD', 'ECL', 'APTV', 'BLL', 'AVY', 'WRK', 'IP', 'PKG', 'SEE',
                'ALB', 'FCX', 'NEM', 'NUE', 'X', 'CLF', 'VALE', 'RIO', 'BHP', 'GLNCY'
            },
            Sector.UTILITIES: {
                'NEE', 'DUK', 'SO', 'D', 'AEP', 'SRE', 'XEL', 'WEC', 'DTE', 'CMS',
                'EIX', 'PEG', 'AEE', 'EVRG', 'LNT', 'NI'
            },
            Sector.REAL_ESTATE: {
                'AMT', 'PLD', 'CCI', 'EQIX', 'DLR', 'PSA', 'SPG', 'O', 'EQR', 'AVB',
                'MAA', 'ESS', 'UDR', 'CPT', 'REG', 'KIM', 'FRT', 'BRX', 'BXP', 'VNO'
            },
            Sector.COMMUNICATION: {
                'GOOGL', 'META', 'NFLX', 'DIS', 'CMCSA', 'T', 'VZ', 'TMUS', 'CHTR',
                'PARA', 'FOX', 'NWSA', 'LUMN', 'CTL', 'IRDM', 'LBRDK', 'LSXMK'
            }
        }
        
        # ETF and Index symbols
        self.etf_symbols: Set[str] = {
            'SPY', 'QQQ', 'VTI', 'VOO', 'VEA', 'VWO', 'AGG', 'BND', 'GLD', 'SLV',
            'ARKK', 'ARKW', 'ARKF', 'ARKG', 'ARKQ', 'ARKX', 'TQQQ', 'SQQQ', 'UVXY',
            'VIXY', 'XLE', 'XLF', 'XLK', 'XLV', 'XLI', 'XLP', 'XLU', 'XLB', 'XLC'
        }
        
        # Common company name to symbol mappings
        self.company_mappings: Dict[str, str] = {
            'tesla': 'TSLA', 'apple': 'AAPL', 'google': 'GOOGL', 'microsoft': 'MSFT',
            'nvidia': 'NVDA', 'amazon': 'AMZN', 'meta': 'META', 'facebook': 'META',
            'berkshire': 'BRK.B', 'jpmorgan': 'JPM', 'johnson': 'JNJ',
            'blueshield': 'BLSH', 'blue shield': 'BLSH', 'amd': 'AMD', 'intel': 'INTC',
            'qualcomm': 'QCOM', 'salesforce': 'CRM', 'adobe': 'ADBE', 'oracle': 'ORCL',
            'cisco': 'CSCO', 'ibm': 'IBM', 'hp': 'HPQ', 'dell': 'DELL', 'vmware': 'VMW',
            'snowflake': 'SNOW'
        }
        
        # Build reverse lookup for quick validation
        self.all_valid_symbols: Set[str] = set()
        for sector_symbols in self.sector_symbols.values():
            self.all_valid_symbols.update(sector_symbols)
        self.all_valid_symbols.update(self.etf_symbols)
        # Add special symbols like BRK.B
        self.all_valid_symbols.add('BRK.B')
        self.all_valid_symbols.add('BRK')  # Add BRK without suffix
        # Add valid 2-letter symbols
        self.all_valid_symbols.update(self.VALID_TWO_LETTER_SYMBOLS)
        
        # Add international symbols
        international_symbols = {'9988', '0700', 'BABA', 'JD', 'NIO', 'XPENG', 'LI', 'BYD', '600000'}
        self.all_valid_symbols.update(international_symbols)
        
        # Add Canadian bank symbols
        canadian_symbols = {'RY', 'TD', 'BMO', 'BNS', 'CM', 'NA'}
        self.all_valid_symbols.update(canadian_symbols)
        
        # User feedback overrides
        self.user_validated_symbols: Set[str] = set()  # Symbols marked as valid by user
        self.user_invalidated_symbols: Set[str] = set()  # Symbols marked as invalid by user
    
    def mark_symbol_as_valid(self, symbol: str):
        """Mark a symbol as valid based on user feedback"""
        try:
            symbol_upper = symbol.upper()
            self.user_validated_symbols.add(symbol_upper)
            # Remove from invalidated if it was there
            self.user_invalidated_symbols.discard(symbol_upper)
            # Remove from common words if it was there
            self.COMMON_WORDS.discard(symbol_upper)
            logger.info(f"User marked {symbol_upper} as valid symbol")
        except Exception as e:
            logger.error(f"Failed to mark {symbol} as valid: {e}")
    
    def mark_symbol_as_invalid(self, symbol: str):
        """Mark a symbol as invalid based on user feedback"""
        try:
            symbol_upper = symbol.upper()
            self.user_invalidated_symbols.add(symbol_upper)
            # Remove from validated if it was there
            self.user_validated_symbols.discard(symbol_upper)
            # Add to common words to filter it out
            self.COMMON_WORDS.add(symbol_upper)
            logger.info(f"User marked {symbol_upper} as invalid symbol")
        except Exception as e:
            logger.error(f"Failed to mark {symbol} as invalid: {e}")
    
    async def validate_symbol(self, symbol: str) -> bool:
        """Enhanced validation with special cases"""
        try:
            # Convert to uppercase and remove exchange suffixes
            clean_symbol = symbol.upper().split('.')[0]
            
            # Special cases
            SPECIAL_VALID = {
                'BRK': ['BRK.A', 'BRK.B'],
                '9988': ['9988.HK']
            }
            
            # Check if any variant is valid
            for base, variants in SPECIAL_VALID.items():
                if symbol in variants or clean_symbol == base:
                    # For now, return True if base symbol is in our known valid symbols
                    # In production, this would call market_api.validate(base)
                    return base in self.all_valid_symbols
            
            # Standard validation - check if symbol is in our known valid symbols
            # In production, this would call market_api.validate(clean_symbol)
            return clean_symbol in self.all_valid_symbols
            
        except Exception as e:
            logger.error(f"Symbol validation failed for {symbol}: {e}")
            return False
    
    async def extract_symbols(self, text: str) -> List[str]:
        """
        Multi-layer symbol extraction with performance optimization:
        
        Layer 1: Raw Input → Regex Match
        Layer 2: Common Word Filter
        Layer 3: Positional Analysis
        Layer 4: Market Validation
        """
        try:
            start_time = datetime.now()
            logger.info(f"Starting multi-layer symbol extraction for: {text}")
            
            # Layer 1: Raw Input → Regex Match
            raw_symbols = self._find_potential_symbols(text)
            logger.debug(f"Layer 1 (Regex): Found {len(raw_symbols)} potential symbols")
            
            # Layer 2: Common Word Filter
            filtered_symbols = self._apply_common_word_filter(raw_symbols, text)
            logger.debug(f"Layer 2 (Common Words): Filtered to {len(filtered_symbols)} symbols")
            
            # Layer 3: Positional Analysis
            position_validated = self._apply_positional_analysis(filtered_symbols, text)
            logger.debug(f"Layer 3 (Positional): Validated {len(position_validated)} symbols")
            
            # Layer 4: Special Cases Handling
            special_cases_filtered = self._handle_special_cases(position_validated, text)
            logger.debug(f"Layer 4 (Special Cases): Filtered to {len(special_cases_filtered)} symbols")
            
            # Layer 5: Company Name Extraction
            company_symbols = self._extract_company_mentions(text)
            special_cases_filtered.extend(company_symbols)
            logger.debug(f"Layer 5 (Company Names): Added {len(company_symbols)} company symbols")
            
            # Layer 6: Final Validation and Deduplication
            final_symbols = list(set(special_cases_filtered))
            
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            logger.info(f"Symbol extraction completed in {processing_time:.2f}ms. Found: {final_symbols}")
            
            return final_symbols
            
        except Exception as e:
            logger.error(f"Error in multi-layer symbol extraction: {e}")
            return []
    
    async def extract_stock_symbols(self, text: str) -> List[str]:
        """Enhanced stock symbol extraction with additional validation layers"""
        try:
            # Get raw candidates using existing pipeline
            candidates = await self.extract_symbols(text)
            
            # Validate each candidate with enhanced filtering
            valid_symbols = []
            for symbol in candidates:
                # Skip common exchange suffixes and country codes
                if symbol in ['HK', 'SS', 'TO', 'CA', 'US', 'UK', 'EU', 'JP', 'CN', 'RU', 'BR', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'SE', 'NO', 'DK', 'FI']:
                    continue
                
                if (len(symbol) >= 2 and  # Minimum symbol length
                    symbol not in self.COMMON_WORDS and
                    not symbol.startswith(('^', 'XX')) and  # Filter indices
                    not symbol.endswith(('=F', '-USD'))):   # Filter futures/crypto
                    
                    # Use enhanced validation
                    if await self.validate_symbol(symbol):
                        # Return base symbol (remove suffixes)
                        base_symbol = symbol.split('.')[0]
                        valid_symbols.append(base_symbol)
            
            # Remove duplicates while preserving order
            seen = set()
            unique_symbols = []
            for symbol in valid_symbols:
                if symbol not in seen:
                    seen.add(symbol)
                    unique_symbols.append(symbol)
            
            logger.info(f"Enhanced extraction completed. Found {len(unique_symbols)} valid symbols: {unique_symbols}")
            return unique_symbols
            
        except Exception as e:
            logger.error(f"Enhanced stock symbol extraction failed: {e}")
            return []
    
    def _find_potential_symbols(self, text: str) -> List[str]:
        """Layer 1: Find potential symbols using enhanced regex pattern with multiple groups"""
        try:
            # Use enhanced pattern with multiple capture groups
            matches = self._symbol_pattern.findall(text.upper())
            symbols = []
            
            for match in matches:
                if isinstance(match, tuple):
                    # Handle multiple capture groups
                    for group in match:
                        if group:  # Non-empty group
                            symbols.append(group)
                else:
                    # Single match
                    if match:
                        symbols.append(match)
            
            return symbols
        except Exception as e:
            logger.error(f"Enhanced regex pattern matching failed: {e}")
            return []
    
    def _clean_symbol(self, symbol: str) -> str:
        """Clean up extracted symbol by removing common suffixes and prefixes"""
        try:
            # Remove common exchange suffixes
            if ':' in symbol:
                symbol = symbol.split(':')[0]
            
            # Remove common currency suffixes
            if '-' in symbol:
                symbol = symbol.split('-')[0]
            
            # Remove common country suffixes (like .TO, .CA, etc.)
            if '.' in symbol and len(symbol.split('.')[-1]) <= 3:
                symbol = symbol.split('.')[0]
            
            # Ensure the cleaned symbol is valid length
            if 1 <= len(symbol) <= 5:
                return symbol
            
            return ""
        except Exception as e:
            logger.error(f"Symbol cleaning failed for {symbol}: {e}")
            return symbol
    
    def _apply_common_word_filter(self, symbols: List[str], text: str) -> List[str]:
        """Layer 2: Filter out common words and sector terms"""
        try:
            filtered = []
            text_upper = text.upper()
            
            for symbol in symbols:
                # Check user feedback first (highest priority)
                if symbol in self.user_invalidated_symbols:
                    logger.debug(f"Filtered out user-invalidated symbol: {symbol}")
                    continue
                
                # User-validated symbols should always pass through
                if symbol in self.user_validated_symbols:
                    logger.debug(f"User-validated symbol passed through: {symbol}")
                    filtered.append(symbol)
                    continue
                
                # Check if symbol is in common words
                if symbol in self.COMMON_WORDS:
                    logger.debug(f"Filtered out common word: {symbol}")
                    continue
                
                # Check if symbol is in sector keywords
                if symbol in self.SECTOR_KEYWORDS:
                    logger.debug(f"Filtered out sector keyword: {symbol}")
                    continue
                
                # Check if symbol is in X-ending words (common false positives)
                if symbol in self.X_ENDING_WORDS:
                    logger.debug(f"Filtered out X-ending word: {symbol}")
                    continue
                
                # Check if symbol is in futures symbols (should be filtered out)
                if symbol in self.FUTURES_SYMBOLS:
                    logger.debug(f"Filtered out futures symbol: {symbol}")
                    continue
                
                filtered.append(symbol)
            
            return filtered
        except Exception as e:
            logger.error(f"Common word filtering failed: {e}")
            return symbols
    
    def _apply_positional_analysis(self, symbols: List[str], text: str) -> List[str]:
        """Layer 3: Analyze symbol positions and context"""
        try:
            position_validated = []
            text_upper = text.upper()
            
            for symbol in symbols:
                # Check if symbol appears in a valid context
                if self._is_valid_in_context(symbol, text_upper):
                    position_validated.append(symbol)
                else:
                    logger.debug(f"Positional analysis failed for: {symbol}")
            
            return position_validated
        except Exception as e:
            logger.error(f"Positional analysis failed: {e}")
            return symbols
    
    def _is_valid_in_context(self, symbol: str, text: str) -> bool:
        """Check if symbol appears in a valid investment context"""
        try:
            # If symbol is in our known valid symbols, be more lenient
            if symbol in self.all_valid_symbols:
                # For known symbols, just check word boundaries
                symbol_pos = text.find(symbol)
                if symbol_pos == -1:
                    return False
                
                # Check if symbol is not part of a larger word
                before_char = text[symbol_pos - 1] if symbol_pos > 0 else ' '
                after_char = text[symbol_pos + len(symbol)] if symbol_pos + len(symbol) < len(text) else ' '
                
                is_word_boundary = not (before_char.isalnum() or after_char.isalnum())
                return is_word_boundary
            
            # For unknown symbols, apply stricter context validation
            # Look for investment-related words near the symbol
            investment_keywords = [
                'STOCK', 'SHARE', 'BUY', 'SELL', 'HOLD', 'INVEST', 'PRICE',
                'MARKET', 'TRADING', 'PORTFOLIO', 'ANALYSIS', 'COMPANY',
                'CORP', 'INC', 'LLC', 'LTD', 'CO', 'GROUP'
            ]
            
            # Find symbol position in text
            symbol_pos = text.find(symbol)
            if symbol_pos == -1:
                return False
            
            # Check surrounding context (50 characters before and after)
            start = max(0, symbol_pos - 50)
            end = min(len(text), symbol_pos + len(symbol) + 50)
            context = text[start:end]
            
            # Check if any investment keywords are nearby
            has_investment_context = any(keyword in context for keyword in investment_keywords)
            
            # Additional validation: check if symbol is not part of a larger word
            before_char = text[symbol_pos - 1] if symbol_pos > 0 else ' '
            after_char = text[symbol_pos + len(symbol)] if symbol_pos + len(symbol) < len(text) else ' '
            
            is_word_boundary = not (before_char.isalnum() or after_char.isalnum())
            
            return has_investment_context and is_word_boundary
            
        except Exception as e:
            logger.error(f"Context validation failed for {symbol}: {e}")
            return False
    
    def _handle_special_cases(self, symbols: List[str], text: str) -> List[str]:
        """Layer 4: Handle special cases and edge conditions"""
        try:
            special_cases_filtered = []
            
            for symbol in symbols:
                # Handle 2-letter symbols (most are invalid)
                if len(symbol) == 2:
                    if symbol in self.VALID_TWO_LETTER_SYMBOLS:
                        special_cases_filtered.append(symbol)
                        logger.debug(f"Valid 2-letter symbol: {symbol}")
                    else:
                        logger.debug(f"Filtered out invalid 2-letter symbol: {symbol}")
                        continue
                
                # Handle symbols with dots (like BRK.B)
                elif '.' in symbol:
                    if symbol in self.all_valid_symbols:
                        special_cases_filtered.append(symbol)
                        logger.debug(f"Valid dotted symbol: {symbol}")
                    else:
                        logger.debug(f"Filtered out invalid dotted symbol: {symbol}")
                        continue
                
                # Handle 3-5 letter symbols (most common case)
                elif 3 <= len(symbol) <= 5:
                    # Additional validation for 3-letter symbols
                    if len(symbol) == 3:
                        # Check if it's a common 3-letter word
                        if symbol in ['THE', 'AND', 'FOR', 'ARE', 'BUT', 'NOT', 'YOU', 'ALL', 'CAN', 'HER', 'WAS', 'ONE', 'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS', 'HOW', 'MAN', 'NEW', 'NOW', 'OLD', 'SEE', 'TWO', 'WAY', 'WHO', 'BOY', 'DID', 'ITS', 'LET', 'PUT', 'SAY', 'SHE', 'TOO', 'USE']:
                            logger.debug(f"Filtered out common 3-letter word: {symbol}")
                            continue
                    
                    special_cases_filtered.append(symbol)
                    logger.debug(f"Valid {len(symbol)}-letter symbol: {symbol}")
                
                else:
                    logger.debug(f"Filtered out symbol with unusual length: {symbol}")
            
            return special_cases_filtered
            
        except Exception as e:
            logger.error(f"Special cases handling failed: {e}")
            return symbols
    
    def _extract_company_mentions(self, text: str) -> List[str]:
        """Layer 5: Extract symbols from company name mentions"""
        try:
            company_symbols = []
            text_lower = text.lower()
            
            for company_name, symbol in self.company_mappings.items():
                if company_name in text_lower:
                    company_symbols.append(symbol)
                    logger.debug(f"Extracted symbol {symbol} from company name: {company_name}")
            
            return company_symbols
        except Exception as e:
            logger.error(f"Company name extraction failed: {e}")
            return []
    
    @lru_cache(maxsize=1000)
    def get_symbol_info(self, symbol: str) -> Optional[SymbolInfo]:
        """Get detailed information about a symbol (cached for performance)"""
        try:
            symbol_upper = symbol.upper()
            
            # Check sector symbols
            for sector, symbols in self.sector_symbols.items():
                if symbol_upper in symbols:
                    return SymbolInfo(
                        symbol=symbol_upper,
                        company_name=f"{symbol_upper} Company",  # Placeholder
                        sector=sector,
                        exchange="NYSE/NASDAQ",
                        is_etf=False,
                        is_index=False
                    )
            
            # Check ETF symbols
            if symbol_upper in self.etf_symbols:
                return SymbolInfo(
                    symbol=symbol_upper,
                    company_name=f"{symbol_upper} ETF",
                    sector=Sector.TECHNOLOGY,  # Default sector
                    exchange="NYSE/NASDAQ",
                    is_etf=True,
                    is_index=False
                )
            
            return None
            
        except Exception as e:
            logger.error(f"Failed to get symbol info for {symbol}: {e}")
            return None
    
    def get_sector_symbols(self, sector: Sector) -> List[str]:
        """Get all symbols for a given sector"""
        try:
            return list(self.sector_symbols.get(sector, set()))
        except Exception as e:
            logger.error(f"Failed to get sector symbols for {sector}: {e}")
            return []
    
    def search_symbols(self, query: str) -> List[str]:
        """Search for symbols matching a query"""
        try:
            query_upper = query.upper()
            matches = []
            
            for symbol in self.all_valid_symbols:
                if query_upper in symbol or symbol.startswith(query_upper):
                    matches.append(symbol)
            
            return matches[:10]  # Limit results
        except Exception as e:
            logger.error(f"Symbol search failed: {e}")
            return []
    
    def get_market_cap_category(self, symbol: str) -> str:
        """Get market cap category for a symbol (placeholder)"""
        try:
            # Placeholder implementation
            return "Large Cap"
        except Exception as e:
            logger.error(f"Market cap categorization failed for {symbol}: {e}")
            return "Unknown"
    
    async def get_valid_symbols(self, symbols: List[str]) -> List[str]:
        """Final validation layer: check symbols against known valid symbols"""
        try:
            valid_symbols = []
            
            for symbol in symbols:
                # Check cache first for performance
                if symbol in self.SYMBOL_CACHE:
                    is_valid, cache_time = self.SYMBOL_CACHE[symbol]
                    if datetime.now() - cache_time < self.CACHE_TTL:
                        if is_valid:
                            valid_symbols.append(symbol)
                        continue
                
                # Check against known valid symbols
                if symbol in self.all_valid_symbols:
                    self._cache_symbol_validity(symbol, True)
                    valid_symbols.append(symbol)
                else:
                    self._cache_symbol_validity(symbol, False)
            
            return valid_symbols
            
        except Exception as e:
            logger.error(f"Final validation failed: {e}")
            return symbols
    
    def is_valid_symbol(self, symbol: str) -> bool:
        """Check if a symbol is valid (synchronous version)"""
        try:
            # Check cache first
            if symbol in self.SYMBOL_CACHE:
                is_valid, cache_time = self.SYMBOL_CACHE[symbol]
                if datetime.now() - cache_time < self.CACHE_TTL:
                    return is_valid
            
            # Check against known patterns
            if self._is_known_invalid_pattern(symbol):
                self._cache_symbol_validity(symbol, False)
                return False
            
            # Check against known valid symbols
            is_valid = symbol in self.all_valid_symbols
            self._cache_symbol_validity(symbol, is_valid)
            return is_valid
            
        except Exception as e:
            logger.error(f"Symbol validation failed for {symbol}: {e}")
            return False
    
    def _is_known_invalid_pattern(self, symbol: str) -> bool:
        """Check for known invalid symbol patterns"""
        try:
            # Patterns that are almost never valid stock symbols
            invalid_patterns = [
                r'^\d+$',  # All numbers
                r'^[A-Z]{1}$',  # Single letter
                r'^[A-Z]{6,}$',  # Too long
                r'^[^A-Z]+$',  # No letters
                r'^[A-Z]*[0-9]+[A-Z]*$',  # Mixed with numbers (except BRK.B)
            ]
            
            for pattern in invalid_patterns:
                if re.match(pattern, symbol):
                    return True
            
            return False
            
        except Exception as e:
            logger.error(f"Invalid pattern check failed for {symbol}: {e}")
            return False
    
    def _validate_with_market_api(self, symbol: str) -> bool:
        """Placeholder for actual market API validation"""
        # In production, this would call Polygon, Finnhub, or other APIs
        # For now, return False to force fallback to known symbols
        return False
    
    def _cache_symbol_validity(self, symbol: str, is_valid: bool):
        """Cache symbol validation result with TTL"""
        try:
            self.SYMBOL_CACHE[symbol] = (is_valid, datetime.now())
            
            # Clean up expired cache entries (keep cache size manageable)
            if len(self.SYMBOL_CACHE) > 1000:
                current_time = datetime.now()
                expired_keys = [
                    key for key, (_, cache_time) in self.SYMBOL_CACHE.items()
                    if current_time - cache_time > self.CACHE_TTL
                ]
                for key in expired_keys:
                    del self.SYMBOL_CACHE[key]
                    
        except Exception as e:
            logger.error(f"Failed to cache symbol validity for {symbol}: {e}")
    
    def clear_symbol_cache(self):
        """Clear the symbol validation cache"""
        try:
            self.SYMBOL_CACHE.clear()
            logger.info("Symbol validation cache cleared")
        except Exception as e:
            logger.error(f"Failed to clear symbol cache: {e}")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache performance statistics"""
        try:
            current_time = datetime.now()
            valid_count = sum(1 for _, (is_valid, _) in self.SYMBOL_CACHE.items() if is_valid)
            invalid_count = len(self.SYMBOL_CACHE) - valid_count
            
            # Count expired entries
            expired_count = sum(
                1 for _, (_, cache_time) in self.SYMBOL_CACHE.items()
                if current_time - cache_time > self.CACHE_TTL
            )
            
            return {
                'total_cached': len(self.SYMBOL_CACHE),
                'valid_symbols': valid_count,
                'invalid_symbols': invalid_count,
                'expired_entries': expired_count,
                'cache_size_mb': len(str(self.SYMBOL_CACHE)) / (1024 * 1024),
                'cache_ttl_hours': self.CACHE_TTL.total_seconds() / 3600
            }
        except Exception as e:
            logger.error(f"Failed to get cache stats: {e}")
            return {}

# Global instance
symbol_extractor = EnhancedSymbolExtractor()
