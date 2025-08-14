#!/usr/bin/env python3
"""
Neo4j Graph Database Service for Financial Insights
Implements comprehensive financial graph schema with relationships and queries
"""

import logging
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date
from neo4j import GraphDatabase
from app.core.config import settings

logger = logging.getLogger(__name__)

class Neo4jGraphService:
    """Neo4j graph database service for financial insights"""
    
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
            raise
    
    def _setup_schema(self):
        """Setup database schema, constraints, and indexes"""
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
            logger.error(f"Failed to setup Neo4j schema: {e}")
            raise
    
    def close(self):
        """Close Neo4j connection"""
        if self.driver:
            self.driver.close()
    
    async def execute_query(self, query: str, parameters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """Execute a Cypher query and return results"""
        try:
            with self.driver.session() as session:
                if parameters is None:
                    parameters = {}
                
                result = session.run(query, parameters)
                records = []
                
                for record in result:
                    # Convert Neo4j record to dictionary
                    record_dict = {}
                    for key in record.keys():
                        value = record[key]
                        # Handle Neo4j specific types
                        if hasattr(value, '__dict__') and 'value' in value.__dict__:
                            record_dict[key] = value.value
                        else:
                            record_dict[key] = value
                    records.append(record_dict)
                
                return records
                
        except Exception as e:
            logger.error(f"Failed to execute query: {e}")
            return []
    
    # Company Management
    async def create_company(self, company_data: Dict[str, Any]) -> bool:
        """Create a company node"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    CREATE (c:Company {
                        symbol: $symbol,
                        name: $name,
                        description: $description,
                        sector: $sector,
                        subSector: $subSector,
                        founded: date($founded),
                        marketCap: $marketCap,
                        aliases: $aliases,
                        riskRating: $riskRating,
                        lastUpdated: datetime()
                    })
                    RETURN c.symbol AS symbol
                """, company_data)
                
                symbol = result.single()["symbol"]
                logger.info(f"Company created: {symbol}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create company: {e}")
            return False
    
    async def get_company(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get company by symbol"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    MATCH (c:Company {symbol: $symbol})
                    RETURN c
                """, {"symbol": symbol})
                
                record = result.single()
                if record:
                    return dict(record["c"])
                return None
                
        except Exception as e:
            logger.error(f"Failed to get company: {e}")
            return None
    
    async def update_company_market_cap(self, symbol: str, market_cap: float) -> bool:
        """Update company market cap"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (c:Company {symbol: $symbol})
                    SET c.marketCap = $marketCap,
                        c.lastUpdated = datetime()
                """, {"symbol": symbol, "marketCap": market_cap})
                
                logger.info(f"Updated market cap for {symbol}: ${market_cap:,.0f}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to update market cap: {e}")
            return False
    
    # Financial Instrument Management
    async def create_financial_instrument(self, instrument_data: Dict[str, Any]) -> bool:
        """Create a financial instrument node"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    CREATE (i:FinancialInstrument {
                        id: $id,
                        type: $type,
                        name: $name,
                        expenseRatio: $expenseRatio,
                        yield: $yield,
                        inception: date($inception)
                    })
                    RETURN i.id AS id
                """, instrument_data)
                
                instrument_id = result.single()["id"]
                logger.info(f"Financial instrument created: {instrument_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create financial instrument: {e}")
            return False
    
    async def link_company_to_instrument(self, company_symbol: str, instrument_id: str) -> bool:
        """Link company to financial instrument"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (c:Company {symbol: $companySymbol})
                    MATCH (i:FinancialInstrument {id: $instrumentId})
                    MERGE (c)-[:ISSUES]->(i)
                """, {"companySymbol": company_symbol, "instrumentId": instrument_id})
                
                logger.info(f"Linked {company_symbol} to {instrument_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to link company to instrument: {e}")
            return False
    
    # User Management
    async def create_user(self, user_data: Dict[str, Any]) -> bool:
        """Create a user node"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    CREATE (u:User {
                        userId: $userId,
                        riskTolerance: $riskTolerance,
                        investmentGoal: $investmentGoal,
                        age: $age,
                        baseCurrency: $baseCurrency,
                        joined: datetime()
                    })
                    RETURN u.userId AS userId
                """, user_data)
                
                user_id = result.single()["userId"]
                logger.info(f"User created: {user_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create user: {e}")
            return False
    
    async def create_user_portfolio_holding(self, user_id: str, instrument_id: str, 
                                          shares: float, avg_cost: float, 
                                          acquired_date: str) -> bool:
        """Create user portfolio holding"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (u:User {userId: $userId})
                    MATCH (i:FinancialInstrument {id: $instrumentId})
                    MERGE (u)-[h:HOLDS {
                        shares: $shares,
                        avgCost: $avgCost,
                        acquired: date($acquiredDate)
                    }]->(i)
                """, {
                    "userId": user_id,
                    "instrumentId": instrument_id,
                    "shares": shares,
                    "avgCost": avg_cost,
                    "acquiredDate": acquired_date
                })
                
                logger.info(f"Portfolio holding created: {user_id} -> {instrument_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create portfolio holding: {e}")
            return False
    
    # News Management
    async def create_news_article(self, news_data: Dict[str, Any]) -> bool:
        """Create a news article node"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    CREATE (n:NewsArticle {
                        articleId: $articleId,
                        source: $source,
                        title: $title,
                        content: $content,
                        published: datetime($published),
                        sentiment: $sentiment,
                        url: $url
                    })
                    RETURN n.articleId AS articleId
                """, news_data)
                
                article_id = result.single()["articleId"]
                logger.info(f"News article created: {article_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create news article: {e}")
            return False
    
    async def link_news_to_company(self, article_id: str, company_symbol: str, 
                                  relevance: float, context: str) -> bool:
        """Link news article to company"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (n:NewsArticle {articleId: $articleId})
                    MATCH (c:Company {symbol: $companySymbol})
                    MERGE (n)-[m:MENTIONS {
                        relevance: $relevance,
                        context: $context
                    }]->(c)
                """, {
                    "articleId": article_id,
                    "companySymbol": company_symbol,
                    "relevance": relevance,
                    "context": context
                })
                
                logger.info(f"Linked news {article_id} to {company_symbol}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to link news to company: {e}")
            return False
    
    # Financial Concept Management
    async def create_financial_concept(self, concept_data: Dict[str, Any]) -> bool:
        """Create a financial concept node"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    CREATE (fc:FinancialConcept {
                        conceptId: $conceptId,
                        name: $name,
                        definition: $definition,
                        complexity: $complexity,
                        example: $example
                    })
                    RETURN fc.conceptId AS conceptId
                """, concept_data)
                
                concept_id = result.single()["conceptId"]
                logger.info(f"Financial concept created: {concept_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create financial concept: {e}")
            return False
    
    async def link_concept_to_instrument(self, concept_id: str, instrument_id: str) -> bool:
        """Link financial concept to instrument"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (fc:FinancialConcept {conceptId: $conceptId})
                    MATCH (i:FinancialInstrument {id: $instrumentId})
                    MERGE (fc)-[:APPLIES_TO]->(i)
                """, {"conceptId": concept_id, "instrumentId": instrument_id})
                
                logger.info(f"Linked concept {concept_id} to {instrument_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to link concept to instrument: {e}")
            return False
    
    # Relationship Management
    async def create_company_competition(self, company1_symbol: str, company2_symbol: str, 
                                       intensity: float, since_date: str) -> bool:
        """Create competition relationship between companies"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (a:Company {symbol: $company1Symbol})
                    MATCH (b:Company {symbol: $company2Symbol})
                    MERGE (a)-[r:COMPETES_WITH {
                        intensity: $intensity,
                        since: date($sinceDate)
                    }]->(b)
                """, {
                    "company1Symbol": company1_symbol,
                    "company2Symbol": company2_symbol,
                    "intensity": intensity,
                    "sinceDate": since_date
                })
                
                logger.info(f"Competition relationship created: {company1_symbol} vs {company2_symbol}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create competition relationship: {e}")
            return False
    
    async def create_instrument_correlation(self, instrument1_id: str, instrument2_id: str, 
                                         weight: float, rebalance_date: str) -> bool:
        """Create correlation relationship between instruments"""
        try:
            with self.driver.session() as session:
                session.run("""
                    MATCH (i1:FinancialInstrument {id: $instrument1Id})
                    MATCH (i2:FinancialInstrument {id: $instrument2Id})
                    MERGE (i1)-[r:CONTAINS {
                        weight: $weight,
                        rebalanceDate: date($rebalanceDate)
                    }]->(i2)
                """, {
                    "instrument1Id": instrument1_id,
                    "instrument2Id": instrument2_id,
                    "weight": weight,
                    "rebalanceDate": rebalance_date
                })
                
                logger.info(f"Correlation relationship created: {instrument1_id} -> {instrument2_id}")
                return True
                
        except Exception as e:
            logger.error(f"Failed to create correlation relationship: {e}")
            return False
    
    # Advanced Queries
    async def get_portfolio_risk_analysis(self, user_id: str) -> List[Dict[str, Any]]:
        """Get portfolio risk analysis for user"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    MATCH (u:User {userId: $userId})-[:HOLDS]->(i:FinancialInstrument)
                    OPTIONAL MATCH (i)<-[:CONTAINS]-(etf:FinancialInstrument)
                    RETURN i.name AS instrument, 
                           i.id AS instrumentId,
                           COALESCE(etf.name, 'Direct Holding') AS etfExposure, 
                           u.riskTolerance AS userRisk,
                           CASE 
                             WHEN i.riskRating > 3 THEN "High Risk"
                             ELSE "Normal Risk"
                           END AS riskAssessment
                """, {"userId": user_id})
                
                return [dict(record) for record in result]
                
        except Exception as e:
            logger.error(f"Failed to get portfolio risk analysis: {e}")
            return []
    
    async def get_competitive_landscape(self, company_symbol: str, sector: str = None) -> List[Dict[str, Any]]:
        """Get competitive landscape for company"""
        try:
            with self.driver.session() as session:
                if sector:
                    query = """
                        MATCH (c:Company {symbol: $companySymbol})-[r:COMPETES_WITH]->(rivals)
                        WHERE rivals.sector = $sector
                        RETURN rivals.name AS competitor, 
                               rivals.symbol AS symbol,
                               r.intensity AS competitionIntensity
                        ORDER BY r.intensity DESC
                        LIMIT 10
                    """
                    params = {"companySymbol": company_symbol, "sector": sector}
                else:
                    query = """
                        MATCH (c:Company {symbol: $companySymbol})-[r:COMPETES_WITH]->(rivals)
                        RETURN rivals.name AS competitor, 
                               rivals.symbol AS symbol,
                               r.intensity AS competitionIntensity
                        ORDER BY r.intensity DESC
                        LIMIT 10
                    """
                    params = {"companySymbol": company_symbol}
                
                result = session.run(query, params)
                return [dict(record) for record in result]
                
        except Exception as e:
            logger.error(f"Failed to get competitive landscape: {e}")
            return []
    
    async def get_sentiment_aware_news(self, company_symbol: str, days_back: int = 30, 
                                     min_relevance: float = 0.7, min_sentiment: float = 0.5) -> List[Dict[str, Any]]:
        """Get sentiment-aware news feed for company"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    MATCH (n:NewsArticle)-[m:MENTIONS]->(c:Company {symbol: $companySymbol})
                    WHERE n.published > datetime() - duration({days: $daysBack})
                      AND m.relevance > $minRelevance
                      AND n.sentiment > $minSentiment
                    RETURN n.title AS headline, 
                           n.sentiment AS positivityScore, 
                           m.context AS mentionContext,
                           n.published AS publishedDate,
                           n.source AS source
                    ORDER BY n.published DESC
                    LIMIT 20
                """, {
                    "companySymbol": company_symbol,
                    "daysBack": days_back,
                    "minRelevance": min_relevance,
                    "minSentiment": min_sentiment
                })
                
                return [dict(record) for record in result]
                
        except Exception as e:
            logger.error(f"Failed to get sentiment-aware news: {e}")
            return []
    
    async def get_educational_recommendations(self, user_id: str, complexity: str = "Beginner") -> List[Dict[str, Any]]:
        """Get educational content recommendations for user"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    MATCH (u:User {userId: $userId})-[:HOLDS]->(i:FinancialInstrument)
                    MATCH (fc:FinancialConcept)-[:APPLIES_TO]->(i)
                    WHERE fc.complexity = $complexity
                    RETURN fc.name AS concept, 
                           fc.definition AS explanation, 
                           fc.example AS example,
                           i.name AS relatedTo,
                           i.id AS instrumentId
                    LIMIT 10
                """, {"userId": user_id, "complexity": complexity})
                
                return [dict(record) for record in result]
                
        except Exception as e:
            logger.error(f"Failed to get educational recommendations: {e}")
            return []
    
    # Data Maintenance
    async def archive_old_news(self, days_old: int = 30) -> int:
        """Archive old news articles"""
        try:
            with self.driver.session() as session:
                result = session.run("""
                    MATCH (n:NewsArticle)
                    WHERE n.published < datetime() - duration({days: $daysOld})
                    REMOVE n:NewsArticle
                    SET n:ArchivedNews
                    RETURN count(n) AS archivedCount
                """, {"daysOld": days_old})
                
                archived_count = result.single()["archivedCount"]
                logger.info(f"Archived {archived_count} old news articles")
                return archived_count
                
        except Exception as e:
            logger.error(f"Failed to archive old news: {e}")
            return 0
    
    async def get_graph_statistics(self) -> Dict[str, Any]:
        """Get graph database statistics"""
        try:
            with self.driver.session() as session:
                stats = {}
                
                # Node counts
                for label in ["Company", "FinancialInstrument", "User", "NewsArticle", "FinancialConcept"]:
                    result = session.run(f"MATCH (n:{label}) RETURN count(n) AS count")
                    stats[f"{label.lower()}_count"] = result.single()["count"]
                
                # Relationship counts
                for rel_type in ["ISSUES", "HOLDS", "MENTIONS", "COMPETES_WITH", "CONTAINS", "APPLIES_TO"]:
                    result = session.run(f"MATCH ()-[r:{rel_type}]->() RETURN count(r) AS count")
                    stats[f"{rel_type.lower()}_count"] = result.single()["count"]
                
                return stats
                
        except Exception as e:
            logger.error(f"Failed to get graph statistics: {e}")
            return {}
    
    async def create_companies_batch(self, companies: List[Dict[str, Any]]) -> int:
        """Create multiple company nodes in batch"""
        if not companies:
            return 0
        
        try:
            with self.driver.session() as session:
                # Use UNWIND for efficient batch processing
                query = """
                UNWIND $companies AS company
                MERGE (c:Company {symbol: company.symbol})
                SET c += {
                    name: company.name,
                    exchange: company.exchange,
                    type: company.type,
                    price: company.price,
                    currency: company.currency,
                    lastUpdated: datetime()
                }
                """
                
                result = session.run(query, companies=companies)
                summary = result.consume()
                
                logger.info(f"Successfully created/updated {summary.counters.nodes_created} company nodes")
                return summary.counters.nodes_created
                
        except Exception as e:
            logger.error(f"Batch company creation failed: {e}")
            return 0
    
    async def update_company_market_data(self, symbol: str, market_data: Dict[str, Any]) -> bool:
        """Update company node with latest market data"""
        try:
            with self.driver.session() as session:
                query = """
                MATCH (c:Company {symbol: $symbol})
                SET c += {
                    lastPrice: $lastPrice,
                    lastVolume: $lastVolume,
                    lastUpdated: datetime($lastUpdated),
                    dataSource: $dataSource
                }
                RETURN c.symbol AS symbol
                """
                
                result = session.run(query, {
                    "symbol": symbol,
                    "lastPrice": market_data.get("lastPrice", 0.0),
                    "lastVolume": market_data.get("lastVolume", 0),
                    "lastUpdated": market_data.get("lastUpdated", datetime.now().isoformat()),
                    "dataSource": market_data.get("dataSource", "Unknown")
                })
                
                if result.single():
                    logger.debug(f"Successfully updated market data for {symbol}")
                    return True
                else:
                    logger.warning(f"Company {symbol} not found for market data update")
                    return False
                    
        except Exception as e:
            logger.error(f"Failed to update market data for {symbol}: {e}")
            return False
    
    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()
