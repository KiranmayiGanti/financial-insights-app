from fastapi import APIRouter
from app.api.v1.endpoints import auth, stocks, portfolios, insights, screening

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(stocks.router, prefix="/stocks", tags=["stocks"])
api_router.include_router(portfolios.router, prefix="/portfolios", tags=["portfolios"])
api_router.include_router(insights.router, prefix="/insights", tags=["insights"])
api_router.include_router(screening.router, prefix="/screening", tags=["screening"])
