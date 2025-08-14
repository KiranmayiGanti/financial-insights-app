#!/usr/bin/env python3
"""
Fixed Weaviate Connection Test
Correcting the syntax errors from the original code
"""

import os
import weaviate
from weaviate.classes.init import Auth

def test_connection():
    """Test Weaviate connection with corrected syntax"""
    
    # Set the credentials directly (not as environment variables)
    weaviate_url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    weaviate_api_key = "ODg0eXRaWHpXbGF0SDRkVV8vUmRMcG82WnppNkNocHBWRmZCdk1NYThYYWhSZTdLWWpDLzA2NkJGV3BzPV92MjAw"
    
    print(f"Connecting to: {weaviate_url}")
    print(f"API Key: {weaviate_api_key[:20]}...")
    
    try:
        # Connect to Weaviate Cloud
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=weaviate_url,
            auth_credentials=Auth.api_key(weaviate_api_key),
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

def test_with_environment_variables():
    """Test using proper environment variable syntax"""
    print("\n=== Testing with Environment Variables ===")
    
    # Set environment variables properly
    os.environ["WEAVIATE_URL"] = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    os.environ["WEAVIATE_API_KEY"] = "ODg0eXRaWHpXbGF0SDRkVV8vUmRMcG82WnppNkNocHBWRmZCdk1NYThYYWhSZTdLWWpDLzA2NkJGV3BzPV92MjAw"
    
    try:
        weaviate_url = os.environ["WEAVIATE_URL"]
        weaviate_api_key = os.environ["WEAVIATE_API_KEY"]
        
        print(f"From env - URL: {weaviate_url}")
        print(f"From env - API Key: {weaviate_api_key[:20]}...")
        
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=weaviate_url,
            auth_credentials=Auth.api_key(weaviate_api_key),
        )
        
        print("✅ Environment variable connection successful")
        is_ready = client.is_ready()
        print(f"✅ Connection ready: {is_ready}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"❌ Environment variable connection failed: {e}")
        return False

def main():
    """Main test function"""
    print("🔧 Fixed Weaviate Connection Test")
    print("=" * 50)
    
    # Test with direct values
    print("Testing with direct values...")
    if test_connection():
        print("\n🎉 Direct connection successful!")
    else:
        print("\n❌ Direct connection failed")
    
    # Test with environment variables
    print("\nTesting with environment variables...")
    if test_with_environment_variables():
        print("\n🎉 Environment variable connection successful!")
    else:
        print("\n❌ Environment variable connection failed")
    
    print("\n" + "=" * 50)
    print("📋 Summary:")
    print("1. Fixed syntax errors in the original code")
    print("2. Tested both direct values and environment variables")
    print("3. Used proper Weaviate client v4.x syntax")

if __name__ == "__main__":
    main()
