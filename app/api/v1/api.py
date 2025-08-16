from fastapi import APIRouter

from app.api.v1.endpoints import (
    ai_insights,
    auth,
    insights,
    portfolios,
    screening,
    stocks,
    vector_search,
    cache,
    orchestrator,
    mcp,
    analysis,
    feedback,
    langchain_chat
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(stocks.router, prefix="/stocks", tags=["Stocks"])
api_router.include_router(insights.router, prefix="/insights", tags=["Insights"])
api_router.include_router(portfolios.router, prefix="/portfolios", tags=["Portfolios"])
api_router.include_router(screening.router, prefix="/screening", tags=["Screening"])
api_router.include_router(vector_search.router, prefix="/vector", tags=["Vector Search"])
api_router.include_router(ai_insights.router, prefix="/ai", tags=["AI Insights"])
api_router.include_router(mcp.router, tags=["Model Context Protocol"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["Stock Analysis"])
api_router.include_router(feedback.router, prefix="/feedback", tags=["Feedback & Learning"])
api_router.include_router(cache.router, prefix="/cache", tags=["Caching"])
api_router.include_router(orchestrator.router, prefix="/orchestrator", tags=["Orchestration"])
api_router.include_router(langchain_chat.router, prefix="/langchain", tags=["LangChain Chat"])
