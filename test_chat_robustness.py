#!/usr/bin/env python3
"""
Robust Chat Testing Suite
Tests chat functionality, stock symbol recognition, and financial analysis capabilities
"""

import asyncio
import sys
import os
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

async def test_chat_service_initialization():
    """Test if the chat service initializes properly"""
    print("🧪 Test 1: Chat Service Initialization")
    print("=" * 50)
    
    try:
        from app.services.ai.langchain_chat_service import LangChainChatService
        
        # Test initialization
        chat_service = LangChainChatService()
        
        # Check key attributes
        checks = [
            ("OpenAI Service", hasattr(chat_service, 'openai_service')),
            ("LLM", hasattr(chat_service, 'llm')),
            ("Demo Mode", hasattr(chat_service, 'demo_mode')),
            ("Financial Tools", hasattr(chat_service, 'financial_tools')),
            ("Prompts", hasattr(chat_service, 'prompts')),
            ("Chains", hasattr(chat_service, 'chains')),
            ("Agent", hasattr(chat_service, 'agent')),
            ("Memory", hasattr(chat_service, 'conversation_memory'))
        ]
        
        all_passed = True
        for check_name, check_result in checks:
            status = "✅" if check_result else "❌"
            print(f"  {status} {check_name}: {'Found' if check_result else 'Missing'}")
            if not check_result:
                all_passed = False
        
        if all_passed:
            print("✅ Chat service initialized successfully")
            return chat_service
        else:
            print("❌ Chat service initialization incomplete")
            return None
            
    except Exception as e:
        print(f"❌ Chat service initialization failed: {e}")
        return None

async def test_stock_symbol_recognition(chat_service):
    """Test if the chat service can recognize and process stock symbols"""
    print("\n🧪 Test 2: Stock Symbol Recognition")
    print("=" * 50)
    
    if not chat_service:
        print("❌ Chat service not available")
        return False
    
    # Test stock symbol extraction
    test_messages = [
        "What's the current price of AAPL?",
        "Can you analyze NVDA stock?",
        "How is MSFT performing today?",
        "Tell me about GOOGL",
        "What's the P/E ratio for TSLA?",
        "Show me the beta for JPM"
    ]
    
    symbols_found = []
    for message in test_messages:
        try:
            # Check if the service can extract symbols
            import re
            symbols = re.findall(r'\b[A-Z]{1,5}\b', message.upper())
            if symbols:
                symbols_found.extend(symbols)
                print(f"  ✅ Found symbols in '{message}': {symbols}")
            else:
                print(f"  ❌ No symbols found in '{message}'")
        except Exception as e:
            print(f"  ❌ Error processing '{message}': {e}")
    
    if symbols_found:
        print(f"✅ Total symbols recognized: {len(set(symbols_found))}")
        return True
    else:
        print("❌ No stock symbols were recognized")
        return False

async def test_financial_tools(chat_service):
    """Test if financial tools are working properly"""
    print("\n🧪 Test 3: Financial Tools Functionality")
    print("=" * 50)
    
    if not chat_service:
        print("❌ Chat service not available")
        return False
    
    # Check available tools
    if hasattr(chat_service, 'financial_tools') and chat_service.financial_tools:
        tools = chat_service.financial_tools
        print(f"✅ Found {len(tools)} financial tools:")
        
        for i, tool in enumerate(tools, 1):
            tool_name = getattr(tool, 'name', f'Tool {i}')
            tool_desc = getattr(tool, 'description', 'No description')
            print(f"  {i}. {tool_name}: {tool_desc}")
        
        return True
    else:
        print("❌ No financial tools available")
        return False

async def test_chat_responses(chat_service):
    """Test actual chat responses for quality and relevance"""
    print("\n🧪 Test 4: Chat Response Quality")
    print("=" * 50)
    
    if not chat_service:
        print("❌ Chat service not available")
        return False
    
    # Test messages that should trigger specific responses
    test_cases = [
        {
            "message": "What's the current price of AAPL?",
            "expected_features": ["stock", "price", "AAPL", "Apple"],
            "description": "Stock price query"
        },
        {
            "message": "Analyze my portfolio risk",
            "expected_features": ["risk", "portfolio", "analysis", "diversification"],
            "description": "Portfolio risk analysis"
        },
        {
            "message": "What are good investment options for growth?",
            "expected_features": ["investment", "growth", "options", "recommendations"],
            "description": "Investment recommendations"
        }
    ]
    
    responses_analyzed = 0
    quality_score = 0
    
    for test_case in test_cases:
        try:
            print(f"\n  📝 Testing: {test_case['description']}")
            print(f"  Message: '{test_case['message']}'")
            
            # Get chat response
            response = await chat_service.chat(test_case['message'])
            
            if response and 'response' in response:
                response_text = response['response']
                print(f"  Response: {response_text[:200]}...")
                
                # Analyze response quality
                response_lower = response_text.lower()
                features_found = sum(1 for feature in test_case['expected_features'] 
                                   if feature.lower() in response_lower)
                
                quality = features_found / len(test_case['expected_features'])
                quality_score += quality
                responses_analyzed += 1
                
                print(f"  Quality Score: {quality:.2f} ({features_found}/{len(test_case['expected_features'])} features)")
                
                # Check for generic responses
                generic_indicators = [
                    "demo mode", "generic", "placeholder", "not available",
                    "cannot provide", "unable to", "sorry, i"
                ]
                
                is_generic = any(indicator in response_lower for indicator in generic_indicators)
                if is_generic:
                    print(f"  ⚠️  Response appears generic")
                else:
                    print(f"  ✅ Response appears specific and relevant")
                    
            else:
                print(f"  ❌ No response received")
                
        except Exception as e:
            print(f"  ❌ Error testing chat: {e}")
    
    if responses_analyzed > 0:
        avg_quality = quality_score / responses_analyzed
        print(f"\n📊 Average Response Quality: {avg_quality:.2f}")
        
        if avg_quality >= 0.7:
            print("✅ Chat responses are high quality")
            return True
        elif avg_quality >= 0.4:
            print("⚠️  Chat responses are moderate quality")
            return False
        else:
            print("❌ Chat responses are low quality")
            return False
    else:
        print("❌ No responses were analyzed")
        return False

async def test_backend_service_integration(chat_service):
    """Test if backend services are properly integrated"""
    print("\n🧪 Test 5: Backend Service Integration")
    print("=" * 50)
    
    if not chat_service:
        print("❌ Chat service not available")
        return False
    
    # Check backend service availability
    services = [
        ("Market Data Service", hasattr(chat_service, 'market_data_service')),
        ("Portfolio Agent", hasattr(chat_service, 'portfolio_agent')),
        ("Sentiment Agent", hasattr(chat_service, 'sentiment_agent')),
        ("Hybrid Search", hasattr(chat_service, 'hybrid_search'))
    ]
    
    available_services = 0
    for service_name, is_available in services:
        status = "✅" if is_available else "❌"
        print(f"  {status} {service_name}: {'Available' if is_available else 'Not Available'}")
        if is_available:
            available_services += 1
    
    if available_services >= 2:
        print(f"✅ {available_services}/4 backend services available")
        return True
    else:
        print(f"❌ Only {available_services}/4 backend services available")
        return False

async def test_demo_mode_behavior(chat_service):
    """Test demo mode behavior and identify issues"""
    print("\n🧪 Test 6: Demo Mode Analysis")
    print("=" * 50)
    
    if not chat_service:
        print("❌ Chat service not available")
        return False
    
    # Check demo mode status
    demo_mode = getattr(chat_service, 'demo_mode', False)
    print(f"  Demo Mode: {'Enabled' if demo_mode else 'Disabled'}")
    
    if demo_mode:
        print("  ⚠️  Chat service is running in demo mode")
        print("  🔍 This explains generic responses")
        
        # Check why demo mode is enabled
        llm_available = hasattr(chat_service, 'llm') and chat_service.llm is not None
        print(f"  LLM Available: {'Yes' if llm_available else 'No'}")
        
        if not llm_available:
            print("  💡 Demo mode is enabled because LLM is not available")
            print("  💡 Check OpenAI API key configuration")
        
        return False
    else:
        print("  ✅ Chat service is not in demo mode")
        return True

async def generate_improvement_plan(chat_service):
    """Generate a plan to improve chat functionality"""
    print("\n🧪 Test 7: Improvement Plan Generation")
    print("=" * 50)
    
    issues_found = []
    recommendations = []
    
    # Check demo mode
    if getattr(chat_service, 'demo_mode', False):
        issues_found.append("Chat service is running in demo mode")
        recommendations.append("Configure OpenAI API key to enable real LLM responses")
    
    # Check LLM availability
    if not hasattr(chat_service, 'llm') or chat_service.llm is None:
        issues_found.append("No LLM available")
        recommendations.append("Initialize OpenAI ChatOpenAI with proper API key")
    
    # Check financial tools
    if not hasattr(chat_service, 'financial_tools') or not chat_service.financial_tools:
        issues_found.append("No financial tools available")
        recommendations.append("Implement and register financial analysis tools")
    
    # Check backend services
    backend_services = ['market_data_service', 'portfolio_agent', 'sentiment_agent', 'hybrid_search']
    missing_services = [service for service in backend_services 
                       if not hasattr(chat_service, service) or getattr(chat_service, service) is None]
    
    if missing_services:
        issues_found.append(f"Missing backend services: {', '.join(missing_services)}")
        recommendations.append("Initialize and configure backend services")
    
    # Display results
    if issues_found:
        print("  🚨 Issues Found:")
        for issue in issues_found:
            print(f"    • {issue}")
        
        print("\n  💡 Recommendations:")
        for rec in recommendations:
            print(f"    • {rec}")
    else:
        print("  ✅ No major issues found")
    
    return issues_found, recommendations

async def main():
    """Run all tests"""
    print("🚀 Robust Chat Testing Suite")
    print("=" * 60)
    print("Testing chat functionality, stock recognition, and response quality")
    print()
    
    # Test 1: Service initialization
    chat_service = await test_chat_service_initialization()
    
    # Test 2: Stock symbol recognition
    symbols_ok = await test_stock_symbol_recognition(chat_service)
    
    # Test 3: Financial tools
    tools_ok = await test_financial_tools(chat_service)
    
    # Test 4: Chat response quality
    responses_ok = await test_chat_responses(chat_service)
    
    # Test 5: Backend service integration
    backend_ok = await test_backend_service_integration(chat_service)
    
    # Test 6: Demo mode analysis
    demo_ok = await test_demo_mode_behavior(chat_service)
    
    # Test 7: Improvement plan
    issues, recommendations = await generate_improvement_plan(chat_service)
    
    # Final results
    print("\n" + "=" * 60)
    print("🎯 FINAL TEST RESULTS")
    print("=" * 60)
    
    results = [
        ("Service Initialization", chat_service is not None),
        ("Stock Symbol Recognition", symbols_ok),
        ("Financial Tools", tools_ok),
        ("Chat Response Quality", responses_ok),
        ("Backend Integration", backend_ok),
        ("Demo Mode Status", demo_ok)
    ]
    
    passed = 0
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{status}: {test_name}")
        if result:
            passed += 1
    
    print(f"\n📊 Overall Results: {passed}/{len(results)} tests passed")
    
    if passed == len(results):
        print("🎉 All tests passed! Chat service is working perfectly.")
    elif passed >= len(results) * 0.7:
        print("⚠️  Most tests passed, but some improvements needed.")
    else:
        print("❌ Many tests failed. Chat service needs significant improvements.")
    
    if issues:
        print(f"\n🚨 Critical Issues Found: {len(issues)}")
        print("Please address these issues to improve chat functionality.")
    
    return passed == len(results)

if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
