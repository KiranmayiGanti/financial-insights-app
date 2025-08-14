#!/usr/bin/env python3
"""
Test script for OpenAI API integration
"""

import asyncio
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def test_openai_integration():
    """Test OpenAI API integration"""
    print("🧪 Testing OpenAI API Integration")
    print("=" * 50)
    
    # Check if API key is set
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("❌ OPENAI_API_KEY not found in environment variables")
        print("Please add your OpenAI API key to the .env file")
        return False
    
    print(f"✅ OpenAI API key found: {api_key[:20]}...")
    
    try:
        # Import OpenAI service
        from app.services.ai.openai_service import OpenAIService
        
        # Initialize service
        openai_service = OpenAIService()
        
        # Test connection
        print("\n🔌 Testing OpenAI API connection...")
        is_connected = await openai_service.test_connection()
        
        if is_connected:
            print("✅ OpenAI API connection successful!")
            print(f"📊 Model: {openai_service.model}")
            print(f"🔢 Max tokens: {openai_service.max_tokens}")
            print(f"🌡️ Temperature: {openai_service.temperature}")
        else:
            print("❌ OpenAI API connection failed")
            return False
        
        # Test financial insight generation
        print("\n💡 Testing financial insight generation...")
        test_market_data = {
            "price": 150.25,
            "volume": 1000000,
            "change": 2.50,
            "change_percent": 1.69,
            "market_cap": 2500000000
        }
        
        insight = await openai_service.generate_financial_insight(
            symbol="AAPL",
            market_data=test_market_data,
            context="Test analysis request"
        )
        
        if insight:
            print("✅ Financial insight generation successful!")
            print(f"📈 Symbol: {insight['symbol']}")
            print(f"🤖 Model: {insight['model']}")
            print(f"📊 Analysis type: {insight['analysis_type']}")
            print(f"💭 Insight preview: {insight['insight'][:100]}...")
        else:
            print("❌ Financial insight generation failed")
            return False
        
        print("\n🎉 All OpenAI integration tests passed!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure you have installed the requirements: pip install -r requirements.txt")
        return False
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        return False

async def test_simple_openai():
    """Test basic OpenAI functionality without app imports"""
    print("\n🧪 Testing Basic OpenAI Functionality")
    print("=" * 50)
    
    try:
        import openai
        
        # Set API key
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            print("❌ OPENAI_API_KEY not found")
            return False
        
        # Use the new OpenAI API format
        client = openai.OpenAI(api_key=api_key)
        
        # Test simple completion
        print("🔌 Testing basic OpenAI API call...")
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": "Say 'Hello, Financial Insights!'"}],
            max_tokens=20
        )
        
        if response.choices and len(response.choices) > 0:
            message = response.choices[0].message.content
            print(f"✅ OpenAI API working! Response: {message}")
            return True
        else:
            print("❌ No response from OpenAI API")
            return False
            
    except Exception as e:
        print(f"❌ Basic OpenAI test failed: {e}")
        return False

async def main():
    """Main test function"""
    print("🚀 OpenAI Integration Test Suite")
    print("=" * 50)
    
    # Test basic functionality first
    basic_test = await test_simple_openai()
    
    if basic_test:
        # Test full integration
        integration_test = await test_openai_integration()
        
        if integration_test:
            print("\n🎯 Summary: OpenAI integration is working perfectly!")
            print("You can now use AI-powered financial insights in your application.")
        else:
            print("\n⚠️ Summary: Basic OpenAI works, but integration has issues.")
    else:
        print("\n❌ Summary: OpenAI API is not working. Check your API key and internet connection.")
    
    print("\n" + "=" * 50)

if __name__ == "__main__":
    asyncio.run(main())
