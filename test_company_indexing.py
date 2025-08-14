#!/usr/bin/env python3
"""
Test Company Indexing with Small Batch
"""

import asyncio
import logging
from app.services.ai.company_indexer import CompanyIndexer

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_small_batch_indexing():
    """Test company indexing with a small batch"""
    print("🚀 Testing Company Indexing with Small Batch")
    print("=" * 50)
    
    try:
        indexer = CompanyIndexer()
        
        # Test with a very small batch
        print("🔄 Testing company indexing with batch_size=2...")
        result = await indexer.index_companies(batch_size=2)
        
        print(f"\n📊 Indexing Results:")
        print(f"   Success: {result['success']}")
        print(f"   Total companies: {result['total_companies']}")
        print(f"   Indexed: {result['indexed_companies']}")
        print(f"   Failed: {result['failed_companies']}")
        if result['success']:
            print(f"   Success rate: {result['success_rate']:.1%}")
        
        # Test indexing status
        print("\n📈 Checking indexing status...")
        status = await indexer.get_indexing_status()
        print(f"   Neo4j companies: {status.get('neo4j_companies', 'N/A')}")
        print(f"   Weaviate companies: {status.get('weaviate_companies', 'N/A')}")
        print(f"   Sync percentage: {status.get('sync_percentage', 'N/A'):.1f}%")
        
        await indexer.close()
        print("\n✅ Company indexing test completed!")
        
    except Exception as e:
        print(f"\n❌ Company indexing test failed: {e}")
        logger.error(f"Company indexing test error: {e}")

if __name__ == "__main__":
    asyncio.run(test_small_batch_indexing())
