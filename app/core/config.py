from pydantic_settings import BaseSettings
from typing import List, Optional
import os
from pathlib import Path

# Load environment variables from .env file
from dotenv import load_dotenv

# Get the project root directory
project_root = Path(__file__).parent.parent.parent
env_file = project_root / ".env"

# Load the .env file
if env_file.exists():
    load_dotenv(env_file)
    print(f"✅ Environment loaded from: {env_file}")
else:
    print(f"⚠️  .env file not found at: {env_file}")

class Settings(BaseSettings):
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Financial Insights API"
    VERSION: str = "1.0.0"
    
    # CORS
    ALLOWED_HOSTS: List[str] = [
        "localhost", 
        "127.0.0.1", 
        "0.0.0.0",
        ".vercel.app",  # Allow all Vercel subdomains
        ".vercel.com"   # Allow Vercel main domain
    ]
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000", 
        "http://localhost:8000", 
        "http://localhost:5173", 
        "http://127.0.0.1:5173",
        "https://*.vercel.app",  # Allow all Vercel subdomains
        "https://vercel.com"     # Allow Vercel main domain
    ]
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Database - Neo4j Aura Cloud
    NEO4J_URI: str = "neo4j+s://5260b19b.databases.neo4j.io"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "iurWKN93jEQIOwhYwBe7zCzdo91-GekIpbPdK3p-Vrk"
    NEO4J_DATABASE: str = "neo4j"
    
    # Vector Database - Weaviate (WCS)
    WEAVIATE_URL: str = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    WEAVIATE_API_KEY: str = "ODg0eXRaWHpXbGF0SDRkVV8vUmRMcG82WnppNkNocHBWRmZCdk1NYThYYWhSZTdLWWpDLzA2NkJGV3BzPV92MjAw"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_DB: int = 0
    
    # API Keys
    FINANCIALMODELINGPREP_API_KEY: str = "qN8gPnTgXRWRuvcYoMpcROVQuO3w33St"  # Replaced Tiingo
    POLYGON_API_KEY: str = "ULGblaAw1tGPW1ZQER6arT4zVuAo48fE"
    MARKETSTACK_API_KEY: str = "e4abc4c2c3abc15a028aab884553d3e3"
    FINNHUB_API_KEY: str = "d2d6u8pr01qjem5jcf6gd2d6u8pr01qjem5jcf70"
    OPENAI_API_KEY: Optional[str] = None
    NEWSAPI_KEY: str = "d4e0a5cbeee042e58c81d82740c86601"
    
    # External API URLs
    FINANCIALMODELINGPREP_BASE_URL: str = "https://financialmodelingprep.com/api/v3"  # Replaced Tiingo
    POLYGON_BASE_URL: str = "https://api.polygon.io"
    NEWSAPI_BASE_URL: str = "https://newsapi.org/v2"
    MARKETSTACK_BASE_URL: str = "http://api.marketstack.com/v1"
    FINNHUB_BASE_URL: str = "https://finnhub.io/api/v1"
    
    # OpenAI Configuration
    OPENAI_MODEL: str = "gpt-3.5-turbo"
    OPENAI_MAX_TOKENS: int = 1000
    OPENAI_TEMPERATURE: float = 0.7
    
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
if os.getenv("OPENAI_API_KEY"):
    settings.OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if os.getenv("NEO4J_URI"):
    settings.NEO4J_URI = os.getenv("NEO4J_URI")
if os.getenv("NEO4J_DATABASE"):
    settings.NEO4J_DATABASE = os.getenv("NEO4J_DATABASE")
if os.getenv("WEAVIATE_URL"):
    settings.WEAVIATE_URL = os.getenv("WEAVIATE_URL")
if os.getenv("WEAVIATE_API_KEY"):
    settings.WEAVIATE_API_KEY = os.getenv("WEAVIATE_API_KEY")

# Debug: Print key settings
print(f"🔑 OpenAI API Key: {'✅ Set' if settings.OPENAI_API_KEY else '❌ Not Set'}")
print(f"🔑 OpenAI Model: {settings.OPENAI_MODEL}")
print(f"🔑 Debug Mode: {settings.DEBUG}")
