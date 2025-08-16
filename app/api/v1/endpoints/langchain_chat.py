"""
LangChain Chat API Endpoints
Provides intelligent financial chat functionality with context awareness
"""

from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import logging

from app.services.ai.langchain_chat_service import LangChainChatService
from app.core.security import get_current_user
from app.models.user import User

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize LangChain chat service
langchain_chat = LangChainChatService()

@router.get("/")
async def get_langchain_root():
    """Get LangChain chat endpoint information"""
    return {
        "message": "LangChain Chat API Endpoint",
        "available_routes": [
            "/chat - Chat with AI financial advisor",
            "/chat/history - Get chat history",
            "/chat/stream - Stream chat responses"
        ],
        "example": "/api/v1/langchain/chat"
    }

@router.get("/test")
async def test_langchain_endpoint():
    """Public test endpoint for LangChain API"""
    return {
        "message": "LangChain API is working!",
        "status": "active",
        "timestamp": "2025-01-15T11:30:00Z",
        "test_data": {
            "service": "LangChain Chat Service",
            "available_features": ["AI chat", "Financial analysis", "Context awareness"],
            "note": "Chat functionality requires authentication"
        }
    }

class ChatMessage(BaseModel):
    message: str
    user_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = None
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    sources: List[Dict[str, Any]]
    confidence: float
    tokens_used: int
    model: str
    timestamp: str
    fallback: Optional[bool] = False
    error: Optional[bool] = False

class ChatHistoryResponse(BaseModel):
    messages: List[Dict[str, Any]]
    summary: str
    total_messages: int

@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(
    chat_message: ChatMessage,
    current_user: User = Depends(get_current_user),
    background_tasks: BackgroundTasks = None
):
    """
    Chat with AI financial advisor using LangChain
    """
    try:
        logger.info(f"Chat request from user {current_user.email}: {chat_message.message[:100]}...")
        
        # Add user context
        context = chat_message.context or {}
        context.update({
            "user_id": str(current_user.id),
            "user_email": current_user.email,
            "session_id": chat_message.session_id
        })
        
        # Get AI response
        response = await langchain_chat.chat(
            user_message=chat_message.message,
            user_id=str(current_user.id),
            context=context
        )
        
        # Log successful response
        logger.info(f"Chat response generated successfully. Tokens: {response.get('tokens_used', 0)}")
        
        return ChatResponse(**response)
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Chat service error: {str(e)}"
        )

@router.get("/chat/history", response_model=ChatHistoryResponse)
async def get_chat_history(
    current_user: User = Depends(get_current_user)
):
    """
    Get chat history for the current user
    """
    try:
        messages = langchain_chat.get_chat_history()
        summary = langchain_chat.get_memory_summary()
        
        return ChatHistoryResponse(
            messages=messages,
            summary=summary,
            total_messages=len(messages)
        )
        
    except Exception as e:
        logger.error(f"Error getting chat history: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve chat history: {str(e)}"
        )

@router.delete("/chat/history")
async def clear_chat_history(
    current_user: User = Depends(get_current_user)
):
    """
    Clear chat history for the current user
    """
    try:
        langchain_chat.clear_chat_history()
        logger.info(f"Chat history cleared for user {current_user.email}")
        
        return {"message": "Chat history cleared successfully"}
        
    except Exception as e:
        logger.error(f"Error clearing chat history: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to clear chat history: {str(e)}"
        )

@router.post("/chat/analyze-portfolio")
async def analyze_portfolio(
    portfolio_data: Dict[str, Any],
    current_user: User = Depends(get_current_user)
):
    """
    Analyze portfolio using LangChain
    """
    try:
        # Create specialized portfolio analysis prompt
        analysis_prompt = f"""
        Analyze this portfolio for user {current_user.email}:
        
        Portfolio Data: {portfolio_data}
        
        Provide comprehensive analysis including:
        1. Risk assessment
        2. Diversification analysis
        3. Optimization recommendations
        4. Action items
        """
        
        response = await langchain_chat.chat(
            user_message=analysis_prompt,
            user_id=str(current_user.id),
            context={"portfolio": portfolio_data}
        )
        
        return response
        
    except Exception as e:
        logger.error(f"Error in portfolio analysis: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Portfolio analysis failed: {str(e)}"
        )

@router.post("/chat/stock-analysis")
async def analyze_stock(
    symbol: str,
    analysis_type: str = "comprehensive",
    current_user: User = Depends(get_current_user)
):
    """
    Analyze specific stock using LangChain
    """
    try:
        analysis_prompt = f"""
        Provide {analysis_type} analysis for {symbol} stock.
        
        Include:
        1. Current valuation
        2. Risk assessment
        3. Investment recommendation
        4. Key factors to watch
        5. Alternative options
        """
        
        response = await langchain_chat.chat(
            user_message=analysis_prompt,
            user_id=str(current_user.id),
            context={"symbol": symbol, "analysis_type": analysis_type}
        )
        
        return response
        
    except Exception as e:
        logger.error(f"Error in stock analysis: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Stock analysis failed: {str(e)}"
        )

@router.get("/chat/status")
async def get_chat_status(
    current_user: User = Depends(get_current_user)
):
    """
    Get chat service status and capabilities
    """
    try:
        return {
            "status": "operational",
            "service": "LangChain Financial Chat",
            "capabilities": [
                "Intelligent financial conversations",
                "Portfolio analysis",
                "Stock analysis",
                "Risk assessment",
                "Investment recommendations",
                "Context-aware responses",
                "Financial tool integration"
            ],
            "memory_system": "active",
            "agent_status": "operational" if langchain_chat.agent else "degraded",
            "user_id": str(current_user.id)
        }
        
    except Exception as e:
        logger.error(f"Error getting chat status: {e}")
        return {
            "status": "degraded",
            "error": str(e)
        }
