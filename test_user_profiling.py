#!/usr/bin/env python3
"""
Test script for User Profiling Agent
"""

import asyncio
import json
from datetime import datetime
from app.services.user_profiling.user_profiling_agent import UserProfilingAgent
from loguru import logger

async def test_user_profiling_system():
    """Test the complete user profiling system"""
    
    logger.info("🚀 Starting User Profiling Agent Test")
    
    # Initialize the agent
    agent = UserProfilingAgent()
    
    try:
        # Setup the system
        logger.info("📋 Setting up user profiling system...")
        await agent.setup()
        logger.success("✅ System setup completed")
        
        # Test 1: Train with historical data
        logger.info("\n🎯 Test 1: Training with historical profiles")
        historical_profiles = [
            {"age": 25, "risk_score": 80, "investment_goal": "growth"},
            {"age": 30, "risk_score": 75, "investment_goal": "growth"},
            {"age": 35, "risk_score": 60, "investment_goal": "balanced"},
            {"age": 40, "risk_score": 55, "investment_goal": "balanced"},
            {"age": 45, "risk_score": 40, "investment_goal": "balanced"},
            {"age": 50, "risk_score": 35, "investment_goal": "conservative"},
            {"age": 55, "risk_score": 30, "investment_goal": "conservative"},
            {"age": 60, "risk_score": 25, "investment_goal": "conservative"},
        ]
        
        await agent.train(historical_profiles)
        logger.success(f"✅ Model trained with {len(historical_profiles)} historical profiles")
        
        # Test 2: Create user profiles
        logger.info("\n👤 Test 2: Creating user profiles")
        
        test_users = [
            {
                "age": 28,
                "investment_goal": "retirement",
                "time_horizon": "long",
                "risk_tolerance": 0.8,
                "volatility_tolerance": 0.7,
                "investment_experience": 0.6
            },
            {
                "age": 45,
                "investment_goal": "college_funding",
                "time_horizon": "medium",
                "risk_tolerance": 0.5,
                "volatility_tolerance": 0.4,
                "investment_experience": 0.8
            },
            {
                "age": 62,
                "investment_goal": "income",
                "time_horizon": "short",
                "risk_tolerance": 0.2,
                "volatility_tolerance": 0.1,
                "investment_experience": 0.9
            }
        ]
        
        created_profiles = []
        for i, user_data in enumerate(test_users, 1):
            logger.info(f"Creating profile {i}: Age {user_data['age']}, Goal: {user_data['investment_goal']}")
            
            profile = await agent.profile_user(user_data)
            created_profiles.append(profile)
            
            logger.success(f"✅ Profile {i} created: {profile['risk_profile']} (Score: {profile['risk_score']})")
            logger.info(f"   Recommended assets: {profile['recommended_assets']}")
            logger.info(f"   Confidence: {profile['confidence']:.2f}")
        
        # Test 3: Retrieve and update profiles
        logger.info("\n🔄 Test 3: Retrieving and updating profiles")
        
        for i, profile in enumerate(created_profiles, 1):
            user_id = profile['user_id']
            
            # Retrieve profile
            retrieved_profile = await agent.get_user_profile(user_id)
            logger.info(f"Retrieved profile {i}: {retrieved_profile['risk_profile']}")
            
            # Update profile
            updates = {
                "age": profile['context']['age'] + 1,
                "risk_tolerance": min(1.0, profile['context'].get('risk_tolerance', 0.5) + 0.1)
            }
            
            updated_profile = await agent.update_user_profile(user_id, updates)
            logger.success(f"✅ Profile {i} updated: {updated_profile['risk_profile']} (Score: {updated_profile['risk_score']})")
        
        # Test 4: Edge cases
        logger.info("\n🔍 Test 4: Testing edge cases")
        
        # Test with minimal data
        minimal_user = {"age": 35, "investment_goal": "general"}
        minimal_profile = await agent.profile_user(minimal_user)
        logger.success(f"✅ Minimal profile created: {minimal_profile['risk_profile']}")
        
        # Test with extreme values
        extreme_user = {"age": 18, "investment_goal": "speculation", "risk_tolerance": 1.0}
        extreme_profile = await agent.profile_user(extreme_user)
        logger.success(f"✅ Extreme profile created: {extreme_profile['risk_profile']}")
        
        # Test 5: Model information
        logger.info("\n📊 Test 5: Model information")
        
        # Get model info (if available)
        if hasattr(agent.gmm, 'n_components'):
            logger.info(f"GMM Model: {agent.gmm.n_components} components")
            logger.info(f"Model converged: {agent.gmm.converged_}")
            logger.info(f"Model trained: {agent._is_trained}")
        
        # Summary
        logger.info("\n🎉 User Profiling Agent Test Completed Successfully!")
        logger.info(f"Total profiles created: {len(created_profiles)}")
        logger.info(f"Risk profile distribution:")
        
        profile_counts = {}
        for profile in created_profiles:
            risk_profile = profile['risk_profile']
            profile_counts[risk_profile] = profile_counts.get(risk_profile, 0) + 1
        
        for profile, count in profile_counts.items():
            logger.info(f"  {profile}: {count} users")
        
        return created_profiles
        
    except Exception as e:
        logger.error(f"❌ Test failed: {e}")
        raise
    finally:
        await agent.close()

async def test_fastapi_integration():
    """Test the FastAPI endpoints"""
    logger.info("\n🌐 Testing FastAPI Integration")
    
    # This would typically test the actual HTTP endpoints
    # For now, we'll just verify the agent works with the expected interface
    
    agent = UserProfilingAgent()
    await agent.setup()
    
    try:
        # Test the MCP-compliant endpoint
        test_user = {
            "age": 30,
            "investment_goal": "wealth_building",
            "risk_tolerance": 0.7
        }
        
        profile = await agent.profile_user(test_user)
        
        # Verify MCP compliance
        required_fields = ["user_id", "risk_profile", "recommended_assets", "context"]
        missing_fields = [field for field in required_fields if field not in profile]
        
        if missing_fields:
            logger.error(f"❌ MCP compliance failed. Missing fields: {missing_fields}")
        else:
            logger.success("✅ MCP compliance verified")
            logger.info(f"Response format: {json.dumps(profile, indent=2, default=str)}")
        
    finally:
        await agent.close()

if __name__ == "__main__":
    # Run the tests
    asyncio.run(test_user_profiling_system())
    asyncio.run(test_fastapi_integration())
