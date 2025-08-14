#!/usr/bin/env python3
"""
Test script for Neo4j Aura Cloud connection
"""

import asyncio
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def test_neo4j_aura_connection():
    """Test Neo4j Aura Cloud connection"""
    try:
        # Import Neo4j service
        from app.core.database import init_neo4j, get_neo4j_session
        
        # Test connection
        print("🔌 Testing Neo4j Aura Cloud connection...")
        await init_neo4j()
        
        print("✅ Neo4j Aura Cloud connection successful!")
        
        # Test basic operations
        print("\n📊 Testing basic database operations...")
        session = get_neo4j_session()
        
        with session:
            # Test simple query
            result = session.run("RETURN 'Hello from Neo4j Aura!' as message")
            message = result.single()["message"]
            print(f"✅ Query test: {message}")
            
            # Test database info with correct syntax
            try:
                result = session.run("CALL db.info() YIELD name")
                db_info = result.single()
                if db_info:
                    print(f"✅ Database: {db_info.get('name', 'Unknown')}")
            except Exception as e:
                print(f"⚠️ Database info query failed: {str(e)[:50]}...")
            
            # Test user creation (will be cleaned up)
            test_user_id = "test-user-123"
            result = session.run(
                """
                CREATE (u:User {
                    id: $id,
                    email: 'test@example.com',
                    full_name: 'Test User',
                    hashed_password: 'test_hash',
                    is_active: true,
                    created_at: datetime(),
                    updated_at: datetime()
                })
                RETURN u.id as id
                """,
                id=test_user_id
            )
            
            created_id = result.single()["id"]
            print(f"✅ User creation test: {created_id}")
            
            # Clean up test user
            session.run("MATCH (u:User {id: $id}) DETACH DELETE u", id=test_user_id)
            print("✅ Test user cleaned up")
        
        print("\n🎉 All Neo4j Aura Cloud tests passed!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Make sure you have installed the requirements: pip install -r requirements.txt")
        return False
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        return False

async def test_neo4j_config():
    """Test Neo4j configuration"""
    print("\n⚙️ Testing Neo4j Configuration")
    print("=" * 50)
    
    try:
        from app.core.config import settings
        
        print(f"🔗 URI: {settings.NEO4J_URI}")
        print(f"👤 User: {settings.NEO4J_USER}")
        print(f"🔑 Password: {settings.NEO4J_PASSWORD[:10]}...")
        print(f"🗄️ Database: {settings.NEO4J_DATABASE}")
        
        # Check if credentials are set
        if settings.NEO4J_URI and settings.NEO4J_PASSWORD:
            print("✅ Neo4j configuration is complete")
            return True
        else:
            print("❌ Neo4j configuration is incomplete")
            return False
            
    except Exception as e:
        print(f"❌ Configuration test failed: {e}")
        return False

async def main():
    """Main test function"""
    print("🚀 Neo4j Aura Cloud Connection Test Suite")
    print("=" * 50)
    
    # Test configuration first
    config_test = await test_neo4j_config()
    
    if config_test:
        # Test connection
        connection_test = await test_neo4j_aura_connection()
        
        if connection_test:
            print("\n🎯 Summary: Neo4j Aura Cloud connection is working perfectly!")
            print("Your application is now connected to the cloud database.")
        else:
            print("\n⚠️ Summary: Configuration is correct, but connection failed.")
            print("Check your internet connection and Neo4j Aura instance status.")
    else:
        print("\n❌ Summary: Neo4j configuration is incomplete.")
        print("Please check your environment variables and configuration files.")
    
    print("\n" + "=" * 50)

if __name__ == "__main__":
    asyncio.run(main())
