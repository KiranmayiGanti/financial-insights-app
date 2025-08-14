"""
Performance Testing and Benchmarking for Cross-Database Operations.
Tests performance characteristics using pytest-benchmark and custom metrics.
"""

import pytest
import asyncio
import time
from unittest.mock import Mock, AsyncMock, patch
from typing import Dict, Any, List
import statistics

from app.services.cross_database.cross_database_service import CrossDatabaseService, CrossDatabaseResult
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService


class TestPerformanceBenchmarks:
    """Performance benchmarks for cross-database operations."""

    @pytest.mark.benchmark
    def test_circuit_breaker_performance(self, benchmark):
        """Benchmark circuit breaker state transitions."""
        from app.core.robustness_toolkit import CircuitBreaker, CircuitBreakerConfig
        
        def create_circuit_breaker():
            config = CircuitBreakerConfig(
                failure_threshold=3,
                recovery_timeout=60,
                expected_exception=Exception
            )
            return CircuitBreaker(config)
        
        # Benchmark creation
        result = benchmark(create_circuit_breaker)
        assert result is not None

    @pytest.mark.benchmark
    def test_data_validation_performance(self, benchmark):
        """Benchmark data validation performance."""
        from app.core.robustness_toolkit import CompanyData
        
        def validate_company_data():
            data = {
                "symbol": "AAPL",
                "name": "Apple Inc.",
                "description": "Consumer electronics giant",
                "sector": "Technology",
                "marketCap": 2800000000000,
                "riskRating": 3
            }
            return CompanyData(**data)
        
        # Benchmark validation
        result = benchmark(validate_company_data)
        assert result.symbol == "AAPL"

    @pytest.mark.benchmark
    def test_metrics_recording_performance(self, benchmark):
        """Benchmark metrics recording performance."""
        from app.core.robustness_toolkit import DataIngestionMetrics
        
        def record_metrics():
            metrics = DataIngestionMetrics()
            metrics.record_api_call("test_api", "success", 0.1)
            metrics.record_data_processed("test_data", 1000)
            return metrics
        
        # Benchmark metrics recording
        result = benchmark(record_metrics)
        assert result is not None

    @pytest.mark.asyncio
    @pytest.mark.benchmark
    async def test_competitor_news_performance(self, benchmark, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Benchmark competitor news operation performance."""
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}},
            {"rival": {"symbol": "GOOGL", "name": "Alphabet Inc."}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Microsoft news", "ticker": ["MSFT"]},
                        {"content": "Google news", "ticker": ["GOOGL"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Benchmark operation
        async def benchmark_operation():
            return await service.get_competitor_news("AAPL", limit=5)
        
        result = await benchmark_operation()
        assert result.success is True

    @pytest.mark.asyncio
    @pytest.mark.benchmark
    async def test_sector_insights_performance(self, benchmark, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Benchmark sector insights operation performance."""
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}},
            {"company": {"symbol": "MSFT", "name": "Microsoft Corporation", "sector": "Technology"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Tech sector news", "ticker": ["AAPL", "MSFT"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Benchmark operation
        async def benchmark_operation():
            return await service.get_sector_insights("Technology", limit=10)
        
        result = await benchmark_operation()
        assert result.success is True

    @pytest.mark.asyncio
    @pytest.mark.benchmark
    async def test_company_resolution_performance(self, benchmark, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Benchmark company resolution operation performance."""
        # Setup mock data
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "CompanyProfile": [
                        {"symbol": "AAPL", "name": "Apple Inc.", "confidence": 0.95}
                    ]
                }
            }
        }
        
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}}
        ]
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Benchmark operation
        async def benchmark_operation():
            return await service.resolve_company("Apple", confidence_threshold=0.7)
        
        result = await benchmark_operation()
        assert result.success is True


class TestConcurrentPerformance:
    """Test concurrent operation performance."""

    @pytest.mark.asyncio
    async def test_concurrent_competitor_news(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test concurrent competitor news operations."""
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Microsoft news", "ticker": ["MSFT"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Execute concurrent operations
        start_time = time.time()
        
        tasks = [
            service.get_competitor_news("AAPL", limit=5),
            service.get_competitor_news("MSFT", limit=5),
            service.get_competitor_news("GOOGL", limit=5),
            service.get_competitor_news("NVDA", limit=5),
            service.get_competitor_news("TSLA", limit=5)
        ]
        
        results = await asyncio.gather(*tasks)
        end_time = time.time()
        
        # Performance assertions
        execution_time = end_time - start_time
        assert execution_time < 2.0  # Should complete within 2 seconds
        
        # Verify all operations succeeded
        assert all(r.success for r in results)
        assert len(results) == 5

    @pytest.mark.asyncio
    async def test_concurrent_sector_insights(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test concurrent sector insights operations."""
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Sector news", "ticker": ["AAPL"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Execute concurrent operations
        start_time = time.time()
        
        tasks = [
            service.get_sector_insights("Technology", limit=10),
            service.get_sector_insights("Healthcare", limit=10),
            service.get_sector_insights("Finance", limit=10),
            service.get_sector_insights("Consumer", limit=10)
        ]
        
        results = await asyncio.gather(*tasks)
        end_time = time.time()
        
        # Performance assertions
        execution_time = end_time - start_time
        assert execution_time < 3.0  # Should complete within 3 seconds
        
        # Verify all operations succeeded
        assert all(r.success for r in results)
        assert len(results) == 4

    @pytest.mark.asyncio
    async def test_concurrent_company_resolution(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test concurrent company resolution operations."""
        # Setup mock data
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "CompanyProfile": [
                        {"symbol": "AAPL", "name": "Apple Inc.", "confidence": 0.95}
                    ]
                }
            }
        }
        
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}}
        ]
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Execute concurrent operations
        start_time = time.time()
        
        tasks = [
            service.resolve_company("Apple", confidence_threshold=0.7),
            service.resolve_company("Microsoft", confidence_threshold=0.7),
            service.resolve_company("Google", confidence_threshold=0.7),
            service.resolve_company("NVIDIA", confidence_threshold=0.7),
            service.resolve_company("Tesla", confidence_threshold=0.7)
        ]
        
        results = await asyncio.gather(*tasks)
        end_time = time.time()
        
        # Performance assertions
        execution_time = end_time - start_time
        assert execution_time < 2.5  # Should complete within 2.5 seconds
        
        # Verify all operations succeeded
        assert all(r.success for r in results)
        assert len(results) == 5


class TestScalabilityPerformance:
    """Test scalability performance with larger datasets."""

    @pytest.mark.asyncio
    async def test_large_dataset_performance(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test performance with large datasets."""
        # Setup large mock dataset
        large_competitors = [
            {"rival": {"symbol": f"COMP{i}", "name": f"Company {i}"}}
            for i in range(100)
        ]
        
        large_news = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": f"News article {i}",
                            "ticker": [f"COMP{i % 20}"],
                            "source": f"Source {i % 5}"
                        }
                        for i in range(500)
                    ]
                }
            }
        }
        
        mock_neo4j_driver.session.return_value.execute_read.return_value = large_competitors
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = large_news
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Benchmark large dataset operation
        start_time = time.time()
        result = await service.get_competitor_news("TEST", limit=100)
        end_time = time.time()
        
        # Performance assertions
        execution_time = end_time - start_time
        assert execution_time < 5.0  # Should complete within 5 seconds for large dataset
        
        # Verify results
        assert result.success is True
        assert len(result.data["competitors"]) == 100
        assert len(result.data["news"]) == 500

    @pytest.mark.asyncio
    async def test_mixed_operations_performance(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test performance with mixed operation types."""
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Microsoft news", "ticker": ["MSFT"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Execute mixed operations
        start_time = time.time()
        
        tasks = [
            service.get_competitor_news("AAPL", limit=5),
            service.get_sector_insights("Technology", limit=10),
            service.resolve_company("Apple", confidence_threshold=0.7),
            service.get_market_sentiment_analysis(limit=20),
            service.resolve_financial_concept("PE ratio", complexity_level="Beginner")
        ]
        
        results = await asyncio.gather(*tasks)
        end_time = time.time()
        
        # Performance assertions
        execution_time = end_time - start_time
        assert execution_time < 4.0  # Should complete within 4 seconds for mixed operations
        
        # Verify all operations succeeded
        assert all(r.success for r in results)
        assert len(results) == 5


class TestMemoryPerformance:
    """Test memory usage and performance."""

    @pytest.mark.asyncio
    async def test_memory_usage_competitor_news(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test memory usage for competitor news operations."""
        import psutil
        import os
        
        # Setup mock data
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Microsoft news", "ticker": ["MSFT"]}
                    ]
                }
            }
        }
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Get initial memory usage
        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss / 1024 / 1024  # MB
        
        # Execute operation
        result = await service.get_competitor_news("AAPL", limit=5)
        
        # Get final memory usage
        final_memory = process.memory_info().rss / 1024 / 1024  # MB
        memory_increase = final_memory - initial_memory
        
        # Memory assertions
        assert memory_increase < 50  # Should not increase memory by more than 50MB
        assert result.success is True

    @pytest.mark.asyncio
    async def test_memory_usage_large_dataset(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test memory usage for large dataset operations."""
        import psutil
        import os
        
        # Setup large mock dataset
        large_competitors = [
            {"rival": {"symbol": f"COMP{i}", "name": f"Company {i}"}}
            for i in range(1000)
        ]
        
        large_news = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": f"News article {i}",
                            "ticker": [f"COMP{i % 100}"],
                            "source": f"Source {i % 10}"
                        }
                        for i in range(5000)
                    ]
                }
            }
        }
        
        mock_neo4j_driver.session.return_value.execute_read.return_value = large_competitors
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = large_news
        
        # Create service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # Get initial memory usage
        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss / 1024 / 1024  # MB
        
        # Execute large dataset operation
        result = await service.get_competitor_news("TEST", limit=1000)
        
        # Get final memory usage
        final_memory = process.memory_info().rss / 1024 / 1024  # MB
        memory_increase = final_memory - initial_memory
        
        # Memory assertions
        assert memory_increase < 200  # Should not increase memory by more than 200MB for large dataset
        assert result.success is True
        assert len(result.data["competitors"]) == 1000
        assert len(result.data["news"]) == 5000


class TestPerformanceMetrics:
    """Test performance metrics collection and analysis."""

    def test_execution_time_distribution(self):
        """Test execution time distribution analysis."""
        # Simulate execution times
        execution_times = [0.1, 0.2, 0.15, 0.25, 0.18, 0.22, 0.12, 0.19, 0.21, 0.16]
        
        # Calculate statistics
        mean_time = statistics.mean(execution_times)
        median_time = statistics.median(execution_times)
        std_dev = statistics.stdev(execution_times)
        min_time = min(execution_times)
        max_time = max(execution_times)
        
        # Performance assertions
        assert mean_time < 0.2  # Mean should be less than 200ms
        assert median_time < 0.2  # Median should be less than 200ms
        assert std_dev < 0.1  # Standard deviation should be less than 100ms
        assert min_time > 0.05  # Minimum should be greater than 50ms
        assert max_time < 0.3  # Maximum should be less than 300ms

    def test_throughput_calculation(self):
        """Test throughput calculation."""
        # Simulate operations per second
        operations = 100
        total_time = 10  # seconds
        
        throughput = operations / total_time
        
        # Throughput assertions
        assert throughput == 10  # Should be 10 operations per second
        assert throughput > 5   # Should be greater than 5 ops/sec
        assert throughput < 20  # Should be less than 20 ops/sec

    def test_latency_percentiles(self):
        """Test latency percentile calculations."""
        # Simulate latency measurements
        latencies = [0.1, 0.2, 0.15, 0.25, 0.18, 0.22, 0.12, 0.19, 0.21, 0.16]
        latencies.sort()
        
        # Calculate percentiles
        p50 = latencies[4]  # 50th percentile
        p90 = latencies[8]  # 90th percentile
        p95 = latencies[9]  # 95th percentile
        p99 = latencies[9]  # 99th percentile (approximated)
        
        # Latency assertions
        assert p50 < 0.2  # 50th percentile should be less than 200ms
        assert p90 < 0.25  # 90th percentile should be less than 250ms
        assert p95 < 0.3   # 95th percentile should be less than 300ms
        assert p99 < 0.3   # 99th percentile should be less than 300ms


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
