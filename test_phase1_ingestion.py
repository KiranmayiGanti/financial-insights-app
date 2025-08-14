#!/usr/bin/env python3
"""
Test script for Phase 1: Core Data Ingestion Pipeline
Tests the ingestion of:
- NewsAPI.org → Weaviate (News Articles)
- Financialmodelingprep → Neo4j (Company Profiles)
"""

import asyncio
import json
import logging
from datetime import datetime
from app.services.data_ingestion.core_ingestion import CoreDataIngestionService

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

async def test_phase1_ingestion():
    """Test the Phase 1 core data ingestion pipeline"""
    print("🚀 Testing Phase 1: Core Data Ingestion Pipeline")
    print("=" * 70)
    
    async with CoreDataIngestionService() as ingestion_service:
        try:
            # Test the main ingestion method
            print("📊 Starting core data ingestion...")
            start_time = datetime.now()
            
            results = await ingestion_service.ingest_core_data()
            
            end_time = datetime.now()
            duration = (end_time - start_time).total_seconds()
            
            # Display results
            print(f"\n🏁 Ingestion completed in {duration:.2f} seconds")
            print(f"Overall Status: {results['overall_status'].upper()}")
            print(f"Start Time: {results['start_time']}")
            print(f"End Time: {results['end_time']}")
            
            # News ingestion results
            print(f"\n📰 News Ingestion Results:")
            print(f"   Status: {results['news_ingestion']['status']}")
            print(f"   Articles Processed: {results['news_ingestion']['count']}")
            if results['news_ingestion']['errors']:
                print(f"   Errors: {len(results['news_ingestion']['errors'])}")
                for error in results['news_ingestion']['errors'][:3]:  # Show first 3 errors
                    print(f"     - {error}")
            
            # Company ingestion results
            print(f"\n🏢 Company Ingestion Results:")
            print(f"   Status: {results['company_ingestion']['status']}")
            print(f"   Companies Processed: {results['company_ingestion']['count']}")
            if results['company_ingestion']['errors']:
                print(f"   Errors: {len(results['company_ingestion']['errors'])}")
                for error in results['company_ingestion']['errors'][:3]:  # Show first 3 errors
                    print(f"     - {error}")
            
            # Sample data
            if results['news_ingestion']['status'] == 'success' and results['news_ingestion']['articles_processed']:
                print(f"\n📰 Sample News Articles:")
                for article in results['news_ingestion']['articles_processed'][:3]:  # Show first 3
                    print(f"   - {article['title']} ({article['source']}) - {article['published']}")
            
            if results['company_ingestion']['status'] == 'success' and results['company_ingestion']['companies_processed']:
                print(f"\n🏢 Sample Companies:")
                for company in results['company_ingestion']['companies_processed'][:3]:  # Show first 3
                    print(f"   - {company['symbol']}: {company['name']} ({company['exchange']})")
            
            # Overall assessment
            print(f"\n📊 Overall Assessment:")
            if results['overall_status'] == 'success':
                print("   ✅ SUCCESS: Both news and company ingestion completed successfully")
            elif results['overall_status'] == 'partial':
                print("   ⚠️ PARTIAL: One ingestion stream completed successfully")
            else:
                print("   ❌ FAILED: Both ingestion streams failed")
            
            # Performance metrics
            print(f"\n⚡ Performance Metrics:")
            print(f"   Total Duration: {duration:.2f} seconds")
            if results['news_ingestion']['count'] > 0:
                news_rate = results['news_ingestion']['count'] / duration
                print(f"   News Processing Rate: {news_rate:.2f} articles/second")
            if results['company_ingestion']['count'] > 0:
                company_rate = results['company_ingestion']['count'] / duration
                print(f"   Company Processing Rate: {company_rate:.2f} companies/second")
            
            # Recommendations
            print(f"\n💡 Recommendations:")
            if results['overall_status'] == 'success':
                print("   - Phase 1 is ready for production use")
                print("   - Consider increasing batch sizes for higher throughput")
                print("   - Monitor database performance during ingestion")
            elif results['overall_status'] == 'partial':
                print("   - Investigate failed ingestion stream")
                print("   - Check API rate limits and database connections")
                print("   - Review error logs for specific issues")
            else:
                print("   - Check all API connections and credentials")
                print("   - Verify database connectivity and permissions")
                print("   - Review error logs for root cause analysis")
            
        except Exception as e:
            print(f"❌ Test failed with error: {e}")
            logging.error(f"Phase 1 ingestion test failed: {e}", exc_info=True)
    
    print("\n" + "=" * 70)
    print("🏁 Phase 1 Ingestion Test Complete!")

if __name__ == "__main__":
    asyncio.run(test_phase1_ingestion())
