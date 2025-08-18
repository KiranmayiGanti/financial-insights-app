#!/usr/bin/env python3
"""
Test API Key Loading
Verifies if environment variables and configuration are working properly
"""

import os
from pathlib import Path

def test_environment_loading():
    """Test if environment variables are loaded correctly"""
    print("🧪 Testing Environment Variable Loading")
    print("=" * 50)
    
    # Test 1: Direct environment variable access
    print("\n📋 Test 1: Direct Environment Access")
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key:
        print(f"  ✅ OPENAI_API_KEY found: {openai_key[:20]}...")
    else:
        print("  ❌ OPENAI_API_KEY not found in environment")
    
    # Test 2: Check if .env file exists
    print("\n📋 Test 2: .env File Check")
    env_file = Path(".env")
    if env_file.exists():
        print(f"  ✅ .env file exists: {env_file}")
        
        # Read and check content
        with open(env_file, 'r') as f:
            content = f.read()
            if "OPENAI_API_KEY" in content:
                print("  ✅ OPENAI_API_KEY found in .env file")
            else:
                print("  ❌ OPENAI_API_KEY not found in .env file")
    else:
        print("  ❌ .env file not found")
    
    # Test 3: Load configuration
    print("\n📋 Test 3: Configuration Loading")
    try:
        from app.core.config import settings
        print("  ✅ Configuration module imported successfully")
        
        if settings.OPENAI_API_KEY:
            print(f"  ✅ Settings OPENAI_API_KEY: {settings.OPENAI_API_KEY[:20]}...")
        else:
            print("  ❌ Settings OPENAI_API_KEY is None")
            
        # Check other settings
        print(f"  📊 Other settings:")
        print(f"    - OPENAI_MODEL: {settings.OPENAI_MODEL}")
        print(f"    - DEBUG: {settings.DEBUG}")
        print(f"    - NEO4J_URI: {settings.NEO4J_URI[:30]}...")
        
    except Exception as e:
        print(f"  ❌ Configuration loading failed: {e}")
    
    # Test 4: Manual environment variable check
    print("\n📋 Test 4: Manual Environment Check")
    env_vars = [
        "OPENAI_API_KEY",
        "NEO4J_URI", 
        "WEAVIATE_URL",
        "POLYGON_API_KEY",
        "FINNHUB_API_KEY"
    ]
    
    for var in env_vars:
        value = os.getenv(var)
        if value:
            print(f"  ✅ {var}: {value[:20] if len(value) > 20 else value}")
        else:
            print(f"  ❌ {var}: Not found")

def test_openai_connection():
    """Test if OpenAI connection works with the API key"""
    print("\n🧪 Testing OpenAI Connection")
    print("=" * 50)
    
    try:
        from app.services.ai.openai_service import OpenAIService
        
        print("  📝 Initializing OpenAI Service...")
        openai_service = OpenAIService()
        
        print("  📝 Testing OpenAI connection...")
        # Try a simple test
        result = openai_service.test_connection()
        print(f"  ✅ OpenAI connection test result: {result}")
        
    except Exception as e:
        print(f"  ❌ OpenAI connection test failed: {e}")

def main():
    """Run all tests"""
    print("🚀 API Key Loading Test Suite")
    print("=" * 60)
    
    # Test 1: Environment loading
    test_environment_loading()
    
    # Test 2: OpenAI connection
    test_openai_connection()
    
    print("\n" + "=" * 60)
    print("🎯 Test Complete")
    print("=" * 60)

if __name__ == "__main__":
    main()
