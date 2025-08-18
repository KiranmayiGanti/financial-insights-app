#!/usr/bin/env python3
"""
Test script for Fly.io + Vercel hybrid deployment
Tests backend connectivity, WebSocket support, and frontend integration
"""

import asyncio
import json
import requests
import websockets
import time
from typing import Dict, Any

class HybridDeploymentTester:
    def __init__(self):
        self.backend_url = "https://financial-analytics-backend.fly.dev"
        self.frontend_url = None  # Will be set after Vercel deployment
        self.test_results = {}
        
    def test_backend_health(self) -> Dict[str, Any]:
        """Test backend health endpoint"""
        print("🏥 Testing backend health...")
        try:
            response = requests.get(f"{self.backend_url}/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Backend healthy: {data}")
                return {"status": "success", "data": data}
            else:
                print(f"❌ Backend unhealthy: {response.status_code}")
                return {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ Backend health check failed: {e}")
            return {"status": "error", "error": str(e)}
    
    def test_backend_api_status(self) -> Dict[str, Any]:
        """Test backend API status endpoint"""
        print("📊 Testing backend API status...")
        try:
            response = requests.get(f"{self.backend_url}/api/v1/status", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ API status: {data}")
                return {"status": "success", "data": data}
            else:
                print(f"❌ API status failed: {response.status_code}")
                return {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ API status check failed: {e}")
            return {"status": "error", "error": str(e)}
    
    def test_chat_endpoint(self) -> Dict[str, Any]:
        """Test chat endpoint"""
        print("💬 Testing chat endpoint...")
        try:
            payload = {"message": "Hello, this is a test message"}
            response = requests.post(
                f"{self.backend_url}/api/v1/langchain/chat/send",
                json=payload,
                timeout=30
            )
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Chat response: {data.get('response', 'No response')[:100]}...")
                return {"status": "success", "data": data}
            else:
                print(f"❌ Chat failed: {response.status_code}")
                return {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ Chat test failed: {e}")
            return {"status": "error", "error": str(e)}
    
    async def test_websocket_connection(self) -> Dict[str, Any]:
        """Test WebSocket connection"""
        print("🔌 Testing WebSocket connection...")
        try:
            ws_url = f"wss://financial-analytics-backend.fly.dev/ws"
            async with websockets.connect(ws_url, timeout=10) as websocket:
                # Send test message
                test_message = {
                    "action": "subscribe",
                    "symbols": ["AAPL", "GOOGL"]
                }
                await websocket.send(json.dumps(test_message))
                
                # Wait for response
                try:
                    response = await asyncio.wait_for(websocket.recv(), timeout=5)
                    data = json.loads(response)
                    print(f"✅ WebSocket response: {data}")
                    return {"status": "success", "data": data}
                except asyncio.TimeoutError:
                    print("⚠️  WebSocket connected but no response received")
                    return {"status": "warning", "message": "Connected but no response"}
                    
        except Exception as e:
            print(f"❌ WebSocket test failed: {e}")
            return {"status": "error", "error": str(e)}
    
    def test_stock_endpoints(self) -> Dict[str, Any]:
        """Test stock-related endpoints"""
        print("📈 Testing stock endpoints...")
        results = {}
        
        # Test stock price endpoint
        try:
            response = requests.get(f"{self.backend_url}/api/v1/stocks/price/AAPL", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Stock price: {data}")
                results["stock_price"] = {"status": "success", "data": data}
            else:
                print(f"❌ Stock price failed: {response.status_code}")
                results["stock_price"] = {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ Stock price test failed: {e}")
            results["stock_price"] = {"status": "error", "error": str(e)}
        
        # Test company info endpoint
        try:
            response = requests.get(f"{self.backend_url}/api/v1/stocks/company/AAPL", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Company info: {data}")
                results["company_info"] = {"status": "success", "data": data}
            else:
                print(f"❌ Company info failed: {response.status_code}")
                results["company_info"] = {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ Company info test failed: {e}")
            results["company_info"] = {"status": "error", "error": str(e)}
        
        return results
    
    def test_cors_configuration(self) -> Dict[str, Any]:
        """Test CORS configuration"""
        print("🌐 Testing CORS configuration...")
        try:
            headers = {
                'Origin': 'https://vercel.app',
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'Content-Type'
            }
            response = requests.options(f"{self.backend_url}/api/v1/langchain/chat/send", headers=headers)
            
            if response.status_code == 200:
                cors_headers = response.headers
                print(f"✅ CORS headers: {dict(cors_headers)}")
                return {"status": "success", "headers": dict(cors_headers)}
            else:
                print(f"❌ CORS preflight failed: {response.status_code}")
                return {"status": "error", "code": response.status_code}
        except Exception as e:
            print(f"❌ CORS test failed: {e}")
            return {"status": "error", "error": str(e)}
    
    def run_all_tests(self) -> Dict[str, Any]:
        """Run all tests and return results"""
        print("🚀 Starting hybrid deployment tests...")
        print(f"🔗 Backend URL: {self.backend_url}")
        print("=" * 60)
        
        # Run synchronous tests
        self.test_results["backend_health"] = self.test_backend_health()
        self.test_results["api_status"] = self.test_backend_api_status()
        self.test_results["chat_endpoint"] = self.test_chat_endpoint()
        self.test_results["stock_endpoints"] = self.test_stock_endpoints()
        self.test_results["cors_configuration"] = self.test_cors_configuration()
        
        # Run async tests
        print("\n" + "=" * 60)
        print("🔄 Running async tests...")
        
        async def run_async_tests():
            self.test_results["websocket"] = await self.test_websocket_connection()
        
        asyncio.run(run_async_tests())
        
        return self.test_results
    
    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        successful_tests = sum(1 for result in self.test_results.values() 
                             if isinstance(result, dict) and result.get("status") == "success")
        warning_tests = sum(1 for result in self.test_results.values() 
                           if isinstance(result, dict) and result.get("status") == "warning")
        failed_tests = total_tests - successful_tests - warning_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Successful: {successful_tests}")
        print(f"⚠️  Warnings: {warning_tests}")
        print(f"❌ Failed: {failed_tests}")
        
        print(f"\nSuccess Rate: {(successful_tests / total_tests) * 100:.1f}%")
        
        if failed_tests == 0:
            print("\n🎉 All critical tests passed! Your hybrid deployment is working.")
        else:
            print(f"\n⚠️  {failed_tests} test(s) failed. Check the details above.")
        
        return {
            "total": total_tests,
            "successful": successful_tests,
            "warnings": warning_tests,
            "failed": failed_tests,
            "success_rate": (successful_tests / total_tests) * 100
        }

def main():
    """Main test function"""
    tester = HybridDeploymentTester()
    
    try:
        # Run all tests
        results = tester.run_all_tests()
        
        # Print summary
        summary = tester.print_summary()
        
        # Save results to file
        with open("hybrid_test_results.json", "w") as f:
            json.dump({
                "timestamp": time.time(),
                "backend_url": tester.backend_url,
                "results": results,
                "summary": summary
            }, f, indent=2)
        
        print(f"\n📝 Results saved to: hybrid_test_results.json")
        
        return summary["success_rate"] >= 80  # Return True if 80%+ success rate
        
    except Exception as e:
        print(f"❌ Test execution failed: {e}")
        return False

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
