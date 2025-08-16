from fastapi import APIRouter

from app.api.v1.endpoints import (
    ai_insights,
    auth,
    insights,
    portfolios,
    screening,
    stocks,
    vector_search,
    cache,
    orchestrator,
    mcp,
    analysis,
    feedback,
    langchain_chat,
    websocket,
    market_data
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(stocks.router, prefix="/stocks", tags=["Stocks"])
api_router.include_router(insights.router, prefix="/insights", tags=["Insights"])
api_router.include_router(portfolios.router, prefix="/portfolios", tags=["Portfolios"])
api_router.include_router(screening.router, prefix="/screening", tags=["Screening"])
api_router.include_router(vector_search.router, prefix="/vector", tags=["Vector Search"])
api_router.include_router(ai_insights.router, prefix="/ai", tags=["AI Insights"])
api_router.include_router(mcp.router, prefix="/mcp", tags=["Model Context Protocol"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["Stock Analysis"])
api_router.include_router(feedback.router, prefix="/feedback", tags=["Feedback & Learning"])
api_router.include_router(cache.router, prefix="/cache", tags=["Caching"])
api_router.include_router(orchestrator.router, prefix="/orchestrator", tags=["Orchestration"])
api_router.include_router(langchain_chat.router, prefix="/langchain", tags=["LangChain Chat"])
api_router.include_router(websocket.router, prefix="/websocket", tags=["Real-Time WebSocket"])
api_router.include_router(market_data.router, prefix="/market-data", tags=["Unified Market Data"])

@api_router.get("/status")
async def get_api_status():
    """Public endpoint to check API status and available endpoints"""
    return {
        "status": "active",
        "message": "Financial Insights API v1 is running",
        "timestamp": "2025-01-01T00:00:00Z",
        "available_endpoints": [
            "/auth - Authentication endpoints",
            "/stocks - Stock data and analysis",
            "/insights - Market insights",
            "/portfolios - Portfolio management",
            "/screening - Stock screening",
            "/vector - Vector search",
            "/ai - AI insights",
            "/analysis - Stock analysis",
            "/feedback - Feedback system",
            "/cache - Caching system",
            "/orchestrator - Service orchestration",
            "/langchain - AI chat interface",
            "/websocket - Real-time WebSocket streaming",
            "/market-data - Unified market data from multiple APIs"
        ],
        "public_endpoints": [
            "/status - This endpoint",
            "/stocks/test - Test stocks API",
            "/analysis/test - Test analysis API",
            "/screening/test - Test screening API",
            "/cache/test - Test cache API",
            "/orchestrator/test - Test orchestrator API",
            "/mcp/test - Test MCP API",
            "/feedback/test - Test feedback API",
            "/websocket/test - Test WebSocket API",
            "/websocket/test-page - WebSocket test page",
            "/market-data/test - Test unified market data API"
        ]
    }
