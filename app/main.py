from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.security import HTTPBearer
from contextlib import asynccontextmanager
import uvicorn
import logging

from app.core.config import settings
from app.api.v1.api import api_router
from app.core.database import init_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.bloom_filter_service import startup_bloom_filter, shutdown_bloom_filter
from app.services.websocket_service import websocket_service

# Security scheme
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    await startup_bloom_filter()
    await websocket_service.start_data_streams()
    logger.info("Startup completed successfully")
    yield
    # Shutdown
    await websocket_service.stop_data_streams()
    await shutdown_bloom_filter()
    logger.info("Shutdown completed successfully")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Powered Financial Analysis Platform with Real-Time Learning",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add trusted host middleware (temporarily disabled for testing)
# app.add_middleware(
#     TrustedHostMiddleware,
#     allowed_hosts=settings.ALLOWED_HOSTS
# )

# Include API router
app.include_router(api_router, prefix=settings.API_V1_STR)



@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AI-Powered Financial Analysis Platform",
        "version": settings.VERSION,
        "status": "running",
        "docs": "/docs",
        "redoc": "/redoc"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Financial Analysis Platform",
        "version": settings.VERSION
    }

@app.get("/protected")
async def protected_route(current_user: User = Depends(get_current_user)):
    return {"message": f"Hello {current_user.email}, this is a protected route!"}

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
