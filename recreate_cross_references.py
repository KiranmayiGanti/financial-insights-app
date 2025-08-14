#!/usr/bin/env python3
"""
Recreate Weaviate Collections with Cross-Collection Relationships
Implementing a connected knowledge graph for financial data
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def recreate_cross_reference_collections():
    """Recreate collections with cross-collection relationships"""
    print("🔄 Recreating Collections with Cross-Collection Relationships")
    print("=" * 60)
    
    try:
        # Connect to Weaviate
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
        
        # Create MarketNews collection with company relationships
        print("\n2. Creating MarketNews collection with company relationships...")
        client.collections.create(
            name="MarketNews",
            properties=[
                {"name": "ticker", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "content", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "source", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "publishedDate", "data_type": weaviate.classes.config.DataType.DATE},
                {"name": "sentimentScore", "data_type": weaviate.classes.config.DataType.NUMBER},
                {"name": "sectors", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relatedCompanies", "data_type": weaviate.classes.config.DataType.OBJECT_ARRAY, "nestedProperties": [
                    {"name": "companyId", "data_type": weaviate.classes.config.DataType.TEXT},
                    {"name": "relevance", "data_type": weaviate.classes.config.DataType.NUMBER}
                ]}
            ]
        )
        print("   ✅ MarketNews collection created with company relationships")
        
        # Create CompanyProfile collection with news and concept relationships
        print("\n3. Creating CompanyProfile collection with cross-references...")
        client.collections.create(
            name="CompanyProfile",
            properties=[
                {"name": "symbol", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "description", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "sector", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "relatedNews", "data_type": weaviate.classes.config.DataType.OBJECT_ARRAY, "nestedProperties": [
                    {"name": "newsId", "data_type": weaviate.classes.config.DataType.TEXT},
                    {"name": "sentiment", "data_type": weaviate.classes.config.DataType.NUMBER}
                ]},
                {"name": "relatedConcepts", "data_type": weaviate.classes.config.DataType.OBJECT_ARRAY, "nestedProperties": [
                    {"name": "conceptId", "data_type": weaviate.classes.config.DataType.TEXT},
                    {"name": "relevance", "data_type": weaviate.classes.config.DataType.NUMBER}
                ]}
            ]
        )
        print("   ✅ CompanyProfile collection created with cross-references")
        
        # Create FinancialConcept collection with sector and company relationships
        print("\n4. Creating FinancialConcept collection with cross-references...")
        client.collections.create(
            name="FinancialConcept",
            properties=[
                {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "definition", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "complexityLevel", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "relatedConcepts", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "relevantSectors", "data_type": weaviate.classes.config.DataType.OBJECT_ARRAY, "nestedProperties": [
                    {"name": "sector", "data_type": weaviate.classes.config.DataType.TEXT},
                    {"name": "relevance", "data_type": weaviate.classes.config.DataType.NUMBER}
                ]},
                {"name": "relatedCompanies", "data_type": weaviate.classes.config.DataType.OBJECT_ARRAY, "nestedProperties": [
                    {"name": "companyId", "data_type": weaviate.classes.config.DataType.TEXT},
                    {"name": "relevance", "data_type": weaviate.classes.config.DataType.NUMBER}
                ]}
            ]
        )
        print("   ✅ FinancialConcept collection created with cross-references")
        
        # Create UserPortfolio collection
        print("\n5. Creating UserPortfolio collection...")
        client.collections.create(
            name="UserPortfolio",
            properties=[
                {"name": "userId", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "riskTolerance", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "holdings", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "investmentGoals", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
            ]
        )
        print("   ✅ UserPortfolio collection created")
        
        # Verify collections
        print("\n6. Verifying collections with cross-references...")
        collections = client.collections.list_all()
        print(f"   ✅ Collections found: {len(collections)}")
        for col in collections:
            print(f"      - {col}")
        
        client.close()
        print("\n🎉 Collections recreated with cross-collection relationships!")
        print("\n🔗 Cross-Reference Structure:")
        print("   MarketNews ←→ CompanyProfile (via relatedCompanies)")
        print("   FinancialConcept ←→ CompanyProfile (via relevantSectors)")
        print("   CompanyProfile ←→ MarketNews (via relatedNews)")
        print("   CompanyProfile ←→ FinancialConcept (via relatedConcepts)")
        return True
        
    except Exception as e:
        print(f"\n❌ Failed to recreate collections: {e}")
        return False

if __name__ == "__main__":
    recreate_cross_reference_collections()
