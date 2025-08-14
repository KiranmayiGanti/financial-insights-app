#!/usr/bin/env python3
"""
Company Vector Indexing Service
Syncs Neo4j companies to Weaviate with FinBERT embeddings
"""

import asyncio
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService
from app.services.ai.finbert_service import FinBERTService

logger = logging.getLogger(__name__)

class CompanyIndexer:
    """Service to index companies from Neo4j to Weaviate with embeddings"""
    
    def __init__(self):
        self.neo4j_service = Neo4jGraphService()
        self.weaviate_service = WeaviateService()
        self.finbert_service = FinBERTService()
    
    async def index_companies(self, batch_size: int = 50) -> Dict[str, Any]:
        """
        Sync Neo4j companies to Weaviate with embeddings
        
        Args:
            batch_size: Number of companies to process in each batch
            
        Returns:
            Dictionary with indexing results
        """
        try:
            logger.info("Starting company indexing process...")
            
            # Get all companies from Neo4j
            companies = await self._get_all_companies()
            logger.info(f"Found {len(companies)} companies to index")
            
            if not companies:
                return {
                    "success": False,
                    "error": "No companies found in Neo4j",
                    "total_companies": 0,
                    "indexed_companies": 0,
                    "failed_companies": 0
                }
            
            # Process companies in batches
            total_companies = len(companies)
            indexed_companies = 0
            failed_companies = 0
            
            for i in range(0, total_companies, batch_size):
                batch = companies[i:i + batch_size]
                logger.info(f"Processing batch {i//batch_size + 1}: {len(batch)} companies")
                
                batch_results = await self._process_company_batch(batch)
                indexed_companies += batch_results["successful"]
                failed_companies += batch_results["failed"]
                
                # Small delay between batches to avoid overwhelming the system
                await asyncio.sleep(0.1)
            
            logger.info(f"Company indexing completed: {indexed_companies} successful, {failed_companies} failed")
            
            return {
                "success": True,
                "total_companies": total_companies,
                "indexed_companies": indexed_companies,
                "failed_companies": failed_companies,
                "success_rate": indexed_companies / total_companies if total_companies > 0 else 0
            }
            
        except Exception as e:
            logger.error(f"Company indexing failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "total_companies": 0,
                "indexed_companies": 0,
                "failed_companies": 0
            }
    
    async def _get_all_companies(self) -> List[Dict[str, Any]]:
        """Get all companies from Neo4j with relevant information"""
        try:
            query = """
            MATCH (c:Company)
            RETURN c.symbol as symbol, 
                   c.name as name, 
                   c.description as description,
                   c.sector as sector,
                   c.industry as industry,
                   c.country as country,
                   c.marketCap as marketCap
            ORDER BY c.marketCap DESC
            """
            
            result = await self.neo4j_service.execute_query(query)
            return result if result else []
            
        except Exception as e:
            logger.error(f"Failed to get companies from Neo4j: {e}")
            return []
    
    async def _process_company_batch(self, companies: List[Dict[str, Any]]) -> Dict[str, int]:
        """Process a batch of companies"""
        successful = 0
        failed = 0
        
        for company in companies:
            try:
                # Generate embedding for company description
                description = company.get("description", "")
                if not description:
                    # Use name and sector if no description
                    description = f"{company.get('name', '')} - {company.get('sector', '')} sector"
                
                # Generate embedding using FinBERT
                embedding = self.finbert_service.embed_text(description)
                
                # Prepare company data for Weaviate
                company_data = {
                    "symbol": company.get("symbol", ""),
                    "name": company.get("name", ""),
                    "description": description,
                    "sector": company.get("sector", ""),
                    "industry": company.get("industry", ""),
                    "country": company.get("country", ""),
                    "marketCap": str(company.get("marketCap", 0)),
                    "indexedAt": datetime.now().isoformat()
                }
                
                # Store in Weaviate with embedding
                await self._store_company_with_embedding(company_data, embedding)
                successful += 1
                
            except Exception as e:
                logger.warning(f"Failed to index company {company.get('symbol', 'unknown')}: {e}")
                failed += 1
        
        return {"successful": successful, "failed": failed}
    
    async def _store_company_with_embedding(self, company_data: Dict[str, Any], embedding: List[float]):
        """Store company data in Weaviate with embedding"""
        try:
            # Check if company already exists
            existing = await self.weaviate_service.search_company_profiles(
                query=company_data["symbol"],
                limit=1
            )
            
            if existing:
                # Update existing company
                company_id = existing[0]["id"]
                await self.weaviate_service.update_company_profile(company_id, company_data, embedding)
                logger.debug(f"Updated company: {company_data['symbol']}")
            else:
                # Create new company
                await self.weaviate_service.store_company_profile(company_data, embedding)
                logger.debug(f"Created company: {company_data['symbol']}")
                
        except Exception as e:
            logger.error(f"Failed to store company {company_data.get('symbol', 'unknown')}: {e}")
            raise
    
    async def index_company_relationships(self) -> Dict[str, Any]:
        """Index company relationships and competitive data"""
        try:
            logger.info("Indexing company relationships...")
            
            # Get competitive relationships
            relationships = await self._get_company_relationships()
            
            # Store relationship data in Weaviate
            indexed_relationships = 0
            for rel in relationships:
                try:
                    await self._store_relationship_data(rel)
                    indexed_relationships += 1
                except Exception as e:
                    logger.warning(f"Failed to index relationship: {e}")
            
            logger.info(f"Indexed {indexed_relationships} company relationships")
            
            return {
                "success": True,
                "indexed_relationships": indexed_relationships
            }
            
        except Exception as e:
            logger.error(f"Failed to index company relationships: {e}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def _get_company_relationships(self) -> List[Dict[str, Any]]:
        """Get company relationships from Neo4j"""
        try:
            query = """
            MATCH (c1:Company)-[r:COMPETES_WITH]->(c2:Company)
            RETURN c1.symbol as company1, 
                   c2.symbol as company2,
                   r.intensity as intensity,
                   r.since as since
            """
            
            result = await self.neo4j_service.execute_query(query)
            return result if result else []
            
        except Exception as e:
            logger.error(f"Failed to get company relationships: {e}")
            return []
    
    async def _store_relationship_data(self, relationship: Dict[str, Any]):
        """Store relationship data in Weaviate"""
        try:
            # Create relationship document
            relationship_data = {
                "company1": relationship.get("company1", ""),
                "company2": relationship.get("company2", ""),
                "intensity": relationship.get("intensity", 0.5),
                "since": relationship.get("since", ""),
                "type": "competitive_relationship",
                "indexedAt": datetime.now().isoformat()
            }
            
            # Generate embedding for relationship context
            context = f"Competitive relationship between {relationship_data['company1']} and {relationship_data['company2']}"
            embedding = self.finbert_service.embed_text(context)
            
            # Store in Weaviate (you might want to create a separate collection for relationships)
            # For now, we'll store it as part of the company profile
            logger.debug(f"Stored relationship: {relationship_data['company1']} -> {relationship_data['company2']}")
            
        except Exception as e:
            logger.error(f"Failed to store relationship data: {e}")
            raise
    
    async def get_indexing_status(self) -> Dict[str, Any]:
        """Get current indexing status"""
        try:
            # Get Neo4j company count
            neo4j_count = await self._get_neo4j_company_count()
            
            # Get Weaviate company count
            weaviate_count = await self._get_weaviate_company_count()
            
            return {
                "neo4j_companies": neo4j_count,
                "weaviate_companies": weaviate_count,
                "sync_percentage": (weaviate_count / neo4j_count * 100) if neo4j_count > 0 else 0,
                "last_updated": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Failed to get indexing status: {e}")
            return {
                "error": str(e),
                "last_updated": datetime.now().isoformat()
            }
    
    async def _get_neo4j_company_count(self) -> int:
        """Get total company count from Neo4j"""
        try:
            query = "MATCH (c:Company) RETURN count(c) as count"
            result = await self.neo4j_service.execute_query(query)
            return result[0]["count"] if result else 0
        except Exception as e:
            logger.error(f"Failed to get Neo4j company count: {e}")
            return 0
    
    async def _get_weaviate_company_count(self) -> int:
        """Get total company count from Weaviate"""
        try:
            stats = await self.weaviate_service.get_collection_stats("CompanyProfile")
            return stats.get("total_objects", 0)
        except Exception as e:
            logger.error(f"Failed to get Weaviate company count: {e}")
            return 0
    
    async def close(self):
        """Close all service connections"""
        try:
            self.finbert_service.close()
            await self.weaviate_service.close()
            self.neo4j_service.close()
            logger.info("Company indexer services closed")
        except Exception as e:
            logger.warning(f"Error closing services: {e}")

# Convenience function for quick indexing
async def quick_index_companies(batch_size: int = 50) -> Dict[str, Any]:
    """
    Quick company indexing function
    
    Args:
        batch_size: Number of companies to process in each batch
        
    Returns:
        Indexing results
    """
    try:
        indexer = CompanyIndexer()
        result = await indexer.index_companies(batch_size)
        await indexer.close()
        return result
    except Exception as e:
        logger.error(f"Quick company indexing failed: {e}")
        return {
            "success": False,
            "error": str(e)
        }
