#!/usr/bin/env python3
"""
FastAPI endpoints for Chatbot Agent
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from loguru import logger

from app.services.chatbot.chatbot_agent import ChatbotAgent
from app.services.graph.neo4j_service import Neo4jGraphService

router = APIRouter()

# Pydantic models
class ChatbotQuestionRequest(BaseModel):
    """Request model for chatbot questions"""
    question: str = Field(..., description="Financial question to answer", min_length=5, max_length=500)
    complexity: str = Field(default="beginner", description="Desired complexity level", 
                           pattern="^(beginner|intermediate|advanced)$")
    session_id: Optional[str] = Field(None, description="Session ID for conversation tracking")

class ChatbotResponse(BaseModel):
    """MCP-compliant response model"""
    question: str
    answer: str
    sources: List[str]
    context: Dict[str, Any]

class ConversationHistoryRequest(BaseModel):
    """Request model for conversation history"""
    session_id: str = Field(..., description="Session ID to retrieve history for")
    limit: int = Field(default=10, ge=1, le=100, description="Number of messages to retrieve")

class ConversationHistoryResponse(BaseModel):
    """Response model for conversation history"""
    session_id: str
    messages: List[Dict[str, Any]]
    total_count: int
    context: Dict[str, Any]

class HealthCheckResponse(BaseModel):
    """Health check response"""
    status: str
    llm_status: str
    neo4j_status: str
    rate_limit_status: str
    timestamp: str

# Dependencies
def get_neo4j_service() -> Neo4jGraphService:
    """Get Neo4j service instance"""
    return Neo4jGraphService()

def get_chatbot_agent(neo4j_service: Neo4jGraphService = Depends(get_neo4j_service)) -> ChatbotAgent:
    """Get Chatbot Agent instance"""
    try:
        # Check if Neo4j driver is available
        if neo4j_service and hasattr(neo4j_service, 'driver') and neo4j_service.driver:
            logger.info("Initializing ChatbotAgent with Neo4j driver")
            return ChatbotAgent(neo4j_service.driver)
        else:
            logger.warning("Neo4j driver not available, initializing ChatbotAgent without Neo4j")
            return ChatbotAgent(neo4j_driver=None)
    except Exception as e:
        logger.error(f"Failed to initialize ChatbotAgent with Neo4j: {e}")
        logger.info("Falling back to ChatbotAgent without Neo4j")
        return ChatbotAgent(neo4j_driver=None)

# Endpoints
@router.post("/ask", response_model=ChatbotResponse, summary="Ask Financial Question")
async def ask_financial_question(
    request: ChatbotQuestionRequest,
    agent: ChatbotAgent = Depends(get_chatbot_agent)
):
    """
    Ask a financial question and get an AI-powered answer.
    
    This endpoint implements the Model Context Protocol (MCP) for financial Q&A:
    - Uses OpenAI via Ollama for natural language generation
    - Augments responses with Neo4j knowledge graph data
    - Provides MCP-compliant response format with sources and context
    - Implements rate limiting and circuit breaker protection
    
    Args:
        request: Question request with complexity level
        agent: Chatbot agent instance
        
    Returns:
        MCP-compliant response with answer, sources, and context
    """
    try:
        logger.info(f"Processing financial question: {request.question[:50]}...")
        
        # Get answer from chatbot agent
        response = await agent.answer(
            question=request.question,
            complexity=request.complexity
        )
        
        logger.info(f"Generated answer with {len(response.get('sources', []))} sources")
        return ChatbotResponse(**response)
        
    except Exception as e:
        logger.error(f"Failed to process question: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to process question: {str(e)}"
        )

@router.get("/ask/simple", response_model=ChatbotResponse, summary="Ask Simple Financial Question")
async def ask_simple_question(
    question: str = Query(..., description="Financial question to answer", min_length=5, max_length=500),
    complexity: str = Query(default="beginner", description="Complexity level"),
    agent: ChatbotAgent = Depends(get_chatbot_agent)
):
    """
    Simple GET endpoint for asking financial questions.
    
    This is a convenience endpoint for simple integrations that prefer GET requests.
    """
    try:
        logger.info(f"Processing simple question: {question[:50]}...")
        
        response = await agent.answer(
            question=question,
            complexity=complexity
        )
        
        return ChatbotResponse(**response)
        
    except Exception as e:
        logger.error(f"Failed to process simple question: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to process question: {str(e)}"
        )

@router.post("/conversation/history", response_model=ConversationHistoryResponse, summary="Get Conversation History")
async def get_conversation_history(
    request: ConversationHistoryRequest,
    agent: ChatbotAgent = Depends(get_chatbot_agent)
):
    """
    Retrieve conversation history for a specific session.
    
    This endpoint allows tracking and reviewing previous conversations
    for better user experience and context continuity.
    """
    try:
        logger.info(f"Retrieving conversation history for session: {request.session_id}")
        
        messages = await agent.get_conversation_history(
            session_id=request.session_id,
            limit=request.limit
        )
        
        return ConversationHistoryResponse(
            session_id=request.session_id,
            messages=messages,
            total_count=len(messages),
            context={
                "session_id": request.session_id,
                "limit": request.limit,
                "timestamp": "2024-01-01T00:00:00Z"  # Placeholder
            }
        )
        
    except Exception as e:
        logger.error(f"Failed to get conversation history: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to get conversation history: {str(e)}"
        )

@router.get("/conversation/history/{session_id}", response_model=ConversationHistoryResponse, summary="Get Conversation History by Session ID")
async def get_conversation_history_by_id(
    session_id: str,
    limit: int = Query(default=10, ge=1, le=100, description="Number of messages to retrieve"),
    agent: ChatbotAgent = Depends(get_chatbot_agent)
):
    """
    Retrieve conversation history by session ID using path parameter.
    
    Alternative endpoint for getting conversation history.
    """
    try:
        logger.info(f"Retrieving conversation history for session: {session_id}")
        
        messages = await agent.get_conversation_history(
            session_id=session_id,
            limit=limit
        )
        
        return ConversationHistoryResponse(
            session_id=session_id,
            messages=messages,
            total_count=len(messages),
            context={
                "session_id": session_id,
                "limit": limit,
                "timestamp": "2024-01-01T00:00:00Z"  # Placeholder
            }
        )
        
    except Exception as e:
        logger.error(f"Failed to get conversation history: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to get conversation history: {str(e)}"
        )

@router.get("/health", response_model=HealthCheckResponse, summary="Health Check")
async def health_check(
    agent: ChatbotAgent = Depends(get_chatbot_agent)
):
    """
    Check the health status of the Chatbot Agent.
    
    This endpoint provides status information about:
    - Overall service status
    - LLM (Ollama) connectivity
    - Neo4j database connectivity
    - Rate limiting status
    """
    try:
        # Check LLM status
        llm_status = "healthy" if agent.llm else "unavailable"
        
        # Check Neo4j status (simplified check)
        neo4j_status = "healthy" if hasattr(agent.neo4j, 'driver') else "unavailable"
        
        # Check rate limiter status
        rate_limit_status = "healthy" if agent.rate_limiter else "unavailable"
        
        return HealthCheckResponse(
            status="healthy",
            llm_status=llm_status,
            neo4j_status=neo4j_status,
            rate_limit_status=rate_limit_status,
            timestamp="2024-01-01T00:00:00Z"  # Placeholder
        )
        
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return HealthCheckResponse(
            status="unhealthy",
            llm_status="unknown",
            neo4j_status="unknown",
            rate_limit_status="unknown",
            timestamp="2024-01-01T00:00:00Z"  # Placeholder
        )

@router.get("/models", summary="Get Available Models")
async def get_available_models():
    """
    Get information about available LLM models.
    
    This endpoint provides information about the models
    that can be used with the Chatbot Agent.
    """
    try:
        models = [
            {
                "id": "gpt-3.5-turbo",
                "name": "GPT-3.5 Turbo",
                "provider": "OpenAI via Ollama",
                "capabilities": ["text-generation", "financial-qa", "context-aware"],
                "max_tokens": 500,
                "temperature": 0.7
            },
            {
                "id": "fallback",
                "name": "Fallback Response Generator",
                "provider": "Built-in",
                "capabilities": ["basic-qa", "fallback-support"],
                "max_tokens": 200,
                "temperature": 0.3
            }
        ]
        
        return {
            "models": models,
            "total_count": len(models),
            "context": {
                "description": "Available models for the Chatbot Agent",
                "timestamp": "2024-01-01T00:00:00Z"  # Placeholder
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get models: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to get models: {str(e)}"
        )

@router.get("/capabilities", summary="Get Agent Capabilities")
async def get_agent_capabilities():
    """
    Get information about the Chatbot Agent's capabilities.
    
    This endpoint provides detailed information about what
    the agent can do and how it works.
    """
    try:
        capabilities = {
            "financial_qa": {
                "description": "Answer financial questions with AI-powered responses",
                "supported_topics": [
                    "investment strategies",
                    "risk management", 
                    "market concepts",
                    "financial instruments",
                    "economic concepts"
                ],
                "complexity_levels": ["beginner", "intermediate", "advanced"]
            },
            "knowledge_graph_integration": {
                "description": "Augment responses with Neo4j knowledge graph data",
                "supported_entities": ["Concept", "Company", "Sector"],
                "query_types": ["concept", "company", "sector", "general"]
            },
            "llm_integration": {
                "description": "Use OpenAI models via Ollama for natural language generation",
                "provider": "Ollama",
                "models": ["gpt-3.5-turbo"],
                "features": ["context-aware", "complexity-adaptive", "source-cited"]
            },
            "rate_limiting": {
                "description": "Protect against API abuse with configurable rate limits",
                "default_limit": "100 calls per 60 seconds",
                "configurable": True
            },
            "circuit_breaker": {
                "description": "Automatic failure handling and recovery",
                "failure_threshold": 3,
                "recovery_timeout": "5 minutes",
                "protected_services": ["neo4j_query", "ollama_llm"]
            }
        }
        
        return {
            "capabilities": capabilities,
            "context": {
                "description": "Comprehensive capabilities of the Chatbot Agent",
                "version": "1.0.0",
                "timestamp": "2024-01-01T00:00:00Z"  # Placeholder
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get capabilities: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to get capabilities: {str(e)}"
        )
