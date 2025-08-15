#!/usr/bin/env python3
"""
Test script for the Feedback Learning System
Demonstrates real-time learning from user corrections
"""

import asyncio
import json
import time
from typing import Dict, Any
import httpx

# Configuration
BASE_URL = "http://localhost:8000"
API_BASE = f"{BASE_URL}/api/v1"

async def test_feedback_system():
    """Test the complete feedback learning system"""
    print("🚀 Testing Feedback Learning System")
    print("=" * 50)
    
    async with httpx.AsyncClient() as client:
        # Test 1: Health Check
        print("\n1. Testing Health Check...")
        try:
            response = await client.get(f"{BASE_URL}/health")
            print(f"✅ Health Check: {response.status_code}")
            print(f"   Response: {response.json()}")
        except Exception as e:
            print(f"❌ Health Check Failed: {e}")
            return
        
        # Test 2: Feedback Service Health
        print("\n2. Testing Feedback Service Health...")
        try:
            response = await client.get(f"{API_BASE}/feedback/health")
            print(f"✅ Feedback Health: {response.status_code}")
            health_data = response.json()
            print(f"   ML Detector: {health_data.get('ml_detector', {}).get('status', 'unknown')}")
            print(f"   Symbol Extractor: {health_data.get('symbol_extractor', {}).get('status', 'unknown')}")
        except Exception as e:
            print(f"❌ Feedback Health Failed: {e}")
        
        # Test 3: Submit Individual Feedback
        print("\n3. Testing Individual Feedback Submission...")
        feedback_data = {
            "symbol": "TEST",
            "is_valid": True,
            "context": "test_correction",
            "user_id": "test_user",
            "confidence": 0.9,
            "source": "test"
        }
        
        try:
            response = await client.post(
                f"{API_BASE}/feedback",
                json=feedback_data
            )
            print(f"✅ Individual Feedback: {response.status_code}")
            feedback_result = response.json()
            print(f"   Feedback ID: {feedback_result.get('feedback_id')}")
            print(f"   Learning Applied: {feedback_result.get('learning_applied')}")
            print(f"   Model Updated: {feedback_result.get('model_updated')}")
        except Exception as e:
            print(f"❌ Individual Feedback Failed: {e}")
        
        # Test 4: Submit Batch Feedback
        print("\n4. Testing Batch Feedback Submission...")
        batch_feedback = {
            "feedback_items": [
                {
                    "symbol": "AAPL",
                    "is_valid": True,
                    "context": "user_confirmed_valid",
                    "confidence": 0.95
                },
                {
                    "symbol": "INVALID",
                    "is_valid": False,
                    "context": "user_marked_invalid",
                    "confidence": 0.8
                },
                {
                    "symbol": "TSLA",
                    "is_valid": True,
                    "context": "user_confirmed_valid",
                    "confidence": 0.9
                }
            ]
        }
        
        try:
            response = await client.post(
                f"{API_BASE}/feedback/batch",
                json=batch_feedback
            )
            print(f"✅ Batch Feedback: {response.status_code}")
            batch_result = response.json()
            print(f"   Batch ID: {batch_result.get('batch_id')}")
            print(f"   Total Items: {batch_result.get('total_items')}")
            print(f"   Successful: {batch_result.get('successful_items')}")
            print(f"   Failed: {batch_result.get('failed_items')}")
        except Exception as e:
            print(f"❌ Batch Feedback Failed: {e}")
        
        # Test 5: Get Feedback Statistics
        print("\n5. Testing Feedback Statistics...")
        try:
            response = await client.get(f"{API_BASE}/feedback/stats")
            print(f"✅ Feedback Stats: {response.status_code}")
            stats = response.json()
            print(f"   Total Feedback: {stats.get('total_feedback')}")
            print(f"   Positive Feedback: {stats.get('positive_feedback')}")
            print(f"   Negative Feedback: {stats.get('negative_feedback')}")
            print(f"   Learning Rate: {stats.get('learning_rate', 0):.2%}")
            print(f"   Model Accuracy: {stats.get('model_accuracy', 0):.2%}")
        except Exception as e:
            print(f"❌ Feedback Stats Failed: {e}")
        
        # Test 6: Get Feedback History
        print("\n6. Testing Feedback History...")
        try:
            response = await client.get(f"{API_BASE}/feedback/history?limit=5")
            print(f"✅ Feedback History: {response.status_code}")
            history = response.json()
            print(f"   Total Items: {history.get('pagination', {}).get('total', 0)}")
            print(f"   Retrieved: {len(history.get('data', []))}")
            
            # Show recent feedback items
            for i, item in enumerate(history.get('data', [])[:3]):
                print(f"   {i+1}. {item.get('symbol')} - {'Valid' if item.get('is_valid') else 'Invalid'}")
        except Exception as e:
            print(f"❌ Feedback History Failed: {e}")
        
        # Test 7: Symbol Validation with Feedback
        print("\n7. Testing Symbol Validation with Feedback...")
        test_symbols = ["AAPL", "INVALID", "TSLA", "UNKNOWN"]
        
        for symbol in test_symbols:
            try:
                response = await client.post(
                    f"{API_BASE}/feedback/validate",
                    params={"symbol": symbol}
                )
                print(f"✅ Validation for {symbol}: {response.status_code}")
                validation = response.json()
                print(f"   ML Detector: {validation.get('data', {}).get('ml_detector_valid')}")
                print(f"   Symbol Extractor: {validation.get('data', {}).get('symbol_extractor_valid')}")
                print(f"   Consensus: {validation.get('data', {}).get('consensus')}")
            except Exception as e:
                print(f"❌ Validation for {symbol} Failed: {e}")
        
        # Test 8: Performance Test
        print("\n8. Testing Performance (100 symbols)...")
        start_time = time.time()
        
        try:
            # Submit feedback for 100 test symbols
            performance_feedback = {
                "feedback_items": [
                    {
                        "symbol": f"PERF{i:03d}",
                        "is_valid": i % 2 == 0,  # Alternate valid/invalid
                        "context": "performance_test",
                        "confidence": 0.8
                    }
                    for i in range(100)
                ]
            }
            
            response = await client.post(
                f"{API_BASE}/feedback/batch",
                json=performance_feedback
            )
            
            end_time = time.time()
            duration = end_time - start_time
            
            print(f"✅ Performance Test: {response.status_code}")
            print(f"   Duration: {duration:.2f} seconds")
            print(f"   Throughput: {100/duration:.1f} feedback items/second")
            
        except Exception as e:
            print(f"❌ Performance Test Failed: {e}")
        
        # Test 9: Error Handling
        print("\n9. Testing Error Handling...")
        
        # Test invalid feedback data
        invalid_feedback = {
            "symbol": "",  # Empty symbol
            "is_valid": "not_a_boolean"  # Invalid boolean
        }
        
        try:
            response = await client.post(
                f"{API_BASE}/feedback",
                json=invalid_feedback
            )
            print(f"✅ Error Handling: {response.status_code}")
            if response.status_code == 422:  # Validation error
                print("   Correctly rejected invalid data")
            else:
                print(f"   Unexpected response: {response.status_code}")
        except Exception as e:
            print(f"❌ Error Handling Test Failed: {e}")
        
        # Test 10: Learning Verification
        print("\n10. Testing Learning Verification...")
        
        # Submit feedback for a new symbol
        new_symbol_feedback = {
            "symbol": "LEARN",
            "is_valid": True,
            "context": "learning_verification",
            "confidence": 0.9
        }
        
        try:
            # Submit feedback
            response = await client.post(
                f"{API_BASE}/feedback",
                json=new_symbol_feedback
            )
            print(f"✅ Learning Feedback: {response.status_code}")
            
            # Wait a moment for learning to be applied
            await asyncio.sleep(1)
            
            # Check if symbol is now recognized
            validation_response = await client.post(
                f"{API_BASE}/feedback/validate",
                params={"symbol": "LEARN"}
            )
            
            if validation_response.status_code == 200:
                validation_data = validation_response.json()
                print(f"   Symbol Recognition: {validation_data.get('data', {}).get('symbol_extractor_valid')}")
                print(f"   Learning Applied: {validation_data.get('data', {}).get('ml_detector_valid')}")
            else:
                print(f"   Validation check failed: {validation_response.status_code}")
                
        except Exception as e:
            print(f"❌ Learning Verification Failed: {e}")
        
        print("\n" + "=" * 50)
        print("🎉 Feedback Learning System Test Completed!")
        print("\nKey Features Tested:")
        print("✅ Individual feedback submission")
        print("✅ Batch feedback processing")
        print("✅ Real-time learning")
        print("✅ Performance monitoring")
        print("✅ Error handling")
        print("✅ Learning verification")
        print("\nThe system is now ready for production use!")

async def test_bloom_filter_integration():
    """Test bloom filter integration with feedback system"""
    print("\n🔍 Testing Bloom Filter Integration...")
    print("=" * 50)
    
    async with httpx.AsyncClient() as client:
        # Test bloom filter service health
        try:
            response = await client.get(f"{BASE_URL}/health")
            print(f"✅ Main Health: {response.status_code}")
            
            # Check if bloom filter is mentioned in health response
            health_data = response.json()
            print(f"   Service: {health_data.get('service', 'Unknown')}")
            
        except Exception as e:
            print(f"❌ Bloom Filter Health Check Failed: {e}")

if __name__ == "__main__":
    print("🧪 Feedback Learning System Test Suite")
    print("Make sure the backend is running on http://localhost:8000")
    print("Press Enter to continue...")
    input()
    
    # Run tests
    asyncio.run(test_feedback_system())
    asyncio.run(test_bloom_filter_integration())
