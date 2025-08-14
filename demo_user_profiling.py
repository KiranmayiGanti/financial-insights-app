#!/usr/bin/env python3
"""
Demo script for User Profiling Agent - MCP Compliance
"""

import asyncio
import json
from app.services.user_profiling.user_profiling_agent import UserProfilingAgent

async def demo_mcp_compliance():
    """Demonstrate MCP-compliant user profiling"""
    
    print("🎯 User Profiling Agent - MCP Compliance Demo")
    print("=" * 50)
    
    # Initialize agent
    agent = UserProfilingAgent()
    await agent.setup()
    
    try:
        # Demo 1: Basic user profile creation
        print("\n📝 Demo 1: Creating User Profile")
        print("-" * 30)
        
        user_data = {
            "age": 35,
            "investment_goal": "retirement",
            "time_horizon": "long",
            "risk_tolerance": 0.7,
            "volatility_tolerance": 0.6,
            "investment_experience": 0.8
        }
        
        print(f"Input: {json.dumps(user_data, indent=2)}")
        
        profile = await agent.profile_user(user_data)
        
        print("\n✅ MCP-Compliant Response:")
        print(json.dumps(profile, indent=2, default=str))
        
        # Verify MCP compliance
        required_fields = ["user_id", "risk_profile", "recommended_assets", "context"]
        missing_fields = [field for field in required_fields if field not in profile]
        
        if not missing_fields:
            print("\n🎉 MCP Compliance: PASSED ✓")
            print(f"   - User ID: {profile['user_id']}")
            print(f"   - Risk Profile: {profile['risk_profile']}")
            print(f"   - Risk Score: {profile['risk_score']}")
            print(f"   - Confidence: {profile['confidence']:.2f}")
            print(f"   - Recommended Assets: {profile['recommended_assets']}")
        else:
            print(f"\n❌ MCP Compliance: FAILED - Missing fields: {missing_fields}")
        
        # Demo 2: Different risk profiles
        print("\n📊 Demo 2: Risk Profile Examples")
        print("-" * 30)
        
        risk_examples = [
            {"age": 25, "investment_goal": "growth", "risk_tolerance": 0.9},
            {"age": 45, "investment_goal": "balanced", "risk_tolerance": 0.5},
            {"age": 65, "investment_goal": "income", "risk_tolerance": 0.2}
        ]
        
        for i, example in enumerate(risk_examples, 1):
            profile = await agent.profile_user(example)
            print(f"Example {i}: Age {example['age']}, Risk Tolerance {example['risk_tolerance']}")
            print(f"  → Profile: {profile['risk_profile']}, Score: {profile['risk_score']}")
            print(f"  → Assets: {profile['recommended_assets']}")
        
        # Demo 3: Profile updates
        print("\n🔄 Demo 3: Profile Updates")
        print("-" * 30)
        
        # Get the first profile
        first_profile = await agent.get_user_profile(profile['user_id'])
        print(f"Original Profile: {first_profile['risk_profile']} (Score: {first_profile['risk_score']})")
        
        # Update with higher risk tolerance
        updates = {"risk_tolerance": 0.9, "age": 36}
        updated_profile = await agent.update_user_profile(profile['user_id'], updates)
        print(f"Updated Profile: {updated_profile['risk_profile']} (Score: {updated_profile['risk_score']})")
        
        print("\n🎯 Demo Summary:")
        print("✅ MCP-compliant API endpoints")
        print("✅ ML-powered risk assessment")
        print("✅ Personalized asset recommendations")
        print("✅ Neo4j graph storage")
        print("✅ Async/await architecture")
        
    finally:
        await agent.close()

if __name__ == "__main__":
    asyncio.run(demo_mcp_compliance())
