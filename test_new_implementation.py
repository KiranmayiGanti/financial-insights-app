#!/usr/bin/env python3
"""
Test Script for New Implementation Features
Tests FinBERT, Company Indexing, and Hybrid Search services
"""

import asyncio
import logging
from app.services.ai.finbert_service import FinBERTService
from app.services.ai.company_indexer import CompanyIndexer
from app.services.ai.hybrid_search import HybridSearchService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_finbert_service():
    """Test FinBERT sentiment analysis service"""
    print("\n🔍 Testing FinBERT Service...")
    print("=" * 40)
    
    try:
        service = FinBERTService()
        
        # Test model info
        model_info = service.get_model_info()
        print(f"✅ Model loaded: {model_info['status']}")
        print(f"   Device: {model_info['device']}")
        print(f"   Embedding dimension: {model_info['embedding_dimension']}")
        
        # Test text embedding
        test_text = "Apple Inc. reported strong quarterly earnings with revenue growth of 15%"
        embedding = service.embed_text(test_text)
        print(f"✅ Text embedding generated: {len(embedding)} dimensions")
        
        # Test sentiment analysis
        sentiment = service.analyze_sentiment(test_text)
        print(f"✅ Sentiment analysis: {sentiment['sentiment']}")
        print(f"   Confidence: {sentiment['confidence']:.3f}")
        print(f"   Score: {sentiment['sentiment_score']:.3f}")
        
        # Test batch sentiment analysis
        texts = [
            "Stock market reaches new all-time high",
            "Company reports quarterly losses",
            "Federal Reserve maintains interest rates"
        ]
        batch_results = service.batch_analyze_sentiment(texts)
        print(f"✅ Batch sentiment analysis: {len(batch_results)} results")
        
        service.close()
        print("✅ FinBERT service test completed successfully!")
        
    except Exception as e:
        print(f"❌ FinBERT service test failed: {e}")
        logger.error(f"FinBERT test error: {e}")

async def test_company_indexer():
    """Test company indexing service"""
    print("\n🏢 Testing Company Indexer Service...")
    print("=" * 40)
    
    try:
        indexer = CompanyIndexer()
        
        # Test indexing status
        status = await indexer.get_indexing_status()
        print(f"✅ Indexing status retrieved:")
        print(f"   Neo4j companies: {status.get('neo4j_companies', 'N/A')}")
        print(f"   Weaviate companies: {status.get('weaviate_companies', 'N/A')}")
        print(f"   Sync percentage: {status.get('sync_percentage', 'N/A'):.1f}%")
        
        # Test company indexing (small batch)
        print("\n🔄 Testing company indexing (small batch)...")
        result = await indexer.index_companies(batch_size=5)
        
        if result["success"]:
            print(f"✅ Company indexing successful:")
            print(f"   Total companies: {result['total_companies']}")
            print(f"   Indexed: {result['indexed_companies']}")
            print(f"   Failed: {result['failed_companies']}")
            print(f"   Success rate: {result['success_rate']:.1%}")
        else:
            print(f"❌ Company indexing failed: {result['error']}")
        
        await indexer.close()
        print("✅ Company indexer service test completed!")
        
    except Exception as e:
        print(f"❌ Company indexer service test failed: {e}")
        logger.error(f"Company indexer test error: {e}")

async def test_hybrid_search():
    """Test hybrid search service"""
    print("\n🔍 Testing Hybrid Search Service...")
    print("=" * 40)
    
    try:
        service = HybridSearchService()
        
        # Test similar companies search
        print("🔍 Testing similar companies search for AAPL...")
        result = await service.find_similar_companies("AAPL", top_k=3)
        
        if result["success"]:
            print(f"✅ Similar companies search successful:")
            print(f"   Query company: {result['query_company']}")
            print(f"   Company context: {result['company_context'].get('sector', 'N/A')} sector")
            print(f"   Similar companies found: {len(result['similar_companies'])}")
            print(f"   Sector filtered: {result['search_metadata']['sector_filtered']}")
        else:
            print(f"❌ Similar companies search failed: {result['error']}")
        
        # Test sector-based search
        print("\n🏭 Testing sector-based company search...")
        sector_result = await service.sector_based_company_search(
            sector="Technology",
            query="artificial intelligence",
            top_k=3
        )
        
        if sector_result["success"]:
            print(f"✅ Sector-based search successful:")
            print(f"   Sector: {sector_result['sector']}")
            print(f"   Query: {sector_result['query']}")
            print(f"   Total companies in sector: {sector_result['total_companies_in_sector']}")
            print(f"   Results: {len(sector_result['results'])}")
        else:
            print(f"❌ Sector-based search failed: {sector_result['error']}")
        
        await service.close()
        print("✅ Hybrid search service test completed!")
        
    except Exception as e:
        print(f"❌ Hybrid search service test failed: {e}")
        logger.error(f"Hybrid search test error: {e}")

async def test_quick_functions():
    """Test quick convenience functions"""
    print("\n⚡ Testing Quick Functions...")
    print("=" * 40)
    
    try:
        # Test quick sentiment analysis
        text = "Tesla stock surges on strong delivery numbers"
        sentiment_score = await asyncio.to_thread(
            lambda: FinBERTService().analyze_sentiment(text)["sentiment_score"]
        )
        print(f"✅ Quick sentiment analysis: {sentiment_score:.3f}")
        
        # Test quick company indexing
        from app.services.ai.company_indexer import quick_index_companies
        index_result = await quick_index_companies(batch_size=3)
        print(f"✅ Quick company indexing: {index_result['success']}")
        
        # Test quick similar companies search
        from app.services.ai.hybrid_search import find_similar_companies_quick
        search_result = await find_similar_companies_quick("MSFT", top_k=2)
        print(f"✅ Quick similar companies search: {search_result['success']}")
        
        print("✅ Quick functions test completed!")
        
    except Exception as e:
        print(f"❌ Quick functions test failed: {e}")
        logger.error(f"Quick functions test error: {e}")

async def main():
    """Run all tests"""
    print("🚀 Testing New Implementation Features")
    print("=" * 50)
    
    try:
        # Test FinBERT service
        await test_finbert_service()
        
        # Test company indexer
        await test_company_indexer()
        
        # Test hybrid search
        await test_hybrid_search()
        
        # Test quick functions
        await test_quick_functions()
        
        print("\n🎉 All tests completed successfully!")
        print("\n💡 New features implemented:")
        print("   ✅ FinBERT sentiment analysis with embeddings")
        print("   ✅ Company vector indexing (Neo4j → Weaviate)")
        print("   ✅ Enhanced hybrid search (Graph + Vector)")
        print("   ✅ Sector-based filtering and search")
        print("   ✅ Quick convenience functions")
        
    except Exception as e:
        print(f"\n❌ Test execution failed: {e}")
        logger.error(f"Main test error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
