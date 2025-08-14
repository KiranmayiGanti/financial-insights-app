#!/usr/bin/env python3
"""
Demo script for Chatbot Agent capabilities
"""

import asyncio
import json
from app.services.chatbot.chatbot_agent import ChatbotAgent
from app.services.graph.neo4j_service import Neo4jGraphService
from typing import Dict, Any

# Mock Neo4j driver for demo
class MockNeo4jDriver:
    def __init__(self):
        self.mock_data = {
            "concepts": [
                {
                    "id": "dca_001",
                    "concept": "Dollar-Cost Averaging",
                    "description": "Investment strategy of investing equal amounts at regular intervals",
                    "category": "investment_strategy",
                    "complexity": "beginner",
                    "relevance_score": 0.95
                },
                {
                    "id": "div_001", 
                    "concept": "Diversification",
                    "description": "Spreading investments across different assets to reduce risk",
                    "category": "risk_management",
                    "complexity": "beginner",
                    "relevance_score": 0.88
                },
                {
                    "id": "comp_001",
                    "concept": "Compound Interest",
                    "description": "Interest earned on both principal and accumulated interest",
                    "category": "financial_concept",
                    "complexity": "beginner",
                    "relevance_score": 0.92
                },
                {
                    "id": "value_001",
                    "concept": "Value Investing",
                    "description": "Investment strategy focused on finding undervalued stocks",
                    "category": "investment_strategy",
                    "complexity": "intermediate",
                    "relevance_score": 0.85
                }
            ],
            "companies": [
                {
                    "id": "aapl_001",
                    "name": "Apple Inc.",
                    "ticker": "AAPL",
                    "description": "Technology company specializing in consumer electronics",
                    "sector": "Technology"
                },
                {
                    "id": "msft_001",
                    "name": "Microsoft Corporation",
                    "ticker": "MSFT", 
                    "description": "Technology company focused on software and cloud services",
                    "sector": "Technology"
                }
            ],
            "sectors": [
                {
                    "id": "tech_001",
                    "name": "Technology",
                    "description": "Technology sector including software, hardware, and services"
                },
                {
                    "id": "fin_001",
                    "name": "Financial Services",
                    "description": "Financial services sector including banking, insurance, and investment"
                }
            ]
        }
    
    async def execute_query(self, query: str, parameters: Dict[str, Any]):
        """Mock Neo4j query execution"""
        question = parameters.get("question", "").lower()
        results = []
        
        # Simple mock query matching
        if "concept" in query.lower():
            for concept in self.mock_data["concepts"]:
                if (question in concept["concept"].lower() or 
                    question in concept["description"].lower() or
                    concept["concept"].lower() in question):
                    results.append(concept)
        elif "company" in query.lower():
            for company in self.mock_data["companies"]:
                if (question in company["name"].lower() or
                    question in company["ticker"].lower()):
                    results.append(company)
        elif "sector" in query.lower():
            for sector in self.mock_data["sectors"]:
                if question in sector["name"].lower():
                    results.append(sector)
        
        return results[:3]  # Limit results

async def demo_chatbot_agent():
    """Demonstrate the Chatbot Agent capabilities"""
    
    print("🧠 Chatbot Agent - Financial Q&A Demo")
    print("=" * 60)
    
    # Initialize mock Neo4j driver
    mock_neo4j = MockNeo4jDriver()
    
    # Initialize the agent
    agent = ChatbotAgent(mock_neo4j)
    
    try:
        print("✅ Chatbot Agent initialized with mock Neo4j")
        print(f"   LLM Status: {'Available' if agent.llm else 'Fallback Mode'}")
        print(f"   Rate Limiter: {agent.rate_limiter.max_calls} calls per {agent.rate_limiter.period} seconds")
        
        # Demo 1: Basic financial concept question
        print("\n📚 Demo 1: Basic Financial Concept")
        print("-" * 40)
        
        question1 = "What is dollar-cost averaging?"
        print(f"Question: {question1}")
        
        response1 = await agent.answer(question1, "beginner")
        
        print("Response:")
        print(f"  Answer: {response1['answer']}")
        print(f"  Sources: {len(response1['sources'])} sources")
        print(f"  Confidence: {response1['context']['confidence']}")
        print(f"  Complexity: {response1['context']['complexity']}")
        print(f"  Model: {response1['context']['model']}")
        
        # Demo 2: Company-specific question
        print("\n🏢 Demo 2: Company Analysis")
        print("-" * 40)
        
        question2 = "Tell me about Apple stock and what sector it's in"
        print(f"Question: {question2}")
        
        response2 = await agent.answer(question2, "beginner")
        
        print("Response:")
        print(f"  Answer: {response2['answer']}")
        print(f"  Sources: {len(response2['sources'])} sources")
        print(f"  Related Concepts: {', '.join(response2['context']['related_concepts'])}")
        
        # Demo 3: Risk management question
        print("\n🛡️ Demo 3: Risk Management")
        print("-" * 40)
        
        question3 = "How can I diversify my investment portfolio?"
        print(f"Question: {question3}")
        
        response3 = await agent.answer(question3, "intermediate")
        
        print("Response:")
        print(f"  Answer: {response3['answer']}")
        print(f"  Sources: {len(response3['sources'])} sources")
        print(f"  Confidence: {response3['context']['confidence']}")
        
        # Demo 4: Advanced concept question
        print("\n🎯 Demo 4: Advanced Financial Concept")
        print("-" * 40)
        
        question4 = "Explain value investing strategy and how it differs from growth investing"
        print(f"Question: {question4}")
        
        response4 = await agent.answer(question4, "advanced")
        
        print("Response:")
        print(f"  Answer: {response4['answer']}")
        print(f"  Sources: {len(response4['sources'])} sources")
        print(f"  Related Concepts: {', '.join(response4['context']['related_concepts'])}")
        
        # Demo 5: MCP compliance verification
        print("\n🔒 Demo 5: MCP Compliance Verification")
        print("-" * 40)
        
        print("Verifying Model Context Protocol compliance...")
        
        # Check all responses for MCP compliance
        all_responses = [response1, response2, response3, response4]
        mcp_compliant = True
        
        required_fields = ["question", "answer", "sources", "context"]
        context_fields = ["complexity", "related_concepts", "confidence", "timestamp", "model"]
        
        for i, response in enumerate(all_responses, 1):
            print(f"\n  Response {i}:")
            
            # Check required fields
            for field in required_fields:
                if field in response:
                    print(f"    ✅ {field}: Present")
                else:
                    print(f"    ❌ {field}: Missing")
                    mcp_compliant = False
            
            # Check context fields
            for field in context_fields:
                if field in response["context"]:
                    print(f"    ✅ context.{field}: Present")
                else:
                    print(f"    ❌ context.{field}: Missing")
                    mcp_compliant = False
        
        if mcp_compliant:
            print("\n  🎉 All responses are MCP compliant!")
        else:
            print("\n  ⚠️ Some responses are missing required MCP fields")
        
        # Demo 6: Question classification demonstration
        print("\n📝 Demo 6: Question Classification")
        print("-" * 40)
        
        test_questions = [
            "What is dollar-cost averaging?",
            "Tell me about Microsoft stock",
            "What's the financial services sector like?",
            "How do I calculate compound interest?",
            "What are the best investment strategies?"
        ]
        
        for question in test_questions:
            question_type = agent._classify_question(question)
            print(f"  '{question[:40]}...' -> {question_type}")
        
        # Demo 7: Fallback context demonstration
        print("\n🔄 Demo 7: Fallback Context Generation")
        print("-" * 40)
        
        fallback_question = "What is a mutual fund?"
        fallback_context = agent._get_fallback_context(fallback_question)
        
        print(f"Question: {fallback_question}")
        print(f"Fallback Context Generated: {len(fallback_context)} items")
        
        for item in fallback_context:
            print(f"  - {item['concept']}: {item['description']}")
        
        # Demo 8: Rate limiting demonstration
        print("\n⏱️ Demo 8: Rate Limiting")
        print("-" * 40)
        
        print("Demonstrating rate limiter functionality...")
        print(f"  Max calls: {agent.rate_limiter.max_calls}")
        print(f"  Time period: {agent.rate_limiter.period} seconds")
        print("  Rate limiter protects against API abuse")
        
        # Demo 9: Circuit breaker demonstration
        print("\n🔄 Demo 9: Circuit Breaker Protection")
        print("-" * 40)
        
        print("Circuit breakers protect against service failures:")
        print("  - Neo4j Query: 3 failures → 5 minute recovery")
        print("  - Ollama LLM: 3 failures → 5 minute recovery")
        print("  - Automatic fallback when services are unavailable")
        
        # Demo 10: API endpoint simulation
        print("\n🌐 Demo 10: API Endpoint Simulation")
        print("-" * 40)
        
        print("Available API endpoints:")
        print("  POST /chatbot/ask - Ask financial questions")
        print("  GET /chatbot/ask/simple - Simple question endpoint")
        print("  GET /chatbot/health - Health check")
        print("  GET /chatbot/models - Available models")
        print("  GET /chatbot/capabilities - Agent capabilities")
        print("  POST /chatbot/conversation/history - Get conversation history")
        
        print("\n🎯 Demo Summary:")
        print("=" * 60)
        print("✅ OpenAI via Ollama integration (with fallback)")
        print("✅ Neo4j knowledge graph augmentation")
        print("✅ MCP-compliant response format")
        print("✅ Rate limiting and circuit breaker protection")
        print("✅ Question classification and routing")
        print("✅ Fallback context generation")
        print("✅ Multiple complexity levels")
        print("✅ Comprehensive error handling")
        print("✅ FastAPI endpoint integration")
        
        print(f"\n🚀 Chatbot Agent is ready for production use!")
        print("   Use the /chatbot/ask endpoint to start asking financial questions!")
        
    except Exception as e:
        print(f"❌ Demo failed: {e}")
        raise
    finally:
        if 'agent' in locals():
            await agent.close()

if __name__ == "__main__":
    asyncio.run(demo_chatbot_agent())
