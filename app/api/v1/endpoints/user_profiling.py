#!/usr/bin/env python3
"""
FastAPI endpoints for User Profiling Agent
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid

from app.services.user_profiling.user_profiling_agent import UserProfilingAgent
from loguru import logger

router = APIRouter()

# Pydantic models for request/response
class UserDataRequest(BaseModel):
    id: Optional[str] = Field(None, description="Optional user ID (auto-generated if not provided)")
    age: int = Field(..., ge=18, le=100, description="User age")
    investment_goal: str = Field(..., description="Primary investment goal")
    time_horizon: Optional[str] = Field(None, description="Investment time horizon")
    risk_tolerance: Optional[float] = Field(None, ge=0.0, le=1.0, description="Risk tolerance (0-1)")
    volatility_tolerance: Optional[float] = Field(None, ge=0.0, le=1.0, description="Volatility tolerance (0-1)")
    investment_experience: Optional[float] = Field(None, ge=0.0, le=1.0, description="Investment experience (0-1)")

class HistoricalProfileRequest(BaseModel):
    profiles: List[Dict[str, Any]] = Field(..., description="Historical user profiles for training")

class UserProfileResponse(BaseModel):
    user_id: str = Field(..., description="Unique user identifier")
    risk_profile: str = Field(..., description="Assessed risk profile")
    risk_score: int = Field(..., ge=0, le=100, description="Risk score (0-100)")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Assessment confidence")
    recommended_assets: List[str] = Field(..., description="Recommended asset symbols")
    context: Dict[str, Any] = Field(..., description="User context and preferences")
    created_at: str = Field(..., description="Profile creation timestamp")

class ProfileUpdateRequest(BaseModel):
    age: Optional[int] = Field(None, ge=18, le=100)
    investment_goal: Optional[str] = None
    time_horizon: Optional[str] = None
    risk_tolerance: Optional[float] = Field(None, ge=0.0, le=1.0)
    volatility_tolerance: Optional[float] = Field(None, ge=0.0, le=1.0)
    investment_experience: Optional[float] = Field(None, ge=0.0, le=1.0)

# Dependency to get user profiling agent
async def get_user_profiling_agent():
    agent = UserProfilingAgent()
    await agent.setup()
    try:
        yield agent
    finally:
        await agent.close()

@router.post("/profile", response_model=UserProfileResponse, summary="Create User Profile")
async def create_user_profile(
    user_data: UserDataRequest,
    agent: UserProfilingAgent = Depends(get_user_profiling_agent)
):
    """
    Create a new user profile with risk assessment using ML clustering.
    
    This endpoint implements the Model Context Protocol (MCP) for user profiling:
    - Ingests user inputs (age, risk preferences)
    - Clusters users into risk profiles using Gaussian Mixture Models
    - Stores profiles in Neo4j with relationships to recommended assets
    - Returns complete profile with risk assessment and recommendations
    """
    try:
        # Convert Pydantic model to dict
        user_data_dict = user_data.dict()
        
        # Create user profile using the simplified interface
        profile = await agent.profile_user(user_data_dict)
        
        logger.info(f"Created user profile: {profile['user_id']}")
        return UserProfileResponse(**profile)
        
    except Exception as e:
        logger.error(f"Failed to create user profile: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create user profile: {str(e)}")

@router.post("/train", summary="Train Risk Assessment Model")
async def train_model(
    training_data: HistoricalProfileRequest,
    agent: UserProfilingAgent = Depends(get_user_profiling_agent)
):
    """
    Train the risk assessment model with historical user profiles.
    
    This endpoint allows you to:
    - Provide historical user data for model training
    - Improve clustering accuracy over time
    - Customize risk assessment for your user base
    """
    try:
        await agent.train(training_data.profiles)
        
        return {
            "status": "success",
            "message": f"Model trained with {len(training_data.profiles)} profiles",
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Failed to train model: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to train model: {str(e)}")

@router.get("/profile/{user_id}", response_model=UserProfileResponse, summary="Get User Profile")
async def get_user_profile(
    user_id: str,
    agent: UserProfilingAgent = Depends(get_user_profiling_agent)
):
    """
    Retrieve a user profile by ID.
    
    Returns the complete user profile including:
    - Risk assessment results
    - Recommended assets
    - Profile characteristics
    """
    try:
        profile = await agent.get_user_profile(user_id)
        
        if not profile:
            raise HTTPException(status_code=404, detail=f"User profile {user_id} not found")
        
        return UserProfileResponse(**profile)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get user profile: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get user profile: {str(e)}")

@router.put("/profile/{user_id}", response_model=UserProfileResponse, summary="Update User Profile")
async def update_user_profile(
    user_id: str,
    updates: ProfileUpdateRequest,
    agent: UserProfilingAgent = Depends(get_user_profiling_agent)
):
    """
    Update an existing user profile.
    
    If risk-relevant fields are updated, the system will:
    - Reassess the user's risk profile using ML
    - Update recommended assets accordingly
    - Maintain profile history
    """
    try:
        # Convert Pydantic model to dict, excluding None values
        updates_dict = {k: v for k, v in updates.dict().items() if v is not None}
        
        if not updates_dict:
            raise HTTPException(status_code=400, detail="No valid updates provided")
        
        # Update user profile
        updated_profile = await agent.update_user_profile(user_id, updates_dict)
        
        logger.info(f"Updated user profile: {user_id}")
        return UserProfileResponse(**updated_profile)
        
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Failed to update user profile: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update user profile: {str(e)}")

@router.get("/health", summary="Health Check")
async def health_check():
    """
    Health check endpoint for the user profiling service.
    
    Returns system status and version information.
    """
    return {
        "status": "healthy",
        "service": "user_profiling_agent",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
        "features": [
            "ML-powered risk assessment",
            "Gaussian Mixture Model clustering",
            "Neo4j graph storage",
            "Asset recommendations",
            "Profile management",
            "Model training endpoint"
        ]
    }
