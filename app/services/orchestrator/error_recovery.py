#!/usr/bin/env python3
"""
Error Recovery Module for Orchestrator Service

Implements robust error recovery workflows:
1. Agent failure classification (Critical vs Non-Critical)
2. Fallback mechanisms (cached values, partial responses)
3. Graceful degradation strategies
4. SRE team alerting
5. Recovery tracking and metrics
"""

import asyncio
import time
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional, Tuple, Union
from enum import Enum
from dataclasses import dataclass
import json

from loguru import logger


class AgentCriticality(Enum):
    """Define agent criticality levels for error recovery."""
    CRITICAL = "critical"      # Must have for response
    IMPORTANT = "important"    # Nice to have, affects quality
    OPTIONAL = "optional"      # Can be omitted without impact


class ErrorSeverity(Enum):
    """Define error severity levels."""
    LOW = "low"           # Minor issue, can continue
    MEDIUM = "medium"     # Some impact, use fallbacks
    HIGH = "high"         # Significant impact, alert SRE
    CRITICAL = "critical" # System failure, immediate action


@dataclass
class AgentConfig:
    """Configuration for each agent including criticality and fallbacks."""
    name: str
    criticality: AgentCriticality
    fallback_strategies: List[str]
    max_retries: int = 3
    retry_delay: float = 1.0
    timeout: float = 5.0


@dataclass
class RecoveryResult:
    """Result of error recovery attempt."""
    success: bool
    data: Optional[Dict[str, Any]] = None
    fallback_used: bool = False
    fallback_source: Optional[str] = None
    error_message: Optional[str] = None
    recovery_time: float = 0.0


class ErrorRecoveryService:
    """
    Centralized error recovery service for the Orchestrator.
    
    Handles:
    - Agent failure classification
    - Fallback strategy execution
    - Graceful degradation
    - SRE team alerting
    - Recovery metrics tracking
    """
    
    def __init__(self, cache_agent):
        """
        Initialize the error recovery service.
        
        Args:
            cache_agent: Cache agent for fallback data retrieval
        """
        self.cache_agent = cache_agent
        
        # Define agent configurations
        self.agent_configs = {
            "chatbot": AgentConfig(
                name="chatbot",
                criticality=AgentCriticality.CRITICAL,
                fallback_strategies=["cached_response", "basic_template"],
                max_retries=3,
                timeout=5.0
            ),
            "sentiment": AgentConfig(
                name="sentiment",
                criticality=AgentCriticality.IMPORTANT,
                fallback_strategies=["cached_sentiment", "sector_average", "neutral_fallback"],
                max_retries=2,
                timeout=3.0
            ),
            "user_profiling": AgentConfig(
                name="user_profiling",
                criticality=AgentCriticality.OPTIONAL,
                fallback_strategies=["default_profile", "anonymous_profile"],
                max_retries=1,
                timeout=2.0
            ),
            "portfolio": AgentConfig(
                name="portfolio",
                criticality=AgentCriticality.IMPORTANT,
                fallback_strategies=["cached_portfolio", "basic_allocation", "risk_based_fallback"],
                max_retries=2,
                timeout=4.0
            )
        }
        
        # Recovery metrics
        self.recovery_metrics = {
            "total_failures": 0,
            "successful_recoveries": 0,
            "fallback_usage": 0,
            "sre_alerts": 0,
            "agent_failures": {}
        }
        
        logger.info("Error Recovery Service initialized")
    
    async def handle_agent_failure(self, 
                                 agent_name: str, 
                                 error: Exception, 
                                 context: Dict[str, Any]) -> RecoveryResult:
        """
        Handle agent failure with appropriate recovery strategy.
        
        Args:
            agent_name: Name of the failed agent
            error: The exception that occurred
            context: Additional context for recovery
            
        Returns:
            RecoveryResult with recovery outcome
        """
        start_time = time.time()
        
        try:
            # Get agent configuration
            agent_config = self.agent_configs.get(agent_name)
            if not agent_config:
                logger.error(f"Unknown agent: {agent_name}")
                return RecoveryResult(
                    success=False,
                    error_message=f"Unknown agent: {agent_name}"
                )
            
            # Update metrics
            self.recovery_metrics["total_failures"] += 1
            if agent_name not in self.recovery_metrics["agent_failures"]:
                self.recovery_metrics["agent_failures"][agent_name] = 0
            self.recovery_metrics["agent_failures"][agent_name] += 1
            
            # Log the failure
            logger.warning(f"Agent {agent_name} failed: {error}")
            
            # Determine error severity
            severity = self._classify_error_severity(error, agent_config)
            
            # Execute recovery strategy
            recovery_result = await self._execute_recovery_strategy(
                agent_name, agent_config, error, context, severity
            )
            
            # Update metrics
            if recovery_result.success:
                self.recovery_metrics["successful_recoveries"] += 1
            if recovery_result.fallback_used:
                self.recovery_metrics["fallback_usage"] += 1
            
            # Alert SRE if needed
            if severity in [ErrorSeverity.HIGH, ErrorSeverity.CRITICAL]:
                await self._alert_sre_team(agent_name, error, severity, context)
                self.recovery_metrics["sre_alerts"] += 1
            
            recovery_result.recovery_time = time.time() - start_time
            return recovery_result
            
        except Exception as recovery_error:
            logger.error(f"Error recovery failed for {agent_name}: {recovery_error}")
            return RecoveryResult(
                success=False,
                error_message=f"Recovery failed: {recovery_error}",
                recovery_time=time.time() - start_time
            )
    
    def _classify_error_severity(self, error: Exception, agent_config: AgentConfig) -> ErrorSeverity:
        """Classify error severity based on error type and agent criticality."""
        error_type = type(error).__name__
        
        # High severity errors
        if error_type in ["ConnectionError", "TimeoutError", "AuthenticationError"]:
            return ErrorSeverity.HIGH
        
        # Critical errors for critical agents
        if agent_config.criticality == AgentCriticality.CRITICAL:
            if error_type in ["ValueError", "TypeError", "AttributeError"]:
                return ErrorSeverity.CRITICAL
        
        # Medium severity for important agents
        if agent_config.criticality == AgentCriticality.IMPORTANT:
            if error_type in ["ValueError", "TypeError"]:
                return ErrorSeverity.MEDIUM
        
        # Default to low severity
        return ErrorSeverity.LOW
    
    async def _execute_recovery_strategy(self, 
                                      agent_name: str, 
                                      agent_config: AgentConfig, 
                                      error: Exception, 
                                      context: Dict[str, Any], 
                                      severity: ErrorSeverity) -> RecoveryResult:
        """
        Execute the appropriate recovery strategy for the agent.
        
        Args:
            agent_name: Name of the failed agent
            agent_config: Agent configuration
            error: The error that occurred
            context: Recovery context
            severity: Error severity level
            
        Returns:
            RecoveryResult with recovery outcome
        """
        # Try each fallback strategy in order
        for strategy in agent_config.fallback_strategies:
            try:
                logger.info(f"Trying recovery strategy '{strategy}' for {agent_name}")
                
                if strategy == "cached_response":
                    result = await self._get_cached_response(agent_name, context)
                elif strategy == "cached_sentiment":
                    result = await self._get_cached_sentiment(agent_name, context)
                elif strategy == "cached_portfolio":
                    result = await self._get_cached_portfolio(agent_name, context)
                elif strategy == "basic_template":
                    result = self._get_basic_template(agent_name, context)
                elif strategy == "sector_average":
                    result = self._get_sector_average_sentiment(context)
                elif strategy == "neutral_fallback":
                    result = self._get_neutral_sentiment_fallback(context)
                elif strategy == "default_profile":
                    result = self._get_default_user_profile(context)
                elif strategy == "anonymous_profile":
                    result = self._get_anonymous_profile(context)
                elif strategy == "basic_allocation":
                    result = self._get_basic_portfolio_allocation(context)
                elif strategy == "risk_based_fallback":
                    result = self._get_risk_based_portfolio_fallback(context)
                else:
                    logger.warning(f"Unknown recovery strategy: {strategy}")
                    continue
                
                if result:
                    logger.info(f"Recovery strategy '{strategy}' successful for {agent_name}")
                    return RecoveryResult(
                        success=True,
                        data=result,
                        fallback_used=True,
                        fallback_source=strategy
                    )
                    
            except Exception as strategy_error:
                logger.warning(f"Recovery strategy '{strategy}' failed: {strategy_error}")
                continue
        
        # If all strategies fail, return failure
        logger.error(f"All recovery strategies failed for {agent_name}")
        return RecoveryResult(
            success=False,
            error_message=f"All recovery strategies failed: {error}"
        )
    
    async def _get_cached_response(self, agent_name: str, context: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Get cached response for the agent."""
        try:
            # Try to get recent cached data
            cache_key = f"agent_cache:{agent_name}:{context.get('question_hash', 'default')}"
            cached_data = await self.cache_agent.get(cache_key, cache_type="agent_fallback")
            
            if cached_data:
                # Check if cache is recent (within last 24 hours)
                cache_time = cached_data.get("cached_at")
                if cache_time:
                    cache_datetime = datetime.fromisoformat(cache_time.replace('Z', '+00:00'))
                    if datetime.now(timezone.utc) - cache_datetime < timedelta(hours=24):
                        return {
                            "data": cached_data.get("data"),
                            "fallback": f"Last cached response: {cache_time}",
                            "cache_age": "recent"
                        }
            
            return None
        except Exception as e:
            logger.warning(f"Failed to get cached response: {e}")
            return None
    
    async def _get_cached_sentiment(self, agent_name: str, context: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Get cached sentiment data."""
        try:
            ticker = context.get("ticker", "UNKNOWN")
            cache_key = f"sentiment_cache:{ticker}"
            cached_data = await self.cache_agent.get(cache_key, cache_type="sentiment_fallback")
            
            if cached_data:
                return {
                    "sentiment_score": cached_data.get("sentiment", 0.5),
                    "fallback": f"Last cached sentiment: {cached_data.get('cached_at', 'unknown')}",
                    "cache_age": "cached"
                }
            
            return None
        except Exception as e:
            logger.warning(f"Failed to get cached sentiment: {e}")
            return None
    
    async def _get_cached_portfolio(self, agent_name: str, context: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Get cached portfolio data."""
        try:
            ticker = context.get("ticker", "UNKNOWN")
            cache_key = f"portfolio_cache:{ticker}"
            cached_data = await self.cache_agent.get(cache_key, cache_type="portfolio_fallback")
            
            if cached_data:
                return {
                    "portfolio": cached_data.get("portfolio", {}),
                    "sharpe_ratio": cached_data.get("sharpe_ratio", 1.0),
                    "fallback": f"Last cached portfolio: {cached_data.get('cached_at', 'unknown')}",
                    "cache_age": "cached"
                }
            
            return None
        except Exception as e:
            logger.warning(f"Failed to get cached portfolio: {e}")
            return None
    
    def _get_basic_template(self, agent_name: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get basic template response when agent fails."""
        question = context.get("question", "Unknown question")
        
        if agent_name == "chatbot":
            return {
                "answer": f"I'm experiencing technical difficulties analyzing: {question}. Please try again later.",
                "confidence": 0.0,
                "sources": ["fallback_template"],
                "fallback": "Basic template response due to service failure"
            }
        
        return {"fallback": "Basic template response"}
    
    def _get_sector_average_sentiment(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get sector average sentiment as fallback."""
        sector = context.get("sector", "Technology")
        
        # Sector average sentiments (could be loaded from config)
        sector_sentiments = {
            "Technology": 0.65,
            "Healthcare": 0.58,
            "Finance": 0.52,
            "Energy": 0.45,
            "Consumer": 0.60
        }
        
        return {
            "sentiment_score": sector_sentiments.get(sector, 0.55),
            "fallback": f"Sector average sentiment for {sector}",
            "confidence": 0.3
        }
    
    def _get_neutral_sentiment_fallback(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get neutral sentiment fallback."""
        return {
            "sentiment_score": 0.5,
            "fallback": "Neutral sentiment fallback (service unavailable)",
            "confidence": 0.1
        }
    
    def _get_default_user_profile(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get default user profile as fallback."""
        return {
            "risk_profile": "balanced",
            "recommended_assets": ["stocks", "bonds"],
            "confidence": 0.5,
            "fallback": "Default balanced profile (service unavailable)"
        }
    
    def _get_anonymous_profile(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get anonymous profile as fallback."""
        return {
            "risk_profile": "conservative",
            "recommended_assets": ["bonds", "cash"],
            "confidence": 0.3,
            "fallback": "Anonymous conservative profile (service unavailable)"
        }
    
    def _get_basic_portfolio_allocation(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get basic portfolio allocation as fallback."""
        ticker = context.get("ticker", "UNKNOWN")
        
        return {
            "portfolio": {ticker: 0.05, "CASH": 0.95},
            "sharpe_ratio": 0.8,
            "risk_profile": "conservative",
            "fallback": "Basic conservative allocation (service unavailable)"
        }
    
    def _get_risk_based_portfolio_fallback(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get risk-based portfolio fallback."""
        risk_profile = context.get("risk_profile", "balanced")
        
        risk_allocations = {
            "conservative": {"stocks": 0.20, "bonds": 0.60, "cash": 0.20},
            "balanced": {"stocks": 0.50, "bonds": 0.40, "cash": 0.10},
            "aggressive": {"stocks": 0.80, "bonds": 0.15, "cash": 0.05}
        }
        
        allocation = risk_allocations.get(risk_profile, risk_allocations["balanced"])
        
        return {
            "portfolio": allocation,
            "sharpe_ratio": 0.9,
            "risk_profile": risk_profile,
            "fallback": f"Risk-based {risk_profile} allocation (service unavailable)"
        }
    
    async def _alert_sre_team(self, agent_name: str, error: Exception, severity: ErrorSeverity, context: Dict[str, Any]):
        """Alert SRE team about critical failures."""
        try:
            alert_data = {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "severity": severity.value,
                "agent": agent_name,
                "error": str(error),
                "error_type": type(error).__name__,
                "context": context,
                "recovery_attempted": True
            }
            
            # Store alert in cache for SRE monitoring
            alert_key = f"sre_alert:{agent_name}:{int(time.time())}"
            await self.cache_agent.set(
                alert_key, 
                alert_data, 
                ttl=86400,  # 24 hours
                cache_type="sre_alerts"
            )
            
            # Log the alert
            logger.error(f"SRE ALERT - {severity.value.upper()}: Agent {agent_name} failed - {error}")
            
            # In production, you would send this to your alerting system
            # await self._send_slack_alert(alert_data)
            # await self._send_pagerduty_alert(alert_data)
            
        except Exception as alert_error:
            logger.error(f"Failed to send SRE alert: {alert_error}")
    
    def get_recovery_metrics(self) -> Dict[str, Any]:
        """Get current recovery metrics."""
        return {
            "total_failures": self.recovery_metrics["total_failures"],
            "successful_recoveries": self.recovery_metrics["successful_recoveries"],
            "fallback_usage": self.recovery_metrics["fallback_usage"],
            "sre_alerts": self.recovery_metrics["sre_alerts"],
            "agent_failures": self.recovery_metrics["agent_failures"],
            "recovery_rate": (
                self.recovery_metrics["successful_recoveries"] / 
                max(self.recovery_metrics["total_failures"], 1)
            ),
            "fallback_rate": (
                self.recovery_metrics["fallback_usage"] / 
                max(self.recovery_metrics["total_failures"], 1)
            )
        }
    
    def reset_metrics(self):
        """Reset recovery metrics (useful for testing)."""
        self.recovery_metrics = {
            "total_failures": 0,
            "successful_recoveries": 0,
            "fallback_usage": 0,
            "sre_alerts": 0,
            "agent_failures": {}
        }
        logger.info("Recovery metrics reset")
