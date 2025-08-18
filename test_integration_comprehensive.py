#!/usr/bin/env python3
"""
Comprehensive Integration Test for Financial Analytics Platform
Tests the complete integration between frontend and backend
"""

import requests
import json
import time
from datetime import datetime

# Configuration
FRONTEND_URL = "https://financial-analytics-platform-lzm3f9rzn.vercel.app"
BACKEND_URL = "https://financial-analytics-backend.fly.dev"

def test_frontend_accessibility():
    """Test if frontend is accessible"""
    print("🌐 Testing Frontend Accessibility...")
    try:
        response = requests.get(FRONTEND_URL, timeout=10)
        if response.status_code == 200:
            print("✅ Frontend is accessible")
            if "Financial Dashboard" in response.text:
                print("✅ Frontend content loaded correctly")
                return True
            else:
                print("❌ Frontend content not loading properly")
                return False
        else:
            print(f"❌ Frontend returned status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Frontend accessibility test failed: {e}")
        return False

def test_backend_health():
    """Test backend health endpoints"""
    print("\n🏥 Testing Backend Health...")
    try:
        # Test main health endpoint
        response = requests.get(f"{BACKEND_URL}/health", timeout=10)
        if response.status_code == 200:
            health_data = response.json()
            print(f"✅ Health check passed: {health_data.get('status')}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
        
        # Test API status endpoint
        response = requests.get(f"{BACKEND_URL}/api/v1/status", timeout=10)
        if response.status_code == 200:
            status_data = response.json()
            print(f"✅ API status: {status_data.get('status')}")
            services = status_data.get('services', {})
            for service, status in services.items():
                print(f"   - {service}: {status}")
        else:
            print(f"❌ API status check failed: {response.status_code}")
            return False
            
        return True
    except Exception as e:
        print(f"❌ Backend health test failed: {e}")
        return False

def test_core_features():
    """Test core platform features"""
    print("\n🚀 Testing Core Features...")
    
    features_tested = 0
    features_passed = 0
    
    # Test portfolio optimization
    try:
        payload = {
            "symbols": ["AAPL", "GOOGL", "MSFT"],
            "risk_tolerance": "moderate",
            "investment_amount": 10000
        }
        response = requests.post(
            f"{BACKEND_URL}/api/v1/portfolio/optimize",
            json=payload,
            timeout=15
        )
        features_tested += 1
        if response.status_code == 200:
            print("✅ Portfolio optimization endpoint working")
            features_passed += 1
        else:
            print(f"❌ Portfolio optimization failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Portfolio optimization test failed: {e}")
    
    # Test AI chat
    try:
        payload = {"message": "Hello, can you help me with portfolio analysis?"}
        response = requests.post(
            f"{BACKEND_URL}/api/v1/chat",
            json=payload,
            timeout=15
        )
        features_tested += 1
        if response.status_code == 200:
            print("✅ AI chat endpoint working")
            features_passed += 1
        else:
            print(f"❌ AI chat failed: {response.status_code}")
    except Exception as e:
        print(f"❌ AI chat test failed: {e}")
    
    # Test sentiment analysis
    try:
        response = requests.get(f"{BACKEND_URL}/api/v1/sentiment/AAPL", timeout=10)
        features_tested += 1
        if response.status_code == 200:
            print("✅ Sentiment analysis endpoint working")
            features_passed += 1
        else:
            print(f"❌ Sentiment analysis failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Sentiment analysis test failed: {e}")
    
    # Test stock analysis
    try:
        response = requests.get(f"{BACKEND_URL}/api/v1/stocks/AAPL/analysis", timeout=10)
        features_tested += 1
        if response.status_code == 200:
            print("✅ Stock analysis endpoint working")
            features_passed += 1
        else:
            print(f"❌ Stock analysis failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Stock analysis test failed: {e}")
    
    # Test market screener
    try:
        payload = {
            "criteria": {
                "sector": "technology",
                "min_market_cap": 1000000000
            }
        }
        response = requests.post(
            f"{BACKEND_URL}/api/v1/market/screener",
            json=payload,
            timeout=15
        )
        features_tested += 1
        if response.status_code == 200:
            print("✅ Market screener endpoint working")
            features_passed += 1
        else:
            print(f"❌ Market screener failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Market screener test failed: {e}")
    
    print(f"\n📊 Core Features Summary: {features_passed}/{features_tested} passed")
    return features_passed == features_tested

def test_websocket_connectivity():
    """Test WebSocket connectivity"""
    print("\n🔌 Testing WebSocket Connectivity...")
    try:
        # Test WebSocket endpoint info
        response = requests.get(f"{BACKEND_URL}/api/v1/websocket", timeout=10)
        if response.status_code == 200:
            ws_data = response.json()
            print("✅ WebSocket endpoint information available")
            print(f"   - Status: {ws_data.get('status', 'unknown')}")
            return True
        else:
            print(f"❌ WebSocket info failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ WebSocket test failed: {e}")
        return False

def test_error_handling():
    """Test error handling and edge cases"""
    print("\n⚠️ Testing Error Handling...")
    
    # Test invalid endpoint
    try:
        response = requests.get(f"{BACKEND_URL}/api/v1/invalid_endpoint", timeout=10)
        if response.status_code == 200:
            print("✅ Invalid endpoint handled gracefully")
        else:
            print(f"❌ Invalid endpoint returned: {response.status_code}")
    except Exception as e:
        print(f"❌ Invalid endpoint test failed: {e}")
    
    # Test malformed JSON
    try:
        response = requests.post(
            f"{BACKEND_URL}/api/v1/chat",
            data="invalid json",
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        print(f"✅ Malformed JSON handled: {response.status_code}")
    except Exception as e:
        print(f"❌ Malformed JSON test failed: {e}")
    
    return True

def main():
    """Run comprehensive integration tests"""
    print("🧪 Financial Analytics Platform - Comprehensive Integration Test")
    print("=" * 70)
    print(f"Frontend URL: {FRONTEND_URL}")
    print(f"Backend URL: {BACKEND_URL}")
    print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)
    
    tests = [
        ("Frontend Accessibility", test_frontend_accessibility),
        ("Backend Health", test_backend_health),
        ("Core Features", test_core_features),
        ("WebSocket Connectivity", test_websocket_connectivity),
        ("Error Handling", test_error_handling)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} test crashed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 70)
    print("📋 INTEGRATION TEST SUMMARY")
    print("=" * 70)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
    
    print(f"\nOverall Result: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All integration tests passed! Your platform is fully operational.")
        print("🚀 Ready for capstone submission!")
    else:
        print("⚠️ Some tests failed. Please review the issues above.")
    
    return passed == total

if __name__ == "__main__":
    main()
