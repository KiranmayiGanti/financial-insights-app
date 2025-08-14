#!/usr/bin/env python3
"""
NewsAPI.org Data Source Service
Provides access to news articles and media content from various sources
"""

import logging
import asyncio
import aiohttp
from typing import List, Dict, Any, Optional, Union
from datetime import datetime, date, timedelta
from app.core.config import settings

logger = logging.getLogger(__name__)

class NewsAPIService:
    """NewsAPI.org news and media data service"""
    
    def __init__(self):
        """Initialize NewsAPI service with API key"""
        self.api_key = settings.NEWSAPI_KEY
        self.base_url = settings.NEWSAPI_BASE_URL
        self.session = None
        
    async def _get_session(self):
        """Get or create aiohttp session"""
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=30),
                headers={
                    "User-Agent": "FinancialInsightsApp/1.0",
                    "Accept": "application/json"
                }
            )
        return self.session
    
    async def close(self):
        """Close the service session"""
        if self.session and not self.session.closed:
            await self.session.close()
    
    async def _make_request(self, endpoint: str, params: Dict[str, Any] = None) -> Optional[Dict[str, Any]]:
        """Make HTTP request to NewsAPI"""
        try:
            session = await self._get_session()
            
            # Add API key to params
            if params is None:
                params = {}
            params["apiKey"] = self.api_key
            
            url = f"{self.base_url}{endpoint}"
            
            async with session.get(url, params=params) as response:
                if response.status == 200:
                    data = await response.json()
                    return data
                elif response.status == 429:
                    logger.warning("Rate limit exceeded, waiting before retry...")
                    await asyncio.sleep(1)
                    return await self._make_request(endpoint, params)
                else:
                    logger.error(f"API request failed: {response.status} - {await response.text()}")
                    return None
                    
        except Exception as e:
            logger.error(f"Request failed: {e}")
            return None
    
    # News Search Endpoints
    async def get_everything(self, q: str = None, q_in_title: str = None, sources: List[str] = None, 
                           domains: List[str] = None, exclude_domains: List[str] = None, 
                           from_date: str = None, to_date: str = None, language: str = "en", 
                           sort_by: str = "publishedAt", page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get news articles from all sources"""
        endpoint = "/everything"
        params = {
            "language": language,
            "sortBy": sort_by,
            "pageSize": page_size,
            "page": page
        }
        
        if q:
            params["q"] = q
        if q_in_title:
            params["qInTitle"] = q_in_title
        if sources:
            params["sources"] = ",".join(sources)
        if domains:
            params["domains"] = ",".join(domains)
        if exclude_domains:
            params["excludeDomains"] = ",".join(exclude_domains)
        if from_date:
            params["from"] = from_date
        if to_date:
            params["to"] = to_date
            
        return await self._make_request(endpoint, params)
    
    async def get_top_headlines(self, country: str = None, category: str = None, sources: List[str] = None,
                               q: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get top headlines from news sources"""
        endpoint = "/top-headlines"
        params = {
            "pageSize": page_size,
            "page": page
        }
        
        if country:
            params["country"] = country
        if category:
            params["category"] = category
        if sources:
            params["sources"] = ",".join(sources)
        if q:
            params["q"] = q
            
        return await self._make_request(endpoint, params)
    
    async def get_top_headlines_by_country(self, country: str, category: str = None, 
                                         q: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get top headlines for a specific country"""
        return await self.get_top_headlines(country=country, category=category, q=q, page_size=page_size, page=page)
    
    async def get_top_headlines_by_category(self, category: str, country: str = None,
                                          q: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get top headlines for a specific category"""
        return await self.get_top_headlines(country=country, category=category, q=q, page_size=page_size, page=page)
    
    # Source Information
    async def get_sources(self, category: str = None, language: str = None, country: str = None) -> Optional[Dict[str, Any]]:
        """Get available news sources"""
        endpoint = "/sources"
        params = {}
        
        if category:
            params["category"] = category
        if language:
            params["language"] = language
        if country:
            params["country"] = country
            
        return await self._make_request(endpoint, params)
    
    async def get_sources_by_category(self, category: str) -> Optional[Dict[str, Any]]:
        """Get news sources by category"""
        return await self.get_sources(category=category)
    
    async def get_sources_by_language(self, language: str) -> Optional[Dict[str, Any]]:
        """Get news sources by language"""
        return await self.get_sources(language=language)
    
    async def get_sources_by_country(self, country: str) -> Optional[Dict[str, Any]]:
        """Get news sources by country"""
        return await self.get_sources(country=country)
    
    # Financial News Specific
    async def get_financial_news(self, q: str = None, from_date: str = None, to_date: str = None,
                                page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get financial news articles"""
        return await self.get_everything(
            q=q or "finance OR business OR economy OR stock market OR trading",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="relevancy"
        )
    
    async def get_company_news(self, company: str, from_date: str = None, to_date: str = None,
                              page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get news about a specific company"""
        return await self.get_everything(
            q=company,
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="relevancy"
        )
    
    async def get_market_news(self, from_date: str = None, to_date: str = None,
                            page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get market-related news"""
        return await self.get_everything(
            q="stock market OR trading OR investment OR portfolio",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    async def get_crypto_news(self, from_date: str = None, to_date: str = None,
                             page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get cryptocurrency news"""
        return await self.get_everything(
            q="cryptocurrency OR bitcoin OR ethereum OR blockchain",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    # Sector-Specific News
    async def get_tech_news(self, from_date: str = None, to_date: str = None,
                           page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get technology news"""
        return await self.get_everything(
            q="technology OR tech OR software OR AI OR artificial intelligence",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    async def get_healthcare_news(self, from_date: str = None, to_date: str = None,
                                 page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get healthcare news"""
        return await self.get_everything(
            q="healthcare OR health OR medical OR pharmaceutical",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    async def get_energy_news(self, from_date: str = None, to_date: str = None,
                             page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get energy sector news"""
        return await self.get_everything(
            q="energy OR oil OR gas OR renewable OR solar OR wind",
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    # Regional News
    async def get_us_news(self, category: str = None, q: str = None,
                         page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get US news headlines"""
        return await self.get_top_headlines(
            country="us",
            category=category,
            q=q,
            page_size=page_size,
            page=page
        )
    
    async def get_uk_news(self, category: str = None, q: str = None,
                         page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get UK news headlines"""
        return await self.get_top_headlines(
            country="gb",
            category=category,
            q=q,
            page_size=page_size,
            page=page
        )
    
    async def get_eu_news(self, category: str = None, q: str = None,
                         page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get European news headlines"""
        return await self.get_top_headlines(
            country="eu",
            category=category,
            q=q,
            page_size=page_size,
            page=page
        )
    
    # Category-Specific Headlines
    async def get_business_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get business headlines"""
        return await self.get_top_headlines(
            category="business",
            country=country,
            page_size=page_size,
            page=page
        )
    
    async def get_technology_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get technology headlines"""
        return await self.get_top_headlines(
            category="technology",
            country=country,
            page_size=page_size,
            page=page
        )
    
    async def get_sports_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get sports headlines"""
        return await self.get_top_headlines(
            category="sports",
            country=country,
            page_size=page_size,
            page=page
        )
    
    async def get_entertainment_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get entertainment headlines"""
        return await self.get_top_headlines(
            category="entertainment",
            country=country,
            page_size=page_size,
            page=page
        )
    
    async def get_science_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get science headlines"""
        return await self.get_top_headlines(
            category="science",
            country=country,
            page_size=page_size,
            page=page
        )
    
    async def get_health_headlines(self, country: str = None, page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get health headlines"""
        return await self.get_top_headlines(
            category="health",
            country=country,
            page_size=page_size,
            page=page
        )
    
    # Advanced Search
    async def search_by_keywords(self, keywords: List[str], from_date: str = None, to_date: str = None,
                               page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Search news by multiple keywords"""
        query = " OR ".join(keywords)
        return await self.get_everything(
            q=query,
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="relevancy"
        )
    
    async def search_by_phrase(self, phrase: str, from_date: str = None, to_date: str = None,
                              page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Search news by exact phrase"""
        return await self.get_everything(
            q=f'"{phrase}"',
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="relevancy"
        )
    
    async def search_by_source(self, source: str, q: str = None, from_date: str = None, to_date: str = None,
                              page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Search news from a specific source"""
        return await self.get_everything(
            q=q,
            sources=[source],
            from_date=from_date,
            to_date=to_date,
            page_size=page_size,
            page=page,
            sort_by="publishedAt"
        )
    
    # Bulk Operations
    async def get_multiple_company_news(self, companies: List[str], from_date: str = None, to_date: str = None,
                                       page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get news for multiple companies"""
        results = {}
        tasks = []
        
        for company in companies:
            task = self.get_company_news(company, from_date, to_date, page_size, page)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            company = companies[i]
            if isinstance(response, Exception):
                results[company] = {"error": str(response)}
            else:
                results[company] = response
        
        return results
    
    async def get_multiple_category_headlines(self, categories: List[str], country: str = None,
                                           page_size: int = 20, page: int = 1) -> Optional[Dict[str, Any]]:
        """Get headlines for multiple categories"""
        results = {}
        tasks = []
        
        for category in categories:
            task = self.get_top_headlines(category=category, country=country, page_size=page_size, page=page)
            tasks.append(task)
        
        responses = await asyncio.gather(*tasks, return_exceptions=True)
        
        for i, response in enumerate(responses):
            category = categories[i]
            if isinstance(response, Exception):
                results[category] = {"error": str(response)}
            else:
                results[category] = response
        
        return results
    
    # Utility Methods
    def format_date(self, date_obj: Union[date, datetime, str]) -> str:
        """Format date for NewsAPI (YYYY-MM-DD)"""
        if isinstance(date_obj, str):
            return date_obj
        elif isinstance(date_obj, datetime):
            return date_obj.strftime("%Y-%m-%d")
        elif isinstance(date_obj, date):
            return date_obj.strftime("%Y-%m-%d")
        else:
            raise ValueError("Invalid date format")
    
    def get_recent_dates(self, days: int = 7) -> List[str]:
        """Get list of recent dates for news search"""
        dates = []
        current_date = datetime.now()
        
        for i in range(days):
            check_date = current_date - timedelta(days=i)
            dates.append(self.format_date(check_date))
        
        return dates
    
    def parse_article_date(self, date_str: str) -> datetime:
        """Parse article date string to datetime object"""
        try:
            # NewsAPI uses ISO 8601 format: 2025-08-14T10:30:00Z
            return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        except ValueError:
            try:
                # Fallback to standard format
                return datetime.strptime(date_str, "%Y-%m-%dT%H:%M:%SZ")
            except ValueError:
                logger.error(f"Could not parse date: {date_str}")
                return datetime.now()
    
    def extract_keywords(self, text: str, max_keywords: int = 10) -> List[str]:
        """Extract keywords from text (basic implementation)"""
        if not text:
            return []
        
        # Simple keyword extraction (can be enhanced with NLP)
        words = text.lower().split()
        # Remove common stop words
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'}
        keywords = [word for word in words if word not in stop_words and len(word) > 3]
        
        # Return most common keywords
        from collections import Counter
        return [word for word, count in Counter(keywords).most_common(max_keywords)]
    
    def calculate_sentiment_score(self, title: str, description: str = None) -> float:
        """Calculate basic sentiment score (can be enhanced with NLP)"""
        if not title:
            return 0.0
        
        text = title.lower()
        if description:
            text += " " + description.lower()
        
        # Simple sentiment analysis (can be enhanced)
        positive_words = {'good', 'great', 'excellent', 'positive', 'up', 'gain', 'profit', 'success', 'growth'}
        negative_words = {'bad', 'terrible', 'negative', 'down', 'loss', 'decline', 'failure', 'crash', 'drop'}
        
        positive_count = sum(1 for word in positive_words if word in text)
        negative_count = sum(1 for word in negative_words if word in text)
        
        if positive_count == 0 and negative_count == 0:
            return 0.0
        
        return (positive_count - negative_count) / (positive_count + negative_count)
    
    async def test_connection(self) -> bool:
        """Test API connection"""
        try:
            result = await self.get_top_headlines(country="us", page_size=1)
            return result is not None and "articles" in result
        except Exception as e:
            logger.error(f"Connection test failed: {e}")
            return False
    
    def __enter__(self):
        return self
    
    async def __aenter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.session and not self.session.closed:
            asyncio.create_task(self.close())
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.close()
