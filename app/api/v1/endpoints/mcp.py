from fastapi import APIRouter, HTTPException, status, Body
from typing import Dict, Any, Optional, List
from pydantic import BaseModel
import asyncio
import logging
from datetime import datetime

# Import existing services with absolute imports
from app.services.symbol_extraction import symbol_extractor
from app.services.caching import recommendation_service
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.finnhub_service import FinnhubService

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize services
polygon_service = PolygonService()
finnhub_service = FinnhubService()

@router.get("/")
async def get_mcp_root():
    """Get MCP endpoint information"""
    return {
        "message": "Model Context Protocol (MCP) API Endpoint",
        "available_routes": [
            "/question - Process MCP questions",
            "/market-data/{symbol} - Get market data",
            "/sentiment/{symbol} - Get sentiment analysis",
            "/recommendation/{symbol} - Get investment recommendations"
        ],
        "example": "/api/v1/mcp/market-data/AAPL"
    }

@router.get("/test")
async def test_mcp_endpoint():
    """Public test endpoint for MCP API"""
    return {
        "message": "MCP API is working!",
        "status": "active",
        "timestamp": "2025-01-01T00:00:00Z",
        "capabilities": [
            "Model Context Protocol compliance",
            "Market data integration",
            "Sentiment analysis",
            "Investment recommendations"
        ]
    }

# Request/Response Models
class QuestionRequest(BaseModel):
    question: str
    context: Dict[str, Any]

class MarketData(BaseModel):
    current_price: float = 0.0
    pe_ratio: float = 0.0
    sector: str = "Unknown"
    change_percent: float = 0.0
    volume: int = 0
    symbol: str = ""
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            'current_price': self.current_price,
            'pe_ratio': self.pe_ratio,
            'sector': self.sector,
            'change_percent': self.change_percent,
            'volume': self.volume,
            'symbol': self.symbol
        }

class SentimentData(BaseModel):
    positivity_score: float = 0.5
    competitors: list = []
    market_sentiment: str = "neutral"
    news_count: int = 0
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            'positivity_score': self.positivity_score,
            'competitors': self.competitors,
            'market_sentiment': self.market_sentiment,
            'news_count': self.news_count
        }

class UserProfile(BaseModel):
    risk_level: str = "balanced"
    tech_allocation: float = 0.3
    investment_horizon: str = "5-10 years"
    portfolio_size: str = "medium"
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            'risk_level': self.risk_level,
            'tech_allocation': self.tech_allocation,
            'investment_horizon': self.investment_horizon,
            'portfolio_size': self.portfolio_size
        }

class Recommendation(BaseModel):
    decision: str
    confidence: float
    reasoning: str

class RecommendationEngine:
    def __init__(self, market_data: MarketData, sentiment_data: SentimentData, profile: UserProfile):
        self.market_data = market_data
        self.sentiment_data = sentiment_data
        self.profile = profile
    
    def generate(self) -> Recommendation:
        """Generate investment recommendation based on all data sources"""
        try:
            # Simple decision logic - can be enhanced with ML models
            if self.market_data.symbol == "ERROR" or self.market_data.current_price == 0:
                return Recommendation(
                    decision="HOLD",
                    confidence=0.3,
                    reasoning="Insufficient market data for analysis"
                )
            
            # Basic recommendation logic
            confidence = 0.5
            reasoning_parts = []
            
            # Market data analysis
            if self.market_data.change_percent > 5:
                reasoning_parts.append("Strong positive price momentum")
                confidence += 0.1
            elif self.market_data.change_percent < -5:
                reasoning_parts.append("Negative price momentum")
                confidence -= 0.1
            
            # Sentiment analysis
            if self.sentiment_data.positivity_score > 0.7:
                reasoning_parts.append("Positive market sentiment")
                confidence += 0.1
            elif self.sentiment_data.positivity_score < 0.3:
                reasoning_parts.append("Negative market sentiment")
                confidence -= 0.1
            
            # User profile consideration
            if self.profile.risk_level == "conservative" and self.market_data.change_percent > 10:
                reasoning_parts.append("High volatility may not suit conservative profile")
                confidence -= 0.1
            
            # Determine recommendation
            if confidence >= 0.7:
                decision = "BUY"
            elif confidence <= 0.3:
                decision = "SELL"
            else:
                decision = "HOLD"
            
            # Ensure confidence is within bounds
            confidence = max(0.1, min(0.95, confidence))
            
            reasoning = f"Analysis for {self.market_data.symbol}: {'; '.join(reasoning_parts) if reasoning_parts else 'Based on available market data'}"
            
            return Recommendation(
                decision=decision,
                confidence=confidence,
                reasoning=reasoning
            )
            
        except Exception as e:
            logger.error(f"Error generating recommendation: {e}")
            return Recommendation(
                decision="HOLD",
                confidence=0.3,
                reasoning=f"Error in analysis: {str(e)}"
            )

# Market Agent
async def market_agent_execute(question: str) -> MarketData:
    """Market data agent - enhanced with caching and symbol validation"""
    try:
        # Extract stock symbols from the question using enhanced extractor
        symbols = await symbol_extractor.extract_symbols(question)
        
        if not symbols:
            # No specific symbols found, return general market data
            return MarketData(
                current_price=0.0,
                pe_ratio=0.0,
                sector="General Market",
                change_percent=0.0,
                volume=0,
                symbol="MARKET"
            )
        
        # Use the first symbol found for detailed analysis
        primary_symbol = symbols[0]
        
        # Get symbol information
        symbol_info = symbol_extractor.get_symbol_info(primary_symbol)
        
        # Try to get from cache first
        try:
            cached_data = await recommendation_service.get_recommendation(primary_symbol, force_refresh=False)
            if cached_data and 'market_data' in cached_data.get('data_sources', {}):
                logger.info(f"Using cached market data for {primary_symbol}")
                # Return cached market data if available
                return MarketData(
                    current_price=cached_data.get('current_price', 0.0),
                    pe_ratio=cached_data.get('pe_ratio', 0.0),
                    sector=cached_data.get('sector', 'Unknown'),
                    change_percent=cached_data.get('change_percent', 0.0),
                    volume=cached_data.get('volume', 0),
                    symbol=primary_symbol
                )
        except Exception as e:
            logger.warning(f"Cache lookup failed for {primary_symbol}: {e}")
        
        # Fallback to live data if cache miss or error
        logger.info(f"Fetching live market data for {primary_symbol}")
        
        # Initialize services
        polygon_service = PolygonService()
        finnhub_service = FinnhubService()
        
        # Try Polygon first, then Finnhub as fallback
        try:
            # Get real-time quote
            quote = await polygon_service.get_quote(primary_symbol)
            if quote and 'last' in quote:
                current_price = quote['last']
                change_percent = calculate_change_percent(quote)
                
                # Get company info for sector and P/E
                company_info = await polygon_service.get_company_info(primary_symbol)
                sector = company_info.get('sector', 'Unknown') if company_info else 'Unknown'
                pe_ratio = company_info.get('pe_ratio', 0.0) if company_info else 0.0
                volume = quote.get('volume', 0)
                
                return MarketData(
                    current_price=current_price,
                    pe_ratio=pe_ratio,
                    sector=sector,
                    change_percent=change_percent,
                    volume=volume,
                    symbol=primary_symbol
                )
        except Exception as e:
            logger.warning(f"Polygon failed for {primary_symbol}: {e}")
        
        # Finnhub fallback
        try:
            quote = await finnhub_service.get_quote(primary_symbol)
            if quote and 'c' in quote:
                current_price = quote['c']
                change_percent = calculate_finnhub_change(quote)
                
                return MarketData(
                    current_price=current_price,
                    pe_ratio=0.0,  # Finnhub doesn't provide P/E in basic quote
                    sector='Unknown',
                    change_percent=change_percent,
                    volume=quote.get('v', 0),
                    symbol=primary_symbol
                )
        except Exception as e:
            logger.warning(f"Finnhub failed for {primary_symbol}: {e}")
        
        # Final fallback - return basic data
        logger.warning(f"All data sources failed for {primary_symbol}, using fallback")
        return MarketData(
            current_price=0.0,
            pe_ratio=0.0,
            sector='Unknown',
            change_percent=0.0,
            volume=0,
            symbol=primary_symbol
        )
        
    except Exception as e:
        logger.error(f"Market agent error: {e}")
        return MarketData(
            current_price=0.0,
            pe_ratio=0.0,
            sector="Error",
            change_percent=0.0,
            volume=0,
            symbol="ERROR"
        )

# Sentiment Agent
async def sentiment_agent_analyze(question: str) -> SentimentData:
    """Sentiment analysis agent"""
    try:
        # Extract symbols for context
        symbols = await symbol_extractor.extract_symbols(question)
        
        # Mock sentiment analysis - in production this would use FinBERT
        sentiment_score = 0.6  # Neutral to slightly positive
        
        # Adjust sentiment based on question content
        question_lower = question.lower()
        if any(word in question_lower for word in ['bullish', 'good', 'buy', 'positive', 'growth']):
            sentiment_score = 0.8
        elif any(word in question_lower for word in ['bearish', 'bad', 'sell', 'negative', 'decline']):
            sentiment_score = 0.3
        
        # Get competitors for found symbols
        competitors = []
        if symbols:
            for symbol in symbols:
                symbol_info = symbol_extractor.get_symbol_info(symbol)
                if symbol_info:
                    sector_symbols = symbol_extractor.get_sector_symbols(symbol_info.sector)
                    # Get top 3 competitors from same sector
                    sector_competitors = [s for s in sector_symbols if s != symbol][:3]
                    competitors.extend(sector_competitors)
        
        return SentimentData(
            positivity_score=sentiment_score,
            competitors=list(set(competitors)),  # Remove duplicates
            market_sentiment="bullish" if sentiment_score > 0.6 else "bearish" if sentiment_score < 0.4 else "neutral",
            news_count=len(symbols) * 5  # Mock news count
        )
        
    except Exception as e:
        logger.error(f"Sentiment agent error: {e}")
        return SentimentData(
            positivity_score=0.5,
            competitors=[],
            market_sentiment="neutral",
            news_count=0
        )

# User Profiling Agent
async def user_agent_get_profile(user_id: str) -> UserProfile:
    """User profiling agent"""
    try:
        # Mock user profile - in production this would query Neo4j
        profiles = {
            'demo_user': UserProfile(
                risk_level="balanced",
                tech_allocation=0.4,
                investment_horizon="5-10 years",
                portfolio_size="medium"
            ),
            'conservative_user': UserProfile(
                risk_level="conservative",
                tech_allocation=0.2,
                investment_horizon="10+ years",
                portfolio_size="large"
            ),
            'aggressive_user': UserProfile(
                risk_level="aggressive",
                tech_allocation=0.6,
                investment_horizon="3-5 years",
                portfolio_size="small"
            )
        }
        
        return profiles.get(user_id, profiles['demo_user'])
        
    except Exception as e:
        logger.error(f"User profiling agent error: {e}")
        return UserProfile()  # Return default profile

# Utility functions
def calculate_change_percent(market_data: dict) -> float:
    """Calculate percentage change from market data"""
    try:
        current = market_data.get('close', 0)
        previous = market_data.get('open', current)
        
        if previous > 0:
            return ((current - previous) / previous) * 100
        return 0.0
    except:
        return 0.0

def calculate_finnhub_change(quote_data: dict) -> float:
    """Calculate percentage change from Finnhub quote data"""
    try:
        current = quote_data.get('c', 0)
        previous = quote_data.get('pc', current)
        
        if previous > 0:
            return ((current - previous) / previous) * 100
        return 0.0
    except:
        return 0.0

def get_competitors(symbol: str) -> list:
    """Get competitor symbols for a given stock"""
    competitor_map = {
        'TSLA': ['F', 'GM', 'RIVN', 'LCID'],
        'AAPL': ['GOOGL', 'MSFT', 'SAMSUNG'],
        'NVDA': ['AMD', 'INTC', 'QCOM'],
        'GOOGL': ['MSFT', 'META', 'AAPL'],
        'MSFT': ['GOOGL', 'AAPL', 'ORCL']
    }
    
    return competitor_map.get(symbol, [])

def generate_formatted_response(question: str, recommendation: Recommendation, market: MarketData, sentiment: SentimentData) -> str:
    """Generate user-friendly formatted response"""
    try:
        response_parts = []
        
        # Add recommendation
        response_parts.append(f"Recommendation: {recommendation.decision}")
        
        # Add confidence
        confidence_percent = int(recommendation.confidence * 100)
        response_parts.append(f"Confidence: {confidence_percent}%")
        
        # Add reasoning
        if recommendation.reasoning:
            response_parts.append(f"Reasoning: {recommendation.reasoning}")
        
        # Add market context if available
        if market.symbol and market.symbol != "MARKET" and market.symbol != "ERROR":
            if market.current_price > 0:
                response_parts.append(f"Current Price: ${market.current_price:.2f}")
            if market.change_percent != 0:
                change_text = "up" if market.change_percent > 0 else "down"
                response_parts.append(f"Price Change: {market.change_percent:.2f}% {change_text}")
            if market.sector != "Unknown":
                response_parts.append(f"Sector: {market.sector}")
        
        # Add sentiment context
        if sentiment.market_sentiment != "neutral":
            response_parts.append(f"Market Sentiment: {sentiment.market_sentiment}")
        
        return " | ".join(response_parts)
        
    except Exception as e:
        logger.error(f"Error formatting response: {e}")
        return f"Recommendation: {recommendation.decision} | Confidence: {int(recommendation.confidence * 100)}%"

# Main MCP endpoint
@router.post("/ask")
async def ask_question(request: QuestionRequest):
    """Enhanced MCP endpoint with symbol validation and error handling"""
    try:
        logger.info(f"MCP question received: {request.question}")
        
        # Extract user context
        user_id = request.context.get('user_id', 'demo_user')
        
        # Enhanced symbol extraction and validation
        symbols = await symbol_extractor.extract_symbols(request.question)
        
        if not symbols:
            raise HTTPException(
                status_code=400,
                detail="No valid stock symbols detected. Please specify like 'What about NVDA?' or 'Is BLSH a good investment?'"
            )
        
        # Validate symbols exist in our knowledge base
        valid_symbols = []
        unknown_symbols = []
        
        for symbol in symbols:
            symbol_info = symbol_extractor.get_symbol_info(symbol)
            if symbol_info:
                valid_symbols.append(symbol)
            else:
                unknown_symbols.append(symbol)
                logger.warning(f"Unknown symbol detected: {symbol}")
        
        if not valid_symbols:
            raise HTTPException(
                status_code=404,
                detail=f"Symbol(s) not recognized: {', '.join(unknown_symbols)}. Please check the symbol and try again."
            )
        
        if unknown_symbols:
            logger.info(f"Proceeding with valid symbols: {valid_symbols}, ignoring unknown: {unknown_symbols}")
        
        # Concurrent execution of all agents
        market, sentiment, profile = await asyncio.gather(
            market_agent_execute(request.question),
            sentiment_agent_analyze(request.question),
            user_agent_get_profile(user_id)
        )
        
        # Business logic encapsulation
        recommendation_engine = RecommendationEngine(
            market_data=market,
            sentiment_data=sentiment,
            profile=profile
        )
        
        recommendation = recommendation_engine.generate()
        
        # Generate formatted response
        formatted_response = generate_formatted_response(
            request.question, recommendation, market, sentiment
        )
        
        # Return structured response
        return {
            "id": f"mcp_{datetime.now().timestamp()}",
            "type": "ai",
            "message": {
                "recommendation": recommendation.decision,
                "confidence": recommendation.confidence,
                "reasoning": recommendation.reasoning,
                "data_sources": {
                    "market": market.to_dict(),
                    "sentiment": sentiment.to_dict(),
                    "user_profile": profile.to_dict()
                },
                "formatted_response": formatted_response
            },
            "timestamp": datetime.now().isoformat(),
            "symbols_analyzed": valid_symbols,
            "symbols_ignored": unknown_symbols
        }
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        logger.error(f"MCP endpoint error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Symbol analysis service unavailable. Please try again later."
        )

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "MCP Financial Analysis",
        "version": "2.0.0"
    }
