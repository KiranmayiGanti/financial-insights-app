import pytest
from app.services.symbol_extraction import symbol_extractor, Sector, SymbolInfo

class TestSymbolExtraction:
    """Test cases for symbol extraction functionality"""
    
    @pytest.mark.parametrize("input_text,expected_symbols", [
        ("Should I buy BLSH?", ["BLSH"]),
        ("What about NVDA and AMD?", ["NVDA", "AMD"]),
        ("General market analysis", []),
        ("TSLA is looking good", ["TSLA"]),
        ("AAPL vs GOOGL comparison", ["AAPL", "GOOGL"]),
        ("Is MSFT a good investment?", ["MSFT"]),
        ("BLSH stock price", ["BLSH"]),
        ("SPY ETF performance", ["SPY"]),
        ("QQQ and VTI allocation", ["QQQ", "VTI"]),
        ("No symbols here", []),
        ("Mixed case: aapl and TSLA", ["AAPL", "TSLA"]),
        ("Symbols with numbers: BRK.B", ["BRK.B"]),
        ("Multiple symbols: NVDA, AMD, INTC", ["NVDA", "AMD", "INTC"]),
    ])
    def test_symbol_extraction(self, input_text, expected_symbols):
        """Test symbol extraction from various input texts"""
        extracted = symbol_extractor.extract_symbols(input_text)
        assert set(extracted) == set(expected_symbols)
    
    @pytest.mark.parametrize("input_text,expected_symbols", [
        ("Tesla stock analysis", ["TSLA"]),
        ("Apple earnings report", ["AAPL"]),
        ("Google market cap", ["GOOGL"]),
        ("Microsoft quarterly results", ["MSFT"]),
        ("Nvidia AI chips", ["NVDA"]),
        ("Amazon e-commerce", ["AMZN"]),
        ("Meta social media", ["META"]),
        ("Facebook advertising", ["META"]),
        ("Berkshire Hathaway", ["BRK.B"]),
        ("JPMorgan Chase", ["JPM"]),
        ("Johnson & Johnson", ["JNJ"]),
        ("Blue Shield health", ["BLSH"]),
        ("AMD processors", ["AMD"]),
        ("Intel chips", ["INTC"]),
        ("Qualcomm modems", ["QCOM"]),
        ("Salesforce CRM", ["CRM"]),
        ("Adobe creative", ["ADBE"]),
        ("Oracle database", ["ORCL"]),
        ("Cisco networking", ["CSCO"]),
        ("IBM consulting", ["IBM"]),
        ("HP computers", ["HPQ"]),
        ("Dell laptops", ["DELL"]),
        ("VMware virtualization", ["VMW"]),
        ("Snowflake data", ["SNOW"]),
    ])
    def test_company_name_mapping(self, input_text, expected_symbols):
        """Test company name to symbol mapping"""
        extracted = symbol_extractor.extract_symbols(input_text)
        assert set(extracted) == set(expected_symbols)
    
    def test_sector_symbols(self):
        """Test sector-based symbol grouping"""
        tech_symbols = symbol_extractor.get_sector_symbols(Sector.TECHNOLOGY)
        assert "NVDA" in tech_symbols
        assert "AAPL" in tech_symbols
        assert "MSFT" in tech_symbols
        assert "BLSH" in tech_symbols
        
        finance_symbols = symbol_extractor.get_sector_symbols(Sector.FINANCE)
        assert "JPM" in finance_symbols
        assert "BAC" in finance_symbols
        
        healthcare_symbols = symbol_extractor.get_sector_symbols(Sector.HEALTHCARE)
        assert "JNJ" in healthcare_symbols
        assert "PFE" in healthcare_symbols
    
    def test_etf_symbols(self):
        """Test ETF symbol recognition"""
        assert "SPY" in symbol_extractor.etf_symbols
        assert "QQQ" in symbol_extractor.etf_symbols
        assert "VTI" in symbol_extractor.etf_symbols
        assert "VOO" in symbol_extractor.etf_symbols
        assert "ARKK" in symbol_extractor.etf_symbols
    
    def test_symbol_info_retrieval(self):
        """Test symbol information retrieval"""
        # Test known stock
        nvda_info = symbol_extractor.get_symbol_info("NVDA")
        assert nvda_info is not None
        assert nvda_info.symbol == "NVDA"
        assert nvda_info.sector == Sector.TECHNOLOGY
        assert not nvda_info.is_etf
        
        # Test ETF
        spy_info = symbol_extractor.get_symbol_info("SPY")
        assert spy_info is not None
        assert spy_info.symbol == "SPY"
        assert spy_info.is_etf
        
        # Test unknown symbol
        unknown_info = symbol_extractor.get_symbol_info("UNKNOWN")
        assert unknown_info is None
    
    def test_market_cap_categorization(self):
        """Test market cap categorization"""
        # Large caps
        assert symbol_extractor.get_market_cap_category("AAPL") == "Large Cap"
        assert symbol_extractor.get_market_cap_category("MSFT") == "Large Cap"
        assert symbol_extractor.get_market_cap_category("GOOGL") == "Large Cap"
        
        # ETFs
        assert symbol_extractor.get_market_cap_category("SPY") == "ETF"
        assert symbol_extractor.get_market_cap_category("QQQ") == "ETF"
        
        # Mid/Small caps
        assert symbol_extractor.get_market_cap_category("BLSH") == "Mid/Small Cap"
        assert symbol_extractor.get_market_cap_category("AMD") == "Mid/Small Cap"
    
    def test_symbol_search(self):
        """Test symbol search functionality"""
        # Search for tech-related symbols
        tech_matches = symbol_extractor.search_symbols("NVDA")
        assert "NVDA" in tech_matches
        
        # Search for partial matches
        partial_matches = symbol_extractor.search_symbols("NV")
        assert "NVDA" in partial_matches
        
        # Search for non-existent
        no_matches = symbol_extractor.search_symbols("XYZ123")
        assert len(no_matches) == 0
    
    def test_symbol_validation_patterns(self):
        """Test symbol validation patterns"""
        # Valid patterns
        assert symbol_extractor._looks_like_valid_symbol("AAPL")
        assert symbol_extractor._looks_like_valid_symbol("NVDA")
        assert symbol_extractor._looks_like_valid_symbol("BLSH")
        assert symbol_extractor._looks_like_valid_symbol("BRK.B")
        
        # Invalid patterns
        assert not symbol_extractor._looks_like_valid_symbol("A")  # Too short
        assert not symbol_extractor._looks_like_valid_symbol("ABCDEF")  # Too long
        assert not symbol_extractor._looks_like_valid_symbol("123")  # Numbers
        assert not symbol_extractor._looks_like_valid_symbol("abc")  # Lowercase
        assert not symbol_extractor._looks_like_valid_symbol("A-B")  # Invalid characters
    
    def test_duplicate_removal(self):
        """Test that duplicate symbols are removed"""
        input_text = "NVDA and NVDA and NVDA"
        extracted = symbol_extractor.extract_symbols(input_text)
        assert extracted == ["NVDA"]  # Should only appear once
    
    def test_case_insensitive_extraction(self):
        """Test case-insensitive symbol extraction"""
        input_text = "nvda and AAPL and msft"
        extracted = symbol_extractor.extract_symbols(input_text)
        assert set(extracted) == {"NVDA", "AAPL", "MSFT"}
    
    def test_edge_cases(self):
        """Test edge cases and boundary conditions"""
        # Empty string
        assert symbol_extractor.extract_symbols("") == []
        
        # Very long text
        long_text = "NVDA " * 1000
        extracted = symbol_extractor.extract_symbols(long_text)
        assert extracted == ["NVDA"]
        
        # Special characters
        special_text = "NVDA!@#$%^&*()_+-=[]{}|;':\",./<>?"
        extracted = symbol_extractor.extract_symbols(special_text)
        assert extracted == ["NVDA"]
        
        # Numbers and symbols mixed
        mixed_text = "NVDA123 and AAPL456"
        extracted = symbol_extractor.extract_symbols(mixed_text)
        assert set(extracted) == {"NVDA", "AAPL"}

class TestSymbolExtractorIntegration:
    """Integration tests for symbol extractor with real scenarios"""
    
    def test_real_investment_questions(self):
        """Test with realistic investment questions"""
        questions = [
            "Should I invest in NVIDIA?",
            "What's the outlook for Apple and Microsoft?",
            "Is BLSH a good healthcare stock?",
            "Compare TSLA vs F for EV exposure",
            "Best tech ETFs: QQQ or ARKK?",
            "JPM vs BAC for banking exposure",
            "Healthcare picks: JNJ or PFE?",
            "Energy stocks: XOM or CVX?",
        ]
        
        for question in questions:
            symbols = symbol_extractor.extract_symbols(question)
            assert len(symbols) > 0, f"No symbols extracted from: {question}"
            print(f"Question: {question} -> Symbols: {symbols}")
    
    def test_sector_analysis_queries(self):
        """Test sector analysis queries"""
        sector_queries = [
            "Which tech stocks are bullish?",
            "Finance sector performance today",
            "Healthcare stocks to watch",
            "Energy sector outlook",
            "Consumer staples picks",
            "Industrial stocks analysis",
            "Materials sector trends",
            "Utilities for income",
            "Real estate REITs",
            "Communication services",
        ]
        
        for query in sector_queries:
            symbols = symbol_extractor.extract_symbols(query)
            # Sector queries might not have specific symbols
            print(f"Sector Query: {query} -> Symbols: {symbols}")
    
    def test_portfolio_queries(self):
        """Test portfolio-related queries"""
        portfolio_queries = [
            "Portfolio allocation: 60% VTI, 40% VOO",
            "Rebalance: sell AAPL, buy NVDA",
            "Diversify: add JNJ, reduce TSLA",
            "Income portfolio: JNJ, PFE, XOM",
            "Growth portfolio: NVDA, TSLA, AMZN",
            "Defensive: PG, KO, WMT",
        ]
        
        for query in portfolio_queries:
            symbols = symbol_extractor.extract_symbols(query)
            assert len(symbols) > 0, f"No symbols extracted from: {query}"
            print(f"Portfolio Query: {query} -> Symbols: {symbols}")

if __name__ == "__main__":
    # Run tests
    pytest.main([__file__, "-v"])
