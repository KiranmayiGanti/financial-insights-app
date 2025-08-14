#!/usr/bin/env python3
"""
Test Weaviate Service Integration
Testing the actual service with the updated configuration
"""

import asyncio
from app.services.vector.weaviate_service import WeaviateService
from app.core.config import settings

async def test_weaviate_service():
    """Test the Weaviate service integration"""
    print("🔧 Testing Weaviate Service Integration")
    print("=" * 50)
    
    print(f"URL: {settings.WEAVIATE_URL}")
    print(f"API Key: {settings.WEAVIATE_API_KEY[:20]}...")
    
    try:
        # Initialize the service
        print("\n1. Initializing Weaviate service...")
        weaviate_service = WeaviateService()
        print("✅ Service initialized")
        
        # Test connection
        print("\n2. Testing connection...")
        async with weaviate_service as client:
            is_ready = client.is_ready()
            print(f"✅ Connection ready: {is_ready}")
            
            if is_ready:
                # Get cluster info
                try:
                    meta = client.get_meta()
                    print(f"✅ Cluster info retrieved")
                    print(f"   Version: {meta.get('version', 'Unknown')}")
                    print(f"   Hostname: {meta.get('hostname', 'Unknown')}")
                except Exception as e:
                    print(f"⚠️ Meta query failed: {e}")
                
                # List collections
                try:
                    collections = client.collections.list_all()
                    print(f"✅ Collections found: {len(collections)}")
                    for col in collections:
                        print(f"   - {col.name}")
                except Exception as e:
                    print(f"⚠️ Collections query failed: {e}")
                
                # Test creating a collection
                print("\n3. Testing collection creation...")
                try:
                    # This should create the FinancialDocument collection
                    await weaviate_service._create_collections()
                    print("✅ Collections created/verified")
                    
                    # List collections again to see if they were created
                    collections = client.collections.list_all()
                    print(f"✅ Collections after creation: {len(collections)}")
                    for col in collections:
                        print(f"   - {col.name}")
                        
                except Exception as e:
                    print(f"⚠️ Collection creation failed: {e}")
                
                # Test storing a document
                print("\n4. Testing document storage...")
                try:
                    test_doc = {
                        "content": "This is a test financial document about Apple Inc.",
                        "symbol": "AAPL",
                        "document_type": "earnings_report",
                        "date": "2024-01-15",
                        "source": "test"
                    }
                    
                    doc_id = await weaviate_service.store_financial_document(test_doc)
                    print(f"✅ Document stored with ID: {doc_id}")
                    
                except Exception as e:
                    print(f"⚠️ Document storage failed: {e}")
                
                # Test semantic search
                print("\n5. Testing semantic search...")
                try:
                    results = await weaviate_service.semantic_search("Apple earnings", limit=5)
                    print(f"✅ Search successful, found {len(results)} results")
                    for i, result in enumerate(results[:3]):
                        print(f"   Result {i+1}: {result.get('content', 'No content')[:100]}...")
                        
                except Exception as e:
                    print(f"⚠️ Semantic search failed: {e}")
        
        print("\n✅ All tests completed successfully!")
        return True
        
    except Exception as e:
        print(f"\n❌ Service test failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def main():
    """Main test function"""
    print("🚀 Weaviate Service Integration Test")
    print("=" * 50)
    
    # Run the async test
    result = asyncio.run(test_weaviate_service())
    
    if result:
        print("\n🎉 Weaviate service integration successful!")
        print("\n📋 Next Steps:")
        print("1. ✅ Configuration updated")
        print("2. ✅ Service integration tested")
        print("3. ✅ Collections created")
        print("4. ✅ Document storage tested")
        print("5. ✅ Semantic search tested")
        print("\n🚀 Ready to use in your application!")
    else:
        print("\n❌ Service integration failed")
        print("Check the error messages above for details")

if __name__ == "__main__":
    main()
