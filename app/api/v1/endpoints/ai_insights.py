from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Dict, Any, Optional
from app.models.user import User
from app.core.security import get_current_user
from app.services.ai.openai_service import OpenAIService
from app.services.data_sources.polygon_service import PolygonService
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize services
openai_service = OpenAIService()
polygon_service = PolygonService()

@router.get("/")
async def get_ai_insights_root():
    """Get AI insights endpoint information"""
    return {
        "message": "AI Insights API Endpoint",
        "available_routes": [
            "/financial-analysis/{symbol} - AI financial analysis",
            "/sentiment-analysis/{symbol} - Market sentiment analysis",
            "/risk-assessment/{symbol} - Risk assessment",
            "/portfolio-insights - Portfolio insights"
        ],
        "example": "/api/v1/ai/financial-analysis/AAPL"
    }

@router.get("/financial-analysis/{symbol}")
async def get_ai_financial_analysis(
    symbol: str,
    data_source: str = Query("polygon", description="Data source: polygon"),
    current_user: User = Depends(get_current_user)
):
    """Get AI-powered financial analysis for a stock symbol"""
    try:
        # Fetch market data
        if data_source.lower() == "polygon":
            market_data = await polygon_service.get_real_time_price(symbol)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data source. Use 'polygon'"
            )
        
        if not market_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Market data not found for {symbol}"
            )
        
        # Generate AI insight
        ai_insight = await openai_service.generate_financial_insight(
            symbol=symbol,
            market_data=market_data,
            context=f"User {current_user.email} requested analysis for {symbol}"
        )
        
        if not ai_insight:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate AI insight"
            )
        
        return {
            "symbol": symbol,
            "market_data": market_data,
            "ai_analysis": ai_insight,
            "data_source": data_source
        }
        
    except Exception as e:
        logger.error(f"Error generating AI financial analysis: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error generating AI financial analysis"
        )

@router.get("/sentiment-analysis/{symbol}")
async def get_market_sentiment_analysis(
    symbol: str,
    limit: int = Query(10, ge=1, le=20, description="Number of news articles to analyze"),
    current_user: User = Depends(get_current_user)
):
    """Get AI-powered market sentiment analysis from news articles"""
    try:
        # Fetch news articles from Polygon only
        news_polygon = await polygon_service.get_news(symbol, limit)
        
        # Use only Polygon news
        all_news = []
        if news_polygon:
            all_news.extend(news_polygon)
        
        if not all_news:
            return {
                "symbol": symbol,
                "message": "No news articles found for sentiment analysis",
                "sentiment_analysis": None
            }
        
        # Generate AI sentiment analysis
        sentiment_analysis = await openai_service.analyze_market_sentiment(
            news_articles=all_news,
            symbol=symbol
        )
        
        if not sentiment_analysis:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate sentiment analysis"
            )
        
        return {
            "symbol": symbol,
            "news_articles": all_news,
            "sentiment_analysis": sentiment_analysis
        }
        
    except Exception as e:
        logger.error(f"Error generating sentiment analysis: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error generating sentiment analysis"
        )

@router.post("/investment-recommendations")
async def get_investment_recommendations(
    portfolio_data: Dict[str, Any],
    risk_profile: str = Query("moderate", description="Risk profile: conservative, moderate, aggressive"),
    current_user: User = Depends(get_current_user)
):
    """Get AI-powered investment recommendations based on portfolio data"""
    try:
        # Generate AI investment recommendations
        recommendations = await openai_service.generate_investment_recommendations(
            portfolio_data=portfolio_data,
            risk_profile=risk_profile
        )
        
        if not recommendations:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate investment recommendations"
            )
        
        return {
            "user_id": current_user.id,
            "risk_profile": risk_profile,
            "recommendations": recommendations
        }
        
    except Exception as e:
        logger.error(f"Error generating investment recommendations: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error generating investment recommendations"
        )

@router.get("/test-connection")
async def test_openai_connection(current_user: User = Depends(get_current_user)):
    """Test OpenAI API connection"""
    try:
        is_connected = await openai_service.test_connection()
        
        return {
            "status": "connected" if is_connected else "disconnected",
            "model": openai_service.model,
            "api_key_configured": bool(openai_service.api_key),
            "user": current_user.email
        }
        
    except Exception as e:
        logger.error(f"Error testing OpenAI connection: {e}")
        return {
            "status": "error",
            "error": str(e),
            "model": openai_service.model,
            "api_key_configured": bool(openai_service.api_key)
        }

@router.get("/models")
async def get_available_models(current_user: User = Depends(get_current_user)):
    """Get available OpenAI models and current configuration"""
    return {
        "current_model": openai_service.model,
        "max_tokens": openai_service.max_tokens,
        "temperature": openai_service.temperature,
        "api_key_configured": bool(openai_service.api_key),
        "available_models": [
            "gpt-3.5-turbo",
            "gpt-3.5-turbo-16k",
            "gpt-4",
            "gpt-4-turbo-preview"
        ]
    }
