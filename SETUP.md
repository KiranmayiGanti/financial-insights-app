# Financial Insights Application - Setup Guide

This guide will walk you through setting up the complete Financial Insights application with backend, frontend, and databases.

## Prerequisites

- **Python 3.9+** installed
- **Node.js 18+** installed
- **Docker** and **Docker Compose** installed
- **Git** installed

## Quick Start (Recommended)

### 1. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd Attempt2

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate
```

### 2. Start Databases with Docker

```bash
# Start all required databases
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 3. Run the Startup Script

```bash
# Make the script executable
chmod +x start.py

# Run the startup script
python start.py
```

The startup script will:
- ✅ Check dependencies
- ✅ Setup environment
- ✅ Install Python dependencies
- ✅ Install frontend dependencies
- ✅ Start backend server
- ✅ Start frontend server

## Manual Setup

If you prefer to set up manually or the startup script fails:

### 1. Backend Setup

```bash
# Activate virtual environment
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Install Python dependencies
pip install -r requirements.txt

# Copy environment template
cp env.example .env

# Edit .env file with your configuration
# (See Environment Configuration section below)

# Start backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Database Setup

#### Option A: Using Docker (Recommended)

```bash
# Start databases
docker-compose up -d

# Check status
docker-compose ps
```

#### Option B: Manual Installation

**Neo4j:**
1. Download Neo4j Desktop or Community Edition
2. Install and start Neo4j
3. Create a new database
4. Set password to "password" (or update .env file)

**Qdrant:**
1. Download Qdrant from https://qdrant.tech/
2. Install and start Qdrant
3. Default port is 6333

**Redis:**
1. Download Redis from https://redis.io/
2. Install and start Redis server
3. Default port is 6379

## Environment Configuration

Edit the `.env` file with your configuration:

```bash
# Database Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password  # Change this!

QDRANT_HOST=localhost
QDRANT_PORT=6333

# Redis Configuration
REDIS_URL=redis://localhost:6379

# API Keys (Get these from respective services)
TIINGO_API_KEY=your_tiingo_api_key
POLYGON_API_KEY=your_polygon_api_key
MARKETSTACK_API_KEY=your_marketstack_api_key
FINNHUB_API_KEY=your_finnhub_api_key

# Security
SECRET_KEY=your_secret_key_change_in_production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Application Settings
DEBUG=true
LOG_LEVEL=INFO
ALLOWED_HOSTS=["http://localhost:3000", "http://localhost:8000"]
```

## Getting API Keys

### 1. Tiingo
- Visit: https://api.tiingo.com/
- Sign up for a free account
- Get your API key from the dashboard

### 2. Polygon.io
- Visit: https://polygon.io/
- Sign up for a free account
- Get your API key from the dashboard

### 3. MarketStack
- Visit: https://marketstack.com/
- Sign up for a free account
- Get your API key from the dashboard

### 4. Finnhub
- Visit: https://finnhub.io/
- Sign up for a free account
- Get your API key from the dashboard

## Verifying Installation

### 1. Backend Health Check

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "financial-insights-api"
}
```

### 2. API Documentation

Open your browser and visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### 3. Frontend

Open your browser and visit:
- **Frontend**: http://localhost:3000

### 4. Database Connections

**Neo4j Browser**: http://localhost:7474
- Username: `neo4j`
- Password: `password` (or what you set)

**Qdrant Dashboard**: http://localhost:6333/dashboard

## Project Structure

```
Attempt2/
├── app/                    # Backend application
│   ├── api/               # API endpoints
│   ├── core/              # Core configuration
│   ├── crud/              # Database operations
│   ├── models/            # Data models
│   └── services/          # External service integrations
├── frontend/              # React frontend
│   ├── src/               # Source code
│   ├── package.json       # Frontend dependencies
│   └── tailwind.config.js # Styling configuration
├── venv/                  # Python virtual environment
├── requirements.txt       # Python dependencies
├── docker-compose.yml     # Database services
├── start.py              # Startup script
└── README.md             # Project documentation
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Check what's using the port
   lsof -i :8000  # or netstat -an | grep 8000
   
   # Kill the process or change port in .env
   ```

2. **Database Connection Failed**
   ```bash
   # Check if databases are running
   docker-compose ps
   
   # Restart databases
   docker-compose restart
   ```

3. **Frontend Build Errors**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Python Import Errors**
   ```bash
   # Ensure virtual environment is activated
   source venv/bin/activate
   
   # Reinstall dependencies
   pip install -r requirements.txt
   ```

### Logs

```bash
# Backend logs
tail -f app.log

# Docker logs
docker-compose logs -f

# Frontend logs (in browser console)
```

## Development

### Adding New Features

1. **Backend**: Add new endpoints in `app/api/v1/endpoints/`
2. **Frontend**: Add new components in `frontend/src/components/`
3. **Models**: Update data models in `app/models/`
4. **Services**: Add new data sources in `app/services/`

### Testing

```bash
# Backend tests
pytest

# Frontend tests
cd frontend
npm test
```

## Production Deployment

For production deployment:

1. Set `DEBUG=false` in `.env`
2. Use proper `SECRET_KEY`
3. Configure production databases
4. Set up reverse proxy (nginx)
5. Use production build of frontend
6. Set up SSL certificates
7. Configure monitoring and logging

## Support

If you encounter issues:

1. Check the logs
2. Verify all services are running
3. Check environment configuration
4. Ensure all dependencies are installed
5. Check database connections

## Next Steps

After successful setup:

1. **Explore the API**: Visit http://localhost:8000/docs
2. **Test the Frontend**: Visit http://localhost:3000
3. **Add API Keys**: Update `.env` with your financial data API keys
4. **Create Users**: Use the registration endpoint
5. **Explore Features**: Test stock data, portfolios, and insights

Happy coding! 🚀
