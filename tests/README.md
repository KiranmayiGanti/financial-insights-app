# 🧪 Financial Data Platform - Testing Framework

Comprehensive testing framework covering **Unit Testing**, **Integration Testing**, and **End-to-End Testing** for production-ready financial data analysis.

## 🎯 **Testing Strategy Overview**

### **1. Unit Testing (Agent-Level Validation)**
- **Focus**: Isolate each agent's functionality
- **Tools**: pytest, unittest.mock
- **Coverage**: Individual agent methods, error handling, fallbacks

### **2. Integration Testing (MCP Contracts)**
- **Focus**: Verify inter-agent communication
- **Tools**: Test containers, contract tests
- **Coverage**: MCP response structure, data flow between agents

### **3. End-to-End Testing (Full Workflow)**
- **Focus**: Real-world scenarios with live dependencies
- **Tools**: Docker Compose, pytest
- **Coverage**: Complete data flow, performance benchmarks, error recovery

## 🚀 **Quick Start**

### **Install Dependencies**
```bash
pip install pytest pytest-asyncio pytest-cov pytest-mock pytest-xdist
pip install coverage black flake8 mypy
```

### **Run All Tests**
```bash
python run_tests.py
```

### **Run Specific Test Levels**
```bash
# Unit tests only
python run_tests.py --level unit

# Integration tests only
python run_tests.py --level integration

# End-to-end tests only
python run_tests.py --level e2e

# MCP contract tests
python run_tests.py --mcp

# Specific agent tests
python run_tests.py --agent chatbot
python run_tests.py --agent sentiment
python run_tests.py --agent portfolio
python run_tests.py --agent orchestrator
```

### **Run with Coverage**
```bash
python run_tests.py --coverage
```

### **Run in Docker**
```bash
python run_tests.py --docker
```

## 📁 **Test Structure**

```
tests/
├── __init__.py                 # Test module initialization
├── unit/                       # Unit tests (isolated functionality)
│   ├── test_chatbot_agent.py  # Chatbot agent unit tests
│   ├── test_sentiment_agent.py # Sentiment agent unit tests
│   ├── test_portfolio_agent.py # Portfolio agent unit tests
│   └── test_orchestrator_agent.py # Orchestrator unit tests
├── integration/                # Integration tests (inter-agent communication)
│   └── test_mcp_contracts.py  # MCP contract validation
├── e2e/                       # End-to-end tests (full workflow)
│   └── test_full_nvidia_analysis.py # Complete NVIDIA analysis
└── README.md                  # This file
```

## 🔍 **Key Test Assertions**

### **Agent-Level Validations**

| Agent | Key Verifications |
|-------|------------------|
| **Chatbot** | - LLM responses contain required disclaimers<br>- Market data integrated correctly<br>- Error handling and fallbacks |
| **Sentiment** | - Scores normalized (0 to 1)<br>- Fallback to cached works<br>- MCP contract compliance |
| **Portfolio** | - Allocations sum to 100%<br>- Sharpe ratio calculated correctly<br>- Risk profile constraints enforced |
| **Orchestrator** | - Merges responses per MCP spec<br>- Circuit breakers trigger appropriately<br>- Error recovery and graceful degradation |

### **MCP Contract Validation**
- **Response Structure**: All required fields present
- **Data Types**: Correct field types (string, numeric, list, dict)
- **Field Validation**: Valid ranges, required relationships
- **Error Handling**: Graceful degradation with fallbacks

### **Performance Benchmarks**
- **Execution Time**: < 30s for full analysis
- **Processing Time**: < 25s for orchestration
- **Agent Timeouts**: Individual agent time budgets enforced
- **Cache Performance**: TTL and LRU eviction working

## 🐳 **Docker Testing Environment**

### **Start Test Environment**
```bash
docker-compose -f docker-compose.test.yml up -d
```

### **Run Tests in Docker**
```bash
docker-compose -f docker-compose.test.yml run test-runner
```

### **Test Services**
- **Neo4j Test**: Port 7688 (Bolt), 7475 (HTTP)
- **Weaviate Test**: Port 8081
- **Redis Test**: Port 6380
- **PostgreSQL Test**: Port 5433

## 📊 **Coverage and Reporting**

### **Coverage Reports**
- **Terminal**: `--cov-report=term-missing`
- **HTML**: `--cov-report=html:coverage/`
- **XML**: `--cov-report=xml:coverage/coverage.xml`

### **Test Reports**
- **JUnit XML**: `--junitxml=test-results/junit.xml`
- **HTML**: `--html=test-results/report.html`
- **Self-contained**: `--self-contained-html`

### **Coverage Configuration**
- **Source**: `app/` directory
- **Exclude**: Tests, venv, migrations, cache files
- **Minimum**: 80% line coverage target

## 🧪 **Test Categories and Markers**

### **Test Markers**
```python
@pytest.mark.unit          # Unit tests
@pytest.mark.integration   # Integration tests
@pytest.mark.e2e          # End-to-end tests
@pytest.mark.slow         # Slow running tests
@pytest.mark.performance  # Performance benchmarks
@pytest.mark.error_recovery # Error recovery tests
@pytest.mark.mcp          # MCP contract validation
```

### **Agent-Specific Markers**
```python
@pytest.mark.chatbot      # Chatbot agent tests
@pytest.mark.sentiment    # Sentiment agent tests
@pytest.mark.portfolio    # Portfolio agent tests
@pytest.mark.orchestrator # Orchestrator tests
@pytest.mark.cache        # Cache agent tests
```

## 🔧 **Test Configuration**

### **pytest.ini**
- Test discovery patterns
- Markers definition
- Warning filters
- Coverage configuration
- Timeout settings

### **.coveragerc**
- Source directories
- Exclude patterns
- Report configuration

### **Environment Variables**
```bash
# Test Database Connections
NEO4J_TEST_URI=bolt://localhost:7688
WEAVIATE_TEST_URL=http://localhost:8081
REDIS_TEST_HOST=localhost
REDIS_TEST_PORT=6380

# Test Configuration
TEST_ENVIRONMENT=docker
PYTHONPATH=/app
```

## 🚨 **Error Recovery Testing**

### **Circuit Breaker Tests**
- Agent failure simulation
- Fallback strategy validation
- Graceful degradation verification
- SRE alerting tests

### **Fallback Mechanisms**
- Cached data retrieval
- Basic template responses
- Sector average sentiment
- Default user profiles
- Basic portfolio allocations

## 📈 **Performance Testing**

### **Benchmarks**
- **Full Analysis**: < 30s total time
- **Agent Execution**: < 25s processing time
- **Cache Performance**: < 100ms cache hits
- **Database Queries**: < 5s per query

### **Load Testing**
- Multiple concurrent requests
- Memory usage monitoring
- Connection pool validation
- Timeout handling

## 🧹 **Test Data Management**

### **Test Data Seeding**
- Neo4j: Company nodes, sectors, relationships
- Weaviate: News articles, company profiles
- Redis: Cache data, TTL validation
- Mock APIs: Market data, sentiment scores

### **Cleanup Procedures**
- Database cleanup after tests
- Collection deletion
- Cache flushing
- Resource cleanup

## 🔍 **Debugging Tests**

### **Verbose Output**
```bash
python -m pytest tests/ -v -s --tb=long
```

### **Debug Specific Test**
```bash
python -m pytest tests/unit/test_chatbot_agent.py::TestChatbotAgent::test_chatbot_handles_basic_questions -v -s
```

### **Coverage Debug**
```bash
python -m pytest tests/ --cov=app --cov-report=term-missing --cov-report=html
```

## 📋 **Test Checklist**

### **Before Running Tests**
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Test databases running (Neo4j, Weaviate, Redis)
- [ ] Environment variables set
- [ ] Test data seeded

### **After Running Tests**
- [ ] All tests pass
- [ ] Coverage reports generated
- [ ] Test results saved
- [ ] Resources cleaned up

## 🎯 **Best Practices**

### **Test Design**
- **Isolation**: Each test independent
- **Mocking**: External dependencies mocked
- **Fixtures**: Reusable test data
- **Assertions**: Clear, specific assertions

### **Test Maintenance**
- **Regular Updates**: Keep tests current with code
- **Refactoring**: Update tests when code changes
- **Documentation**: Clear test descriptions
- **Coverage**: Maintain high coverage levels

## 🚀 **Continuous Integration**

### **CI/CD Pipeline**
```yaml
# Example GitHub Actions
- name: Run Tests
  run: |
    python run_tests.py --coverage
    python -m coverage report --fail-under=80
```

### **Quality Gates**
- **Test Coverage**: Minimum 80%
- **Test Results**: All tests must pass
- **Performance**: Within benchmark thresholds
- **Security**: No critical vulnerabilities

## 📚 **Additional Resources**

### **Documentation**
- [pytest Documentation](https://docs.pytest.org/)
- [pytest-asyncio](https://pytest-asyncio.readthedocs.io/)
- [Coverage.py](https://coverage.readthedocs.io/)

### **Testing Patterns**
- [Test-Driven Development](https://en.wikipedia.org/wiki/Test-driven_development)
- [Behavior-Driven Development](https://en.wikipedia.org/wiki/Behavior-driven_development)
- [Integration Testing](https://en.wikipedia.org/wiki/Integration_testing)

---

**🎉 Ready to test your Financial Data Platform!**

Run `python run_tests.py --help` for all available options.
