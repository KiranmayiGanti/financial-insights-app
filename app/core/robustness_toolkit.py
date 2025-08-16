"""
Robustness Toolkit for Production Data Ingestion Pipeline
Implements circuit breakers, data validation, monitoring, and storage optimization
"""

import asyncio
import logging
import time
import functools
from typing import Any, Dict, List, Optional, Callable, TypeVar, Union
from datetime import datetime, timedelta
from dataclasses import dataclass, field
from enum import Enum
from pydantic import BaseModel, field_validator, Field
import prometheus_client
from prometheus_client import Counter, Histogram, Gauge, Summary

logger = logging.getLogger(__name__)

# Type variables for generic functions
T = TypeVar('T')
F = TypeVar('F', bound=Callable[..., Any])

# ============================================================================
# CIRCUIT BREAKER PATTERN
# ============================================================================

class CircuitState(Enum):
    """Circuit breaker states"""
    CLOSED = "CLOSED"      # Normal operation
    OPEN = "OPEN"          # Circuit is open, calls fail fast
    HALF_OPEN = "HALF_OPEN"  # Testing if service is recovered

@dataclass
class CircuitBreakerConfig:
    """Configuration for circuit breaker"""
    failure_threshold: int = 5
    recovery_timeout: int = 60  # seconds
    expected_exception: type = Exception
    name: str = "default"
    monitor: bool = True

class CircuitBreaker:
    """Circuit breaker implementation for API calls"""
    
    def __init__(self, config: CircuitBreakerConfig):
        self.config = config
        self.state = CircuitState.CLOSED
        self.failure_count = 0
        self.last_failure_time = None
        self.monitor = config.monitor
        
        # Initialize metrics if monitoring is enabled
        if self.monitor:
            self._init_metrics()
    
    def _init_metrics(self):
        """Initialize Prometheus metrics"""
        self.metrics = {
            'circuit_state': Gauge(
                f'circuit_breaker_state_{self.config.name}',
                f'Current state of circuit breaker {self.config.name}',
                ['state']
            ),
            'failure_count': Counter(
                f'circuit_breaker_failures_{self.config.name}',
                f'Total failures for circuit breaker {self.config.name}'
            ),
            'call_count': Counter(
                f'circuit_breaker_calls_{self.config.name}',
                f'Total calls for circuit breaker {self.config.name}',
                ['state']
            )
        }
    
    def _update_metrics(self):
        """Update Prometheus metrics"""
        if not self.monitor:
            return
        
        # Update state metric
        for state in CircuitState:
            self.metrics['circuit_state'].labels(state=state.value).set(
                1 if self.state == state else 0
            )
        
        # Update call count
        self.metrics['call_count'].labels(state=self.state.value).inc()
    
    def _can_attempt_reset(self) -> bool:
        """Check if circuit can attempt to reset"""
        if self.last_failure_time is None:
            return False
        
        return (datetime.now() - self.last_failure_time).total_seconds() >= self.config.recovery_timeout
    
    def _record_failure(self):
        """Record a failure and potentially open circuit"""
        self.failure_count += 1
        self.last_failure_time = datetime.now()
        
        if self.monitor:
            self.metrics['failure_count'].inc()
        
        if self.failure_count >= self.config.failure_threshold:
            self.state = CircuitState.OPEN
            logger.warning(f"Circuit breaker {self.config.name} opened after {self.failure_count} failures")
    
    def _record_success(self):
        """Record a success and potentially close circuit"""
        if self.state == CircuitState.OPEN:
            self.state = CircuitState.HALF_OPEN
            logger.info(f"Circuit breaker {self.config.name} moved to half-open state")
        elif self.state == CircuitState.HALF_OPEN:
            self.state = CircuitState.CLOSED
            self.failure_count = 0
            self.last_failure_time = None
            logger.info(f"Circuit breaker {self.config.name} closed after successful recovery")
    
    def call(self, func: Callable[..., T], *args, **kwargs) -> T:
        """Execute function with circuit breaker protection"""
        # Check circuit state
        if self.state == CircuitState.OPEN:
            if self._can_attempt_reset():
                self.state = CircuitState.HALF_OPEN
                logger.info(f"Circuit breaker {self.config.name} attempting reset")
            else:
                raise Exception(f"Circuit breaker {self.config.name} is OPEN")
        
        try:
            # Execute function
            result = func(*args, **kwargs)
            self._record_success()
            return result
            
        except self.config.expected_exception as e:
            self._record_failure()
            raise e
        
        finally:
            self._update_metrics()
    
    async def call_async(self, func: Callable[..., T], *args, **kwargs) -> T:
        """Execute async function with circuit breaker protection"""
        # Check circuit state
        if self.state == CircuitState.OPEN:
            if self._can_attempt_reset():
                self.state = CircuitState.HALF_OPEN
                logger.info(f"Circuit breaker {self.config.name} attempting reset")
            else:
                raise Exception(f"Circuit breaker {self.config.name} is OPEN")
        
        try:
            # Execute async function
            if asyncio.iscoroutinefunction(func):
                result = await func(*args, **kwargs)
            else:
                result = func(*args, **kwargs)
            
            self._record_success()
            return result
            
        except self.config.expected_exception as e:
            self._record_failure()
            raise e
        
        finally:
            self._update_metrics()

def circuit_breaker(
    failure_threshold: int = 5,
    recovery_timeout: int = 60,
    expected_exception: type = Exception,
    name: str = "default"
):
    """Decorator for applying circuit breaker pattern"""
    config = CircuitBreakerConfig(
        failure_threshold=failure_threshold,
        recovery_timeout=recovery_timeout,
        expected_exception=expected_exception,
        name=name
    )
    
    def decorator(func: F) -> F:
        breaker = CircuitBreaker(config)
        
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            return breaker.call(func, *args, **kwargs)
        
        @functools.wraps(func)
        async def async_wrapper(*args, **kwargs):
            return await breaker.call_async(func, *args, **kwargs)
        
        if asyncio.iscoroutinefunction(func):
            return async_wrapper
        else:
            return wrapper
    
    return decorator

# ============================================================================
# DATA VALIDATION
# ============================================================================

class CompanyData(BaseModel):
    """Validated company data model"""
    symbol: str = Field(..., min_length=1, max_length=10)
    name: str = Field(..., min_length=1, max_length=200)
    exchange: Optional[str] = Field(None, max_length=100)
    sector: Optional[str] = Field(None, max_length=100)
    market_cap: Optional[float] = Field(None, ge=0)
    price: Optional[float] = Field(None, ge=0)
    
    @field_validator("symbol")
    @classmethod
    def symbol_uppercase(cls, v):
        if not v.isupper():
            raise ValueError("Symbol must be uppercase")
        return v
    
    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()

class NewsArticleData(BaseModel):
    """Validated news article data model"""
    title: str = Field(..., min_length=1, max_length=500)
    content: str = Field(..., min_length=10)
    source: str = Field(..., min_length=1, max_length=100)
    published_date: datetime
    url: Optional[str] = Field(None, max_length=500)
    author: Optional[str] = Field(None, max_length=100)
    ticker: List[str] = Field(default_factory=list)
    sectors: List[str] = Field(default_factory=list)
    sentiment_score: float = Field(..., ge=-1, le=1)
    
    @field_validator("url")
    @classmethod
    def validate_url(cls, v):
        if v and not v.startswith(('http://', 'https://')):
            raise ValueError("URL must start with http:// or https://")
        return v
    
    @field_validator("sentiment_score")
    @classmethod
    def validate_sentiment(cls, v):
        if not -1 <= v <= 1:
            raise ValueError("Sentiment score must be between -1 and 1")
        return round(v, 3)

class MarketData(BaseModel):
    """Validated market data model"""
    symbol: str = Field(..., min_length=1, max_length=10)
    price: float = Field(..., ge=0)
    volume: Optional[int] = Field(None, ge=0)
    timestamp: datetime
    source: str = Field(..., min_length=1, max_length=50)
    data_type: str = Field(..., min_length=1, max_length=50)
    
    @field_validator("symbol")
    @classmethod
    def symbol_uppercase(cls, v):
        if not v.isupper():
            raise ValueError("Symbol must be uppercase")
        return v

# ============================================================================
# MONITORING & METRICS
# ============================================================================

class DataIngestionMetrics:
    """Comprehensive metrics for data ingestion pipeline"""
    
    def __init__(self):
        # API call metrics
        self.api_calls_total = Counter(
            'data_ingestion_api_calls_total',
            'Total API calls by source and endpoint',
            ['source', 'endpoint', 'status']
        )
        
        self.api_latency = Histogram(
            'data_ingestion_api_latency_seconds',
            'API call latency by source',
            ['source', 'endpoint'],
            buckets=[0.1, 0.5, 1.0, 2.0, 5.0, 10.0, 30.0, 60.0]
        )
        
        # Data processing metrics
        self.data_processed = Counter(
            'data_ingestion_data_processed_total',
            'Total data items processed by type and source',
            ['data_type', 'source', 'status']
        )
        
        self.batch_processing_time = Histogram(
            'data_ingestion_batch_processing_seconds',
            'Batch processing time by data type',
            ['data_type', 'batch_size'],
            buckets=[1.0, 5.0, 10.0, 30.0, 60.0, 120.0, 300.0]
        )
        
        # Database metrics
        self.database_operations = Counter(
            'data_ingestion_database_operations_total',
            'Total database operations by type and status',
            ['database', 'operation', 'status']
        )
        
        self.database_latency = Histogram(
            'data_ingestion_database_latency_seconds',
            'Database operation latency',
            ['database', 'operation'],
            buckets=[0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0]
        )
        
        # Error metrics
        self.errors_total = Counter(
            'data_ingestion_errors_total',
            'Total errors by type and source',
            ['error_type', 'source', 'phase']
        )
        
        # Success rate metrics
        self.success_rate = Gauge(
            'data_ingestion_success_rate',
            'Success rate by data type and source',
            ['data_type', 'source']
        )
        
        # Circuit breaker metrics
        self.circuit_breaker_state = Gauge(
            'data_ingestion_circuit_breaker_state',
            'Circuit breaker state by source',
            ['source']
        )
        
        # Data quality metrics
        self.data_quality_score = Gauge(
            'data_ingestion_data_quality_score',
            'Data quality score by type and source',
            ['data_type', 'source']
        )
    
    def record_api_call(self, source: str, endpoint: str, status: str, duration: float):
        """Record API call metrics"""
        self.api_calls_total.labels(source=source, endpoint=endpoint, status=status).inc()
        self.api_latency.labels(source=source, endpoint=endpoint).observe(duration)
    
    def record_data_processed(self, data_type: str, source: str, status: str, count: int = 1):
        """Record data processing metrics"""
        self.data_processed.labels(data_type=data_type, source=source, status=status).inc(count)
    
    def record_batch_processing(self, data_type: str, batch_size: int, duration: float):
        """Record batch processing metrics"""
        self.batch_processing_time.labels(data_type=data_type, batch_size=batch_size).observe(duration)
    
    def record_database_operation(self, database: str, operation: str, status: str, duration: float):
        """Record database operation metrics"""
        self.database_operations.labels(database=database, operation=operation, status=status).inc()
        self.database_latency.labels(database=database, operation=operation).observe(duration)
    
    def record_error(self, error_type: str, source: str, phase: str):
        """Record error metrics"""
        self.errors_total.labels(error_type=error_type, source=source, phase=phase).inc()
    
    def update_success_rate(self, data_type: str, source: str, success_rate: float):
        """Update success rate metrics"""
        self.success_rate.labels(data_type=data_type, source=source).set(success_rate)
    
    def update_circuit_breaker_state(self, source: str, state: str):
        """Update circuit breaker state metrics"""
        # Reset all states to 0
        for s in ['CLOSED', 'OPEN', 'HALF_OPEN']:
            self.circuit_breaker_state.labels(source=source).set(0)
        # Set current state to 1
        self.circuit_breaker_state.labels(source=source).set(1)
    
    def update_data_quality_score(self, data_type: str, source: str, score: float):
        """Update data quality score metrics"""
        self.data_quality_score.labels(data_type=data_type, source=source).set(score)
    
    def record_cross_database_operation(self, operation: str, status: str, duration: float):
        """Record cross-database operation metrics"""
        self.database_operations.labels(database="cross_database", operation=operation, status=status).inc()
        self.database_latency.labels(database="cross_database", operation=operation).observe(duration)

# ============================================================================
# STORAGE OPTIMIZATION
# ============================================================================

@dataclass
class StoragePolicy:
    """Storage policy configuration"""
    data_type: str
    database: str
    retention_period: timedelta
    compression: str
    compression_level: int = 6
    archive_after: Optional[timedelta] = None
    backup_frequency: timedelta = timedelta(days=1)
    monitoring: bool = True

class StorageOptimizer:
    """Storage optimization and management"""
    
    def __init__(self):
        self.policies = {
            "news_articles": StoragePolicy(
                data_type="news_articles",
                database="weaviate",
                retention_period=timedelta(days=180),  # 6 months
                compression="text_embedding_vectors",
                archive_after=timedelta(days=90)
            ),
            "ohlc_prices": StoragePolicy(
                data_type="ohlc_prices",
                database="neo4j",
                retention_period=timedelta(days=1825),  # 5 years
                compression="zstandard",
                compression_level=9,
                archive_after=timedelta(days=365)
            ),
            "company_profiles": StoragePolicy(
                data_type="company_profiles",
                database="neo4j",
                retention_period=timedelta.max,  # Forever
                compression="none",
                backup_frequency=timedelta(hours=6)
            ),
            "analyst_estimates": StoragePolicy(
                data_type="analyst_estimates",
                database="weaviate",
                retention_period=timedelta(days=365),  # 1 year
                compression="float32_quantization",
                archive_after=timedelta(days=180)
            )
        }
    
    def get_policy(self, data_type: str) -> Optional[StoragePolicy]:
        """Get storage policy for data type"""
        return self.policies.get(data_type)
    
    def should_archive(self, data_type: str, created_date: datetime) -> bool:
        """Check if data should be archived"""
        policy = self.get_policy(data_type)
        if not policy or not policy.archive_after:
            return False
        
        return datetime.now() - created_date > policy.archive_after
    
    def should_delete(self, data_type: str, created_date: datetime) -> bool:
        """Check if data should be deleted"""
        policy = self.get_policy(data_type)
        if not policy:
            return False
        
        return datetime.now() - created_date > policy.retention_period
    
    def get_compression_settings(self, data_type: str) -> Dict[str, Any]:
        """Get compression settings for data type"""
        policy = self.get_policy(data_type)
        if not policy:
            return {}
        
        if policy.compression == "zstandard":
            return {
                "algorithm": "zstandard",
                "level": policy.compression_level,
                "threads": 4
            }
        elif policy.compression == "float32_quantization":
            return {
                "algorithm": "float32_quantization",
                "precision": "float32",
                "normalize": True
            }
        elif policy.compression == "text_embedding_vectors":
            return {
                "algorithm": "text_embedding_vectors",
                "dimensions": 768,
                "normalize": True
            }
        
        return {}

# ============================================================================
# ALERTING & THRESHOLDS
# ============================================================================

@dataclass
class AlertThreshold:
    """Alert threshold configuration"""
    metric: str
    threshold: float
    duration: timedelta
    severity: str = "warning"
    description: str = ""

class AlertManager:
    """Alert management and threshold monitoring"""
    
    def __init__(self):
        self.thresholds = {
            "newsapi_success_rate": AlertThreshold(
                metric="data_ingestion_success_rate",
                threshold=0.90,  # 90%
                duration=timedelta(minutes=15),
                severity="critical",
                description="NewsAPI success rate below 90% for 15 minutes"
            ),
            "polygon_latency": AlertThreshold(
                metric="data_ingestion_api_latency_seconds",
                threshold=2.0,  # 2000ms p99
                duration=timedelta(minutes=5),
                severity="warning",
                description="Polygon API latency above 2000ms p99"
            ),
            "weaviate_batch_failures": AlertThreshold(
                metric="data_ingestion_errors_total",
                threshold=5.0,  # 5 failures/hour
                duration=timedelta(hours=1),
                severity="critical",
                description="Weaviate batch failures above 5 per hour"
            )
        }
    
    def check_thresholds(self, metrics: DataIngestionMetrics) -> List[Dict[str, Any]]:
        """Check all thresholds and return alerts"""
        alerts = []
        
        # This is a simplified implementation
        # In production, you'd integrate with Prometheus AlertManager
        # and implement proper threshold checking logic
        
        return alerts
    
    def send_alert(self, alert: Dict[str, Any]):
        """Send alert through configured channels"""
        # In production, integrate with:
        # - Slack/Teams notifications
        # - Email alerts
        # - PagerDuty/OpsGenie
        # - Custom webhook endpoints
        
        logger.warning(f"ALERT: {alert['description']} - Severity: {alert['severity']}")

# ============================================================================
# UTILITY FUNCTIONS
# ============================================================================

def validate_data(data: Dict[str, Any], model_class: type) -> Union[BaseModel, List[str]]:
    """Validate data against Pydantic model"""
    try:
        validated_data = model_class(**data)
        return validated_data
    except Exception as e:
        return [str(error) for error in e.errors()]

def measure_execution_time(func: F) -> F:
    """Decorator to measure execution time"""
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = func(*args, **kwargs)
            return result
        finally:
            execution_time = time.time() - start_time
            logger.debug(f"{func.__name__} executed in {execution_time:.3f} seconds")
    
    @functools.wraps(func)
    async def async_wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = await func(*args, **kwargs)
            return result
        finally:
            execution_time = time.time() - start_time
            logger.debug(f"{func.__name__} executed in {execution_time:.3f} seconds")
    
    if asyncio.iscoroutinefunction(func):
        return async_wrapper
    else:
        return wrapper

# Initialize global metrics instance
metrics = DataIngestionMetrics()
storage_optimizer = StorageOptimizer()
alert_manager = AlertManager()

# Start Prometheus metrics server (optional)
def start_metrics_server(port: int = 8000):
    """Start Prometheus metrics server"""
    try:
        prometheus_client.start_http_server(port)
        logger.info(f"Prometheus metrics server started on port {port}")
    except Exception as e:
        logger.warning(f"Could not start metrics server: {e}")
