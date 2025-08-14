# Weaviate Vector Database Integration

This document describes the integration of Weaviate as a vector database for the Financial Insights API, providing semantic search and vector storage capabilities.

## Overview

Weaviate is a modern, cloud-native vector database that provides:
- **Vector Search**: Semantic similarity search using embeddings
- **Schema Management**: Structured data storage with vector capabilities
- **Cloud Hosting**: Managed Weaviate Cloud Services (WCS)
- **Python SDK**: Native Python client with async support
- **Multiple Vectorizers**: Support for OpenAI, Cohere, HuggingFace, and more

## Configuration

### API Key Setup

The Weaviate API key is configured in the application:
- **API Key**: `ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw`
- **Base URL**: `https://87056395-7544-4eb2-a990-1856b080bec7.weaviate.network`

### Environment Variables

```bash
WEAVIATE_URL=https://87056395-7544-4eb2-a990-1856b080bec7.weaviate.network
WEAVIATE_API_KEY=ODg0eXRaWHpXbGFOSDRkVV8vUmRMcEdBMjJXcHBObk5vY0hCV1JtWkMydjFOWVRhWVdoU1pUZExXWnBEMEx6QTJOS2pHRjNCMnpQVjkyTWpBdw
```

## Collections

The integration creates three main collections:

### 1. FinancialDocument
Stores financial documents with vector embeddings:
- `content`: Document text content
- `document_type`: Type of document (earnings_report, filing, etc.)
- `symbols`: Related stock symbols
- `date`: Document date
- `source`: Document source
- `metadata`: Additional structured data

### 2. MarketInsight
Stores market insights and analysis:
- `title`: Insight title
- `content`: Insight content
- `insight_type`: Type of insight
- `symbols`: Related stock symbols
- `date`: Insight date
- `sentiment`: Sentiment analysis
- `metadata`: Additional data

### 3. CompanyProfile
Stores company information:
- `company_name`: Company name
- `symbol`: Stock symbol
- `description`: Company description
- `sector`: Business sector
- `industry`: Industry classification
- `metadata`: Additional company data

## API Endpoints

### Vector Search Endpoints

#### Get Collections Information
```http
GET /api/v1/vector/collections
```

Returns information about all Weaviate collections.

#### Semantic Search
```http
GET /api/v1/vector/search/semantic?query={query}&collection_name={collection}&limit={limit}&score_threshold={threshold}
```

**Parameters:**
- `query`: Search query text
- `collection_name`: Collection to search (default: FinancialDocument)
- `limit`: Maximum results (1-100, default: 10)
- `score_threshold`: Minimum similarity score (0.0-1.0, default: 0.7)

#### Search Insights by Symbol
```http
GET /api/v1/vector/search/insights/{symbol}?limit={limit}
```

**Parameters:**
- `symbol`: Stock symbol to search for
- `limit`: Maximum results (1-100, default: 10)

#### Store Financial Document
```http
POST /api/v1/vector/store/document
```

**Body:**
```json
{
  "content": "Document content text",
  "document_type": "earnings_report",
  "symbols": ["AAPL", "GOOGL"],
  "date": "2024-01-15",
  "source": "company_filing",
  "metadata": {"quarter": "Q4", "year": "2024"}
}
```

#### Store Market Insight
```http
POST /api/v1/vector/store/insight
```

**Body:**
```json
{
  "title": "Market Analysis Title",
  "content": "Insight content text",
  "insight_type": "technical_analysis",
  "symbols": ["AAPL"],
  "date": "2024-01-15",
  "sentiment": "positive",
  "metadata": {"confidence": 0.85}
}
```

#### Store Company Profile
```http
POST /api/v1/vector/store/company
```

**Body:**
```json
{
  "company_name": "Apple Inc.",
  "symbol": "AAPL",
  "description": "Technology company description",
  "sector": "Technology",
  "industry": "Consumer Electronics",
  "metadata": {"founded": "1976"}
}
```

#### Delete Document
```http
DELETE /api/v1/vector/delete/{collection_name}/{document_id}
```

#### Health Check
```http
GET /api/v1/vector/health
```

Returns vector database health status.

## Python Service Usage

### Basic Usage

```python
from app.services.vector.weaviate_service import WeaviateService

# Create service instance
weaviate = WeaviateService()

# Store a document
document_id = await weaviate.store_financial_document(
    content="Apple Inc. reported strong Q4 earnings",
    document_type="earnings_report",
    symbols=["AAPL"],
    date="2024-01-15"
)

# Perform semantic search
results = await weaviate.semantic_search(
    query_vector=[0.0] * 1536,  # Your embedding vector
    collection_name="FinancialDocument",
    limit=10
)

# Search by symbol
insights = await weaviate.search_insights_by_symbol("AAPL", limit=5)
```

### Async Context Manager

```python
async with WeaviateService() as weaviate:
    # Service automatically handles connection cleanup
    data = await weaviate.get_collection_info("FinancialDocument")
```

## Vector Embeddings

### Current Implementation

The current implementation uses dummy vectors (1536 dimensions) for testing. In production, you should:

1. **Integrate OpenAI Embeddings**:
```python
import openai

async def generate_embedding(text: str) -> List[float]:
    response = await openai.Embedding.acreate(
        input=text,
        model="text-embedding-ada-002"
    )
    return response.data[0].embedding
```

2. **Update Service Calls**:
```python
# Generate real embedding
embedding = await generate_embedding("Your search query")

# Use in search
results = await weaviate.semantic_search(
    query_vector=embedding,
    collection_name="FinancialDocument"
)
```

### Alternative Embedding Models

- **Cohere**: `text-embedding-v3`
- **HuggingFace**: Various transformer models
- **Local Models**: Sentence transformers, etc.

## Testing

### Run Test Script

```bash
python test_weaviate_service.py
```

**Note**: Update the `WEAVIATE_URL` in `app/core/config.py` with your actual cluster URL before testing.

### Manual Testing

Test endpoints using curl or your preferred HTTP client:

```bash
# Health check
curl "http://localhost:8000/api/v1/vector/health"

# Get collections
curl "http://localhost:8000/api/v1/vector/collections"

# Store document
curl -X POST "http://localhost:8000/api/v1/vector/store/document" \
  -H "Content-Type: application/json" \
  -d '{"content": "Test document", "document_type": "test"}'
```

## Setup Instructions

### 1. Update Configuration

Edit `app/core/config.py` and update:
```python
WEAVIATE_URL = "https://87056395-7544-4eb2-a990-1856b080bec7.weaviate.network"
```

### 2. Install Dependencies

```bash
pip install -U weaviate-client
```

### 3. Start Application

```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Verify Integration

- Check `/api/v1/vector/health` endpoint
- Test collection creation
- Verify document storage and retrieval

## Error Handling

The service includes comprehensive error handling:

- **Connection Errors**: Automatic retry and fallback
- **Collection Errors**: Graceful handling of missing collections
- **API Errors**: Proper HTTP status codes and error messages
- **Logging**: Detailed logging for debugging

## Performance Considerations

### Vector Search Optimization

- **HNSW Index**: Uses Hierarchical Navigable Small World for fast similarity search
- **Cosine Distance**: Optimized for semantic similarity
- **Batch Operations**: Support for bulk document operations
- **Caching**: Built-in caching for frequently accessed data

### Scaling

- **Cloud Hosting**: Automatic scaling with Weaviate Cloud Services
- **Sharding**: Horizontal scaling across multiple nodes
- **Replication**: High availability with data replication

## Security

- **API Key Authentication**: Secure token-based authentication
- **HTTPS**: All connections use encrypted protocols
- **Environment Variables**: Sensitive data stored securely
- **Access Control**: User-based access control via FastAPI

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Verify cluster URL is correct
   - Check API key validity
   - Ensure network connectivity

2. **Collection Creation Failed**
   - Check API key permissions
   - Verify cluster has available resources
   - Review collection schema

3. **Search Returns No Results**
   - Verify documents exist in collection
   - Check embedding vector dimensions
   - Adjust score threshold

### Debug Mode

Enable debug logging:
```bash
LOG_LEVEL=DEBUG
```

## Next Steps

1. **Update Cluster URL**: Set your actual Weaviate cluster URL
2. **Test Connection**: Verify API key and cluster connectivity
3. **Integrate Embeddings**: Connect OpenAI or other embedding service
4. **Load Data**: Populate collections with financial documents
5. **Optimize Queries**: Fine-tune search parameters and thresholds

## Support

For Weaviate support:
- [Weaviate Documentation](https://weaviate.io/developers/weaviate)
- [Python Client Guide](https://weaviate.io/developers/weaviate/client-libraries/python)
- [Weaviate Cloud Services](https://console.weaviate.cloud/)

For application support, check the main project documentation.
