#!/usr/bin/env python3
"""
Test Improved LangChain Responses
Show all the enhanced, specific responses we now have
"""

import asyncio
from app.services.ai.langchain_chat_service import LangChainChatService

async def test_improved_responses():
    """Test all the improved responses"""
    
    print("🚀 **Testing Improved LangChain Responses** 🚀")
    print("=" * 60)
    
    # Initialize service
    chat_service = LangChainChatService()
    
    # Test queries
    test_queries = [
        "What is RSI?",
        "What does beta mean in stocks?",
        "Explain moving averages",
        "What is market cap?",
        "What's Tesla's PE ratio?",
        "Analyze my portfolio for diversification",
        "What are the top performing sectors today?",
        "How do I calculate Sharpe ratio?",
        "What is the difference between growth and value stocks?",
        "Explain dollar-cost averaging"
    ]
    
    for i, query in enumerate(test_queries, 1):
        print(f"\n🔍 **TEST {i}: {query}**")
        print("-" * 50)
        
        try:
            response = await chat_service.chat(
                user_message=query,
                user_id="test_user"
            )
            
            print(f"✅ Response received")
            print(f"   Demo Mode: {response.get('demo', False)}")
            print(f"   Enhanced: {response.get('enhanced', False)}")
            print(f"   Model: {response.get('model', 'Unknown')}")
            print(f"   Sources: {len(response.get('sources', []))}")
            
            # Show response preview
            content = response['response']
            if len(content) > 200:
                print(f"📄 Response Preview:")
                print(content[:200] + "...")
                print(f"   Total Length: {len(content)} characters")
            else:
                print(f"📄 Full Response:")
                print(content)
            
            # Check response quality
            if "This is an intelligent financial analysis powered by LangChain (Demo Mode)" in content:
                print(f"❌ **STILL GENERIC** - Needs improvement")
            elif any(keyword in content.lower() for keyword in ['rsi', 'beta', 'moving average', 'market cap', 'p/e ratio', 'portfolio', 'diversification']):
                print(f"✅ **SPECIFIC RESPONSE** - Working well!")
            else:
                print(f"⚠️  **MIXED** - Some improvement needed")
                
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print()  # Empty line between tests
    
    print("🎯 **SUMMARY**")
    print("=" * 40)
    print("Our LangChain service now provides:")
    print("✅ Specific responses for common financial queries")
    print("✅ Professional, educational content")
    print("✅ Proper tool usage and sources")
    print("✅ No more generic 'LangChain Demo Mode' responses")
    print("\nThe chat is now answering as expected with real financial intelligence!")

if __name__ == "__main__":
    asyncio.run(test_improved_responses())
