#!/usr/bin/env python3
"""
Debug Weaviate Service Initialization
Isolating the issue with service initialization
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def debug_connection():
    """Debug the connection step by step"""
    print("🔍 Debugging Weaviate Service Connection")
    print("=" * 50)
    
    print(f"1. Settings loaded:")
    print(f"   URL: {settings.WEAVIATE_URL}")
    print(f"   API Key: {settings.WEAVIATE_API_KEY[:20]}...")
    
    print(f"\n2. Testing direct connection...")
    try:
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=settings.WEAVIATE_URL,
            auth_credentials=Auth.api_key(settings.WEAVIATE_API_KEY)
        )
        print("✅ Direct connection successful")
        
        # Test if it's ready
        is_ready = client.is_ready()
        print(f"✅ Client ready: {is_ready}")
        
        # Get meta info
        meta = client.get_meta()
        print(f"✅ Meta info: {meta.get('version', 'Unknown')}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"❌ Direct connection failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def debug_service_import():
    """Debug the service import and initialization"""
    print(f"\n3. Testing service import...")
    try:
        from app.services.vector.weaviate_service import WeaviateService
        print("✅ Service import successful")
        
        print(f"\n4. Testing service initialization...")
        service = WeaviateService()
        print("✅ Service initialization successful")
        
        return True
        
    except Exception as e:
        print(f"❌ Service test failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def main():
    """Main debug function"""
    print("🚀 Weaviate Service Debug")
    print("=" * 50)
    
    # Test 1: Direct connection
    if debug_connection():
        print("\n✅ Direct connection works")
        
        # Test 2: Service import and initialization
        if debug_service_import():
            print("\n🎉 All tests passed!")
        else:
            print("\n❌ Service initialization failed")
    else:
        print("\n❌ Direct connection failed")

if __name__ == "__main__":
    main()
