#!/usr/bin/env python3
"""
Chatbot Agent - Financial Q&A with OpenAI via Ollama and Neo4j knowledge graph
"""

import asyncio
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from openai import OpenAI
from loguru import logger

from app.core.robustness_toolkit import circuit_breaker

class RateLimiter:
    """Simple rate limiter for API calls"""
    
    def __init__(self, max_calls: int = 100, period: int = 60):
        self.max_calls = max_calls
        self.period = period
        self.calls = []
    
    def __enter__(self):
        now = time.time()
        # Remove calls older than the period
        self.calls = [call_time for call_time in self.calls if now - call_time < self.period]
        
        if len(self.calls) >= self.max_calls:
            # Wait until we can make another call
            sleep_time = self.period - (now - self.calls[0])
            if sleep_time > 0:
                logger.warning(f"Rate limit reached, waiting {sleep_time:.2f} seconds")
                time.sleep(sleep_time)
        
        self.calls.append(now)
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        pass

class ChatbotAgent:
    """Financial Q&A agent using OpenAI via Ollama and Neo4j knowledge graph"""
    
    def __init__(self, neo4j_driver, ollama_base_url: str = "http://localhost:11434"):
        self.neo4j = neo4j_driver
        self.ollama_base_url = ollama_base_url
        self.llm = None
        self.rate_limiter = RateLimiter(max_calls=100, period=60)
        
        # Initialize OpenAI client for Ollama
        self._init_llm()
        
        # Financial concept patterns for better Neo4j queries
        self.financial_patterns = {
            "investment_strategies": ["dollar-cost averaging", "dca", "value investing", "growth investing"],
            "risk_management": ["diversification", "asset allocation", "risk tolerance", "hedging"],
            "market_concepts": ["bull market", "bear market", "market volatility", "market cycles"],
            "financial_instruments": ["stocks", "bonds", "etfs", "mutual funds", "options"],
            "economic_concepts": ["inflation", "interest rates", "gdp", "recession", "monetary policy"]
        }
    
    def _init_llm(self):
        """Initialize the LLM client"""
        try:
            self.llm = OpenAI(
                base_url=f"{self.ollama_base_url}/v1",
                api_key="ollama"  # Ollama doesn't require real API key
            )
            logger.info(f"LLM client initialized with Ollama at {self.ollama_base_url}")
        except Exception as e:
            logger.error(f"Failed to initialize LLM client: {e}")
            self.llm = None
    
    async def answer(self, question: str, complexity: str = "beginner") -> Dict[str, Any]:
        """
        MCP-compliant endpoint for answering financial questions
        
        Args:
            question: The financial question to answer
            complexity: Desired complexity level (beginner, intermediate, advanced)
            
        Returns:
            MCP-compliant response with answer, sources, and context
        """
        try:
            with self.rate_limiter:
                logger.info(f"Processing question: {question}")
                
                # Get context from Neo4j knowledge graph
                context = await self._get_neo4j_context(question)
                
                # Generate response using LLM
                answer = await self._generate_response(question, context, complexity)
                
                # Build MCP-compliant response
                response = {
                    "question": question,
                    "answer": answer,
                    "sources": [f"neo4j://concepts/{c.get('id', 'unknown')}" for c in context],
                    "context": {
                        "complexity": complexity,
                        "related_concepts": [c.get('concept', '') for c in context if c.get('concept')],
                        "confidence": self._calculate_confidence(context),
                        "timestamp": datetime.now().isoformat(),
                        "model": "llama2-via-ollama"  # Updated model name
                    }
                }
                
                logger.info(f"Generated answer with {len(context)} sources")
                return response
                
        except Exception as e:
            logger.error(f"Failed to answer question: {e}")
            return self._create_error_response(question, str(e))
    
    async def _get_neo4j_context(self, question: str) -> List[Dict[str, Any]]:
        """Get relevant context from Neo4j knowledge graph"""
        try:
            if not self.neo4j:
                logger.info("Neo4j not available, using fallback context")
                return self._get_fallback_context(question)
            
            # Detect question type and build appropriate query
            query_type = self._classify_question(question)
            
            if query_type == "concept":
                query = """
                MATCH (c:Concept)
                WHERE toLower($question) CONTAINS toLower(c.name) 
                   OR toLower(c.name) CONTAINS toLower($question)
                   OR toLower(c.description) CONTAINS toLower($question)
                RETURN c.id as id, c.name as concept, c.description as description, 
                       c.category as category, c.complexity as complexity
                ORDER BY c.relevance_score DESC
                LIMIT 5
                """
            elif query_type == "company":
                query = """
                MATCH (c:Company)
                WHERE toLower($question) CONTAINS toLower(c.name) 
                   OR toLower(c.ticker) CONTAINS toLower($question)
                RETURN c.id as id, c.name as concept, c.description as description,
                       c.sector as category, 'company' as complexity
                LIMIT 3
                """
            elif query_type == "sector":
                query = """
                MATCH (s:Sector)
                WHERE toLower($question) CONTAINS toLower(s.name)
                RETURN s.id as id, s.name as concept, s.description as description,
                       'sector' as category, 'intermediate' as complexity
                LIMIT 3
                """
            else:
                # General financial knowledge query
                query = """
                MATCH (c:Concept)
                WHERE toLower(c.description) CONTAINS toLower($question)
                   OR toLower(c.category) CONTAINS toLower($question)
                RETURN c.id as id, c.name as concept, c.description as description,
                       c.category as category, c.complexity as complexity
                ORDER BY c.relevance_score DESC
                LIMIT 3
                """
            
            # Execute query with circuit breaker
            result = await self._execute_neo4j_query(query, {"question": question})
            
            if not result:
                logger.warning("No Neo4j context found, using fallback")
                return self._get_fallback_context(question)
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to get Neo4j context: {e}")
            return self._get_fallback_context(question)
    
    def _classify_question(self, question: str) -> str:
        """Classify the type of financial question"""
        question_lower = question.lower()
        
        # Check for company/ticker mentions
        if any(word in question_lower for word in ["stock", "company", "ticker", "aapl", "msft", "googl"]):
            return "company"
        
        # Check for sector mentions
        if any(word in question_lower for word in ["sector", "technology", "healthcare", "finance", "energy"]):
            return "sector"
        
        # Check for concept mentions
        if any(word in question_lower for word in ["strategy", "method", "technique", "concept", "principle"]):
            return "concept"
        
        return "general"
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=300, name="neo4j_query")
    async def _execute_neo4j_query(self, query: str, parameters: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Execute Neo4j query with circuit breaker protection"""
        try:
            if not self.neo4j:
                logger.info("Neo4j not available, returning empty result")
                return []
            
            # Use the execute_query method from Neo4j service
            if hasattr(self.neo4j, 'execute_query'):
                result = await self.neo4j.execute_query(query, parameters)
            else:
                # Fallback for direct driver usage
                with self.neo4j.session() as session:
                    result = session.run(query, parameters)
                    result = [dict(record) for record in result]
            
            return result
            
        except Exception as e:
            logger.error(f"Neo4j query failed: {e}")
            return []
    
    def _get_fallback_context(self, question: str) -> List[Dict[str, Any]]:
        """Provide fallback context when Neo4j is unavailable"""
        # Return basic financial concepts based on question keywords
        fallback_concepts = []
        
        question_lower = question.lower()
        
        if "dollar-cost averaging" in question_lower or "dca" in question_lower:
            fallback_concepts.append({
                "id": "dca_001",
                "concept": "Dollar-Cost Averaging",
                "description": "Investment strategy of investing equal amounts at regular intervals",
                "category": "investment_strategy",
                "complexity": "beginner"
            })
        
        if "diversification" in question_lower:
            fallback_concepts.append({
                "id": "div_001",
                "concept": "Diversification",
                "description": "Spreading investments across different assets to reduce risk",
                "category": "risk_management",
                "complexity": "beginner"
            })
        
        if "compound interest" in question_lower:
            fallback_concepts.append({
                "id": "comp_001",
                "concept": "Compound Interest",
                "description": "Interest earned on both principal and accumulated interest",
                "category": "financial_concept",
                "complexity": "beginner"
            })
        
        # Add general financial context
        if not fallback_concepts:
            fallback_concepts.append({
                "id": "gen_001",
                "concept": "Financial Planning",
                "description": "Process of setting and achieving financial goals",
                "category": "general",
                "complexity": "beginner"
            })
        
        return fallback_concepts
    
    async def _generate_response(self, question: str, context: List[Dict[str, Any]], 
                                complexity: str) -> str:
        """Generate response using LLM with context"""
        try:
            if not self.llm:
                return self._generate_fallback_response(question, context, complexity)
            
            # Build context-aware prompt
            context_text = "\n".join([
                f"- {c.get('concept', 'Unknown')}: {c.get('description', 'No description')}"
                for c in context
            ])
            
            prompt = f"""
            You are a knowledgeable financial advisor. Answer this question: "{question}"
            
            Use this financial knowledge context to provide an accurate answer:
            {context_text}
            
            Requirements:
            - Keep the explanation at a {complexity} level
            - Be clear and educational
            - Include relevant examples when helpful
            - Stay focused on the specific question
            - Use the provided context to ensure accuracy
            
            Answer:
            """
            
            # Generate response with circuit breaker
            response = await self._call_llm(prompt)
            
            return response if response else self._generate_fallback_response(question, context, complexity)
            
        except Exception as e:
            logger.error(f"Failed to generate LLM response: {e}")
            return self._generate_fallback_response(question, context, complexity)
    
    @circuit_breaker(failure_threshold=3, recovery_timeout=300, name="ollama_llm")
    async def _call_llm(self, prompt: str) -> Optional[str]:
        """Call the LLM with circuit breaker protection"""
        try:
            response = self.llm.chat.completions.create(
                model="llama2",  # Use the available llama2 model
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500,
                temperature=0.7
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            logger.error(f"LLM call failed: {e}")
            raise
    
    def _generate_fallback_response(self, question: str, context: List[Dict[str, Any]], 
                                   complexity: str) -> str:
        """Generate fallback response when LLM is unavailable"""
        if not context:
            return f"I'm sorry, I don't have enough information to answer '{question}' accurately. Please try rephrasing your question or contact a financial advisor for personalized advice."
        
        # Use the first context item to generate a basic response
        primary_concept = context[0]
        concept_name = primary_concept.get('concept', 'this financial concept')
        description = primary_concept.get('description', 'a financial strategy')
        
        return f"Based on my knowledge, {concept_name} refers to {description}. This is a {complexity}-level concept in finance. For more detailed information, I recommend consulting additional financial resources or speaking with a qualified financial advisor."
    
    def _calculate_confidence(self, context: List[Dict[str, Any]]) -> float:
        """Calculate confidence score based on context quality"""
        if not context:
            return 0.0
        
        # Simple confidence calculation based on context richness
        total_score = 0
        max_score = len(context) * 10
        
        for item in context:
            score = 0
            if item.get('concept'):
                score += 3
            if item.get('description'):
                score += 4
            if item.get('category'):
                score += 2
            if item.get('complexity'):
                score += 1
            total_score += score
        
        confidence = min(total_score / max_score, 1.0)
        return round(confidence, 2)
    
    def _create_error_response(self, question: str, error: str) -> Dict[str, Any]:
        """Create error response when processing fails"""
        return {
            "question": question,
            "answer": f"I'm sorry, I encountered an error while processing your question: {error}. Please try again later or contact support if the issue persists.",
            "sources": [],
            "context": {
                "complexity": "unknown",
                "related_concepts": [],
                "confidence": 0.0,
                "timestamp": datetime.now().isoformat(),
                "model": "fallback",
                "error": error
            }
        }
    
    async def get_conversation_history(self, session_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get conversation history for a session"""
        try:
            # This would typically query a conversation store
            # For now, return empty list
            return []
        except Exception as e:
            logger.error(f"Failed to get conversation history: {e}")
            return []
    
    def close(self):
        """Close connections"""
        try:
            if hasattr(self, 'neo4j_driver') and self.neo4j_driver:
                self.neo4j_driver.close()
                logger.info("Neo4j connection closed")
        except Exception as e:
            logger.warning(f"Error closing Neo4j connection: {e}")
