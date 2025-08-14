"""
Phase 1: Core Data Ingestion Service
Focus: Highest-priority APIs with no fallback needed
- NewsAPI.org → Weaviate (News Articles)
- Financialmodelingprep → Neo4j (Company Profiles)
"""

import asyncio
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from app.services.vector.weaviate_service import WeaviateService
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.data_sources.newsapi_service import NewsAPIService
from app.services.data_sources.financialmodelingprep_service import FinancialModelingPrepService

logger = logging.getLogger(__name__)

class CoreDataIngestionService:
    def __init__(self):
        self.weaviate_service = WeaviateService()
        self.neo4j_service = Neo4jGraphService()
        self.newsapi_service = NewsAPIService()
        self.financialmodelingprep_service = FinancialModelingPrepService()
        
        # Configuration
        self.batch_size = 50
        self.max_news_articles = 100
        self.max_companies = 1000  # Limit for initial ingestion
        
    async def ingest_core_data(self) -> Dict[str, Any]:
        """Main ingestion method for Phase 1 core data"""
        logger.info("🚀 Starting Phase 1: Core Data Ingestion")
        
        results = {
            "news_ingestion": {"status": "pending", "count": 0, "errors": []},
            "company_ingestion": {"status": "pending", "count": 0, "errors": []},
            "start_time": datetime.now().isoformat(),
            "end_time": None,
            "overall_status": "pending"
        }
        
        try:
            # 1. NewsAPI to Weaviate
            logger.info("📰 Starting NewsAPI to Weaviate ingestion...")
            news_results = await self._ingest_news_to_weaviate()
            results["news_ingestion"] = news_results
            
            # 2. Financialmodelingprep to Neo4j
            logger.info("🏢 Starting Financialmodelingprep to Neo4j ingestion...")
            company_results = await self._ingest_companies_to_neo4j()
            results["company_ingestion"] = company_results
            
            # Set overall status
            if (news_results["status"] == "success" and 
                company_results["status"] == "success"):
                results["overall_status"] = "success"
            elif (news_results["status"] == "success" or 
                  company_results["status"] == "success"):
                results["overall_status"] = "partial"
            else:
                results["overall_status"] = "failed"
                
        except Exception as e:
            logger.error(f"Core data ingestion failed: {e}")
            results["overall_status"] = "failed"
            results["errors"] = [str(e)]
        finally:
            results["end_time"] = datetime.now().isoformat()
            
        logger.info(f"🏁 Phase 1 Core Data Ingestion completed with status: {results['overall_status']}")
        return results
    
    async def _ingest_news_to_weaviate(self) -> Dict[str, Any]:
        """Ingest news articles from NewsAPI to Weaviate"""
        result = {
            "status": "pending",
            "count": 0,
            "errors": [],
            "articles_processed": []
        }
        
        try:
            # Get news articles from NewsAPI
            logger.info("📡 Fetching news articles from NewsAPI...")
            news_data = await self.newsapi_service.get_everything(
                q="stock market",
                language="en",
                page_size=self.max_news_articles
            )
            
            if not news_data or "articles" not in news_data:
                logger.warning("No news articles received from NewsAPI")
                result["status"] = "failed"
                result["errors"].append("No news articles received")
                return result
            
            articles = news_data["articles"]
            logger.info(f"📰 Retrieved {len(articles)} news articles")
            
            # Process articles in batches
            processed_count = 0
            for i in range(0, len(articles), self.batch_size):
                batch = articles[i:i + self.batch_size]
                batch_results = await self._process_news_batch(batch)
                
                if batch_results["success"]:
                    processed_count += batch_results["count"]
                    result["articles_processed"].extend(batch_results["processed_articles"])
                else:
                    result["errors"].extend(batch_results["errors"])
            
            result["count"] = processed_count
            result["status"] = "success" if processed_count > 0 else "failed"
            
            logger.info(f"✅ Successfully ingested {processed_count} news articles to Weaviate")
            
        except Exception as e:
            logger.error(f"News ingestion failed: {e}")
            result["status"] = "failed"
            result["errors"].append(str(e))
        
        return result
    
    async def _process_news_batch(self, articles: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Process a batch of news articles to Weaviate"""
        result = {
            "success": False,
            "count": 0,
            "errors": [],
            "processed_articles": []
        }
        
        try:
            # Prepare articles for Weaviate
            weaviate_articles = []
            for article in articles:
                try:
                    # Extract and clean article data
                    content = self._extract_article_content(article)
                    if not content:
                        continue
                    
                    weaviate_article = {
                        "content": content,
                        "source": article.get("source", {}).get("name", "Unknown"),
                        "publishedDate": self._format_date(article.get("publishedAt")),
                        "title": article.get("title", ""),
                        "url": article.get("url", ""),
                        "author": article.get("author", "Unknown"),
                        "description": article.get("description", ""),
                        "ticker": self._extract_tickers(content),
                        "sectors": self._extract_sectors(content),
                        "sentimentScore": self._calculate_sentiment_score(content)
                    }
                    
                    weaviate_articles.append(weaviate_article)
                    result["processed_articles"].append({
                        "title": article.get("title", ""),
                        "source": weaviate_article["source"],
                        "published": weaviate_article["publishedDate"]
                    })
                    
                except Exception as e:
                    logger.warning(f"Failed to process article: {e}")
                    result["errors"].append(f"Article processing error: {e}")
                    continue
            
            if not weaviate_articles:
                result["success"] = False
                return result
            
            # Insert batch to Weaviate
            success_count = await self.weaviate_service.insert_market_news_batch(weaviate_articles)
            result["count"] = success_count
            result["success"] = success_count > 0
            
        except Exception as e:
            logger.error(f"News batch processing failed: {e}")
            result["errors"].append(str(e))
        
        return result
    
    async def _ingest_companies_to_neo4j(self) -> Dict[str, Any]:
        """Ingest company data from Financialmodelingprep to Neo4j"""
        result = {
            "status": "pending",
            "count": 0,
            "errors": [],
            "companies_processed": []
        }
        
        try:
            # Get stock list from Financialmodelingprep
            logger.info("📡 Fetching company data from Financialmodelingprep...")
            stock_list = await self.financialmodelingprep_service.get_stock_list()
            
            if not stock_list:
                logger.warning("No stock data received from Financialmodelingprep")
                result["status"] = "failed"
                result["errors"].append("No stock data received")
                return result
            
            # Limit companies for initial ingestion
            companies_to_process = stock_list[:self.max_companies]
            logger.info(f"🏢 Processing {len(companies_to_process)} companies")
            
            # Process companies in batches
            processed_count = 0
            for i in range(0, len(companies_to_process), self.batch_size):
                batch = companies_to_process[i:i + self.batch_size]
                batch_results = await self._process_companies_batch(batch)
                
                if batch_results["success"]:
                    processed_count += batch_results["count"]
                    result["companies_processed"].extend(batch_results["processed_companies"])
                else:
                    result["errors"].extend(batch_results["errors"])
            
            result["count"] = processed_count
            result["status"] = "success" if processed_count > 0 else "failed"
            
            logger.info(f"✅ Successfully ingested {processed_count} companies to Neo4j")
            
        except Exception as e:
            logger.error(f"Company ingestion failed: {e}")
            result["status"] = "failed"
            result["errors"].append(str(e))
        
        return result
    
    async def _process_companies_batch(self, companies: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Process a batch of companies to Neo4j"""
        result = {
            "success": False,
            "count": 0,
            "errors": [],
            "processed_companies": []
        }
        
        try:
            # Prepare companies for Neo4j
            neo4j_companies = []
            for company in companies:
                try:
                    # Extract and clean company data
                    neo4j_company = {
                        "symbol": company.get("symbol", ""),
                        "name": company.get("name", ""),
                        "exchange": company.get("exchange", ""),
                        "type": company.get("type", "stock"),
                        "price": company.get("price", 0.0),
                        "currency": company.get("currency", "USD")
                    }
                    
                    # Validate required fields
                    if not neo4j_company["symbol"] or not neo4j_company["name"]:
                        continue
                    
                    neo4j_companies.append(neo4j_company)
                    result["processed_companies"].append({
                        "symbol": neo4j_company["symbol"],
                        "name": neo4j_company["name"],
                        "exchange": neo4j_company["exchange"]
                    })
                    
                except Exception as e:
                    logger.warning(f"Failed to process company: {e}")
                    result["errors"].append(f"Company processing error: {e}")
                    continue
            
            if not neo4j_companies:
                result["success"] = False
                return result
            
            # Insert batch to Neo4j
            success_count = await self.neo4j_service.create_companies_batch(neo4j_companies)
            result["count"] = success_count
            result["success"] = success_count > 0
            
        except Exception as e:
            logger.error(f"Company batch processing failed: {e}")
            result["errors"].append(str(e))
        
        return result
    
    def _extract_article_content(self, article: Dict[str, Any]) -> Optional[str]:
        """Extract and combine article content"""
        title = article.get("title", "")
        description = article.get("description", "")
        content = article.get("content", "")
        
        # Combine available content
        combined = []
        if title:
            combined.append(title)
        if description:
            combined.append(description)
        if content:
            combined.append(content)
        
        return "\n".join(combined) if combined else None
    
    def _format_date(self, date_string: str) -> str:
        """Format date string for Weaviate"""
        if not date_string:
            return datetime.now().isoformat()
        
        try:
            # Parse and format date
            parsed_date = datetime.fromisoformat(date_string.replace('Z', '+00:00'))
            return parsed_date.isoformat()
        except:
            return datetime.now().isoformat()
    
    def _extract_tickers(self, content: str) -> List[str]:
        """Extract stock tickers from content (basic implementation)"""
        # This is a basic implementation - could be enhanced with NLP
        import re
        ticker_pattern = r'\b[A-Z]{1,5}\b'
        tickers = re.findall(ticker_pattern, content.upper())
        
        # Filter common words that aren't tickers
        common_words = {'THE', 'AND', 'FOR', 'ARE', 'YOU', 'ALL', 'NEW', 'TOP', 'BIG', 'USA'}
        filtered_tickers = [t for t in tickers if t not in common_words]
        return filtered_tickers[:10]  # Limit to 10
    
    def _extract_sectors(self, content: str) -> List[str]:
        """Extract sectors from content (basic implementation)"""
        # This is a basic implementation - could be enhanced with NLP
        sectors = []
        content_lower = content.lower()
        
        sector_keywords = {
            'technology': ['tech', 'software', 'ai', 'artificial intelligence', 'digital'],
            'finance': ['banking', 'financial', 'investment', 'trading'],
            'healthcare': ['health', 'medical', 'pharmaceutical', 'biotech'],
            'energy': ['oil', 'gas', 'renewable', 'solar', 'wind'],
            'consumer': ['retail', 'consumer', 'ecommerce', 'shopping']
        }
        
        for sector, keywords in sector_keywords.items():
            if any(keyword in content_lower for keyword in keywords):
                sectors.append(sector)
        
        return sectors[:5]  # Limit to 5 sectors
    
    def _calculate_sentiment_score(self, content: str) -> float:
        """Calculate basic sentiment score (basic implementation)"""
        # This is a basic implementation - could be enhanced with proper NLP
        positive_words = ['up', 'rise', 'gain', 'positive', 'growth', 'profit', 'success']
        negative_words = ['down', 'fall', 'loss', 'negative', 'decline', 'risk', 'failure']
        
        content_lower = content.lower()
        positive_count = sum(1 for word in positive_words if word in content_lower)
        negative_count = sum(1 for word in negative_words if word in content_lower)
        
        if positive_count == 0 and negative_count == 0:
            return 0.0
        
        total = positive_count + negative_count
        score = (positive_count - negative_count) / total
        
        return round(score, 3)  # Return score between -1 and 1
    
    async def close(self):
        """Close all service connections"""
        try:
            await self.weaviate_service.close()
            self.neo4j_service.close()  # Neo4j service close is synchronous
            await self.newsapi_service.close()
        except Exception as e:
            logger.warning(f"Error closing services: {e}")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        await self.close()
