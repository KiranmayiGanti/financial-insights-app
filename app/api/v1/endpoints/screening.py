from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List
from app.models.user import User
from app.models.financial import StockScreeningCriteria, StockScreeningResult
from app.core.security import get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_screening_root():
    """Get screening endpoint information"""
    return {
        "message": "Stock Screening API Endpoint",
        "available_routes": [
            "/stocks - Screen stocks based on criteria",
            "/sectors - Get available sectors",
            "/industries - Get available industries",
            "/saved-screens - Get user's saved screens",
            "/save-screen - Save screening criteria"
        ],
        "example": "/api/v1/screening/sectors"
    }

@router.get("/test")
async def test_screening_endpoint():
    """Public test endpoint for screening API"""
    return {
        "message": "Screening API is working!",
        "status": "active",
        "timestamp": "2025-01-01T00:00:00Z",
        "capabilities": [
            "Stock screening by criteria",
            "Sector and industry filtering",
            "Saved screening templates",
            "Custom screening criteria"
        ]
    }

@router.post("/stocks", response_model=List[StockScreeningResult])
async def screen_stocks(
    criteria: StockScreeningCriteria,
    current_user: User = Depends(get_current_user),
    limit: int = Query(50, ge=1, le=200, description="Maximum number of results")
):
    """Screen stocks based on specified criteria"""
    try:
        # Implementation would query database and apply screening logic
        # For now, return a placeholder response
        return []
    except Exception as e:
        logger.error(f"Error screening stocks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error screening stocks"
        )

@router.get("/sectors")
async def get_available_sectors():
    """Get list of available sectors for screening"""
    try:
        # Implementation would query database for available sectors
        # For now, return a placeholder response
        return {
            "sectors": ["Technology", "Healthcare", "Finance", "Consumer", "Energy"],
            "message": "Sector data to be populated from database"
        }
    except Exception as e:
        logger.error(f"Error fetching sectors: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching sectors"
        )

@router.get("/industries")
async def get_available_industries(sector: str = Query(None, description="Filter by sector")):
    """Get list of available industries for screening"""
    try:
        # Implementation would query database for available industries
        # For now, return a placeholder response
        return {
            "sector": sector,
            "industries": ["Software", "Hardware", "Biotechnology", "Pharmaceuticals"],
            "message": "Industry data to be populated from database"
        }
    except Exception as e:
        logger.error(f"Error fetching industries: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching industries"
        )

@router.get("/saved-screens")
async def get_saved_screens(current_user: User = Depends(get_current_user)):
    """Get user's saved screening criteria"""
    try:
        # Implementation would query database for saved screens
        # For now, return a placeholder response
        return []
    except Exception as e:
        logger.error(f"Error fetching saved screens: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching saved screens"
        )

@router.post("/save-screen")
async def save_screen(
    name: str = Query(..., description="Name for the saved screen"),
    criteria: StockScreeningCriteria = None,
    current_user: User = Depends(get_current_user)
):
    """Save screening criteria for future use"""
    try:
        # Implementation would save screening criteria to database
        # For now, return a placeholder response
        return {
            "message": "Screen saved successfully",
            "screen_id": "placeholder_id"
        }
    except Exception as e:
        logger.error(f"Error saving screen: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error saving screen"
        )
