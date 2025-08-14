# Tiingo Data Source Integration

This document describes the integration of Tiingo as a data source for the Financial Insights API, including both REST API and WebSocket functionality.

## Overview

Tiingo provides comprehensive financial data including:
- Stock prices and historical data
- Company information
- News articles
- Cryptocurrency prices
- ETF information
- Real-time data via WebSocket

## Configuration

### API Key Setup

The Tiingo API key is already configured in the application:
- **API Key**: `60aac89f037a99e20fa1a49376118af387709ab3`
- **Base URL**: `https://api.tiingo.com`
- **WebSocket URL**: `wss://ws.tiingo.com`

### Environment Variables

```bash
TIINGO_API_KEY=60aac89f037a99e20fa1a49376118af387709ab3
TIINGO_BASE_URL=https://api.tiingo.com
```

## REST API Endpoints

### Stock Data

#### Get Current Stock Price
```http
GET /api/v1/tiingo/stock/{symbol}
```

**Example:**
```bash
curl "http://localhost:8000/api/v1/tiingo/stock/AAPL"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "symbol": "AAPL",
    "price": 150.25,
    "volume": 1234567,
    "date": "2024-01-15",
    "open": 149.50,
    "high": 151.00,
    "low": 148.75,
    "close": 150.25,
    "adjClose": 150.25,
    "adjHigh": 151.00,
    "adjLow": 148.75,
    "adjOpen": 149.50,
    "adjVolume": 1234567
  }
}
```

#### Get Historical Data
```http
GET /api/v1/tiingo/stock/{symbol}/historical?start_date={start_date}&end_date={end_date}&frequency={frequency}
```

**Parameters:**
- `start_date`: Start date in YYYY-MM-DD format
- `end_date`: End date in YYYY-MM-DD format
- `frequency`: Data frequency (daily, weekly, monthly) - defaults to "daily"

**Example:**
```bash
curl "http://localhost:8000/api/v1/tiingo/stock/AAPL/historical?start_date=2024-01-01&end_date=2024-01-15"
```

#### Get Company Information
```http
GET /api/v1/tiingo/stock/{symbol}/info
```

**Example:**
```bash
curl "http://localhost:8000/api/v1/tiingo/stock/AAPL/info"
```

> **Note**: News and Cryptocurrency endpoints have been removed as they require higher subscription tiers with Tiingo.

### ETF Data

#### Get ETF Information
```http
GET /api/v1/tiingo/etf/{symbol}
```

**Example:**
```bash
curl "http://localhost:8000/api/v1/tiingo/etf/SPY"
```

### Market Overview

#### Get Market Overview
```http
GET /api/v1/tiingo/market/overview
```

Returns data for popular stocks: AAPL, GOOGL, MSFT, AMZN, TSLA, SPY, QQQ

### Health Check

#### Service Health
```http
GET /api/v1/tiingo/health
```

Returns service status and API key configuration information.

## WebSocket Functionality

### Real-time Data Streaming

The Tiingo service includes WebSocket support for real-time data:

```python
from app.services.data_sources.tiingo_service import TiingoService

async def websocket_callback(data):
    """Handle real-time data updates"""
    print(f"Real-time update: {data}")

async def main():
    async with TiingoService() as tiingo:
        # Add callback for handling messages
        await tiingo.add_websocket_callback(websocket_callback)
        
        # Subscribe to stocks
        symbols = ["AAPL", "GOOGL", "MSFT"]
        await tiingo.subscribe_to_stocks(symbols)
        
        # Listen for messages
        await tiingo.listen_websocket()
```

### WebSocket Methods

- `connect_websocket()`: Establish WebSocket connection
- `subscribe_to_stocks(symbols)`: Subscribe to real-time stock data
- `add_websocket_callback(callback)`: Add message handler
- `listen_websocket()`: Listen for incoming messages
- `close_websocket()`: Close connection

## Python Service Usage

### Basic Usage

```python
from app.services.data_sources.tiingo_service import TiingoService

# Create service instance
tiingo = TiingoService()

# Get stock price
stock_data = await tiingo.get_stock_price("AAPL")

# Get historical data
historical_data = await tiingo.get_historical_data(
    "AAPL", 
    "2024-01-01", 
    "2024-01-15"
)

# Get company info
company_info = await tiingo.get_company_info("AAPL")

# Get news
news = await tiingo.get_news("AAPL", limit=5)
```

### Async Context Manager

```python
async with TiingoService() as tiingo:
    # Service automatically handles WebSocket cleanup
    data = await tiingo.get_stock_price("AAPL")
```

## Testing

### Run Test Script

```bash
python test_tiingo_service.py
```

The test script demonstrates:
- REST API functionality
- WebSocket connectivity
- Error handling
- Data validation

### API Testing

Test the endpoints using curl or your preferred HTTP client:

```bash
# Health check
curl "http://localhost:8000/api/v1/tiingo/health"

# Stock price
curl "http://localhost:8000/api/v1/tiingo/stock/AAPL"

# Market overview
curl "http://localhost:8000/api/v1/tiingo/market/overview"
```

## Error Handling

The service includes comprehensive error handling:

- **API Key Validation**: Checks if API key is configured
- **HTTP Status Codes**: Proper error responses for different scenarios
- **Exception Handling**: Graceful fallbacks for network issues
- **Logging**: Detailed logging for debugging

## Rate Limits

Tiingo has rate limits based on your subscription tier:
- **Free Tier**: Limited requests per day
- **Paid Tiers**: Higher rate limits

Monitor your usage through the Tiingo dashboard.

## Data Quality

- **Adjusted Data**: Includes both raw and adjusted prices
- **Volume Data**: Trading volume information
- **Historical Accuracy**: Reliable historical data
- **Real-time Updates**: WebSocket for live data

## Security

- **API Key Authentication**: Secure token-based authentication
- **HTTPS/WSS**: All connections use encrypted protocols
- **Environment Variables**: Sensitive data stored in environment

## Troubleshooting

### Common Issues

1. **API Key Not Configured**
   - Check environment variables
   - Verify API key validity

2. **Rate Limit Exceeded**
   - Check Tiingo dashboard for usage
   - Implement request throttling if needed

3. **WebSocket Connection Issues**
   - Verify network connectivity
   - Check firewall settings
   - Ensure API key has WebSocket permissions

### Debug Mode

Enable debug logging by setting:
```bash
LOG_LEVEL=DEBUG
```

## Next Steps

1. **Test Integration**: Run the test script to verify functionality
2. **API Endpoints**: Test all REST API endpoints
3. **WebSocket**: Implement real-time data streaming if needed
4. **Error Handling**: Customize error responses for your use case
5. **Rate Limiting**: Implement request throttling if required

## Support

For Tiingo API support:
- [Tiingo Documentation](https://www.tiingo.com/documentation/general/connecting)
- [API Reference](https://api.tiingo.com/)
- [WebSocket Guide](https://www.tiingo.com/documentation/websocket)

For application support, check the main project documentation.

---

## ⚠️ **Removed Endpoints**

The following endpoints have been removed due to subscription tier limitations:

- **News Articles** (`/stock/{symbol}/news`) - Requires higher subscription tier
- **Cryptocurrency** (`/crypto/{symbol}`) - Requires higher subscription tier

These endpoints may be re-enabled if you upgrade your Tiingo subscription to access news and crypto data.
