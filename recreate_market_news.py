#!/usr/bin/env python3
"""
Recreate Weaviate Collections with MarketNews Schema
Implementing the exact schema specification
"""

import weaviate
from weaviate.classes.init import Auth
from app.core.config import settings

def recreate_market_news_collections():
    """Recreate collections with MarketNews schema"""
    print("🔄 Recreating Collections with MarketNews Schema")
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
        for collection_name in ["MarketNews", "CompanyEmbedding"]:
            if client.collections.exists(collection_name):
                client.collections.delete(collection_name)
                print(f"   ✅ Dropped {collection_name}")
            else:
                print(f"   ℹ️ {collection_name} doesn't exist")
        
        # Create MarketNews collection with exact schema
        print("\n2. Creating MarketNews collection...")
        client.collections.create(
            name="MarketNews",
            properties=[
                {"name": "ticker", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                {"name": "content", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "source", "data_type": weaviate.classes.config.DataType.TEXT},
                {"name": "publishedDate", "data_type": weaviate.classes.config.DataType.DATE},
                {"name": "sentimentScore", "data_type": weaviate.classes.config.DataType.NUMBER},
                {"name": "sectors", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
            ]
        )
        print("   ✅ MarketNews collection created")
        
        # Create CompanyEmbedding collection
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
            
            # Get collection properties
            config = col.config.get()
            print(f"        Properties: {[prop.name for prop in config.properties]}")
        
        client.close()
        print("\n🎉 Collections recreated with MarketNews schema!")
        return True
        
    except Exception as e:
        print(f"\n❌ Failed to recreate collections: {e}")
        return False

if __name__ == "__main__":
    recreate_market_news_collections()
