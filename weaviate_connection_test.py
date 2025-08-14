#!/usr/bin/env python3
"""
Weaviate Connection Diagnostic Script
Tests different connection methods and provides detailed error information
"""

import asyncio
import weaviate
import httpx
import time
from urllib.parse import urlparse

def test_basic_connectivity():
    """Test basic network connectivity"""
    print("=== Basic Connectivity Test ===")
    
    host = "87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud"
    
    # Test DNS resolution
    try:
        import socket
        ip = socket.gethostbyname(host)
        print(f"✅ DNS Resolution: {host} -> {ip}")
    except Exception as e:
        print(f"❌ DNS Resolution failed: {e}")
        return False
    
    # Test ping (ICMP)
    try:
        import subprocess
        result = subprocess.run(['ping', '-c', '1', host], 
                              capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print(f"✅ Ping successful")
        else:
            print(f"❌ Ping failed: {result.stderr}")
    except Exception as e:
        print(f"⚠️ Ping test failed: {e}")
    
    return True

def test_http_connections():
    """Test different HTTP connection methods"""
    print("\n=== HTTP Connection Tests ===")
    
    base_host = "87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud"
    test_urls = [
        f"https://{base_host}",
        f"https://{base_host}:8080",
        f"http://{base_host}:8080",
        f"https://{base_host}:443"
    ]
    
    for url in test_urls:
        print(f"\nTesting: {url}")
        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.get(url)
                print(f"✅ Status: {response.status_code}")
                print(f"   Headers: {dict(response.headers)}")
        except httpx.ConnectTimeout:
            print(f"❌ Connection timeout")
        except httpx.ConnectError as e:
            print(f"❌ Connection error: {e}")
        except Exception as e:
            print(f"❌ Error: {e}")

def test_weaviate_connection():
    """Test Weaviate client connection"""
    print("\n=== Weaviate Client Test ===")
    
    api_key = "ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw"
    
    # Test different URL formats
    test_urls = [
        "https://87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud",
        "https://87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud:8080",
        "http://87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud:8080"
    ]
    
    for url in test_urls:
        print(f"\nTesting Weaviate connection to: {url}")
        try:
            client = weaviate.connect_to_weaviate_cloud(
                cluster_url=url,
                auth_credentials=weaviate.classes.init.Auth.api_key(api_key)
            )
            
            # Try to connect
            client.connect()
            print(f"✅ Connection successful!")
            
            # Test basic operations
            try:
                collections = client.collections.list_all()
                print(f"   Collections: {len(collections)} found")
                client.close()
                return True
            except Exception as e:
                print(f"   Collections query failed: {e}")
                client.close()
                
        except Exception as e:
            print(f"❌ Connection failed: {e}")
            print(f"   Error type: {type(e).__name__}")
    
    return False

def test_with_headers():
    """Test connection with custom headers"""
    print("\n=== Custom Headers Test ===")
    
    base_host = "87056395-7544-4eb2-a990-1856b080bec7.weaviate.cloud"
    url = f"https://{base_host}"
    
    headers = {
        "User-Agent": "Weaviate-Python-Client/4.16.7",
        "Accept": "application/json",
        "Authorization": f"Bearer ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw"
    }
    
    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.get(url, headers=headers)
            print(f"✅ Status: {response.status_code}")
            print(f"   Response: {response.text[:200]}...")
    except Exception as e:
        print(f"❌ Custom headers test failed: {e}")

def main():
    """Main diagnostic function"""
    print("🔍 Weaviate Connection Diagnostics")
    print("=" * 50)
    
    # Test basic connectivity
    if not test_basic_connectivity():
        print("\n❌ Basic connectivity failed. Check your network connection.")
        return
    
    # Test HTTP connections
    test_http_connections()
    
    # Test Weaviate client
    if test_weaviate_connection():
        print("\n🎉 Weaviate connection successful!")
    else:
        print("\n❌ All Weaviate connection attempts failed.")
    
    # Test with custom headers
    test_with_headers()
    
    print("\n" + "=" * 50)
    print("📋 Diagnostic Summary:")
    print("1. Check Weaviate Cloud console for cluster status")
    print("2. Verify cluster is not paused/suspended")
    print("3. Check if there are specific connection requirements")
    print("4. Verify API key permissions")
    print("5. Check if cluster requires specific network access")

if __name__ == "__main__":
    main()
