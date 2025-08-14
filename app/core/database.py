from neo4j import GraphDatabase
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

# Neo4j connection
neo4j_driver = None

# Qdrant removed

async def init_neo4j():
    """Initialize Neo4j connection to Aura Cloud"""
    global neo4j_driver
    try:
        neo4j_driver = GraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
        )
        
        # Test connection with database specification
        with neo4j_driver.session(database=settings.NEO4J_DATABASE) as session:
            result = session.run("RETURN 1 as test")
            logger.info("Neo4j Aura Cloud connection established successfully")
            logger.info(f"Connected to database: {settings.NEO4J_DATABASE}")
            logger.info(f"Instance: {settings.NEO4J_URI}")
        
        return neo4j_driver
    except Exception as e:
        logger.error(f"Failed to connect to Neo4j Aura Cloud: {e}")
        raise

# Qdrant initialization removed

async def init_db():
    """Initialize all database connections"""
    try:
        await init_neo4j()
        logger.info("Database connections established")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
        raise

def get_neo4j_driver():
    """Get Neo4j driver instance"""
    if neo4j_driver is None:
        raise RuntimeError("Neo4j not initialized")
    return neo4j_driver

def get_neo4j_session(database=None):
    """Get Neo4j session with optional database specification"""
    driver = get_neo4j_driver()
    db_name = database or settings.NEO4J_DATABASE
    return driver.session(database=db_name)

# Qdrant client getter removed

async def close_db():
    """Close all database connections"""
    global neo4j_driver
    
    if neo4j_driver:
        neo4j_driver.close()
        neo4j_driver = None
    
    logger.info("Database connections closed")
