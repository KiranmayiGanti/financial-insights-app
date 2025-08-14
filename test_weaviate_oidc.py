#!/usr/bin/env python3
"""
Weaviate OIDC Authentication Test
Since API key auth is not working, let's try OIDC
"""

import os
import weaviate
from weaviate.classes.init import Auth

def test_oidc_connection():
    """Test connection using OIDC authentication"""
    print("=== Weaviate OIDC Connection Test ===")
    
    # Set environment variables for testing
    os.environ["WEAVIATE_URL"] = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    
    try:
        print(f"Connecting to: {os.environ['WEAVIATE_URL']}")
        
        # Try connecting without authentication first
        print("1. Testing anonymous connection...")
        try:
            client = weaviate.connect_to_weaviate_cloud(
                cluster_url=os.environ["WEAVIATE_URL"],
            )
            print("✅ Anonymous connection successful")
            client.close()
            return True
        except Exception as e:
            print(f"❌ Anonymous connection failed: {e}")
        
        # Try with OIDC (no credentials)
        print("\n2. Testing OIDC connection...")
        try:
            client = weaviate.connect_to_weaviate_cloud(
                cluster_url=os.environ["WEAVIATE_URL"],
                auth_credentials=Auth.oidc(),  # Try OIDC without specific config
            )
            print("✅ OIDC connection successful")
            client.close()
            return True
        except Exception as e:
            print(f"❌ OIDC connection failed: {e}")
        
        # Try with OIDC and client credentials
        print("\n3. Testing OIDC with client credentials...")
        try:
            client = weaviate.connect_to_weaviate_cloud(
                cluster_url=os.environ["WEAVIATE_URL"],
                auth_credentials=Auth.client_credentials(
                    client_id="your-client-id",  # Placeholder
                    client_secret="your-client-secret"  # Placeholder
                ),
            )
            print("✅ OIDC client credentials connection successful")
            client.close()
            return True
        except Exception as e:
            print(f"❌ OIDC client credentials failed: {e}")
        
        return False
        
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False

def test_different_auth_methods():
    """Test various authentication methods"""
    print("\n=== Testing Different Auth Methods ===")
    
    url = "https://jmelfrn5awtq9axekg.c0.us-west3.gcp.weaviate.cloud"
    
    # Method 1: No auth
    print("\n1. No authentication:")
    try:
        client = weaviate.connect_to_weaviate_cloud(cluster_url=url)
        print("✅ Success - no auth required")
        client.close()
        return "none"
    except Exception as e:
        print(f"❌ Failed: {e}")
    
    # Method 2: OIDC
    print("\n2. OIDC authentication:")
    try:
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=url,
            auth_credentials=Auth.oidc()
        )
        print("✅ Success - OIDC auth")
        client.close()
        return "oidc"
    except Exception as e:
        print(f"❌ Failed: {e}")
    
    # Method 3: Bearer token (if you have one)
    print("\n3. Bearer token authentication:")
    try:
        client = weaviate.connect_to_weaviate_cloud(
            cluster_url=url,
            auth_credentials=Auth.bearer_token("your-token-here")
        )
        print("✅ Success - bearer token auth")
        client.close()
        return "bearer"
    except Exception as e:
        print(f"❌ Failed: {e}")
    
    return None

def main():
    """Main test function"""
    print("🔐 Weaviate Authentication Test")
    print("=" * 50)
    
    # Test OIDC connection
    if test_oidc_connection():
        print("\n🎉 OIDC connection successful!")
    else:
        print("\n❌ OIDC connection failed")
        
        # Try different auth methods
        working_method = test_different_auth_methods()
        if working_method:
            print(f"\n🎉 Found working auth method: {working_method}")
        else:
            print("\n❌ All auth methods failed")
    
    print("\n" + "=" * 50)
    print("📋 Next Steps:")
    print("1. Check Weaviate Cloud console for authentication settings")
    print("2. Verify if OIDC is configured for this cluster")
    print("3. Check if you need to set up OIDC client credentials")
    print("4. Contact Weaviate support about API key configuration")
    print("5. Consider creating a new cluster with API key auth enabled")

if __name__ == "__main__":
    main()
