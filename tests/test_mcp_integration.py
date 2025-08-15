import pytest
import asyncio
from fastapi.testclient import TestClient
from app.main import app
from app.services.symbol_extraction import symbol_extractor
from app.services.market_data_service import market_data_service

client = TestClient(app)

class TestMCPEndpoint:
    """Integration tests for MCP endpoint"""
    
    def test_health_check(self):
        """Test MCP health check endpoint"""
        response = client.get("/api/v1/mcp/health")
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "healthy"
        assert "MCP Financial Analysis" in data["service"]
        assert "timestamp" in data
    
    @pytest.mark.parametrize("question,expected_status,expected_symbols", [
        ("What is BLSH? Is it a good company to buy stock?", 200, ["BLSH"]),
        ("Should I invest in NVDA?", 200, ["NVDA"]),
        ("AAPL vs MSFT comparison", 200, ["AAPL", "MSFT"]),
        ("TSLA stock analysis", 200, ["TSLA"]),
        ("General market outlook", 400, []),  # No symbols
        ("What about XYZ?", 404, ["XYZ"]),  # Unknown symbol
    ])
    def test_symbol_extraction_integration(self, question, expected_status, expected_symbols):
        """Test symbol extraction integration with MCP endpoint"""
        response = client.post("/api/v1/mcp/ask", json={
            "question": question,
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == expected_status
        
        if expected_status == 200:
            data = response.json()
            assert "message" in data
            assert "recommendation" in data["message"]
            assert "symbols_analyzed" in data
            
            # Check that expected symbols were analyzed
            analyzed_symbols = data["symbols_analyzed"]
            for symbol in expected_symbols:
                assert symbol in analyzed_symbols, f"Expected {symbol} in analyzed symbols: {analyzed_symbols}"
        
        elif expected_status == 400:
            data = response.json()
            assert "detail" in data
            assert "No valid stock symbols detected" in data["detail"]
        
        elif expected_status == 404:
            data = response.json()
            assert "detail" in data
            assert "Symbol(s) not recognized" in data["detail"]
    
    def test_unknown_symbol_handling(self):
        """Test handling of completely unknown symbols"""
        response = client.post("/api/v1/mcp/ask", json={
            "question": "What about INVALID123?",
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == 404
        data = response.json()
        assert "INVALID123" in data["detail"]
    
    def test_multiple_symbols_analysis(self):
        """Test analysis with multiple valid symbols"""
        response = client.post("/api/v1/mcp/ask", json={
            "question": "Compare NVDA, AMD, and INTC for AI exposure",
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == 200
        data = response.json()
        
        # Should analyze all three symbols
        analyzed_symbols = data["symbols_analyzed"]
        assert "NVDA" in analyzed_symbols
        assert "AMD" in analyzed_symbols
        assert "INTC" in analyzed_symbols
        
        # Check response structure
        assert "message" in data
        assert "recommendation" in data["message"]
        assert "confidence" in data["message"]
        assert "reasoning" in data["message"]
    
    def test_etf_symbols(self):
        """Test analysis with ETF symbols"""
        response = client.post("/api/v1/mcp/ask", json={
            "question": "Should I buy SPY or QQQ?",
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == 200
        data = response.json()
        
        analyzed_symbols = data["symbols_analyzed"]
        assert "SPY" in analyzed_symbols
        assert "QQQ" in analyzed_symbols
    
    def test_company_name_mapping(self):
        """Test company name to symbol mapping"""
        response = client.post("/api/v1/mcp/ask", json={
            "question": "Is Tesla a good investment?",
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == 200
        data = response.json()
        
        # Should map "Tesla" to "TSLA"
        analyzed_symbols = data["symbols_analyzed"]
        assert "TSLA" in analyzed_symbols
    
    def test_error_handling_structure(self):
        """Test error response structure"""
        # Test with no symbols
        response = client.post("/api/v1/mcp/ask", json={
            "question": "What's the weather like?",
            "context": {"user_id": "demo_user"}
        })
        
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        assert isinstance(data["detail"], str)
        assert len(data["detail"]) > 0
    
    def test_user_context_handling(self):
        """Test different user contexts"""
        # Test with different user IDs
        user_ids = ["demo_user", "conservative_user", "aggressive_user"]
        
        for user_id in user_ids:
            response = client.post("/api/v1/mcp/ask", json={
                "question": "Should I buy NVDA?",
                "context": {"user_id": user_id}
            })
            
            assert response.status_code == 200
            data = response.json()
            assert "message" in data
            assert "recommendation" in data["message"]
    
    def test_response_structure_consistency(self):
        """Test that all successful responses have consistent structure"""
        questions = [
            "What about AAPL?",
            "Is MSFT a buy?",
            "BLSH stock price",
            "NVDA analysis"
        ]
        
        for question in questions:
            response = client.post("/api/v1/mcp/ask", json={
                "question": question,
                "context": {"user_id": "demo_user"}
            })
            
            assert response.status_code == 200
            data = response.json()
            
            # Check required fields
            required_fields = ["id", "type", "message", "timestamp", "symbols_analyzed"]
            for field in required_fields:
                assert field in data, f"Missing field: {field}"
            
            # Check message structure
            message = data["message"]
            message_fields = ["recommendation", "confidence", "reasoning", "data_sources"]
            for field in message_fields:
                assert field in message, f"Missing message field: {field}"
            
            # Check data_sources structure
            data_sources = message["data_sources"]
            source_fields = ["market", "sentiment", "user_profile"]
            for field in source_fields:
                assert field in data_sources, f"Missing data source: {field}"
    
    def test_symbol_validation_edge_cases(self):
        """Test edge cases in symbol validation"""
        edge_cases = [
            ("", 400),  # Empty question
            ("   ", 400),  # Whitespace only
            ("A", 400),  # Single character
            ("123", 400),  # Numbers only
            ("!@#$%", 400),  # Special characters only
        ]
        
        for question, expected_status in edge_cases:
            response = client.post("/api/v1/mcp/ask", json={
                "question": question,
                "context": {"user_id": "demo_user"}
            })
            
            assert response.status_code == expected_status
    
    def test_concurrent_requests(self):
        """Test handling of concurrent requests"""
        import threading
        import time
        
        results = []
        errors = []
        
        def make_request(question):
            try:
                response = client.post("/api/v1/mcp/ask", json={
                    "question": question,
                    "context": {"user_id": "demo_user"}
                })
                results.append((question, response.status_code))
            except Exception as e:
                errors.append((question, str(e)))
        
        # Make concurrent requests
        threads = []
        questions = [
            "What about AAPL?",
            "Is MSFT a buy?",
            "BLSH stock price",
            "NVDA analysis",
            "TSLA outlook"
        ]
        
        for question in questions:
            thread = threading.Thread(target=make_request, args=(question,))
            threads.append(thread)
            thread.start()
        
        # Wait for all threads to complete
        for thread in threads:
            thread.join()
        
        # Check results
        assert len(results) == len(questions), f"Expected {len(questions)} results, got {len(results)}"
        assert len(errors) == 0, f"Unexpected errors: {errors}"
        
        # All requests should succeed
        for question, status_code in results:
            assert status_code == 200, f"Request failed for '{question}': {status_code}"

class TestMCPPerformance:
    """Performance tests for MCP endpoint"""
    
    def test_response_time(self):
        """Test response time for typical queries"""
        import time
        
        queries = [
            "What about AAPL?",
            "Is MSFT a buy?",
            "BLSH stock price"
        ]
        
        for query in queries:
            start_time = time.time()
            
            response = client.post("/api/v1/mcp/ask", json={
                "question": query,
                "context": {"user_id": "demo_user"}
            })
            
            end_time = time.time()
            response_time = end_time - start_time
            
            assert response.status_code == 200
            assert response_time < 5.0, f"Response too slow: {response_time:.2f}s for '{query}'"
            
            print(f"Query: '{query}' -> Response time: {response_time:.2f}s")
    
    def test_memory_usage(self):
        """Test memory usage doesn't grow excessively"""
        import psutil
        import os
        
        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss
        
        # Make multiple requests
        for i in range(10):
            response = client.post("/api/v1/mcp/ask", json={
                "question": f"What about AAPL? Request {i}",
                "context": {"user_id": "demo_user"}
            })
            assert response.status_code == 200
        
        # Check memory usage
        final_memory = process.memory_info().rss
        memory_increase = final_memory - initial_memory
        
        # Memory increase should be reasonable (less than 50MB)
        assert memory_increase < 50 * 1024 * 1024, f"Memory usage increased by {memory_increase / (1024*1024):.2f}MB"
        
        print(f"Memory usage: {initial_memory / (1024*1024):.2f}MB -> {final_memory / (1024*1024):.2f}MB (Δ: {memory_increase / (1024*1024):.2f}MB)")

if __name__ == "__main__":
    # Run tests
    pytest.main([__file__, "-v"])
