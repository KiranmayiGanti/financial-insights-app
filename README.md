# Financial Insights Application

A comprehensive financial insights platform providing accessible, automated, and data-driven insights for retail investors.

## Core Intent
"To provide accessible, automated, and data-driven financial insights for retail investors, helping them make informed decisions with minimal cost and expertise."

## Architecture

### Backend
- **FastAPI**: High-performance Python web framework
- **Data Sources**: Tiingo, Polygon.io, MarketStack, Finnhub, and extensible API framework
- **AI Integration**: OpenAI GPT-3.5-turbo for intelligent financial analysis and insights
- **Databases**: 
  - **Neo4j Aura Cloud**: ✅ Cloud-hosted graph database for financial relationships and network analysis
  - **Qdrant Vector Database**: ❌ Cloud-hosted vector database for similarity search and AI-powered insights (API key authentication issue)
- **Task Queue**: Celery with Redis for background data processing
- **Authentication**: JWT-based security

### Frontend
- **React**: Modern, responsive web interface
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Real-time Updates**: WebSocket connections for live data

## Features

- **Market Data**: Real-time and historical financial data
- **Portfolio Analysis**: Risk assessment and performance tracking
- **AI Insights**: Machine learning-powered investment recommendations using OpenAI GPT-3.5-turbo
- **News & Sentiment**: Market sentiment analysis and news aggregation with AI-powered analysis
- **Screening Tools**: Advanced stock screening and filtering
- **Alerts**: Customizable price and news alerts
- **AI Financial Analysis**: Intelligent stock analysis and investment recommendations
- **Vector Search**: Semantic search capabilities for financial documents and insights (once Qdrant is connected)

## AI-Powered Features

### OpenAI GPT-3.5-turbo Integration
- **Financial Analysis**: AI-generated insights for individual stocks
- **Sentiment Analysis**: Market sentiment analysis from news articles
- **Investment Recommendations**: Personalized portfolio advice based on risk profile
- **Market Intelligence**: Advanced market analysis and trend identification

### Vector Database Features (Pending Qdrant Connection)
- **Semantic Search**: Find similar financial documents and insights
- **Document Storage**: Store and retrieve financial documents with vector embeddings
- **Market Insights**: Vector-based storage and retrieval of market analysis
- **Company Profiles**: Intelligent company information storage and search

### AI Endpoints
- `GET /api/v1/ai/financial-analysis/{symbol}` - AI-powered stock analysis
- `GET /api/v1/ai/sentiment-analysis/{symbol}` - News sentiment analysis
- `POST /api/v1/ai/investment-recommendations` - Portfolio recommendations
- `GET /api/v1/ai/test-connection` - Test OpenAI API connection
- `GET /api/v1/ai/models` - Available AI models and configuration

### Vector Search Endpoints (Pending Qdrant Connection)
- `GET /api/v1/vector/collections` - Get Qdrant collection information
- `GET /api/v1/vector/search/semantic` - Semantic search across documents
- `GET /api/v1/vector/search/insights/{symbol}` - Search insights by stock symbol
- `POST /api/v1/vector/store/document` - Store financial documents
- `POST /api/v1/vector/store/insight` - Store market insights
- `POST /api/v1/vector/store/company` - Store company profiles
- `GET /api/v1/vector/health` - Vector database health check

## Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- **Neo4j Aura Cloud** ✅ (configured and working)
- **Qdrant Vector Database** ❌ (configured but API key authentication failed)
- Redis Server
- OpenAI API Key (for AI features)

### Backend Setup
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp env.example .env
# Edit .env with your API keys and database credentials
# IMPORTANT: Add your OpenAI API key for AI features

# Test database connections
python test_neo4j_aura.py      # Test Neo4j Aura ✅
python test_qdrant.py          # Test Qdrant Vector DB ❌
python test_openai.py          # Test OpenAI API ⚠️

# Start the server
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Database Setup
1. **Neo4j Aura Cloud**: ✅ Already configured and working
   - Instance: `5260b19b.databases.neo4j.io`
   - Database: `neo4j`
   - Connection: Secure SSL connection
2. **Qdrant Vector Database**: ❌ Configured but authentication failed
   - URL: `https://f5008d37-64d4-4774-99b0-709c0984f36d.us-west-2-0.aws.cloud.qdrant.io`
   - Status: API key authentication failed (403 Forbidden)
   - Issue: API key may be expired, incorrect, or have insufficient permissions
3. **Redis**: Install Redis server for caching and task queue

## Environment Variables

Create a `.env` file with:
```
# Database - Neo4j Aura Cloud
NEO4J_URI=neo4j+s://5260b19b.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=iurWKN93jEQIOwhYwBe7zCzdo91-GekIpbPdK3p-Vrk
NEO4J_DATABASE=neo4j

# Database - Qdrant Vector Database (Cloud)
QDRANT_URL=https://f5008d37-64d4-4774-99b0-709c0984f36d.us-west-2-0.aws.cloud.qdrant.io
QDRANT_API_KEY=eyJhbGciOiJlUzI1NilsInR5cCl6lkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.jlti_9yDgCEacl89ubjU3BJCcw2mNKMciuQSEXJ-XQw

# API Keys
TIINGO_API_KEY=your_tiingo_key
POLYGON_API_KEY=your_polygon_key
MARKETSTACK_API_KEY=your_marketstack_key
FINNHUB_API_KEY=your_finnhub_key
OPENAI_API_KEY=your_openai_api_key

# Security
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Redis
REDIS_URL=redis://localhost:6379
```

## Testing

### Test Neo4j Aura Connection
```bash
# Test Neo4j Aura Cloud connection
python test_neo4j_aura.py
```

### Test Qdrant Vector Database
```bash
# Test Qdrant cloud connection
python test_qdrant.py

# Or test with curl
curl -X GET 'https://f5008d37-64d4-4774-99b0-709c0984f36d.us-west-2-0.aws.cloud.qdrant.io' \
     --header 'api-key: eyJhbGciOiJlUzI1NilsInR5cCl6lkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.jlti_9yDgCEacl89ubjU3BJCcw2mNKMciuQSEXJ-XQw'
```

### Test OpenAI Integration
```bash
# Test OpenAI functionality
python test_openai.py

# Or test the API endpoints
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:8000/api/v1/ai/test-connection
```

## Current Status

### ✅ Working Components:
- **Neo4j Aura Cloud**: Fully connected and operational
- **OpenAI Integration**: API connected (quota exceeded - billing issue)
- **Backend API**: All endpoints configured and ready
- **Frontend**: React application ready for development

### ❌ Needs Immediate Attention:
- **Qdrant Vector DB**: API key authentication failed (403 Forbidden)
  - URL: `https://f5008d37-64d4-4774-99b0-709c0984f36d.us-west-2-0.aws.cloud.qdrant.io`
  - API Key: `eyJhbGciOiJlUzI1NilsInR5cCl6lkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.jlti_9yDgCEacl89ubjU3BJCcw2mNKMciuQSEXJ-XQw`
  - Issue: Authentication failed - key may be expired or incorrect

### ⚠️ Needs Attention:
- **OpenAI Quota**: Billing/plan upgrade required for AI features

### 🔧 Next Steps:
1. **Resolve Qdrant API Key Issue**:
   - Check Qdrant cloud dashboard for new/valid API key
   - Verify instance status and permissions
   - Generate new API key if current one is expired
2. **Resolve OpenAI Quota**: Upgrade plan or wait for quota reset
3. **Start Application**: Begin development with working components

## Troubleshooting Qdrant Connection

### Current Error: 403 Forbidden
The Qdrant connection is failing with a 403 Forbidden error, which indicates:

1. **API Key Issues**:
   - Key may be expired
   - Key may have insufficient permissions
   - Key may be incorrect

2. **Instance Issues**:
   - Instance may be paused or stopped
   - Instance may have access restrictions
   - Instance may require different authentication method

### Solutions to Try:
1. **Generate New API Key**:
   - Visit your Qdrant cloud dashboard
   - Generate a fresh API key
   - Ensure the key has proper permissions

2. **Check Instance Status**:
   - Verify the instance is running
   - Check if there are any access restrictions
   - Ensure the instance is in the correct region

3. **Alternative Connection Methods**:
   - Try using the instance with port 6333
   - Check if there are specific connection requirements
   - Contact Qdrant support if issues persist

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details
