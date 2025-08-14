from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timedelta
from app.services.data_sources.tiingo_service import TiingoService

router = APIRouter()

@router.get("/stock/{symbol}")
async def get_stock_price(symbol: str):
    """Get current stock price for a symbol"""
    try:
        tiingo = TiingoService()
        data = await tiingo.get_stock_price(symbol.upper())
        if data:
            return {"success": True, "data": data}
        else:
            raise HTTPException(status_code=404, detail=f"Stock data not found for {symbol}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching stock data: {str(e)}")

@router.get("/stock/{symbol}/historical")
async def get_historical_data(
    symbol: str,
    start_date: str = Query(..., description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(..., description="End date in YYYY-MM-DD format"),
    frequency: str = Query("daily", description="Data frequency (daily, weekly, monthly)")
):
    """Get historical stock data for a symbol"""
    try:
        tiingo = TiingoService()
        data = await tiingo.get_historical_data(symbol.upper(), start_date, end_date, frequency)
        if data:
            return {"success": True, "data": data, "count": len(data)}
        else:
            raise HTTPException(status_code=404, detail=f"Historical data not found for {symbol}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching historical data: {str(e)}")

@router.get("/stock/{symbol}/info")
async def get_company_info(symbol: str):
    """Get company information for a symbol"""
    try:
        tiingo = TiingoService()
        data = await tiingo.get_company_info(symbol.upper())
        if data:
            return {"success": True, "data": data}
        else:
            raise HTTPException(status_code=404, detail=f"Company info not found for {symbol}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching company info: {str(e)}")

# News endpoint removed - requires higher subscription tier
# @router.get("/stock/{symbol}/news")

# Crypto endpoint removed - requires higher subscription tier  
# @router.get("/crypto/{symbol}")

@router.get("/etf/{symbol}")
async def get_etf_info(symbol: str):
    """Get ETF information for a symbol"""
    try:
        tiingo = TiingoService()
        data = await tiingo.get_etf_info(symbol.upper())
        if data:
            return {"success": True, "data": data}
        else:
            raise HTTPException(status_code=404, detail=f"ETF info not found for {symbol}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching ETF info: {str(e)}")

@router.get("/market/overview")
async def get_market_overview():
    """Get market overview with popular stocks"""
    try:
        tiingo = TiingoService()
        popular_symbols = ["AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "SPY", "QQQ"]
        
        market_data = []
        for symbol in popular_symbols:
            data = await tiingo.get_stock_price(symbol)
            if data:
                market_data.append(data)
        
        if market_data:
            return {
                "success": True, 
                "data": market_data, 
                "count": len(market_data),
                "timestamp": datetime.now().isoformat()
            }
        else:
            raise HTTPException(status_code=404, detail="No market data available")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching market overview: {str(e)}")

@router.get("/health")
async def health_check():
    """Health check endpoint for Tiingo service"""
    try:
        tiingo = TiingoService()
        # Try to get a simple stock price to verify API connectivity
        test_data = await tiingo.get_stock_price("AAPL")
        if test_data:
            return {
                "status": "healthy",
                "service": "Tiingo",
                "api_key_configured": bool(tiingo.api_key),
                "timestamp": datetime.now().isoformat()
            }
        else:
            return {
                "status": "degraded",
                "service": "Tiingo",
                "api_key_configured": bool(tiingo.api_key),
                "message": "API key configured but no data returned",
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        return {
            "status": "unhealthy",
            "service": "Tiingo",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }
