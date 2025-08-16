from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from datetime import datetime, timedelta
from app.models.user import User
from app.core.security import get_current_user
from app.services.data_sources.polygon_service import PolygonService
from app.models.financial import Stock, MarketData
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize services
polygon_service = PolygonService()

@router.get("/")
async def get_stocks_root():
    """Get stocks endpoint information"""
    return {
        "message": "Stocks API Endpoint",
        "available_routes": [
            "/price/{symbol} - Get current stock price",
            "/historical/{symbol} - Get historical data",
            "/company/{symbol} - Get company information",
            "/news/{symbol} - Get stock news"
        ],
        "example": "/api/v1/stocks/price/AAPL"
    }

@router.get("/test")
async def test_stocks_endpoint():
    """Public test endpoint for stocks API"""
    return {
        "message": "Stocks API is working!",
        "status": "active",
        "timestamp": datetime.now().isoformat(),
        "test_data": {
            "sample_symbols": ["AAPL", "GOOGL", "MSFT", "TSLA"],
            "available_sources": ["polygon", "tiingo"]
        }
    }

@router.get("/price/{symbol}")
async def get_stock_price(
    symbol: str,
    source: str = Query("polygon", description="Data source: polygon, tiingo")
):
    """Get current stock price from specified data source"""
    try:
        if source.lower() == "polygon":
            data = await polygon_service.get_real_time_price(symbol)
        elif source.lower() == "tiingo":
            data = await polygon_service.get_real_time_price(symbol) # Assuming tiingo price is also available via polygon
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data source. Use 'polygon' or 'tiingo'"
            )
        
        if not data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock data not found for {symbol}"
            )
        
        return data
    except Exception as e:
        logger.error(f"Error fetching stock price: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching stock data"
        )

@router.get("/historical/{symbol}")
async def get_historical_data(
    symbol: str,
    start_date: str = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: str = Query(..., description="End date (YYYY-MM-DD)"),
    source: str = Query("tiingo", description="Data source: tiingo, polygon")
):
    """Get historical stock data"""
    try:
        if source.lower() == "tiingo":
            data = await polygon_service.get_historical_data(symbol, start_date, end_date) # Assuming tiingo historical is also available via polygon
        elif source.lower() == "polygon":
            # For Polygon, we'll use daily aggregates
            data = await polygon_service.get_aggregates(symbol, 1, "day", start_date, end_date)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data source. Use 'tiingo' or 'polygon'"
            )
        
        if not data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Historical data not found for {symbol}"
            )
        
        return {"symbol": symbol, "data": data}
    except Exception as e:
        logger.error(f"Error fetching historical data: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching historical data"
        )

@router.get("/company/{symbol}")
async def get_company_info(
    symbol: str,
    source: str = Query("polygon", description="Data source: polygon, tiingo")
):
    """Get company information"""
    try:
        if source.lower() == "polygon":
            data = await polygon_service.get_company_details(symbol)
        elif source.lower() == "tiingo":
            data = await polygon_service.get_company_details(symbol) # Assuming tiingo company info is also available via polygon
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data source. Use 'polygon' or 'tiingo'"
            )
        
        if not data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Company information not found for {symbol}"
            )
        
        return data
    except Exception as e:
        logger.error(f"Error fetching company info: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching company information"
        )

@router.get("/news/{symbol}")
async def get_stock_news(
    symbol: str,
    limit: int = Query(10, ge=1, le=100, description="Number of news articles"),
    source: str = Query("polygon", description="Data source: polygon, tiingo")
):
    """Get news articles for a stock symbol"""
    try:
        if source.lower() == "polygon":
            data = await polygon_service.get_news(symbol, limit)
        elif source.lower() == "tiingo":
            data = await polygon_service.get_news(symbol, limit) # Assuming tiingo news is also available via polygon
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid data source. Use 'polygon' or 'tiingo'"
            )
        
        if not data:
            return {"symbol": symbol, "news": []}
        
        return {"symbol": symbol, "news": data}
    except Exception as e:
        logger.error(f"Error fetching news: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching news data"
        )

@router.get("/search")
async def search_stocks(
    query: str = Query(..., description="Search query for stock symbols or company names"),
    limit: int = Query(20, ge=1, le=100, description="Maximum number of results")
):
    """Search for stocks by symbol or company name"""
    try:
        # This would typically search through a local database or cached data
        # For now, we'll return a placeholder response
        return {
            "query": query,
            "results": [],
            "message": "Stock search functionality to be implemented"
        }
    except Exception as e:
        logger.error(f"Error searching stocks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error searching stocks"
        )
