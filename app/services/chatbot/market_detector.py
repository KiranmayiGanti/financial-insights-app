#!/usr/bin/env python3
"""
Market Data Detection Logic for Enhanced Chatbot Agent
Identifies when questions require real-time market data
"""

import re
from typing import Dict, List, Optional, Tuple
from loguru import logger

class MarketDetector:
    """Detects market data requests and extracts relevant information"""
    
    def __init__(self):
        # Common stock name to ticker mappings
        self.name_to_ticker = {
            "nvidia": "NVDA",
            "apple": "AAPL", 
            "microsoft": "MSFT",
            "google": "GOOGL",
            "amazon": "AMZN",
            "tesla": "TSLA",
            "meta": "META",
            "netflix": "NFLX",
            "amd": "AMD",
            "intel": "INTC",
            "coca-cola": "KO",
            "walmart": "WMT",
            "disney": "DIS",
            "starbucks": "SBUX",
            "mcdonalds": "MCD",
            "nike": "NKE",
            "adobe": "ADBE",
            "salesforce": "CRM",
            "oracle": "ORCL",
            "cisco": "CSCO"
        }
        
        # Keywords that indicate market data requests
        self.market_keywords = [
            "price of", "current price", "stock price", "current value",
            "stock quote", "market value", "trading at", "worth",
            "stock market", "market cap", "market capitalization",
            "share price", "per share", "stock value", "current stock",
            "live price", "real-time", "today's price", "latest price"
        ]
        
        # Keywords that indicate sentiment requests
        self.sentiment_keywords = [
            "market sentiment", "investor sentiment", "trading sentiment",
            "market mood", "investor confidence", "market outlook",
            "trading sentiment", "market feeling", "investor attitude"
        ]
        
        # Keywords that indicate investment advice requests
        self.investment_keywords = [
            "good buy", "worth buying", "investment", "should i buy",
            "buy now", "investment opportunity", "stock recommendation",
            "buying advice", "investment advice", "stock analysis"
        ]
    
    def needs_market_data(self, question: str) -> bool:
        """Determine if question requires real-time market data"""
        question_lower = question.lower()
        
        # Check for market data keywords
        has_market_keywords = any(kw in question_lower for kw in self.market_keywords)
        
        # Check for ticker symbols
        has_tickers = bool(self.extract_tickers(question))
        
        # Check for company names
        has_company_names = any(name in question_lower for name in self.name_to_ticker.keys())
        
        return has_market_keywords or has_tickers or has_company_names
    
    def extract_tickers(self, question: str) -> List[str]:
        """Extract ticker symbols from question"""
        # Pattern for ticker symbols (2-5 uppercase letters)
        ticker_pattern = r'\b[A-Z]{2,5}\b'
        tickers = re.findall(ticker_pattern, question)
        
        # Filter out common non-ticker words
        non_tickers = {'THE', 'AND', 'FOR', 'ARE', 'YOU', 'CAN', 'HOW', 'WHAT', 'WHEN', 'WHERE', 'WHY'}
        return [ticker for ticker in tickers if ticker not in non_tickers]
    
    def extract_company_info(self, question: str) -> Dict[str, str]:
        """Extract company name and ticker from question"""
        question_lower = question.lower()
        
        # Find company names in the question
        found_companies = []
        for name, ticker in self.name_to_ticker.items():
            if name in question_lower:
                found_companies.append((name, ticker))
        
        # Find ticker symbols
        tickers = self.extract_tickers(question)
        
        # Combine and deduplicate
        companies = {}
        for name, ticker in found_companies:
            companies[ticker] = name.title()
        
        for ticker in tickers:
            if ticker not in companies:
                companies[ticker] = ticker
        
        return companies
    
    def classify_question_type(self, question: str) -> Dict[str, bool]:
        """Classify what type of market information is requested"""
        question_lower = question.lower()
        
        return {
            "needs_price": any(kw in question_lower for kw in self.market_keywords),
            "needs_sentiment": any(kw in question_lower for kw in self.sentiment_keywords),
            "needs_advice": any(kw in question_lower for kw in self.investment_keywords),
            "needs_market_data": self.needs_market_data(question)
        }
    
    def build_market_context(self, question: str) -> Dict[str, any]:
        """Build context for market data requests"""
        companies = self.extract_company_info(question)
        question_type = self.classify_question_type(question)
        
        return {
            "companies": companies,
            "tickers": list(companies.keys()),
            "question_type": question_type,
            "primary_ticker": list(companies.keys())[0] if companies else None,
            "company_names": list(companies.values())
        }
    
    def is_stock_specific(self, question: str) -> bool:
        """Check if question is about a specific stock"""
        return bool(self.extract_company_info(question))
    
    def get_question_complexity(self, question: str) -> str:
        """Determine question complexity based on content"""
        question_lower = question.lower()
        
        # Count question components
        components = 0
        if self.needs_market_data(question):
            components += 1
        if any(kw in question_lower for kw in self.sentiment_keywords):
            components += 1
        if any(kw in question_lower for kw in self.investment_keywords):
            components += 1
        
        # Complexity based on components
        if components >= 3:
            return "advanced"
        elif components >= 2:
            return "intermediate"
        else:
            return "beginner"
    
    def extract_price_requests(self, question: str) -> List[str]:
        """Extract specific price-related requests"""
        question_lower = question.lower()
        requests = []
        
        if "price" in question_lower:
            requests.append("current_price")
        if "market cap" in question_lower or "market capitalization" in question_lower:
            requests.append("market_cap")
        if "volume" in question_lower:
            requests.append("volume")
        if "change" in question_lower or "movement" in question_lower:
            requests.append("price_change")
        if "high" in question_lower or "low" in question_lower:
            requests.append("high_low")
        
        return requests
