#!/usr/bin/env python3
"""
Improved Neo4j Graph Database Service
Fixes resource warnings and memory leaks
"""

import logging
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date
from neo4j import GraphDatabase
from contextlib import asynccontextmanager
from app.core.config import settings

logger = logging.getLogger(__name__)

class Neo4jGraphService:
    """Improved Neo4j graph database service with proper resource management"""
    
    def __init__(self):
        """Initialize Neo4j connection"""
        try:
            self.driver = GraphDatabase.driver(
                settings.NEO4J_URI,
                auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
            )
            logger.info("Neo4j connection established")
            self._setup_schema()
        except Exception as e:
            logger.error(f"Failed to connect to Neo4j: {e}")
            self.driver = None
    
    def __enter__(self):
        """Context manager entry"""
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit - ensure proper cleanup"""
        self.close()
    
    def close(self):
        """Properly close Neo4j driver"""
        if self.driver:
            try:
                self.driver.close()
                logger.info("Neo4j connection closed properly")
            except Exception as e:
                logger.error(f"Error closing Neo4j connection: {e}")
            finally:
                self.driver = None
    
    def _setup_schema(self):
        """Setup database schema, constraints, and indexes"""
        if not self.driver:
            logger.warning("Cannot setup schema - no driver available")
            return
            
        try:
            with self.driver.session() as session:
                # Create unique constraints
                session.run("""
                    CREATE CONSTRAINT unique_company_symbol IF NOT EXISTS 
                    FOR (c:Company) REQUIRE c.symbol IS UNIQUE
                """)
                
                session.run("""
                    CREATE CONSTRAINT unique_instrument_id IF NOT EXISTS 
                    FOR (i:FinancialInstrument) REQUIRE i.id IS UNIQUE
                """)
                
                session.run("""
                    CREATE CONSTRAINT unique_user_id IF NOT EXISTS 
                    FOR (u:User) REQUIRE u.userId IS UNIQUE
                """)
                
                session.run("""
                    CREATE CONSTRAINT unique_article_id IF NOT EXISTS 
                    FOR (n:NewsArticle) REQUIRE n.articleId IS UNIQUE
                """)
                
                session.run("""
                    CREATE CONSTRAINT unique_concept_id IF NOT EXISTS 
                    FOR (fc:FinancialConcept) REQUIRE fc.conceptId IS UNIQUE
                """)
                
                # Create performance indexes
                session.run("""
                    CREATE INDEX company_sector IF NOT EXISTS 
                    FOR (c:Company) ON (c.sector)
                """)
                
                session.run("""
                    CREATE INDEX company_subsector IF NOT EXISTS 
                    FOR (c:Company) ON (c.subSector)
                """)
                
                session.run("""
                    CREATE INDEX instrument_type IF NOT EXISTS 
                    FOR (i:FinancialInstrument) ON (i.type)
                """)
                
                session.run("""
                    CREATE INDEX news_sentiment IF NOT EXISTS 
                    FOR (n:NewsArticle) ON (n.sentiment)
                """)
                
                session.run("""
                    CREATE INDEX news_published IF NOT EXISTS 
                    FOR (n:NewsArticle) ON (n.published)
                """)
                
                session.run("""
                    CREATE INDEX user_risk_tolerance IF NOT EXISTS 
                    FOR (u:User) ON (u.riskTolerance)
                """)
                
                session.run("""
                    CREATE INDEX concept_complexity IF NOT EXISTS 
                    FOR (fc:FinancialConcept) ON (fc.complexity)
                """)
                
                # Create fulltext search index for news
                session.run("""
                    CREATE FULLTEXT INDEX news_search IF NOT EXISTS 
                    FOR (n:NewsArticle) ON EACH [n.title, n.content]
                """)
                
                logger.info("Neo4j schema setup completed")
                
        except Exception as e:
            logger.error(f"Error setting up Neo4j schema: {e}")
    
    def execute_query(self, query: str, parameters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """Execute a Cypher query with proper session management"""
        if not self.driver:
            logger.warning("Cannot execute query - no driver available")
            return []
        
        try:
            with self.driver.session() as session:
                result = session.run(query, parameters or {})
                return [record.data() for record in result]
        except Exception as e:
            logger.error(f"Error executing Neo4j query: {e}")
            return []
    
    def execute_write_query(self, query: str, parameters: Dict[str, Any] = None) -> bool:
        """Execute a write query with proper session management"""
        if not self.driver:
            logger.warning("Cannot execute write query - no driver available")
            return False
        
        try:
            with self.driver.session() as session:
                with session.begin_transaction() as tx:
                    result = tx.run(query, parameters or {})
                    tx.commit()
                    return True
        except Exception as e:
            logger.error(f"Error executing Neo4j write query: {e}")
            return False
    
    def health_check(self) -> Dict[str, Any]:
        """Health check for Neo4j service"""
        try:
            if not self.driver:
                return {
                    "status": "unhealthy",
                    "error": "No driver available",
                    "timestamp": datetime.now().isoformat()
                }
            
            # Test connection with simple query
            with self.driver.session() as session:
                result = session.run("RETURN 1 as test")
                test_value = result.single()["test"]
                
                if test_value == 1:
                    return {
                        "status": "healthy",
                        "database": "Neo4j",
                        "connection": "active",
                        "timestamp": datetime.now().isoformat()
                    }
                else:
                    return {
                        "status": "unhealthy",
                        "error": "Test query failed",
                        "timestamp": datetime.now().isoformat()
                    }
                    
        except Exception as e:
            return {
                "status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }
    
    def get_company_context(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company context with proper session management"""
        if not self.driver:
            return None
            
        query = """
        MATCH (c:Company {symbol: $symbol})
        OPTIONAL MATCH (c)-[:BELONGS_TO]->(s:Sector)
        OPTIONAL MATCH (c)-[:BELONGS_TO]->(ss:SubSector)
        OPTIONAL MATCH (c)-[:COMPETES_WITH]->(comp:Company)
        RETURN c, s, ss, collect(comp) as competitors
        """
        
        try:
            with self.driver.session() as session:
                result = session.run(query, {"symbol": symbol})
                record = result.single()
                
                if record:
                    company = record["c"]
                    sector = record["s"]
                    subsector = record["ss"]
                    competitors = record["competitors"]
                    
                    return {
                        "symbol": company.get("symbol"),
                        "name": company.get("name"),
                        "sector": sector.get("name") if sector else None,
                        "subsector": subsector.get("name") if subsector else None,
                        "competitors": [c.get("symbol") for c in competitors if c],
                        "description": company.get("description"),
                        "market_cap": company.get("marketCap"),
                        "employees": company.get("employees")
                    }
                return None
                
        except Exception as e:
            logger.error(f"Error getting company context: {e}")
            return None
    
    def cleanup(self):
        """Cleanup method for proper resource management"""
        self.close()

# Context manager for automatic cleanup
@asynccontextmanager
async def get_neo4j_service():
    """Context manager for Neo4j service"""
    service = Neo4jGraphService()
    try:
        yield service
    finally:
        service.cleanup()
