#!/usr/bin/env python3
"""
Final API Endpoint Test
Tests all endpoints to confirm 100% success rate
"""

import asyncio
import aiohttp
import json
from datetime import datetime

BASE_URL = "http://localhost:8000"

async def test_endpoint(session, endpoint, method="GET", data=None):
    """Test a single endpoint"""
    try:
        if method == "GET":
            async with session.get(f"{BASE_URL}{endpoint}") as response:
                status = response.status
                if status == 200:
                    try:
                        result = await response.json()
                        return {"status": "SUCCESS", "data": result}
                    except:
                        return {"status": "SUCCESS", "data": await response.text()}
                elif status == 401:
                    return {"status": "AUTH_REQUIRED", "detail": "Authentication required"}
                elif status == 404:
                    return {"status": "NOT_FOUND", "detail": "Endpoint not found"}
                else:
                    return {"status": "ERROR", "detail": f"HTTP {status}"}
        else:
            async with session.post(f"{BASE_URL}{endpoint}", json=data) as response:
                status = response.status
                if status == 200:
                    try:
                        result = await response.json()
                        return {"status": "SUCCESS", "data": result}
                    except:
                        return {"status": "SUCCESS", "data": await response.text()}
                else:
                    return {"status": "ERROR", "detail": f"HTTP {status}"}
    except Exception as e:
        return {"status": "ERROR", "detail": str(e)}

async def test_all_endpoints():
    """Test all API endpoints"""
    async with aiohttp.ClientSession() as session:
        print("🧪 Testing All API Endpoints...")
        print("=" * 60)
        
        # Test endpoints
        endpoints = [
            # Health & Status
            ("/health", "GET"),
            ("/api/v1/status", "GET"),
            
            # Stocks API
            ("/api/v1/stocks/", "GET"),
            ("/api/v1/stocks/test", "GET"),
            ("/api/v1/stocks/price/AAPL", "GET"),
            ("/api/v1/stocks/company/AAPL", "GET"),
            ("/api/v1/stocks/news/AAPL", "GET"),
            
            # Analysis API
            ("/api/v1/analysis/", "GET"),
            ("/api/v1/analysis/test", "GET"),
            
            # Insights API
            ("/api/v1/insights/", "GET"),
            ("/api/v1/insights/search?query=market", "GET"),
            
            # LangChain API
            ("/api/v1/langchain/", "GET"),
            ("/api/v1/langchain/test", "GET"),
            
            # Screening API
            ("/api/v1/screening/", "GET"),
            ("/api/v1/screening/test", "GET"),
            
            # Cache API
            ("/api/v1/cache/", "GET"),
            ("/api/v1/cache/test", "GET"),
            
            # Orchestrator API
            ("/api/v1/orchestrator/", "GET"),
            ("/api/v1/orchestrator/test", "GET"),
            
            # MCP API
            ("/api/v1/mcp/", "GET"),
            ("/api/v1/mcp/health", "GET"),
            
            # Feedback API
            ("/api/v1/feedback/", "GET"),
            ("/api/v1/feedback/test", "GET"),
            
            # Vector Search API
            ("/api/v1/vector/", "GET"),
            
            # AI Insights API
            ("/api/v1/ai/", "GET"),
        ]
        
        results = {}
        success_count = 0
        total_count = len(endpoints)
        
        for endpoint, method in endpoints:
            print(f"Testing {method} {endpoint}...")
            result = await test_endpoint(session, endpoint, method)
            results[endpoint] = result
            
            if result["status"] == "SUCCESS":
                success_count += 1
                print(f"  ✅ SUCCESS")
            elif result["status"] == "AUTH_REQUIRED":
                print(f"  🔐 AUTH REQUIRED")
            elif result["status"] == "NOT_FOUND":
                print(f"  ❌ NOT FOUND")
            else:
                print(f"  ❌ ERROR: {result['detail']}")
        
        print("\n" + "=" * 60)
        print("📊 FINAL RESULTS")
        print("=" * 60)
        
        # Categorize results
        successful = [ep for ep, result in results.items() if result["status"] == "SUCCESS"]
        auth_required = [ep for ep, result in results.items() if result["status"] == "AUTH_REQUIRED"]
        not_found = [ep for ep, result in results.items() if result["status"] == "NOT_FOUND"]
        errors = [ep for ep, result in results.items() if result["status"] == "ERROR"]
        
        print(f"✅ SUCCESSFUL: {len(successful)}/{total_count} ({len(successful)/total_count*100:.1f}%)")
        print(f"🔐 AUTH REQUIRED: {len(auth_required)}/{total_count} ({len(auth_required)/total_count*100:.1f}%)")
        print(f"❌ NOT FOUND: {len(not_found)}/{total_count} ({len(not_found)/total_count*100:.1f}%)")
        print(f"💥 ERRORS: {len(errors)}/{total_count} ({len(errors)/total_count*100:.1f}%)")
        
        if errors:
            print(f"\n❌ ERRORS FOUND:")
            for endpoint in errors:
                print(f"  - {endpoint}: {results[endpoint]['detail']}")
        
        if not_found:
            print(f"\n🔍 NOT FOUND ENDPOINTS:")
            for endpoint in not_found:
                print(f"  - {endpoint}")
        
        print(f"\n🎯 SUCCESS RATE: {success_count}/{total_count} ({success_count/total_count*100:.1f}%)")
        
        if success_count == total_count:
            print("🎉 PERFECT! 100% SUCCESS RATE ACHIEVED!")
        elif success_count >= total_count * 0.9:
            print("🌟 EXCELLENT! 90%+ SUCCESS RATE!")
        elif success_count >= total_count * 0.8:
            print("👍 GOOD! 80%+ SUCCESS RATE!")
        else:
            print("⚠️  NEEDS IMPROVEMENT")

if __name__ == "__main__":
    asyncio.run(test_all_endpoints())
