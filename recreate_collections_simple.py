#!/usr/bin/env python3
"""
Recreate Weaviate Collections (Simple)
Drop and recreate collections with minimal configuration
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def recreate_collections_simple():
    """Drop and recreate collections with minimal configuration"""
    print("🔄 Recreating Weaviate Collections (Simple)")
    print("=" * 50)
    
    try:
        # Connect to Weaviate
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=settings.WEAVIATE_URL,
            auth_credentials=Auth.api_key(settings.WEAVIATE_API_KEY)
        )
        print("✅ Connected to Weaviate")
        
        # Drop existing collections
        print("\n1. Dropping existing collections...")
        for collection_name in ["FinancialNews", "CompanyEmbedding"]:
            if client.collections.exists(collection_name):
                client.collections.delete(collection_name)
                print(f"   ✅ Dropped {collection_name}")
            else:
                print(f"   ℹ️ {collection_name} doesn't exist")
        
        # Recreate FinancialNews collection (minimal config)
        print("\n2. Creating FinancialNews collection...")
        client.collections.create(
            name="FinancialNews",
            properties=[
                {"name": "article_id", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "ticker", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "content", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "source", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "publishedDate", "data_type": weaviate.classes.config.DataType.DATE},
                {"name": "sentimentScore", "data_type": weaviate.classes.config.DataType.NUMBER},
                {"name": "timestamp", "data_type": weaviate.classes.config.DataType.DATE}
            ]
        )
        print("   ✅ FinancialNews collection created")
        
        # Recreate CompanyEmbedding collection (minimal config)
        print("\n3. Creating CompanyEmbedding collection...")
        client.collections.create(
            name="CompanyEmbedding",
            properties=[
                {"name": "symbol", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "description", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "company_name", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "sector", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "industry", "data_type": weaviate.classes.config.DataType.TEXT}
            ]
        )
        print("   ✅ CompanyEmbedding collection created")
        
        # Verify collections
        print("\n4. Verifying collections...")
        collections = client.collections.list_all()
        print(f"   ✅ Collections found: {len(collections)}")
        for col in collections:
            print(f"      - {col}")
        
        client.close()
        print("\n🎉 Collections recreated successfully!")
        return True
        
    except Exception as e:
        print(f"\n❌ Failed to recreate collections: {e}")
        return False

if __name__ == "__main__":
    recreate_collections_simple()
