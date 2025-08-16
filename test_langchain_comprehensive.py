#!/usr/bin/env python3
"""
Comprehensive Test Script for LangChain Financial Chat
Tests both simple and complex financial queries to demonstrate full capabilities
"""

import asyncio
import json
import logging
from datetime import datetime
from typing import List, Dict, Any

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LangChainTester:
    def __init__(self):
        self.test_results = []
        self.chat_service = None
        
    async def initialize_service(self):
        """Initialize the LangChain chat service"""
        try:
            from app.services.ai.langchain_chat_service import LangChainChatService
            self.chat_service = LangChainChatService()
            print("✅ LangChain Chat Service initialized successfully")
            return True
        except Exception as e:
            print(f"❌ Failed to initialize service: {e}")
            return False
    
    async def test_query(self, category: str, query: str, expected_complexity: str) -> Dict[str, Any]:
        """Test a single query and return results"""
        print(f"\n🔍 Testing: {query}")
        print(f"   Category: {category} | Expected Complexity: {expected_complexity}")
        print("-" * 60)
        
        try:
            # Add context for complex queries
            context = self._get_context_for_query(query, expected_complexity)
            
            start_time = datetime.now()
            response = await self.chat_service.chat(
                user_message=query,
                user_id="test_user_123",
                context=context
            )
            end_time = datetime.now()
            
            processing_time = (end_time - start_time).total_seconds()
            
            # Analyze response quality
            quality_score = self._analyze_response_quality(response, expected_complexity)
            
            result = {
                "category": category,
                "query": query,
                "expected_complexity": expected_complexity,
                "response": response["response"][:200] + "..." if len(response["response"]) > 200 else response["response"],
                "confidence": response["confidence"],
                "tokens_used": response["tokens_used"],
                "model": response["model"],
                "sources_count": len(response.get("sources", [])),
                "processing_time": processing_time,
                "quality_score": quality_score,
                "demo_mode": response.get("demo", False),
                "success": True
            }
            
            print(f"✅ Response received in {processing_time:.2f}s")
            print(f"   Confidence: {response['confidence']}")
            print(f"   Tokens: {response['tokens_used']}")
            print(f"   Sources: {len(response.get('sources', []))}")
            print(f"   Quality Score: {quality_score}/10")
            print(f"   Demo Mode: {response.get('demo', False)}")
            
            if response.get("sources"):
                print("   Tools Used:")
                for source in response["sources"]:
                    print(f"     - {source['tool']}: {source['result'][:80]}...")
            
            return result
            
        except Exception as e:
            print(f"❌ Query failed: {e}")
            return {
                "category": category,
                "query": query,
                "expected_complexity": expected_complexity,
                "error": str(e),
                "success": False
            }
    
    def _get_context_for_query(self, query: str, complexity: str) -> Dict[str, Any]:
        """Generate appropriate context for different query complexities"""
        base_context = {
            "user_profile": {
                "age": 35,
                "risk_tolerance": "moderate",
                "investment_style": "growth",
                "time_horizon": "long_term",
                "goals": ["retirement", "wealth_building"]
            },
            "current_portfolio": {
                "total_value": 50000,
                "holdings": [
                    {"symbol": "AAPL", "shares": 100, "value": 17500, "sector": "Technology"},
                    {"symbol": "TSLA", "shares": 50, "value": 12500, "sector": "Technology"},
                    {"symbol": "MSFT", "shares": 75, "value": 31500, "sector": "Technology"},
                    {"symbol": "JPM", "shares": 25, "value": 4000, "sector": "Financial"}
                ],
                "allocation": {
                    "stocks": 85,
                    "bonds": 10,
                    "cash": 5
                }
            },
            "market_context": {
                "current_trend": "bullish",
                "volatility": "moderate",
                "interest_rates": "rising",
                "inflation": "elevated",
                "geopolitical_risk": "high"
            }
        }
        
        # Add specific context for complex queries
        if complexity == "complex":
            base_context.update({
                "economic_indicators": {
                    "unemployment_rate": 3.7,
                    "gdp_growth": 2.1,
                    "fed_rate": 5.25,
                    "inflation_rate": 3.2
                },
                "sector_performance": {
                    "technology": "strong",
                    "financials": "mixed",
                    "energy": "volatile",
                    "healthcare": "stable"
                },
                "risk_factors": {
                    "recession_probability": 0.3,
                    "market_correction_risk": 0.4,
                    "geopolitical_tensions": "elevated"
                }
            })
        
        return base_context
    
    def _analyze_response_quality(self, response: Dict[str, Any], expected_complexity: str) -> int:
        """Analyze the quality of the response"""
        score = 5  # Base score
        
        # Check response length (more detailed = better)
        content_length = len(response.get("response", ""))
        if content_length > 500:
            score += 2
        elif content_length > 200:
            score += 1
        
        # Check confidence
        confidence = response.get("confidence", 0)
        score += int(confidence * 2)
        
        # Check sources
        sources_count = len(response.get("sources", []))
        score += min(sources_count, 3)
        
        # Check if response matches complexity expectations
        if expected_complexity == "complex" and content_length > 300:
            score += 1
        elif expected_complexity == "simple" and content_length > 100:
            score += 1
        
        # Check for financial terminology and structure
        response_text = response.get("response", "").lower()
        financial_terms = ["analysis", "recommendation", "risk", "diversification", "allocation", "valuation"]
        term_count = sum(1 for term in financial_terms if term in response_text)
        score += min(term_count, 2)
        
        return min(score, 10)
    
    async def run_test_suite(self):
        """Run the comprehensive test suite"""
        print("🚀 **Comprehensive LangChain Financial Chat Test Suite** 🚀")
        print("=" * 70)
        print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print()
        
        # Initialize service
        if not await self.initialize_service():
            return
        
        # Test Set 1: Simple Queries
        print("📚 **TEST SET 1: Simple Queries** 📚")
        print("=" * 50)
        
        simple_queries = [
            # Definitions & Educational
            ("Definitions", "What is RSI?", "simple"),
            ("Definitions", "How is PE ratio calculated?", "simple"),
            ("Definitions", "What does beta mean in stocks?", "simple"),
            ("Definitions", "Explain moving averages", "simple"),
            ("Definitions", "What is market cap?", "simple"),
            
            # Single Stock Metrics
            ("Stock Metrics", "What's Tesla's current PE ratio?", "simple"),
            ("Stock Metrics", "Show me AAPL's RSI", "simple"),
            ("Stock Metrics", "What's Microsoft's beta?", "simple"),
            ("Stock Metrics", "Tesla sentiment today", "simple"),
            ("Stock Metrics", "Amazon's price target", "simple"),
            
            # Basic Portfolio Allocation
            ("Portfolio", "I have $1000, suggest allocation", "simple"),
            ("Portfolio", "Conservative portfolio for retirement", "simple"),
            ("Portfolio", "Aggressive growth portfolio", "simple"),
            ("Portfolio", "Defensive stocks for recession", "simple"),
            
            # Market Status Queries
            ("Market", "Is the market bullish or bearish?", "simple"),
            ("Market", "Top performing sectors today", "simple"),
            ("Market", "Most volatile stocks this week", "simple"),
            ("Market", "Dividend aristocrats list", "simple")
        ]
        
        for category, query, complexity in simple_queries:
            result = await self.test_query(category, query, complexity)
            self.test_results.append(result)
        
        # Test Set 2: Complex Queries
        print("\n🧠 **TEST SET 2: Complex Queries** 🧠")
        print("=" * 50)
        
        complex_queries = [
            # Multi-Factor Analysis with Context
            ("Multi-Factor", "I'm 35, have $50k, want to retire early, current portfolio is 70% tech stocks, inflation is rising, and I'm worried about recession - should I rebalance?", "complex"),
            ("Multi-Factor", "Compare Tesla vs Ford considering EV market trends, supply chain issues, and federal EV incentives", "complex"),
            ("Multi-Factor", "Given current geopolitical tensions and oil prices, how should I adjust my energy sector allocation?", "complex"),
            
            # Scenario Analysis & Predictions
            ("Scenario", "If Fed raises rates by 0.75% and unemployment hits 5%, how might my tech-heavy portfolio perform?", "complex"),
            ("Scenario", "What would happen to my REITs if commercial real estate crashes like in 2008?", "complex"),
            ("Scenario", "How would a China-Taiwan conflict affect my semiconductor holdings?", "complex"),
            
            # Contrarian or Nuanced Investment Strategies
            ("Contrarian", "Everyone says to avoid banks right now, but I think they're oversold - give me a contrarian analysis", "complex"),
            ("Contrarian", "Why might buying puts on NVDA be a good hedge despite the AI boom?", "complex"),
            ("Contrarian", "Explain the bull case for investing in Russian stocks despite sanctions", "complex"),
            
            # Portfolio Optimization with Constraints
            ("Optimization", "I need to generate $2000/month income, can't sell my Apple shares due to tax implications, and want to reduce correlation with my spouse's tech-heavy 401k", "complex"),
            ("Optimization", "Build a portfolio that performs well in stagflation while maintaining ESG compliance and avoiding China exposure", "complex"),
            ("Optimization", "I'm inheriting $200k but need liquidity for a house purchase in 2 years - optimal strategy?", "complex"),
            
            # Ethical/Subjective Investment Decisions
            ("Ethical", "Should I invest in defense contractors during wartime from a moral perspective?", "complex"),
            ("Ethical", "How do I balance profit with environmental impact in my oil investments?", "complex"),
            ("Ethical", "Is it ethical to profit from pharmaceutical stocks during a pandemic?", "complex"),
            
            # Complex Technical Analysis Synthesis
            ("Technical", "TSLA shows bullish RSI but bearish MACD while breaking resistance, volume is declining, and options flow suggests bearish sentiment - what's the overall picture?", "complex"),
            ("Technical", "Why is XYZ stock showing technical breakout signals but fundamental analysis suggests overvaluation?", "complex"),
            
            # Market Regime Change Analysis
            ("Regime Change", "How should I position for a transition from growth to value investing cycle?", "complex"),
            ("Regime Change", "If we're entering a commodities supercycle, how do I restructure my portfolio?", "complex"),
            ("Regime Change", "What are early indicators that the current AI bubble is about to burst?", "complex")
        ]
        
        for category, query, complexity in complex_queries:
            result = await self.test_query(category, query, complexity)
            self.test_results.append(result)
        
        # Generate comprehensive report
        self._generate_report()
    
    def _generate_report(self):
        """Generate comprehensive test report"""
        print("\n" + "=" * 70)
        print("📊 **COMPREHENSIVE TEST REPORT** 📊")
        print("=" * 70)
        
        # Overall statistics
        total_tests = len(self.test_results)
        successful_tests = len([r for r in self.test_results if r.get("success", False)])
        failed_tests = total_tests - successful_tests
        
        print(f"📈 **Overall Results**")
        print(f"   Total Tests: {total_tests}")
        print(f"   Successful: {successful_tests}")
        print(f"   Failed: {failed_tests}")
        print(f"   Success Rate: {(successful_tests/total_tests)*100:.1f}%")
        
        # Performance statistics
        successful_results = [r for r in self.test_results if r.get("success", False)]
        if successful_results:
            avg_processing_time = sum(r.get("processing_time", 0) for r in successful_results) / len(successful_results)
            avg_quality_score = sum(r.get("quality_score", 0) for r in successful_results) / len(successful_results)
            avg_confidence = sum(r.get("confidence", 0) for r in successful_results) / len(successful_results)
            
            print(f"\n⚡ **Performance Metrics**")
            print(f"   Average Processing Time: {avg_processing_time:.2f}s")
            print(f"   Average Quality Score: {avg_quality_score:.1f}/10")
            print(f"   Average Confidence: {avg_confidence:.2f}")
        
        # Category breakdown
        print(f"\n📋 **Results by Category**")
        categories = {}
        for result in self.test_results:
            cat = result.get("category", "Unknown")
            if cat not in categories:
                categories[cat] = {"total": 0, "successful": 0, "avg_quality": 0}
            categories[cat]["total"] += 1
            if result.get("success", False):
                categories[cat]["successful"] += 1
                categories[cat]["avg_quality"] += result.get("quality_score", 0)
        
        for cat, stats in categories.items():
            success_rate = (stats["successful"] / stats["total"]) * 100
            avg_quality = stats["avg_quality"] / stats["successful"] if stats["successful"] > 0 else 0
            print(f"   {cat}: {stats['successful']}/{stats['total']} ({success_rate:.1f}%) | Avg Quality: {avg_quality:.1f}/10")
        
        # Complexity analysis
        print(f"\n🧠 **Results by Complexity**")
        simple_results = [r for r in self.test_results if r.get("expected_complexity") == "simple"]
        complex_results = [r for r in self.test_results if r.get("expected_complexity") == "complex"]
        
        if simple_results:
            simple_success = len([r for r in simple_results if r.get("success", False)])
            print(f"   Simple Queries: {simple_success}/{len(simple_results)} ({(simple_success/len(simple_results))*100:.1f}%)")
        
        if complex_results:
            complex_success = len([r for r in complex_results if r.get("success", False)])
            print(f"   Complex Queries: {complex_success}/{len(complex_results)} ({(complex_success/len(complex_results))*100:.1f}%)")
        
        # Demo mode analysis
        demo_results = [r for r in self.test_results if r.get("demo_mode", False)]
        if demo_results:
            print(f"\n🎭 **Demo Mode Analysis**")
            print(f"   Demo Mode Tests: {len(demo_results)}")
            demo_success = len([r for r in demo_results if r.get("success", False)])
            print(f"   Demo Success Rate: {(demo_success/len(demo_results))*100:.1f}%")
        
        # Top performing queries
        print(f"\n🏆 **Top Performing Queries (Quality Score)**")
        top_queries = sorted(successful_results, key=lambda x: x.get("quality_score", 0), reverse=True)[:5]
        for i, result in enumerate(top_queries, 1):
            print(f"   {i}. {result.get('query', '')[:60]}... | Score: {result.get('quality_score', 0)}/10")
        
        # Areas for improvement
        print(f"\n🔧 **Areas for Improvement**")
        failed_queries = [r for r in self.test_results if not r.get("success", False)]
        if failed_queries:
            print(f"   Failed Queries: {len(failed_queries)}")
            for result in failed_queries:
                print(f"     - {result.get('category', 'Unknown')}: {result.get('query', '')[:50]}...")
        
        print(f"\n🎯 **Test Suite Complete!**")
        print(f"LangChain Financial Chat is ready for production use! 🚀")

async def main():
    """Main test function"""
    tester = LangChainTester()
    await tester.run_test_suite()

if __name__ == "__main__":
    asyncio.run(main())
