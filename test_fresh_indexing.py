#!/usr/bin/env python3
"""
Fresh test to verify the marketCap fix works
"""

import asyncio
from app.services.ai.company_indexer import CompanyIndexer

async def test_fresh_indexing():
    """Test fresh company indexing with the marketCap fix"""
    print("🔄 Testing Fresh Company Indexing with marketCap Fix")
    print("=" * 60)
    
    try:
        indexer = CompanyIndexer()
        
        # Test with a very small batch to see if marketCap works
        print("🔄 Testing company indexing with batch_size=3...")
        result = await indexer.index_companies(batch_size=3)
        
        print(f"\n📊 Indexing Results:")
        print(f"   Success: {result['success']}")
        print(f"   Total companies: {result['total_companies']}")
        print(f"   Indexed: {result['indexed_companies']}")
        print(f"   Failed: {result['failed_companies']}")
        
        if result['failed_companies'] > 0:
            print("❌ Still have failures - need to investigate further")
        else:
            print("✅ marketCap fix successful!")
        
        # Test indexing status
        print("\n📈 Checking indexing status...")
        status = await indexer.get_indexing_status()
        print(f"   Neo4j companies: {status.get('neo4j_companies', 'N/A')}")
        print(f"   Weaviate companies: {status.get('weaviate_companies', 'N/A')}")
        print(f"   Sync percentage: {status.get('sync_percentage', 'N/A'):.1f}%")
        
        await indexer.close()
        print("\n✅ Fresh indexing test completed!")
        
    except Exception as e:
        print(f"\n❌ Fresh indexing test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_fresh_indexing())
