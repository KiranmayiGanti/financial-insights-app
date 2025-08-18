from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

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
        "docs": "/docs"
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Financial Analysis Platform",
        "version": "1.0.0"
    }

@app.get("/api/portfolio-optimizer")
async def portfolio_optimizer():
    """Portfolio optimization endpoint"""
    return {
        "message": "Portfolio optimization service is available",
        "features": [
            "Risk tolerance management",
            "Investment goal configuration", 
            "Time horizon optimization",
            "AI-powered algorithms"
        ]
    }

@app.get("/api/ai-chat")
async def ai_chat():
    """AI chat endpoint"""
    return {
        "message": "AI chat service is available",
        "features": [
            "Financial analysis",
            "Portfolio advice",
            "Market insights",
            "Real-time responses"
        ]
    }

@app.get("/api/market-data")
async def market_data():
    """Market data endpoint"""
    return {
        "message": "Market data service is available",
        "features": [
            "Real-time stock prices",
            "Market sentiment",
            "Financial news",
            "Technical indicators"
        ]
    }
