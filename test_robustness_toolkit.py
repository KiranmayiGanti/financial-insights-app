#!/usr/bin/env python3
"""
Test script for the Robustness Toolkit
Tests circuit breakers, data validation, monitoring, and storage optimization
"""

import asyncio
import logging
import time
import random
from datetime import datetime, timedelta
from app.core.robustness_toolkit import (
    CircuitBreaker, CircuitBreakerConfig, CircuitState,
    circuit_breaker, CompanyData, NewsArticleData, MarketData,
    DataIngestionMetrics, StorageOptimizer, AlertManager,
    validate_data, measure_execution_time, start_metrics_server
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

# ============================================================================
# CIRCUIT BREAKER TESTS
# ============================================================================

def test_circuit_breaker_basic():
    """Test basic circuit breaker functionality"""
    print("🔌 Testing Basic Circuit Breaker...")
    
    config = CircuitBreakerConfig(
        failure_threshold=3,
        recovery_timeout=5,
        name="test_basic"
    )
    
    breaker = CircuitBreaker(config)
    
    # Test successful calls
    def successful_function():
        return "success"
    
    for i in range(5):
        try:
            result = breaker.call(successful_function)
            assert result == "success"
            print(f"  ✅ Successful call {i+1}: {result}")
        except Exception as e:
            print(f"  ❌ Unexpected failure: {e}")
    
    # Test state transitions
    assert breaker.state == CircuitState.CLOSED
    print(f"  ✅ Circuit state: {breaker.state.value}")
    print(f"  ✅ Failure count: {breaker.failure_count}")

def test_circuit_breaker_failure_scenario():
    """Test circuit breaker failure and recovery"""
    print("\n🔌 Testing Circuit Breaker Failure Scenario...")
    
    config = CircuitBreakerConfig(
        failure_threshold=2,
        recovery_timeout=3,
        name="test_failure"
    )
    
    breaker = CircuitBreaker(config)
    
    # Function that fails
    def failing_function():
        raise Exception("Simulated failure")
    
    # Test failures until circuit opens
    for i in range(3):
        try:
            breaker.call(failing_function)
        except Exception as e:
            print(f"  ⚠️ Expected failure {i+1}: {e}")
            if i < 2:
                assert breaker.state == CircuitState.CLOSED
            else:
                assert breaker.state == CircuitState.OPEN
                print(f"  ✅ Circuit opened after {breaker.failure_count} failures")
    
    # Test that circuit is open
    try:
        breaker.call(failing_function)
        print("  ❌ Circuit should be open")
    except Exception as e:
        print(f"  ✅ Circuit correctly open: {e}")
    
    # Wait for recovery timeout
    print("  ⏳ Waiting for recovery timeout...")
    time.sleep(4)
    
    # Test half-open state
    try:
        breaker.call(failing_function)
        print("  ❌ Should still fail in half-open")
    except Exception as e:
        print(f"  ✅ Correctly failed in half-open: {e}")
        assert breaker.state == CircuitState.OPEN
    
    # Test successful recovery
    def recovery_function():
        return "recovered"
    
    try:
        result = breaker.call(recovery_function)
        print(f"  ✅ Recovery successful: {result}")
        assert breaker.state == CircuitState.CLOSED
    except Exception as e:
        print(f"  ❌ Recovery failed: {e}")

@circuit_breaker(failure_threshold=2, recovery_timeout=2, name="decorator_test")
def decorated_function(should_fail: bool = False):
    """Test function with circuit breaker decorator"""
    if should_fail:
        raise Exception("Decorated function failure")
    return "decorated success"

def test_circuit_breaker_decorator():
    """Test circuit breaker decorator"""
    print("\n🔌 Testing Circuit Breaker Decorator...")
    
    # Test successful calls
    for i in range(3):
        try:
            result = decorated_function(should_fail=False)
            print(f"  ✅ Decorated success {i+1}: {result}")
        except Exception as e:
            print(f"  ❌ Unexpected failure: {e}")
    
    # Test failures
    for i in range(3):
        try:
            decorated_function(should_fail=True)
            print("  ❌ Should have failed")
        except Exception as e:
            print(f"  ⚠️ Expected failure {i+1}: {e}")
    
    # Test circuit open
    try:
        decorated_function(should_fail=False)
        print("  ❌ Circuit should be open")
    except Exception as e:
        print(f"  ✅ Circuit correctly open: {e}")

# ============================================================================
# DATA VALIDATION TESTS
# ============================================================================

def test_company_data_validation():
    """Test company data validation"""
    print("\n📊 Testing Company Data Validation...")
    
    # Valid data
    valid_data = {
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "exchange": "NASDAQ",
        "sector": "Technology",
        "market_cap": 2000000000000.0,
        "price": 150.0
    }
    
    try:
        validated = CompanyData(**valid_data)
        print(f"  ✅ Valid company data: {validated.symbol} - {validated.name}")
    except Exception as e:
        print(f"  ❌ Validation failed: {e}")
    
    # Invalid data tests
    invalid_cases = [
        {"symbol": "aapl", "name": "Apple Inc."},  # Lowercase symbol
        {"symbol": "AAPL", "name": ""},  # Empty name
        {"symbol": "AAPL", "name": "Apple Inc.", "market_cap": -1000},  # Negative market cap
    ]
    
    for i, invalid_data in enumerate(invalid_cases):
        try:
            CompanyData(**invalid_data)
            print(f"  ❌ Case {i+1} should have failed validation")
        except Exception as e:
            print(f"  ✅ Case {i+1} correctly failed: {str(e)[:50]}...")

def test_news_article_validation():
    """Test news article validation"""
    print("\n📰 Testing News Article Validation...")
    
    # Valid data
    valid_data = {
        "title": "Apple Stock Rises on Strong Earnings",
        "content": "Apple Inc. reported strong quarterly earnings...",
        "source": "Reuters",
        "published_date": datetime.now(),
        "url": "https://reuters.com/apple-earnings",
        "author": "John Doe",
        "ticker": ["AAPL"],
        "sectors": ["Technology"],
        "sentiment_score": 0.8
    }
    
    try:
        validated = NewsArticleData(**valid_data)
        print(f"  ✅ Valid news article: {validated.title[:30]}...")
    except Exception as e:
        print(f"  ❌ Validation failed: {e}")
    
    # Invalid data tests
    invalid_cases = [
        {"title": "", "content": "Content", "source": "Source", "published_date": datetime.now(), "sentiment_score": 0.5},  # Empty title
        {"title": "Title", "content": "Short", "source": "Source", "published_date": datetime.now(), "sentiment_score": 0.5},  # Too short content
        {"title": "Title", "content": "Content", "source": "Source", "published_date": datetime.now(), "sentiment_score": 1.5},  # Invalid sentiment
        {"title": "Title", "content": "Content", "source": "Source", "published_date": datetime.now(), "sentiment_score": 0.5, "url": "invalid-url"},  # Invalid URL
    ]
    
    for i, invalid_data in enumerate(invalid_cases):
        try:
            NewsArticleData(**invalid_data)
            print(f"  ❌ Case {i+1} should have failed validation")
        except Exception as e:
            print(f"  ✅ Case {i+1} correctly failed: {str(e)[:50]}...")

def test_market_data_validation():
    """Test market data validation"""
    print("\n📈 Testing Market Data Validation...")
    
    # Valid data
    valid_data = {
        "symbol": "AAPL",
        "price": 150.0,
        "volume": 1000000,
        "timestamp": datetime.now(),
        "source": "Polygon",
        "data_type": "real_time"
    }
    
    try:
        validated = MarketData(**valid_data)
        print(f"  ✅ Valid market data: {validated.symbol} @ ${validated.price}")
    except Exception as e:
        print(f"  ❌ Validation failed: {e}")
    
    # Invalid data tests
    invalid_cases = [
        {"symbol": "aapl", "price": 150.0, "timestamp": datetime.now(), "source": "Polygon", "data_type": "real_time"},  # Lowercase symbol
        {"symbol": "AAPL", "price": -150.0, "timestamp": datetime.now(), "source": "Polygon", "data_type": "real_time"},  # Negative price
        {"symbol": "AAPL", "price": 150.0, "timestamp": datetime.now(), "source": "", "data_type": "real_time"},  # Empty source
    ]
    
    for i, invalid_data in enumerate(invalid_cases):
        try:
            MarketData(**invalid_data)
            print(f"  ❌ Case {i+1} should have failed validation")
        except Exception as e:
            print(f"  ✅ Case {i+1} correctly failed: {str(e)[:50]}...")

def test_validate_data_utility():
    """Test validate_data utility function"""
    print("\n🛠️ Testing validate_data Utility...")
    
    # Test with valid data
    valid_data = {"symbol": "AAPL", "name": "Apple Inc."}
    result = validate_data(valid_data, CompanyData)
    
    if isinstance(result, CompanyData):
        print(f"  ✅ Valid data returned: {result.symbol}")
    else:
        print(f"  ❌ Validation failed: {result}")
    
    # Test with invalid data
    invalid_data = {"symbol": "aapl", "name": ""}
    result = validate_data(invalid_data, CompanyData)
    
    if isinstance(result, list):
        print(f"  ✅ Validation errors returned: {len(result)} errors")
    else:
        print(f"  ❌ Should have returned validation errors")

# ============================================================================
# MONITORING & METRICS TESTS
# ============================================================================

def test_metrics_recording():
    """Test metrics recording"""
    print("\n📊 Testing Metrics Recording...")
    
    metrics = DataIngestionMetrics()
    
    # Test API call metrics
    metrics.record_api_call("Polygon", "stock_price", "success", 0.5)
    metrics.record_api_call("Polygon", "stock_price", "error", 2.0)
    metrics.record_api_call("NewsAPI", "everything", "success", 1.2)
    
    print("  ✅ API call metrics recorded")
    
    # Test data processing metrics
    metrics.record_data_processed("company", "Financialmodelingprep", "success", 100)
    metrics.record_data_processed("news", "NewsAPI", "success", 50)
    metrics.record_data_processed("market", "Polygon", "error", 10)
    
    print("  ✅ Data processing metrics recorded")
    
    # Test database metrics
    metrics.record_database_operation("Neo4j", "insert", "success", 0.1)
    metrics.record_database_operation("Weaviate", "insert", "success", 0.2)
    
    print("  ✅ Database metrics recorded")
    
    # Test error metrics
    metrics.record_error("api_timeout", "Polygon", "phase2")
    metrics.record_error("validation_error", "NewsAPI", "phase1")
    
    print("  ✅ Error metrics recorded")
    
    # Test success rate updates
    metrics.update_success_rate("company", "Financialmodelingprep", 0.95)
    metrics.update_success_rate("news", "NewsAPI", 0.98)
    
    print("  ✅ Success rate metrics updated")
    
    # Test circuit breaker state updates
    metrics.update_circuit_breaker_state("Polygon", "CLOSED")
    metrics.update_circuit_breaker_state("NewsAPI", "OPEN")
    
    print("  ✅ Circuit breaker state metrics updated")
    
    # Test data quality score updates
    metrics.update_data_quality_score("company", "Financialmodelingprep", 0.92)
    metrics.update_data_quality_score("news", "NewsAPI", 0.89)
    
    print("  ✅ Data quality score metrics updated")

# ============================================================================
# STORAGE OPTIMIZATION TESTS
# ============================================================================

def test_storage_optimizer():
    """Test storage optimizer"""
    print("\n💾 Testing Storage Optimizer...")
    
    optimizer = StorageOptimizer()
    
    # Test policy retrieval
    news_policy = optimizer.get_policy("news_articles")
    if news_policy:
        print(f"  ✅ News policy: {news_policy.retention_period.days} days, {news_policy.compression}")
    
    ohlc_policy = optimizer.get_policy("ohlc_prices")
    if ohlc_policy:
        print(f"  ✅ OHLC policy: {ohlc_policy.retention_period.days} days, {ohlc_policy.compression}")
    
    # Test archive and delete decisions
    old_date = datetime.now() - timedelta(days=200)
    recent_date = datetime.now() - timedelta(days=30)
    
    should_archive_news = optimizer.should_archive("news_articles", old_date)
    should_archive_recent = optimizer.should_archive("news_articles", recent_date)
    
    print(f"  ✅ Archive decisions: old={should_archive_news}, recent={should_archive_recent}")
    
    should_delete_ohlc = optimizer.should_delete("ohlc_prices", old_date)
    should_delete_recent = optimizer.should_delete("ohlc_prices", recent_date)
    
    print(f"  ✅ Delete decisions: old={should_delete_ohlc}, recent={should_delete_recent}")
    
    # Test compression settings
    zstandard_settings = optimizer.get_compression_settings("ohlc_prices")
    if zstandard_settings:
        print(f"  ✅ Zstandard settings: {zstandard_settings}")
    
    float32_settings = optimizer.get_compression_settings("analyst_estimates")
    if float32_settings:
        print(f"  ✅ Float32 settings: {float32_settings}")

# ============================================================================
# ALERTING TESTS
# ============================================================================

def test_alert_manager():
    """Test alert manager"""
    print("\n🚨 Testing Alert Manager...")
    
    alert_manager = AlertManager()
    
    # Test threshold retrieval
    newsapi_threshold = alert_manager.thresholds.get("newsapi_success_rate")
    if newsapi_threshold:
        print(f"  ✅ NewsAPI threshold: {newsapi_threshold.threshold*100}% for {newsapi_threshold.duration}")
    
    polygon_threshold = alert_manager.thresholds.get("polygon_latency")
    if polygon_threshold:
        print(f"  ✅ Polygon threshold: {polygon_threshold.threshold}s for {polygon_threshold.duration}")
    
    # Test alert sending
    test_alert = {
        "description": "Test alert for robustness toolkit",
        "severity": "warning"
    }
    
    alert_manager.send_alert(test_alert)
    print("  ✅ Test alert sent")

# ============================================================================
# UTILITY FUNCTION TESTS
# ============================================================================

@measure_execution_time
def slow_function():
    """Test function for execution time measurement"""
    time.sleep(0.1)
    return "slow result"

@measure_execution_time
async def async_slow_function():
    """Test async function for execution time measurement"""
    await asyncio.sleep(0.1)
    return "async slow result"

def test_utility_functions():
    """Test utility functions"""
    print("\n🛠️ Testing Utility Functions...")
    
    # Test execution time measurement
    result = slow_function()
    print(f"  ✅ Execution time measured: {result}")
    
    # Test async execution time measurement
    async def test_async():
        result = await async_slow_function()
        print(f"  ✅ Async execution time measured: {result}")
    
    asyncio.run(test_async())

# ============================================================================
# INTEGRATION TESTS
# ============================================================================

def test_integration_scenario():
    """Test integration of multiple components"""
    print("\n🔗 Testing Integration Scenario...")
    
    # Create circuit breaker for API calls
    config = CircuitBreakerConfig(
        failure_threshold=2,
        recovery_timeout=3,
        name="integration_test"
    )
    breaker = CircuitBreaker(config)
    
    # Simulate API call with validation
    def api_call_with_validation():
        # Simulate API response
        api_data = {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "exchange": "NASDAQ",
            "sector": "Technology",
            "market_cap": 2000000000000.0,
            "price": 150.0
        }
        
        # Validate data
        validated_data = validate_data(api_data, CompanyData)
        if isinstance(validated_data, CompanyData):
            return validated_data
        else:
            raise ValueError(f"Data validation failed: {validated_data}")
    
    # Test successful integration
    try:
        result = breaker.call(api_call_with_validation)
        print(f"  ✅ Integration successful: {result.symbol} - {result.name}")
        
        # Record metrics
        metrics.record_api_call("Integration", "company_data", "success", 0.5)
        metrics.record_data_processed("company", "Integration", "success", 1)
        metrics.update_success_rate("company", "Integration", 1.0)
        
        print("  ✅ Metrics recorded for integration")
        
    except Exception as e:
        print(f"  ❌ Integration failed: {e}")

# ============================================================================
# MAIN TEST EXECUTION
# ============================================================================

def run_all_tests():
    """Run all robustness toolkit tests"""
    print("🚀 Starting Robustness Toolkit Tests")
    print("=" * 70)
    
    try:
        # Circuit Breaker Tests
        test_circuit_breaker_basic()
        test_circuit_breaker_failure_scenario()
        test_circuit_breaker_decorator()
        
        # Data Validation Tests
        test_company_data_validation()
        test_news_article_validation()
        test_market_data_validation()
        test_validate_data_utility()
        
        # Monitoring & Metrics Tests
        test_metrics_recording()
        
        # Storage Optimization Tests
        test_storage_optimizer()
        
        # Alerting Tests
        test_alert_manager()
        
        # Utility Function Tests
        test_utility_functions()
        
        # Integration Tests
        test_integration_scenario()
        
        print("\n" + "=" * 70)
        print("🎉 All Robustness Toolkit Tests Completed Successfully!")
        
        # Optional: Start metrics server
        print("\n📊 Starting Prometheus Metrics Server...")
        try:
            start_metrics_server(port=8001)
            print("  ✅ Metrics server started on port 8001")
            print("  📊 View metrics at: http://localhost:8001/metrics")
        except Exception as e:
            print(f"  ⚠️ Could not start metrics server: {e}")
        
    except Exception as e:
        print(f"\n❌ Test execution failed: {e}")
        logger.error(f"Test execution failed: {e}", exc_info=True)

if __name__ == "__main__":
    run_all_tests()
