from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field
import logging
from datetime import datetime
import asyncio

from app.services.ml_symbol_detector import ml_symbol_detector
from app.services.symbol_extraction import symbol_extractor

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_feedback_root():
    """Get feedback endpoint information"""
    return {
        "message": "Feedback & Learning API Endpoint",
        "available_routes": [
            "/submit - Submit user feedback",
            "/batch - Submit batch feedback",
            "/stats - Get feedback statistics",
            "/history - Get feedback history",
            "/learn - Trigger learning process"
        ],
        "example": "/api/v1/feedback/stats"
    }

@router.get("/test")
async def test_feedback_endpoint():
    """Public test endpoint for feedback API"""
    return {
        "message": "Feedback API is working!",
        "status": "active",
        "timestamp": "2025-01-01T00:00:00Z",
        "capabilities": [
            "User feedback collection",
            "ML model learning",
            "Feedback analytics",
            "Continuous improvement"
        ]
    }

# Request/Response Models
class FeedbackRequest(BaseModel):
    """User feedback for symbol validation"""
    symbol: str = Field(..., description="Stock symbol that was validated")
    is_valid: bool = Field(..., description="Whether the symbol is actually valid")
    context: str = Field(default="", description="Context of the feedback (e.g., 'user_correction', 'api_validation')")
    user_id: Optional[str] = Field(default=None, description="User identifier for tracking")
    confidence: Optional[float] = Field(default=None, description="User's confidence in this feedback (0.0-1.0)")
    source: str = Field(default="user", description="Source of feedback: 'user', 'api', 'system'")
    timestamp: Optional[str] = Field(default_factory=lambda: datetime.now().isoformat())

class FeedbackResponse(BaseModel):
    """Response to feedback submission"""
    status: str
    message: str
    symbol: str
    is_valid: bool
    learning_applied: bool
    model_updated: bool
    timestamp: str
    feedback_id: str

class FeedbackStats(BaseModel):
    """Feedback statistics and metrics"""
    total_feedback: int
    positive_feedback: int
    negative_feedback: int
    recent_feedback: List[Dict[str, Any]]
    learning_rate: float
    model_accuracy: float
    last_updated: str

class BatchFeedbackRequest(BaseModel):
    """Batch feedback submission"""
    feedback_items: List[FeedbackRequest] = Field(..., description="List of feedback items")
    batch_id: Optional[str] = Field(default_factory=lambda: f"batch_{datetime.now().timestamp()}")

class BatchFeedbackResponse(BaseModel):
    """Response to batch feedback submission"""
    status: str
    batch_id: str
    total_items: int
    successful_items: int
    failed_items: int
    results: List[Dict[str, Any]]
    timestamp: str

# Feedback Service
class FeedbackService:
    """Service for managing user feedback and learning"""
    
    def __init__(self):
        self.feedback_history: List[Dict[str, Any]] = []
        self.learning_metrics = {
            'total_feedback': 0,
            'positive_feedback': 0,
            'negative_feedback': 0,
            'learning_sessions': 0,
            'model_updates': 0
        }
    
    async def process_feedback(self, feedback: FeedbackRequest) -> FeedbackResponse:
        """Process individual feedback and apply learning"""
        try:
            start_time = datetime.now()
            logger.info(f"Processing feedback for {feedback.symbol}: {feedback.is_valid}")
            
            # Generate feedback ID
            feedback_id = f"fb_{datetime.now().timestamp()}_{hash(feedback.symbol)}"
            
            # Apply learning to ML detector
            learning_applied = False
            model_updated = False
            
            try:
                ml_symbol_detector.learn_from_feedback(
                    symbol=feedback.symbol,
                    is_valid=feedback.is_valid,
                    context=feedback.context
                )
                learning_applied = True
                logger.info(f"Learning applied for {feedback.symbol}")
            except Exception as e:
                logger.warning(f"ML learning failed for {feedback.symbol}: {e}")
            
            # Update symbol extractor if needed
            try:
                if feedback.is_valid:
                    # Add to known valid symbols if not already there
                    if feedback.symbol not in symbol_extractor.all_valid_symbols:
                        symbol_extractor.all_valid_symbols.add(feedback.symbol)
                        model_updated = True
                        logger.info(f"Added {feedback.symbol} to known valid symbols")
                else:
                    # Add to common words if invalid
                    if feedback.symbol not in symbol_extractor.COMMON_WORDS:
                        symbol_extractor.COMMON_WORDS.add(feedback.symbol)
                        model_updated = True
                        logger.info(f"Added {feedback.symbol} to common words")
            except Exception as e:
                logger.warning(f"Symbol extractor update failed for {feedback.symbol}: {e}")
            
            # Store feedback history
            feedback_record = {
                'id': feedback_id,
                'symbol': feedback.symbol,
                'is_valid': feedback.is_valid,
                'context': feedback.context,
                'user_id': feedback.user_id,
                'confidence': feedback.confidence,
                'source': feedback.source,
                'timestamp': feedback.timestamp,
                'learning_applied': learning_applied,
                'model_updated': model_updated,
                'processing_time_ms': (datetime.now() - start_time).total_seconds() * 1000
            }
            
            self.feedback_history.append(feedback_record)
            
            # Update metrics
            self.learning_metrics['total_feedback'] += 1
            if feedback.is_valid:
                self.learning_metrics['positive_feedback'] += 1
            else:
                self.learning_metrics['negative_feedback'] += 1
            
            if learning_applied:
                self.learning_metrics['learning_sessions'] += 1
            
            if model_updated:
                self.learning_metrics['model_updates'] += 1
            
            # Keep history manageable (last 1000 feedback items)
            if len(self.feedback_history) > 1000:
                self.feedback_history = self.feedback_history[-1000:]
            
            return FeedbackResponse(
                status="success",
                message=f"Feedback processed successfully for {feedback.symbol}",
                symbol=feedback.symbol,
                is_valid=feedback.is_valid,
                learning_applied=learning_applied,
                model_updated=model_updated,
                timestamp=datetime.now().isoformat(),
                feedback_id=feedback_id
            )
            
        except Exception as e:
            logger.error(f"Feedback processing failed for {feedback.symbol}: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Feedback processing failed: {str(e)}"
            )
    
    async def process_batch_feedback(self, batch_request: BatchFeedbackRequest) -> BatchFeedbackResponse:
        """Process multiple feedback items in batch"""
        try:
            logger.info(f"Processing batch feedback with {len(batch_request.feedback_items)} items")
            
            results = []
            successful_items = 0
            failed_items = 0
            
            for feedback_item in batch_request.feedback_items:
                try:
                    result = await self.process_feedback(feedback_item)
                    results.append({
                        'symbol': feedback_item.symbol,
                        'status': 'success',
                        'feedback_id': result.feedback_id,
                        'learning_applied': result.learning_applied,
                        'model_updated': result.model_updated
                    })
                    successful_items += 1
                except Exception as e:
                    results.append({
                        'symbol': feedback_item.symbol,
                        'status': 'failed',
                        'error': str(e)
                    })
                    failed_items += 1
            
            return BatchFeedbackResponse(
                status="completed",
                batch_id=batch_request.batch_id,
                total_items=len(batch_request.feedback_items),
                successful_items=successful_items,
                failed_items=failed_items,
                results=results,
                timestamp=datetime.now().isoformat()
            )
            
        except Exception as e:
            logger.error(f"Batch feedback processing failed: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Batch feedback processing failed: {str(e)}"
            )
    
    def get_feedback_stats(self) -> FeedbackStats:
        """Get feedback statistics and metrics"""
        try:
            # Calculate recent feedback (last 24 hours)
            cutoff_time = datetime.now().timestamp() - 86400  # 24 hours
            recent_feedback = [
                fb for fb in self.feedback_history
                if datetime.fromisoformat(fb['timestamp']).timestamp() > cutoff_time
            ]
            
            # Calculate learning rate
            total_feedback = self.learning_metrics['total_feedback']
            learning_rate = 0.0
            if total_feedback > 0:
                learning_rate = self.learning_metrics['learning_sessions'] / total_feedback
            
            # Get ML detector performance
            ml_metrics = ml_symbol_detector.get_performance_metrics()
            model_accuracy = ml_metrics.get('accuracy', 0.0)
            
            return FeedbackStats(
                total_feedback=total_feedback,
                positive_feedback=self.learning_metrics['positive_feedback'],
                negative_feedback=self.learning_metrics['negative_feedback'],
                recent_feedback=recent_feedback[-10:],  # Last 10 items
                learning_rate=learning_rate,
                model_accuracy=model_accuracy,
                last_updated=datetime.now().isoformat()
            )
            
        except Exception as e:
            logger.error(f"Failed to get feedback stats: {e}")
            return FeedbackStats(
                total_feedback=0,
                positive_feedback=0,
                negative_feedback=0,
                recent_feedback=[],
                learning_rate=0.0,
                model_accuracy=0.0,
                last_updated=datetime.now().isoformat()
            )
    
    def get_feedback_history(self, limit: int = 100, offset: int = 0) -> List[Dict[str, Any]]:
        """Get feedback history with pagination"""
        try:
            start_idx = offset
            end_idx = start_idx + limit
            
            return self.feedback_history[start_idx:end_idx]
            
        except Exception as e:
            logger.error(f"Failed to get feedback history: {e}")
            return []
    
    def clear_feedback_history(self) -> Dict[str, Any]:
        """Clear feedback history (admin function)"""
        try:
            history_size = len(self.feedback_history)
            self.feedback_history.clear()
            
            # Reset metrics
            self.learning_metrics = {
                'total_feedback': 0,
                'positive_feedback': 0,
                'negative_feedback': 0,
                'learning_sessions': 0,
                'model_updates': 0
            }
            
            logger.info("Feedback history cleared")
            
            return {
                "status": "success",
                "message": "Feedback history cleared",
                "cleared_items": history_size,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Failed to clear feedback history: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to clear feedback history: {str(e)}"
            )

# Global feedback service instance
feedback_service = FeedbackService()

# Endpoints
@router.post("/feedback", response_model=FeedbackResponse)
async def handle_feedback(feedback: FeedbackRequest):
    """Endpoint for user corrections and feedback"""
    try:
        return await feedback_service.process_feedback(feedback)
    except Exception as e:
        logger.error(f"Feedback endpoint error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Feedback processing failed: {str(e)}"
        )

@router.post("/feedback/batch", response_model=BatchFeedbackResponse)
async def handle_batch_feedback(batch_request: BatchFeedbackRequest):
    """Endpoint for batch feedback submission"""
    try:
        return await feedback_service.process_batch_feedback(batch_request)
    except Exception as e:
        logger.error(f"Batch feedback endpoint error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Batch feedback processing failed: {str(e)}"
        )

@router.get("/feedback/stats", response_model=FeedbackStats)
async def get_feedback_statistics():
    """Get feedback statistics and learning metrics"""
    try:
        return feedback_service.get_feedback_stats()
    except Exception as e:
        logger.error(f"Failed to get feedback stats: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get feedback statistics: {str(e)}"
        )

@router.get("/feedback/history")
async def get_feedback_history(
    limit: int = 100,
    offset: int = 0
):
    """Get feedback history with pagination"""
    try:
        history = feedback_service.get_feedback_history(limit=limit, offset=offset)
        return {
            "status": "success",
            "data": history,
            "pagination": {
                "limit": limit,
                "offset": offset,
                "total": len(feedback_service.feedback_history)
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to get feedback history: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get feedback history: {str(e)}"
        )

@router.delete("/feedback/history")
async def clear_feedback_history():
    """Clear feedback history (admin function)"""
    try:
        return feedback_service.clear_feedback_history()
    except Exception as e:
        logger.error(f"Failed to clear feedback history: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to clear feedback history: {str(e)}"
        )

@router.get("/feedback/health")
async def feedback_health_check():
    """Health check for feedback service"""
    try:
        ml_health = ml_symbol_detector.health_check()
        symbol_extractor_health = {
            'status': 'healthy',
            'cache_stats': symbol_extractor.get_cache_stats(),
            'total_symbols': len(symbol_extractor.all_valid_symbols)
        }
        
        return {
            "status": "healthy",
            "service": "Feedback Learning Service",
            "timestamp": datetime.now().isoformat(),
            "ml_detector": ml_health,
            "symbol_extractor": symbol_extractor_health,
            "feedback_service": {
                'total_feedback': feedback_service.learning_metrics['total_feedback'],
                'learning_sessions': feedback_service.learning_metrics['learning_sessions'],
                'model_updates': feedback_service.learning_metrics['model_updates']
            }
        }
    except Exception as e:
        logger.error(f"Feedback health check failed: {e}")
        return {
            "status": "degraded",
            "service": "Feedback Learning Service",
            "timestamp": datetime.now().isoformat(),
            "error": str(e)
        }

@router.post("/feedback/validate")
async def validate_symbol_with_feedback(symbol: str):
    """Validate a symbol and provide feedback opportunity"""
    try:
        # Check if symbol is valid using current models
        ml_valid = ml_symbol_detector.extract_symbols(f"What about {symbol}?")
        extractor_valid = symbol_extractor.is_valid_symbol(symbol)
        
        # Determine current validation status
        current_status = {
            'symbol': symbol,
            'ml_detector_valid': symbol in ml_valid,
            'symbol_extractor_valid': extractor_valid,
            'consensus': symbol in ml_valid and extractor_valid,
            'timestamp': datetime.now().isoformat()
        }
        
        return {
            "status": "success",
            "data": current_status,
            "message": f"Validation results for {symbol}",
            "feedback_requested": True
        }
        
    except Exception as e:
        logger.error(f"Symbol validation failed for {symbol}: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Symbol validation failed: {str(e)}"
        )
