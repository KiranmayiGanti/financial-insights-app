from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import json
import asyncio
import random
from typing import List, Dict, Any
import time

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

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.subscriptions: Dict[str, List[str]] = {}  # connection_id -> symbols
        self.market_data_task = None
        self.news_task = None

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        connection_id = f"conn_{len(self.active_connections)}"
        self.subscriptions[connection_id] = []
        
        # Send connection confirmation
        await websocket.send_text(json.dumps({
            "type": "connection_ack",
            "connection_id": connection_id,
            "status": "connected",
            "timestamp": datetime.now().isoformat()
        }))
        
        print(f"WebSocket connected: {connection_id}")
        return connection_id

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            # Remove subscriptions for this connection
            for conn_id, symbols in list(self.subscriptions.items()):
                if websocket in self.active_connections:
                    del self.subscriptions[conn_id]
            print(f"WebSocket disconnected")

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                # Remove broken connections
                self.active_connections.remove(connection)

    async def handle_subscription(self, websocket: WebSocket, data: Dict[str, Any]):
        connection_id = None
        for conn_id, symbols in self.subscriptions.items():
            if websocket in self.active_connections:
                connection_id = conn_id
                break
        
        if connection_id:
            symbols = data.get("symbols", [])
            self.subscriptions[connection_id] = symbols
            
            # Send subscription acknowledgment
            await websocket.send_text(json.dumps({
                "type": "subscription_ack",
                "connection_id": connection_id,
                "symbols": symbols,
                "status": "subscribed",
                "timestamp": datetime.now().isoformat()
            }))
            
            print(f"Subscription updated for {connection_id}: {symbols}")

    async def start_market_data_stream(self):
        """Start streaming market data to all connected clients"""
        while True:
            if self.active_connections:
                # Generate mock market data for subscribed symbols
                for connection in self.active_connections[:]:  # Copy list to avoid modification during iteration
                    try:
                        connection_id = None
                        for conn_id, symbols in self.subscriptions.items():
                            if connection in self.active_connections:
                                connection_id = conn_id
                                break
                        
                        if connection_id and self.subscriptions[connection_id]:
                            for symbol in self.subscriptions[connection_id]:
                                # Generate realistic market data
                                base_price = 100 + random.uniform(-20, 50)
                                change = random.uniform(-5, 5)
                                change_percent = (change / base_price) * 100
                                volume = random.randint(100000, 5000000)
                                
                                market_data = {
                                    "type": "market_data",
                                    "symbol": symbol,
                                    "data": {
                                        "price": round(base_price, 2),
                                        "change": round(change, 2),
                                        "change_percent": round(change_percent, 2),
                                        "volume": volume,
                                        "high": round(base_price + random.uniform(0, 10), 2),
                                        "low": round(base_price - random.uniform(0, 10), 2),
                                        "open": round(base_price + random.uniform(-2, 2), 2),
                                        "previous_close": round(base_price - change, 2)
                                    },
                                    "timestamp": datetime.now().isoformat()
                                }
                                
                                await connection.send_text(json.dumps(market_data))
                    except Exception as e:
                        print(f"Error sending market data: {e}")
                        # Remove broken connection
                        if connection in self.active_connections:
                            self.active_connections.remove(connection)
            
            # Wait before next update
            await asyncio.sleep(5)  # Update every 5 seconds

    async def start_news_stream(self):
        """Start streaming news updates to all connected clients"""
        news_templates = [
            {
                "title": "Tech Stocks Rally on Strong Earnings Reports",
                "summary": "Major technology companies report better-than-expected quarterly results, driving market optimism.",
                "symbol": "TECH",
                "sentiment": "positive",
                "category": "earnings"
            },
            {
                "title": "Federal Reserve Signals Potential Rate Cut",
                "summary": "Central bank officials hint at possible interest rate reduction in upcoming meetings.",
                "symbol": "FED",
                "sentiment": "positive",
                "category": "monetary_policy"
            },
            {
                "title": "Oil Prices Surge on Supply Concerns",
                "summary": "Crude oil futures jump as geopolitical tensions raise concerns about supply disruptions.",
                "symbol": "OIL",
                "sentiment": "negative",
                "category": "commodities"
            },
            {
                "title": "Retail Sales Beat Expectations",
                "summary": "Consumer spending remains strong despite economic headwinds, boosting retail sector stocks.",
                "symbol": "RETAIL",
                "sentiment": "positive",
                "category": "economic_data"
            },
            {
                "title": "AI Companies Lead Market Gains",
                "summary": "Artificial intelligence sector stocks surge on breakthrough technology announcements.",
                "symbol": "AI",
                "sentiment": "positive",
                "category": "technology"
            },
            {
                "title": "Housing Market Shows Signs of Recovery",
                "summary": "New home sales data indicates improving conditions in the real estate sector.",
                "symbol": "REAL_ESTATE",
                "sentiment": "positive",
                "category": "economic_data"
            }
        ]
        
        while True:
            if self.active_connections:
                # Send news updates to all connected clients
                for connection in self.active_connections[:]:
                    try:
                        # Select random news item
                        news_item = random.choice(news_templates)
                        
                        # Add some randomization to make it feel real-time
                        news_item["id"] = int(time.time() * 1000) + random.randint(1, 1000)
                        news_item["published"] = datetime.now().isoformat()
                        
                        news_update = {
                            "type": "news_update",
                            "data": news_item,
                            "timestamp": datetime.now().isoformat()
                        }
                        
                        await connection.send_text(json.dumps(news_update))
                        
                    except Exception as e:
                        print(f"Error sending news update: {e}")
                        # Remove broken connection
                        if connection in self.active_connections:
                            self.active_connections.remove(connection)
            
            # Wait before next news update (less frequent than market data)
            await asyncio.sleep(15)  # Update every 15 seconds

# Create connection manager
manager = ConnectionManager()

@app.on_event("startup")
async def startup_event():
    """Start market data and news streaming on startup"""
    manager.market_data_task = asyncio.create_task(manager.start_market_data_stream())
    manager.news_task = asyncio.create_task(manager.start_news_stream())

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    if manager.market_data_task:
        manager.market_data_task.cancel()
    if manager.news_task:
        manager.news_task.cancel()

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AI-Powered Financial Analysis Platform",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "deployment": "fly.io",
        "websocket": "/ws"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Financial Analysis Platform",
        "version": "1.0.0",
        "websocket_connections": len(manager.active_connections),
        "timestamp": datetime.now().isoformat()
    }

# API v1 endpoints that frontend expects (mocked)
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
        "websocket": {
            "status": "available",
            "connections": len(manager.active_connections),
            "endpoint": "/ws"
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
            "/api/v1/stocks/company/{symbol}"
        ],
        "features": [
            "Real-time stock prices",
            "Company information",
            "Stock data analysis"
        ]
    }

@app.get("/api/v1/stocks/price/{symbol}")
async def stock_price(symbol: str):
    """Get stock price (mock data)"""
    base_price = 100 + random.uniform(-20, 50)
    change = random.uniform(-5, 5)
    change_percent = (change / base_price) * 100
    
    return {
        "symbol": symbol.upper(),
        "price": round(base_price, 2),
        "change": round(change, 2),
        "change_percent": round(change_percent, 2),
        "volume": random.randint(100000, 5000000),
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
            "Natural language queries",
            "Intelligent insights",
            "Real-time market analysis"
        ]
    }

@app.get("/api/v1/langchain/chat/status")
async def chat_status():
    """Chat status endpoint"""
    return {
        "status": "available",
        "model": "gpt-3.5-turbo",
        "features": [
            "Financial analysis",
            "Portfolio advice",
            "Market insights",
            "Risk assessment"
        ]
    }

@app.post("/api/v1/langchain/chat/send")
async def send_chat_message(message: Dict[str, str]):
    """Send chat message and get AI response"""
    user_message = message.get("message", "")
    
    # Simple AI response logic (in production, this would use OpenAI/LangChain)
    if "portfolio" in user_message.lower():
        response = "**Portfolio Analysis** 📊\n\nI can help you analyze your portfolio! Here are some key areas:\n\n• **Asset Allocation**: Review your current mix of stocks, bonds, and other assets\n• **Risk Assessment**: Evaluate your portfolio's risk level and volatility\n• **Performance Metrics**: Track returns, Sharpe ratio, and other key indicators\n• **Optimization**: Suggest improvements based on your goals and risk tolerance\n\nWould you like me to analyze a specific aspect of your portfolio?"
    elif "stock" in user_message.lower() or "market" in user_message.lower():
        response = "**Market Analysis** 📈\n\nI can provide comprehensive market insights:\n\n• **Stock Research**: Company analysis, financial ratios, and growth prospects\n• **Market Trends**: Sector performance, economic indicators, and market sentiment\n• **Technical Analysis**: Price patterns, support/resistance levels, and momentum indicators\n• **Risk Factors**: Market volatility, sector rotation, and economic headwinds\n\nWhat specific stock or market aspect would you like me to analyze?"
    elif "risk" in user_message.lower():
        response = "**Risk Management** 🛡️\n\nHere's how I can help with risk assessment:\n\n• **Portfolio Risk**: Calculate VaR, maximum drawdown, and correlation analysis\n• **Individual Stock Risk**: Beta, volatility, and sector-specific risks\n• **Market Risk**: Economic factors, geopolitical events, and systemic risks\n• **Risk Mitigation**: Diversification strategies, hedging techniques, and position sizing\n\nWould you like me to assess the risk profile of your portfolio or specific investments?"
    else:
        response = "**AI Financial Assistant** 🤖\n\nI understand you're asking about '" + user_message + "'. I'm here to help with your financial analysis needs.\n\n**How I Can Help** 💡\n• Portfolio optimization and analysis\n• Stock research and recommendations\n• Risk assessment and management\n• Market insights and trends\n\n**Ask Me About** 📋\n• Specific stocks or companies\n• Portfolio allocation strategies\n• Risk management techniques\n• Market analysis and trends"
    
    return {
        "status": "success",
        "response": response,
        "sources": [],
        "confidence": 0.85,
        "tokens_used": len(response.split()),
        "model": "gpt-3.5-turbo",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/v1/screening/")
async def screening_info():
    """Screening API info"""
    return {
        "status": "available",
        "features": [
            "Stock screening",
            "Filter by criteria",
            "Custom strategies",
            "Results export"
        ]
    }

@app.get("/api/v1/cache/")
async def cache_info():
    """Cache API info"""
    return {
        "status": "available",
        "features": [
            "Data caching",
            "Performance optimization",
            "Cache management",
            "TTL configuration"
        ]
    }

@app.get("/api/v1/orchestrator/")
async def orchestrator_info():
    """Orchestrator API info"""
    return {
        "status": "available",
        "features": [
            "Workflow orchestration",
            "Service coordination",
            "Error handling",
            "Performance monitoring"
        ]
    }

@app.get("/api/v1/mcp/")
async def mcp_info():
    """MCP API info"""
    return {
        "status": "available",
        "features": [
            "Model context protocol",
            "AI integration",
            "Context management",
            "Protocol compliance"
        ]
    }

@app.get("/api/v1/feedback/")
async def feedback_info():
    """Feedback API info"""
    return {
        "status": "available",
        "features": [
            "User feedback collection",
            "Rating system",
            "Improvement tracking",
            "Quality metrics"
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
            "Social media analysis",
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
            "Multiple data sources",
            "WebSocket streaming"
        ],
        "websocket": {
            "status": "available",
            "endpoint": "/ws",
            "connections": len(manager.active_connections)
        }
    }

@app.get("/api/v1/portfolios/")
async def portfolios_info():
    """Portfolios API info"""
    return {
        "status": "available",
        "features": [
            "Portfolio management",
            "Performance tracking",
            "Risk analysis",
            "Optimization tools"
        ]
    }

@app.get("/api/v1/vector/")
async def vector_info():
    """Vector API info"""
    return {
        "status": "available",
        "features": [
            "Vector search",
            "Embeddings",
            "Similarity matching",
            "Semantic search"
        ]
    }

# Generic API handler for other endpoints
@app.api_route("/api/v1/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def generic_api_handler(path: str):
    """Generic handler for API v1 endpoints"""
    return {
        "status": "available",
        "endpoint": f"/api/v1/{path}",
        "message": "Endpoint available",
        "timestamp": datetime.now().isoformat()
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time data"""
    connection_id = await manager.connect(websocket)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            
            try:
                message = json.loads(data)
                action = message.get("action")
                
                if action == "subscribe":
                    await manager.handle_subscription(websocket, message)
                elif action == "unsubscribe":
                    # Handle unsubscribe
                    pass
                elif action == "heartbeat":
                    # Send heartbeat response
                    await websocket.send_text(json.dumps({
                        "type": "heartbeat",
                        "timestamp": datetime.now().isoformat()
                    }))
                else:
                    # Echo back unknown actions
                    await websocket.send_text(json.dumps({
                        "type": "echo",
                        "action": action,
                        "timestamp": datetime.now().isoformat()
                    }))
                    
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": "Invalid JSON",
                    "timestamp": datetime.now().isoformat()
                }))
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)

# Analytics tracking endpoint
@app.post("/api/analytics/track")
async def track_analytics(event: Dict[str, Any]):
    """Track analytics events"""
    return {
        "status": "tracked",
        "event": event,
        "timestamp": datetime.now().isoformat()
    }
