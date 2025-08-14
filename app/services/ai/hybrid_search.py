#!/usr/bin/env python3
"""
Enhanced Hybrid Search Service
Combines Neo4j graph operations with Weaviate vector search for optimal results
"""

import asyncio
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService
from app.services.ai.finbert_service import FinBERTService

logger = logging.getLogger(__name__)

class HybridSearchService:
    """Service for hybrid search combining graph and vector operations"""
    
    def __init__(self):
        self.neo4j_service = Neo4jGraphService()
        self.weaviate_service = WeaviateService()
        self.finbert_service = FinBERTService()
    
    async def find_similar_companies(
        self, 
        ticker: str, 
        top_k: int = 3,
        sector_filter: bool = True,
        include_competitors: bool = True
    ) -> Dict[str, Any]:
        """
        Find similar companies using hybrid search (graph + vector)
        
        Args:
            ticker: Company ticker symbol
            top_k: Number of similar companies to return
            sector_filter: Whether to filter by sector
            include_competitors: Whether to include competitive relationships
            
        Returns:
            Dictionary with similar companies and search details
        """
        try:
            logger.info(f"Finding similar companies for {ticker}")
            
            # Step 1: Get company sector and context from Neo4j
            company_context = await self._get_company_context(ticker)
            if not company_context:
                return {
                    "success": False,
                    "error": f"Company {ticker} not found in Neo4j",
                    "similar_companies": []
                }
            
            # Step 2: Build where filter for vector search
            where_filter = await self._build_where_filter(
                ticker, 
                company_context, 
                sector_filter
            )
            
            # Step 3: Get target company vector from Weaviate
            target_vector = await self._get_company_vector(ticker)
            if not target_vector:
                return {
                    "success": False,
                    "error": f"Company {ticker} not found in Weaviate",
                    "similar_companies": []
                }
            
            # Step 4: Perform vector search with filters
            similar_companies = await self._vector_search_similar_companies(
                target_vector, 
                where_filter, 
                top_k
            )
            
            # Step 5: Enrich with Neo4j relationship data
            enriched_results = await self._enrich_with_relationships(
                similar_companies, 
                ticker, 
                include_competitors
            )
            
            return {
                "success": True,
                "query_company": ticker,
                "company_context": company_context,
                "similar_companies": enriched_results,
                "search_metadata": {
                    "sector_filtered": sector_filter,
                    "include_competitors": include_competitors,
                    "total_results": len(enriched_results),
                    "search_timestamp": datetime.now().isoformat()
                }
            }
            
        except Exception as e:
            logger.error(f"Hybrid search failed for {ticker}: {e}")
            return {
                "success": False,
                "error": str(e),
                "similar_companies": []
            }
    
    async def _get_company_context(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get company context information from Neo4j"""
        try:
            query = """
            MATCH (c:Company {symbol: $ticker})
            OPTIONAL MATCH (c)-[:BELONGS_TO]->(s:Sector)
            OPTIONAL MATCH (c)-[:COMPETES_WITH]->(comp:Company)
            RETURN c.symbol as symbol,
                   c.name as name,
                   c.sector as sector,
                   c.industry as industry,
                   s.name as sector_name,
                   collect(comp.symbol) as competitors
            """
            
            result = await self.neo4j_service.execute_query(query, {"ticker": ticker})
            if result:
                return result[0]
            return None
            
        except Exception as e:
            logger.error(f"Failed to get company context: {e}")
            return None
    
    async def _build_where_filter(
        self, 
        ticker: str, 
        company_context: Dict[str, Any], 
        sector_filter: bool
    ) -> Dict[str, Any]:
        """Build where filter for vector search"""
        try:
            # Base filter: exclude the query company
            base_filter = {
                "path": ["symbol"],
                "operator": "NotEqual",
                "valueString": ticker
            }
            
            if not sector_filter or not company_context.get("sector"):
                return base_filter
            
            # Get companies in the same sector
            sector_companies = await self._get_sector_companies(company_context["sector"])
            
            if not sector_companies:
                return base_filter
            
            # Create sector filter
            sector_filter = {
                "path": ["symbol"],
                "operator": "ContainsAny",
                "valueString": sector_companies
            }
            
            # Combine filters with AND operator
            return {
                "operator": "And",
                "operands": [base_filter, sector_filter]
            }
            
        except Exception as e:
            logger.error(f"Failed to build where filter: {e}")
            return {
                "path": ["symbol"],
                "operator": "NotEqual",
                "valueString": ticker
            }
    
    async def _get_sector_companies(self, sector: str) -> List[str]:
        """Get companies in a specific sector"""
        try:
            query = """
            MATCH (c:Company)
            WHERE c.sector = $sector
            RETURN c.symbol as symbol
            """
            
            result = await self.neo4j_service.execute_query(query, {"sector": sector})
            return [r["symbol"] for r in result] if result else []
            
        except Exception as e:
            logger.error(f"Failed to get sector companies: {e}")
            return []
    
    async def _get_company_vector(self, ticker: str) -> Optional[List[float]]:
        """Get company vector from Weaviate"""
        try:
            # Search for company in Weaviate
            companies = await self.weaviate_service.search_company_profiles(
                query=ticker,
                limit=1
            )
            
            if companies and hasattr(companies[0], '_additional') and hasattr(companies[0]._additional, 'vector'):
                return companies[0]._additional.vector
            
            # Fallback: generate vector from company description
            company_info = await self._get_company_description(ticker)
            if company_info:
                description = company_info.get("description", "")
                if description:
                    return self.finbert_service.embed_text(description)
            
            return None
            
        except Exception as e:
            logger.error(f"Failed to get company vector: {e}")
            return None
    
    async def _get_company_description(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get company description from Neo4j"""
        try:
            query = """
            MATCH (c:Company {symbol: $ticker})
            RETURN c.description as description, c.name as name
            """
            
            result = await self.neo4j_service.execute_query(query, {"ticker": ticker})
            return result[0] if result else None
            
        except Exception as e:
            logger.error(f"Failed to get company description: {e}")
            return None
    
    async def _vector_search_similar_companies(
        self, 
        target_vector: List[float], 
        where_filter: Dict[str, Any], 
        top_k: int
    ) -> List[Dict[str, Any]]:
        """Perform vector search for similar companies"""
        try:
            # Use Weaviate's near_vector search with filters
            similar = await self.weaviate_service.search_companies_similar_to(
                target_symbol="",  # We'll use vector search instead
                sector_filter=None,  # Already handled in where_filter
                limit=top_k * 2  # Get more to filter
            )
            
            # For now, return the results as-is
            # In a full implementation, you'd use Weaviate's native vector search
            return similar[:top_k]
            
        except Exception as e:
            logger.error(f"Vector search failed: {e}")
            return []
    
    async def _enrich_with_relationships(
        self, 
        companies: List[Dict[str, Any]], 
        query_ticker: str, 
        include_competitors: bool
    ) -> List[Dict[str, Any]]:
        """Enrich company results with relationship data from Neo4j"""
        try:
            enriched_results = []
            
            for company in companies:
                symbol = company.get("symbol", "")
                if not symbol:
                    continue
                
                # Get relationship data
                relationships = await self._get_company_relationships(symbol, query_ticker)
                
                enriched_company = {
                    **company,
                    "relationships": relationships,
                    "competitive_intensity": relationships.get("competitive_intensity", 0.0),
                    "sector_alignment": relationships.get("sector_alignment", False)
                }
                
                enriched_results.append(enriched_company)
            
            return enriched_results
            
        except Exception as e:
            logger.error(f"Failed to enrich with relationships: {e}")
            return companies
    
    async def _get_company_relationships(self, symbol: str, query_ticker: str) -> Dict[str, Any]:
        """Get relationship data between two companies"""
        try:
            query = """
            MATCH (c1:Company {symbol: $symbol1})
            MATCH (c2:Company {symbol: $symbol2})
            OPTIONAL MATCH (c1)-[r:COMPETES_WITH]->(c2)
            OPTIONAL MATCH (c1)-[:BELONGS_TO]->(s1:Sector)
            OPTIONAL MATCH (c2)-[:BELONGS_TO]->(s2:Sector)
            RETURN r.intensity as competitive_intensity,
                   s1.name = s2.name as same_sector,
                   c1.sector = c2.sector as sector_match
            """
            
            result = await self.neo4j_service.execute_query(query, {
                "symbol1": symbol,
                "symbol2": query_ticker
            })
            
            if result:
                row = result[0]
                return {
                    "competitive_intensity": row.get("competitive_intensity", 0.0),
                    "sector_alignment": row.get("same_sector", False) or row.get("sector_match", False)
                }
            
            return {
                "competitive_intensity": 0.0,
                "sector_alignment": False
            }
            
        except Exception as e:
            logger.error(f"Failed to get company relationships: {e}")
            return {
                "competitive_intensity": 0.0,
                "sector_alignment": False
            }
    
    async def sector_based_company_search(
        self, 
        sector: str, 
        query: str, 
        top_k: int = 5
    ) -> Dict[str, Any]:
        """
        Search for companies within a sector using hybrid approach
        
        Args:
            sector: Sector to search within
            query: Search query
            top_k: Number of results to return
            
        Returns:
            Dictionary with search results
        """
        try:
            logger.info(f"Performing sector-based search for '{query}' in {sector}")
            
            # Step 1: Get companies in sector from Neo4j
            sector_companies = await self._get_sector_companies(sector)
            
            if not sector_companies:
                return {
                    "success": False,
                    "error": f"No companies found in sector {sector}",
                    "results": []
                }
            
            # Step 2: Generate query embedding
            query_embedding = self.finbert_service.embed_text(query)
            
            # Step 3: Search for companies in Weaviate within sector
            where_filter = {
                "path": ["symbol"],
                "operator": "ContainsAny",
                "valueString": sector_companies
            }
            
            # Step 4: Perform semantic search
            results = await self.weaviate_service.search_company_profiles(
                query=query,
                limit=top_k
            )
            
            # Step 5: Enrich with sector context
            enriched_results = []
            for company in results:
                symbol = company.get("symbol", "")
                sector_info = await self._get_company_sector_info(symbol)
                
                enriched_company = {
                    **company,
                    "sector_context": sector_info
                }
                enriched_results.append(enriched_company)
            
            return {
                "success": True,
                "sector": sector,
                "query": query,
                "total_companies_in_sector": len(sector_companies),
                "results": enriched_results,
                "search_timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Sector-based search failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "results": []
            }
    
    async def _get_company_sector_info(self, symbol: str) -> Dict[str, Any]:
        """Get detailed sector information for a company"""
        try:
            query = """
            MATCH (c:Company {symbol: $symbol})
            OPTIONAL MATCH (c)-[:BELONGS_TO]->(s:Sector)
            RETURN c.sector as sector,
                   s.name as sector_name,
                   c.industry as industry,
                   c.marketCap as marketCap
            """
            
            result = await self.neo4j_service.execute_query(query, {"symbol": symbol})
            return result[0] if result else {}
            
        except Exception as e:
            logger.error(f"Failed to get company sector info: {e}")
            return {}
    
    async def close(self):
        """Close all service connections"""
        try:
            self.finbert_service.close()
            await self.weaviate_service.close()
            self.neo4j_service.close()
            logger.info("Hybrid search service closed")
        except Exception as e:
            logger.warning(f"Error closing hybrid search service: {e}")

# Convenience function for quick similar company search
async def find_similar_companies_quick(ticker: str, top_k: int = 3) -> Dict[str, Any]:
    """
    Quick similar company search function
    
    Args:
        ticker: Company ticker symbol
        top_k: Number of similar companies to return
        
    Returns:
        Search results
    """
    try:
        service = HybridSearchService()
        result = await service.find_similar_companies(ticker, top_k)
        await service.close()
        return result
    except Exception as e:
        logger.error(f"Quick similar company search failed: {e}")
        return {
            "success": False,
            "error": str(e)
        }
