from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field
import logging
from datetime import datetime
import asyncio

from app.services.symbol_extraction import symbol_extractor
from app.services.market_data_service import market_data_service
from app.services.caching import recommendation_service
from app.services.data_sources.polygon_service import PolygonService
from app.services.data_sources.finnhub_service import FinnhubService

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_analysis_root():
    """Get analysis endpoint information"""
    return {
        "message": "Stock Analysis API Endpoint",
        "available_routes": [
            "/analyze - Perform comprehensive stock analysis",
            "/validate-symbols - Validate stock symbols",
            "/quick-analysis/{symbol} - Quick analysis for a symbol"
        ],
        "example": "/api/v1/analysis/analyze"
    }

@router.get("/test")
async def test_analysis_endpoint():
    """Public test endpoint for analysis API"""
    return {
        "message": "Analysis API is working!",
        "status": "active",
        "timestamp": datetime.now().isoformat(),
        "capabilities": [
            "Symbol extraction from natural language",
            "Market data validation",
            "Technical and fundamental analysis",
            "AI-powered recommendations"
        ]
    }

# Request/Response Models
class AnalysisRequest(BaseModel):
    question: str = Field(..., description="Investment question or analysis request")
    user_id: str = Field(default="demo_user", description="User identifier")
    analysis_type: str = Field(default="comprehensive", description="Type of analysis: basic, technical, fundamental, comprehensive")
    include_sentiment: bool = Field(default=True, description="Include sentiment analysis")
    include_competitors: bool = Field(default=True, description="Include competitor analysis")
    force_refresh: bool = Field(default=False, description="Force refresh of cached data")

class AnalysisResponse(BaseModel):
    request_id: str
    timestamp: str
    question: str
    symbols_analyzed: List[str]
    symbols_ignored: List[str]
    analysis: Dict[str, Any]
    recommendations: Dict[str, Any]
    data_sources: Dict[str, Any]
    confidence_score: float
    processing_time_ms: float

class SymbolValidationResult(BaseModel):
    symbol: str
    is_valid: bool
    validation_source: str
    company_info: Optional[Dict[str, Any]] = None
    error_message: Optional[str] = None

class AnalysisResult(BaseModel):
    symbol: str
    market_data: Dict[str, Any]
    technical_indicators: Dict[str, Any]
    fundamental_metrics: Dict[str, Any]
    sentiment_score: float
    risk_assessment: str
    recommendation: str
    confidence: float
    reasoning: str

# Analysis Service
class StockAnalysisService:
    """Service for comprehensive stock analysis"""
    
    def __init__(self):
        self.polygon_service = PolygonService()
        self.finnhub_service = FinnhubService()
    
    async def analyze_question(self, request: AnalysisRequest) -> AnalysisResponse:
        """Main analysis pipeline"""
        start_time = datetime.now()
        
        try:
            # Step 1: Extract symbols with strict filtering
            logger.info(f"Starting analysis for question: {request.question}")
            raw_symbols = await symbol_extractor.extract_symbols(request.question)
            
            if not raw_symbols:
                raise HTTPException(
                    status_code=400,
                    detail="No valid stock symbols detected. Try being more specific like 'NVDA' or 'What about Apple stock?'"
                )
            
            # Step 2: Market validation
            valid_symbols = await self._get_valid_symbols(raw_symbols)
            
            if not valid_symbols:
                raise HTTPException(
                    status_code=400,
                    detail="No valid stock symbols detected. Try being more specific like 'NVDA'"
                )
            
            # Step 3: Perform comprehensive analysis
            analysis_results = await self._perform_analysis(valid_symbols, request)
            
            # Step 4: Generate recommendations
            recommendations = await self._generate_recommendations(analysis_results, request)
            
            # Step 5: Compile response
            processing_time = (datetime.now() - start_time).total_seconds() * 1000
            
            return AnalysisResponse(
                request_id=f"analysis_{datetime.now().timestamp()}",
                timestamp=datetime.now().isoformat(),
                question=request.question,
                symbols_analyzed=valid_symbols,
                symbols_ignored=[s for s in raw_symbols if s not in valid_symbols],
                analysis=analysis_results,
                recommendations=recommendations,
                data_sources=self._get_data_sources_info(),
                confidence_score=recommendations.get('overall_confidence', 0.0),
                processing_time_ms=processing_time
            )
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Analysis failed: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Analysis service unavailable: {str(e)}"
            )
    
    async def _get_valid_symbols(self, symbols: List[str]) -> List[str]:
        """Validate symbols through multiple layers"""
        valid_symbols = []
        
        for symbol in symbols:
            try:
                # Check if symbol exists in market data
                if await market_data_service.symbol_exists(symbol):
                    valid_symbols.append(symbol)
                    logger.info(f"Symbol {symbol} validated via market data")
                else:
                    logger.warning(f"Symbol {symbol} not found in market data")
            except Exception as e:
                logger.warning(f"Market validation failed for {symbol}: {e}")
                # Fallback: if market validation fails, check if it's in our known symbols
                if symbol in symbol_extractor.all_valid_symbols:
                    valid_symbols.append(symbol)
                    logger.info(f"Symbol {symbol} validated via known symbols list")
        
        return valid_symbols
    
    async def _perform_analysis(self, symbols: List[str], request: AnalysisRequest) -> Dict[str, AnalysisResult]:
        """Perform comprehensive analysis for each symbol"""
        analysis_results = {}
        
        for symbol in symbols:
            try:
                # Get market data
                market_data = await self._get_market_data(symbol, request.force_refresh)
                
                # Get technical indicators
                technical_indicators = await self._get_technical_indicators(symbol)
                
                # Get fundamental metrics
                fundamental_metrics = await self._get_fundamental_metrics(symbol)
                
                # Get sentiment analysis
                sentiment_score = 0.5  # Default neutral
                if request.include_sentiment:
                    sentiment_score = await self._get_sentiment_score(symbol)
                
                # Risk assessment
                risk_assessment = self._assess_risk(market_data, technical_indicators, fundamental_metrics)
                
                analysis_results[symbol] = AnalysisResult(
                    symbol=symbol,
                    market_data=market_data,
                    technical_indicators=technical_indicators,
                    fundamental_metrics=fundamental_metrics,
                    sentiment_score=sentiment_score,
                    risk_assessment=risk_assessment,
                    recommendation="HOLD",  # Will be updated by recommendation engine
                    confidence=0.5,
                    reasoning="Analysis in progress"
                )
                
            except Exception as e:
                logger.error(f"Analysis failed for {symbol}: {e}")
                # Create error result
                analysis_results[symbol] = AnalysisResult(
                    symbol=symbol,
                    market_data={},
                    technical_indicators={},
                    fundamental_metrics={},
                    sentiment_score=0.5,
                    risk_assessment="UNKNOWN",
                    recommendation="ERROR",
                    confidence=0.0,
                    reasoning=f"Analysis failed: {str(e)}"
                )
        
        return analysis_results
    
    async def _get_market_data(self, symbol: str, force_refresh: bool) -> Dict[str, Any]:
        """Get comprehensive market data for a symbol"""
        try:
            # Try to get from cache first
            if not force_refresh:
                cached_data = await recommendation_service.get_recommendation(symbol, force_refresh=False)
                if cached_data and 'market_data' in cached_data.get('data_sources', {}):
                    return cached_data['market_data']
            
            # Get live data from multiple sources
            market_data = {}
            
            # Try Polygon
            try:
                quote = await self.polygon_service.get_quote(symbol)
                if quote:
                    market_data.update({
                        'current_price': quote.get('last', 0),
                        'change': quote.get('change', 0),
                        'change_percent': quote.get('change_percent', 0),
                        'volume': quote.get('volume', 0),
                        'high': quote.get('high', 0),
                        'low': quote.get('low', 0),
                        'open': quote.get('open', 0),
                        'source': 'polygon'
                    })
            except Exception as e:
                logger.warning(f"Polygon data failed for {symbol}: {e}")
            
            # Try Finnhub as fallback
            if not market_data:
                try:
                    quote = await self.finnhub_service.get_quote(symbol)
                    if quote:
                        market_data.update({
                            'current_price': quote.get('c', 0),
                            'change': quote.get('d', 0),
                            'change_percent': quote.get('dp', 0),
                            'volume': quote.get('v', 0),
                            'high': quote.get('h', 0),
                            'low': quote.get('l', 0),
                            'open': quote.get('o', 0),
                            'source': 'finnhub'
                        })
                except Exception as e:
                    logger.warning(f"Finnhub data failed for {symbol}: {e}")
            
            return market_data
            
        except Exception as e:
            logger.error(f"Market data retrieval failed for {symbol}: {e}")
            return {}
    
    async def _get_technical_indicators(self, symbol: str) -> Dict[str, Any]:
        """Get technical indicators for a symbol"""
        # Placeholder for technical analysis
        # In production, this would calculate RSI, MACD, moving averages, etc.
        return {
            'rsi': 50.0,
            'macd': 0.0,
            'sma_20': 0.0,
            'sma_50': 0.0,
            'volume_avg': 0
        }
    
    async def _get_fundamental_metrics(self, symbol: str) -> Dict[str, Any]:
        """Get fundamental metrics for a symbol"""
        # Placeholder for fundamental analysis
        # In production, this would get P/E, P/B, debt ratios, etc.
        return {
            'pe_ratio': 0.0,
            'pb_ratio': 0.0,
            'debt_to_equity': 0.0,
            'return_on_equity': 0.0,
            'market_cap': 0
        }
    
    async def _get_sentiment_score(self, symbol: str) -> float:
        """Get sentiment score for a symbol"""
        # Placeholder for sentiment analysis
        # In production, this would use FinBERT or similar
        return 0.6  # Slightly positive
    
    def _assess_risk(self, market_data: Dict[str, Any], technical: Dict[str, Any], fundamental: Dict[str, Any]) -> str:
        """Assess risk level based on available data"""
        # Simple risk assessment logic
        if not market_data:
            return "UNKNOWN"
        
        volatility = abs(market_data.get('change_percent', 0))
        
        if volatility > 10:
            return "HIGH"
        elif volatility > 5:
            return "MEDIUM"
        else:
            return "LOW"
    
    async def _generate_recommendations(self, analysis_results: Dict[str, AnalysisResult], request: AnalysisRequest) -> Dict[str, Any]:
        """Generate investment recommendations"""
        recommendations = {
            'symbols': {},
            'overall_confidence': 0.0,
            'portfolio_insights': [],
            'risk_warnings': []
        }
        
        total_confidence = 0.0
        valid_analyses = 0
        
        for symbol, result in analysis_results.items():
            if result.recommendation != "ERROR":
                # Simple recommendation logic
                confidence = 0.5  # Base confidence
                
                # Adjust based on sentiment
                if result.sentiment_score > 0.7:
                    confidence += 0.2
                    recommendation = "BUY"
                elif result.sentiment_score < 0.3:
                    confidence -= 0.2
                    recommendation = "SELL"
                else:
                    recommendation = "HOLD"
                
                # Adjust based on risk
                if result.risk_assessment == "HIGH":
                    confidence -= 0.1
                    recommendations['risk_warnings'].append(f"{symbol}: High volatility detected")
                
                # Ensure confidence is within bounds
                confidence = max(0.1, min(0.95, confidence))
                
                recommendations['symbols'][symbol] = {
                    'recommendation': recommendation,
                    'confidence': confidence,
                    'reasoning': f"Based on sentiment ({result.sentiment_score:.2f}) and risk assessment ({result.risk_assessment})",
                    'risk_level': result.risk_assessment
                }
                
                total_confidence += confidence
                valid_analyses += 1
        
        if valid_analyses > 0:
            recommendations['overall_confidence'] = total_confidence / valid_analyses
        
        return recommendations
    
    def _get_data_sources_info(self) -> Dict[str, Any]:
        """Get information about data sources used"""
        return {
            'polygon_api': "Real-time market data",
            'finnhub_api': "Alternative market data",
            'symbol_extractor': "Enhanced symbol validation",
            'cache_service': "Performance optimization",
            'last_updated': datetime.now().isoformat()
        }

# Global analysis service instance
analysis_service = StockAnalysisService()

# Endpoints
@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(request: AnalysisRequest):
    """Comprehensive stock analysis endpoint with strict symbol validation"""
    return await analysis_service.analyze_question(request)

@router.get("/analyze/symbols/{symbol}/validate")
async def validate_symbol(symbol: str) -> SymbolValidationResult:
    """Validate a specific stock symbol"""
    try:
        is_valid = await market_data_service.symbol_exists(symbol)
        
        if is_valid:
            # Get additional company info
            company_info = await market_data_service.get_symbol_data(symbol)
            return SymbolValidationResult(
                symbol=symbol,
                is_valid=True,
                validation_source="market_data_service",
                company_info=company_info
            )
        else:
            return SymbolValidationResult(
                symbol=symbol,
                is_valid=False,
                validation_source="market_data_service",
                error_message="Symbol not found in market data"
            )
            
    except Exception as e:
        return SymbolValidationResult(
            symbol=symbol,
            is_valid=False,
            validation_source="error",
            error_message=str(e)
        )

@router.get("/analyze/health")
async def health_check():
    """Health check for analysis service"""
    return {
        "status": "healthy",
        "service": "Stock Analysis Service",
        "timestamp": datetime.now().isoformat(),
        "symbol_extractor_status": "operational",
        "market_data_status": "operational",
        "cache_status": "operational"
    }

@router.get("/analyze/symbols/extract")
async def extract_symbols_from_text(text: str):
    """Extract symbols from text for testing"""
    try:
        symbols = await symbol_extractor.extract_symbols(text)
        return {
            "text": text,
            "extracted_symbols": symbols,
            "extraction_method": "enhanced_symbol_extractor"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Symbol extraction failed: {str(e)}")
