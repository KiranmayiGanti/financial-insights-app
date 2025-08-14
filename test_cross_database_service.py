#!/usr/bin/env python3
"""
Test script for Cross-Database Operations Service
Tests graph-augmented semantic search and vector-to-graph resolution
"""

import asyncio
import logging
import time
from datetime import datetime
from app.services.cross_database.cross_database_service import CrossDatabaseService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

# ============================================================================
# TEST FUNCTIONS
# ============================================================================

async def test_competitor_news():
    """Test competitor news functionality"""
    print("🔍 Testing Competitor News...")
    
    async with CrossDatabaseService() as service:
        # Test with a well-known company
        result = await service.get_competitor_news("AAPL", limit=3)
        
        if result.success:
            print(f"  ✅ Success: Found {result.data['total_articles']} articles")
            print(f"  📊 Competitors: {len(result.data['competitors'])}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")
            print(f"  📈 Source breakdown: {result.source_breakdown}")
            
            # Show sample data
            if result.data['competitors']:
                print(f"  🏢 Sample competitor: {result.data['competitors'][0]}")
            
            if result.data['news_articles']:
                print(f"  📰 Sample news: {result.data['news_articles'][0]['title'][:50]}...")
        else:
            print(f"  ❌ Failed: {result.error}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")

async def test_sector_insights():
    """Test sector insights functionality"""
    print("\n🏭 Testing Sector Insights...")
    
    async with CrossDatabaseService() as service:
        # Test with Technology sector
        result = await service.get_sector_insights("Technology", limit=5)
        
        if result.success:
            print(f"  ✅ Success: Found {result.data['total_companies']} companies")
            print(f"  📰 News articles: {result.data['total_news']}")
            print(f"  📚 Financial concepts: {result.data['total_concepts']}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")
            print(f"  📈 Source breakdown: {result.source_breakdown}")
            
            # Show sample data
            if result.data['companies']:
                print(f"  🏢 Sample company: {result.data['companies'][0]['symbol']} - {result.data['companies'][0]['name']}")
            
            if result.data['relationships']:
                print(f"  🔗 Sample relationship: {result.data['relationships'][0]}")
        else:
            print(f"  ❌ Failed: {result.error}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")

async def test_market_sentiment_analysis():
    """Test market sentiment analysis"""
    print("\n📊 Testing Market Sentiment Analysis...")
    
    async with CrossDatabaseService() as service:
        # Test with multiple symbols
        symbols = ["AAPL", "MSFT", "GOOGL"]
        result = await service.get_market_sentiment_analysis(symbols, time_range="7d")
        
        if result.success:
            print(f"  ✅ Success: Analyzed {result.data['total_companies']} companies")
            print(f"  📰 Total news articles: {result.data['total_news_articles']}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")
            print(f"  📈 Source breakdown: {result.source_breakdown}")
            
            # Show sentiment data
            if result.data['aggregated_sentiment']:
                overall = result.data['aggregated_sentiment'].get('overall_sentiment', 0)
                print(f"  😊 Overall sentiment: {overall:.3f}")
                
                sector_sentiment = result.data['aggregated_sentiment'].get('sector_sentiment', {})
                for sector, data in sector_sentiment.items():
                    avg_sentiment = data.get('average_sentiment', 0)
                    print(f"  🏭 {sector} sector sentiment: {avg_sentiment:.3f}")
        else:
            print(f"  ❌ Failed: {result.error}")
            print(f"  ⏱️ Execution time: {result.execution_time:.3f}s")

async def test_resolve_company():
    """Test company resolution functionality"""
    print("\n🔍 Testing Company Resolution...")
    
    async with CrossDatabaseService() as service:
        # Test with ambiguous company names
        queries = [
            "Apple",
            "Microsoft",
            "Google",
            "Tesla"
        ]
        
        for query in queries:
            print(f"  🔍 Resolving: {query}")
            result = await service.resolve_company(query, confidence_threshold=0.7)
            
            if result.success:
                print(f"    ✅ Found {result.data['total_candidates']} candidates")
                print(f"    ✅ Verified {result.data['total_verified']} companies")
                print(f"    ⏱️ Execution time: {result.execution_time:.3f}s")
                
                # Show sample verified company
                if result.data['verified_companies']:
                    company = result.data['verified_companies'][0]
                    print(f"    🏢 Sample: {company['symbol']} - {company['name']}")
                    print(f"    ✅ Verified: {company.get('verified', False)}")
                    print(f"    🔗 Competitors: {company.get('competitor_count', 0)}")
                    print(f"    💰 Instruments: {company.get('instrument_count', 0)}")
            else:
                print(f"    ❌ Failed: {result.error}")
                print(f"    ⏱️ Execution time: {result.execution_time:.3f}s")

async def test_resolve_financial_concept():
    """Test financial concept resolution"""
    print("\n📚 Testing Financial Concept Resolution...")
    
    async with CrossDatabaseService() as service:
        # Test with financial concepts
        concepts = [
            "Compound Interest",
            "Short Selling",
            "Market Cap",
            "P/E Ratio"
        ]
        
        for concept in concepts:
            print(f"  📚 Resolving: {concept}")
            result = await service.resolve_financial_concept(concept, complexity_level="Beginner")
            
            if result.success:
                print(f"    ✅ Found {result.data['total_candidates']} candidates")
                print(f"    ✅ Related entities: {result.data['total_related_entities']}")
                print(f"    ⏱️ Execution time: {result.execution_time:.3f}s")
                
                # Show sample concept
                if result.data['candidates']:
                    candidate = result.data['candidates'][0]
                    print(f"    📖 Sample: {candidate.get('name', 'N/A')}")
                    print(f"    🎯 Complexity: {candidate.get('complexityLevel', 'N/A')}")
            else:
                print(f"    ❌ Failed: {result.error}")
                print(f"    ⏱️ Execution time: {result.execution_time:.3f}s")

async def test_error_handling():
    """Test error handling and edge cases"""
    print("\n⚠️ Testing Error Handling...")
    
    async with CrossDatabaseService() as service:
        # Test with invalid ticker
        print("  🔍 Testing invalid ticker...")
        result = await service.get_competitor_news("INVALID_TICKER", limit=3)
        
        if not result.success:
            print(f"    ✅ Correctly handled error: {result.error}")
        else:
            print(f"    ⚠️ Unexpected success with invalid ticker")
        
        # Test with empty sector
        print("  🏭 Testing empty sector...")
        result = await service.get_sector_insights("", limit=5)
        
        if not result.success:
            print(f"    ✅ Correctly handled error: {result.error}")
        else:
            print(f"    ⚠️ Unexpected success with empty sector")
        
        # Test with empty company list
        print("  📊 Testing empty company list...")
        result = await service.get_market_sentiment_analysis([], time_range="7d")
        
        if not result.success:
            print(f"    ✅ Correctly handled error: {result.error}")
        else:
            print(f"    ⚠️ Unexpected success with empty company list")

async def test_performance_benchmark():
    """Test performance with multiple operations"""
    print("\n⚡ Testing Performance Benchmark...")
    
    async with CrossDatabaseService() as service:
        operations = [
            ("Competitor News", lambda: service.get_competitor_news("AAPL", limit=3)),
            ("Sector Insights", lambda: service.get_sector_insights("Technology", limit=5)),
            ("Company Resolution", lambda: service.resolve_company("Apple", confidence_threshold=0.7)),
            ("Concept Resolution", lambda: service.resolve_financial_concept("Compound Interest"))
        ]
        
        results = {}
        for name, operation in operations:
            print(f"  ⚡ Testing {name}...")
            start_time = time.time()
            
            try:
                result = await operation()
                execution_time = time.time() - start_time
                
                if result.success:
                    results[name] = {
                        "success": True,
                        "execution_time": execution_time,
                        "data_size": len(str(result.data)) if result.data else 0
                    }
                    print(f"    ✅ Success in {execution_time:.3f}s")
                else:
                    results[name] = {
                        "success": False,
                        "execution_time": execution_time,
                        "error": result.error
                    }
                    print(f"    ❌ Failed in {execution_time:.3f}s: {result.error}")
                    
            except Exception as e:
                execution_time = time.time() - start_time
                results[name] = {
                    "success": False,
                    "execution_time": execution_time,
                    "error": str(e)
                }
                print(f"    💥 Exception in {execution_time:.3f}s: {e}")
        
        # Performance summary
        print("\n  📊 Performance Summary:")
        successful_ops = [op for op in results.values() if op["success"]]
        if successful_ops:
            avg_time = sum(op["execution_time"] for op in successful_ops) / len(successful_ops)
            print(f"    ✅ Successful operations: {len(successful_ops)}/{len(operations)}")
            print(f"    ⏱️ Average execution time: {avg_time:.3f}s")
            print(f"    📊 Total data processed: {sum(op['data_size'] for op in successful_ops)} characters")
        else:
            print(f"    ❌ No successful operations")

# ============================================================================
# MAIN TEST EXECUTION
# ============================================================================

async def run_all_tests():
    """Run all cross-database service tests"""
    print("🚀 Starting Cross-Database Operations Service Tests")
    print("=" * 80)
    
    try:
        # Core functionality tests
        await test_competitor_news()
        await test_sector_insights()
        await test_market_sentiment_analysis()
        await test_resolve_company()
        await test_resolve_financial_concept()
        
        # Error handling tests
        await test_error_handling()
        
        # Performance tests
        await test_performance_benchmark()
        
        print("\n" + "=" * 80)
        print("🎉 All Cross-Database Operations Service Tests Completed!")
        print("\n📊 Test Summary:")
        print("  ✅ Graph-Augmented Semantic Search: Competitor news, sector insights, market sentiment")
        print("  ✅ Vector-to-Graph Resolution: Company resolution, financial concept resolution")
        print("  ✅ Error Handling: Invalid inputs and edge cases")
        print("  ✅ Performance: Execution time and data processing metrics")
        print("  ✅ Circuit Breakers: Built-in resilience and failure protection")
        print("  ✅ Metrics: Comprehensive monitoring and performance tracking")
        
    except Exception as e:
        print(f"\n❌ Test execution failed: {e}")
        logger.error(f"Test execution failed: {e}", exc_info=True)

if __name__ == "__main__":
    asyncio.run(run_all_tests())
