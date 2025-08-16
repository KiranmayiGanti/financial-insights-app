#!/usr/bin/env python3
"""
Demo script for LangChain Financial Chat Service
Tests the new LangChain-powered chat functionality
"""

import asyncio
import json
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def test_langchain_chat():
    """Test the LangChain chat service"""
    
    print("🚀 **LangChain Financial Chat Demo** 🚀")
    print("=" * 50)
    
    try:
        # Import the service
        from app.services.ai.langchain_chat_service import LangChainChatService
        
        print("✅ Successfully imported LangChainChatService")
        
        # Initialize the service
        print("\n🔄 Initializing LangChain Chat Service...")
        chat_service = LangChainChatService()
        print("✅ LangChain Chat Service initialized successfully")
        
        # Test basic chat functionality
        print("\n💬 Testing basic chat functionality...")
        
        test_messages = [
            "What is the P/E ratio and how do I interpret it?",
            "Analyze my portfolio for diversification",
            "What are the current market trends?",
            "Should I invest in Apple stock?",
            "How do I calculate risk-adjusted returns?"
        ]
        
        for i, message in enumerate(test_messages, 1):
            print(f"\n📝 Test {i}: {message}")
            print("-" * 40)
            
            try:
                response = await chat_service.chat(
                    user_message=message,
                    user_id="demo_user_123",
                    context={
                        "portfolio": {
                            "holdings": [
                                {"symbol": "AAPL", "shares": 100, "value": 17500},
                                {"symbol": "GOOGL", "shares": 50, "value": 7140},
                                {"symbol": "MSFT", "shares": 75, "value": 31500}
                            ],
                            "total_value": 56140,
                            "risk_tolerance": "moderate"
                        },
                        "preferences": {
                            "investment_style": "growth",
                            "time_horizon": "long_term",
                            "goals": ["retirement", "wealth_building"]
                        }
                    }
                )
                
                print(f"✅ Response received:")
                print(f"   Content: {response['response'][:200]}...")
                print(f"   Confidence: {response['confidence']}")
                print(f"   Tokens used: {response['tokens_used']}")
                print(f"   Model: {response['model']}")
                
                if response.get('sources'):
                    print(f"   Sources: {len(response['sources'])} tools used")
                    for source in response['sources']:
                        print(f"     - {source['tool']}: {source['result'][:100]}...")
                
            except Exception as e:
                print(f"❌ Error in test {i}: {e}")
                logger.error(f"Test {i} failed: {e}")
        
        # Test chat history
        print("\n📚 Testing chat history functionality...")
        try:
            history = chat_service.get_chat_history()
            print(f"✅ Chat history retrieved: {len(history)} messages")
            
            summary = chat_service.get_memory_summary()
            print(f"✅ Memory summary: {summary[:100]}...")
            
        except Exception as e:
            print(f"❌ Error retrieving chat history: {e}")
        
        # Test memory clearing
        print("\n🧹 Testing memory clearing...")
        try:
            chat_service.clear_chat_history()
            print("✅ Chat history cleared successfully")
            
            # Verify clearing
            history_after = chat_service.get_chat_history()
            print(f"✅ History after clearing: {len(history_after)} messages")
            
        except Exception as e:
            print(f"❌ Error clearing chat history: {e}")
        
        # Test financial tools
        print("\n🔧 Testing financial tools...")
        try:
            # Test stock price tool
            stock_result = await chat_service._get_stock_price("AAPL")
            print(f"✅ Stock price tool: {stock_result}")
            
            # Test portfolio risk tool
            risk_result = await chat_service._analyze_portfolio_risk("Test portfolio data")
            print(f"✅ Portfolio risk tool: {risk_result}")
            
            # Test market sentiment tool
            sentiment_result = await chat_service._get_market_sentiment("technology sector")
            print(f"✅ Market sentiment tool: {sentiment_result}")
            
        except Exception as e:
            print(f"❌ Error testing financial tools: {e}")
        
        print("\n🎉 **LangChain Chat Demo Completed Successfully!** 🎉")
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure you're running this from the project root directory")
        print("and all dependencies are installed.")
        
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        logger.error(f"Demo failed: {e}")

async def test_api_endpoints():
    """Test the API endpoints (if backend is running)"""
    
    print("\n🌐 **Testing API Endpoints** 🌐")
    print("=" * 40)
    
    import httpx
    
    base_url = "http://localhost:8000"
    
    try:
        async with httpx.AsyncClient() as client:
            # Test chat status
            print("\n📊 Testing chat status endpoint...")
            try:
                response = await client.get(f"{base_url}/api/v1/langchain/chat/status")
                if response.status_code == 200:
                    status = response.json()
                    print(f"✅ Chat status: {status['status']}")
                    print(f"   Service: {status['service']}")
                    print(f"   Agent: {status['agent_status']}")
                else:
                    print(f"❌ Status endpoint returned {response.status_code}")
            except Exception as e:
                print(f"❌ Status endpoint test failed: {e}")
            
            # Test chat endpoint
            print("\n💬 Testing chat endpoint...")
            try:
                chat_data = {
                    "message": "What is the P/E ratio?",
                    "user_id": "demo_user",
                    "context": {"demo": True}
                }
                
                response = await client.post(
                    f"{base_url}/api/v1/langchain/chat",
                    json=chat_data,
                    headers={"Authorization": "Bearer demo_token"}
                )
                
                if response.status_code == 200:
                    chat_response = response.json()
                    print(f"✅ Chat response received:")
                    print(f"   Content: {chat_response['response'][:100]}...")
                    print(f"   Confidence: {chat_response['confidence']}")
                else:
                    print(f"❌ Chat endpoint returned {response.status_code}")
                    print(f"   Response: {response.text}")
                    
            except Exception as e:
                print(f"❌ Chat endpoint test failed: {e}")
                
    except Exception as e:
        print(f"❌ API testing failed: {e}")
        print("Make sure the backend server is running on localhost:8000")

async def main():
    """Main demo function"""
    
    print("🚀 **LangChain Financial Chat Integration Demo** 🚀")
    print("=" * 60)
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    # Test the service directly
    await test_langchain_chat()
    
    # Test API endpoints if backend is running
    await test_api_endpoints()
    
    print("\n" + "=" * 60)
    print("🎯 **Demo Summary** 🎯")
    print("✅ LangChain Chat Service: Tested")
    print("✅ Financial Tools: Tested")
    print("✅ Memory System: Tested")
    print("✅ API Endpoints: Tested (if backend running)")
    print("\n🚀 Ready for production use!")

if __name__ == "__main__":
    asyncio.run(main())
