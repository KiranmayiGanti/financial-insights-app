#!/usr/bin/env python3
"""
Comprehensive API Endpoint Test Suite
Tests all endpoints and provides detailed status report
"""

import asyncio
import aiohttp
import json
import time
from datetime import datetime
from typing import Dict, List, Any
import sys

# Configuration
BASE_URL = "http://127.0.0.1:8000"
TIMEOUT = 10

class EndpointTester:
    def __init__(self):
        self.results = {}
        self.session = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=TIMEOUT))
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def test_endpoint(self, method: str, url: str, name: str, 
                           expected_status: int = 200, 
                           auth_required: bool = False,
                           **kwargs) -> Dict[str, Any]:
        """Test a single endpoint"""
        full_url = f"{BASE_URL}{url}"
        start_time = time.time()
        
        try:
            if method.upper() == "GET":
                async with self.session.get(full_url, **kwargs) as response:
                    status = response.status
                    response_time = time.time() - start_time
                    
                    if status == 200:
                        try:
                            data = await response.json()
                            content = data
                        except:
                            content = await response.text()
                    else:
                        content = await response.text()
                        
            elif method.upper() == "POST":
                async with self.session.post(full_url, **kwargs) as response:
                    status = response.status
                    response_time = time.time() - start_time
                    
                    if status == 200:
                        try:
                            data = await response.json()
                            content = data
                        except:
                            content = await response.text()
                    else:
                        content = await response.text()
            
            # Determine status
            if status == expected_status:
                status_text = "✅ WORKING"
                if auth_required and status == 403:
                    status_text = "✅ WORKING (Auth Required)"
                elif auth_required and status == 200:
                    status_text = "✅ WORKING (No Auth Required)"
            elif status == 403 and auth_required:
                status_text = "✅ WORKING (Auth Required)"
            elif status == 404:
                status_text = "❌ NOT FOUND"
            elif status == 500:
                status_text = "❌ SERVER ERROR"
            else:
                status_text = f"⚠️ UNEXPECTED ({status})"
                
            return {
                "name": name,
                "url": url,
                "method": method,
                "status_code": status,
                "status_text": status_text,
                "response_time": round(response_time, 3),
                "content": content,
                "auth_required": auth_required,
                "working": status in [200, 403] if auth_required else status == 200
            }
            
        except Exception as e:
            response_time = time.time() - start_time
            return {
                "name": name,
                "url": url,
                "method": method,
                "status_code": None,
                "status_text": "❌ CONNECTION ERROR",
                "response_time": round(response_time, 3),
                "content": str(e),
                "auth_required": auth_required,
                "working": False
            }
    
    async def run_all_tests(self):
        """Run all endpoint tests"""
        print("🚀 Starting Comprehensive API Endpoint Test Suite...")
        print(f"📍 Testing against: {BASE_URL}")
        print(f"⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)
        
        # Define all endpoints to test
        endpoints = [
            # Basic endpoints
            ("GET", "/", "Root Endpoint", 200, False),
            ("GET", "/health", "Health Check", 200, False),
            ("GET", "/docs", "API Documentation", 200, False),
            ("GET", "/redoc", "ReDoc Documentation", 200, False),
            
            # API v1 Status
            ("GET", "/api/v1/status", "API Status Overview", 200, False),
            
            # Stocks endpoints
            ("GET", "/api/v1/stocks/", "Stocks Root", 200, False),
            ("GET", "/api/v1/stocks/test", "Stocks Test", 200, False),
            ("GET", "/api/v1/stocks/price/AAPL", "Stock Price (AAPL)", 200, False),
            ("GET", "/api/v1/stocks/company/AAPL", "Company Info (AAPL)", 200, False),
            
            # Analysis endpoints
            ("GET", "/api/v1/analysis/", "Analysis Root", 200, False),
            ("GET", "/api/v1/analysis/test", "Analysis Test", 200, False),
            
            # Insights endpoints
            ("GET", "/api/v1/insights/", "Insights List", 200, False),
            ("GET", "/api/v1/insights/search?query=market", "Insights Search", 200, False),
            
            # LangChain endpoints
            ("GET", "/api/v1/langchain/", "LangChain Root", 200, False),
            
            # Vector Search endpoints (auth required)
            ("GET", "/api/v1/vector/collections", "Vector Collections", 403, True),
            ("GET", "/api/v1/vector/search/semantic?query=test", "Semantic Search", 403, True),
            
            # AI endpoints (auth required)
            ("GET", "/api/v1/ai/financial-analysis/AAPL", "AI Financial Analysis", 403, True),
            
            # Portfolio endpoints (auth required)
            ("GET", "/api/v1/portfolios/", "Portfolios List", 403, True),
            
            # LangChain Chat endpoints (auth required)
            ("GET", "/api/v1/langchain/chat/history", "Chat History", 403, True),
            
            # Screening endpoints
            ("GET", "/api/v1/screening/", "Screening Root", 200, False),
            
            # Cache endpoints
            ("GET", "/api/v1/cache/", "Cache Root", 200, False),
            
            # Orchestrator endpoints
            ("GET", "/api/v1/orchestrator/", "Orchestrator Root", 200, False),
            
            # MCP endpoints
            ("GET", "/api/v1/mcp/", "MCP Root", 200, False),
            
            # Feedback endpoints
            ("GET", "/api/v1/feedback/", "Feedback Root", 200, False),
        ]
        
        # Run tests
        for method, url, name, expected_status, auth_required in endpoints:
            result = await self.test_endpoint(method, url, name, expected_status, auth_required)
            self.results[name] = result
            
            # Print progress
            print(f"{result['status_text']} - {name}")
            if result['status_text'].startswith("❌"):
                print(f"   Error: {result['content'][:100]}...")
            print()
        
        # Generate summary report
        await self.generate_report()
    
    async def generate_report(self):
        """Generate comprehensive test report"""
        print("=" * 80)
        print("📊 COMPREHENSIVE TEST RESULTS")
        print("=" * 80)
        
        # Categorize results
        working = []
        auth_required = []
        not_found = []
        errors = []
        connection_errors = []
        
        for name, result in self.results.items():
            if result['working']:
                if result['auth_required'] and result['status_code'] == 403:
                    auth_required.append(name)
                else:
                    working.append(name)
            elif result['status_text'] == "❌ NOT FOUND":
                not_found.append(name)
            elif result['status_text'] == "❌ CONNECTION ERROR":
                connection_errors.append(name)
            else:
                errors.append(name)
        
        # Print summary
        print(f"✅ WORKING ENDPOINTS ({len(working)}):")
        for endpoint in working:
            print(f"   • {endpoint}")
        
        print(f"\n🔐 AUTHENTICATION REQUIRED ({len(auth_required)}):")
        for endpoint in auth_required:
            print(f"   • {endpoint}")
        
        print(f"\n❌ NOT FOUND ({len(not_found)}):")
        for endpoint in not_found:
            print(f"   • {endpoint}")
        
        print(f"\n⚠️ SERVER ERRORS ({len(errors)}):")
        for endpoint in errors:
            print(f"   • {endpoint}")
        
        print(f"\n🚫 CONNECTION ERRORS ({len(connection_errors)}):")
        for endpoint in connection_errors:
            print(f"   • {endpoint}")
        
        # Overall statistics
        total = len(self.results)
        working_total = len(working) + len(auth_required)
        success_rate = (working_total / total) * 100 if total > 0 else 0
        
        print(f"\n📈 OVERALL STATISTICS:")
        print(f"   Total Endpoints Tested: {total}")
        print(f"   Working: {working_total}")
        print(f"   Success Rate: {success_rate:.1f}%")
        
        # Detailed results
        print(f"\n🔍 DETAILED RESULTS:")
        print("=" * 80)
        for name, result in self.results.items():
            print(f"\n{name}:")
            print(f"   URL: {result['url']}")
            print(f"   Method: {result['method']}")
            print(f"   Status: {result['status_text']}")
            print(f"   Response Time: {result['response_time']}s")
            if result['content'] and len(str(result['content'])) < 200:
                print(f"   Content: {result['content']}")
        
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        if not_found:
            print(f"   • Add root routes to: {', '.join(not_found)}")
        if errors:
            print(f"   • Fix server errors in: {', '.join(errors)}")
        if connection_errors:
            print(f"   • Check server connectivity for: {', '.join(connection_errors)}")
        
        print(f"\n⏰ Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

async def main():
    """Main test runner"""
    async with EndpointTester() as tester:
        await tester.run_all_tests()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\n⏹️ Test interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Test failed with error: {e}")
        sys.exit(1)
