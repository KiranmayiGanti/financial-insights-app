from fastapi import APIRouter

from app.api.v1.endpoints import (
    ai_insights,
    auth,
    insights,
    portfolios,
    screening,
    stocks,
    vector_search,
    user_profiling,
    sentiment,
    portfolio_optimization,
    chatbot,
    cache,
    orchestrator
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(insights.router, prefix="/insights", tags=["insights"])
api_router.include_router(stocks.router, prefix="/stocks", tags=["stocks"])
api_router.include_router(portfolios.router, prefix="/portfolios", tags=["portfolios"])
api_router.include_router(screening.router, prefix="/screening", tags=["screening"])
api_router.include_router(ai_insights.router, prefix="/ai-insights", tags=["ai-insights"])
api_router.include_router(vector_search.router, prefix="/vector-search", tags=["vector-search"])
api_router.include_router(user_profiling.router, prefix="/user-profiling", tags=["user-profiling"])
api_router.include_router(sentiment.router, prefix="/sentiment", tags=["sentiment"])
api_router.include_router(portfolio_optimization.router, prefix="/portfolio-optimization", tags=["portfolio-optimization"])
api_router.include_router(chatbot.router, prefix="/chatbot", tags=["chatbot"])
api_router.include_router(cache.router, prefix="/cache", tags=["cache"])
api_router.include_router(orchestrator.router, prefix="/orchestrator", tags=["orchestrator"])
