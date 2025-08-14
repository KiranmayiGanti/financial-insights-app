#!/usr/bin/env python3
"""
Enhanced Chatbot Agent with Market Data Integration
Combines AI-powered financial insights with real-time market data
"""

import asyncio
from datetime import datetime
from typing import Dict, Any, List, Optional
from openai import OpenAI
from loguru import logger

from .market_data import MarketDataService
from .market_detector import MarketDetector
from .response_templates import ResponseTemplates
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.chatbot.chatbot_agent import ChatbotAgent

class EnhancedChatbotAgent(ChatbotAgent):
    """Enhanced Chatbot Agent with real-time market data capabilities"""
    
    def __init__(self, neo4j_driver=None):
        super().__init__(neo4j_driver=neo4j_driver)
        
        # Initialize market data services
        self.market_data_service = MarketDataService()
        self.market_detector = MarketDetector()
        
        logger.info("Enhanced Chatbot Agent initialized with market data capabilities")
    
    async def answer(self, question: str) -> Dict[str, Any]:
        """Enhanced answer method with market data integration"""
        logger.info(f"Processing enhanced question: {question}")
        
        # Detect if question needs market data
        needs_market_data = self.market_detector.needs_market_data(question)
        market_context = self.market_detector.build_market_context(question)
        
        if needs_market_data and market_context.get("tickers"):
            # Handle market data questions
            return await self._handle_market_data_question(question, market_context)
        else:
            # Handle conceptual questions (fallback to base agent)
            return await super().answer(question)
    
    async def _handle_market_data_question(self, question: str, market_context: Dict[str, Any]) -> Dict[str, Any]:
        """Handle questions that require real-time market data"""
        try:
            primary_ticker = market_context.get("primary_ticker")
            if not primary_ticker:
                return await self._create_market_error_response("No valid ticker found in question")
            
            # Fetch market data and sentiment
            market_data = await self.market_data_service.get_stock_data(primary_ticker)
            sentiment_data = await self.market_data_service.get_market_sentiment(primary_ticker)
            
            # Check if question needs advanced metrics
            needs_advanced_metrics = self._needs_advanced_metrics(question)
            advanced_metrics = None
            
            if needs_advanced_metrics:
                advanced_metrics = await self.market_data_service.get_advanced_metrics(primary_ticker)
            
            # Get company name
            company_name = market_context.get("companies", {}).get(primary_ticker, primary_ticker)
            
            # Generate appropriate response based on question type
            if needs_advanced_metrics and advanced_metrics:
                answer = ResponseTemplates.generate_technical_analysis_response(
                    question=question,
                    market_data=market_data,
                    advanced_metrics=advanced_metrics,
                    company_name=company_name
                )
            else:
                answer = ResponseTemplates.generate_comprehensive_response(
                    question=question,
                    market_data=market_data,
                    sentiment_data=sentiment_data,
                    company_name=company_name
                )
            
            # Get Neo4j context for additional insights
            neo4j_context = await self._get_neo4j_context(question)
            
            # Build MCP-compliant response
            response = {
                "question": question,
                "answer": answer,
                "sources": self._build_market_sources(market_data, sentiment_data, neo4j_context, advanced_metrics),
                "context": {
                    "complexity": self.market_detector.get_question_complexity(question),
                    "market_data": {
                        "ticker": primary_ticker,
                        "company_name": company_name,
                        "data_source": market_data.get("source", "unknown"),
                        "reliability": market_data.get("reliable", False),
                        "last_updated": market_data.get("updated", "unknown")
                    },
                    "sentiment": {
                        "overall": sentiment_data.get("sentiment", "unknown"),
                        "confidence": sentiment_data.get("confidence", "low")
                    },
                    "advanced_metrics": {
                        "available": needs_advanced_metrics and advanced_metrics is not None,
                        "reliable": advanced_metrics.get("reliable", False) if advanced_metrics else False,
                        "includes": ["pe_ratio", "rsi", "macd"] if needs_advanced_metrics else []
                    },
                    "related_concepts": [c.get('concept', '') for c in neo4j_context if c.get('concept')],
                    "confidence": self._calculate_enhanced_confidence(market_data, sentiment_data, neo4j_context, advanced_metrics),
                    "timestamp": datetime.now().isoformat(),
                    "model": "llama2-via-ollama",
                    "enhanced": True
                }
            }
            
            logger.info(f"Generated enhanced market data response for {primary_ticker}")
            return response
            
        except Exception as e:
            logger.error(f"Error handling market data question: {e}")
            return await self._create_market_error_response(str(e))
    
    def _needs_advanced_metrics(self, question: str) -> bool:
        """Determine if question requires advanced financial metrics"""
        question_lower = question.lower()
        
        advanced_keywords = [
            "p/e ratio", "pe ratio", "price to earnings", "earnings multiple",
            "rsi", "relative strength index", "technical indicator",
            "macd", "moving average", "sma", "ema", "support", "resistance",
            "overbought", "oversold", "trend", "momentum", "oscillator"
        ]
        
        return any(keyword in question_lower for keyword in advanced_keywords)
    
    def _build_market_sources(self, market_data: Dict[str, Any], sentiment_data: Dict[str, Any], neo4j_context: List[Dict[str, Any]], advanced_metrics: Dict[str, Any] = None) -> List[str]:
        """Build comprehensive source list for market data responses"""
        sources = []
        
        # Add market data source
        if market_data.get("reliable"):
            source_name = market_data.get("source", "unknown").title()
            sources.append(f"market://{source_name}/{market_data.get('ticker', 'unknown')}")
        
        # Add sentiment source
        if sentiment_data.get("sentiment") != "unknown":
            sources.append(f"sentiment://{sentiment_data.get('ticker', 'unknown')}")
        
        # Add advanced metrics source
        if advanced_metrics and advanced_metrics.get("reliable"):
            sources.append(f"metrics://{advanced_metrics.get('source', 'unknown')}/{advanced_metrics.get('ticker', 'unknown')}")
        
        # Add Neo4j knowledge graph sources
        for context in neo4j_context:
            if context.get('id'):
                sources.append(f"neo4j://concepts/{context['id']}")
        
        return sources if sources else ["enhanced://market-data"]
    
    def _calculate_enhanced_confidence(self, market_data: Dict[str, Any], sentiment_data: Dict[str, Any], neo4j_context: List[Dict[str, Any]], advanced_metrics: Dict[str, Any] = None) -> float:
        """Calculate confidence score for enhanced responses"""
        confidence = 0.0
        
        # Market data reliability (30% weight)
        if market_data.get("reliable", False):
            confidence += 0.3
            if market_data.get("source") == "polygon":
                confidence += 0.05  # Bonus for real-time data
        
        # Sentiment confidence (20% weight)
        sentiment_conf = sentiment_data.get("confidence", "low")
        if sentiment_conf == "high":
            confidence += 0.2
        elif sentiment_conf == "medium":
            confidence += 0.15
        elif sentiment_conf == "low":
            confidence += 0.1
        
        # Advanced metrics reliability (30% weight)
        if advanced_metrics and advanced_metrics.get("reliable", False):
            confidence += 0.3
            if advanced_metrics.get("source") == "yfinance":
                confidence += 0.05  # Bonus for comprehensive data
        
        # Neo4j context richness (20% weight)
        if neo4j_context:
            context_score = min(len(neo4j_context) * 0.1, 0.2)
            confidence += context_score
        
        return min(confidence, 1.0)
    
    async def _create_market_error_response(self, error: str) -> Dict[str, Any]:
        """Create error response for market data failures"""
        error_answer = f"""
❌ **Market Data Error**
⚠️ **Issue**: {error}
💡 **Recommendation**: 
• Try rephrasing your question
• Check if the ticker symbol is correct
• Try again in a few minutes
• For conceptual questions, try asking without specific stock references
"""
        
        return {
            "question": "Market data request",
            "answer": error_answer,
            "sources": ["error://market-data"],
            "context": {
                "complexity": "beginner",
                "error": True,
                "error_message": error,
                "confidence": 0.0,
                "timestamp": datetime.now().isoformat(),
                "model": "llama2-via-ollama",
                "enhanced": False
            }
        }
    
    async def get_market_summary(self, tickers: List[str]) -> Dict[str, Any]:
        """Get market summary for multiple tickers"""
        try:
            market_data = await self.market_data_service.get_multiple_stocks(tickers)
            
            summary = {}
            for ticker, data in market_data.items():
                summary[ticker] = {
                    "price": ResponseTemplates.format_market_data_summary(data),
                    "reliable": data.get("reliable", False),
                    "source": data.get("source", "unknown")
                }
            
            return {
                "tickers": tickers,
                "summary": summary,
                "timestamp": datetime.now().isoformat(),
                "status": "success"
            }
            
        except Exception as e:
            logger.error(f"Error getting market summary: {e}")
            return {
                "tickers": tickers,
                "summary": {},
                "timestamp": datetime.now().isoformat(),
                "status": "error",
                "error": str(e)
            }
    
    def close(self):
        """Enhanced cleanup with market data service"""
        try:
            super().close()
            self.market_data_service.close()
            logger.info("Enhanced Chatbot Agent closed successfully")
        except Exception as e:
            logger.warning(f"Error closing Enhanced Chatbot Agent: {e}")
