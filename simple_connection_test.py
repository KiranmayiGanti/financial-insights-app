#!/usr/bin/env python3
"""
Simple Weaviate Connection Test
Just testing basic connectivity without collections
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def test_simple_connection():
    """Test just the basic connection"""
    print("🔌 Simple Weaviate Connection Test")
    print("=" * 40)
    
    print(f"URL: {settings.WEAVIATE_URL}")
    print(f"API Key: {settings.WEAVIATE_API_KEY[:20]}...")
    
    try:
        # Just connect
        print("\n1. Connecting to Weaviate...")
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=settings.WEAVIATE_URL,
            auth_credentials=Auth.api_key(settings.WEAVIATE_API_KEY)
        )
        print("✅ Connection successful!")
        
        # Test if ready
        print("\n2. Testing if client is ready...")
        is_ready = client.is_ready()
        print(f"✅ Client ready: {is_ready}")
        
        # Get basic info
        print("\n3. Getting cluster info...")
        meta = client.get_meta()
        print(f"✅ Version: {meta.get('version', 'Unknown')}")
        print(f"✅ Hostname: {meta.get('hostname', 'Unknown')}")
        
        # List existing collections
        print("\n4. Listing existing collections...")
        collections = client.collections.list_all()
        print(f"✅ Collections found: {len(collections)}")
        for col in collections:
            print(f"   - {col.name}")
        
        # Close connection
        client.close()
        print("\n✅ Connection closed successfully")
        
        print("\n🎉 Basic connection test PASSED!")
        return True
        
    except Exception as e:
        print(f"\n❌ Connection failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

if __name__ == "__main__":
    test_simple_connection()
