#!/usr/bin/env python3
"""
Test script for Tiingo Service
Demonstrates both REST API and WebSocket functionality
"""

import asyncio
import json
from datetime import datetime, timedelta
from app.services.data_sources.tiingo_service import TiingoService

async def test_rest_api():
    """Test REST API endpoints"""
    print("=== Testing Tiingo REST API ===")
    
    tiingo = TiingoService()
    
    # Test stock price
    print("\n1. Getting stock price for AAPL...")
    stock_data = await tiingo.get_stock_price("AAPL")
    if stock_data:
        print(f"✅ Stock data: {json.dumps(stock_data, indent=2)}")
    else:
        print("❌ Failed to get stock data")
    
    # Test historical data
    print("\n2. Getting historical data for AAPL...")
    end_date = datetime.now().strftime("%Y-%m-%d")
    start_date = (datetime.now() - timedelta(days=7)).strftime("%Y-%m-%d")
    historical_data = await tiingo.get_historical_data("AAPL", start_date, end_date)
    if historical_data:
        print(f"✅ Historical data: {len(historical_data)} records")
        print(f"Latest: {json.dumps(historical_data[0], indent=2)}")
    else:
        print("❌ Failed to get historical data")
    
    # Test company info
    print("\n3. Getting company info for AAPL...")
    company_info = await tiingo.get_company_info("AAPL")
    if company_info:
        print(f"✅ Company info: {json.dumps(company_info, indent=2)}")
    else:
        print("❌ Failed to get company info")
    
    # Test ETF info
    print("\n4. Getting ETF info for SPY...")
    etf_info = await tiingo.get_etf_info("SPY")
    if etf_info:
        print(f"✅ ETF info: {json.dumps(etf_info, indent=2)}")
    else:
        print("❌ Failed to get ETF info")

async def websocket_callback(data):
    """Callback function for WebSocket messages"""
    print(f"📡 WebSocket message received: {json.dumps(data, indent=2)}")

async def test_websocket():
    """Test WebSocket functionality"""
    print("\n=== Testing Tiingo WebSocket ===")
    
    async with TiingoService() as tiingo:
        # Add callback
        await tiingo.add_websocket_callback(websocket_callback)
        
        # Subscribe to stocks
        symbols = ["AAPL", "GOOGL", "MSFT"]
        print(f"\n1. Subscribing to symbols: {symbols}")
        success = await tiingo.subscribe_to_stocks(symbols)
        if success:
            print("✅ Successfully subscribed to stocks")
        else:
            print("❌ Failed to subscribe to stocks")
            return
        
        # Listen for messages (with timeout)
        print("\n2. Listening for WebSocket messages (10 seconds)...")
        try:
            await asyncio.wait_for(tiingo.listen_websocket(), timeout=10.0)
        except asyncio.TimeoutError:
            print("⏰ WebSocket listening timeout reached")
        except Exception as e:
            print(f"❌ WebSocket error: {e}")

async def main():
    """Main test function"""
    print("🚀 Starting Tiingo Service Tests")
    print("=" * 50)
    
    try:
        # Test REST API
        await test_rest_api()
        
        # Test WebSocket (optional - can be commented out if WebSocket is not working)
        # await test_websocket()
        
        print("\n" + "=" * 50)
        print("✅ All tests completed!")
        
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
