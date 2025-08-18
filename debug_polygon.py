#!/usr/bin/env python3
"""
Debug Polygon.io API Connection
Simple test to identify connection issues
"""

import asyncio
import aiohttp
import json

async def test_polygon_direct():
    """Test Polygon API directly"""
    api_key = os.getenv("POLYGON_API_KEY", "your-polygon-api-key")
    base_url = "https://api.polygon.io"
    
    print("🔍 Testing Polygon API directly...")
    
    # Test 1: Market Status
    print("\n1. Testing Market Status endpoint...")
    try:
        async with aiohttp.ClientSession() as session:
            url = f"{base_url}/v1/marketstatus/now"
            params = {"apiKey": api_key}
            
            print(f"   URL: {url}")
            print(f"   Params: {params}")
            
            async with session.get(url, params=params) as response:
                print(f"   Status: {response.status}")
                print(f"   Headers: {dict(response.headers)}")
                
                if response.status == 200:
                    data = await response.json()
                    print(f"   ✅ Response: {json.dumps(data, indent=2)}")
                else:
                    text = await response.text()
                    print(f"   ❌ Error Response: {text}")
                    
    except Exception as e:
        print(f"   ❌ Exception: {e}")
        print(f"   Type: {type(e).__name__}")
    
    # Test 2: Ticker Types
    print("\n2. Testing Ticker Types endpoint...")
    try:
        async with aiohttp.ClientSession() as session:
            url = f"{base_url}/v3/reference/ticker/types"
            params = {"apiKey": api_key}
            
            print(f"   URL: {url}")
            
            async with session.get(url, params=params) as response:
                print(f"   Status: {response.status}")
                
                if response.status == 200:
                    data = await response.json()
                    print(f"   ✅ Found {len(data.get('results', []))} ticker types")
                else:
                    text = await response.text()
                    print(f"   ❌ Error Response: {text}")
                    
    except Exception as e:
        print(f"   ❌ Exception: {e}")
    
    # Test 3: Simple Stock Info
    print("\n3. Testing Stock Details endpoint...")
    try:
        async with aiohttp.ClientSession() as session:
            url = f"{base_url}/v3/reference/tickers/AAPL"
            params = {"apiKey": api_key}
            
            print(f"   URL: {url}")
            
            async with session.get(url, params=params) as response:
                print(f"   Status: {response.status}")
                
                if response.status == 200:
                    data = await response.json()
                    if data.get('results'):
                        result = data['results']
                        print(f"   ✅ AAPL: {result.get('name', 'Unknown')} - {result.get('market', 'Unknown')}")
                    else:
                        print(f"   ❌ No results in response")
                else:
                    text = await response.text()
                    print(f"   ❌ Error Response: {text}")
                    
    except Exception as e:
        print(f"   ❌ Exception: {e}")

async def main():
    """Main function"""
    print("🚀 Polygon.io API Debug Test")
    print("=" * 40)
    
    await test_polygon_direct()
    
    print("\n✅ Debug test completed!")

if __name__ == "__main__":
    asyncio.run(main())
