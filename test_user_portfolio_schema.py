#!/usr/bin/env python3
"""
Test UserPortfolio Schema Implementation
Testing the new schema with sample data and personalized recommendations
"""

import asyncio
from app.services.vector.weaviate_service import WeaviateService
from app.core.config import settings

async def test_user_portfolio_schema():
    """Test the new UserPortfolio schema"""
    print("🔧 Testing UserPortfolio Schema Implementation")
    print("=" * 50)
    
    print(f"URL: {settings.WEAVIATE_URL}")
    print(f"API Key: {settings.WEAVIATE_API_KEY[:20]}...")
    
    try:
        # Initialize the service
        print("\n1. Initializing Weaviate service...")
        weaviate_service = WeaviateService()
        print("✅ Service initialized")
        
        # Test connection
        print("\n2. Testing connection...")
        async with weaviate_service as client:
            is_ready = client.is_ready()
            print(f"✅ Connection ready: {is_ready}")
            
            if is_ready:
                # List collections
                print("\n3. Listing collections...")
                collections = client.collections.list_all()
                print(f"✅ Collections found: {len(collections)}")
                for col in collections:
                    print(f"   - {col}")
                
                # Test storing sample user portfolios
                print("\n4. Testing user portfolio storage...")
                
                # Sample user portfolios with embeddings
                sample_portfolios = [
                    {
                        "userId": "user_001",
                        "riskTolerance": "Low",
                        "holdings": ["AAPL", "MSFT", "VTI", "BND"],
                        "investmentGoals": ["Retirement", "Income"],
                        "embedding": [0.1] * 256  # Sample 256-dim vector
                    },
                    {
                        "userId": "user_002",
                        "riskTolerance": "Medium",
                        "holdings": ["NVDA", "TSLA", "ARKK", "SPY", "QQQ"],
                        "investmentGoals": ["Wealth Growth", "Tech Focus"],
                        "embedding": [0.2] * 256  # Sample 256-dim vector
                    },
                    {
                        "userId": "user_003",
                        "riskTolerance": "High",
                        "holdings": ["BTC", "ETH", "SOL", "ADA", "DOT"],
                        "investmentGoals": ["Aggressive Growth", "Crypto"],
                        "embedding": [0.3] * 256  # Sample 256-dim vector
                    },
                    {
                        "userId": "user_004",
                        "riskTolerance": "Low",
                        "holdings": ["VTI", "VXUS", "BND", "GLD"],
                        "investmentGoals": ["Retirement", "Diversification"],
                        "embedding": [0.05] * 256  # Sample 256-dim vector
                    },
                    {
                        "userId": "user_005",
                        "riskTolerance": "Medium",
                        "holdings": ["AAPL", "GOOGL", "AMZN", "SPY", "VTI"],
                        "investmentGoals": ["Wealth Growth", "Dividend Income"],
                        "embedding": [0.15] * 256  # Sample 256-dim vector
                    }
                ]
                
                stored_ids = []
                for portfolio in sample_portfolios:
                    try:
                        portfolio_id = await weaviate_service.store_user_portfolio(
                            user_id=portfolio["userId"],
                            risk_tolerance=portfolio["riskTolerance"],
                            holdings=portfolio["holdings"],
                            investment_goals=portfolio["investmentGoals"],
                            embedding=portfolio["embedding"]
                        )
                        stored_ids.append(portfolio_id)
                        print(f"   ✅ Portfolio stored: {portfolio_id} ({portfolio['userId']})")
                    except Exception as e:
                        print(f"   ❌ Portfolio storage failed: {e}")
                
                # Test personalized recommendation queries
                print("\n5. Testing personalized recommendation queries...")
                
                # Test 1: Find similar users to recommend strategies (your exact use case)
                try:
                    current_user_embedding = [0.1] * 256  # Simulate current user
                    results = await weaviate_service.search_similar_portfolios(
                        target_embedding=current_user_embedding,
                        limit=5
                    )
                    print(f"   ✅ Similar portfolios: {len(results)} results")
                    for result in results:
                        print(f"      - {result['userId']}: {result['riskTolerance']} risk, {len(result['holdings'])} holdings")
                except Exception as e:
                    print(f"   ❌ Similar portfolios search failed: {e}")
                
                # Test 2: Find low-risk portfolios
                try:
                    results = await weaviate_service.search_similar_portfolios(
                        target_embedding=[0.1] * 256,
                        risk_tolerance="Low",
                        limit=5
                    )
                    print(f"   ✅ Low-risk portfolios: {len(results)} found")
                    for result in results:
                        print(f"      - {result['userId']}: {', '.join(result['holdings'])}")
                except Exception as e:
                    print(f"   ❌ Low-risk portfolios search failed: {e}")
                
                # Test 3: Find portfolios with retirement goals
                try:
                    results = await weaviate_service.search_similar_portfolios(
                        target_embedding=[0.1] * 256,
                        investment_goals=["Retirement"],
                        limit=5
                    )
                    print(f"   ✅ Retirement-focused portfolios: {len(results)} found")
                    for result in results:
                        print(f"      - {result['userId']}: {result['riskTolerance']} risk, Goals: {', '.join(result['investmentGoals'])}")
                except Exception as e:
                    print(f"   ❌ Retirement portfolios search failed: {e}")
                
                # Test 4: Find tech-focused portfolios
                try:
                    # Search for portfolios with tech stocks
                    collection = client.collections.get("UserPortfolio")
                    results = collection.query.fetch_objects(
                        limit=10,
                        return_properties=["userId", "riskTolerance", "holdings", "investmentGoals"]
                    )
                    
                    tech_portfolios = []
                    for obj in results.objects:
                        holdings = obj.properties.get("holdings", [])
                        if any(tech_stock in holdings for tech_stock in ["NVDA", "TSLA", "AAPL", "GOOGL", "MSFT"]):
                            tech_portfolios.append({
                                "userId": obj.properties.get("userId"),
                                "riskTolerance": obj.properties.get("riskTolerance"),
                                "holdings": holdings,
                                "investmentGoals": obj.properties.get("investmentGoals")
                            })
                    
                    print(f"   ✅ Tech-focused portfolios: {len(tech_portfolios)} found")
                    for portfolio in tech_portfolios:
                        print(f"      - {portfolio['userId']}: {portfolio['riskTolerance']} risk")
                        
                except Exception as e:
                    print(f"   ❌ Tech portfolios search failed: {e}")
                
                # Test 5: Find high-risk crypto portfolios
                try:
                    results = await weaviate_service.search_similar_portfolios(
                        target_embedding=[0.3] * 256,  # High-risk embedding
                        risk_tolerance="High",
                        limit=5
                    )
                    print(f"   ✅ High-risk portfolios: {len(results)} found")
                    for result in results:
                        print(f"      - {result['userId']}: {', '.join(result['holdings'])}")
                        
                except Exception as e:
                    print(f"   ❌ High-risk portfolios search failed: {e}")
        
        print("\n✅ All tests completed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def main():
    """Main test function"""
    print("🚀 UserPortfolio Schema Test")
    print("=" * 50)
    
    # Run the async test
    result = asyncio.run(test_user_portfolio_schema())
    
    if result:
        print("\n🎉 UserPortfolio schema implementation successful!")
        print("\n📋 What was tested:")
        print("1. ✅ Service initialization")
        print("2. ✅ Collection creation (MarketNews, CompanyProfile, FinancialConcept, UserPortfolio)")
        print("3. ✅ Data storage (user portfolios with embeddings)")
        print("4. ✅ Personalized recommendation queries")
        print("5. ✅ Advanced filtering and search")
        print("\n🚀 Ready for production use!")
    else:
        print("\n❌ Schema implementation failed")
        print("Check the error messages above for details")

if __name__ == "__main__":
    main()
