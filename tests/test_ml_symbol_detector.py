import pytest
import asyncio
from unittest.mock import Mock, patch
from app.services.ml_symbol_detector import MLSymbolDetector, ml_symbol_detector

class TestMLSymbolDetector:
    """Test cases for ML-powered symbol detection"""
    
    def test_initialization(self):
        """Test ML detector initialization"""
        detector = MLSymbolDetector()
        
        # Check if components are initialized
        assert detector is not None
        assert hasattr(detector, 'nlp')
        assert hasattr(detector, 'bloom')
        assert hasattr(detector, 'ml_model')
        assert hasattr(detector, 'vectorizer')
    
    def test_fallback_extraction(self):
        """Test fallback extraction when ML components are unavailable"""
        detector = MLSymbolDetector()
        
        # Test basic symbol extraction
        text = "What about NVDA and AMD?"
        symbols = detector._fallback_extraction(text)
        
        assert "NVDA" in symbols
        assert "AMD" in symbols
        assert len(symbols) == 2
    
    def test_looks_like_symbol(self):
        """Test basic symbol validation"""
        detector = MLSymbolDetector()
        
        # Valid symbols
        assert detector._looks_like_symbol("NVDA") == True
        assert detector._looks_like_symbol("AAPL") == True
        assert detector._looks_like_symbol("BRK.B") == True
        
        # Invalid symbols
        assert detector._looks_like_symbol("BUY") == False  # Common word
        assert detector._looks_like_symbol("A") == False    # Too short
        assert detector._looks_like_symbol("") == False     # Empty
        assert detector._looks_like_symbol("NVDA123") == False  # Contains numbers
    
    def test_symbol_pattern_validation(self):
        """Test symbol pattern validation"""
        detector = MLSymbolDetector()
        
        # Valid patterns
        assert detector._validate_symbol_pattern("NVDA") == True
        assert detector._validate_symbol_pattern("BRK.B") == True
        assert detector._validate_symbol_pattern("PL") == True  # Valid 2-letter
        
        # Invalid patterns
        assert detector._validate_symbol_pattern("A") == False      # Too short
        assert detector._validate_symbol_pattern("NVDA123") == False  # Too long
        assert detector._validate_symbol_pattern("NV.DA") == False   # Invalid dot placement
        assert detector._validate_symbol_pattern("TO") == False      # Invalid 2-letter
    
    def test_regex_pattern_extraction(self):
        """Test regex pattern extraction"""
        detector = MLSymbolDetector()
        
        text = "Compare NVDA vs AMD and look at BRK.B"
        candidates = detector._extract_regex_patterns(text)
        
        assert "NVDA" in candidates
        assert "AMD" in candidates
        assert "BRK.B" in candidates
        assert "VS" not in candidates  # Should be filtered as common word
    
    @patch('app.services.ml_symbol_detector.ML_AVAILABLE', False)
    def test_fallback_mode(self):
        """Test detector in fallback mode when ML dependencies unavailable"""
        detector = MLSymbolDetector()
        
        # Should fallback to basic extraction
        text = "What about NVDA?"
        symbols = detector.extract_symbols(text)
        
        assert "NVDA" in symbols
        assert detector.nlp is None
        assert detector.bloom is None
    
    def test_common_word_filtering(self):
        """Test common word filtering"""
        from app.services.ml_symbol_detector import COMMON_WORDS
        
        # These should be in common words
        assert "BUY" in COMMON_WORDS
        assert "SELL" in COMMON_WORDS
        assert "WHAT" in COMMON_WORDS
        assert "IS" in COMMON_WORDS
        
        # These should not be in common words
        assert "NVDA" not in COMMON_WORDS
        assert "AAPL" not in COMMON_WORDS
    
    def test_performance_metrics(self):
        """Test performance metrics collection"""
        detector = MLSymbolDetector()
        
        # Simulate some predictions
        detector.metrics['total_predictions'] = 10
        detector.metrics['correct_predictions'] = 8
        detector.metrics['bloom_hits'] = 3
        detector.metrics['ml_predictions'] = 7
        
        metrics = detector.get_performance_metrics()
        
        assert metrics['total_predictions'] == 10
        assert metrics['correct_predictions'] == 8
        assert metrics['accuracy'] == 0.8
        assert metrics['bloom_hit_rate'] == 0.3
    
    def test_health_check(self):
        """Test health check functionality"""
        detector = MLSymbolDetector()
        
        health = detector.health_check()
        
        assert 'status' in health
        assert 'ml_components' in health
        assert 'performance' in health
        assert 'model_info' in health
        
        # Check component status
        components = health['ml_components']
        assert 'spacy' in components
        assert 'bloom_filter' in components
        assert 'ml_model' in components
        assert 'vectorizer' in components
    
    def test_training_data_storage(self):
        """Test training data storage"""
        detector = MLSymbolDetector()
        
        # Add some training data
        detector.training_data.append(("TEST1", 1))
        detector.training_data.append(("TEST2", 0))
        
        assert len(detector.training_data) == 2
        assert ("TEST1", 1) in detector.training_data
        assert ("TEST2", 0) in detector.training_data
    
    def test_feedback_learning(self):
        """Test feedback learning functionality"""
        detector = MLSymbolDetector()
        
        # Test feedback without ML model (should not crash)
        detector.learn_from_feedback("TEST_SYMBOL", True, "test context")
        
        # Check feedback data was stored
        assert len(detector.feedback_data) == 1
        assert detector.feedback_data[0][0] == "TEST_SYMBOL"
        assert detector.feedback_data[0][1] == 1
    
    def test_symbol_extraction_integration(self):
        """Test complete symbol extraction pipeline"""
        detector = MLSymbolDetector()
        
        # Test various input types
        test_cases = [
            ("What about NVDA?", ["NVDA"]),
            ("Compare AAPL vs MSFT", ["AAPL", "MSFT"]),
            ("BLSH stock analysis", ["BLSH"]),
            ("SPY ETF performance", ["SPY"]),
            ("General market outlook", []),  # No symbols
            ("Should I BUY this?", []),     # Common words filtered
        ]
        
        for text, expected_symbols in test_cases:
            symbols = detector.extract_symbols(text)
            assert set(symbols) == set(expected_symbols), f"Failed for: {text}"
    
    def test_edge_cases(self):
        """Test edge cases and error handling"""
        detector = MLSymbolDetector()
        
        # Empty text
        assert detector.extract_symbols("") == []
        
        # Very long text
        long_text = "NVDA " * 1000
        symbols = detector.extract_symbols(long_text)
        assert "NVDA" in symbols
        
        # Special characters
        special_text = "What about NVDA@#$%?"
        symbols = detector.extract_symbols(special_text)
        assert "NVDA" in symbols
        
        # Mixed case
        mixed_text = "nVdA vs aApL"
        symbols = detector.extract_symbols(mixed_text)
        assert "NVDA" in symbols
        assert "AAPL" in symbols

class TestMLSymbolDetectorIntegration:
    """Integration tests for ML symbol detector"""
    
    def test_real_world_queries(self):
        """Test with realistic investment queries"""
        detector = MLSymbolDetector()
        
        queries = [
            "I'm 35 years old and want to invest $10,000. Should I buy NVDA, AMD, or INTC?",
            "My portfolio is 70% tech stocks. Should I diversify into JPM and JNJ?",
            "What's the best ETF for international exposure? SPY, QQQ, or VTI?",
            "I'm looking for dividend stocks. Any recommendations besides BRK.B?"
        ]
        
        for query in queries:
            symbols = detector.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify extracted symbols look valid
            for symbol in symbols:
                assert detector._looks_like_symbol(symbol), f"Invalid symbol extracted: {symbol}"
    
    def test_sector_analysis_queries(self):
        """Test sector analysis queries"""
        detector = MLSymbolDetector()
        
        queries = [
            "Which tech stocks are performing well? NVDA, AAPL, MSFT?",
            "Compare healthcare vs finance sectors. JNJ vs JPM?",
            "Energy sector analysis: XOM, CVX, COP performance"
        ]
        
        for query in queries:
            symbols = detector.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify sector-specific symbols were extracted
            if "tech" in query.lower():
                tech_symbols = ["NVDA", "AAPL", "MSFT"]
                assert any(symbol in symbols for symbol in tech_symbols)
            
            if "healthcare" in query.lower() or "finance" in query.lower():
                sector_symbols = ["JNJ", "JPM"]
                assert any(symbol in symbols for symbol in sector_symbols)
    
    def test_portfolio_optimization_queries(self):
        """Test portfolio optimization queries"""
        detector = MLSymbolDetector()
        
        queries = [
            "I need to rebalance my portfolio. Current holdings: NVDA 30%, AAPL 25%, SPY 45%",
            "Risk assessment: My portfolio has TSLA, AMD, and QQQ. Too tech-heavy?",
            "Diversification strategy: Should I add VTI and BND to my NVDA-heavy portfolio?"
        ]
        
        for query in queries:
            symbols = detector.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify portfolio symbols were extracted
            portfolio_symbols = ["NVDA", "AAPL", "SPY", "TSLA", "AMD", "QQQ", "VTI", "BND"]
            extracted_portfolio_symbols = [s for s in symbols if s in portfolio_symbols]
            assert len(extracted_portfolio_symbols) > 0, f"No portfolio symbols found in: {query}"
    
    def test_market_research_queries(self):
        """Test market research queries"""
        detector = MLSymbolDetector()
        
        queries = [
            "Market sentiment analysis: How are NVDA, AMD, and INTC performing?",
            "Sector rotation: Should I move from tech (NVDA, AAPL) to healthcare (JNJ, PFE)?",
            "Market volatility: How do defensive stocks like JNJ and PG compare to growth stocks like TSLA?"
        ]
        
        for query in queries:
            symbols = detector.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify both tech and defensive symbols were extracted where appropriate
            if "tech" in query.lower():
                tech_symbols = ["NVDA", "AAPL", "TSLA"]
                assert any(symbol in symbols for symbol in tech_symbols)
            
            if "healthcare" in query.lower() or "defensive" in query.lower():
                defensive_symbols = ["JNJ", "PG", "PFE"]
                assert any(symbol in symbols for symbol in defensive_symbols)

if __name__ == "__main__":
    # Run tests
    pytest.main([__file__, "-v"])
