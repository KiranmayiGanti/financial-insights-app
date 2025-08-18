from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import json

app = FastAPI(
    title="Financial Analytics Platform",
    version="1.0.0",
    description="AI-Powered Financial Analysis Platform"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AI-Powered Financial Analysis Platform",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "deployment": "vercel"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Financial Analysis Platform",
        "version": "1.0.0"
    }

# API v1 endpoints that frontend expects
@app.get("/api/v1/status")
async def api_status():
    """API status endpoint"""
    return {
        "status": "operational",
        "version": "1.0.0",
        "services": {
            "stocks": "available",
            "analysis": "available",
            "insights": "available",
            "langchain": "available",
            "screening": "available",
            "portfolio": "available",
            "sentiment": "available",
            "market_data": "available"
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/stocks/")
async def stocks_info():
    """Stocks API info"""
    return {
        "status": "available",
        "endpoints": [
            "/api/v1/stocks/",
            "/api/v1/stocks/price/{symbol}",
            "/api/v1/stocks/company/{symbol}",
            "/api/v1/stocks/test"
        ],
        "features": [
            "Real-time stock prices",
            "Company information",
            "Stock data analysis"
        ]
    }

@app.get("/api/v1/stocks/test")
async def stocks_test():
    """Test stocks API"""
    return {
        "status": "success",
        "message": "Stocks API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/stocks/price/{symbol}")
async def stock_price(symbol: str):
    """Get stock price (mock data)"""
    return {
        "symbol": symbol.upper(),
        "price": 150.00,
        "change": 2.50,
        "change_percent": 1.67,
        "volume": 1000000,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/stocks/company/{symbol}")
async def company_info(symbol: str):
    """Get company info (mock data)"""
    return {
        "symbol": symbol.upper(),
        "name": f"{symbol.upper()} Corporation",
        "sector": "Technology",
        "industry": "Software",
        "market_cap": 1000000000,
        "employees": 5000
    }

@app.get("/api/v1/analysis/")
async def analysis_info():
    """Analysis API info"""
    return {
        "status": "available",
        "features": [
            "Technical analysis",
            "Fundamental analysis",
            "Risk assessment",
            "Portfolio optimization"
        ]
    }

@app.get("/api/v1/analysis/test")
async def analysis_test():
    """Test analysis API"""
    return {
        "status": "success",
        "message": "Analysis API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/insights/")
async def insights():
    """Get insights (mock data)"""
    return {
        "insights": [
            {
                "id": 1,
                "title": "Market Trends Analysis",
                "content": "Current market shows bullish momentum",
                "category": "market_analysis",
                "timestamp": datetime.now().isoformat()
            }
        ]
    }

@app.get("/api/v1/langchain/")
async def langchain_info():
    """LangChain API info"""
    return {
        "status": "available",
        "features": [
            "AI-powered financial analysis",
            "Natural language processing",
            "Intelligent portfolio advice",
            "Market insights generation"
        ]
    }

@app.get("/api/v1/screening/")
async def screening_info():
    """Screening API info"""
    return {
        "status": "available",
        "features": [
            "Stock screening",
            "Filter by criteria",
            "Custom screening rules",
            "Results export"
        ]
    }

@app.get("/api/v1/portfolio/")
async def portfolio_info():
    """Portfolio API info"""
    return {
        "status": "available",
        "features": [
            "Portfolio optimization",
            "Risk management",
            "Allocation analysis",
            "Performance tracking"
        ]
    }

@app.get("/api/v1/sentiment/")
async def sentiment_info():
    """Sentiment API info"""
    return {
        "status": "available",
        "features": [
            "Market sentiment analysis",
            "News sentiment",
            "Social media sentiment",
            "Sentiment indicators"
        ]
    }

@app.get("/api/v1/market-data/")
async def market_data_info():
    """Market data API info"""
    return {
        "status": "available",
        "features": [
            "Real-time market data",
            "Historical data",
            "Market indices",
            "Economic indicators"
        ]
    }

# Additional endpoints that frontend expects
@app.get("/api/v1/screening/test")
async def screening_test():
    """Test screening API"""
    return {
        "status": "success",
        "message": "Screening API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/cache/")
async def cache_info():
    """Cache API info"""
    return {
        "status": "available",
        "features": [
            "Data caching",
            "Performance optimization",
            "Cache management"
        ]
    }

@app.get("/api/v1/cache/test")
async def cache_test():
    """Test cache API"""
    return {
        "status": "success",
        "message": "Cache API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/orchestrator/")
async def orchestrator_info():
    """Orchestrator API info"""
    return {
        "status": "available",
        "features": [
            "Service orchestration",
            "Workflow management",
            "Task coordination"
        ]
    }

@app.get("/api/v1/orchestrator/test")
async def orchestrator_test():
    """Test orchestrator API"""
    return {
        "status": "success",
        "message": "Orchestrator API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/mcp/")
async def mcp_info():
    """MCP API info"""
    return {
        "status": "available",
        "features": [
            "Model Context Protocol",
            "AI integration",
            "Context management"
        ]
    }

@app.get("/api/v1/mcp/test")
async def mcp_test():
    """Test MCP API"""
    return {
        "status": "success",
        "message": "MCP API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/feedback/")
async def feedback_info():
    """Feedback API info"""
    return {
        "status": "available",
        "features": [
            "User feedback collection",
            "Rating system",
            "Improvement tracking"
        ]
    }

@app.get("/api/v1/feedback/test")
async def feedback_test():
    """Test feedback API"""
    return {
        "status": "success",
        "message": "Feedback API is working",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/insights/search")
async def insights_search(query: str):
    """Search insights (mock data)"""
    return {
        "query": query,
        "results": [
            {
                "id": 1,
                "title": f"Search results for: {query}",
                "content": f"Found insights related to {query}",
                "category": "search_result",
                "timestamp": datetime.now().isoformat()
            }
        ]
    }

# Analytics tracking endpoint
@app.post("/api/analytics/track")
async def analytics_track(request: dict):
    """Analytics tracking endpoint"""
    return {
        "status": "success",
        "message": "Analytics event tracked",
        "event": request.get("event", "unknown"),
        "timestamp": datetime.now().isoformat()
    }

# Chat endpoint
@app.get("/api/chat")
async def chat_endpoint():
    """Simple chat endpoint for testing"""
    return {
        "message": "Chat service is available",
        "status": "ready",
        "features": [
            "Financial analysis",
            "Portfolio advice",
            "Market insights"
        ]
    }

# Analytics endpoint
@app.get("/api/analytics")
async def analytics_endpoint():
    """Simple analytics endpoint for testing"""
    return {
        "message": "Analytics service is available",
        "status": "ready",
        "features": [
            "Chart types: Line, Bar, Candlestick, Pie",
            "Portfolio analysis",
            "Market data"
        ]
    }

# Portfolio endpoint
@app.get("/api/portfolio")
async def portfolio_endpoint():
    """Simple portfolio endpoint for testing"""
    return {
        "message": "Portfolio service is available",
        "status": "ready",
        "features": [
            "Portfolio optimization",
            "Risk management",
            "Allocation analysis"
        ]
    }

# Test endpoint
@app.get("/api/test")
async def test_endpoint():
    """Test endpoint to verify backend is working"""
    return {
        "status": "success",
        "message": "Backend is working!",
        "timestamp": datetime.now().isoformat(),
        "endpoints": [
            "/",
            "/health",
            "/api/chat",
            "/api/analytics",
            "/api/portfolio",
            "/docs"
        ]
    }

# Generic API endpoint handler for any other calls
@app.get("/api/v1/{path:path}")
async def generic_api_endpoint(path: str):
    """Generic handler for API v1 endpoints"""
    return {
        "status": "available",
        "endpoint": f"/api/v1/{path}",
        "message": f"API endpoint {path} is available",
        "features": [
            "Mock data available",
            "Service operational",
            "Ready for integration"
        ],
        "timestamp": datetime.now().isoformat()
    }
