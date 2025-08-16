from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from typing import List, Dict, Any, Optional
from app.models.user import User
from app.core.security import get_current_user
from app.services.vector.weaviate_service import WeaviateService
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize Weaviate service
weaviate_service = WeaviateService()

@router.get("/")
async def get_vector_search_root():
    """Get vector search endpoint information"""
    return {
        "message": "Vector Search API Endpoint",
        "available_routes": [
            "/collections - Get Weaviate collections",
            "/search/semantic - Semantic search",
            "/search/insights/{symbol} - Search insights by symbol",
            "/store/document - Store financial document"
        ],
        "example": "/api/v1/vector/collections"
    }

@router.get("/collections")
async def get_collections(current_user: User = Depends(get_current_user)):
    """Get information about all Weaviate collections"""
    try:
        collections = ["FinancialDocument", "MarketInsight", "CompanyProfile"]
        collection_info = {}
        
        for collection_name in collections:
            info = await weaviate_service.get_collection_info(collection_name)
            collection_info[collection_name] = info
        
        return {
            "collections": collection_info,
            "total_collections": len(collections)
        }
        
    except Exception as e:
        logger.error(f"Error getting collections: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error retrieving collection information"
        )

@router.get("/search/semantic")
async def semantic_search(
    query: str = Query(..., description="Search query text"),
    collection_name: str = Query("FinancialDocument", description="Collection to search in"),
    limit: int = Query(10, ge=1, le=100, description="Maximum number of results"),
    score_threshold: float = Query(0.7, ge=0.0, le=1.0, description="Minimum similarity score"),
    current_user: User = Depends(get_current_user)
):
    """Perform semantic search using vector similarity"""
    try:
        # For now, we'll use a dummy vector (in production, you'd generate embeddings)
        # TODO: Integrate with OpenAI embeddings API
        dummy_vector = [0.0] * 1536
        
        results = await weaviate_service.semantic_search(
            query_vector=dummy_vector,
            collection_name=collection_name,
            limit=limit,
            score_threshold=score_threshold
        )
        
        return {
            "query": query,
            "collection": collection_name,
            "results": results,
            "total_results": len(results)
        }
        
    except Exception as e:
        logger.error(f"Error in semantic search: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error performing semantic search"
        )

@router.get("/search/insights/{symbol}")
async def search_insights_by_symbol(
    symbol: str,
    limit: int = Query(10, ge=1, le=100, description="Maximum number of results"),
    current_user: User = Depends(get_current_user)
):
    """Search for market insights related to a specific stock symbol"""
    try:
        results = await weaviate_service.search_insights_by_symbol(
            symbol=symbol,
            limit=limit
        )
        
        return {
            "symbol": symbol,
            "insights": results,
            "total_insights": len(results)
        }
        
    except Exception as e:
        logger.error(f"Error searching insights by symbol: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error searching insights by symbol"
        )

@router.post("/store/document")
async def store_financial_document(
    content: str = Body(..., description="Document content"),
    document_type: str = Body(..., description="Type of financial document"),
    symbols: List[str] = Body([], description="Related stock symbols"),
    date: str = Body(None, description="Document date"),
    source: str = Body(None, description="Document source"),
    metadata: Dict[str, Any] = Body({}, description="Additional metadata"),
    current_user: User = Depends(get_current_user)
):
    """Store a financial document with vector embedding"""
    try:
        # For now, we'll use a dummy vector (in production, you'd generate embeddings)
        # TODO: Integrate with OpenAI embeddings API
        dummy_vector = [0.0] * 1536
        
        document_id = await weaviate_service.store_financial_document(
            content=content,
            document_type=document_type,
            symbols=symbols,
            date=date,
            source=source,
            metadata=metadata,
            embedding_vector=dummy_vector
        )
        
        return {
            "message": "Document stored successfully",
            "document_id": document_id,
            "collection": "FinancialDocument"
        }
        
    except Exception as e:
        logger.error(f"Error storing document: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error storing document"
        )

@router.post("/store/insight")
async def store_market_insight(
    title: str = Body(..., description="Insight title"),
    content: str = Body(..., description="Insight content"),
    insight_type: str = Body(..., description="Type of insight"),
    symbols: List[str] = Body([], description="Related stock symbols"),
    date: str = Body(None, description="Insight date"),
    sentiment: str = Body(None, description="Sentiment analysis"),
    metadata: Dict[str, Any] = Body({}, description="Additional metadata"),
    current_user: User = Depends(get_current_user)
):
    """Store a market insight with vector embedding"""
    try:
        # For now, we'll use a dummy vector (in production, you'd generate embeddings)
        # TODO: Integrate with OpenAI embeddings API
        dummy_vector = [0.0] * 1536
        
        insight_id = await weaviate_service.store_market_insight(
            title=title,
            content=content,
            insight_type=insight_type,
            symbols=symbols,
            date=date,
            sentiment=sentiment,
            metadata=metadata
        )
        
        return {
            "message": "Market insight stored successfully",
            "insight_id": insight_id,
            "collection": "MarketInsight"
        }
        
    except Exception as e:
        logger.error(f"Error storing market insight: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error storing market insight"
        )

@router.post("/store/company")
async def store_company_profile(
    company_name: str = Body(..., description="Company name"),
    symbol: str = Body(..., description="Stock symbol"),
    description: str = Body(..., description="Company description"),
    sector: str = Body(None, description="Company sector"),
    industry: str = Body(None, description="Company industry"),
    metadata: Dict[str, Any] = Body({}, description="Additional metadata"),
    current_user: User = Depends(get_current_user)
):
    """Store a company profile with vector embedding"""
    try:
        # For now, we'll use a dummy vector (in production, you'd generate embeddings)
        # TODO: Integrate with OpenAI embeddings API
        dummy_vector = [0.0] * 1536
        
        profile_id = await weaviate_service.store_company_profile(
            company_name=company_name,
            symbol=symbol,
            description=description,
            sector=sector,
            industry=industry,
            metadata=metadata,
            embedding_vector=dummy_vector
        )
        
        return {
            "message": "Company profile stored successfully",
            "profile_id": profile_id,
            "collection": "CompanyProfile"
        }
        
    except Exception as e:
        logger.error(f"Error storing company profile: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error storing company profile"
        )

@router.delete("/delete/{collection_name}/{document_id}")
async def delete_document(
    collection_name: str,
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    """Delete a document from a collection"""
    try:
        success = await weaviate_service.delete_document(
            collection_name=collection_name,
            document_id=document_id
        )
        
        if success:
            return {
                "message": "Document deleted successfully",
                "collection": collection_name,
                "document_id": document_id
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Document not found or could not be deleted"
            )
        
    except Exception as e:
        logger.error(f"Error deleting document: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting document"
        )

@router.get("/health")
async def vector_db_health_check(current_user: User = Depends(get_current_user)):
    """Check the health of the vector database"""
    try:
        # Test connection by getting collections
        collections = ["FinancialDocument", "MarketInsight", "CompanyProfile"]
        collection_info = {}
        
        for collection_name in collections:
            info = await weaviate_service.get_collection_info(collection_name)
            collection_info[collection_name] = info
        
        return {
            "status": "healthy",
            "vector_database": "Weaviate",
            "collections": len(collections),
            "collection_details": collection_info
        }
        
    except Exception as e:
        logger.error(f"Vector database health check failed: {e}")
        return {
            "status": "unhealthy",
            "error": str(e),
            "vector_database": "Weaviate"
        }
