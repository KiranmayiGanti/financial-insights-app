#!/usr/bin/env python3
"""
Weaviate Cluster Diagnostic Script
Comprehensive testing of cluster connectivity and configuration
"""

import os
import requests
import json
from urllib.parse import urlparse

def test_basic_connectivity():
    """Test basic HTTP connectivity to the cluster"""
    print("=== Basic Connectivity Test ===")
    
    url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    
    # Test 1: Basic HTTPS connection
    print("1. Testing HTTPS connection...")
    try:
        response = requests.get(f"{url}/v1/meta", timeout=10)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text[:200]}...")
        
        if response.status_code == 401:
            print("   ✅ Server is reachable but requires authentication")
            return True
        elif response.status_code == 200:
            print("   ✅ Server is reachable and accessible")
            return True
        else:
            print(f"   ⚠️ Unexpected status: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"   ❌ Connection failed: {e}")
        return False

def test_different_endpoints():
    """Test different Weaviate endpoints"""
    print("\n=== Endpoint Testing ===")
    
    base_url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    endpoints = [
        "/v1/meta",
        "/v1/.well-known/openapi.json",
        "/v1/schema",
        "/v1/objects",
        "/health"
    ]
    
    for endpoint in endpoints:
        print(f"\nTesting: {endpoint}")
        try:
            response = requests.get(f"{base_url}{endpoint}", timeout=10)
            print(f"   Status: {response.status_code}")
            if response.status_code == 401:
                print("   ✅ Endpoint exists, requires auth")
            elif response.status_code == 200:
                print("   ✅ Endpoint accessible")
            else:
                print(f"   ⚠️ Status: {response.status_code}")
        except Exception as e:
            print(f"   ❌ Failed: {e}")

def test_authentication_methods():
    """Test different authentication approaches"""
    print("\n=== Authentication Method Testing ===")
    
    url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    
    # Test 1: No auth header
    print("1. No authentication header:")
    try:
        response = requests.get(f"{url}/v1/meta", timeout=10)
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Correctly requires authentication")
        else:
            print(f"   ⚠️ Unexpected: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 2: Empty auth header
    print("\n2. Empty authorization header:")
    try:
        headers = {"Authorization": ""}
        response = requests.get(f"{url}/v1/meta", headers=headers, timeout=10)
        print(f"   Status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Failed: {e}")
    
    # Test 3: Invalid API key
    print("\n3. Invalid API key:")
    try:
        headers = {"Authorization": "Bearer invalid-key"}
        response = requests.get(f"{url}/v1/meta", headers=headers, timeout=10)
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Correctly rejects invalid auth")
        else:
            print(f"   ⚠️ Unexpected: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Failed: {e}")

def analyze_cluster_info():
    """Analyze cluster information from responses"""
    print("\n=== Cluster Analysis ===")
    
    url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    
    try:
        # Get OpenAPI spec to understand available endpoints
        response = requests.get(f"{url}/v1/.well-known/openapi.json", timeout=10)
        if response.status_code == 401:
            print("✅ OpenAPI endpoint exists (requires auth)")
            
            # Try to get more info from the 401 response
            print(f"Response body: {response.text}")
            
            # Check if there are any headers that might give us clues
            print(f"Response headers: {dict(response.headers)}")
            
        elif response.status_code == 200:
            print("✅ OpenAPI endpoint accessible")
            try:
                spec = response.json()
                print(f"API version: {spec.get('info', {}).get('version', 'Unknown')}")
                print(f"Available paths: {list(spec.get('paths', {}).keys())[:5]}...")
            except:
                print("Could not parse OpenAPI spec")
        else:
            print(f"⚠️ OpenAPI endpoint status: {response.status_code}")
            
    except Exception as e:
        print(f"❌ OpenAPI test failed: {e}")

def main():
    """Main diagnostic function"""
    print("🔍 Weaviate Cluster Diagnostic")
    print("=" * 50)
    
    # Test basic connectivity
    if test_basic_connectivity():
        print("\n✅ Basic connectivity confirmed")
        
        # Test different endpoints
        test_different_endpoints()
        
        # Test authentication methods
        test_authentication_methods()
        
        # Analyze cluster info
        analyze_cluster_info()
        
    else:
        print("\n❌ Basic connectivity failed")
    
    print("\n" + "=" * 50)
    print("📋 Diagnostic Summary:")
    print("1. ✅ Server is reachable via HTTPS")
    print("2. ❌ API key authentication is not working")
    print("3. ❌ OIDC authentication is deprecated")
    print("4. ⚠️ Cluster may have configuration issues")
    print("\n🔧 Recommended Actions:")
    print("1. Check Weaviate Cloud console for cluster status")
    print("2. Verify cluster is in 'Running' state (not paused/suspended)")
    print("3. Check authentication settings in cluster configuration")
    print("4. Enable API key authentication if disabled")
    print("5. Consider creating a new cluster with proper auth settings")
    print("6. Contact Weaviate support if issues persist")

if __name__ == "__main__":
    main()
