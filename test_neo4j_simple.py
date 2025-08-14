#!/usr/bin/env python3
"""
Simple Neo4j Aura connection test with retry logic
"""

import asyncio
import time
from neo4j import GraphDatabase

def test_neo4j_connection():
    """Test Neo4j connection with retry logic"""
    print("🔌 Testing Neo4j Aura Connection (Simple)")
    print("=" * 50)
    
    # Connection details
    uri = "bolt+ssc://5260b19b.databases.neo4j.io"
    username = "neo4j"
    password = "iurWKN93jEQIOwhYwBe7zCzdo91-GeklpbPdK3p-Vrk"
    
    print(f"🔗 URI: {uri}")
    print(f"👤 Username: {username}")
    print(f"🔑 Password: {password[:10]}...")
    print()
    
    # Try connection with retry
    max_retries = 3
    retry_delay = 5  # seconds
    
    for attempt in range(max_retries):
        print(f"🔄 Attempt {attempt + 1}/{max_retries}")
        
        try:
            # Create driver
            driver = GraphDatabase.driver(uri, auth=(username, password))
            
            # Test connection
            with driver.session(database="neo4j") as session:
                result = session.run("RETURN 'Hello from Neo4j Aura!' as message")
                message = result.single()["message"]
                print(f"✅ SUCCESS! {message}")
                
                # Get database info
                try:
                    db_info = session.run("CALL db.info() YIELD name, version")
                    info = db_info.single()
                    if info:
                        print(f"📊 Database: {info.get('name', 'Unknown')}")
                        print(f"🔢 Version: {info.get('version', 'Unknown')}")
                except:
                    print("📊 Database info not available")
                
                driver.close()
                return True
                
        except Exception as e:
            error_msg = str(e)
            print(f"❌ Attempt {attempt + 1} failed: {error_msg[:100]}...")
            
            if "rate limit" in error_msg.lower():
                print("⚠️ Rate limit detected. Waiting before retry...")
                if attempt < max_retries - 1:
                    print(f"⏳ Waiting {retry_delay} seconds...")
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
            elif "authentication" in error_msg.lower():
                print("🔐 Authentication error. Check your credentials.")
                break
            else:
                print(f"❌ Unexpected error: {error_msg[:100]}...")
                if attempt < max_retries - 1:
                    print(f"⏳ Waiting {retry_delay} seconds...")
                    time.sleep(retry_delay)
        
        print()
    
    print("❌ All connection attempts failed.")
    print("\n💡 Next Steps:")
    print("1. Wait a few minutes and try again (rate limiting)")
    print("2. Check your Neo4j Aura console for instance status")
    print("3. Verify the password in your Aura console")
    print("4. Try resetting the password if needed")
    
    return False

if __name__ == "__main__":
    test_neo4j_connection()
