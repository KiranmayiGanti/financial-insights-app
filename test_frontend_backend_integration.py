#!/usr/bin/env python3
"""
Test frontend-backend integration for the hybrid deployment
"""

import requests
import json

def test_frontend_access():
    """Test if frontend is accessible"""
    print("🌐 Testing frontend access...")
    try:
        response = requests.get("https://financial-analytics-platform-ntjrurjib.vercel.app/", timeout=10)
        if response.status_code == 200:
            print("✅ Frontend accessible")
            return True
        else:
            print(f"❌ Frontend returned status: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Frontend access failed: {e}")
        return False

def test_backend_from_frontend_perspective():
    """Test backend endpoints that frontend would call"""
    print("\n🔗 Testing backend endpoints from frontend perspective...")
    
    backend_url = "https://financial-analytics-backend.fly.dev"
    
    # Test health endpoint
    try:
        response = requests.get(f"{backend_url}/health", timeout=10)
        if response.status_code == 200:
            print("✅ Backend health endpoint accessible")
        else:
            print(f"❌ Backend health endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend health check failed: {e}")
        return False
    
    # Test API status endpoint
    try:
        response = requests.get(f"{backend_url}/api/v1/status", timeout=10)
        if response.status_code == 200:
            print("✅ Backend API status endpoint accessible")
        else:
            print(f"❌ Backend API status endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend API status check failed: {e}")
        return False
    
    # Test chat endpoint
    try:
        payload = {"message": "Test message from integration test"}
        response = requests.post(
            f"{backend_url}/api/v1/langchain/chat/send",
            json=payload,
            timeout=30
        )
        if response.status_code == 200:
            print("✅ Backend chat endpoint accessible")
        else:
            print(f"❌ Backend chat endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend chat check failed: {e}")
        return False
    
    return True

def test_cors_configuration():
    """Test CORS configuration for frontend-backend communication"""
    print("\n🌐 Testing CORS configuration...")
    
    backend_url = "https://financial-analytics-backend.fly.dev"
    frontend_origin = "https://financial-analytics-platform-ntjrurjib.vercel.app"
    
    try:
        headers = {
            'Origin': frontend_origin,
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'Content-Type'
        }
        response = requests.options(f"{backend_url}/api/v1/langchain/chat/send", headers=headers, timeout=10)
        
        if response.status_code == 200:
            cors_headers = response.headers
            print("✅ CORS preflight successful")
            
            # Check if CORS headers are properly set
            if 'access-control-allow-origin' in cors_headers:
                print(f"✅ CORS origin header: {cors_headers['access-control-allow-origin']}")
            else:
                print("⚠️  CORS origin header missing")
                
            return True
        else:
            print(f"❌ CORS preflight failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ CORS test failed: {e}")
        return False

def main():
    """Run all integration tests"""
    print("🚀 Frontend-Backend Integration Test")
    print("=" * 50)
    
    results = {}
    
    # Test frontend access
    results['frontend_access'] = test_frontend_access()
    
    # Test backend endpoints
    results['backend_endpoints'] = test_backend_from_frontend_perspective()
    
    # Test CORS configuration
    results['cors_configuration'] = test_cors_configuration()
    
    # Print summary
    print("\n" + "=" * 50)
    print("📊 INTEGRATION TEST SUMMARY")
    print("=" * 50)
    
    total_tests = len(results)
    successful_tests = sum(results.values())
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
    
    print(f"\nSuccess Rate: {(successful_tests / total_tests) * 100:.1f}%")
    
    if successful_tests == total_tests:
        print("\n🎉 All integration tests passed! Your hybrid deployment is working perfectly!")
        print("\n🔗 Your application is now live at:")
        print(f"   Frontend: https://financial-analytics-platform-ntjrurjib.vercel.app")
        print(f"   Backend:  https://financial-analytics-backend.fly.dev")
        print("\n💡 The chat should now work with real AI responses!")
    else:
        print(f"\n⚠️  {total_tests - successful_tests} test(s) failed. Check the details above.")
    
    return successful_tests == total_tests

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
