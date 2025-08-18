#!/usr/bin/env python3
"""
Debug script for Neo4j Aura connection issues
"""

import asyncio
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def test_different_connection_methods():
    """Test different Neo4j connection methods"""
    print("🔍 Testing Different Neo4j Connection Methods")
    print("=" * 60)
    
    # Test credentials
    uri_base = "5260b19b.databases.neo4j.io"
    username = "neo4j"
    password = os.getenv("NEO4J_PASSWORD", "your-neo4j-password")
    
    print(f"🔗 Base URI: {uri_base}")
    print(f"👤 Username: {username}")
    print(f"🔑 Password: {'*' * len(password) if password != 'your-neo4j-password' else 'Not Set'}")
    print()
    
    # Different connection methods to try
    connection_methods = [
        f"neo4j+s://{uri_base}",
        f"neo4j+ssc://{uri_base}",
        f"bolt+ssc://{uri_base}",
        f"bolt://{uri_base}",
        f"neo4j://{uri_base}"
    ]
    
    for method in connection_methods:
        print(f"🧪 Testing: {method}")
        try:
            from neo4j import GraphDatabase
            
            # Create driver
            driver = GraphDatabase.driver(method, auth=(username, password))
            
            # Test connection
            with driver.session(database="neo4j") as session:
                result = session.run("RETURN 1 as test")
                test_value = result.single()["test"]
                print(f"   ✅ SUCCESS! Test value: {test_value}")
                driver.close()
                return method  # Return the working method
                
        except Exception as e:
            error_msg = str(e)
            if "authentication failure" in error_msg.lower():
                print(f"   ❌ Authentication failed")
            elif "connection" in error_msg.lower():
                print(f"   ❌ Connection failed: {error_msg[:50]}...")
            else:
                print(f"   ❌ Error: {error_msg[:50]}...")
        
        print()
    
    return None

async def test_with_different_credentials():
    """Test if the issue is with specific credentials"""
    print("\n🔐 Testing Credential Issues")
    print("=" * 60)
    
    try:
        from neo4j import GraphDatabase
        
        # Test with a simple connection first
        uri = "bolt+ssc://5260b19b.databases.neo4j.io"
        username = "neo4j"
        password = os.getenv("NEO4J_PASSWORD", "your-neo4j-password")
        
        print(f"🔑 Password: {'*' * len(password) if password != 'your-neo4j-password' else 'Not Set'}")
        
        # Try to create driver without connecting
        try:
            driver = GraphDatabase.driver(uri, auth=(username, password))
            print("   ✅ Driver created successfully")
            
            # Try to get server info
            try:
                with driver.session(database="neo4j") as session:
                    result = session.run("CALL dbms.components() YIELD name, versions, edition")
                    components = result.data()
                    print(f"   ✅ Server components: {len(components)} components found")
                    for comp in components[:3]:  # Show first 3 components
                        print(f"      - {comp['name']}: {comp['edition']}")
                        
            except Exception as e:
                print(f"   ❌ Session failed: {str(e)[:100]}...")
                
            driver.close()
            
        except Exception as e:
            print(f"   ❌ Driver creation failed: {str(e)[:100]}...")
            
    except Exception as e:
        print(f"❌ General error: {e}")

async def check_neo4j_aura_status():
    """Check if the Neo4j Aura instance is accessible"""
    print("\n🌐 Checking Neo4j Aura Instance Status")
    print("=" * 60)
    
    import httpx
    
    try:
        # Try to reach the instance
        uri_base = "5260b19b.databases.neo4j.io"
        
        # Test HTTP connection
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(f"https://{uri_base}", timeout=10)
                print(f"✅ HTTP connection successful: Status {response.status_code}")
            except Exception as e:
                print(f"❌ HTTP connection failed: {e}")
            
            # Test if it's a Neo4j instance
            try:
                response = await client.get(f"https://{uri_base}/browser/", timeout=10)
                if "neo4j" in response.text.lower():
                    print("✅ Neo4j browser endpoint accessible")
                else:
                    print("⚠️ Endpoint accessible but doesn't appear to be Neo4j")
            except Exception as e:
                print(f"❌ Neo4j browser endpoint not accessible: {e}")
                
    except Exception as e:
        print(f"❌ Network test failed: {e}")

async def main():
    """Main diagnostic function"""
    print("🚀 Neo4j Aura Connection Diagnostic Tool")
    print("=" * 60)
    
    # Test different connection methods
    working_method = await test_different_connection_methods()
    
    if working_method:
        print(f"\n🎉 SUCCESS! Working connection method: {working_method}")
        print("Update your configuration to use this method.")
    else:
        print("\n❌ All connection methods failed.")
        print("Let's investigate further...")
        
        # Test credentials
        await test_with_different_credentials()
        
        # Check instance status
        await check_neo4j_aura_status()
        
        print("\n💡 Troubleshooting Tips:")
        print("1. Check if your Neo4j Aura instance is active")
        print("2. Verify the password hasn't expired")
        print("3. Check if the instance allows external connections")
        print("4. Try resetting the password in Neo4j Aura console")
        print("5. Check if your IP is whitelisted (if applicable)")
    
    print("\n" + "=" * 60)

if __name__ == "__main__":
    asyncio.run(main())
