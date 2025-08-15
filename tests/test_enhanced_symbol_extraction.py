import pytest
import asyncio
from app.services.symbol_extraction import symbol_extractor, Sector, SymbolInfo

class TestEnhancedSymbolExtraction:
    """Test cases for enhanced multi-layer symbol extraction"""
    
    @pytest.mark.parametrize("input_text,expected_symbols", [
        # Basic symbol extraction
        ("Should I buy BLSH?", ["BLSH"]),
        ("What about NVDA and AMD?", ["NVDA", "AMD"]),
        ("General market analysis", []),
        ("TSLA is looking good", ["TSLA"]),
        ("AAPL vs GOOGL comparison", ["AAPL", "GOOGL"]),
        ("Is MSFT a good investment?", ["MSFT"]),
        ("BLSH stock price", ["BLSH"]),
        ("SPY ETF performance", ["SPY"]),
        ("QQQ and VTI allocation", ["QQQ", "VTI"]),
        
        # Special cases handling
        ("No symbols here", []),
        ("Mixed case: aapl and TSLA", ["AAPL", "TSLA"]),
        ("Symbols with numbers: BRK.B", ["BRK.B"]),
        ("Multiple symbols: NVDA, AMD, INTC", ["NVDA", "AMD", "INTC"]),
        
        # 2-letter symbol validation
        ("What about PL and SQ?", ["PL", "SQ"]),  # Valid 2-letter
        ("Compare NV vs TS", ["NV", "TS"]),  # Valid 2-letter
        ("Analyze TO and IN", []),  # Invalid 2-letter (common words)
        
        # X-ending word filtering
        ("TAX analysis", []),  # Should filter out X-ending words
        ("BOX performance", []),  # Should filter out X-ending words
        ("FIX strategy", []),  # Should filter out X-ending words
        
        # Sector keyword filtering
        ("TECH vs FINANCE", []),  # Should filter out sector keywords
        ("ETF analysis", []),  # Should filter out sector keywords
        ("SECTOR performance", []),  # Should filter out sector keywords
        
        # Common word filtering
        ("Should I BUY this?", []),  # Should filter out BUY
        ("WHAT is the price?", []),  # Should filter out WHAT
        ("IS this a good stock?", []),  # Should filter out IS
        
        # Company name extraction
        ("Tesla stock analysis", ["TSLA"]),
        ("Apple vs Microsoft", ["AAPL", "MSFT"]),
        ("Nvidia performance", ["NVDA"]),
        ("Blue Shield health", ["BLSH"]),
        
        # Complex queries
        ("I want to invest in NVDA, AMD, and INTC for my tech portfolio", ["NVDA", "AMD", "INTC"]),
        ("Compare BRK.B with JPM for financial exposure", ["BRK.B", "JPM"]),
        ("Should I buy SPY, QQQ, or VTI for diversification?", ["SPY", "QQQ", "VTI"]),
    ])
    async def test_multi_layer_symbol_extraction(self, input_text, expected_symbols):
        """Test multi-layer symbol extraction with various input types"""
        extracted = await symbol_extractor.extract_symbols(input_text)
        assert set(extracted) == set(expected_symbols), f"Expected {expected_symbols}, got {extracted}"
    
    @pytest.mark.parametrize("input_text,expected_status", [
        ("Should I BUY NVDA?", "filtered"),  # BUY should be filtered
        ("Compare TECH vs FINANCE", "filtered"),  # Sector terms should be filtered
        ("What about PL and SQ?", "valid"),  # Valid 2-letter symbols
        ("Analyze THIS CASE", "filtered"),  # Common words should be filtered
        ("TAX strategy", "filtered"),  # X-ending words should be filtered
    ])
    async def test_special_cases_handling(self, input_text, expected_status):
        """Test special cases handling in symbol extraction"""
        extracted = await symbol_extractor.extract_symbols(input_text)
        
        if expected_status == "filtered":
            # Should filter out problematic terms
            assert len(extracted) == 0 or not any(
                word in extracted for word in ["BUY", "TECH", "FINANCE", "THIS", "CASE", "TAX"]
            )
        elif expected_status == "valid":
            # Should extract valid symbols
            assert len(extracted) > 0
    
    def test_common_word_filtering(self):
        """Test common word filtering"""
        common_words = ["BUY", "SELL", "WHAT", "IS", "ARE", "THE", "AND", "OR"]
        
        for word in common_words:
            # These should not be extracted as symbols
            assert word not in symbol_extractor.COMMON_WORDS or word not in symbol_extractor.all_valid_symbols
    
    def test_sector_keyword_filtering(self):
        """Test sector keyword filtering"""
        sector_keywords = ["TECH", "FINANCE", "ETF", "SECTOR", "INDUSTRY"]
        
        for keyword in sector_keywords:
            # These should not be extracted as symbols
            assert keyword not in symbol_extractor.all_valid_symbols
    
    def test_x_ending_word_filtering(self):
        """Test X-ending word filtering"""
        x_ending_words = ["TAX", "BOX", "FIX", "MIX", "SIX"]
        
        for word in x_ending_words:
            # These should not be extracted as symbols
            assert word not in symbol_extractor.all_valid_symbols
    
    def test_two_letter_symbol_validation(self):
        """Test 2-letter symbol validation"""
        valid_two_letter = ["NV", "TS", "PL", "SQ", "UP"]
        invalid_two_letter = ["TO", "IN", "ON", "AT", "BY"]
        
        for symbol in valid_two_letter:
            assert symbol in symbol_extractor.VALID_TWO_LETTER_SYMBOLS
        
        for symbol in invalid_two_letter:
            assert symbol not in symbol_extractor.VALID_TWO_LETTER_SYMBOLS
    
    def test_dotted_symbol_handling(self):
        """Test dotted symbol handling (like BRK.B)"""
        assert "BRK.B" in symbol_extractor.all_valid_symbols
        assert "BRK.B" in symbol_extractor.company_mappings.values()
    
    def test_company_name_mapping(self):
        """Test company name to symbol mapping"""
        test_mappings = {
            "tesla": "TSLA",
            "apple": "AAPL",
            "nvidia": "NVDA",
            "blueshield": "BLSH"
        }
        
        for company_name, expected_symbol in test_mappings.items():
            assert symbol_extractor.company_mappings[company_name] == expected_symbol
    
    def test_symbol_info_retrieval(self):
        """Test symbol information retrieval"""
        # Test known symbols
        nvda_info = symbol_extractor.get_symbol_info("NVDA")
        assert nvda_info is not None
        assert nvda_info.symbol == "NVDA"
        assert nvda_info.sector == Sector.TECHNOLOGY
        
        # Test ETF symbols
        spy_info = symbol_extractor.get_symbol_info("SPY")
        assert spy_info is not None
        assert spy_info.is_etf is True
        
        # Test unknown symbols
        unknown_info = symbol_extractor.get_symbol_info("UNKNOWN")
        assert unknown_info is None
    
    def test_sector_symbols_retrieval(self):
        """Test sector symbols retrieval"""
        tech_symbols = symbol_extractor.get_sector_symbols(Sector.TECHNOLOGY)
        assert "NVDA" in tech_symbols
        assert "AAPL" in tech_symbols
        assert "MSFT" in tech_symbols
        
        finance_symbols = symbol_extractor.get_sector_symbols(Sector.FINANCE)
        assert "JPM" in finance_symbols
        assert "BAC" in finance_symbols
    
    def test_symbol_search(self):
        """Test symbol search functionality"""
        # Search for tech companies
        tech_results = symbol_extractor.search_symbols("NV")
        assert "NVDA" in tech_results
        
        # Search for finance companies
        finance_results = symbol_extractor.search_symbols("JP")
        assert "JPM" in finance_results
        
        # Limit results
        all_results = symbol_extractor.search_symbols("A")
        assert len(all_results) <= 10  # Should be limited
    
    def test_cache_functionality(self):
        """Test caching functionality"""
        # Clear cache
        symbol_extractor.clear_symbol_cache()
        initial_stats = symbol_extractor.get_cache_stats()
        assert initial_stats['total_cached'] == 0
        
        # Test symbol validation (should populate cache)
        symbol_extractor.is_valid_symbol("NVDA")
        updated_stats = symbol_extractor.get_cache_stats()
        assert updated_stats['total_cached'] > 0
        
        # Test cache stats
        assert 'valid_symbols' in updated_stats
        assert 'invalid_symbols' in updated_stats
        assert 'cache_ttl_hours' in updated_stats
    
    def test_performance_optimization(self):
        """Test performance optimization features"""
        # Test pre-compiled regex patterns
        assert hasattr(symbol_extractor, '_symbol_pattern')
        assert hasattr(symbol_extractor, '_word_boundary_pattern')
        
        # Test LRU cache on get_symbol_info
        assert hasattr(symbol_extractor.get_symbol_info, '__wrapped__')  # Check if decorated
    
    async def test_concurrent_extraction(self):
        """Test concurrent symbol extraction performance"""
        questions = [
            "What about NVDA?",
            "Is AAPL a good investment?",
            "BLSH stock analysis",
            "Should I buy TSLA?",
            "MSFT vs GOOGL comparison"
        ]
        
        # Run concurrent extractions
        tasks = [symbol_extractor.extract_symbols(q) for q in questions]
        results = await asyncio.gather(*tasks)
        
        # Verify all extractions completed
        assert len(results) == len(questions)
        assert all(isinstance(result, list) for result in results)
        
        # Verify expected symbols were found
        expected_symbols = ["NVDA", "AAPL", "BLSH", "TSLA", "MSFT", "GOOGL"]
        all_extracted = set()
        for result in results:
            all_extracted.update(result)
        
        for expected in expected_symbols:
            assert expected in all_extracted, f"Expected {expected} not found in results"

class TestSymbolExtractorIntegration:
    """Integration tests for symbol extractor with real-world scenarios"""
    
    async def test_investment_advisor_queries(self):
        """Test realistic investment advisor queries"""
        queries = [
            "I'm 35 years old and want to invest $10,000. Should I buy NVDA, AMD, or INTC?",
            "My portfolio is 70% tech stocks. Should I diversify into JPM and JNJ?",
            "What's the best ETF for international exposure? SPY, QQQ, or VTI?",
            "I'm looking for dividend stocks. Any recommendations besides BRK.B?"
        ]
        
        for query in queries:
            symbols = await symbol_extractor.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify extracted symbols are valid
            for symbol in symbols:
                assert symbol_extractor.is_valid_symbol(symbol), f"Invalid symbol extracted: {symbol}"
    
    async def test_sector_analysis_queries(self):
        """Test sector analysis queries"""
        queries = [
            "Which tech stocks are performing well? NVDA, AAPL, MSFT?",
            "Compare healthcare vs finance sectors. JNJ vs JPM?",
            "Energy sector analysis: XOM, CVX, COP performance"
        ]
        
        for query in queries:
            symbols = await symbol_extractor.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify sector-specific symbols were extracted
            if "tech" in query.lower():
                tech_symbols = ["NVDA", "AAPL", "MSFT"]
                assert any(symbol in symbols for symbol in tech_symbols)
            
            if "healthcare" in query.lower() or "finance" in query.lower():
                sector_symbols = ["JNJ", "JPM"]
                assert any(symbol in symbols for symbol in sector_symbols)
    
    async def test_portfolio_optimization_queries(self):
        """Test portfolio optimization queries"""
        queries = [
            "I need to rebalance my portfolio. Current holdings: NVDA 30%, AAPL 25%, SPY 45%",
            "Risk assessment: My portfolio has TSLA, AMD, and QQQ. Too tech-heavy?",
            "Diversification strategy: Should I add VTI and BND to my NVDA-heavy portfolio?"
        ]
        
        for query in queries:
            symbols = await symbol_extractor.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            
            # Verify portfolio symbols were extracted
            portfolio_symbols = ["NVDA", "AAPL", "SPY", "TSLA", "AMD", "QQQ", "VTI", "BND"]
            extracted_portfolio_symbols = [s for s in symbols if s in portfolio_symbols]
            assert len(extracted_portfolio_symbols) > 0, f"No portfolio symbols found in: {query}"
    
    async def test_market_research_queries(self):
        """Test market research queries"""
        queries = [
            "Market sentiment analysis: How are NVDA, AMD, and INTC performing?",
            "Sector rotation: Should I move from tech (NVDA, AAPL) to healthcare (JNJ, PFE)?",
            "Market volatility: How do defensive stocks like JNJ and PG compare to growth stocks like TSLA?"
        ]
        
        for query in queries:
            symbols = await symbol_extractor.extract_symbols(query)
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
