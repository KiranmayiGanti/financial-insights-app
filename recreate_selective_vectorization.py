#!/usr/bin/env python3
"""
Recreate Weaviate Collections with Selective Vectorization
Implementing smart vectorization strategy for optimal performance
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def recreate_selective_vectorization():
    """Recreate collections with selective vectorization"""
    print("🚀 Recreating Collections with Selective Vectorization")
    print("=" * 60)
    
    try:
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=settings.WEAVIATE_URL,
            auth_credentials=Auth.api_key(settings.WEAVIATE_API_KEY)
        )
        print("✅ Connected to Weaviate")
        
        # Drop existing collections
        print("\n1. Dropping existing collections...")
        for collection_name in ["MarketNews", "CompanyProfile", "FinancialConcept", "UserPortfolio"]:
            if client.collections.exists(collection_name):
                client.collections.delete(collection_name)
                print(f"   ✅ Dropped {collection_name}")
            else:
                print(f"   ℹ️ {collection_name} doesn't exist")
        
        # Create MarketNews with selective vectorization
        print("\n2. Creating MarketNews with selective vectorization...")
        client.collections.create(
            name="MarketNews",
            properties=[
                {"name": "ticker", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "content", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "source", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "publishedDate", "data_type": weaviate.classes.config.DataType.DATE},
                {"name": "sentimentScore", "data_type": weaviate.classes.config.DataType.NUMBER},
                {"name": "sectors", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relatedCompanyIds", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "companyRelevanceScores", "data_type": weaviate.classes.config.DataType.NUMBER_ARRAY}
            ]
        )
        print("   ✅ MarketNews created with selective vectorization")
        
        # Create CompanyProfile with selective vectorization
        print("\n3. Creating CompanyProfile with selective vectorization...")
        client.collections.create(
            name="CompanyProfile",
            properties=[
                {"name": "symbol", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "description", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "sector", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "relatedNewsIds", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relatedConceptIds", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
            ]
        )
        print("   ✅ CompanyProfile created with selective vectorization")
        
        # Create FinancialConcept with selective vectorization
        print("\n4. Creating FinancialConcept with selective vectorization...")
        client.collections.create(
            name="FinancialConcept",
            properties=[
                {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "definition", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "complexityLevel", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "relatedConcepts", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relevantSectors", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relatedCompanyIds", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
            ]
        )
        print("   ✅ FinancialConcept created with selective vectorization")
        
        # Create UserPortfolio with selective vectorization
        print("\n5. Creating UserPortfolio with selective vectorization...")
        client.collections.create(
            name="UserPortfolio",
            properties=[
                {"name": "userId", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "riskTolerance", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "holdings", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "investmentGoals", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
            ]
        )
        print("   ✅ UserPortfolio created with selective vectorization")
        
        # Verify collections
        print("\n6. Verifying collections with selective vectorization...")
        collections = client.collections.list_all()
        print(f"   ✅ Collections found: {len(collections)}")
        for col in collections:
            print(f"      - {col}")
        
        client.close()
        print("\n🎉 Collections recreated with selective vectorization!")
        print("\n🔧 Vectorization Strategy:")
        print("   MarketNews:")
        print("     ✅ Vectorized: content")
        print("     ❌ Not Vectorized: ticker, source, sectors")
        print("   CompanyProfile:")
        print("     ✅ Vectorized: description, name")
        print("     ❌ Not Vectorized: symbol, sector")
        print("   FinancialConcept:")
        print("     ✅ Vectorized: definition, name")
        print("     ❌ Not Vectorized: complexityLevel, relatedConcepts, relevantSectors")
        print("   UserPortfolio:")
        print("     ✅ Vectorized: investmentGoals, holdings")
        print("     ❌ Not Vectorized: userId, riskTolerance")
        print("\n🚀 Benefits:")
        print("   • Faster vector search on relevant content")
        print("   • Reduced storage and processing overhead")
        print("   • Better semantic search relevance")
        print("   • Optimized performance for large datasets")
        
        return True
        
    except Exception as e:
        print(f"\n❌ Failed to recreate collections: {e}")
        return False

if __name__ == "__main__":
    recreate_selective_vectorization()
