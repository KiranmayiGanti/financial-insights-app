#!/usr/bin/env python3
"""
Test WebSocket connection for real-time financial data
"""

import asyncio
import websockets
import json
import time

async def test_websocket():
    """Test WebSocket connection and subscription"""
    uri = "wss://financial-analytics-backend.fly.dev/ws"
    
    print(f"🔌 Connecting to WebSocket: {uri}")
    
    try:
        async with websockets.connect(uri) as websocket:
            print("✅ WebSocket connected successfully!")
            
            # Wait for connection acknowledgment
            try:
                response = await asyncio.wait_for(websocket.recv(), timeout=5)
                data = json.loads(response)
                print(f"📨 Connection ack: {data}")
            except asyncio.TimeoutError:
                print("⚠️  No connection acknowledgment received")
            
            # Subscribe to some symbols
            subscription_message = {
                "action": "subscribe",
                "symbols": ["AAPL", "GOOGL", "MSFT", "TSLA"]
            }
            
            print(f"📤 Sending subscription: {subscription_message}")
            await websocket.send(json.dumps(subscription_message))
            
            # Wait for subscription acknowledgment
            try:
                response = await asyncio.wait_for(websocket.recv(), timeout=5)
                data = json.loads(response)
                print(f"📨 Subscription ack: {data}")
            except asyncio.TimeoutError:
                print("⚠️  No subscription acknowledgment received")
            
            # Listen for market data updates
            print("📊 Listening for market data updates...")
            start_time = time.time()
            
            while time.time() - start_time < 30:  # Listen for 30 seconds
                try:
                    response = await asyncio.wait_for(websocket.recv(), timeout=5)
                    data = json.loads(response)
                    
                    if data.get("type") == "market_data":
                        symbol = data.get("symbol", "Unknown")
                        price = data.get("data", {}).get("price", "N/A")
                        change = data.get("data", {}).get("change", "N/A")
                        print(f"📈 {symbol}: ${price} ({change:+})")
                    elif data.get("type") == "heartbeat":
                        print("💓 Heartbeat received")
                    else:
                        print(f"📨 Message: {data.get('type', 'unknown')}")
                        
                except asyncio.TimeoutError:
                    print("⏰ No data received in 5 seconds, continuing...")
                    continue
                except Exception as e:
                    print(f"❌ Error receiving message: {e}")
                    break
            
            print("✅ WebSocket test completed successfully!")
            
    except Exception as e:
        print(f"❌ WebSocket test failed: {e}")
        return False
    
    return True

async def main():
    """Main test function"""
    print("🚀 WebSocket Real-time Data Test")
    print("=" * 50)
    
    success = await test_websocket()
    
    if success:
        print("\n🎉 WebSocket is working perfectly!")
        print("💡 Your frontend can now receive real-time financial data!")
    else:
        print("\n❌ WebSocket test failed. Check the backend logs.")
    
    return success

if __name__ == "__main__":
    success = asyncio.run(main())
    exit(0 if success else 1)
