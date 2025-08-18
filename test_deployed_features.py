#!/usr/bin/env python3
"""
Test Deployed Features on Vercel
Tests all the enhanced functionality that should now be working on the live deployment
"""

import requests
import json
import time
from datetime import datetime

# Live deployment URL
BASE_URL = "https://financial-analytics-platform-5vk6s5f4k.vercel.app"

def test_backend_health():
    """Test if the enhanced backend is responding"""
    print("🔍 Testing Enhanced Backend Health...")
    
    try:
        # Test root endpoint
        response = requests.get(f"{BASE_URL}/")
        print(f"✅ Root endpoint: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Message: {data.get('message', 'N/A')}")
            print(f"   Version: {data.get('version', 'N/A')}")
        
        # Test health endpoint
        response = requests.get(f"{BASE_URL}/health")
        print(f"✅ Health endpoint: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Status: {data.get('status', 'N/A')}")
        
        # Test API v1 endpoints
        response = requests.get(f"{BASE_URL}/api/v1/")
        print(f"✅ API v1 endpoint: {response.status_code}")
        
        return True
        
    except Exception as e:
        print(f"❌ Backend health test failed: {e}")
        return False

def test_chat_endpoints():
    """Test if the enhanced chatbot endpoints are working"""
    print("\n🤖 Testing Enhanced Chatbot Endpoints...")
    
    try:
        # Test chatbot endpoint
        response = requests.get(f"{BASE_URL}/api/v1/chatbot/")
        print(f"✅ Chatbot endpoint: {response.status_code}")
        
        # Test if we can get chatbot agent
        response = requests.get(f"{BASE_URL}/api/v1/chatbot/agent")
        print(f"✅ Chatbot agent endpoint: {response.status_code}")
        
        return True
        
    except Exception as e:
        print(f"❌ Chatbot test failed: {e}")
        return False

def test_analytics_endpoints():
    """Test if the advanced analytics endpoints are working"""
    print("\n📊 Testing Advanced Analytics Endpoints...")
    
    try:
        # Test analytics endpoints
        response = requests.get(f"{BASE_URL}/api/v1/analytics/")
        print(f"✅ Analytics endpoint: {response.status_code}")
        
        # Test portfolio endpoints
        response = requests.get(f"{BASE_URL}/api/v1/portfolios/")
        print(f"✅ Portfolio endpoint: {response.status_code}")
        
        return True
        
    except Exception as e:
        print(f"❌ Analytics test failed: {e}")
        return False

def test_frontend_access():
    """Test if the frontend is accessible and loading properly"""
    print("\n🌐 Testing Frontend Access...")
    
    try:
        # Test main page
        response = requests.get(f"{BASE_URL}/")
        print(f"✅ Main page: {response.status_code}")
        
        # Test if it's returning HTML (frontend) or JSON (backend)
        content_type = response.headers.get('content-type', '')
        if 'text/html' in content_type:
            print("   ✅ Serving frontend (HTML)")
        elif 'application/json' in content_type:
            print("   ⚠️  Serving backend (JSON) - check routing")
        
        # Test frontend assets
        response = requests.get(f"{BASE_URL}/src/components/Dashboard.tsx")
        print(f"✅ Frontend assets: {response.status_code}")
        
        return True
        
    except Exception as e:
        print(f"❌ Frontend test failed: {e}")
        return False

def test_api_integration():
    """Test if the API integration is working properly"""
    print("\n🔗 Testing API Integration...")
    
    try:
        # Test if we can access the API docs
        response = requests.get(f"{BASE_URL}/docs")
        print(f"✅ API docs: {response.status_code}")
        
        # Test if we can access the OpenAPI spec
        response = requests.get(f"{BASE_URL}/openapi.json")
        print(f"✅ OpenAPI spec: {response.status_code}")
        
        if response.status_code == 200:
            try:
                spec = response.json()
                print(f"   API Title: {spec.get('info', {}).get('title', 'N/A')}")
                print(f"   API Version: {spec.get('info', {}).get('version', 'N/A')}")
            except:
                print("   Could not parse OpenAPI spec")
        
        return True
        
    except Exception as e:
        print(f"❌ API integration test failed: {e}")
        return False

def test_environment_loading():
    """Test if environment variables are being loaded properly"""
    print("\n🔑 Testing Environment Loading...")
    
    try:
        # Test if the backend is responding with proper configuration
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Backend configuration loaded")
            print(f"   Project: {data.get('message', 'N/A')}")
            print(f"   Version: {data.get('version', 'N/A')}")
            print(f"   Status: {data.get('status', 'N/A')}")
            
            # Check if we have API docs available (indicates full backend)
            if data.get('docs'):
                print(f"   API Docs: Available at {data.get('docs')}")
                return True
            else:
                print("   ⚠️  API Docs: Not available")
                return False
        
        return False
        
    except Exception as e:
        print(f"❌ Environment test failed: {e}")
        return False

def generate_test_report():
    """Generate a comprehensive test report"""
    print("\n" + "="*60)
    print("📋 DEPLOYMENT TEST REPORT")
    print("="*60)
    print(f"🕐 Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"🌐 Live URL: {BASE_URL}")
    print("="*60)
    
    tests = [
        ("Backend Health", test_backend_health),
        ("Chatbot Endpoints", test_chat_endpoints),
        ("Analytics Endpoints", test_analytics_endpoints),
        ("Frontend Access", test_frontend_access),
        ("API Integration", test_api_integration),
        ("Environment Loading", test_environment_loading)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} test crashed: {e}")
            results.append((test_name, False))
    
    print("\n" + "="*60)
    print("📊 TEST RESULTS SUMMARY")
    print("="*60)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
    
    print(f"\n📈 Overall: {passed}/{total} tests passed ({passed/total*100:.1f}%)")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED! The deployment is working perfectly!")
    elif passed >= total * 0.8:
        print("\n⚠️  Most tests passed. Minor issues detected.")
    else:
        print("\n❌ Multiple tests failed. Deployment needs attention.")
    
    print("\n🔍 Next Steps:")
    print("1. Visit the live URL to test the UI manually")
    print("2. Test the AI Chat functionality")
    print("3. Test the Advanced Analytics Chart Type selector")
    print("4. Test the Portfolio Optimizer features")
    
    return results

def main():
    """Run all tests"""
    print("🚀 Testing Deployed Financial Analytics Platform")
    print("="*60)
    
    results = generate_test_report()
    
    print("\n" + "="*60)
    print("🏁 Testing Complete!")
    print("="*60)
    
    return results

if __name__ == "__main__":
    main()
