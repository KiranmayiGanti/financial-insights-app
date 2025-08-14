#!/usr/bin/env python3
"""
Sentiment Agent - Simplified NLP-powered financial sentiment analysis
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import numpy as np
from transformers import pipeline
from loguru import logger

from app.core.robustness_toolkit import circuit_breaker

class SentimentAgent:
    """Simplified NLP-powered financial sentiment analysis agent"""
    
    def __init__(self, weaviate_client, neo4j_driver):
        self.wv = weaviate_client
        self.neo4j = neo4j_driver
        self.model = pipeline("text-classification", model="yiyanghkust/finbert-tone")
        
        # Sector mapping for classification
        self.sector_keywords = {
            'technology': ['AI', 'software', 'chip', 'digital', 'tech', 'innovation'],
            'healthcare': ['pharma', 'biotech', 'medical', 'health', 'drug', 'treatment'],
            'finance': ['banking', 'fintech', 'investment', 'trading', 'crypto', 'blockchain'],
            'energy': ['oil', 'gas', 'renewable', 'solar', 'wind', 'fossil'],
            'consumer': ['retail', 'ecommerce', 'consumer', 'brand', 'shopping'],
            'industrial': ['manufacturing', 'automotive', 'aerospace', 'construction', 'machinery']
        }
    
    def _detect_sectors(self, content: str) -> List[str]:
        """Detect sectors from article content"""
        try:
            content_lower = content.lower()
            detected_sectors = []
            
            for sector, keywords in self.sector_keywords.items():
                if any(keyword.lower() in content_lower for keyword in keywords):
                    detected_sectors.append(sector)
            
            return detected_sectors if detected_sectors else ['general']
            
        except Exception as e:
            logger.warning(f"Failed to detect sectors: {e}")
            return ['general']
    
    def _extract_topics(self, news_articles: List[Dict]) -> List[str]:
        """Extract trending topics from news articles"""
        try:
            # Simple topic extraction based on common terms
            all_content = " ".join([article.get('content', '') for article in news_articles])
            
            # Extract common financial terms (simplified approach)
            common_terms = [
                'AI', 'blockchain', 'crypto', 'fintech', 'renewable', 
                'pharma', 'biotech', 'ecommerce', 'manufacturing'
            ]
            
            trending_topics = []
            for term in common_terms:
                if term.lower() in all_content.lower():
                    trending_topics.append(term)
            
            return trending_topics[:5]  # Top 5 topics
            
        except Exception as e:
            logger.warning(f"Failed to extract topics: {e}")
            return []
    
    @circuit_breaker(failure_threshold=3)
    async def ingest_news(self, query: str = "stocks", language: str = "en", batch_size: int = 50):
        """Batch ingestion of financial news"""
        try:
            # Simulate news API call (replace with actual NewsAPI integration)
            # For now, we'll create sample articles
            sample_articles = [
                {
                    "content": "AI technology is revolutionizing financial services and trading algorithms",
                    "title": "AI Revolution in Fintech",
                    "published_at": datetime.now().isoformat()
                },
                {
                    "content": "Blockchain technology transforms cross-border payments and settlements",
                    "title": "Blockchain in Banking",
                    "published_at": datetime.now().isoformat()
                }
            ]
            
            logger.info(f"Processing {len(sample_articles)} articles for ingestion")
            
            # Process articles with FinBERT
            with self.wv.batch(batch_size=batch_size) as batch:
                for article in sample_articles:
                    try:
                        # Generate embedding using FinBERT
                        embedding = self.model(article["content"])[0]
                        
                        # Detect sectors
                        sectors = self._detect_sectors(article["content"])
                        
                        # Add to batch
                        batch.add_data_object(
                            data_object={
                                "content": article["content"],
                                "title": article.get("title", ""),
                                "sectors": sectors,
                                "published_at": article.get("published_at", ""),
                                "processed_at": datetime.now().isoformat()
                            },
                            class_name="FinancialNews",
                            vector=embedding
                        )
                        
                    except Exception as e:
                        logger.warning(f"Failed to process article: {e}")
                        continue
            
            logger.info("News ingestion completed successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to ingest news: {e}")
            raise
    
    async def get_sector_sentiment(self, sector: str) -> Dict[str, Any]:
        """MCP-compliant endpoint for sector sentiment analysis"""
        try:
            # Weaviate vector search for sector news
            sector_news = self.wv.query.get(
                "FinancialNews", ["content", "sectors", "sentiment_score"]
            ).with_where({
                "path": ["sectors"],
                "operator": "ContainsAny",
                "valueString": [sector]
            }).with_limit(100).do()
            
            if not sector_news or 'data' not in sector_news:
                return {
                    "sector": sector,
                    "sentiment": 0.0,
                    "trending_topics": [],
                    "context": {
                        "last_updated": datetime.now().isoformat(),
                        "articles_found": 0
                    }
                }
            
            # Extract news data
            news_data = sector_news['data']['Get']['FinancialNews']
            
            # Calculate sentiment (simplified - using content analysis)
            sentiment_scores = []
            for news in news_data:
                # Simple sentiment scoring based on positive/negative keywords
                content = news.get('content', '').lower()
                positive_words = ['growth', 'profit', 'success', 'innovation', 'positive']
                negative_words = ['loss', 'decline', 'risk', 'negative', 'concern']
                
                positive_count = sum(1 for word in positive_words if word in content)
                negative_count = sum(1 for word in negative_words if word in content)
                
                if positive_count > negative_count:
                    sentiment_scores.append(0.5)
                elif negative_count > positive_count:
                    sentiment_scores.append(-0.5)
                else:
                    sentiment_scores.append(0.0)
            
            # Calculate average sentiment
            avg_sentiment = np.mean(sentiment_scores) if sentiment_scores else 0.0
            
            # Neo4j for sector metadata
            sector_description = "Financial sector analysis"
            try:
                sector_data = self.neo4j.execute_query("""
                    MATCH (s:Sector {name: $sector})
                    RETURN s.description as description
                """, sector=sector)
                
                if sector_data and len(sector_data) > 0:
                    sector_description = sector_data[0].get('description', 'Financial sector analysis')
                    
            except Exception as e:
                logger.warning(f"Failed to get Neo4j sector data: {e}")
            
            # Extract trending topics
            trending_topics = self._extract_topics(news_data)
            
            # MCP-compliant response
            return {
                "sector": sector,
                "sentiment": round(avg_sentiment, 3),
                "trending_topics": trending_topics,
                "context": {
                    "last_updated": datetime.now().isoformat(),
                    "sector_description": sector_description,
                    "articles_analyzed": len(news_data)
                }
            }
            
        except Exception as e:
            logger.error(f"Failed to get sector sentiment: {e}")
            raise
    
    async def get_market_sentiment(self) -> Dict[str, Any]:
        """Get overall market sentiment across all sectors"""
        try:
            sectors = list(self.sector_keywords.keys())
            sector_sentiments = {}
            
            for sector in sectors:
                try:
                    sentiment_data = await self.get_sector_sentiment(sector)
                    sector_sentiments[sector] = sentiment_data
                except Exception as e:
                    logger.warning(f"Failed to analyze sector {sector}: {e}")
                    continue
            
            if not sector_sentiments:
                return {
                    "overall_sentiment": 0.0,
                    "sector_breakdown": {},
                    "context": {"last_updated": datetime.now().isoformat()}
                }
            
            # Calculate overall sentiment
            all_sentiments = [data['sentiment'] for data in sector_sentiments.values()]
            overall_sentiment = np.mean(all_sentiments)
            
            return {
                "overall_sentiment": round(overall_sentiment, 3),
                "sector_breakdown": sector_sentiments,
                "context": {
                    "last_updated": datetime.now().isoformat(),
                    "sectors_analyzed": len(sector_sentiments)
                }
            }
            
        except Exception as e:
            logger.error(f"Failed to get market sentiment: {e}")
            raise
    
    async def close(self):
        """Close connections"""
        try:
            if hasattr(self.wv, 'close'):
                await self.wv.close()
            if hasattr(self.neo4j, 'close'):
                self.neo4j.close()
        except Exception as e:
            logger.warning(f"Error closing connections: {e}")
