#!/usr/bin/env python3
"""
Market Data API Endpoints
Provides access to unified market data from multiple financial APIs
"""

from fastapi import APIRouter, HTTPException, status, Depends
from typing import List, Dict, Any, Optional
import logging

from app.services.unified_market_data_service import unified_market_data_service

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_market_data_root():
    """Get market data endpoint information"""
    return {
        "message": "Unified Market Data API Endpoint",
        "available_endpoints": [
            "/health - Service health check",
            "/stock/{symbol} - Get stock price and info",
            "/stock/{symbol}/analysis - Comprehensive stock analysis",
            "/bulk - Get data for multiple symbols",
            "/news - Market news and sentiment",
            "/overview - Market overview and summary"
        ],
        "data_sources": ["Polygon.io", "Finnhub.io"],
        "example": "/api/v1/market-data/stock/AAPL"
    }

@router.get("/health")
async def get_market_data_health():
    """Get health status of all data sources"""
    try:
        health = await unified_market_data_service.health_check()
        return health
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Health check failed: {str(e)}"
        )

@router.get("/stock/{symbol}")
async def get_stock_data(symbol: str, use_fallback: bool = True):
    """Get stock price and basic information"""
    try:
        stock_data = await unified_market_data_service.get_stock_price(symbol.upper(), use_fallback)
        if not stock_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock data not found for {symbol}"
            )
        return {
            "symbol": symbol.upper(),
            "data": stock_data,
            "timestamp": "2025-08-16T12:30:00Z"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting stock data for {symbol}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching stock data: {str(e)}"
        )

@router.get("/stock/{symbol}/analysis")
async def get_stock_analysis(symbol: str):
    """Get comprehensive stock analysis"""
    try:
        analysis = await unified_market_data_service.get_comprehensive_stock_analysis(symbol.upper())
        if not analysis:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Analysis not available for {symbol}"
            )
        return {
            "symbol": symbol.upper(),
            "analysis": analysis,
            "timestamp": "2025-08-16T12:30:00Z"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting analysis for {symbol}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching analysis: {str(e)}"
        )

@router.post("/bulk")
async def get_bulk_stock_data(symbols: List[str], use_fallback: bool = True):
    """Get stock data for multiple symbols"""
    try:
        if not symbols or len(symbols) > 50:  # Limit to 50 symbols
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide 1-50 symbols"
            )
        
        bulk_data = await unified_market_data_service.get_bulk_stock_data(symbols, use_fallback)
        return {
            "requested_symbols": symbols,
            "bulk_data": bulk_data,
            "timestamp": "2025-08-16T12:30:00Z"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting bulk stock data: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching bulk data: {str(e)}"
        )

@router.get("/news")
async def get_market_news(symbol: Optional[str] = None, limit: int = 10):
    """Get market news and sentiment"""
    try:
        if limit > 50:  # Limit to 50 articles
            limit = 50
        
        news_data = await unified_market_data_service.get_market_news(symbol, limit, use_fallback=True)
        if not news_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No news data available"
            )
        return {
            "symbol": symbol,
            "news": news_data,
            "timestamp": "2025-08-16T12:30:00Z"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting market news: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching news: {str(e)}"
        )

@router.get("/overview")
async def get_market_overview():
    """Get market overview and summary"""
    try:
        overview = await unified_market_data_service.get_market_overview()
        if not overview:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Market overview not available"
            )
        return {
            "overview": overview,
            "timestamp": "2025-08-16T12:30:00Z"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting market overview: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching overview: {str(e)}"
        )

@router.get("/test")
async def test_market_data_endpoint():
    """Public test endpoint for market data API"""
    return {
        "message": "Unified Market Data API is working!",
        "status": "active",
        "timestamp": "2025-08-16T12:30:00Z",
        "test_data": {
            "service": "Unified Market Data Service",
            "available_sources": ["Polygon.io", "Finnhub.io"],
            "note": "Connect to real financial APIs for live data"
        }
    }

@router.get("/rate-limiter-status")
async def get_rate_limiter_status():
    """Get detailed status of API rate limiter and all data sources"""
    try:
        from app.services.api_rate_limiter import api_rate_limiter
        status = await api_rate_limiter.get_api_status()
        return {
            "message": "API Rate Limiter Status",
            "data": status,
            "timestamp": "2025-08-16T13:00:00Z"
        }
    except Exception as e:
        logger.error(f"Rate limiter status check failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Rate limiter status check failed: {str(e)}"
        )
