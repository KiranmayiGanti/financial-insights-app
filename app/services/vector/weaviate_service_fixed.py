#!/usr/bin/env python3
"""
Improved Weaviate Vector Database Service
Fixes resource warnings and connection handling
"""

import weaviate
import time
from weaviate.classes.data import DataObject
from weaviate.classes.query import Filter
from typing import List, Dict, Any, Optional
import logging
from app.core.config import settings
from datetime import datetime
from contextlib import asynccontextmanager

logger = logging.getLogger(__name__)

class WeaviateService:
    """Improved Weaviate service with proper resource management"""
    
    def __init__(self):
        self.client = None
        self.is_available = False
        self._initialize_client()
    
    def __enter__(self):
        """Context manager entry"""
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit - ensure proper cleanup"""
        self.close()
    
    def _initialize_client(self):
        """Initialize Weaviate client with graceful fallback"""
        try:
            # Use cloud connection with API key
            self.client = weaviate.connect_to_weaviate_cloud(
                cluster_url=settings.WEAVIATE_URL,
                auth_credentials=weaviate.classes.init.Auth.api_key(settings.WEAVIATE_API_KEY)
            )
            logger.info("Weaviate cloud connection established")
            
            # Create collections if they don't exist
            self._create_collections()
            self.is_available = True
            
        except Exception as e:
            logger.warning(f"Weaviate connection failed, running in degraded mode: {e}")
            self.client = None
            self.is_available = False
    
    def close(self):
        """Properly close Weaviate client"""
        if self.client:
            try:
                self.client.close()
                logger.info("Weaviate connection closed properly")
            except Exception as e:
                logger.error(f"Error closing Weaviate connection: {e}")
            finally:
                self.client = None
                self.is_available = False
    
    def _check_availability(self):
        """Check if Weaviate is available"""
        if not self.is_available or not self.client:
            raise Exception("Weaviate service is not available")
    
    def health_check(self):
        """Health check for Weaviate service"""
        return {
            "service": "Weaviate Vector Database",
            "status": "healthy" if self.is_available else "degraded",
            "available": self.is_available,
            "timestamp": datetime.now().isoformat()
        }
    
    def _create_collections(self):
        """Create Weaviate collections with selective vectorization"""
        if not self.client:
            logger.warning("Cannot create collections - Weaviate client not available")
            return
            
        try:
            # Market News Collection
            if not self.client.collections.exists("MarketNews"):
                self.client.collections.create(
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
                logger.info("MarketNews collection created with selective vectorization")
            
            # Company Profile Collection
            if not self.client.collections.exists("CompanyProfile"):
                self.client.collections.create(
                    name="CompanyProfile",
                    properties=[
                        {"name": "symbol", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "description", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "sector", "data_type": weaviate.classes.config.DataType.TEXT}
                    ]
                )
                logger.info("CompanyProfile collection created with selective vectorization")
            
            # Financial Concept Collection
            if not self.client.collections.exists("FinancialConcept"):
                self.client.collections.create(
                    name="FinancialConcept",
                    properties=[
                        {"name": "name", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "definition", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "complexityLevel", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "relatedConcepts", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
                    ]
                )
                logger.info("FinancialConcept collection created with selective vectorization")
            
            # User Portfolio Collection
            if not self.client.collections.exists("UserPortfolio"):
                self.client.collections.create(
                    name="UserPortfolio",
                    properties=[
                        {"name": "userId", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "portfolioName", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "riskTolerance", "data_type": weaviate.classes.config.DataType.NUMBER},
                        {"name": "investmentGoals", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
                    ]
                )
                logger.info("UserPortfolio collection created with selective vectorization")
                
        except Exception as e:
            logger.error(f"Error creating Weaviate collections: {e}")
    
    def store_company(self, company_data: Dict[str, Any], embedding: List[float]) -> bool:
        """Store company data with embedding"""
        if not self.is_available:
            logger.warning("Weaviate not available for storing company data")
            return False
            
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # Prepare data object
            data_object = DataObject(
                properties={
                    "symbol": company_data.get("symbol", ""),
                    "name": company_data.get("name", ""),
                    "description": company_data.get("description", ""),
                    "sector": company_data.get("sector", "")
                },
                vector=embedding
            )
            
            # Store in collection
            result = collection.data.insert(data_object)
            logger.info(f"Company {company_data.get('symbol')} stored successfully")
            return True
            
        except Exception as e:
            logger.error(f"Error storing company data: {e}")
            return False
    
    def search_similar_companies(self, query_embedding: List[float], top_k: int = 5) -> List[Dict[str, Any]]:
        """Search for similar companies using vector similarity"""
        if not self.is_available:
            logger.warning("Weaviate not available for company search")
            return []
            
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # Perform vector search
            response = collection.query.near_vector(
                near_vector=query_embedding,
                limit=top_k,
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            results = []
            for obj in response.objects:
                results.append({
                    "symbol": obj.properties.get("symbol"),
                    "name": obj.properties.get("name"),
                    "description": obj.properties.get("description"),
                    "sector": obj.properties.get("sector"),
                    "similarity": obj.metadata.score if hasattr(obj.metadata, 'score') else None
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Error searching similar companies: {e}")
            return []
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """Get statistics for all collections"""
        if not self.is_available:
            return {"error": "Weaviate not available"}
            
        stats = {}
        collections = ["MarketNews", "CompanyProfile", "FinancialConcept", "UserPortfolio"]
        
        for collection_name in collections:
            try:
                if self.client.collections.exists(collection_name):
                    collection = self.client.collections.get(collection_name)
                    count_result = collection.aggregate.over_all(total_count=True)
                    stats[collection_name] = count_result.total_count
                else:
                    stats[collection_name] = 0
            except Exception as e:
                logger.error(f"Error getting stats for {collection_name}: {e}")
                stats[collection_name] = 0
        
        return stats
    
    def cleanup(self):
        """Cleanup method for proper resource management"""
        self.close()

# Context manager for automatic cleanup
@asynccontextmanager
async def get_weaviate_service():
    """Context manager for Weaviate service"""
    service = WeaviateService()
    try:
        yield service
    finally:
        service.cleanup()
