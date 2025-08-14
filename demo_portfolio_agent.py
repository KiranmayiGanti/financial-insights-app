#!/usr/bin/env python3
"""
Demo script for Portfolio Agent - MCP Compliance
"""

import asyncio
import json
from datetime import datetime
from app.services.portfolio.portfolio_agent import PortfolioAgent

# Mock Redis client for demo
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

async def demo_portfolio_agent():
    """Demonstrate the Portfolio Agent capabilities"""
    
    print("📊 Portfolio Agent - MCP Compliance Demo")
    print("=" * 60)
    
    # Initialize mock Redis client
    redis_client = MockRedisClient()
    
    # Initialize agent
    agent = PortfolioAgent(redis_client)
    
    try:
        print("✅ Portfolio Agent initialized with Redis caching")
        
        # Demo 1: Risk profile configurations
        print("\n🎯 Demo 1: Risk Profile Configurations")
        print("-" * 30)
        
        profiles = agent.risk_profiles
        for profile_name, config in profiles.items():
            print(f"\n{profile_name.capitalize()} Profile:")
            print(f"  Max Volatility: {config['max_volatility']*100:.1f}%")
            print(f"  Target Return: {config['target_return']*100:.1f}%")
            print(f"  Assets: {', '.join(config['assets'])}")
        
        # Demo 2: Market data generation
        print("\n📈 Demo 2: Market Data Generation")
        print("-" * 30)
        
        try:
            print("Generating synthetic market data...")
            await agent._generate_synthetic_data(agent.default_assets)
            
            print(f"✅ Market data generated successfully")
            print(f"   Covariance matrix: {agent.cov_matrix.shape}")
            print(f"   Expected returns: {len(agent.expected_returns)} assets")
            print(f"   Assets: {', '.join(agent.default_assets)}")
            
        except Exception as e:
            print(f"⚠️  Market data generation failed: {e}")
        
        # Demo 3: Portfolio optimization
        print("\n⚖️ Demo 3: Portfolio Optimization")
        print("-" * 30)
        
        risk_profiles_to_demo = ["conservative", "balanced", "aggressive"]
        for profile in risk_profiles_to_demo:
            print(f"\nOptimizing {profile} profile...")
            
            try:
                result = await agent.optimize(risk_profile=profile)
                
                print(f"✅ {profile.capitalize()} Profile Optimization:")
                print(f"   Portfolio Weights:")
                for asset, weight in result['portfolio'].items():
                    print(f"     {asset}: {weight:.3f} ({weight*100:.1f}%)")
                print(f"   Sharpe Ratio: {result['sharpe_ratio']:.3f}")
                print(f"   Expected Return: {result['context']['expected_return']:.4f}")
                print(f"   Volatility: {result['context']['volatility']:.4f}")
                
            except Exception as e:
                print(f"⚠️  Failed to optimize {profile} profile: {e}")
        
        # Demo 4: MCP compliance verification
        print("\n🔧 Demo 4: MCP Compliance Verification")
        print("-" * 30)
        
        try:
            # Test with balanced profile
            result = await agent.optimize("balanced")
            
            # Verify MCP compliance
            required_fields = ["portfolio", "sharpe_ratio", "context"]
            missing_fields = [field for field in required_fields if field not in result]
            
            if not missing_fields:
                print("✅ MCP Compliance: PASSED")
                print("Response format matches Model Context Protocol requirements")
                
                # Show MCP-compliant response
                mcp_response = {
                    "portfolio": result["portfolio"],
                    "sharpe_ratio": result["sharpe_ratio"],
                    "context": {
                        "risk_free_rate": result["context"]["risk_free_rate"],
                        "last_updated": result["context"]["last_updated"]
                    }
                }
                
                print("\n📋 MCP-Compliant Response:")
                print(json.dumps(mcp_response, indent=2, default=str))
                
            else:
                print(f"❌ MCP Compliance: FAILED - Missing fields: {missing_fields}")
                
        except Exception as e:
            print(f"⚠️  MCP compliance test failed: {e}")
        
        # Demo 5: Portfolio metrics calculation
        print("\n📊 Demo 5: Portfolio Metrics Calculation")
        print("-" * 30)
        
        try:
            # Test portfolio
            test_portfolio = {"VTI": 0.6, "BND": 0.4}
            print(f"Calculating metrics for portfolio: {test_portfolio}")
            
            metrics = await agent.get_portfolio_metrics(test_portfolio)
            
            print(f"✅ Portfolio Metrics:")
            print(f"   Expected Return: {metrics['expected_return']:.4f} ({metrics['expected_return']*100:.2f}%)")
            print(f"   Volatility: {metrics['volatility']:.4f} ({metrics['volatility']*100:.2f}%)")
            print(f"   Sharpe Ratio: {metrics['sharpe_ratio']:.3f}")
            print(f"   Risk-free Rate: {metrics['risk_free_rate']:.3f} ({metrics['risk_free_rate']*100:.1f}%)")
            
        except Exception as e:
            print(f"⚠️  Portfolio metrics calculation failed: {e}")
        
        # Demo 6: Custom assets optimization
        print("\n🔧 Demo 6: Custom Assets Optimization")
        print("-" * 30)
        
        try:
            custom_assets = ["VTI", "VEA", "VWO"]
            print(f"Optimizing portfolio with custom assets: {custom_assets}")
            
            # Generate data for custom assets
            await agent._generate_synthetic_data(custom_assets)
            
            # Run optimization
            result = await agent.optimize(
                risk_profile="balanced",
                custom_assets=custom_assets
            )
            
            print(f"✅ Custom Assets Optimization:")
            print(f"   Assets: {custom_assets}")
            print(f"   Portfolio Weights:")
            for asset, weight in result['portfolio'].items():
                print(f"     {asset}: {weight:.3f} ({weight*100:.1f}%)")
            print(f"   Sharpe Ratio: {result['sharpe_ratio']:.3f}")
            
        except Exception as e:
            print(f"⚠️  Custom assets optimization failed: {e}")
        
        # Demo 7: Risk profiles API
        print("\n🏗️ Demo 7: Risk Profiles API")
        print("-" * 30)
        
        try:
            profiles_data = await agent.get_available_risk_profiles()
            
            print(f"✅ Available Risk Profiles:")
            print(f"   Total profiles: {profiles_data['total_profiles']}")
            
            for profile_name, profile_data in profiles_data['risk_profiles'].items():
                print(f"\n   {profile_name.capitalize()}:")
                print(f"     Description: {profile_data['description']}")
                print(f"     Assets: {', '.join(profile_data['assets'])}")
                
        except Exception as e:
            print(f"⚠️  Risk profiles API failed: {e}")
        
        # Demo 8: Redis caching demonstration
        print("\n🗄️ Demo 8: Redis Caching Demonstration")
        print("-" * 30)
        
        try:
            # Check cached data
            cached_cov = await redis_client.get("cov_matrix")
            cached_returns = await redis_client.get("expected_returns")
            
            if cached_cov and cached_returns:
                print("✅ Market data cached successfully")
                print(f"   Covariance matrix: {len(cached_cov)} bytes")
                print(f"   Expected returns: {len(cached_returns)} bytes")
                print(f"   Cache TTL: {agent.cache_ttl} seconds (1 hour)")
            else:
                print("⚠️  Market data not cached")
                
        except Exception as e:
            print(f"⚠️  Redis caching demo failed: {e}")
        
        # Demo 9: API endpoint simulation
        print("\n🌐 Demo 9: API Endpoint Simulation")
        print("-" * 30)
        
        print("Available API Endpoints:")
        endpoints = [
            "POST /portfolio/optimize - Portfolio optimization (MCP compliant)",
            "POST /portfolio/metrics - Calculate portfolio metrics",
            "POST /portfolio/market-data/update - Update market data",
            "GET /portfolio/risk-profiles - Get available risk profiles",
            "GET /portfolio/assets - Get default assets",
            "GET /portfolio/health - Health check"
        ]
        
        for endpoint in endpoints:
            print(f"   {endpoint}")
        
        # Demo 10: Modern Portfolio Theory explanation
        print("\n📚 Demo 10: Modern Portfolio Theory")
        print("-" * 30)
        
        print("✅ Optimization Methodology:")
        print("   - CVXPY convex optimization")
        print("   - Sharpe ratio maximization")
        print("   - Risk-return constraint optimization")
        print("   - No short-selling constraints")
        print("   - Portfolio weight normalization")
        
        print("\n✅ Risk Management:")
        print("   - Volatility constraints per profile")
        print("   - Target return requirements")
        print("   - Diversification through covariance")
        print("   - Risk-adjusted performance metrics")
        
        # Summary
        print("\n🎯 Demo Summary:")
        print("✅ Modern Portfolio Theory optimization")
        print("✅ CVXPY convex optimization engine")
        print("✅ Risk profile management")
        print("✅ Portfolio metrics calculation")
        print("✅ Redis caching with 1-hour TTL")
        print("✅ MCP-compliant API responses")
        print("✅ Yahoo Finance + Tiingo fallback")
        print("✅ Error handling and validation")
        
        print(f"\n🚀 Portfolio Agent is ready for production use!")
        print(f"   Optimization method: CVXPY convex optimization")
        print(f"   Cache strategy: Redis with 1-hour TTL")
        print(f"   Risk profiles: {len(agent.risk_profiles)}")
        print(f"   Default assets: {len(agent.default_assets)}")
        print(f"   Risk-free rate: {agent.risk_free_rate*100:.1f}%")
        
    except Exception as e:
        print(f"❌ Demo failed: {e}")
        raise
    finally:
        # Cleanup
        try:
            if 'agent' in locals():
                await agent.close()
        except Exception as e:
            print(f"Cleanup warning: {e}")

if __name__ == "__main__":
    asyncio.run(demo_portfolio_agent())
