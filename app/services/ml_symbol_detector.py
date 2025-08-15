import re
import logging
import random
import joblib
from typing import List, Set, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from pathlib import Path
import numpy as np

# ML and NLP imports
try:
    import spacy
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import classification_report, accuracy_score
    from pybloom_live import ScalableBloomFilter
    ML_AVAILABLE = True
except ImportError as e:
    logging.warning(f"ML dependencies not available: {e}")
    ML_AVAILABLE = False

from app.core.config import settings

logger = logging.getLogger(__name__)

# Common words that should not be treated as stock symbols
COMMON_WORDS = {
    'BUY', 'SELL', 'HOLD', 'WHAT', 'WHEN', 'WHERE', 'WHY', 'HOW',
    'GOOD', 'BAD', 'BEST', 'WORST', 'NEW', 'OLD', 'BIG', 'SMALL',
    'IS', 'ARE', 'WAS', 'WERE', 'BEEN', 'BEING', 'HAVE', 'HAS', 'HAD',
    'VS', 'VERSUS', 'COMPARE', 'COMPARISON', 'ANALYSIS', 'OUTLOOK',
    'ETF', 'STOCK', 'SHARES', 'INVESTMENT', 'PORTFOLIO', 'MARKET',
    'NO', 'YES', 'NOT', 'HERE', 'THERE', 'THIS', 'THAT', 'THESE', 'THOSE',
    'CASE', 'WITH', 'FROM', 'INTO', 'UPON', 'WITHIN', 'WITHOUT',
    'ABOUT', 'ABOVE', 'BELOW', 'BEFORE', 'AFTER', 'DURING', 'SINCE',
    'LOOKING', 'LOOK', 'PERFORMANCE', 'PRICE', 'VALUE', 'GROWTH', 'INCOME',
    'THE', 'AND', 'OR', 'FOR', 'YOU', 'YOUR', 'THEY', 'THEIR', 'MY', 'ME',
    'CAN', 'WILL', 'SHOULD', 'WOULD', 'COULD', 'MIGHT', 'MAY', 'MUST',
    'IT', 'TO', 'IN', 'ON', 'AT', 'BY', 'OF', 'FOR', 'ABOUT', 'AGAINST',
    'BETWEEN', 'AMONG', 'THROUGH', 'DURING', 'BEFORE', 'AFTER', 'SINCE',
    'UNTIL', 'WHILE', 'ALTHOUGH', 'BECAUSE', 'UNLESS', 'IF', 'WHEN',
    'GET', 'GOT', 'GETTING', 'MAKE', 'MADE', 'MAKING', 'TAKE', 'TOOK', 'TAKING',
    'SEE', 'SAW', 'SEEN', 'SAY', 'SAID', 'SAYING', 'GO', 'WENT', 'GONE', 'GOING',
    'COME', 'CAME', 'COMING', 'KNOW', 'KNEW', 'KNOWN', 'THINK', 'THOUGHT', 'THINKING',
    'FEEL', 'FELT', 'FEELING', 'FIND', 'FOUND', 'FINDING', 'GIVE', 'GAVE', 'GIVING',
    'TELL', 'TOLD', 'TELLING', 'ASK', 'ASKED', 'ASKING', 'WORK', 'WORKED', 'WORKING',
    'USE', 'USED', 'USING', 'TRY', 'TRIED', 'TRYING', 'CALL', 'CALLED', 'CALLING',
    'NEED', 'NEEDED', 'NEEDING', 'WANT', 'WANTED', 'WANTING', 'SHOW', 'SHOWED', 'SHOWING'
}

class MLSymbolDetector:
    """ML-powered symbol detection with multi-stage validation"""
    
    def __init__(self, model_dir: str = "models"):
        self.model_dir = Path(model_dir)
        self.model_dir.mkdir(exist_ok=True)
        
        # Initialize components
        self.nlp = None
        self.bloom = None
        self.ml_model = None
        self.vectorizer = None
        self.feature_extractor = None
        
        # Training data storage
        self.training_data: List[Tuple[str, int]] = []
        self.feedback_data: List[Tuple[str, int, datetime]] = []
        
        # Performance metrics
        self.metrics = {
            'total_predictions': 0,
            'correct_predictions': 0,
            'bloom_hits': 0,
            'ml_predictions': 0,
            'api_calls': 0
        }
        
        # Initialize ML components if available
        if ML_AVAILABLE:
            self._initialize_ml_components()
        else:
            logger.warning("ML components not available, falling back to rule-based detection")
    
    def _initialize_ml_components(self):
        """Initialize ML and NLP components"""
        try:
            # Load spaCy model
            try:
                self.nlp = spacy.load("en_core_web_lg")
                logger.info("Loaded spaCy model: en_core_web_lg")
            except OSError:
                # Try smaller model if large one not available
                try:
                    self.nlp = spacy.load("en_core_web_sm")
                    logger.info("Loaded spaCy model: en_core_web_sm")
                except OSError:
                    logger.warning("spaCy models not available, using basic NLP")
                    self.nlp = None
            
            # Initialize Bloom filter
            self.bloom = ScalableBloomFilter(
                initial_capacity=10000,
                error_rate=0.001,
                mode=ScalableBloomFilter.LARGE_SET_GROWTH
            )
            logger.info("Initialized Bloom filter")
            
            # Load or create ML model
            self._load_or_create_ml_model()
            
            # Initialize feature extractor
            self._initialize_feature_extractor()
            
        except Exception as e:
            logger.error(f"Failed to initialize ML components: {e}")
            self.nlp = None
            self.bloom = None
            self.ml_model = None
            self.vectorizer = None
    
    def _load_or_create_ml_model(self):
        """Load existing ML model or create a new one"""
        model_path = self.model_dir / "symbol_classifier.pkl"
        vectorizer_path = self.model_dir / "tfidf_vectorizer.pkl"
        
        try:
            if model_path.exists() and vectorizer_path.exists():
                self.ml_model = joblib.load(model_path)
                self.vectorizer = joblib.load(vectorizer_path)
                logger.info("Loaded existing ML model and vectorizer")
            else:
                self._train_initial_model()
                logger.info("Created and trained new ML model")
        except Exception as e:
            logger.error(f"Failed to load ML model: {e}")
            self._train_initial_model()
    
    def _train_initial_model(self):
        """Bootstrap ML model with known examples"""
        try:
            # Training data: known valid and invalid symbols
            X = [
                # Valid symbols
                "NVDA", "AAPL", "GOOGL", "MSFT", "TSLA", "META", "AMZN", "BLSH",
                "AMD", "INTC", "QCOM", "CRM", "ADBE", "ORCL", "CSCO", "IBM",
                "JPM", "BAC", "WFC", "GS", "MS", "JNJ", "PFE", "UNH", "ABBV",
                "SPY", "QQQ", "VTI", "VOO", "ARKK", "TQQQ", "BRK.B",
                # Invalid symbols (common words)
                "BUY", "SELL", "HOLD", "WHAT", "WHEN", "WHERE", "WHY", "HOW",
                "GOOD", "BAD", "BEST", "WORST", "NEW", "OLD", "BIG", "SMALL",
                "IS", "ARE", "WAS", "WERE", "BEEN", "BEING", "HAVE", "HAS",
                "VS", "VERSUS", "COMPARE", "COMPARISON", "ANALYSIS", "OUTLOOK",
                "ETF", "STOCK", "SHARES", "INVESTMENT", "PORTFOLIO", "MARKET",
                "NO", "YES", "NOT", "HERE", "THERE", "THIS", "THAT", "THESE",
                "CASE", "WITH", "FROM", "INTO", "UPON", "WITHIN", "WITHOUT"
            ]
            
            y = [1] * 32 + [0] * 48  # 1=valid, 0=invalid
            
            # Create and train vectorizer
            self.vectorizer = TfidfVectorizer(
                analyzer='char',
                ngram_range=(1, 4),
                max_features=1000,
                min_df=1
            )
            X_vec = self.vectorizer.fit_transform(X)
            
            # Create and train classifier
            self.ml_model = RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=42,
                n_jobs=-1
            )
            self.ml_model.fit(X_vec, y)
            
            # Save models
            joblib.dump(self.ml_model, self.model_dir / "symbol_classifier.pkl")
            joblib.dump(self.vectorizer, self.model_dir / "tfidf_vectorizer.pkl")
            
            # Store training data
            self.training_data = list(zip(X, y))
            
            logger.info(f"Trained initial ML model with {len(X)} examples")
            
        except Exception as e:
            logger.error(f"Failed to train initial ML model: {e}")
            self.ml_model = None
            self.vectorizer = None
    
    def _initialize_feature_extractor(self):
        """Initialize feature extraction for symbols"""
        try:
            # Create feature extractor for symbol characteristics
            self.feature_extractor = TfidfVectorizer(
                analyzer='char',
                ngram_range=(1, 3),
                max_features=500
            )
            
            # Fit on sample data
            sample_symbols = ["NVDA", "AAPL", "GOOGL", "BUY", "SELL", "ETF"]
            self.feature_extractor.fit(sample_symbols)
            
        except Exception as e:
            logger.error(f"Failed to initialize feature extractor: {e}")
            self.feature_extractor = None
    
    def extract_symbols(self, text: str) -> List[str]:
        """Multi-stage symbol extraction with ML validation"""
        try:
            start_time = datetime.now()
            logger.info(f"Starting ML-powered symbol extraction for: {text}")
            
            # Stage 1: NLP entity detection
            candidates = self._extract_nlp_entities(text)
            logger.debug(f"Stage 1 (NLP): Found {len(candidates)} entity candidates")
            
            # Stage 2: Regex pattern matching
            regex_candidates = self._extract_regex_patterns(text)
            candidates.update(regex_candidates)
            logger.debug(f"Stage 2 (Regex): Total candidates: {len(candidates)}")
            
            # Stage 3: Multi-layer validation
            valid_symbols = []
            for symbol in candidates:
                if self._validate_symbol(symbol):
                    valid_symbols.append(symbol)
                    # Add to bloom filter for future fast lookups
                    if self.bloom:
                        self.bloom.add(symbol)
            
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            logger.info(f"ML symbol extraction completed in {processing_time:.2f}ms. Found: {valid_symbols}")
            
            return valid_symbols
            
        except Exception as e:
            logger.error(f"Error in ML symbol extraction: {e}")
            # Fallback to basic extraction
            return self._fallback_extraction(text)
    
    def _extract_nlp_entities(self, text: str) -> Set[str]:
        """Extract potential symbols using NLP entity recognition"""
        candidates = set()
        
        if not self.nlp:
            return candidates
        
        try:
            doc = self.nlp(text)
            
            # Look for organizations, products, and other named entities
            for ent in doc.ents:
                if ent.label_ in ["ORG", "PRODUCT", "GPE"]:  # Organization, Product, Geo-Political Entity
                    # Clean and validate entity text
                    entity_text = ent.text.upper().strip()
                    if self._looks_like_symbol(entity_text):
                        candidates.add(entity_text)
                        logger.debug(f"NLP entity detected: {entity_text} ({ent.label_})")
            
            # Also look for noun chunks that might be company names
            for chunk in doc.noun_chunks:
                chunk_text = chunk.text.upper().strip()
                if self._looks_like_symbol(chunk_text):
                    candidates.add(chunk_text)
                    logger.debug(f"NLP noun chunk detected: {chunk_text}")
                    
        except Exception as e:
            logger.error(f"NLP entity extraction failed: {e}")
        
        return candidates
    
    def _extract_regex_patterns(self, text: str) -> Set[str]:
        """Extract potential symbols using regex patterns"""
        candidates = set()
        
        try:
            # Pattern for stock symbols (2-5 letters, can include dots)
            symbol_pattern = r'\b([A-Z]{2,5}(?:\.[A-Z])?)\b'
            matches = re.findall(symbol_pattern, text.upper())
            
            for match in matches:
                if match and match not in COMMON_WORDS:
                    candidates.add(match)
                    logger.debug(f"Regex pattern matched: {match}")
            
        except Exception as e:
            logger.error(f"Regex pattern extraction failed: {e}")
        
        return candidates
    
    def _looks_like_symbol(self, text: str) -> bool:
        """Basic validation that text looks like a potential symbol"""
        if not text or len(text) < 2 or len(text) > 6:
            return False
        
        # Should be mostly uppercase letters and dots
        if not re.match(r'^[A-Z.]+$', text):
            return False
        
        # Should not be common words
        if text in COMMON_WORDS:
            return False
        
        return True
    
    def _validate_symbol(self, symbol: str) -> bool:
        """Five-layer validation pipeline"""
        try:
            self.metrics['total_predictions'] += 1
            
            # Layer 1: Bloom filter (fastest)
            if self.bloom and symbol in self.bloom:
                self.metrics['bloom_hits'] += 1
                logger.debug(f"Bloom filter hit for {symbol}")
                return True
            
            # Layer 2: Static denylist
            if symbol in COMMON_WORDS:
                logger.debug(f"Denied by static denylist: {symbol}")
                return False
            
            # Layer 3: ML prediction
            if self.ml_model and self.vectorizer:
                try:
                    X = self.vectorizer.transform([symbol])
                    prediction = self.ml_model.predict(X)[0]
                    confidence = self.ml_model.predict_proba(X)[0].max()
                    
                    self.metrics['ml_predictions'] += 1
                    
                    if prediction == 0:  # Invalid
                        logger.debug(f"ML model rejected {symbol} (confidence: {confidence:.2f})")
                        return False
                    
                    logger.debug(f"ML model accepted {symbol} (confidence: {confidence:.2f})")
                    
                except Exception as e:
                    logger.warning(f"ML prediction failed for {symbol}: {e}")
            
            # Layer 4: Pattern validation
            if not self._validate_symbol_pattern(symbol):
                logger.debug(f"Pattern validation failed for {symbol}")
                return False
            
            # Layer 5: Add to bloom filter if valid
            if self.bloom:
                self.bloom.add(symbol)
                logger.debug(f"Added {symbol} to bloom filter")
            
            return True
            
        except Exception as e:
            logger.error(f"Symbol validation failed for {symbol}: {e}")
            return False
    
    def _validate_symbol_pattern(self, symbol: str) -> bool:
        """Validate symbol using pattern rules"""
        try:
            # Length validation
            if len(symbol) < 2 or len(symbol) > 6:
                return False
            
            # Character validation
            if not re.match(r'^[A-Z.]+$', symbol):
                return False
            
            # Special case: dotted symbols (like BRK.B)
            if '.' in symbol:
                parts = symbol.split('.')
                if len(parts) != 2 or len(parts[0]) < 1 or len(parts[1]) < 1:
                    return False
            
            # 2-letter symbol validation (most are invalid)
            if len(symbol) == 2:
                # Whitelist approach for 2-letter symbols
                valid_two_letter = {'NV', 'TS', 'PL', 'SQ', 'UP', 'OK', 'BY', 'AT', 'ON', 'IN', 'TO',
                                   'GO', 'DO', 'IT', 'AS', 'IF', 'OF', 'SO', 'AM', 'PM', 'TV', 'PC',
                                   'HP', 'GM', 'GE', 'US', 'UK', 'EU', 'JP', 'CN', 'RU', 'BR', 'CA',
                                   'AU', 'DE', 'FR', 'ES', 'NL', 'SE', 'NO', 'DK', 'FI'}
                if symbol not in valid_two_letter:
                    return False
            
            return True
            
        except Exception as e:
            logger.error(f"Pattern validation failed for {symbol}: {e}")
            return False
    
    def learn_from_feedback(self, symbol: str, is_valid: bool, context: str = ""):
        """Online learning from user feedback"""
        try:
            if not self.ml_model or not self.vectorizer:
                logger.warning("ML model not available for learning")
                return
            
            # Store feedback data
            self.feedback_data.append((symbol, int(is_valid), datetime.now()))
            
            # Update ML model with new data
            X = self.vectorizer.transform([symbol])
            self.ml_model.partial_fit(X, [int(is_valid)], classes=[0, 1])
            
            # Store training data
            self.training_data.append((symbol, int(is_valid)))
            
            # Update bloom filter
            if self.bloom and is_valid:
                self.bloom.add(symbol)
            
            # Periodic retraining (5% chance)
            if random.random() < 0.05:
                self._retrain_model()
            
            logger.info(f"Learned from feedback: {symbol} -> {is_valid}")
            
        except Exception as e:
            logger.error(f"Failed to learn from feedback for {symbol}: {e}")
    
    def _retrain_model(self):
        """Retrain the ML model with accumulated data"""
        try:
            if len(self.training_data) < 10:
                logger.info("Insufficient training data for retraining")
                return
            
            logger.info(f"Retraining ML model with {len(self.training_data)} examples")
            
            # Prepare training data
            X, y = zip(*self.training_data)
            X_vec = self.vectorizer.transform(X)
            
            # Split data for validation
            X_train, X_val, y_train, y_val = train_test_split(
                X_vec, y, test_size=0.2, random_state=42
            )
            
            # Retrain model
            self.ml_model.fit(X_train, y_train)
            
            # Evaluate performance
            y_pred = self.ml_model.predict(X_val)
            accuracy = accuracy_score(y_val, y_pred)
            
            logger.info(f"Model retraining completed. Validation accuracy: {accuracy:.3f}")
            
            # Save updated model
            joblib.dump(self.ml_model, self.model_dir / "symbol_classifier.pkl")
            
        except Exception as e:
            logger.error(f"Model retraining failed: {e}")
    
    def get_performance_metrics(self) -> Dict[str, Any]:
        """Get performance metrics for the ML detector"""
        try:
            total = self.metrics['total_predictions']
            if total == 0:
                accuracy = 0.0
            else:
                accuracy = self.metrics['correct_predictions'] / total
            
            bloom_hit_rate = 0.0
            if total > 0:
                bloom_hit_rate = self.metrics['bloom_hits'] / total
            
            return {
                **self.metrics,
                'accuracy': accuracy,
                'bloom_hit_rate': bloom_hit_rate,
                'training_data_size': len(self.training_data),
                'feedback_data_size': len(self.feedback_data),
                'model_available': self.ml_model is not None,
                'nlp_available': self.nlp is not None,
                'bloom_filter_size': len(self.bloom) if self.bloom else 0
            }
        except Exception as e:
            logger.error(f"Failed to get performance metrics: {e}")
            return {}
    
    def _fallback_extraction(self, text: str) -> List[str]:
        """Fallback extraction when ML components are unavailable"""
        try:
            # Basic regex-based extraction
            symbol_pattern = r'\b([A-Z]{2,5}(?:\.[A-Z])?)\b'
            matches = re.findall(symbol_pattern, text.upper())
            
            # Filter out common words and validate patterns
            valid_symbols = []
            for match in matches:
                if (match not in COMMON_WORDS and 
                    self._looks_like_symbol(match) and 
                    self._validate_symbol_pattern(match)):
                    valid_symbols.append(match)
            
            logger.info(f"Fallback extraction found: {valid_symbols}")
            return valid_symbols
            
        except Exception as e:
            logger.error(f"Fallback extraction failed: {e}")
            return []
    
    def health_check(self) -> Dict[str, Any]:
        """Health check for the ML detector"""
        return {
            'status': 'healthy' if ML_AVAILABLE else 'degraded',
            'ml_components': {
                'spacy': self.nlp is not None,
                'bloom_filter': self.bloom is not None,
                'ml_model': self.ml_model is not None,
                'vectorizer': self.vectorizer is not None
            },
            'performance': self.get_performance_metrics(),
            'model_info': {
                'training_data_size': len(self.training_data),
                'feedback_data_size': len(self.feedback_data)
            }
        }

# Global instance
ml_symbol_detector = MLSymbolDetector()
