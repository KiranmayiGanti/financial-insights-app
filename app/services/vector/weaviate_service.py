import weaviate
import time
from weaviate.classes.data import DataObject
from weaviate.classes.query import Filter
from typing import List, Dict, Any, Optional
import logging
from app.core.config import settings
from datetime import datetime

logger = logging.getLogger(__name__)

class WeaviateService:
    def __init__(self):
        self.client = None
        self.is_available = False
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize Weaviate client with graceful fallback"""
        try:
            # Use cloud connection with API key
            self.client = weaviate.connect_to_weaviate_cloud(
                cluster_url=settings.WEAVIATE_URL,
                auth_credentials=weaviate.classes.init.Auth.api_key(settings.WEAVIATE_API_KEY)
                # timeout_config removed for compatibility with weaviate-client v3.x
            )
            logger.info("Weaviate cloud connection established")
            
            # Create collections if they don't exist
            self._create_collections()
            self.is_available = True
            
        except Exception as e:
            logger.warning(f"Weaviate connection failed, running in degraded mode: {e}")
            self.client = None
            self.is_available = False
            # Don't raise - allow service to continue without Weaviate
    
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
            
            # User Portfolio Collection (Personalized recommendations)
            if not self.client.collections.exists("UserPortfolio"):
                self.client.collections.create(
                    name="UserPortfolio",
                    properties=[
                        {"name": "userId", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "riskTolerance", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "holdings", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                        {"name": "investmentGoals", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY}
                    ]
                )
                logger.info("UserPortfolio collection created with selective vectorization")
            
            # User Behavior Collection (Behavioral embeddings)
            if not self.client.collections.exists("UserBehavior"):
                self.client.collections.create(
                    name="UserBehavior",
                    properties=[
                        {"name": "userId", "data_type": weaviate.classes.config.DataType.TEXT},
                        {"name": "searchHistory", "data_type": weaviate.classes.config.DataType.TEXT_ARRAY},
                        {"name": "sessionEmbedding", "data_type": weaviate.classes.config.DataType.NUMBER_ARRAY},
                        {"name": "interestEmbedding", "data_type": weaviate.classes.config.DataType.NUMBER_ARRAY},
                        {"name": "lastActivity", "data_type": weaviate.classes.config.DataType.DATE},
                        {"name": "createdAt", "data_type": weaviate.classes.config.DataType.DATE},
                        {"name": "updatedAt", "data_type": weaviate.classes.config.DataType.DATE}
                    ]
                )
                logger.info("UserBehavior collection created for behavioral data")
                
        except Exception as e:
            logger.error(f"Failed to create collections: {e}")
            raise
    
    async def store_market_news(
        self, 
        ticker: List[str],
        content: str,
        source: str,
        published_date: str,
        sentiment_score: float,
        sectors: List[str],
        embedding: Optional[List[float]] = None
    ) -> str:
        """Store market news article with embedding"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # Create properties dict with proper date format
            properties = {
                "ticker": ticker,
                "content": content,
                "source": source,
                "publishedDate": f"{published_date}T00:00:00Z",  # RFC3339 format
                "sentimentScore": sentiment_score,
                "sectors": sectors
            }
            
            # Insert data
            result = collection.data.insert(
                properties=properties,
                vector=embedding  # If provided, otherwise auto-generated
            )
            
            logger.info(f"Market news stored with ID: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to store market news: {e}")
            raise
    
    async def store_company_profile(
        self,
        company_data: Dict[str, Any],
        embedding: List[float]
    ) -> str:
        """Store company profile with embedding"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # Extract properties from company data
            properties = {
                "symbol": company_data.get("symbol", ""),
                "name": company_data.get("name", ""),
                "description": company_data.get("description", ""),
                "sector": company_data.get("sector", ""),
                "industry": company_data.get("industry", ""),
                "country": company_data.get("country", ""),
                "marketCap": company_data.get("marketCap", 0),
                "indexedAt": company_data.get("indexedAt", "")
            }
            
            # Insert data
            result = collection.data.insert(
                properties=properties,
                vector=embedding
            )
            
            logger.info(f"Company profile stored with ID: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to store company profile: {e}")
            raise
    
    async def update_company_profile(
        self,
        company_id: str,
        company_data: Dict[str, Any],
        embedding: List[float]
    ) -> bool:
        """Update existing company profile with new data and embedding"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # Extract properties from company data
            properties = {
                "symbol": company_data.get("symbol", ""),
                "name": company_data.get("name", ""),
                "description": company_data.get("description", ""),
                "sector": company_data.get("sector", ""),
                "industry": company_data.get("industry", ""),
                "country": company_data.get("country", ""),
                "marketCap": str(company_data.get("marketCap", 0)),
                "indexedAt": company_data.get("indexedAt", "")
            }
            
            # Update data
            collection.data.update(
                uuid=company_id,
                properties=properties,
                vector=embedding
            )
            
            logger.info(f"Company profile updated with ID: {company_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update company profile: {e}")
            raise
    
    async def search_market_news(
        self, 
        query: Optional[str] = None,
        ticker: Optional[List[str]] = None,
        sectors: Optional[List[str]] = None,
        sentiment_min: Optional[float] = None,
        sentiment_max: Optional[float] = None,
        date_from: Optional[str] = None,
        source: Optional[str] = None,
        limit: int = 10,
        alpha: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """Search market news with advanced filtering"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # For now, use simple fetch and filter in Python
            # This will be replaced with proper Weaviate v4 query syntax
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["ticker", "content", "source", "publishedDate", "sentimentScore", "sectors"]
            )
            
            # Apply filters in Python
            filtered_results = []
            for obj in results.objects:
                # Check query filter first (if provided)
                if query:
                    content = obj.properties.get("content", "").lower()
                    if query.lower() not in content:
                        continue
                
                # Check ticker filter
                if ticker and not any(t in obj.properties.get("ticker", []) for t in ticker):
                    continue
                
                # Check sectors filter
                if sectors and not any(s in obj.properties.get("sectors", []) for s in sectors):
                    continue
                
                # Check sentiment filters
                sentiment = obj.properties.get("sentimentScore", 0)
                if sentiment_min is not None and sentiment < sentiment_min:
                    continue
                if sentiment_max is not None and sentiment > sentiment_max:
                    continue
                
                # Check date filter
                if date_from:
                    published_date = obj.properties.get("publishedDate", "")
                    if isinstance(published_date, str) and published_date < f"{date_from}T00:00:00Z":
                        continue
                
                # Check source filter
                if source and obj.properties.get("source") != source:
                    continue
                
                filtered_results.append(obj)
                
                # Limit results
                if len(filtered_results) >= limit:
                    break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "ticker": obj.properties.get("ticker"),
                    "content": obj.properties.get("content"),
                    "source": obj.properties.get("source"),
                    "publishedDate": obj.properties.get("publishedDate"),
                    "sentimentScore": obj.properties.get("sentimentScore"),
                    "sectors": obj.properties.get("sectors")
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search market news: {e}")
            raise
    
    async def hybrid_search_market_news(
        self,
        query: str,
        alpha: float = 0.5,
        ticker: Optional[List[str]] = None,
        sectors: Optional[List[str]] = None,
        sentiment_min: Optional[float] = None,
        sentiment_max: Optional[float] = None,
        date_from: Optional[str] = None,
        source: Optional[str] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Hybrid search combining BM25 (keyword) + vector search for optimal results"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # For now, implement hybrid search using Python combination
            # This will be replaced with proper Weaviate v4 hybrid search when configured
            
            # Get keyword-based results (BM25 equivalent)
            keyword_results = collection.query.fetch_objects(
                limit=limit * 2,  # Fetch more for filtering
                return_properties=["ticker", "content", "source", "publishedDate", "sentimentScore", "sectors"]
            )
            
            # Apply filters and keyword matching
            filtered_keyword_results = []
            query_lower = query.lower()
            
            for obj in keyword_results.objects:
                # Check ticker filter
                if ticker and not any(t in obj.properties.get("ticker", []) for t in ticker):
                    continue
                
                # Check sectors filter
                if sectors and not any(s in obj.properties.get("sectors", []) for s in sectors):
                    continue
                
                # Check sentiment filters
                sentiment = obj.properties.get("sentimentScore", 0)
                if sentiment_min is not None and sentiment < sentiment_min:
                    continue
                if sentiment_max is not None and sentiment > sentiment_max:
                    continue
                
                # Check date filter
                if date_from:
                    published_date = obj.properties.get("publishedDate", "")
                    if isinstance(published_date, str) and published_date < f"{date_from}T00:00:00Z":
                        continue
                
                # Check source filter
                if source and obj.properties.get("source") != source:
                    continue
                
                # Calculate keyword relevance score
                content = obj.properties.get("content", "").lower()
                keyword_score = 0
                
                # Simple keyword scoring (would be replaced with proper BM25)
                query_words = query_lower.split()
                for word in query_words:
                    if word in content:
                        keyword_score += 1
                
                if keyword_score > 0:
                    filtered_keyword_results.append({
                        "object": obj,
                        "keyword_score": keyword_score,
                        "final_score": keyword_score * alpha
                    })
            
            # Sort by keyword score
            filtered_keyword_results.sort(key=lambda x: x["keyword_score"], reverse=True)
            
            # For now, return keyword results only
            # Vector search will be added when vectorizer is configured
            formatted_results = []
            for item in filtered_keyword_results[:limit]:
                obj = item["object"]
                formatted_results.append({
                    "id": obj.uuid,
                    "ticker": obj.properties.get("ticker"),
                    "content": obj.properties.get("content"),
                    "source": obj.properties.get("source"),
                    "publishedDate": obj.properties.get("publishedDate"),
                    "sentimentScore": obj.properties.get("sentimentScore"),
                    "sectors": obj.properties.get("sectors"),
                    "keywordScore": item["keyword_score"],
                    "finalScore": item["final_score"],
                    "searchType": "hybrid_keyword"
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to perform hybrid search: {e}")
            raise
    
    async def search_company_profiles(
        self,
        query: str,
        limit: int = 10,
        alpha: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """Search company profiles by name or description"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # For now, use simple text search in Python
            # This will be replaced with proper vector search when vectorizer is configured
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            # Simple text search in Python
            filtered_results = []
            query_lower = query.lower()
            
            for obj in results.objects:
                name = obj.properties.get("name", "").lower()
                description = obj.properties.get("description", "").lower()
                
                # Check if query appears in name or description
                if query_lower in name or query_lower in description:
                    filtered_results.append(obj)
                    
                    # Limit results
                    if len(filtered_results) >= limit:
                        break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "symbol": obj.properties.get("symbol"),
                    "name": obj.properties.get("name"),
                    "description": obj.properties.get("description"),
                    "sector": obj.properties.get("sector"),
                    "score": obj.score if hasattr(obj, 'score') else None
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search company profiles: {e}")
            raise
    
    async def search_market_news_by_query(
        self,
        query: str,
        ticker: Optional[List[str]] = None,
        sectors: Optional[List[str]] = None,
        sentiment_min: Optional[float] = None,
        sentiment_max: Optional[float] = None,
        date_from: Optional[str] = None,
        source: Optional[str] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Search market news by query text with filtering"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # For now, use simple text search in Python
            # This will be replaced with proper vector search when vectorizer is configured
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["ticker", "content", "source", "publishedDate", "sentimentScore", "sectors"]
            )
            
            # Simple text search in Python
            filtered_results = []
            query_lower = query.lower()
            
            for obj in results.objects:
                content = obj.properties.get("content", "").lower()
                
                # Check if query appears in content
                if query_lower in content:
                    # Apply additional filters
                    if ticker and not any(t in obj.properties.get("ticker", []) for t in ticker):
                        continue
                    
                    if sectors and not any(s in obj.properties.get("sectors", []) for s in sectors):
                        continue
                    
                    sentiment = obj.properties.get("sentimentScore", 0)
                    if sentiment_min is not None and sentiment < sentiment_min:
                        continue
                    if sentiment_max is not None and sentiment > sentiment_max:
                        continue
                    
                    if date_from:
                        published_date = obj.properties.get("publishedDate", "")
                        if isinstance(published_date, str) and published_date < f"{date_from}T00:00:00Z":
                            continue
                    
                    if source and obj.properties.get("source") != source:
                        continue
                    
                    filtered_results.append(obj)
                    
                    # Limit results
                    if len(filtered_results) >= limit:
                        break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "ticker": obj.properties.get("ticker"),
                    "content": obj.properties.get("content"),
                    "source": obj.properties.get("source"),
                    "publishedDate": obj.properties.get("publishedDate"),
                    "sentimentScore": obj.properties.get("sentimentScore"),
                    "sectors": obj.properties.get("sectors")
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search market news by query: {e}")
            raise
    
    async def search_companies_by_description(
        self, 
        query: str, 
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Search companies by description similarity"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # For now, use simple text search in Python
            # This will be replaced with proper vector search when vectorizer is configured
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            # Simple text search in Python
            filtered_results = []
            query_lower = query.lower()
            
            for obj in results.objects:
                description = obj.properties.get("description", "").lower()
                if query_lower in description:
                    filtered_results.append(obj)
                    
                    # Limit results
                    if len(filtered_results) >= limit:
                        break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "symbol": obj.properties.get("symbol"),
                    "name": obj.properties.get("name"),
                    "description": obj.properties.get("description"),
                    "sector": obj.properties.get("sector"),
                    "score": obj.score if hasattr(obj, 'score') else None
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search companies: {e}")
            raise
    
    async def hybrid_search_companies(
        self,
        query: str,
        alpha: float = 0.5,
        sector: Optional[str] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Hybrid search combining BM25 (keyword) + vector search for companies"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # Get keyword-based results (BM25 equivalent)
            keyword_results = collection.query.fetch_objects(
                limit=limit * 2,  # Fetch more for filtering
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            # Apply filters and keyword matching
            filtered_keyword_results = []
            query_lower = query.lower()
            
            for obj in keyword_results.objects:
                # Check sector filter
                if sector and obj.properties.get("sector") != sector:
                    continue
                
                # Calculate keyword relevance score across multiple fields
                name = obj.properties.get("name", "").lower()
                description = obj.properties.get("description", "").lower()
                symbol = obj.properties.get("symbol", "").lower()
                
                keyword_score = 0
                query_words = query_lower.split()
                
                # Score based on name matches (highest weight)
                for word in query_words:
                    if word in name:
                        keyword_score += 3
                    if word in description:
                        keyword_score += 1
                    if word in symbol:
                        keyword_score += 2
                
                if keyword_score > 0:
                    filtered_keyword_results.append({
                        "object": obj,
                        "keyword_score": keyword_score,
                        "final_score": keyword_score * alpha
                    })
            
            # Sort by keyword score
            filtered_keyword_results.sort(key=lambda x: x["keyword_score"], reverse=True)
            
            # Format results
            formatted_results = []
            for item in filtered_keyword_results[:limit]:
                obj = item["object"]
                formatted_results.append({
                    "id": obj.uuid,
                    "symbol": obj.properties.get("symbol"),
                    "name": obj.properties.get("name"),
                    "description": obj.properties.get("description"),
                    "sector": obj.properties.get("sector"),
                    "keywordScore": item["keyword_score"],
                    "finalScore": item["final_score"],
                    "searchType": "hybrid_keyword"
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to perform hybrid company search: {e}")
            raise
    
    async def search_companies_similar_to(
        self,
        target_symbol: str,
        sector_filter: Optional[str] = None,
        limit: int = 3
    ) -> List[Dict[str, Any]]:
        """Find companies similar to a target company (semantic search)"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            
            # First, get all companies and find the target
            target_results = collection.query.fetch_objects(
                limit=100,  # Fetch more to ensure we find the target
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            # Filter by symbol in Python for now
            target_obj = None
            for obj in target_results.objects:
                if obj.properties.get("symbol") == target_symbol:
                    target_obj = obj
                    break
            
            if not target_obj:
                raise ValueError(f"Company with symbol '{target_symbol}' not found")
            
            # For now, we'll use a simple approach without vector similarity
            # This will be enhanced when proper vector search is configured
            target_vector = None  # Placeholder for future vector search
            
            # Search for similar companies using the target vector
            results = collection.query.fetch_objects(
                limit=limit,
                return_properties=["symbol", "name", "description", "sector"]
            )
            
            # Apply sector filter and similarity in Python
            filtered_results = []
            for obj in results.objects:
                # Skip the target company itself
                if obj.uuid == target_obj.uuid:
                    continue
                
                # Apply sector filter if specified
                if sector_filter and obj.properties.get("sector") != sector_filter:
                    continue
                
                filtered_results.append(obj)
                
                # Limit results
                if len(filtered_results) >= limit:
                    break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "symbol": obj.properties.get("symbol"),
                    "name": obj.properties.get("name"),
                    "description": obj.properties.get("description"),
                    "sector": obj.properties.get("sector"),
                    "score": obj.score if hasattr(obj, 'score') else None
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search similar companies: {e}")
            raise
    
    async def store_financial_concept(
        self,
        name: str,
        definition: str,
        complexity_level: str,
        related_concepts: List[str],
        embedding: List[float]
    ) -> str:
        """Store financial concept with embedding"""
        try:
            collection = self.client.collections.get("FinancialConcept")
            
            # Create properties dict
            properties = {
                "name": name,
                "definition": definition,
                "complexityLevel": complexity_level,
                "relatedConcepts": related_concepts
            }
            
            # Insert data
            result = collection.data.insert(
                properties=properties,
                vector=embedding
            )
            
            logger.info(f"Financial concept stored with ID: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to store financial concept: {e}")
            raise
    
    async def search_financial_concepts(
        self,
        name: Optional[str] = None,
        complexity_level: Optional[str] = None,
        related_concepts: Optional[List[str]] = None,
        query: Optional[str] = None,
        limit: int = 10,
        alpha: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """Search financial concepts with advanced filtering"""
        try:
            collection = self.client.collections.get("FinancialConcept")
            
            # For now, use simple fetch and filter in Python
            # This will be replaced with proper Weaviate v4 query syntax
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["name", "definition", "complexityLevel", "relatedConcepts"]
            )
            
            # Apply filters in Python
            filtered_results = []
            for obj in results.objects:
                # Check name filter
                if name and obj.properties.get("name") != name:
                    continue
                
                # Check complexity level filter
                if complexity_level and obj.properties.get("complexityLevel") != complexity_level:
                    continue
                
                # Check related concepts filter
                if related_concepts:
                    obj_concepts = obj.properties.get("relatedConcepts", [])
                    if not any(concept in obj_concepts for concept in related_concepts):
                        continue
                
                # Check query filter (text search in definition)
                if query:
                    definition = obj.properties.get("definition", "").lower()
                    if query.lower() not in definition:
                        continue
                
                filtered_results.append(obj)
                
                # Limit results
                if len(filtered_results) >= limit:
                    break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "name": obj.properties.get("name"),
                    "definition": obj.properties.get("definition"),
                    "complexityLevel": obj.properties.get("complexityLevel"),
                    "relatedConcepts": obj.properties.get("relatedConcepts")
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search financial concepts: {e}")
            raise
    
    async def hybrid_search_financial_concepts(
        self,
        query: str,
        alpha: float = 0.5,
        complexity_level: Optional[str] = None,
        sectors: Optional[List[str]] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Hybrid search combining BM25 (keyword) + vector search for financial concepts"""
        try:
            collection = self.client.collections.get("FinancialConcept")
            
            # Get keyword-based results (BM25 equivalent)
            keyword_results = collection.query.fetch_objects(
                limit=limit * 2,  # Fetch more for filtering
                return_properties=["name", "definition", "complexityLevel", "relevantSectors"]
            )
            
            # Apply filters and keyword matching
            filtered_keyword_results = []
            query_lower = query.lower()
            
            for obj in keyword_results.objects:
                # Check complexity level filter
                if complexity_level and obj.properties.get("complexityLevel") != complexity_level:
                    continue
                
                # Check sectors filter
                if sectors:
                    obj_sectors = obj.properties.get("relevantSectors", [])
                    if not any(s in obj_sectors for s in sectors):
                        continue
                
                # Calculate keyword relevance score across multiple fields
                name = obj.properties.get("name", "").lower()
                definition = obj.properties.get("definition", "").lower()
                
                keyword_score = 0
                query_words = query_lower.split()
                
                # Score based on name matches (highest weight) and definition
                for word in query_words:
                    if word in name:
                        keyword_score += 4  # Name matches are most important
                    if word in definition:
                        keyword_score += 1  # Definition matches
                
                if keyword_score > 0:
                    filtered_keyword_results.append({
                        "object": obj,
                        "keyword_score": keyword_score,
                        "final_score": keyword_score * alpha
                    })
            
            # Sort by keyword score
            filtered_keyword_results.sort(key=lambda x: x["keyword_score"], reverse=True)
            
            # Format results
            formatted_results = []
            for item in filtered_keyword_results[:limit]:
                obj = item["object"]
                formatted_results.append({
                    "id": obj.uuid,
                    "name": obj.properties.get("name"),
                    "definition": obj.properties.get("definition"),
                    "complexityLevel": obj.properties.get("complexityLevel"),
                    "relevantSectors": obj.properties.get("relevantSectors"),
                    "keywordScore": item["keyword_score"],
                    "finalScore": item["final_score"],
                    "searchType": "hybrid_keyword"
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to perform hybrid concept search: {e}")
            raise
    
    async def batch_import_market_news(
        self,
        news_articles: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True
    ) -> List[str]:
        """Bulk import market news articles using dynamic batching"""
        try:
            collection = self.client.collections.get("MarketNews")
            imported_ids = []
            
            # Process in batches
            for i in range(0, len(news_articles), batch_size):
                batch_articles = news_articles[i:i + batch_size]
                
                # Process batch articles
                for article in batch_articles:
                    # Prepare properties
                    properties = {
                        "ticker": article.get("ticker", []),
                        "content": article.get("content", ""),
                        "source": article.get("source", ""),
                        "publishedDate": f"{article.get('published_date', '')}T00:00:00Z",
                        "sentimentScore": article.get("sentiment_score", 0.0),
                        "sectors": article.get("sectors", []),
                        "relatedCompanyIds": article.get("relatedCompanyIds", []),
                        "companyRelevanceScores": article.get("companyRelevanceScores", [])
                    }
                    
                    # Store directly for now (batch API needs to be configured)
                    try:
                        result = collection.data.insert(properties=properties)
                        imported_ids.append(result)
                    except Exception as e:
                        logger.warning(f"Failed to import article: {e}")
                        continue
                
                logger.info(f"Imported batch {i//batch_size + 1}: {len(batch_articles)} articles")
            
            logger.info(f"Successfully imported {len(imported_ids)} market news articles")
            return imported_ids
            
        except Exception as e:
            logger.error(f"Failed to batch import market news: {e}")
            raise
    
    async def batch_import_companies(
        self,
        companies: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True
    ) -> List[str]:
        """Bulk import company profiles using dynamic batching"""
        try:
            collection = self.client.collections.get("CompanyProfile")
            imported_ids = []
            
            # Process in batches
            for i in range(0, len(companies), batch_size):
                batch_companies = companies[i:i + batch_size]
                
                # Process batch companies
                for company in batch_companies:
                    # Prepare properties
                    properties = {
                        "symbol": company.get("symbol", ""),
                        "name": company.get("name", ""),
                        "description": company.get("description", ""),
                        "sector": company.get("sector", ""),
                        "relatedNewsIds": company.get("relatedNewsIds", []),
                        "relatedConceptIds": company.get("relatedConceptIds", [])
                    }
                    
                    # Store directly for now (batch API needs to be configured)
                    try:
                        result = collection.data.insert(properties=properties)
                        imported_ids.append(result)
                    except Exception as e:
                        logger.warning(f"Failed to import company: {e}")
                        continue
                
                logger.info(f"Imported batch {i//batch_size + 1}: {len(batch_companies)} companies")
            
            logger.info(f"Successfully imported {len(imported_ids)} company profiles")
            return imported_ids
            
        except Exception as e:
            logger.error(f"Failed to batch import companies: {e}")
            raise
    
    async def batch_import_financial_concepts(
        self,
        concepts: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True
    ) -> List[str]:
        """Bulk import financial concepts using dynamic batching"""
        try:
            collection = self.client.collections.get("FinancialConcept")
            imported_ids = []
            
            # Process in batches
            for i in range(0, len(concepts), batch_size):
                batch_concepts = concepts[i:i + batch_size]
                
                # Process batch concepts
                for concept in batch_concepts:
                    # Prepare properties
                    properties = {
                        "name": concept.get("name", ""),
                        "definition": concept.get("definition", ""),
                        "complexityLevel": concept.get("complexityLevel", "Beginner"),
                        "relatedConcepts": concept.get("relatedConcepts", []),
                        "relevantSectors": concept.get("relevantSectors", []),
                        "relatedCompanyIds": concept.get("relatedCompanyIds", [])
                    }
                    
                    # Store directly for now (batch API needs to be configured)
                    try:
                        result = collection.data.insert(properties=properties)
                        imported_ids.append(result)
                    except Exception as e:
                        logger.warning(f"Failed to import concept: {e}")
                        continue
                
                logger.info(f"Imported batch {i//batch_size + 1}: {len(batch_concepts)} concepts")
            
            logger.info(f"Successfully imported {len(imported_ids)} financial concepts")
            return imported_ids
            
        except Exception as e:
            logger.error(f"Failed to batch import financial concepts: {e}")
            raise
    
    async def batch_import_user_portfolios(
        self,
        portfolios: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True
    ) -> List[str]:
        """Bulk import user portfolios using dynamic batching"""
        try:
            collection = self.client.collections.get("UserPortfolio")
            imported_ids = []
            
            # Process in batches
            for i in range(0, len(portfolios), batch_size):
                batch_portfolios = portfolios[i:i + batch_size]
                
                # Process batch portfolios
                for portfolio in batch_portfolios:
                    # Prepare properties
                    properties = {
                        "userId": portfolio.get("userId", ""),
                        "riskTolerance": portfolio.get("riskTolerance", "Medium"),
                        "holdings": portfolio.get("holdings", []),
                        "investmentGoals": portfolio.get("investmentGoals", [])
                    }
                    
                    # Store directly for now (batch API needs to be configured)
                    try:
                        result = collection.data.insert(properties=properties)
                        imported_ids.append(result)
                    except Exception as e:
                        logger.warning(f"Failed to import portfolio: {e}")
                        continue
                
                logger.info(f"Imported batch {i//batch_size + 1}: {len(batch_portfolios)} portfolios")
            
            logger.info(f"Successfully imported {len(imported_ids)} user portfolios")
            return imported_ids
            
        except Exception as e:
            logger.error(f"Failed to batch import user portfolios: {e}")
            raise
    
    async def universal_batch_import(
        self,
        data_type: str,
        data_items: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True
    ) -> List[str]:
        """Universal batch import method for any collection type"""
        try:
            # Route to appropriate batch import method
            if data_type.lower() == "marketnews":
                return await self.batch_import_market_news(data_items, batch_size, dynamic)
            elif data_type.lower() == "companyprofile":
                return await self.batch_import_companies(data_items, batch_size, dynamic)
            elif data_type.lower() == "financialconcept":
                return await self.batch_import_financial_concepts(data_items, batch_size, dynamic)
            elif data_type.lower() == "userportfolio":
                return await self.batch_import_user_portfolios(data_items, batch_size, dynamic)
            else:
                raise ValueError(f"Unsupported data type: {data_type}")
                
        except Exception as e:
            logger.error(f"Failed to perform universal batch import: {e}")
            raise
    
    async def batch_import_with_progress(
        self,
        data_type: str,
        data_items: List[Dict[str, Any]],
        batch_size: int = 100,
        dynamic: bool = True,
        show_progress: bool = True
    ) -> Dict[str, Any]:
        """Batch import with progress tracking and detailed results"""
        try:
            start_time = time.time()
            total_items = len(data_items)
            
            if show_progress:
                print(f"🚀 Starting batch import of {total_items} {data_type} items...")
                print(f"   Batch size: {batch_size}")
                print(f"   Dynamic batching: {dynamic}")
                print(f"   Estimated batches: {total_items // batch_size + 1}")
            
            # Perform the import
            imported_ids = await self.universal_batch_import(
                data_type=data_type,
                data_items=data_items,
                batch_size=batch_size,
                dynamic=dynamic
            )
            
            end_time = time.time()
            duration = end_time - start_time
            
            # Calculate performance metrics
            items_per_second = total_items / duration if duration > 0 else 0
            success_rate = (len(imported_ids) / total_items) * 100 if total_items > 0 else 0
            
            results = {
                "data_type": data_type,
                "total_items": total_items,
                "imported_count": len(imported_ids),
                "success_rate": success_rate,
                "duration_seconds": duration,
                "items_per_second": items_per_second,
                "batch_size": batch_size,
                "dynamic": dynamic,
                "imported_ids": imported_ids
            }
            
            if show_progress:
                print(f"\n✅ Batch import completed!")
                print(f"   Successfully imported: {len(imported_ids)}/{total_items} items")
                print(f"   Success rate: {success_rate:.1f}%")
                print(f"   Duration: {duration:.2f} seconds")
                print(f"   Performance: {items_per_second:.1f} items/second")
            
            return results
            
        except Exception as e:
            logger.error(f"Failed to perform batch import with progress: {e}")
            raise
    
    async def store_user_portfolio(
        self, 
        user_id: str,
        risk_tolerance: str,
        holdings: List[str],
        investment_goals: List[str],
        embedding: Optional[List[float]] = None
    ) -> str:
        """Store user portfolio in Weaviate"""
        try:
            data_object = {
                "userId": user_id,
                "riskTolerance": risk_tolerance,
                "holdings": holdings,
                "investmentGoals": investment_goals
            }
            
            if embedding:
                # Store with custom embedding
                result = self.client.collections.get("UserPortfolio").data.insert(
                    data_object=data_object,
                    vector=embedding
                )
            else:
                # Store without custom embedding
                result = self.client.collections.get("UserPortfolio").data.insert(
                    data_object=data_object
                )
            
            logger.info(f"User portfolio stored: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to store user portfolio: {e}")
            raise

    async def store_user_behavior(
        self,
        user_id: str,
        search_history: List[str],
        session_embedding: List[float],
        interest_embedding: List[float]
    ) -> str:
        """Store user behavioral data in Weaviate"""
        try:
            data_object = {
                "userId": user_id,
                "searchHistory": search_history[-50:],  # Keep last 50 searches
                "sessionEmbedding": session_embedding,
                "interestEmbedding": interest_embedding,
                "lastActivity": datetime.utcnow().isoformat(),
                "createdAt": datetime.utcnow().isoformat(),
                "updatedAt": datetime.utcnow().isoformat()
            }
            
            # Use interest embedding as vector for similarity search
            result = self.client.collections.get("UserBehavior").data.insert(
                data_object=data_object,
                vector=interest_embedding
            )
            
            logger.info(f"User behavior stored: {result}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to store user behavior: {e}")
            raise

    async def update_user_behavior(
        self,
        user_id: str,
        search_query: str = None,
        session_embedding: List[float] = None,
        interest_embedding: List[float] = None
    ) -> bool:
        """Update existing user behavioral data"""
        try:
            # Get existing behavior data
            existing = self.client.collections.get("UserBehavior").query.fetch_objects(
                where={"path": ["userId"], "operator": "Equal", "valueString": user_id}
            )
            
            if not existing.objects:
                # Create new behavior record if none exists
                await self.store_user_behavior(
                    user_id=user_id,
                    search_history=[search_query] if search_query else [],
                    session_embedding=session_embedding or [0.0] * 768,
                    interest_embedding=interest_embedding or [0.0] * 768
                )
                return True
            
            # Update existing record
            behavior_obj = existing.objects[0]
            current_data = behavior_obj.properties
            
            # Update search history
            if search_query:
                current_data["searchHistory"] = current_data.get("searchHistory", []) + [search_query]
                current_data["searchHistory"] = current_data["searchHistory"][-50:]  # Keep last 50
            
            # Update embeddings if provided
            if session_embedding:
                current_data["sessionEmbedding"] = session_embedding
            if interest_embedding:
                current_data["interestEmbedding"] = interest_embedding
            
            current_data["lastActivity"] = datetime.utcnow().isoformat()
            current_data["updatedAt"] = datetime.utcnow().isoformat()
            
            # Update the object
            self.client.collections.get("UserBehavior").data.update(
                uuid=behavior_obj.uuid,
                data_object=current_data,
                vector=current_data.get("interestEmbedding", [0.0] * 768)
            )
            
            logger.info(f"User behavior updated: {user_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update user behavior: {e}")
            return False

    async def find_similar_users(
        self, 
        user_id: str, 
        limit: int = 5,
        certainty: float = 0.85
    ) -> List[str]:
        """Find users with similar behavioral patterns using vector similarity"""
        try:
            # Get user's interest embedding
            user_query = self.client.collections.get("UserBehavior").query.fetch_objects(
                where={"path": ["userId"], "operator": "Equal", "valueString": user_id}
            )
            
            if not user_query.objects:
                logger.warning(f"No behavior data found for user: {user_id}")
                return []
            
            user_behavior = user_query.objects[0]
            user_vector = user_behavior.properties.get("interestEmbedding", [0.0] * 768)
            
            # Find similar users using vector search
            similar_users = self.client.collections.get("UserBehavior").query.near_vector(
                near_vector=user_vector,
                limit=limit + 1,  # +1 to exclude self
                certainty=certainty
            )
            
            # Filter out the user themselves and return user IDs
            similar_user_ids = []
            for user in similar_users.objects:
                if user.properties["userId"] != user_id:
                    similar_user_ids.append(user.properties["userId"])
            
            logger.info(f"Found {len(similar_user_ids)} similar users for {user_id}")
            return similar_user_ids[:limit]
            
        except Exception as e:
            logger.error(f"Failed to find similar users: {e}")
            return []

    async def get_user_behavior_summary(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get comprehensive user behavior summary"""
        try:
            result = self.client.collections.get("UserBehavior").query.fetch_objects(
                where={"path": ["userId"], "operator": "Equal", "valueString": user_id}
            )
            
            if not result.objects:
                return None
            
            behavior = result.objects[0].properties
            return {
                "user_id": behavior["userId"],
                "search_history": behavior.get("searchHistory", []),
                "last_activity": behavior.get("lastActivity"),
                "session_embedding_dim": len(behavior.get("sessionEmbedding", [])),
                "interest_embedding_dim": len(behavior.get("interestEmbedding", [])),
                "created_at": behavior.get("createdAt"),
                "updated_at": behavior.get("updatedAt")
            }
            
        except Exception as e:
            logger.error(f"Failed to get user behavior summary: {e}")
            return None
    
    async def search_similar_portfolios(
        self,
        target_embedding: List[float],
        risk_tolerance: Optional[str] = None,
        investment_goals: Optional[List[str]] = None,
        certainty_threshold: float = 0.8,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        """Find similar user portfolios for strategy recommendations"""
        try:
            collection = self.client.collections.get("UserPortfolio")
            
            # For now, use simple fetch and filter in Python
            # This will be replaced with proper Weaviate v4 vector search when configured
            results = collection.query.fetch_objects(
                limit=100,  # Fetch more to filter
                return_properties=["userId", "riskTolerance", "holdings", "investmentGoals"]
            )
            
            # Apply filters in Python
            filtered_results = []
            for obj in results.objects:
                # Check risk tolerance filter
                if risk_tolerance and obj.properties.get("riskTolerance") != risk_tolerance:
                    continue
                
                # Check investment goals filter
                if investment_goals:
                    obj_goals = obj.properties.get("investmentGoals", [])
                    if not any(goal in obj_goals for goal in investment_goals):
                        continue
                
                # For now, include all results that pass filters
                # Vector similarity will be implemented when vector search is configured
                filtered_results.append(obj)
                
                # Limit results
                if len(filtered_results) >= limit:
                    break
            
            # Format results
            formatted_results = []
            for obj in filtered_results:
                formatted_results.append({
                    "id": obj.uuid,
                    "userId": obj.properties.get("userId"),
                    "riskTolerance": obj.properties.get("riskTolerance"),
                    "holdings": obj.properties.get("holdings"),
                    "investmentGoals": obj.properties.get("investmentGoals")
                })
            
            return formatted_results
            
        except Exception as e:
            logger.error(f"Failed to search similar portfolios: {e}")
            raise
    
    async def link_news_to_companies(
        self,
        news_id: str,
        company_relationships: List[Dict[str, Any]]
    ) -> bool:
        """Link news articles to companies with relevance scores"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # Update the news article with company relationships
            collection.data.update(
                uuid=news_id,
                properties={
                    "relatedCompanies": company_relationships
                }
            )
            
            logger.info(f"Linked news {news_id} to {len(company_relationships)} companies")
            return True
            
        except Exception as e:
            logger.error(f"Failed to link news to companies: {e}")
            return False
    
    async def link_concept_to_sectors(
        self,
        concept_id: str,
        sector_relationships: List[Dict[str, Any]]
    ) -> bool:
        """Link financial concepts to relevant sectors"""
        try:
            collection = self.client.collections.get("FinancialConcept")
            
            # Update the concept with sector relationships
            collection.data.update(
                uuid=concept_id,
                properties={
                    "relevantSectors": sector_relationships
                }
            )
            
            logger.info(f"Linked concept {concept_id} to {len(sector_relationships)} sectors")
            return True
            
        except Exception as e:
            logger.error(f"Failed to link concept to sectors: {e}")
            return False
    
    async def get_related_entities(
        self,
        collection_name: str,
        entity_id: str,
        relationship_type: str
    ) -> List[Dict[str, Any]]:
        """Get related entities across collections"""
        try:
            collection = self.client.collections.get(collection_name)
            
            # Get the entity with its relationships
            results = collection.query.fetch_objects(
                limit=1,
                return_properties=["*"]
            ).with_where(
                Filter.by_property("id").equal(entity_id)
            ).do()
            
            if not results.objects:
                return []
            
            entity = results.objects[0]
            relationships = entity.properties.get(relationship_type, [])
            
            # For now, return the relationships as-is
            # In a full implementation, you'd fetch the actual related entities
            return relationships
            
        except Exception as e:
            logger.error(f"Failed to get related entities: {e}")
            return []
    
    async def get_collection_info(self, collection_name: str) -> Dict[str, Any]:
        """Get information about a collection"""
        if not self.is_available or not self.client:
            return {
                "name": collection_name,
                "description": "Collection not available - Weaviate service is degraded",
                "properties": [],
                "vectorizer": "none",
                "vector_index_config": {},
                "status": "degraded"
            }
        
        try:
            collection = self.client.collections.get(collection_name)
            info = collection.config.get()
            return {
                "name": info.name,
                "description": info.description,
                "properties": [prop.name for prop in info.properties],
                "vectorizer": info.vectorizer,
                "vector_index_config": info.vector_index_config,
                "status": "healthy"
            }
        except Exception as e:
            logger.error(f"Failed to get collection info: {e}")
            return {
                "name": collection_name,
                "description": f"Error accessing collection: {str(e)}",
                "properties": [],
                "vectorizer": "none",
                "vector_index_config": {},
                "status": "error"
            }
    
    async def delete_document(self, collection_name: str, document_id: str) -> bool:
        """Delete a document from a collection"""
        try:
            collection = self.client.collections.get(collection_name)
            collection.data.delete_by_id(document_id)
            logger.info(f"Document {document_id} deleted from {collection_name}")
            return True
        except Exception as e:
            logger.error(f"Failed to delete document: {e}")
            raise
    
    async def insert_market_news_batch(self, articles: List[Dict[str, Any]]) -> int:
        """Insert multiple market news articles in batch"""
        if not articles:
            return 0
        
        try:
            collection = self.client.collections.get("MarketNews")
            success_count = 0
            
            for article in articles:
                try:
                    # Insert article data
                    collection.data.insert(properties=article)
                    success_count += 1
                except Exception as e:
                    logger.warning(f"Failed to insert article: {e}")
                    continue
            
            logger.info(f"Successfully inserted {success_count}/{len(articles)} articles to MarketNews collection")
            return success_count
            
        except Exception as e:
            logger.error(f"Batch insertion failed: {e}")
            return 0
    
    async def get_collection_stats(self, collection_name: str) -> Dict[str, Any]:
        """Get statistics for a specific collection"""
        if not self.is_available or not self.client:
            return {
                "collection_name": collection_name,
                "total_objects": 0,
                "vectorizer": "none",
                "properties": [],
                "status": "degraded",
                "message": "Weaviate service is not available"
            }
        
        try:
            collection = self.client.collections.get(collection_name)
            
            # Get collection info - handle different config access patterns
            try:
                collection_info = collection.config.get()
            except AttributeError:
                # Fallback for different Weaviate client versions
                collection_info = collection.config
            
            # Get object count - simplified approach
            try:
                # Try to get a sample of objects to estimate count
                response = collection.query.fetch_objects(limit=1)
                # For now, return a placeholder - in production you'd want a proper count query
                total_objects = 0  # Placeholder for actual count
            except Exception as e:
                logger.warning(f"Could not get object count for {collection_name}: {e}")
                total_objects = 0
            
            # Safely extract properties
            properties = []
            try:
                if hasattr(collection_info, 'properties'):
                    properties = [prop.name for prop in collection_info.properties]
                elif isinstance(collection_info, dict) and 'properties' in collection_info:
                    properties = [prop.get('name', 'unknown') for prop in collection_info['properties']]
            except Exception as e:
                logger.warning(f"Could not extract properties: {e}")
            
            return {
                "collection_name": collection_name,
                "total_objects": total_objects,
                "vectorizer": getattr(collection_info, 'vectorizer', 'unknown') if hasattr(collection_info, 'vectorizer') else 'unknown',
                "properties": properties
            }
            
        except Exception as e:
            logger.error(f"Failed to get collection stats for {collection_name}: {e}")
            return {
                "collection_name": collection_name,
                "total_objects": 0,
                "error": str(e)
            }
    
    async def close(self):
        """Close the Weaviate connection"""
        if self.client:
            self.client.close()
            logger.info("Weaviate connection closed")
    
    async def __aenter__(self):
        """Async context manager entry"""
        return self.client
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        await self.close()

    async def update_news_metadata(self, article_id: str, metadata: Dict[str, Any]) -> bool:
        """Update metadata for a news article"""
        try:
            collection = self.client.collections.get("MarketNews")
            
            # Update the article with new metadata
            collection.data.update(
                uuid=article_id,
                properties=metadata
            )
            
            logger.info(f"Updated metadata for article: {article_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update news metadata: {e}")
            raise
