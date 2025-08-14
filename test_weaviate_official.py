#!/usr/bin/env python3
"""
Official Weaviate Connection Test
Using the exact method from Weaviate documentation
"""

import os
import weaviate
from weaviate.classes.init import Auth

def test_official_connection():
    """Test connection using official Weaviate method"""
    print("=== Official Weaviate Connection Test ===")
    
    # Set environment variables for testing
    os.environ["WEAVIATE_URL"] = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    os.environ["WEAVIATE_API_KEY"] = "ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw"
    
    try:
        print(f"Connecting to: {os.environ['WEAVIATE_URL']}")
        print(f"API Key: {os.environ['WEAVIATE_API_KEY'][:20]}...")
        
        # Connect to Weaviate Cloud using official method
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=os.environ["WEAVIATE_URL"],
            auth_credentials=Auth.api_key(os.environ["WEAVIATE_API_KEY"]),
        )
        
        print("✅ Client created successfully")
        
        # Test connection
        print("Testing connection...")
        is_ready = client.is_ready()
        print(f"✅ Connection ready: {is_ready}")
        
        if is_ready:
            # Try to get cluster info
            try:
                meta = client.get_meta()
                print(f"✅ Cluster info: {meta}")
            except Exception as e:
                print(f"⚠️ Meta query failed: {e}")
            
            # Try to list collections
            try:
                collections = client.collections.list_all()
                print(f"✅ Collections found: {len(collections)}")
                for col in collections:
                    print(f"   - {col.name}")
            except Exception as e:
                print(f"⚠️ Collections query failed: {e}")
        
        # Close connection
        client.close()
        print("✅ Connection closed")
        return True
        
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def test_with_different_urls():
    """Test with different URL formats"""
    print("\n=== Testing Different URL Formats ===")
    
    test_urls = [
        "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud",
        "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud:8080",
        "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud:443"
    ]
    
    api_key = "ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw"
    
    for url in test_urls:
        print(f"\nTesting URL: {url}")
        try:
            client = weaviate.connect_to_weaviate_cloud(
                cluster_url=url,
                auth_credentials=Auth.api_key(api_key),
            )
            
            is_ready = client.is_ready()
            print(f"✅ Connection ready: {is_ready}")
            
            if is_ready:
                print(f"🎉 SUCCESS with URL: {url}")
                client.close()
                return url
            else:
                client.close()
                
        except Exception as e:
            print(f"❌ Failed: {type(e).__name__}: {e}")
    
    return None

def main():
    """Main test function"""
    print("🚀 Official Weaviate Connection Test")
    print("=" * 50)
    
    # Test official method
    if test_official_connection():
        print("\n🎉 Official connection method successful!")
    else:
        print("\n❌ Official connection method failed")
        
        # Try different URL formats
        working_url = test_with_different_urls()
        if working_url:
            print(f"\n🎉 Found working URL: {working_url}")
            print("Update your config.py with this URL!")
        else:
            print("\n❌ All URL formats failed")
    
    print("\n" + "=" * 50)
    print("📋 Next Steps:")
    print("1. Check Weaviate Cloud console for cluster status")
    print("2. Verify cluster is not paused/suspended")
    print("3. Check API key permissions")
    print("4. Ensure cluster is in 'Running' state")

if __name__ == "__main__":
    main()
