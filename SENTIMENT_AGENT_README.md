# 🧠 Sentiment Agent - NLP-Powered Financial Sentiment Analysis

A production-ready, **ML-powered sentiment analysis system** that automatically polls financial news, generates FinBERT embeddings, detects sector-wise trends using TF-IDF and clustering, and exposes MCP-compliant endpoints.

## 🚀 Features

- **📰 Automated News Polling**: NewsAPI integration every 30 minutes with circuit breakers
- **🧠 FinBERT Integration**: State-of-the-art financial sentiment analysis and text embeddings
- **📊 Sector Trend Detection**: TF-IDF vectorization and K-means clustering for topic analysis
- **🏭 Intelligent Sector Classification**: Keyword-based sector detection for financial news
- **🔄 Real-time Processing**: Continuous news ingestion and sentiment analysis
- **🗄️ Vector Storage**: Weaviate integration for semantic search and storage
- **🛡️ Circuit Breakers**: Built-in failure protection and resilience
- **📡 MCP Compliance**: Model Context Protocol compliant API responses

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   📰 NewsAPI    │    │  🧠 Sentiment    │    │   🗄️ Weaviate   │
│   (30min poll)  │◄──►│     Agent        │◄──►│   Vector DB     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │  🔍 TF-IDF +     │
                       │  K-means Clustering│
                       └──────────────────┘
```

## 📊 Supported Sectors

| Sector | Keywords | Description |
|--------|----------|-------------|
| **Technology** | AI, software, chip, digital, tech, innovation | Software, AI, and digital transformation |
| **Healthcare** | pharma, biotech, medical, health, drug, treatment | Pharmaceuticals and medical technology |
| **Finance** | banking, fintech, investment, trading, crypto, blockchain | Banking, fintech, and investment services |
| **Energy** | oil, gas, renewable, solar, wind, fossil | Energy production and renewable resources |
| **Consumer** | retail, ecommerce, consumer, brand, shopping | Consumer goods and retail services |
| **Industrial** | manufacturing, automotive, aerospace, construction, machinery | Manufacturing and industrial operations |

## 📡 API Endpoints

### 1. **Sector Sentiment Analysis** (MCP Compliant)
```http
POST /sentiment
```

**Request Body**:
```json
{
  "sector": "technology",
  "hours": 24
}
```

**Response** (MCP Compliant):
```json
{
  "sector": "technology",
  "sentiment": 0.72,
  "trending_topics": ["AI", "chip shortage", "digital transformation"],
  "context": {
    "last_updated": "2024-01-15T14:30:00Z",
    "analysis_window_hours": 24,
    "article_count": 45
  }
}
```

### 2. **Overall Market Sentiment**
```http
GET /sentiment/market
```

**Response**:
```json
{
  "overall_sentiment": 0.45,
  "sector_breakdown": {
    "technology": {"sentiment": 0.72, "trending_topics": ["AI", "chip shortage"]},
    "finance": {"sentiment": 0.38, "trending_topics": ["crypto", "fintech"]}
  },
  "context": {
    "last_updated": "2024-01-15T14:30:00Z",
    "sectors_analyzed": 6
  }
}
```

### 3. **News Polling Service**
```http
POST /sentiment/poll/start    # Start automated polling
POST /sentiment/poll/stop     # Stop automated polling
GET /sentiment/poll/status    # Get polling status
POST /sentiment/poll/manual   # Trigger manual poll
```

### 4. **Available Sectors**
```http
GET /sentiment/sectors
```

### 5. **Health Check**
```http
GET /sentiment/health
```

## 🔧 Installation & Setup

### 1. **Install Dependencies**
```bash
pip install -r requirements.txt
```

### 2. **Environment Variables**
```bash
# Required for NewsAPI integration
NEWSAPI_KEY=your_newsapi_api_key

# Weaviate configuration
WEAVIATE_URL=your_weaviate_url
WEAVIATE_API_KEY=your_weaviate_api_key
```

### 3. **Start the Service**
```bash
# Start FastAPI server
uvicorn app.main:app --reload

# Or run the demo
python demo_sentiment_agent.py
```

## 🧪 Testing

### **Comprehensive Test Suite**
```bash
python test_sentiment_agent.py
```

**Test Coverage**:
- ✅ NewsAPI integration with circuit breakers
- ✅ FinBERT sentiment analysis and embeddings
- ✅ TF-IDF trending topic detection
- ✅ K-means clustering for topic analysis
- ✅ Sector detection and classification
- ✅ MCP compliance verification
- ✅ Automated polling service

### **Demo Script**
```bash
python demo_sentiment_agent.py
```

## 🔍 How It Works

### 1. **News Polling**
- **Automated**: Polls NewsAPI every 30 minutes for financial news
- **Circuit Breakers**: Built-in failure protection for API calls
- **Fallback Handling**: Graceful degradation on API failures

### 2. **Text Processing**
- **Content Extraction**: Combines title, description, and content
- **FinBERT Embeddings**: Generates 768-dimensional text vectors
- **Sentiment Analysis**: Positive/negative/neutral classification with confidence scores

### 3. **Sector Classification**
- **Keyword Matching**: Sector-specific keyword detection
- **Scoring System**: Weighted scoring for sector assignment
- **Fallback**: Defaults to 'general' sector if no match

### 4. **Trend Detection**
- **TF-IDF Vectorization**: Term frequency-inverse document frequency analysis
- **K-means Clustering**: 5-cluster topic grouping
- **Topic Extraction**: Top features from each cluster as trending topics

### 5. **Data Storage**
- **Weaviate Integration**: Vector database for semantic search
- **Metadata Storage**: Sector, sentiment, and processing timestamps
- **Real-time Updates**: Continuous data ingestion and analysis

## 🎯 Usage Examples

### **Basic Sentiment Analysis**
```python
from app.services.sentiment.sentiment_agent import SentimentAgent

# Initialize agent
agent = SentimentAgent()
await agent.setup()

# Get sector sentiment
sentiment_data = await agent.detect_sector_trends("technology", hours=24)
print(f"Technology sentiment: {sentiment_data['sentiment']}")
print(f"Trending topics: {sentiment_data['trending_topics']}")
```

### **Market Overview**
```python
# Get overall market sentiment
market_sentiment = await agent.get_overall_market_sentiment()
print(f"Overall market sentiment: {market_sentiment['overall_sentiment']}")

# Show sector breakdown
for sector, data in market_sentiment['sector_breakdown'].items():
    print(f"{sector}: {data['sentiment']:.3f}")
```

### **Automated Polling**
```python
# Start automated news polling
await agent.start_polling()

# Check status
print(f"Polling active: {agent.is_running}")
print(f"Last poll: {agent.last_poll_time}")

# Stop polling
await agent.stop_polling()
```

## 📈 Performance Metrics

- **News Polling**: 30-minute intervals with circuit breaker protection
- **Article Processing**: ~100ms per article with FinBERT
- **Sentiment Analysis**: Real-time scoring with confidence metrics
- **Trend Detection**: TF-IDF + clustering in < 500ms
- **Vector Storage**: Weaviate integration with sub-second queries
- **Concurrent Processing**: 100+ simultaneous sentiment analyses

## 🛡️ Resilience Features

### **Circuit Breakers**
- **Failure Threshold**: 3 consecutive failures
- **Recovery Timeout**: 5 minutes automatic recovery
- **Graceful Degradation**: Fallback responses on failures

### **Error Handling**
- **API Failures**: Automatic retry with exponential backoff
- **Processing Errors**: Individual article error isolation
- **Storage Failures**: Transaction rollback and recovery

### **Monitoring**
- **Real-time Metrics**: Polling status and performance tracking
- **Health Checks**: Comprehensive service health monitoring
- **Logging**: Detailed logging for debugging and monitoring

## 🔮 Advanced Features

### **Custom Sector Definitions**
```python
# Add custom sectors
agent.sector_keywords['cryptocurrency'] = [
    'bitcoin', 'ethereum', 'blockchain', 'defi', 'nft'
]
```

### **TF-IDF Customization**
```python
# Customize TF-IDF parameters
agent.tfidf_vectorizer = TfidfVectorizer(
    max_features=2000,
    ngram_range=(1, 3),
    stop_words='english'
)
```

### **Clustering Optimization**
```python
# Adjust clustering parameters
agent.kmeans = KMeans(
    n_clusters=10,
    random_state=42,
    n_init=20
)
```

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
- **OpenAPI Schema**: `http://localhost:8000/openapi.json`

## 🚀 Production Deployment

### **Environment Setup**
```bash
# Production environment variables
export NEWSAPI_KEY="your_production_key"
export WEAVIATE_URL="your_production_weaviate_url"
export WEAVIATE_API_KEY="your_production_api_key"
```

### **Service Management**
```bash
# Start as systemd service
sudo systemctl start sentiment-agent

# Monitor logs
sudo journalctl -u sentiment-agent -f

# Check status
sudo systemctl status sentiment-agent
```

### **Scaling Considerations**
- **Horizontal Scaling**: Multiple agent instances with load balancing
- **Database Scaling**: Weaviate cluster for high availability
- **Caching**: Redis for frequently accessed sentiment data
- **Monitoring**: Prometheus + Grafana for metrics and alerting

## 🔧 Troubleshooting

### **Common Issues**

1. **NewsAPI Rate Limits**
   - Check API key validity
   - Monitor rate limit usage
   - Implement exponential backoff

2. **FinBERT Model Loading**
   - Ensure sufficient memory (4GB+ recommended)
   - Check PyTorch installation
   - Verify model download permissions

3. **Weaviate Connection**
   - Verify connection URL and credentials
   - Check network connectivity
   - Monitor collection schema

### **Debug Mode**
```python
import logging
logging.basicConfig(level=logging.DEBUG)

# Enable detailed logging
logger.setLevel(logging.DEBUG)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For questions or issues:
1. Check the test output for debugging information
2. Review the NewsAPI configuration
3. Verify Weaviate connection settings
4. Check the logs for detailed error messages

---

**Built with ❤️ using FastAPI, FinBERT, scikit-learn, and Weaviate**
