#!/usr/bin/env python3
"""
Test Real Service Integration
Check if LangChain is using real backend services
"""

import asyncio
from app.services.ai.langchain_chat_service import LangChainChatService

async def test_real_integration():
    """Test if real services are being used"""
    
    print("🧠 **Testing Real Service Integration** 🧠")
    print("=" * 50)
    
    # Initialize service
    chat_service = LangChainChatService()
    
    print(f"✅ Service initialized")
    print(f"   Market Data Service: {'✅ Available' if chat_service.market_data_service else '❌ Not Available'}")
    print(f"   Portfolio Agent: {'✅ Available' if chat_service.portfolio_agent else '❌ Not Available'}")
    print(f"   Sentiment Agent: {'✅ Available' if chat_service.sentiment_agent else '❌ Not Available'}")
    print(f"   Hybrid Search: {'✅ Available' if chat_service.hybrid_search else '❌ Not Available'}")
    
    # Test a stock query
    print(f"\n🔍 Testing Stock Query: 'What's Tesla's PE ratio?'")
    
    try:
        response = await chat_service.chat(
            user_message="What's Tesla's PE ratio?",
            user_id="test_user",
            context={"test": True}
        )
        
        print(f"✅ Response received")
        print(f"   Demo Mode: {response.get('demo', False)}")
        print(f"   Enhanced: {response.get('enhanced', False)}")
        print(f"   Model: {response.get('model', 'Unknown')}")
        print(f"   Sources: {len(response.get('sources', []))}")
        
        if response.get('sources'):
            print(f"   Tools Used:")
            for source in response['sources']:
                print(f"     - {source['tool']}: {source['result']}")
        
        print(f"\n📄 Response Preview:")
        print(response['response'][:300] + "..." if len(response['response']) > 300 else response['response'])
        
    except Exception as e:
        print(f"❌ Error: {e}")
    
    # Test a portfolio query
    print(f"\n🔍 Testing Portfolio Query: 'Analyze my portfolio for diversification'")
    
    try:
        response = await chat_service.chat(
            user_message="Analyze my portfolio for diversification",
            user_id="test_user",
            context={
                "portfolio": {
                    "holdings": [
                        {"symbol": "AAPL", "shares": 100, "value": 17500},
                        {"symbol": "TSLA", "shares": 50, "value": 12500}
                    ]
                }
            }
        )
        
        print(f"✅ Response received")
        print(f"   Demo Mode: {response.get('demo', False)}")
        print(f"   Enhanced: {response.get('enhanced', False)}")
        print(f"   Model: {response.get('model', 'Unknown')}")
        print(f"   Sources: {len(response.get('sources', []))}")
        
        if response.get('sources'):
            print(f"   Tools Used:")
            for source in response['sources']:
                print(f"     - {source['tool']}: {source['result']}")
        
        print(f"\n📄 Response Preview:")
        print(response['response'][:300] + "..." if len(response['response']) > 300 else response['response'])
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_real_integration())
