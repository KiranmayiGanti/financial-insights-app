#!/usr/bin/env python3
"""
Test script for Phase 2: Market Data Ingestion Pipeline
Tests the ingestion of market data with fallback chains:
- Polygon.io → Marketstack.io → Finnhub.io
- All data stored in Neo4j for graph analytics
"""

import asyncio
import json
import logging
from datetime import datetime
from app.services.data_ingestion.market_data_ingestion import MarketDataIngestionService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

async def test_phase2_market_data():
    """Test the Phase 2 market data ingestion pipeline"""
    print("🚀 Testing Phase 2: Market Data Ingestion Pipeline")
    print("=" * 70)
    
    async with MarketDataIngestionService() as ingestion_service:
        try:
            # Test with a subset of symbols for faster testing
            test_symbols = [
                "AAPL", "MSFT", "GOOGL", "TSLA", "NVDA",  # Tech giants
                "JPM", "BAC", "WFC", "GS", "MS",           # Financial
                "XOM", "CVX", "COP", "EOG", "SLB",         # Energy
                "JNJ", "PFE", "UNH", "ABBV", "MRK"         # Healthcare
            ]
            
            print(f"📊 Testing with {len(test_symbols)} symbols")
            print("🔗 Testing fallback chain: Polygon → Marketstack → Finnhub")
            print()
            
            # Test the main ingestion method
            print("📊 Starting market data ingestion...")
            start_time = datetime.now()
            
            results = await ingestion_service.ingest_market_data(test_symbols)
            
            end_time = datetime.now()
            duration = (end_time - start_time).total_seconds()
            
            # Display results
            print(f"\n🏁 Ingestion completed in {duration:.2f} seconds")
            print(f"Overall Status: {results['overall_status'].upper()}")
            print(f"Start Time: {results['start_time']}")
            print(f"End Time: {results['end_time']}")
            
            # Market data ingestion results
            print(f"\n📊 Market Data Ingestion Results:")
            print(f"   Status: {results['market_data_ingestion']['status']}")
            print(f"   Symbols Processed: {results['market_data_ingestion']['count']}")
            if results['market_data_ingestion']['errors']:
                print(f"   Errors: {len(results['market_data_ingestion']['errors'])}")
                for error in results['market_data_ingestion']['errors'][:5]:  # Show first 5 errors
                    print(f"     - {error}")
            
            # Source breakdown
            print(f"\n🔗 Data Source Breakdown:")
            source_breakdown = results.get('source_breakdown', {})
            total_processed = sum(source_breakdown.values())
            
            if total_processed > 0:
                for source, count in source_breakdown.items():
                    percentage = (count / total_processed) * 100
                    print(f"   {source}: {count} symbols ({percentage:.1f}%)")
            else:
                print("   No data sources were successful")
            
            # Sample processed symbols
            if results['market_data_ingestion']['status'] == 'success' and 'processed_symbols' in results['market_data_ingestion']:
                processed_symbols = results['market_data_ingestion'].get('processed_symbols', [])
                if processed_symbols:
                    print(f"\n✅ Sample Processed Symbols:")
                    for symbol_info in processed_symbols[:5]:  # Show first 5
                        print(f"   - {symbol_info['symbol']}: {symbol_info['source']} ({symbol_info['data_type']})")
            
            # Overall assessment
            print(f"\n📊 Overall Assessment:")
            if results['overall_status'] == 'success':
                print("   ✅ SUCCESS: Market data ingestion completed successfully")
                print("   🔗 Fallback chain working as expected")
            elif results['overall_status'] == 'partial':
                print("   ⚠️ PARTIAL: Some market data ingestion completed")
                print("   🔗 Partial fallback chain functionality")
            else:
                print("   ❌ FAILED: Market data ingestion failed")
                print("   🔗 Fallback chain needs investigation")
            
            # Performance metrics
            print(f"\n⚡ Performance Metrics:")
            print(f"   Total Duration: {duration:.2f} seconds")
            if results['market_data_ingestion']['count'] > 0:
                symbol_rate = results['market_data_ingestion']['count'] / duration
                print(f"   Symbol Processing Rate: {symbol_rate:.2f} symbols/second")
            
            # Fallback chain analysis
            print(f"\n🔗 Fallback Chain Analysis:")
            if source_breakdown:
                primary_source = max(source_breakdown, key=source_breakdown.get)
                primary_count = source_breakdown[primary_source]
                primary_percentage = (primary_count / total_processed) * 100
                
                print(f"   Primary Source: {primary_source} ({primary_percentage:.1f}%)")
                
                if primary_percentage > 80:
                    print("   ✅ Excellent: Primary source handling most requests")
                elif primary_percentage > 60:
                    print("   ⚠️ Good: Primary source handling majority of requests")
                elif primary_percentage > 40:
                    print("   🔄 Moderate: Fallback sources being used frequently")
                else:
                    print("   🔄 High Fallback: Primary source having issues")
                
                # Check fallback usage
                fallback_sources = [s for s in source_breakdown.keys() if s != primary_source]
                fallback_usage = sum(source_breakdown[s] for s in fallback_sources)
                if fallback_usage > 0:
                    print(f"   🔄 Fallback Usage: {fallback_usage} symbols ({fallback_usage/total_processed*100:.1f}%)")
                    print("   ✅ Fallback chain is working as designed")
            
            # Recommendations
            print(f"\n💡 Recommendations:")
            if results['overall_status'] == 'success':
                if source_breakdown.get('Polygon', 0) > 0:
                    print("   - Polygon.io is working well as primary source")
                if source_breakdown.get('Marketstack', 0) > 0:
                    print("   - Marketstack.io is providing good fallback coverage")
                if source_breakdown.get('Finnhub', 0) > 0:
                    print("   - Finnhub.io is handling tertiary fallback cases")
                print("   - Phase 2 is ready for production use")
                print("   - Consider increasing symbol limits for broader coverage")
            elif results['overall_status'] == 'partial':
                print("   - Investigate failed data sources")
                print("   - Check API rate limits and credentials")
                print("   - Review error logs for specific issues")
                print("   - Verify database connectivity")
            else:
                print("   - Check all API connections and credentials")
                print("   - Verify database connectivity and permissions")
                print("   - Review error logs for root cause analysis")
                print("   - Test individual data sources independently")
            
            # Test market data summary
            print(f"\n📊 Testing Market Data Summary...")
            try:
                summary = await ingestion_service.get_market_data_summary()
                print(f"   Total Companies: {summary.get('total_companies', 'N/A')}")
                print(f"   Companies with Market Data: {summary.get('companies_with_market_data', 'N/A')}")
                print(f"   Last Updated: {summary.get('last_updated', 'N/A')}")
            except Exception as e:
                print(f"   ❌ Summary retrieval failed: {e}")
            
        except Exception as e:
            print(f"❌ Test failed with error: {e}")
            logging.error(f"Phase 2 market data ingestion test failed: {e}", exc_info=True)
    
    print("\n" + "=" * 70)
    print("🏁 Phase 2 Market Data Ingestion Test Complete!")

if __name__ == "__main__":
    asyncio.run(test_phase2_market_data())
