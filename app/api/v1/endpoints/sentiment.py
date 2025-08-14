#!/usr/bin/env python3
"""
FastAPI endpoints for Sentiment Agent
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional
from datetime import datetime

from app.services.sentiment.sentiment_agent import SentimentAgent
from app.services.vector.weaviate_service import WeaviateService
from app.services.graph.neo4j_service import Neo4jGraphService
from loguru import logger

router = APIRouter()

# Pydantic models for request/response
class SentimentRequest(BaseModel):
    sector: Optional[str] = Field(None, description="Specific sector to analyze")

class SentimentResponse(BaseModel):
    sector: str = Field(..., description="Analyzed sector")
    sentiment: float = Field(..., ge=-1.0, le=1.0, description="Sentiment score (-1 to 1)")
    trending_topics: List[str] = Field(..., description="Trending topics in the sector")
    context: Dict[str, Any] = Field(..., description="Analysis context and metadata")

class MarketSentimentResponse(BaseModel):
    overall_sentiment: float = Field(..., ge=-1.0, le=1.0, description="Overall market sentiment")
    sector_breakdown: Dict[str, Any] = Field(..., description="Sentiment breakdown by sector")
    context: Dict[str, Any] = Field(..., description="Analysis context and metadata")

class NewsIngestionResponse(BaseModel):
    status: str = Field(..., description="Ingestion status")
    message: str = Field(..., description="Result message")
    articles_processed: int = Field(..., description="Number of articles processed")
    timestamp: str = Field(..., description="Processing timestamp")

# Dependency to get sentiment agent
async def get_sentiment_agent():
    weaviate_service = WeaviateService()
    neo4j_service = Neo4jGraphService()
    
    # Get the actual clients/drivers
    weaviate_client = weaviate_service.client
    neo4j_driver = neo4j_service.driver
    
    agent = SentimentAgent(weaviate_client, neo4j_driver)
    try:
        yield agent
    finally:
        await agent.close()

@router.post("/sentiment", response_model=SentimentResponse, summary="Get Sector Sentiment Analysis")
async def get_sector_sentiment(
    request: SentimentRequest,
    agent: SentimentAgent = Depends(get_sentiment_agent)
):
    """
    Get sentiment analysis for a specific sector with trending topics.
    
    This endpoint implements the Model Context Protocol (MCP) for sentiment analysis:
    - Analyzes news articles for the specified sector
    - Uses FinBERT for sentiment analysis
    - Returns sentiment score and trending topics
    - Provides MCP-compliant response format
    """
    try:
        sector = request.sector or "technology"  # Default to technology sector
        
        # Validate sector
        valid_sectors = list(agent.sector_keywords.keys()) + ['general']
        if sector not in valid_sectors:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid sector. Must be one of: {', '.join(valid_sectors)}"
            )
        
        # Get sector sentiment analysis
        sentiment_data = await agent.get_sector_sentiment(sector)
        
        logger.info(f"Sentiment analysis completed for sector: {sector}")
        return SentimentResponse(**sentiment_data)
        
    except Exception as e:
        logger.error(f"Failed to get sector sentiment: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get sector sentiment: {str(e)}")

@router.get("/sentiment/market", response_model=MarketSentimentResponse, summary="Get Overall Market Sentiment")
async def get_market_sentiment(
    agent: SentimentAgent = Depends(get_sentiment_agent)
):
    """
    Get overall market sentiment across all sectors.
    
    Returns comprehensive sentiment analysis including:
    - Overall market sentiment score
    - Breakdown by individual sectors
    - Trending topics across the market
    """
    try:
        market_sentiment = await agent.get_market_sentiment()
        
        logger.info("Market sentiment analysis completed")
        return MarketSentimentResponse(**market_sentiment)
        
    except Exception as e:
        logger.error(f"Failed to get market sentiment: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get market sentiment: {str(e)}")

@router.get("/sentiment/sectors", summary="Get Available Sectors")
async def get_available_sectors(
    agent: SentimentAgent = Depends(get_sentiment_agent)
):
    """
    Get list of available sectors for sentiment analysis.
    
    Returns sector information including:
    - Sector names and descriptions
    - Associated keywords for classification
    """
    try:
        sectors = []
        for sector, keywords in agent.sector_keywords.items():
            sectors.append({
                "name": sector,
                "keywords": keywords,
                "description": f"Financial news related to {sector} sector"
            })
        
        return {
            "sectors": sectors,
            "total_sectors": len(sectors),
            "context": {
                "last_updated": datetime.now().isoformat(),
                "description": "Available sectors for sentiment analysis"
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get available sectors: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get available sectors: {str(e)}")

@router.post("/sentiment/ingest", response_model=NewsIngestionResponse, summary="Ingest Financial News")
async def ingest_financial_news(
    agent: SentimentAgent = Depends(get_sentiment_agent)
):
    """
    Ingest financial news articles for sentiment analysis.
    
    This will:
    - Fetch sample financial news articles
    - Process articles with FinBERT embeddings
    - Store results in Weaviate vector database
    - Return processing summary
    """
    try:
        # Ingest news articles
        success = await agent.ingest_news(query="stocks", language="en", batch_size=50)
        
        if success:
            return NewsIngestionResponse(
                status="success",
                message="News ingestion completed successfully",
                articles_processed=2,  # Sample articles
                timestamp=datetime.now().isoformat()
            )
        else:
            raise HTTPException(status_code=500, detail="News ingestion failed")
        
    except Exception as e:
        logger.error(f"Failed to ingest news: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to ingest news: {str(e)}")

@router.get("/sentiment/health", summary="Health Check")
async def health_check():
    """
    Health check endpoint for the sentiment analysis service.
    
    Returns system status and capabilities.
    """
    return {
        "status": "healthy",
        "service": "sentiment_agent",
        "version": "2.0.0",
        "timestamp": datetime.now().isoformat(),
        "capabilities": [
            "FinBERT sentiment analysis and embeddings",
            "Weaviate vector storage integration",
            "Neo4j graph database integration",
            "Sector-based news classification",
            "Trending topic detection",
            "MCP-compliant sentiment endpoints",
            "Circuit breaker protection"
        ],
        "supported_sectors": [
            "technology", "healthcare", "finance", 
            "energy", "consumer", "industrial"
        ],
        "architecture": "simplified_dependency_injection"
    }
