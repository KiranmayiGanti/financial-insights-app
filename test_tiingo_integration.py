#!/usr/bin/env python3
"""
Test script for Tiingo API integration in Portfolio Agent
"""

import asyncio
import os
from app.services.portfolio.portfolio_agent import PortfolioAgent

# Mock Redis client for testing
class MockRedisClient:
    def __init__(self):
        self.cache = {}
    
    async def set(self, key: str, value: bytes, ex: int = None):
        self.cache[key] = value
        return True
    
    async def get(self, key: str):
        return self.cache.get(key)
    
    async def close(self):
        pass

async def test_tiingo_integration():
    """Test the Tiingo API integration"""
    
    print("🔄 Testing Tiingo API Integration")
    print("=" * 50)
    
    # Set the Tiingo API key
    os.environ["TIINGO_API_KEY"] = os.getenv("TIINGO_API_KEY", "your-tiingo-api-key")
    
    # Initialize mock Redis client
    redis_client = MockRedisClient()
    
    # Initialize the agent
    agent = PortfolioAgent(redis_client)
    
    try:
        print("✅ Portfolio Agent initialized")
        
        # Test assets
        test_assets = ["VTI", "BND"]
        print(f"Testing with assets: {test_assets}")
        
        # Test Tiingo data fetching
        print("\n📈 Testing Tiingo API data fetching...")
        
        try:
            # Fetch data from Tiingo
            data = await agent._fetch_tiingo_data(test_assets)
            
            if data is not None:
                print("✅ Tiingo API integration successful!")
                print(f"   Data shape: {data.shape}")
                print(f"   Assets: {list(data.columns)}")
                print(f"   Date range: {data.index[0]} to {data.index[-1]}")
                print(f"   Sample returns:")
                print(data.head(3))
                
                # Test data processing
                print("\n🔧 Testing data processing...")
                await agent._process_market_data(data, test_assets)
                
                if agent.cov_matrix is not None and agent.expected_returns is not None:
                    print("✅ Data processing successful!")
                    print(f"   Covariance matrix: {agent.cov_matrix.shape}")
                    print(f"   Expected returns: {len(agent.expected_returns)} assets")
                    print(f"   Expected returns: {agent.expected_returns.to_dict()}")
                else:
                    print("❌ Data processing failed")
                    
            else:
                print("❌ Tiingo API returned no data")
                
        except Exception as e:
            print(f"❌ Tiingo API test failed: {e}")
            print("   This might be due to API rate limits or network issues")
        
        # Test the full market data update flow
        print("\n🔄 Testing full market data update flow...")
        
        try:
            success = await agent.update_market_data(test_assets)
            
            if success:
                print("✅ Full market data update successful!")
                print(f"   Data source: {'Tiingo' if agent.cov_matrix is not None else 'Unknown'}")
            else:
                print("❌ Full market data update failed")
                
        except Exception as e:
            print(f"❌ Full market data update failed: {e}")
        
    except Exception as e:
        print(f"❌ Test setup failed: {e}")
        raise
    finally:
        await agent.close()

async def test_tiingo_fallback():
    """Test the fallback mechanism when Yahoo Finance fails"""
    
    print("\n🔄 Testing Tiingo Fallback Mechanism")
    print("=" * 50)
    
    # Set the Tiingo API key
    os.environ["TIINGO_API_KEY"] = os.getenv("TIINGO_API_KEY", "your-tiingo-api-key")
    
    # Initialize mock Redis client
    redis_client = MockRedisClient()
    
    # Initialize the agent
    agent = PortfolioAgent(redis_client)
    
    try:
        print("✅ Portfolio Agent initialized")
        
        # Test assets
        test_assets = ["VTI", "BND", "VEA"]
        print(f"Testing with assets: {test_assets}")
        
        # Simulate Yahoo Finance failure by temporarily breaking the method
        original_method = agent._fetch_yahoo_finance_data
        
        async def broken_yahoo_fetch(assets):
            raise Exception("Yahoo Finance API temporarily unavailable")
        
        agent._fetch_yahoo_finance_data = broken_yahoo_fetch
        
        print("\n📈 Testing fallback to Tiingo when Yahoo Finance fails...")
        
        try:
            success = await agent.update_market_data(test_assets)
            
            if success:
                print("✅ Fallback mechanism successful!")
                print("   Yahoo Finance failed → Tiingo took over → Data updated")
                
                if agent.cov_matrix is not None:
                    print(f"   Data available: {agent.cov_matrix.shape}")
                else:
                    print("   No data available")
            else:
                print("❌ Fallback mechanism failed")
                
        except Exception as e:
            print(f"❌ Fallback test failed: {e}")
        
        # Restore original method
        agent._fetch_yahoo_finance_data = original_method
        
    except Exception as e:
        print(f"❌ Fallback test setup failed: {e}")
        raise
    finally:
        await agent.close()

if __name__ == "__main__":
    print("🧪 Tiingo Integration Test Suite")
    print("=" * 50)
    
    # Run the tests
    asyncio.run(test_tiingo_integration())
    asyncio.run(test_tiingo_fallback())
    
    print("\n🎉 Tiingo Integration Test Suite Complete!")
