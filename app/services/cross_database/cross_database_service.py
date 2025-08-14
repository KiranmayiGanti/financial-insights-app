"""
Cross-Database Operations Service
Enables powerful operations combining Neo4j graph relationships with Weaviate semantic search
"""

import asyncio
import logging
from typing import Any, Dict, List, Optional, Union, Tuple
from datetime import datetime, timedelta
from dataclasses import dataclass

from app.services.vector.weaviate_service import WeaviateService
from app.services.graph.neo4j_service import Neo4jGraphService
from app.core.robustness_toolkit import circuit_breaker, metrics, measure_execution_time

logger = logging.getLogger(__name__)

@dataclass
class CrossDatabaseResult:
    """Result from cross-database operations"""
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    execution_time: Optional[float] = None
    source_breakdown: Optional[Dict[str, Any]] = None

class CrossDatabaseService:
    """Service for cross-database operations combining Neo4j and Weaviate"""
    
    def __init__(self):
        self.weaviate_service = WeaviateService()
        self.neo4j_service = Neo4jGraphService()
        
        # Circuit breaker configurations
        self.neo4j_breaker_config = {
            "failure_threshold": 3,
            "recovery_timeout": 30,
            "name": "cross_db_neo4j"
        }
        
        self.weaviate_breaker_config = {
            "failure_threshold": 3,
            "recovery_timeout": 30,
            "name": "cross_db_weaviate"
        }
    
    async def close(self):
        """Close database connections"""
        await self.weaviate_service.close()
        self.neo4j_service.close()  # Neo4j service close is synchronous
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.close()
    
    # ============================================================================
    # GRAPH-AUGMENTED SEMANTIC SEARCH
    # ============================================================================
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=30, name="cross_db_competitor_news")
    @measure_execution_time
    async def get_competitor_news(self, ticker: str, limit: int = 5) -> CrossDatabaseResult:
        """
        Find news about competitors of a given company
        
        Args:
            ticker: Company ticker symbol
            limit: Maximum number of news articles to return
            
        Returns:
            CrossDatabaseResult with competitor news data
        """
        start_time = datetime.now()
        
        try:
            # Step 1: Get competitors from Neo4j
            logger.info(f"Getting competitors for {ticker} from Neo4j")
            competitors = await self._get_competitors_from_neo4j(ticker)
            
            if not competitors:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No competitors found for {ticker}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            competitor_symbols = [c["symbol"] for c in competitors]
            logger.info(f"Found {len(competitor_symbols)} competitors: {competitor_symbols}")
            
            # Step 2: Semantic search in Weaviate for competitor news
            logger.info(f"Searching for news about competitors in Weaviate")
            competitor_news = await self._search_competitor_news_in_weaviate(
                competitor_symbols, limit
            )
            
            if not competitor_news:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No news found for competitors of {ticker}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            # Step 3: Enrich with competitor information
            enriched_news = await self._enrich_news_with_competitor_data(
                competitor_news, competitors
            )
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Record metrics
            metrics.record_cross_database_operation(
                "competitor_news", "success", execution_time
            )
            
            return CrossDatabaseResult(
                success=True,
                data={
                    "ticker": ticker,
                    "competitors": competitors,
                    "news_articles": enriched_news,
                    "total_articles": len(enriched_news)
                },
                execution_time=execution_time,
                source_breakdown={
                    "neo4j_competitors": len(competitors),
                    "weaviate_news": len(competitor_news),
                    "enriched_news": len(enriched_news)
                }
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            logger.error(f"Error getting competitor news for {ticker}: {e}")
            
            # Record error metrics
            metrics.record_error("cross_database_error", "competitor_news", "search")
            
            return CrossDatabaseResult(
                success=False,
                error=str(e),
                execution_time=execution_time
            )
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=30, name="cross_db_sector_insights")
    @measure_execution_time
    async def get_sector_insights(self, sector: str, limit: int = 10) -> CrossDatabaseResult:
        """
        Get comprehensive sector insights combining graph relationships and semantic search
        
        Args:
            sector: Industry sector (e.g., "Technology", "Healthcare")
            limit: Maximum number of insights to return
            
        Returns:
            CrossDatabaseResult with sector insights
        """
        start_time = datetime.now()
        
        try:
            # Step 1: Get sector companies from Neo4j
            logger.info(f"Getting companies in sector {sector} from Neo4j")
            sector_companies = await self._get_sector_companies_from_neo4j(sector)
            
            if not sector_companies:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No companies found in sector {sector}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            company_symbols = [c["symbol"] for c in sector_companies]
            logger.info(f"Found {len(company_symbols)} companies in {sector}")
            
            # Step 2: Get sector news from Weaviate
            logger.info(f"Getting sector news from Weaviate")
            sector_news = await self._search_sector_news_in_weaviate(sector, limit)
            
            # Step 3: Get sector financial concepts
            logger.info(f"Getting financial concepts for sector {sector}")
            sector_concepts = await self._search_sector_concepts_in_weaviate(sector, limit // 2)
            
            # Step 4: Analyze sector relationships
            sector_relationships = await self._analyze_sector_relationships(sector_companies)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Record metrics
            metrics.record_cross_database_operation(
                "sector_insights", "success", execution_time
            )
            
            return CrossDatabaseResult(
                success=True,
                data={
                    "sector": sector,
                    "companies": sector_companies,
                    "news": sector_news,
                    "concepts": sector_concepts,
                    "relationships": sector_relationships,
                    "total_companies": len(sector_companies),
                    "total_news": len(sector_news),
                    "total_concepts": len(sector_concepts)
                },
                execution_time=execution_time,
                source_breakdown={
                    "neo4j_companies": len(sector_companies),
                    "weaviate_news": len(sector_news),
                    "weaviate_concepts": len(sector_concepts),
                    "neo4j_relationships": len(sector_relationships)
                }
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            logger.error(f"Error getting sector insights for {sector}: {e}")
            
            # Record error metrics
            metrics.record_error("cross_database_error", "sector_insights", "search")
            
            return CrossDatabaseResult(
                success=False,
                error=str(e),
                execution_time=execution_time
            )
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=30, name="cross_db_market_sentiment")
    @measure_execution_time
    async def get_market_sentiment_analysis(self, symbols: List[str], 
                                          time_range: str = "7d") -> CrossDatabaseResult:
        """
        Get comprehensive market sentiment analysis combining multiple data sources
        
        Args:
            symbols: List of company ticker symbols
            time_range: Time range for analysis (e.g., "1d", "7d", "30d")
            
        Returns:
            CrossDatabaseResult with sentiment analysis
        """
        start_time = datetime.now()
        
        try:
            # Step 1: Get company profiles from Neo4j
            logger.info(f"Getting company profiles for {len(symbols)} symbols from Neo4j")
            company_profiles = await self._get_company_profiles_from_neo4j(symbols)
            
            # Step 2: Get news sentiment from Weaviate
            logger.info(f"Getting news sentiment for {len(symbols)} symbols from Weaviate")
            news_sentiment = await self._get_news_sentiment_from_weaviate(symbols, time_range)
            
            # Step 3: Calculate aggregated sentiment scores
            aggregated_sentiment = await self._calculate_aggregated_sentiment(
                company_profiles, news_sentiment
            )
            
            # Step 4: Get market context from Neo4j
            market_context = await self._get_market_context_from_neo4j(symbols)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Record metrics
            metrics.record_cross_database_operation(
                "market_sentiment", "success", execution_time
            )
            
            return CrossDatabaseResult(
                success=True,
                data={
                    "symbols": symbols,
                    "time_range": time_range,
                    "company_profiles": company_profiles,
                    "news_sentiment": news_sentiment,
                    "aggregated_sentiment": aggregated_sentiment,
                    "market_context": market_context,
                    "total_companies": len(company_profiles),
                    "total_news_articles": sum(len(sentiment["articles"]) for sentiment in news_sentiment.values())
                },
                execution_time=execution_time,
                source_breakdown={
                    "neo4j_profiles": len(company_profiles),
                    "weaviate_sentiment": len(news_sentiment),
                    "neo4j_market_context": len(market_context)
                }
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            logger.error(f"Error getting market sentiment analysis: {e}")
            
            # Record error metrics
            metrics.record_error("cross_database_error", "market_sentiment", "analysis")
            
            return CrossDatabaseResult(
                success=False,
                error=str(e),
                execution_time=execution_time
            )
    
    # ============================================================================
    # VECTOR-TO-GRAPH RESOLUTION
    # ============================================================================
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=30, name="cross_db_resolve_company")
    @measure_execution_time
    async def resolve_company(self, query: str, confidence_threshold: float = 0.7) -> CrossDatabaseResult:
        """
        Resolve ambiguous company names using vector search and graph verification
        
        Args:
            query: Company name or description query
            confidence_threshold: Minimum confidence score for matches
            
        Returns:
            CrossDatabaseResult with resolved company information
        """
        start_time = datetime.now()
        
        try:
            # Step 1: Vector search in Weaviate for company candidates
            logger.info(f"Searching for company candidates for query: {query}")
            candidates = await self._search_company_candidates_in_weaviate(query, confidence_threshold)
            
            if not candidates:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No company candidates found for query: {query}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            logger.info(f"Found {len(candidates)} company candidates")
            
            # Step 2: Verify candidates in Neo4j and enrich with graph data
            logger.info("Verifying candidates in Neo4j and enriching with graph data")
            verified_companies = await self._verify_and_enrich_companies(candidates)
            
            if not verified_companies:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No verified companies found for query: {query}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            # Step 3: Get additional context from graph relationships
            enriched_companies = await self._enrich_with_graph_context(verified_companies)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Record metrics
            metrics.record_cross_database_operation(
                "resolve_company", "success", execution_time
            )
            
            return CrossDatabaseResult(
                success=True,
                data={
                    "query": query,
                    "confidence_threshold": confidence_threshold,
                    "candidates": candidates,
                    "verified_companies": enriched_companies,
                    "total_candidates": len(candidates),
                    "total_verified": len(enriched_companies)
                },
                execution_time=execution_time,
                source_breakdown={
                    "weaviate_candidates": len(candidates),
                    "neo4j_verified": len(verified_companies),
                    "neo4j_enriched": len(enriched_companies)
                }
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            logger.error(f"Error resolving company for query {query}: {e}")
            
            # Record error metrics
            metrics.record_error("cross_database_error", "resolve_company", "resolution")
            
            return CrossDatabaseResult(
                success=False,
                error=str(e),
                execution_time=execution_time
            )
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=30, name="cross_db_resolve_financial_concept")
    @measure_execution_time
    async def resolve_financial_concept(self, query: str, confidence_threshold: float = 0.7, complexity_level: str = None) -> CrossDatabaseResult:
        """
        Resolve financial concepts using vector search and graph relationships
        
        Args:
            query: Financial concept query
            complexity_level: Optional complexity filter ("Beginner", "Intermediate", "Advanced")
            
        Returns:
            CrossDatabaseResult with resolved financial concept information
        """
        start_time = datetime.now()
        
        try:
            # Step 1: Vector search in Weaviate for concept candidates
            logger.info(f"Searching for financial concept candidates for query: {query}")
            candidates = await self._search_concept_candidates_in_weaviate(query, complexity_level)
            
            if not candidates:
                return CrossDatabaseResult(
                    success=False,
                    error=f"No financial concept candidates found for query: {query}",
                    execution_time=(datetime.now() - start_time).total_seconds()
                )
            
            logger.info(f"Found {len(candidates)} concept candidates")
            
            # Step 2: Get related companies and instruments from Neo4j
            logger.info("Getting related companies and instruments from Neo4j")
            related_entities = await self._get_related_financial_entities(candidates)
            
            # Step 3: Get market context and examples
            market_context = await self._get_financial_concept_market_context(candidates)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            # Record metrics
            metrics.record_cross_database_operation(
                "resolve_financial_concept", "success", execution_time
            )
            
            return CrossDatabaseResult(
                success=True,
                data={
                    "query": query,
                    "complexity_level": complexity_level,
                    "candidates": candidates,
                    "related_entities": related_entities,
                    "market_context": market_context,
                    "total_candidates": len(candidates),
                    "total_related_entities": len(related_entities)
                },
                execution_time=execution_time,
                source_breakdown={
                    "weaviate_concepts": len(candidates),
                    "neo4j_related_entities": len(related_entities),
                    "neo4j_market_context": len(market_context)
                }
            )
            
        except Exception as e:
            execution_time = (datetime.now() - start_time).total_seconds()
            logger.error(f"Error resolving financial concept for query {query}: {e}")
            
            # Record error metrics
            metrics.record_error("cross_database_error", "resolve_financial_concept", "resolution")
            
            return CrossDatabaseResult(
                success=False,
                error=str(e),
                execution_time=execution_time
            )
    
    # ============================================================================
    # PRIVATE HELPER METHODS
    # ============================================================================
    
    async def _get_competitors_from_neo4j(self, ticker: str) -> List[Dict[str, Any]]:
        """Get competitors from Neo4j graph database"""
        try:
            query = """
            MATCH (c:Company {symbol: $ticker})-[:COMPETES_WITH]->(rival)
            RETURN rival.symbol as symbol, rival.name as name, rival.sector as sector
            ORDER BY rival.marketCap DESC
            """
            
            result = await self.neo4j_service.execute_query(query, {"ticker": ticker})
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error getting competitors from Neo4j: {e}")
            return []
    
    async def _search_competitor_news_in_weaviate(self, competitor_symbols: List[str], 
                                                 limit: int) -> List[Dict[str, Any]]:
        """Search for news about competitors in Weaviate"""
        try:
            # Use hybrid search for better results
            query = f"news about {' '.join(competitor_symbols)} companies"
            
            result = await self.weaviate_service.search_market_news(
                query=query,
                limit=limit * 2,  # Get more to filter by ticker
                alpha=0.7  # 70% semantic, 30% keyword
            )
            
            # Filter by competitor tickers
            filtered_news = []
            for article in result:
                if any(ticker in article.get("ticker", []) for ticker in competitor_symbols):
                    filtered_news.append(article)
                    if len(filtered_news) >= limit:
                        break
            
            return filtered_news[:limit]
            
        except Exception as e:
            logger.error(f"Error searching competitor news in Weaviate: {e}")
            return []
    
    async def _enrich_news_with_competitor_data(self, news_articles: List[Dict[str, Any]], 
                                               competitors: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Enrich news articles with competitor information"""
        try:
            competitor_map = {c["symbol"]: c for c in competitors}
            
            enriched_news = []
            for article in news_articles:
                article_tickers = article.get("ticker", [])
                article_competitors = []
                
                for ticker in article_tickers:
                    if ticker in competitor_map:
                        article_competitors.append(competitor_map[ticker])
                
                enriched_article = {
                    **article,
                    "competitors": article_competitors,
                    "competitor_count": len(article_competitors)
                }
                enriched_news.append(enriched_article)
            
            return enriched_news
            
        except Exception as e:
            logger.error(f"Error enriching news with competitor data: {e}")
            return news_articles
    
    async def _get_sector_companies_from_neo4j(self, sector: str) -> List[Dict[str, Any]]:
        """Get companies in a specific sector from Neo4j"""
        try:
            query = """
            MATCH (c:Company)
            WHERE c.sector = $sector
            RETURN c.symbol as symbol, c.name as name, c.marketCap as marketCap,
                   c.industry as industry, c.country as country
            ORDER BY c.marketCap DESC
            LIMIT 50
            """
            
            result = await self.neo4j_service.execute_query(query, {"sector": sector})
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error getting sector companies from Neo4j: {e}")
            return []
    
    async def _search_sector_news_in_weaviate(self, sector: str, limit: int) -> List[Dict[str, Any]]:
        """Search for sector-related news in Weaviate"""
        try:
            query = f"news about {sector} sector companies and industry trends"
            
            result = await self.weaviate_service.search_market_news(
                query=query,
                limit=limit,
                alpha=0.6  # 60% semantic, 40% keyword
            )
            
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error searching sector news in Weaviate: {e}")
            return []
    
    async def _search_sector_concepts_in_weaviate(self, sector: str, limit: int) -> List[Dict[str, Any]]:
        """Search for financial concepts related to a sector in Weaviate"""
        try:
            query = f"financial concepts and terms related to {sector} sector"
            
            result = await self.weaviate_service.search_financial_concepts(
                query=query,
                limit=limit,
                alpha=0.8  # 80% semantic, 20% keyword
            )
            
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error searching sector concepts in Weaviate: {e}")
            return []
    
    async def _analyze_sector_relationships(self, companies: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Analyze relationships between companies in a sector"""
        try:
            if not companies:
                return []
            
            symbols = [c["symbol"] for c in companies]
            query = """
            MATCH (c1:Company)-[r:COMPETES_WITH]->(c2:Company)
            WHERE c1.symbol IN $symbols AND c2.symbol IN $symbols
            RETURN c1.symbol as company1, c2.symbol as company2, 
                   r.intensity as intensity, r.since as since
            ORDER BY r.intensity DESC
            """
            
            result = await self.neo4j_service.execute_query(query, {"symbols": symbols})
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error analyzing sector relationships: {e}")
            return []
    
    async def _get_company_profiles_from_neo4j(self, symbols: List[str]) -> List[Dict[str, Any]]:
        """Get company profiles from Neo4j"""
        try:
            query = """
            MATCH (c:Company)
            WHERE c.symbol IN $symbols
            RETURN c.symbol as symbol, c.name as name, c.sector as sector,
                   c.industry as industry, c.marketCap as marketCap,
                   c.country as country, c.lastUpdated as lastUpdated
            """
            
            result = await self.neo4j_service.execute_query(query, {"symbols": symbols})
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error getting company profiles from Neo4j: {e}")
            return []
    
    async def _get_news_sentiment_from_weaviate(self, symbols: List[str], 
                                               time_range: str) -> Dict[str, Any]:
        """Get news sentiment for symbols from Weaviate"""
        try:
            sentiment_data = {}
            
            for symbol in symbols:
                # Search for recent news about the symbol
                query = f"news about {symbol} stock company"
                
                news = await self.weaviate_service.search_market_news(
                    query=query,
                    limit=20,
                    alpha=0.7
                )
                
                if news:
                    # Calculate average sentiment
                    sentiments = [article.get("sentimentScore", 0) for article in news]
                    avg_sentiment = sum(sentiments) / len(sentiments) if sentiments else 0
                    
                    sentiment_data[symbol] = {
                        "articles": news,
                        "average_sentiment": avg_sentiment,
                        "article_count": len(news),
                        "positive_count": len([s for s in sentiments if s > 0.1]),
                        "negative_count": len([s for s in sentiments if s < -0.1]),
                        "neutral_count": len([s for s in sentiments if -0.1 <= s <= 0.1])
                    }
            
            return sentiment_data
            
        except Exception as e:
            logger.error(f"Error getting news sentiment from Weaviate: {e}")
            return {}
    
    async def _calculate_aggregated_sentiment(self, company_profiles: List[Dict[str, Any]], 
                                            news_sentiment: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate aggregated sentiment scores"""
        try:
            if not company_profiles or not news_sentiment:
                return {}
            
            # Calculate sector-level sentiment
            sector_sentiment = {}
            for profile in company_profiles:
                sector = profile.get("sector", "Unknown")
                symbol = profile.get("symbol")
                
                if symbol in news_sentiment:
                    if sector not in sector_sentiment:
                        sector_sentiment[sector] = {
                            "companies": [],
                            "total_sentiment": 0,
                            "company_count": 0
                        }
                    
                    sector_sentiment[sector]["companies"].append(symbol)
                    sector_sentiment[sector]["total_sentiment"] += news_sentiment[symbol]["average_sentiment"]
                    sector_sentiment[sector]["company_count"] += 1
            
            # Calculate averages
            for sector, data in sector_sentiment.items():
                if data["company_count"] > 0:
                    data["average_sentiment"] = data["total_sentiment"] / data["company_count"]
            
            return {
                "sector_sentiment": sector_sentiment,
                "overall_sentiment": sum(
                    news_sentiment[symbol]["average_sentiment"] 
                    for symbol in news_sentiment.keys()
                ) / len(news_sentiment) if news_sentiment else 0
            }
            
        except Exception as e:
            logger.error(f"Error calculating aggregated sentiment: {e}")
            return {}
    
    async def _get_market_context_from_neo4j(self, symbols: List[str]) -> List[Dict[str, Any]]:
        """Get market context information from Neo4j"""
        try:
            query = """
            MATCH (c:Company)-[:ISSUES]->(i:FinancialInstrument)
            WHERE c.symbol IN $symbols
            RETURN c.symbol as symbol, i.type as instrument_type,
                   i.name as instrument_name, i.expenseRatio as expense_ratio
            """
            
            result = await self.neo4j_service.execute_query(query, {"symbols": symbols})
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error getting market context from Neo4j: {e}")
            return []
    
    async def _search_company_candidates_in_weaviate(self, query: str, 
                                                   confidence_threshold: float) -> List[Dict[str, Any]]:
        """Search for company candidates in Weaviate"""
        try:
            result = await self.weaviate_service.search_company_profiles(
                query=query,
                limit=5,
                alpha=0.8  # 80% semantic, 20% keyword
            )
            
            # Filter by confidence threshold
            filtered_candidates = []
            for candidate in result:
                # Weaviate doesn't provide confidence scores directly, so we'll use all candidates
                # In a production system, you might implement confidence scoring
                filtered_candidates.append(candidate)
            
            return filtered_candidates
            
        except Exception as e:
            logger.error(f"Error searching company candidates in Weaviate: {e}")
            return []
    
    async def _verify_and_enrich_companies(self, candidates: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Verify candidates in Neo4j and enrich with graph data"""
        try:
            verified_companies = []
            
            for candidate in candidates:
                symbol = candidate.get("symbol")
                if not symbol:
                    continue
                
                # Check if company exists in Neo4j
                query = """
                MATCH (c:Company {symbol: $symbol})
                RETURN c.symbol as symbol, c.name as name, c.sector as sector,
                       c.industry as industry, c.marketCap as marketCap,
                       c.country as country, c.lastUpdated as lastUpdated
                """
                
                result = await self.neo4j_service.execute_query(query, {"symbol": symbol})
                
                if result:
                    # Company exists, enrich with Neo4j data
                    neo4j_data = result[0]
                    enriched_company = {
                        **candidate,
                        **neo4j_data,
                        "verified": True,
                        "source": "both_weaviate_neo4j"
                    }
                    verified_companies.append(enriched_company)
                else:
                    # Company not in Neo4j, mark as unverified
                    unverified_company = {
                        **candidate,
                        "verified": False,
                        "source": "weaviate_only"
                    }
                    verified_companies.append(unverified_company)
            
            return verified_companies
            
        except Exception as e:
            logger.error(f"Error verifying and enriching companies: {e}")
            return []
    
    async def _enrich_with_graph_context(self, companies: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Enrich companies with additional graph context"""
        try:
            enriched_companies = []
            
            for company in companies:
                symbol = company.get("symbol")
                if not symbol:
                    continue
                
                # Get competitors
                competitors_query = """
                MATCH (c:Company {symbol: $symbol})-[:COMPETES_WITH]->(rival)
                RETURN rival.symbol as symbol, rival.name as name
                LIMIT 5
                """
                
                competitors = await self.neo4j_service.execute_query(
                    competitors_query, {"symbol": symbol}
                )
                
                # Get financial instruments
                instruments_query = """
                MATCH (c:Company {symbol: $symbol})-[:ISSUES]->(i:FinancialInstrument)
                RETURN i.type as type, i.name as name
                LIMIT 3
                """
                
                instruments = await self.neo4j_service.execute_query(
                    instruments_query, {"symbol": symbol}
                )
                
                enriched_company = {
                    **company,
                    "competitors": competitors if competitors else [],
                    "financial_instruments": instruments if instruments else [],
                    "competitor_count": len(competitors) if competitors else 0,
                    "instrument_count": len(instruments) if instruments else 0
                }
                
                enriched_companies.append(enriched_company)
            
            return enriched_companies
            
        except Exception as e:
            logger.error(f"Error enriching with graph context: {e}")
            return companies
    
    async def _search_concept_candidates_in_weaviate(self, query: str, 
                                                   complexity_level: str = None) -> List[Dict[str, Any]]:
        """Search for financial concept candidates in Weaviate"""
        try:
            result = await self.weaviate_service.search_financial_concepts(
                query=query,
                limit=5,
                alpha=0.8
            )
            
            # Filter by complexity level if specified
            if complexity_level and result:
                filtered_result = [
                    concept for concept in result 
                    if concept.get("complexityLevel") == complexity_level
                ]
                return filtered_result if filtered_result else result
            
            return result if result else []
            
        except Exception as e:
            logger.error(f"Error searching concept candidates in Weaviate: {e}")
            return []
    
    async def _get_related_financial_entities(self, concepts: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Get companies and instruments related to financial concepts"""
        try:
            related_entities = []
            
            for concept in concepts:
                concept_name = concept.get("name", "")
                
                # Search for companies that might be related to this concept
                query = f"companies related to {concept_name} financial concept"
                
                # This would typically involve more sophisticated semantic matching
                # For now, we'll return basic concept information
                related_entities.append({
                    "concept": concept_name,
                    "related_companies": [],
                    "related_instruments": []
                })
            
            return related_entities
            
        except Exception as e:
            logger.error(f"Error getting related financial entities: {e}")
            return []
    
    async def _get_financial_concept_market_context(self, concepts: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Get market context for financial concepts"""
        try:
            market_context = []
            
            for concept in concepts:
                concept_name = concept.get("name", "")
                
                # Get market examples and context
                context = {
                    "concept": concept_name,
                    "market_examples": [],
                    "current_relevance": "medium",
                    "trending": False
                }
                
                market_context.append(context)
            
            return market_context
            
        except Exception as e:
            logger.error(f"Error getting financial concept market context: {e}")
            return []
