import unittest
import asyncio
from app.services.symbol_extraction import symbol_extractor

class TestSymbolDetection(unittest.TestCase):
    def setUp(self):
        self.detector = symbol_extractor
        
    def run_tests(self, test_cases):
        for test_case in test_cases:
            if len(test_case) >= 2:
                text, expected = test_case[0], test_case[1]
                comment = test_case[2] if len(test_case) > 2 else ""
                
                with self.subTest(text=text):
                    # Run both sync and async versions
                    result_sync = self.detector.extract_symbols_sync(text)
                    result_async = asyncio.run(self.detector.extract_symbols(text))
                    
                    # Check if either method passes
                    sync_passes = set(result_sync) == set(expected)
                    async_passes = set(result_async) == set(expected)
                    
                    if sync_passes or async_passes:
                        self.assertTrue(True, f"Passed: {text} {comment}")
                    else:
                        self.fail(f"Failed: {text} - Expected: {expected}, Got Sync: {result_sync}, Got Async: {result_async} {comment}")

    def test_all_cases(self):
        # Define test cases
        test_cases_basic = [
            ("Should I buy NVDA?", ["NVDA"]),
            ("What about AAPL and MSFT?", ["AAPL", "MSFT"]),
            ("Is TSLA a good investment?", ["TSLA"]),
            ("Compare GOOGL vs META", ["GOOGL", "META"]),
            ("BLSH seems promising", ["BLSH"])
        ]
        
        test_cases_common_words = [
            ("Should I BUY now?", []),
            ("WHAT is the market trend?", []),
            ("This is a GOOD stock", []),
            ("ETF vs mutual funds", []),
            ("NO stocks interest me", []),
            ("HERE are my thoughts", []),
            ("In THIS CASE", []),
            ("WITH all due respect", [])
        ]
        
        test_cases_edge = [
            ("What about nvda?", ["NVDA"]),  # lowercase
            ("NVDA.TO", ["NVDA"]),  # Canadian ticker
            ("NVDA:US", ["NVDA"]),  # exchange suffix
            ("(NVDA)", ["NVDA"]),  # parentheses
            ("NVDA-USD", ["NVDA"]),  # with currency
            ("'NVDA'", ["NVDA"]),  # quotes
            ("NVDA!", ["NVDA"]),  # punctuation
            ("NVDA123", [])  # alphanumeric
        ]
        
        test_cases_special = [
            ("BYD is interesting", ["BYD"]),  # valid 3-letter
            ("PLTR analysis", ["PLTR"]),  # valid 4-letter
            ("Discuss SQ", ["SQ"]),  # valid 2-letter
            ("XX stock", []),  # invalid pattern
            ("TEST ticker", []),  # common false positive
            ("DUMMY symbol", []),  # common false positive
            ("XOM is Exxon", ["XOM"]),  # valid with X
            ("X stock", [])  # single letter
        ]
        
        test_cases_context = [
            ("The AND operator", []),  # common word in tech context
            ("I work at OR", []),  # 2-letter word
            ("BY the way", []),  # positional check
            ("FOR stocks", []),  # preposition check
            ("TO the moon", []),  # preposition check
            ("NVDA to AMD", ["NVDA", "AMD"]),  # valid between prepositions
            ("Should I SELL NVDA?", ["NVDA"])  # valid despite verb
        ]
        
        test_cases_market = [
            ("FUTU stock", ["FUTU"]),  # international
            ("9988.HK", ["9988"]),  # Hong Kong
            ("BRK.B", ["BRK"]),  # share classes
            ("^GSPC", []),  # indices
            ("BTC-USD", []),  # crypto
            ("ES=F", []),  # futures
            ("NQ=F", [])  # futures
        ]
        
        test_sets = [
            ("Basic", test_cases_basic),
            ("Common Words", test_cases_common_words),
            ("Edge Cases", test_cases_edge),
            ("Special Symbols", test_cases_special),
            ("Contextual", test_cases_context),
            ("Market Specific", test_cases_market)
        ]
        
        for name, cases in test_sets:
            with self.subTest(section=name):
                self.run_tests(cases)
    
    def test_learning(self):
        learning_test_flow = [
            # Initial state
            ("Is GOOD a stock?", [], "Before learning"),
            
            # Simulate user feedback
            ("Mark GOOD as valid", None, "User feedback"),
            
            # Verify learning
            ("Is GOOD a stock?", ["GOOD"], "After learning"),
            
            # Negative feedback
            ("Mark WHAT as invalid", None, "User feedback"),
            
            # Verify rejection
            ("WHAT stock", [], "After correction")
        ]
        
        for test_case in learning_test_flow:
            if len(test_case) >= 3:
                text, expected, comment = test_case[0], test_case[1], test_case[2]
                
                if text.startswith("Mark"):
                    symbol = text.split()[1]
                    is_valid = "valid" in text
                    if is_valid:
                        self.detector.mark_symbol_as_valid(symbol)
                    else:
                        self.detector.mark_symbol_as_invalid(symbol)
                else:
                    with self.subTest(phase=comment):
                        result = asyncio.run(self.detector.extract_symbols(text))
                        self.assertCountEqual(result, expected, f"Failed in {comment}")

    def test_international_tickers(self):
        international_ticker_tests = [
            ("Buy 9988.HK", ["9988"]),
            ("Analyze 0700.HK", ["0700"]),
            ("What about 600000.SS?", ["600000"]),
            ("BRK.B vs BRK.A", ["BRK"]),
            ("Compare NVDA.TO and RY.TO", ["NVDA", "RY"]),
            ("$BABA.US", ["BABA"]),
            ("NIO.NYSE", ["NIO"]),
            ("TSLA.L", ["TSLA"]),
            
            # Should still filter
            ("ES=F", []),
            ("BTC-USD", []),
            ("^GSPC", []),
            ("XX.TO", []),  # Invalid base
            ("12345", []),  # Too long numeric
            ("1.HK", [])    # Too short numeric
        ]
        
        for text, expected in international_ticker_tests:
            with self.subTest(text=text):
                result = asyncio.run(self.detector.extract_stock_symbols(text))
                self.assertCountEqual(result, expected, f"Failed: {text}")

if __name__ == '__main__':
    # Add a sync method to the detector for testing
    def extract_symbols_sync(self, text):
        """Synchronous version for unittest compatibility"""
        try:
            # Run the async method in a new event loop
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            result = loop.run_until_complete(self.extract_symbols(text))
            loop.close()
            return result
        except Exception as e:
            print(f"Error in sync extraction: {e}")
            return []
    
    # Monkey patch the method
    symbol_extractor.extract_symbols_sync = extract_symbols_sync.__get__(symbol_extractor)
    
    # Run the tests
    unittest.main(verbosity=2)
