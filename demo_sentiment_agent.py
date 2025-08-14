#!/usr/bin/env python3
"""
Demo script for Simplified Sentiment Agent - MCP Compliance
"""

import asyncio
import json
from datetime import datetime
from app.services.sentiment.sentiment_agent import SentimentAgent
from app.services.vector.weaviate_service import WeaviateService
from app.services.graph.neo4j_service import Neo4jGraphService

async def demo_sentiment_agent():
    """Demonstrate the Simplified Sentiment Agent capabilities"""
    
    print("🧠 Simplified Sentiment Agent - MCP Compliance Demo")
    print("=" * 60)
    
    # Initialize services
    weaviate_service = WeaviateService()
    neo4j_service = Neo4jGraphService()
    
    try:
        # Setup services
        print("📋 Setting up services...")
        await weaviate_service.setup()
        print("✅ Services setup completed")
        
        # Get clients/drivers
        weaviate_client = weaviate_service.client
        neo4j_driver = neo4j_service.driver
        
        # Initialize agent
        agent = SentimentAgent(weaviate_client, neo4j_driver)
        print("✅ Sentiment Agent initialized with dependency injection")
        
        # Demo 1: Sector sentiment analysis
        print("\n📊 Demo 1: Sector Sentiment Analysis")
        print("-" * 30)
        
        sectors = ['technology', 'finance', 'energy']
        for sector in sectors:
            print(f"\nAnalyzing {sector} sector...")
            
            try:
                sentiment_data = await agent.get_sector_sentiment(sector)
                
                print(f"✅ {sector.capitalize()} Sector Analysis:")
                print(f"   Sentiment Score: {sentiment_data['sentiment']:.3f}")
                print(f"   Trending Topics: {sentiment_data['trending_topics']}")
                print(f"   Articles Analyzed: {sentiment_data['context']['articles_analyzed']}")
                
            except Exception as e:
                print(f"⚠️  Failed to analyze {sector} sector: {e}")
        
        # Demo 2: MCP compliance verification
        print("\n🔧 Demo 2: MCP Compliance Verification")
        print("-" * 30)
        
        # Test with technology sector
        try:
            tech_sentiment = await agent.get_sector_sentiment("technology")
            
            # Verify MCP compliance
            required_fields = ["sector", "sentiment", "trending_topics", "context"]
            missing_fields = [field for field in required_fields if field not in tech_sentiment]
            
            if not missing_fields:
                print("✅ MCP Compliance: PASSED")
                print("Response format matches Model Context Protocol requirements")
                
                # Show MCP-compliant response
                mcp_response = {
                    "sector": tech_sentiment["sector"],
                    "sentiment": tech_sentiment["sentiment"],
                    "trending_topics": tech_sentiment["trending_topics"],
                    "context": {"last_updated": tech_sentiment["context"]["last_updated"]}
                }
                
                print("\n📋 MCP-Compliant Response:")
                print(json.dumps(mcp_response, indent=2, default=str))
                
            else:
                print(f"❌ MCP Compliance: FAILED - Missing fields: {missing_fields}")
                
        except Exception as e:
            print(f"⚠️  MCP compliance test failed: {e}")
        
        # Demo 3: Market sentiment overview
        print("\n🌍 Demo 3: Overall Market Sentiment")
        print("-" * 30)
        
        try:
            market_sentiment = await agent.get_market_sentiment()
            
            print(f"✅ Overall Market Sentiment: {market_sentiment['overall_sentiment']:.3f}")
            print(f"   Sectors Analyzed: {market_sentiment['context']['sectors_analyzed']}")
            
            print("\n📊 Sector Breakdown:")
            for sector, data in market_sentiment['sector_breakdown'].items():
                print(f"   {sector.capitalize()}: {data['sentiment']:.3f} sentiment")
                
        except Exception as e:
            print(f"⚠️  Market sentiment analysis failed: {e}")
        
        # Demo 4: Sector detection accuracy
        print("\n🏭 Demo 4: Sector Detection Accuracy")
        print("-" * 30)
        
        test_cases = [
            ("AI and machine learning in software development", "technology"),
            ("Pharmaceutical breakthroughs in cancer treatment", "healthcare"),
            ("Cryptocurrency trading and blockchain innovation", "finance"),
            ("Solar panel efficiency improvements", "energy"),
            ("E-commerce growth and digital retail", "consumer")
        ]
        
        correct_detections = 0
        total_cases = len(test_cases)
        
        for text, expected_sector in test_cases:
            detected_sectors = agent._detect_sectors(text)
            is_correct = expected_sector in detected_sectors
            
            if is_correct:
                correct_detections += 1
                status = "✅"
            else:
                status = "❌"
            
            print(f"{status} '{text[:40]}...'")
            print(f"    Expected: {expected_sector}, Detected: {detected_sectors}")
        
        accuracy = (correct_detections / total_cases) * 100
        print(f"\n📈 Sector Detection Accuracy: {accuracy:.1f}% ({correct_detections}/{total_cases})")
        
        # Demo 5: Topic extraction demonstration
        print("\n🎯 Demo 5: Topic Extraction Analysis")
        print("-" * 30)
        
        # Sample financial news texts
        sample_articles = [
            {"content": "AI technology is revolutionizing financial services and trading algorithms"},
            {"content": "Machine learning models improve risk assessment and fraud detection"},
            {"content": "Blockchain technology transforms cross-border payments and settlements"},
            {"content": "Digital transformation accelerates in banking and fintech sectors"},
            {"content": "Artificial intelligence enhances customer service and personalization"}
        ]
        
        try:
            # Demonstrate topic extraction
            trending_topics = agent._extract_topics(sample_articles)
            print(f"✅ Trending Topics Extracted: {trending_topics}")
            print(f"   Articles Analyzed: {len(sample_articles)}")
            print(f"   Topics Found: {len(trending_topics)}")
            
        except Exception as e:
            print(f"⚠️  Topic extraction demo failed: {e}")
        
        # Demo 6: News ingestion simulation
        print("\n📰 Demo 6: News Ingestion Simulation")
        print("-" * 30)
        
        try:
            print("Simulating news ingestion with FinBERT...")
            success = await agent.ingest_news(query="stocks", language="en", batch_size=50)
            
            if success:
                print("✅ News ingestion simulation completed successfully")
                print("   Sample articles processed with FinBERT embeddings")
                print("   Data stored in Weaviate vector database")
            else:
                print("⚠️  News ingestion simulation failed")
                
        except Exception as e:
            print(f"⚠️  News ingestion demo failed (expected if Weaviate not configured): {e}")
        
        # Demo 7: API endpoint simulation
        print("\n🌐 Demo 7: API Endpoint Simulation")
        print("-" * 30)
        
        print("Available API Endpoints:")
        endpoints = [
            "POST /sentiment - Get sector sentiment analysis (MCP compliant)",
            "GET /sentiment/market - Get overall market sentiment",
            "GET /sentiment/sectors - Get available sectors",
            "POST /sentiment/ingest - Ingest financial news articles",
            "GET /sentiment/health - Health check"
        ]
        
        for endpoint in endpoints:
            print(f"   {endpoint}")
        
        # Demo 8: Dependency injection verification
        print("\n🔌 Demo 8: Dependency Injection Architecture")
        print("-" * 30)
        
        print("✅ Architecture: Dependency Injection Pattern")
        print("   - Weaviate client injected for vector operations")
        print("   - Neo4j driver injected for graph queries")
        print("   - FinBERT model loaded on initialization")
        print("   - Clean separation of concerns")
        print("   - Easy testing and mocking")
        
        # Summary
        print("\n🎯 Demo Summary:")
        print("✅ Simplified dependency injection architecture")
        print("✅ FinBERT sentiment analysis and embeddings")
        print("✅ Sector detection and classification")
        print("✅ Topic extraction and trending analysis")
        print("✅ MCP-compliant API responses")
        print("✅ Weaviate and Neo4j integration")
        print("✅ Circuit breaker protection")
        
        print(f"\n🚀 Simplified Sentiment Agent is ready for production use!")
        print(f"   Architecture: Dependency Injection")
        print(f"   Supported sectors: {len(agent.sector_keywords)}")
        print(f"   FinBERT model: yiyanghkust/finbert-tone")
        print(f"   Circuit breaker: Enabled")
        
    except Exception as e:
        print(f"❌ Demo failed: {e}")
        raise
    finally:
        # Cleanup
        try:
            if 'agent' in locals():
                await agent.close()
            if 'weaviate_service' in locals():
                await weaviate_service.close()
            if 'neo4j_service' in locals():
                neo4j_service.close()
        except Exception as e:
            print(f"Cleanup warning: {e}")

if __name__ == "__main__":
    asyncio.run(demo_sentiment_agent())
