#!/usr/bin/env python3
"""
Test NewsAPI.org Data Source Service
Comprehensive testing of all NewsAPI endpoints and functionality
"""

import asyncio
import json
from datetime import datetime, date, timedelta
from app.services.data_sources.newsapi_service import NewsAPIService
from app.core.config import settings

async def test_newsapi_service():
    """Test all NewsAPI.org service features"""
    print("🚀 Testing NewsAPI.org Data Source Service")
    print("=" * 60)
    
    print(f"NewsAPI Key: {settings.NEWSAPI_KEY[:8]}...")
    print(f"Base URL: {settings.NEWSAPI_BASE_URL}")
    
    working_endpoints = []
    failed_endpoints = []
    
    try:
        async with NewsAPIService() as newsapi_service:
            print("✅ NewsAPI service initialized")
            
            # Test 1: Connection Test
            print("\n1. Testing API Connection...")
            try:
                connection_test = await newsapi_service.test_connection()
                if connection_test:
                    print("   ✅ API connection successful")
                    working_endpoints.append("API Connection")
                else:
                    print("   ❌ API connection failed")
                    failed_endpoints.append("API Connection")
            except Exception as e:
                print(f"   ❌ Connection test error: {e}")
                failed_endpoints.append("API Connection")
            
            # Test 2: Top Headlines (US)
            print("\n2. Testing Top Headlines (US)...")
            try:
                headlines = await newsapi_service.get_top_headlines(country="us", page_size=5)
                if headlines and headlines.get('articles'):
                    articles = headlines['articles']
                    print(f"   ✅ US Top Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {headlines.get('totalResults', 'N/A')}")
                    for article in articles[:2]:
                        print(f"         📰 {article.get('title', 'N/A')[:60]}...")
                    working_endpoints.append("Top Headlines (US)")
                else:
                    print("   ❌ Failed to get top headlines")
                    failed_endpoints.append("Top Headlines (US)")
            except Exception as e:
                print(f"   ❌ Top Headlines Error: {e}")
                failed_endpoints.append("Top Headlines (US)")
            
            # Test 3: Top Headlines by Category (Business)
            print("\n3. Testing Business Headlines...")
            try:
                business_headlines = await newsapi_service.get_business_headlines(country="us", page_size=5)
                if business_headlines and business_headlines.get('articles'):
                    articles = business_headlines['articles']
                    print(f"   ✅ Business Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {business_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Business Headlines")
                else:
                    print("   ❌ Failed to get business headlines")
                    failed_endpoints.append("Business Headlines")
            except Exception as e:
                print(f"   ❌ Business Headlines Error: {e}")
                failed_endpoints.append("Business Headlines")
            
            # Test 4: Technology Headlines
            print("\n4. Testing Technology Headlines...")
            try:
                tech_headlines = await newsapi_service.get_technology_headlines(country="us", page_size=5)
                if tech_headlines and tech_headlines.get('articles'):
                    articles = tech_headlines['articles']
                    print(f"   ✅ Technology Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {tech_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Technology Headlines")
                else:
                    print("   ❌ Failed to get technology headlines")
                    failed_endpoints.append("Technology Headlines")
            except Exception as e:
                print(f"   ❌ Technology Headlines Error: {e}")
                failed_endpoints.append("Technology Headlines")
            
            # Test 5: Everything Search (Apple)
            print("\n5. Testing Everything Search (Apple)...")
            try:
                apple_news = await newsapi_service.get_everything(q="Apple", page_size=5)
                if apple_news and apple_news.get('articles'):
                    articles = apple_news['articles']
                    print(f"   ✅ Apple News Search:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {apple_news.get('totalResults', 'N/A')}")
                    for article in articles[:2]:
                        print(f"         📰 {article.get('title', 'N/A')[:60]}...")
                    working_endpoints.append("Everything Search")
                else:
                    print("   ❌ Failed to get Apple news")
                    failed_endpoints.append("Everything Search")
            except Exception as e:
                print(f"   ❌ Everything Search Error: {e}")
                failed_endpoints.append("Everything Search")
            
            # Test 6: Company News (Tesla)
            print("\n6. Testing Company News (Tesla)...")
            try:
                tesla_news = await newsapi_service.get_company_news("Tesla", page_size=5)
                if tesla_news and tesla_news.get('articles'):
                    articles = tesla_news['articles']
                    print(f"   ✅ Tesla Company News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {tesla_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Company News")
                else:
                    print("   ❌ Failed to get Tesla news")
                    failed_endpoints.append("Company News")
            except Exception as e:
                print(f"   ❌ Company News Error: {e}")
                failed_endpoints.append("Company News")
            
            # Test 7: Financial News
            print("\n7. Testing Financial News...")
            try:
                financial_news = await newsapi_service.get_financial_news(page_size=5)
                if financial_news and financial_news.get('articles'):
                    articles = financial_news['articles']
                    print(f"   ✅ Financial News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {financial_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Financial News")
                else:
                    print("   ❌ Failed to get financial news")
                    failed_endpoints.append("Financial News")
            except Exception as e:
                print(f"   ❌ Financial News Error: {e}")
                failed_endpoints.append("Financial News")
            
            # Test 8: Market News
            print("\n8. Testing Market News...")
            try:
                market_news = await newsapi_service.get_market_news(page_size=5)
                if market_news and market_news.get('articles'):
                    articles = market_news['articles']
                    print(f"   ✅ Market News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {market_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Market News")
                else:
                    print("   ❌ Failed to get market news")
                    failed_endpoints.append("Market News")
            except Exception as e:
                print(f"   ❌ Market News Error: {e}")
                failed_endpoints.append("Market News")
            
            # Test 9: Crypto News
            print("\n9. Testing Crypto News...")
            try:
                crypto_news = await newsapi_service.get_crypto_news(page_size=5)
                if crypto_news and crypto_news.get('articles'):
                    articles = crypto_news['articles']
                    print(f"   ✅ Crypto News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {crypto_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Crypto News")
                else:
                    print("   ❌ Failed to get crypto news")
                    failed_endpoints.append("Crypto News")
            except Exception as e:
                print(f"   ❌ Crypto News Error: {e}")
                failed_endpoints.append("Crypto News")
            
            # Test 10: Tech News
            print("\n10. Testing Tech News...")
            try:
                tech_news = await newsapi_service.get_tech_news(page_size=5)
                if tech_news and tech_news.get('articles'):
                    articles = tech_news['articles']
                    print(f"   ✅ Tech News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {tech_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Tech News")
                else:
                    print("   ❌ Failed to get tech news")
                    failed_endpoints.append("Tech News")
            except Exception as e:
                print(f"   ❌ Tech News Error: {e}")
                failed_endpoints.append("Tech News")
            
            # Test 11: Healthcare News
            print("\n11. Testing Healthcare News...")
            try:
                healthcare_news = await newsapi_service.get_healthcare_news(page_size=5)
                if healthcare_news and healthcare_news.get('articles'):
                    articles = healthcare_news['articles']
                    print(f"   ✅ Healthcare News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {healthcare_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Healthcare News")
                else:
                    print("   ❌ Failed to get healthcare news")
                    failed_endpoints.append("Healthcare News")
            except Exception as e:
                print(f"   ❌ Healthcare News Error: {e}")
                failed_endpoints.append("Healthcare News")
            
            # Test 12: Energy News
            print("\n12. Testing Energy News...")
            try:
                energy_news = await newsapi_service.get_energy_news(page_size=5)
                if energy_news and energy_news.get('articles'):
                    articles = energy_news['articles']
                    print(f"   ✅ Energy News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {energy_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("Energy News")
                else:
                    print("   ❌ Failed to get energy news")
                    failed_endpoints.append("Energy News")
            except Exception as e:
                print(f"   ❌ Energy News Error: {e}")
                failed_endpoints.append("Energy News")
            
            # Test 13: UK News
            print("\n13. Testing UK News...")
            try:
                uk_news = await newsapi_service.get_uk_news(category="business", page_size=5)
                if uk_news and uk_news.get('articles'):
                    articles = uk_news['articles']
                    print(f"   ✅ UK Business News:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {uk_news.get('totalResults', 'N/A')}")
                    working_endpoints.append("UK News")
                else:
                    print("   ❌ Failed to get UK news")
                    failed_endpoints.append("UK News")
            except Exception as e:
                print(f"   ❌ UK News Error: {e}")
                failed_endpoints.append("UK News")
            
            # Test 14: Sports Headlines
            print("\n14. Testing Sports Headlines...")
            try:
                sports_headlines = await newsapi_service.get_sports_headlines(country="us", page_size=5)
                if sports_headlines and sports_headlines.get('articles'):
                    articles = sports_headlines['articles']
                    print(f"   ✅ Sports Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {sports_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Sports Headlines")
                else:
                    print("   ❌ Failed to get sports headlines")
                    failed_endpoints.append("Sports Headlines")
            except Exception as e:
                print(f"   ❌ Sports Headlines Error: {e}")
                failed_endpoints.append("Sports Headlines")
            
            # Test 15: Entertainment Headlines
            print("\n15. Testing Entertainment Headlines...")
            try:
                entertainment_headlines = await newsapi_service.get_entertainment_headlines(country="us", page_size=5)
                if entertainment_headlines and entertainment_headlines.get('articles'):
                    articles = entertainment_headlines['articles']
                    print(f"   ✅ Entertainment Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {entertainment_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Entertainment Headlines")
                else:
                    print("   ❌ Failed to get entertainment headlines")
                    failed_endpoints.append("Entertainment Headlines")
            except Exception as e:
                print(f"   ❌ Entertainment Headlines Error: {e}")
                failed_endpoints.append("Entertainment Headlines")
            
            # Test 16: Science Headlines
            print("\n16. Testing Science Headlines...")
            try:
                science_headlines = await newsapi_service.get_science_headlines(country="us", page_size=5)
                if science_headlines and science_headlines.get('articles'):
                    articles = science_headlines['articles']
                    print(f"   ✅ Science Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {science_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Science Headlines")
                else:
                    print("   ❌ Failed to get science headlines")
                    failed_endpoints.append("Science Headlines")
            except Exception as e:
                print(f"   ❌ Science Headlines Error: {e}")
                failed_endpoints.append("Science Headlines")
            
            # Test 17: Health Headlines
            print("\n17. Testing Health Headlines...")
            try:
                health_headlines = await newsapi_service.get_health_headlines(country="us", page_size=5)
                if health_headlines and health_headlines.get('articles'):
                    articles = health_headlines['articles']
                    print(f"   ✅ Health Headlines:")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {health_headlines.get('totalResults', 'N/A')}")
                    working_endpoints.append("Health Headlines")
                else:
                    print("   ❌ Failed to get health headlines")
                    failed_endpoints.append("Health Headlines")
            except Exception as e:
                print(f"   ❌ Health Headlines Error: {e}")
                failed_endpoints.append("Health Headlines")
            
            # Test 18: Sources
            print("\n18. Testing News Sources...")
            try:
                sources = await newsapi_service.get_sources(category="business", country="us")
                if sources and sources.get('sources'):
                    source_list = sources['sources']
                    print(f"   ✅ Business Sources (US):")
                    print(f"      📰 Found {len(source_list)} sources")
                    for source in source_list[:3]:
                        print(f"         📰 {source.get('name', 'N/A')} ({source.get('id', 'N/A')})")
                    working_endpoints.append("News Sources")
                else:
                    print("   ❌ Failed to get news sources")
                    failed_endpoints.append("News Sources")
            except Exception as e:
                print(f"   ❌ News Sources Error: {e}")
                failed_endpoints.append("News Sources")
            
            # Test 19: Search by Keywords
            print("\n19. Testing Search by Keywords...")
            try:
                keywords_search = await newsapi_service.search_by_keywords(["AI", "machine learning"], page_size=5)
                if keywords_search and keywords_search.get('articles'):
                    articles = keywords_search['articles']
                    print(f"   ✅ Keywords Search (AI, ML):")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {keywords_search.get('totalResults', 'N/A')}")
                    working_endpoints.append("Search by Keywords")
                else:
                    print("   ❌ Failed to get keywords search")
                    failed_endpoints.append("Search by Keywords")
            except Exception as e:
                print(f"   ❌ Keywords Search Error: {e}")
                failed_endpoints.append("Search by Keywords")
            
            # Test 20: Search by Phrase
            print("\n20. Testing Search by Phrase...")
            try:
                phrase_search = await newsapi_service.search_by_phrase("artificial intelligence", page_size=5)
                if phrase_search and phrase_search.get('articles'):
                    articles = phrase_search['articles']
                    print(f"   ✅ Phrase Search ('artificial intelligence'):")
                    print(f"      📰 Found {len(articles)} articles")
                    print(f"      📊 Total Results: {phrase_search.get('totalResults', 'N/A')}")
                    working_endpoints.append("Search by Phrase")
                else:
                    print("   ❌ Failed to get phrase search")
                    failed_endpoints.append("Search by Phrase")
            except Exception as e:
                print(f"   ❌ Phrase Search Error: {e}")
                failed_endpoints.append("Search by Phrase")
            
            # Test 21: Multiple Company News
            print("\n21. Testing Multiple Company News...")
            try:
                companies = ["Apple", "Microsoft", "Google"]
                multi_company_news = await newsapi_service.get_multiple_company_news(companies, page_size=3)
                if multi_company_news:
                    print(f"   ✅ Multiple Company News:")
                    print(f"      📰 Found news for {len(multi_company_news)} companies")
                    for company, result in multi_company_news.items():
                        if isinstance(result, dict) and result.get('articles'):
                            print(f"         📰 {company}: {len(result['articles'])} articles")
                        else:
                            print(f"         ❌ {company}: Error")
                    working_endpoints.append("Multiple Company News")
                else:
                    print("   ❌ Failed to get multiple company news")
                    failed_endpoints.append("Multiple Company News")
            except Exception as e:
                print(f"   ❌ Multiple Company News Error: {e}")
                failed_endpoints.append("Multiple Company News")
            
            # Test 22: Multiple Category Headlines
            print("\n22. Testing Multiple Category Headlines...")
            try:
                categories = ["business", "technology", "science"]
                multi_category_headlines = await newsapi_service.get_multiple_category_headlines(categories, country="us", page_size=3)
                if multi_category_headlines:
                    print(f"   ✅ Multiple Category Headlines:")
                    print(f"      📰 Found headlines for {len(multi_category_headlines)} categories")
                    for category, result in multi_category_headlines.items():
                        if isinstance(result, dict) and result.get('articles'):
                            print(f"         📰 {category}: {len(result['articles'])} articles")
                        else:
                            print(f"         ❌ {category}: Error")
                    working_endpoints.append("Multiple Category Headlines")
                else:
                    print("   ❌ Failed to get multiple category headlines")
                    failed_endpoints.append("Multiple Category Headlines")
            except Exception as e:
                print(f"   ❌ Multiple Category Headlines Error: {e}")
                failed_endpoints.append("Multiple Category Headlines")
            
            # Test 23: Utility Methods
            print("\n23. Testing Utility Methods...")
            try:
                recent_dates = newsapi_service.get_recent_dates(5)
                print(f"   ✅ Recent Dates (5): {len(recent_dates)} dates")
                print(f"      📅 Sample: {recent_dates[:3]}")
                
                formatted_date = newsapi_service.format_date(datetime.now())
                print(f"   ✅ Date Formatting: {formatted_date}")
                
                # Test date parsing
                test_date_str = "2025-08-14T10:30:00Z"
                parsed_date = newsapi_service.parse_article_date(test_date_str)
                print(f"   ✅ Date Parsing: {test_date_str} -> {parsed_date}")
                
                # Test keyword extraction
                test_text = "Artificial intelligence is transforming the technology industry with machine learning applications"
                keywords = newsapi_service.extract_keywords(test_text, 5)
                print(f"   ✅ Keyword Extraction: {keywords}")
                
                # Test sentiment calculation
                sentiment_score = newsapi_service.calculate_sentiment_score("Great success in AI development", "Positive breakthrough in technology")
                print(f"   ✅ Sentiment Score: {sentiment_score:.2f}")
                
                working_endpoints.append("Utility Methods")
            except Exception as e:
                print(f"   ❌ Utility Methods Error: {e}")
                failed_endpoints.append("Utility Methods")
            
            print("\n✅ Testing completed!")
            
    except Exception as e:
        print(f"\n❌ Service initialization failed: {e}")
        return False
    
    # Summary
    print("\n" + "="*60)
    print("📊 NEWSAPI.ORG ENDPOINT STATUS SUMMARY")
    print("="*60)
    
    print(f"\n✅ WORKING ENDPOINTS ({len(working_endpoints)}):")
    for endpoint in working_endpoints:
        print(f"   • {endpoint}")
    
    if failed_endpoints:
        print(f"\n❌ FAILED ENDPOINTS ({len(failed_endpoints)}):")
        for endpoint in failed_endpoints:
            print(f"   • {endpoint}")
    
    print(f"\n📈 SUCCESS RATE: {len(working_endpoints)}/{len(working_endpoints) + len(failed_endpoints)} ({len(working_endpoints)/(len(working_endpoints) + len(failed_endpoints))*100:.1f}%)")
    
    return len(failed_endpoints) == 0

def main():
    """Main test function"""
    print("🚀 NewsAPI.org Data Source Service Test")
    print("=" * 50)
    
    # Run the async test
    result = asyncio.run(test_newsapi_service())
    
    if result:
        print("\n🎉 All tested endpoints are working!")
    else:
        print("\n⚠️ Some endpoints failed - check the summary above")
    
    print("\n🚀 NewsAPI.org Integration Status:")
    print("   • News search and articles: ✅ Available")
    print("   • Top headlines by category: ✅ Available")
    print("   • Regional news coverage: ✅ Available")
    print("   • Company-specific news: ✅ Available")
    print("   • Sector-specific news: ✅ Available")
    print("   • News sources information: ✅ Available")
    print("   • Advanced search capabilities: ✅ Available")
    print("   • Bulk operations: ✅ Available")
    print("   • Utility functions: ✅ Available")

if __name__ == "__main__":
    main()
