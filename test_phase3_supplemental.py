#!/usr/bin/env python3
"""
Test script for Phase 3: Supplemental Data Ingestion Pipeline
Tests the ingestion of supplemental data with backup fallbacks:
- Finnhub.io → NewsAPI.org (Company news fallback)
- Polygon.io → Marketstack.io (Ticker reference fallback)
"""

import asyncio
import json
import logging
from datetime import datetime
from app.services.data_ingestion.supplemental_data_ingestion import SupplementalDataIngestionService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

async def test_phase3_supplemental():
    """Test the Phase 3 supplemental data ingestion pipeline"""
    print("🚀 Testing Phase 3: Supplemental Data Ingestion Pipeline")
    print("=" * 70)
    
    async with SupplementalDataIngestionService() as ingestion_service:
        try:
            # Test with a subset of symbols for faster testing
            test_symbols = [
                "AAPL", "MSFT", "GOOGL", "TSLA", "NVDA",  # Tech giants
                "JPM", "BAC", "WFC", "GS", "MS",           # Financial
                "JNJ", "PFE", "UNH", "ABBV", "MRK"         # Healthcare
            ]
            
            print(f"📊 Testing with {len(test_symbols)} symbols")
            print("🔄 Testing backup fallbacks:")
            print("   📰 News: Finnhub → NewsAPI")
            print("   🏷️ Tickers: Polygon → Marketstack")
            print()
            
            # Test the main ingestion method
            print("📊 Starting supplemental data ingestion...")
            start_time = datetime.now()
            
            results = await ingestion_service.ingest_supplemental_data(test_symbols)
            
            end_time = datetime.now()
            duration = (end_time - start_time).total_seconds()
            
            # Display results
            print(f"\n🏁 Ingestion completed in {duration:.2f} seconds")
            print(f"Overall Status: {results['overall_status'].upper()}")
            print(f"Start Time: {results['start_time']}")
            print(f"End Time: {results['end_time']}")
            
            # News ingestion results
            print(f"\n📰 Company News Ingestion Results:")
            print(f"   Status: {results['news_ingestion']['status']}")
            print(f"   Symbols Processed: {results['news_ingestion']['count']}")
            if results['news_ingestion']['errors']:
                print(f"   Errors: {len(results['news_ingestion']['errors'])}")
                for error in results['news_ingestion']['errors'][:3]:  # Show first 3 errors
                    print(f"     - {error}")
            
            # Ticker ingestion results
            print(f"\n🏷️ Ticker Reference Ingestion Results:")
            print(f"   Status: {results['ticker_ingestion']['status']}")
            print(f"   Tickers Processed: {results['ticker_ingestion']['count']}")
            if results['ticker_ingestion']['errors']:
                print(f"   Errors: {len(results['ticker_ingestion']['errors'])}")
                for error in results['ticker_ingestion']['errors'][:3]:  # Show first 3 errors
                    print(f"     - {error}")
            
            # Source breakdown
            print(f"\n🔗 Data Source Breakdown:")
            source_breakdown = results.get('source_breakdown', {})
            
            # News sources
            if 'news' in source_breakdown:
                news_sources = source_breakdown['news']
                total_news = sum(news_sources.values())
                if total_news > 0:
                    print(f"   📰 News Sources:")
                    for source, count in news_sources.items():
                        percentage = (count / total_news) * 100
                        print(f"     {source}: {count} symbols ({percentage:.1f}%)")
                else:
                    print("   📰 News Sources: No successful news ingestion")
            
            # Ticker sources
            if 'ticker' in source_breakdown:
                ticker_sources = source_breakdown['ticker']
                total_tickers = sum(ticker_sources.values())
                if total_tickers > 0:
                    print(f"   🏷️ Ticker Sources:")
                    for source, count in ticker_sources.items():
                        percentage = (count / total_tickers) * 100
                        print(f"     {source}: {count} tickers ({percentage:.1f}%)")
                else:
                    print("   🏷️ Ticker Sources: No successful ticker ingestion")
            
            # Sample processed data
            if results['news_ingestion']['status'] == 'success' and 'processed_news' in results['news_ingestion']:
                processed_news = results['news_ingestion'].get('processed_news', [])
                if processed_news:
                    print(f"\n✅ Sample Processed News:")
                    for news_info in processed_news[:3]:  # Show first 3
                        print(f"   - {news_info['symbol']}: {news_info['source']} ({news_info['article_count']} articles)")
            
            if results['ticker_ingestion']['status'] == 'success' and 'processed_tickers' in results['ticker_ingestion']:
                processed_tickers = results['ticker_ingestion'].get('processed_tickers', [])
                if processed_tickers:
                    print(f"\n✅ Sample Processed Tickers:")
                    for ticker_info in processed_tickers[:3]:  # Show first 3
                        print(f"   - {ticker_info.get('symbol', 'N/A')}: {ticker_info.get('name', 'N/A')}")
            
            # Overall assessment
            print(f"\n📊 Overall Assessment:")
            if results['overall_status'] == 'success':
                print("   ✅ SUCCESS: Supplemental data ingestion completed successfully")
                print("   🔄 Backup fallbacks working as expected")
            elif results['overall_status'] == 'partial':
                print("   ⚠️ PARTIAL: Some supplemental data ingestion completed")
                print("   🔄 Partial backup fallback functionality")
            else:
                print("   ❌ FAILED: Supplemental data ingestion failed")
                print("   🔄 Backup fallbacks need investigation")
            
            # Performance metrics
            print(f"\n⚡ Performance Metrics:")
            print(f"   Total Duration: {duration:.2f} seconds")
            if results['news_ingestion']['count'] > 0:
                news_rate = results['news_ingestion']['count'] / duration
                print(f"   News Processing Rate: {news_rate:.2f} symbols/second")
            if results['ticker_ingestion']['count'] > 0:
                ticker_rate = results['ticker_ingestion']['count'] / duration
                print(f"   Ticker Processing Rate: {ticker_rate:.2f} tickers/second")
            
            # Fallback effectiveness analysis
            print(f"\n🔄 Backup Fallback Analysis:")
            if source_breakdown:
                # News fallback analysis
                if 'news' in source_breakdown:
                    news_sources = source_breakdown['news']
                    if news_sources.get('Finnhub', 0) > 0 and news_sources.get('NewsAPI', 0) > 0:
                        print("   📰 News: Both sources used - fallback chain working")
                    elif news_sources.get('Finnhub', 0) > 0:
                        print("   📰 News: Only Finnhub used - primary source sufficient")
                    elif news_sources.get('NewsAPI', 0) > 0:
                        print("   📰 News: Only NewsAPI used - fallback successful")
                    else:
                        print("   📰 News: No sources successful - fallback chain failed")
                
                # Ticker fallback analysis
                if 'ticker' in source_breakdown:
                    ticker_sources = source_breakdown['ticker']
                    if ticker_sources.get('Polygon', 0) > 0 and ticker_sources.get('Marketstack', 0) > 0:
                        print("   🏷️ Tickers: Both sources used - fallback chain working")
                    elif ticker_sources.get('Polygon', 0) > 0:
                        print("   🏷️ Tickers: Only Polygon used - primary source sufficient")
                    elif ticker_sources.get('Marketstack', 0) > 0:
                        print("   🏷️ Tickers: Only Marketstack used - fallback successful")
                    else:
                        print("   🏷️ Tickers: No sources successful - fallback chain failed")
            
            # Recommendations
            print(f"\n💡 Recommendations:")
            if results['overall_status'] == 'success':
                print("   - Phase 3 is working well with backup fallbacks")
                print("   - Consider expanding symbol coverage")
                print("   - Monitor fallback usage patterns")
                print("   - Phase 3 is ready for production use")
            elif results['overall_status'] == 'partial':
                print("   - Investigate failed ingestion streams")
                print("   - Check API rate limits and credentials")
                print("   - Review error logs for specific issues")
                print("   - Verify database connectivity")
            else:
                print("   - Check all API connections and credentials")
                print("   - Verify database connectivity and permissions")
                print("   - Review error logs for root cause analysis")
                print("   - Test individual data sources independently")
            
            # Test supplemental data summary
            print(f"\n📊 Testing Supplemental Data Summary...")
            try:
                summary = await ingestion_service.get_supplemental_data_summary()
                print(f"   News Articles: {summary.get('news_articles', 'N/A')}")
                print(f"   Total Companies: {summary.get('total_companies', 'N/A')}")
                print(f"   Last Updated: {summary.get('last_updated', 'N/A')}")
                
                data_sources = summary.get('data_sources', {})
                if data_sources:
                    print(f"   Data Sources:")
                    for category, sources in data_sources.items():
                        print(f"     {category.capitalize()}: {', '.join(sources)}")
                        
            except Exception as e:
                print(f"   ❌ Summary retrieval failed: {e}")
            
        except Exception as e:
            print(f"❌ Test failed with error: {e}")
            logging.error(f"Phase 3 supplemental data ingestion test failed: {e}", exc_info=True)
    
    print("\n" + "=" * 70)
    print("🏁 Phase 3 Supplemental Data Ingestion Test Complete!")

if __name__ == "__main__":
    asyncio.run(test_phase3_supplemental())
