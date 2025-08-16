#!/usr/bin/env python3
"""
Show Detailed LangChain Responses
Demonstrates the actual answers our system provides
"""

import asyncio
import json
from app.services.ai.langchain_chat_service import LangChainChatService

async def show_detailed_answers():
    """Show detailed responses for key queries"""
    
    print("🧠 **LangChain Financial Chat - Detailed Response Examples** 🧠")
    print("=" * 70)
    
    # Initialize the service
    chat_service = LangChainChatService()
    
    # Test queries with detailed output
    test_queries = [
        {
            "category": "Simple Definition",
            "query": "What is RSI?",
            "description": "Basic financial concept explanation"
        },
        {
            "category": "Complex Portfolio Analysis",
            "query": "I'm 35, have $50k, want to retire early, current portfolio is 70% tech stocks, inflation is rising, and I'm worried about recession - should I rebalance?",
            "description": "Multi-factor personal portfolio analysis"
        },
        {
            "category": "Stock Analysis",
            "query": "What's Tesla's current PE ratio?",
            "description": "Specific stock valuation query"
        },
        {
            "category": "Market Analysis",
            "query": "Is the market bullish or bearish?",
            "description": "Current market sentiment analysis"
        }
    ]
    
    for i, test in enumerate(test_queries, 1):
        print(f"\n{'='*70}")
        print(f"🔍 **TEST {i}: {test['category']}**")
        print(f"Query: {test['query']}")
        print(f"Description: {test['description']}")
        print(f"{'='*70}")
        
        try:
            # Get response
            response = await chat_service.chat(
                user_message=test['query'],
                user_id="demo_user",
                context={
                    "user_profile": {
                        "age": 35,
                        "risk_tolerance": "moderate",
                        "investment_style": "growth"
                    },
                    "current_portfolio": {
                        "total_value": 50000,
                        "holdings": [
                            {"symbol": "TSLA", "shares": 100, "value": 25000},
                            {"symbol": "AAPL", "shares": 50, "value": 8750}
                        ]
                    }
                }
            )
            
            print(f"\n📝 **RESPONSE:**")
            print(f"Confidence: {response['confidence']}")
            print(f"Model: {response['model']}")
            print(f"Demo Mode: {response.get('demo', False)}")
            print(f"Sources: {len(response.get('sources', []))}")
            
            print(f"\n📄 **FULL RESPONSE CONTENT:**")
            print("-" * 50)
            print(response['response'])
            print("-" * 50)
            
            if response.get('sources'):
                print(f"\n🔧 **TOOLS USED:**")
                for j, source in enumerate(response['sources'], 1):
                    print(f"  {j}. {source['tool']}")
                    print(f"     Result: {source['result']}")
            
            print(f"\n✅ **Response Quality Analysis:**")
            content_length = len(response['response'])
            print(f"  • Response Length: {content_length} characters")
            print(f"  • Financial Terms: {sum(1 for term in ['analysis', 'recommendation', 'risk', 'diversification', 'allocation', 'valuation'] if term in response['response'].lower())}")
            print(f"  • Professional Structure: {'Yes' if '**' in response['response'] else 'No'}")
            print(f"  • Risk Warnings: {'Yes' if any(term in response['response'].lower() for term in ['risk', 'warning', 'disclaimer']) else 'No'}")
            
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print(f"\n{'='*70}")
        input("Press Enter to continue to next query...")

if __name__ == "__main__":
    asyncio.run(show_detailed_answers())
