from pydantic_settings import BaseSettings
from typing import List, Optional
import os

class Settings(BaseSettings):
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Financial Insights API"
    
    # CORS
    ALLOWED_HOSTS: List[str] = ["http://localhost:3000", "http://localhost:8000"]
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Database - Neo4j
    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "password"
    
    # Database - Qdrant
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    
    # API Keys
    TIINGO_API_KEY: Optional[str] = None
    POLYGON_API_KEY: Optional[str] = None
    MARKETSTACK_API_KEY: Optional[str] = None
    FINNHUB_API_KEY: Optional[str] = None
    
    # External API URLs
    TIINGO_BASE_URL: str = "https://api.tiingo.com"
    POLYGON_BASE_URL: str = "https://api.polygon.io"
    MARKETSTACK_BASE_URL: str = "http://api.marketstack.com/v1"
    FINNHUB_BASE_URL: str = "https://finnhub.io/api/v1"
    
    # Application Settings
    DEBUG: bool = True
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

# Create settings instance
settings = Settings()

# Override with environment variables if they exist
if os.getenv("SECRET_KEY"):
    settings.SECRET_KEY = os.getenv("SECRET_KEY")
if os.getenv("NEO4J_PASSWORD"):
    settings.NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
