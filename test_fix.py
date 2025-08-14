#!/usr/bin/env python3
"""
Quick test to verify the marketCap fix
"""

import asyncio
from app.services.ai.company_indexer import CompanyIndexer

async def test_marketcap_fix():
    """Test if the marketCap fix works"""
    print("🔧 Testing marketCap fix...")
    
    try:
        indexer = CompanyIndexer()
        
        # Test with a small batch to see if marketCap works
        print("🔄 Testing company indexing with batch_size=1...")
        result = await indexer.index_companies(batch_size=1)
        
        print(f"\n📊 Indexing Results:")
        print(f"   Success: {result['success']}")
        print(f"   Total companies: {result['total_companies']}")
        print(f"   Indexed: {result['indexed_companies']}")
        print(f"   Failed: {result['failed_companies']}")
        
        if result['failed_companies'] > 0:
            print("❌ Still have failures - need to investigate further")
        else:
            print("✅ marketCap fix successful!")
        
        await indexer.close()
        
    except Exception as e:
        print(f"❌ Test failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_marketcap_fix())
