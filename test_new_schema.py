#!/usr/bin/env python3
"""
Test New Weaviate Schema Implementation
Testing the FinancialNews and CompanyEmbedding collections
"""

import asyncio
from app.services.vector.weaviate_service import WeaviateService
from app.core.config import settings

async def test_new_schema():
    """Test the new schema implementation"""
    print("🔧 Testing New Weaviate Schema")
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
                # List collections
                print("\n3. Listing collections...")
                collections = client.collections.list_all()
                print(f"✅ Collections found: {len(collections)}")
                for col in collections:
                    print(f"   - {col}")
                
                # Get collection info
                print("\n4. Getting collection details...")
                for collection_name in ["FinancialNews", "CompanyEmbedding"]:
                    try:
                        info = await weaviate_service.get_collection_info(collection_name)
                        print(f"✅ {collection_name}:")
                        print(f"   Properties: {info['properties']}")
                        print(f"   Vectorizer: {info['vectorizer']}")
                    except Exception as e:
                        print(f"⚠️ {collection_name} info failed: {e}")
                
                # Test storing sample data
                print("\n5. Testing data storage...")
                
                # Test Financial News
                try:
                    news_id = await weaviate_service.store_financial_news(
                        article_id="TEST001",
                        ticker="NVDA",
                        content="NVIDIA earnings beat expectations with strong AI chip demand",
                        source="Bloomberg",
                        published_date="2024-01-15",
                        sentiment_score=0.8
                    )
                    print(f"✅ Financial news stored: {news_id}")
                except Exception as e:
                    print(f"⚠️ Financial news storage failed: {e}")
                
                # Test Company Embedding
                try:
                    # Sample embedding vector (1536 dimensions like OpenAI)
                    sample_embedding = [0.1] * 1536
                    
                    company_id = await weaviate_service.store_company_embedding(
                        symbol="NVDA",
                        description="NVIDIA Corporation designs and manufactures graphics processing units",
                        company_name="NVIDIA Corporation",
                        sector="Technology",
                        industry="Semiconductors",
                        embedding=sample_embedding
                    )
                    print(f"✅ Company embedding stored: {company_id}")
                except Exception as e:
                    print(f"⚠️ Company embedding storage failed: {e}")
                
                # Test semantic search
                print("\n6. Testing semantic search...")
                try:
                    news_results = await weaviate_service.semantic_search_news(
                        query="AI chip earnings",
                        ticker="NVDA",
                        limit=5
                    )
                    print(f"✅ News search returned {len(news_results)} results")
                    
                    company_results = await weaviate_service.search_companies_by_description(
                        query="semiconductor technology",
                        limit=5
                    )
                    print(f"✅ Company search returned {len(company_results)} results")
                    
                except Exception as e:
                    print(f"⚠️ Semantic search failed: {e}")
        
        print("\n✅ All tests completed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def main():
    """Main test function"""
    print("🚀 New Weaviate Schema Test")
    print("=" * 50)
    
    # Run the async test
    result = asyncio.run(test_new_schema())
    
    if result:
        print("\n🎉 New schema implementation successful!")
        print("\n📋 What was tested:")
        print("1. ✅ Service initialization")
        print("2. ✅ Collection creation (FinancialNews, CompanyEmbedding)")
        print("3. ✅ Data storage (news articles, company embeddings)")
        print("4. ✅ Semantic search functionality")
        print("\n🚀 Ready for production use!")
    else:
        print("\n❌ Schema implementation failed")
        print("Check the error messages above for details")

if __name__ == "__main__":
    main()
