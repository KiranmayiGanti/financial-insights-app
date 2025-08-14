from neo4j import GraphDatabase
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

# Neo4j connection
neo4j_driver = None

# Qdrant connection
qdrant_client = None

async def init_neo4j():
    """Initialize Neo4j connection"""
    global neo4j_driver
    try:
        neo4j_driver = GraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
        )
        # Test connection
        with neo4j_driver.session() as session:
            result = session.run("RETURN 1 as test")
            logger.info("Neo4j connection established successfully")
        return neo4j_driver
    except Exception as e:
        logger.error(f"Failed to connect to Neo4j: {e}")
        raise

async def init_qdrant():
    """Initialize Qdrant connection and create collections"""
    global qdrant_client
    try:
        qdrant_client = QdrantClient(
            host=settings.QDRANT_HOST,
            port=settings.QDRANT_PORT
        )
        
        # Create collections if they don't exist
        collections = ["financial_documents", "market_insights", "company_profiles"]
        
        for collection_name in collections:
            try:
                qdrant_client.get_collection(collection_name)
                logger.info(f"Collection {collection_name} already exists")
            except:
                # Create collection with 1536 dimensions (OpenAI embedding size)
                qdrant_client.create_collection(
                    collection_name=collection_name,
                    vectors_config=VectorParams(size=1536, distance=Distance.COSINE)
                )
                logger.info(f"Collection {collection_name} created successfully")
        
        logger.info("Qdrant connection established successfully")
        return qdrant_client
    except Exception as e:
        logger.error(f"Failed to connect to Qdrant: {e}")
        raise

async def init_db():
    """Initialize all database connections"""
    try:
        await init_neo4j()
        await init_qdrant()
        logger.info("All database connections established")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
        raise

def get_neo4j_driver():
    """Get Neo4j driver instance"""
    if neo4j_driver is None:
        raise RuntimeError("Neo4j not initialized")
    return neo4j_driver

def get_qdrant_client():
    """Get Qdrant client instance"""
    if qdrant_client is None:
        raise RuntimeError("Qdrant not initialized")
    return qdrant_client

async def close_db():
    """Close all database connections"""
    global neo4j_driver, qdrant_client
    
    if neo4j_driver:
        neo4j_driver.close()
        neo4j_driver = None
    
    if qdrant_client:
        qdrant_client.close()
        qdrant_client = None
    
    logger.info("All database connections closed")
