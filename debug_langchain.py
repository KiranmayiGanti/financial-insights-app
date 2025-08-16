#!/usr/bin/env python3
"""
Debug LangChain Service
See exactly what's happening and why responses aren't as expected
"""

import asyncio
import json
from app.services.ai.langchain_chat_service import LangChainChatService

async def debug_langchain():
    """Debug the LangChain service step by step"""
    
    print("🔍 **Debugging LangChain Service** 🔍")
    print("=" * 60)
    
    # Initialize service
    chat_service = LangChainChatService()
    
    print(f"✅ Service initialized")
    print(f"   Market Data Service: {'✅ Available' if chat_service.market_data_service else '❌ Not Available'}")
    print(f"   Portfolio Agent: {'✅ Available' if chat_service.portfolio_agent else '❌ Not Available'}")
    print(f"   Sentiment Agent: {'✅ Available' if chat_service.sentiment_agent else '❌ Not Available'}")
    print(f"   Hybrid Search: {'✅ Available' if chat_service.hybrid_search else '❌ Not Available'}")
    
    # Test 1: Simple RSI query
    print(f"\n🔍 **TEST 1: What is RSI?**")
    print("-" * 40)
    
    try:
        response = await chat_service.chat(
            user_message="What is RSI?",
            user_id="debug_user"
        )
        
        print(f"Response Type: {type(response)}")
        print(f"Demo Mode: {response.get('demo', False)}")
        print(f"Enhanced: {response.get('enhanced', False)}")
        print(f"Model: {response.get('model', 'Unknown')}")
        print(f"Sources Count: {len(response.get('sources', []))}")
        
        print(f"\n📄 **FULL RESPONSE:**")
        print(response['response'])
        
        # Check if this is the generic response
        if "This is an intelligent financial analysis powered by LangChain (Demo Mode)" in response['response']:
            print(f"\n❌ **PROBLEM IDENTIFIED:** Still using generic demo response!")
        else:
            print(f"\n✅ **GOOD:** Using specific response!")
            
    except Exception as e:
        print(f"❌ Error: {e}")
    
    # Test 2: Tesla PE ratio query
    print(f"\n🔍 **TEST 2: What's Tesla's PE ratio?**")
    print("-" * 40)
    
    try:
        response = await chat_service.chat(
            user_message="What's Tesla's PE ratio?",
            user_id="debug_user"
        )
        
        print(f"Response Type: {type(response)}")
        print(f"Demo Mode: {response.get('demo', False)}")
        print(f"Enhanced: {response.get('enhanced', False)}")
        print(f"Model: {response.get('model', 'Unknown')}")
        print(f"Sources Count: {len(response.get('sources', []))}")
        
        print(f"\n📄 **FULL RESPONSE:**")
        print(response['response'])
        
        # Check if this is the P/E specific response
        if "P/E Ratio Analysis" in response['response']:
            print(f"\n✅ **GOOD:** Using P/E specific response!")
        else:
            print(f"\n❌ **PROBLEM:** Not using P/E specific response!")
            
    except Exception as e:
        print(f"❌ Error: {e}")
    
    # Test 3: Portfolio analysis query
    print(f"\n🔍 **TEST 3: Analyze my portfolio for diversification**")
    print("-" * 40)
    
    try:
        response = await chat_service.chat(
            user_message="Analyze my portfolio for diversification",
            user_id="debug_user",
            context={
                "portfolio": {
                    "holdings": [
                        {"symbol": "AAPL", "shares": 100, "value": 17500},
                        {"symbol": "TSLA", "shares": 50, "value": 12500}
                    ]
                }
            }
        )
        
        print(f"Response Type: {type(response)}")
        print(f"Demo Mode: {response.get('demo', False)}")
        print(f"Enhanced: {response.get('enhanced', False)}")
        print(f"Model: {response.get('model', 'Unknown')}")
        print(f"Sources Count: {len(response.get('sources', []))}")
        
        print(f"\n📄 **FULL RESPONSE:**")
        print(response['response'])
        
        # Check if this is the portfolio specific response
        if "Portfolio Analysis & Diversification" in response['response']:
            print(f"\n✅ **GOOD:** Using portfolio specific response!")
        else:
            print(f"\n❌ **PROBLEM:** Not using portfolio specific response!")
            
    except Exception as e:
        print(f"❌ Error: {e}")
    
    # Test 4: Check the _try_real_service_integration method
    print(f"\n🔍 **TEST 4: Testing Real Service Integration Method**")
    print("-" * 40)
    
    try:
        # Test the method directly
        enhanced_response = await chat_service._try_real_service_integration(
            "What's Tesla's PE ratio?",
            {"test": True}
        )
        
        if enhanced_response:
            print(f"✅ Enhanced response generated!")
            print(f"   Demo Mode: {enhanced_response.get('demo', False)}")
            print(f"   Enhanced: {enhanced_response.get('enhanced', False)}")
            print(f"   Model: {enhanced_response.get('model', 'Unknown')}")
        else:
            print(f"❌ No enhanced response generated!")
            
    except Exception as e:
        print(f"❌ Error testing real service integration: {e}")
    
    print(f"\n🔍 **DEBUG SUMMARY**")
    print("=" * 40)
    print("The issue is likely that our _try_real_service_integration method")
    print("is not working as expected, so we're falling back to generic responses.")

if __name__ == "__main__":
    asyncio.run(debug_langchain())
