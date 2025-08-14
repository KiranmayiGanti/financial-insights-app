#!/usr/bin/env python3
"""
FastAPI endpoints for Portfolio Optimization Agent
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional
from datetime import datetime
import redis.asyncio as redis

from app.services.portfolio.portfolio_agent import PortfolioAgent
from loguru import logger

router = APIRouter()

# Pydantic models for request/response
class PortfolioOptimizationRequest(BaseModel):
    risk_profile: str = Field(..., description="Risk profile for optimization")
    custom_assets: Optional[List[str]] = Field(None, description="Custom list of assets")

class PortfolioOptimizationResponse(BaseModel):
    portfolio: Dict[str, float] = Field(..., description="Asset weights")
    sharpe_ratio: float = Field(..., description="Portfolio Sharpe ratio")
    context: Dict[str, Any] = Field(..., description="Optimization context")

class PortfolioMetricsRequest(BaseModel):
    portfolio: Dict[str, float] = Field(..., description="Portfolio weights")
    assets: Optional[List[str]] = Field(None, description="Asset list")

class PortfolioMetricsResponse(BaseModel):
    expected_return: float = Field(..., description="Expected annual return")
    volatility: float = Field(..., description="Portfolio volatility")
    sharpe_ratio: float = Field(..., description="Sharpe ratio")
    risk_free_rate: float = Field(..., description="Risk-free rate")
    assets: List[str] = Field(..., description="Asset symbols")
    weights: Dict[str, float] = Field(..., description="Asset weights")

class MarketDataUpdateResponse(BaseModel):
    status: str = Field(..., description="Update status")
    message: str = Field(..., description="Result message")
    assets_updated: int = Field(..., description="Number of assets updated")
    timestamp: str = Field(..., description="Update timestamp")

# Redis connection dependency
async def get_redis_client():
    """Get Redis client connection"""
    try:
        # In production, get from environment variables
        redis_client = redis.Redis(
            host="localhost",
            port=6379,
            db=0,
            decode_responses=False  # Keep binary for pickle
        )
        yield redis_client
    finally:
        await redis_client.close()

# Portfolio Agent dependency
async def get_portfolio_agent(redis_client: redis.Redis = Depends(get_redis_client)):
    """Get portfolio agent instance"""
    agent = PortfolioAgent(redis_client)
    try:
        yield agent
    finally:
        await agent.close()

@router.post("/optimize", response_model=PortfolioOptimizationResponse, summary="Portfolio Optimization")
async def optimize_portfolio(
    request: PortfolioOptimizationRequest,
    agent: PortfolioAgent = Depends(get_portfolio_agent)
):
    """
    Optimize portfolio using Modern Portfolio Theory.
    
    This endpoint implements the Model Context Protocol (MCP) for portfolio optimization:
    - Uses CVXPY for convex optimization
    - Maximizes Sharpe ratio subject to risk constraints
    - Returns optimal asset weights and performance metrics
    - Provides MCP-compliant response format
    """
    try:
        # Validate risk profile
        valid_profiles = ["conservative", "balanced", "aggressive"]
        if request.risk_profile not in valid_profiles:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid risk profile. Must be one of: {', '.join(valid_profiles)}"
            )
        
        # Run portfolio optimization
        optimization_result = await agent.optimize(
            risk_profile=request.risk_profile,
            custom_assets=request.custom_assets
        )
        
        logger.info(f"Portfolio optimization completed for {request.risk_profile} profile")
        return PortfolioOptimizationResponse(**optimization_result)
        
    except Exception as e:
        logger.error(f"Portfolio optimization failed: {e}")
        raise HTTPException(status_code=500, detail=f"Portfolio optimization failed: {str(e)}")

@router.post("/metrics", response_model=PortfolioMetricsResponse, summary="Calculate Portfolio Metrics")
async def calculate_portfolio_metrics(
    request: PortfolioMetricsRequest,
    agent: PortfolioAgent = Depends(get_portfolio_agent)
):
    """
    Calculate performance metrics for a given portfolio.
    
    Returns:
    - Expected return and volatility
    - Sharpe ratio calculation
    - Risk-adjusted performance metrics
    """
    try:
        metrics = await agent.get_portfolio_metrics(
            portfolio=request.portfolio,
            assets=request.assets
        )
        
        logger.info("Portfolio metrics calculated successfully")
        return PortfolioMetricsResponse(**metrics)
        
    except Exception as e:
        logger.error(f"Failed to calculate portfolio metrics: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to calculate metrics: {str(e)}")

@router.post("/market-data/update", response_model=MarketDataUpdateResponse, summary="Update Market Data")
async def update_market_data(
    custom_assets: Optional[List[str]] = None,
    agent: PortfolioAgent = Depends(get_portfolio_agent)
):
    """
    Update market data from Yahoo Finance or Tiingo.
    
    This will:
    - Fetch latest price data for assets
    - Calculate returns and covariance matrix
    - Update internal optimization models
    - Cache results in Redis
    """
    try:
        success = await agent.update_market_data(assets=custom_assets)
        
        if success:
            assets_updated = len(custom_assets) if custom_assets else len(agent.default_assets)
            return MarketDataUpdateResponse(
                status="success",
                message="Market data updated successfully",
                assets_updated=assets_updated,
                timestamp=datetime.now().isoformat()
            )
        else:
            raise HTTPException(status_code=500, detail="Failed to update market data")
        
    except Exception as e:
        logger.error(f"Failed to update market data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update market data: {str(e)}")

@router.get("/risk-profiles", summary="Get Available Risk Profiles")
async def get_risk_profiles(
    agent: PortfolioAgent = Depends(get_portfolio_agent)
):
    """
    Get available risk profiles and their configurations.
    
    Returns:
    - Risk profile definitions
    - Volatility and return constraints
    - Asset allocations for each profile
    """
    try:
        profiles = await agent.get_available_risk_profiles()
        
        logger.info("Risk profiles retrieved successfully")
        return profiles
        
    except Exception as e:
        logger.error(f"Failed to get risk profiles: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get risk profiles: {str(e)}")

@router.get("/assets", summary="Get Default Assets")
async def get_default_assets(
    agent: PortfolioAgent = Depends(get_portfolio_agent)
):
    """
    Get default asset universe for portfolio optimization.
    
    Returns:
    - List of default assets
    - Asset categories and descriptions
    """
    try:
        assets = agent.default_assets
        
        return {
            "assets": assets,
            "total_assets": len(assets),
            "categories": {
                "US Equity": ["VTI"],
                "US Bonds": ["BND", "AGG"],
                "International Equity": ["VEA", "VWO"],
                "Technology": ["QQQ"]
            },
            "context": {
                "last_updated": datetime.now().isoformat(),
                "description": "Default asset universe for portfolio optimization"
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get default assets: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get assets: {str(e)}")

@router.get("/health", summary="Health Check")
async def health_check():
    """
    Health check endpoint for the portfolio optimization service.
    
    Returns system status and capabilities.
    """
    return {
        "status": "healthy",
        "service": "portfolio_optimization_agent",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "capabilities": [
            "Modern Portfolio Theory optimization",
            "CVXPY convex optimization",
            "Yahoo Finance API integration",
            "Tiingo API fallback",
            "Redis caching with 1-hour TTL",
            "Risk profile management",
            "Sharpe ratio optimization",
            "MCP-compliant portfolio endpoints"
        ],
        "risk_profiles": [
            "conservative", "balanced", "aggressive"
        ],
        "optimization_method": "CVXPY convex optimization",
        "cache_strategy": "Redis with 1-hour TTL"
    }
