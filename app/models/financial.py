from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal

class StockBase(BaseModel):
    symbol: str
    company_name: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    market_cap: Optional[Decimal] = None
    pe_ratio: Optional[Decimal] = None
    dividend_yield: Optional[Decimal] = None

class StockCreate(StockBase):
    pass

class Stock(StockBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class MarketData(BaseModel):
    symbol: str
    timestamp: datetime
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int
    adjusted_close: Optional[Decimal] = None

class PriceAlert(BaseModel):
    symbol: str
    target_price: Decimal
    alert_type: str  # "above" or "below"
    is_active: bool = True
    user_id: str

class PriceAlertCreate(PriceAlert):
    pass

class PriceAlertResponse(PriceAlert):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class Portfolio(BaseModel):
    name: str
    description: Optional[str] = None
    user_id: str
    is_active: bool = True

class PortfolioCreate(Portfolio):
    pass

class PortfolioResponse(Portfolio):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class PortfolioHolding(BaseModel):
    portfolio_id: str
    symbol: str
    shares: Decimal
    average_price: Decimal
    purchase_date: datetime

class PortfolioHoldingCreate(PortfolioHolding):
    pass

class PortfolioHoldingResponse(PortfolioHolding):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class MarketInsight(BaseModel):
    title: str
    content: str
    insight_type: str  # "technical", "fundamental", "sentiment", "news"
    symbols: List[str] = []
    sentiment_score: Optional[float] = None
    confidence_score: Optional[float] = None
    source: str
    published_at: datetime

class MarketInsightCreate(MarketInsight):
    pass

class MarketInsightResponse(MarketInsight):
    id: str
    created_at: datetime
    embedding_vector: Optional[List[float]] = None

    class Config:
        from_attributes = True

class StockScreeningCriteria(BaseModel):
    min_market_cap: Optional[Decimal] = None
    max_market_cap: Optional[Decimal] = None
    min_pe_ratio: Optional[Decimal] = None
    max_pe_ratio: Optional[Decimal] = None
    min_dividend_yield: Optional[Decimal] = None
    max_dividend_yield: Optional[Decimal] = None
    sectors: Optional[List[str]] = None
    industries: Optional[List[str]] = None
    min_price: Optional[Decimal] = None
    max_price: Optional[Decimal] = None

class StockScreeningResult(BaseModel):
    symbol: str
    company_name: str
    sector: str
    industry: str
    market_cap: Decimal
    pe_ratio: Decimal
    dividend_yield: Decimal
    current_price: Decimal
    score: float
