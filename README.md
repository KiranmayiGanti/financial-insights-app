# Financial Insights Application

A comprehensive financial insights platform providing accessible, automated, and data-driven insights for retail investors.

## Core Intent
"To provide accessible, automated, and data-driven financial insights for retail investors, helping them make informed decisions with minimal cost and expertise."

## Architecture

### Backend
- **FastAPI**: High-performance Python web framework
- **Data Sources**: Tiingo, Polygon.io, MarketStack, Finnhub, and extensible API framework
- **Databases**: 
  - Neo4j: Graph database for financial relationships and network analysis
  - Qdrant: Vector database for similarity search and AI-powered insights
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
- **AI Insights**: Machine learning-powered investment recommendations
- **News & Sentiment**: Market sentiment analysis and news aggregation
- **Screening Tools**: Advanced stock screening and filtering
- **Alerts**: Customizable price and news alerts

## Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- Neo4j Database
- Qdrant Vector Database
- Redis Server

### Backend Setup
```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys and database credentials

# Run migrations
alembic upgrade head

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
1. **Neo4j**: Install and configure Neo4j Desktop or Community Edition
2. **Qdrant**: Use Docker or install directly
3. **Redis**: Install Redis server for caching and task queue

## Environment Variables

Create a `.env` file with:
```
# Database
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password
QDRANT_HOST=localhost
QDRANT_PORT=6333

# API Keys
TIINGO_API_KEY=your_tiingo_key
POLYGON_API_KEY=your_polygon_key
MARKETSTACK_API_KEY=your_marketstack_key
FINNHUB_API_KEY=your_finnhub_key

# Security
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Redis
REDIS_URL=redis://localhost:6379
```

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
