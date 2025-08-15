from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class RiskTolerance(str, Enum):
    CONSERVATIVE = "conservative"
    BALANCED = "balanced"
    AGGRESSIVE = "aggressive"

class KYCStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"

class NotificationLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class Theme(str, Enum):
    LIGHT = "light"
    DARK = "dark"
    AUTO = "auto"

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    is_active: bool = True
    risk_tolerance: RiskTolerance = RiskTolerance.BALANCED
    investment_goals: List[str] = []
    kyc_status: KYCStatus = KYCStatus.PENDING
    notification_level: NotificationLevel = NotificationLevel.MEDIUM
    default_currency: str = "USD"
    theme: Theme = Theme.AUTO

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    risk_tolerance: Optional[RiskTolerance] = None
    investment_goals: Optional[List[str]] = None
    kyc_status: Optional[KYCStatus] = None
    notification_level: Optional[NotificationLevel] = None
    default_currency: Optional[str] = None
    theme: Optional[Theme] = None

class UserInDB(UserBase):
    id: str
    hashed_password: str
    created_at: datetime
    updated_at: datetime

class User(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserPreference(BaseModel):
    user_id: str
    notification_level: NotificationLevel
    default_currency: str
    theme: Theme
    preferred_sectors: List[str] = []
    investment_style: str = "balanced"  # value, growth, dividend
    rebalancing_frequency: str = "quarterly"
    tax_considerations: bool = True
    created_at: datetime
    updated_at: datetime

class UserPortfolio(BaseModel):
    user_id: str
    current_value: float = 0.0
    preferred_allocation: str = "60_40"  # stocks_bonds
    total_invested: float = 0.0
    total_gains: float = 0.0
    created_at: datetime
    updated_at: datetime

class UserBehavior(BaseModel):
    user_id: str
    search_history: List[str] = []
    session_embedding: List[float] = []
    interest_embedding: List[float] = []
    last_activity: datetime
    created_at: datetime
    updated_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
