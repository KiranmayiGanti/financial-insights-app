import openai
import logging
from typing import List, Dict, Any, Optional
from app.core.config import settings

logger = logging.getLogger(__name__)

class OpenAIService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.model = settings.OPENAI_MODEL
        self.max_tokens = settings.OPENAI_MAX_TOKENS
        self.temperature = settings.OPENAI_TEMPERATURE
        
        if self.api_key:
            openai.api_key = self.api_key
        else:
            logger.warning("OpenAI API key not configured")
    
    async def generate_financial_insight(
        self, 
        symbol: str, 
        market_data: Dict[str, Any],
        context: str = ""
    ) -> Optional[Dict[str, Any]]:
        """Generate AI-powered financial insights for a stock symbol"""
        if not self.api_key:
            logger.warning("OpenAI API key not configured")
            return None
        
        try:
            # Prepare the prompt for financial analysis
            prompt = self._create_financial_analysis_prompt(symbol, market_data, context)
            
            # Use the new OpenAI API format
            client = openai.OpenAI(api_key=self.api_key)
            response = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a professional financial analyst with expertise in stock market analysis. Provide clear, actionable insights based on the data provided. Focus on key metrics, trends, and potential risks/opportunities."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )
            
            if response.choices and len(response.choices) > 0:
                insight = response.choices[0].message.content
                return {
                    "symbol": symbol,
                    "insight": insight,
                    "model": self.model,
                    "confidence_score": 0.85,  # Placeholder confidence score
                    "analysis_type": "ai_generated",
                    "market_data_used": list(market_data.keys())
                }
            else:
                logger.error("No response from OpenAI API")
                return None
                
        except Exception as e:
            logger.error(f"Error generating financial insight: {e}")
            return None
    
    async def analyze_market_sentiment(
        self, 
        news_articles: List[Dict[str, Any]], 
        symbol: str = None
    ) -> Optional[Dict[str, Any]]:
        """Analyze market sentiment from news articles"""
        if not self.api_key:
            logger.warning("OpenAI API key not configured")
            return None
        
        try:
            # Prepare news content for analysis
            news_content = self._prepare_news_content(news_articles)
            
            prompt = f"""
            Analyze the sentiment of the following financial news articles:
            
            {news_content}
            
            Provide a sentiment analysis including:
            1. Overall sentiment (bullish, bearish, neutral)
            2. Confidence level (0-100%)
            3. Key factors influencing sentiment
            4. Potential market impact
            5. Risk assessment
            """
            
            # Use the new OpenAI API format
            client = openai.OpenAI(api_key=self.api_key)
            response = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a financial sentiment analyst. Analyze the sentiment of financial news articles and provide insights on market impact."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )
            
            if response.choices and len(response.choices) > 0:
                analysis = response.choices[0].message.content
                return {
                    "symbol": symbol,
                    "sentiment_analysis": analysis,
                    "model": self.model,
                    "articles_analyzed": len(news_articles),
                    "analysis_type": "sentiment"
                }
            else:
                logger.error("No response from OpenAI API")
                return None
                
        except Exception as e:
            logger.error(f"Error analyzing market sentiment: {e}")
            return None
    
    async def generate_investment_recommendations(
        self, 
        portfolio_data: Dict[str, Any],
        risk_profile: str = "moderate"
    ) -> Optional[Dict[str, Any]]:
        """Generate AI-powered investment recommendations"""
        if not self.api_key:
            logger.warning("OpenAI API key not configured")
            return None
        
        try:
            prompt = f"""
            Based on the following portfolio data and risk profile, provide investment recommendations:
            
            Portfolio Data: {portfolio_data}
            Risk Profile: {risk_profile}
            
            Provide recommendations including:
            1. Portfolio allocation suggestions
            2. Risk management strategies
            3. Diversification opportunities
            4. Potential adjustments
            5. Long-term considerations
            """
            
            # Use the new OpenAI API format
            client = openai.OpenAI(api_key=self.api_key)
            response = await client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a certified financial advisor. Provide personalized investment recommendations based on portfolio data and risk profile."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )
            
            if response.choices and len(response.choices) > 0:
                recommendations = response.choices[0].message.content
                return {
                    "recommendations": recommendations,
                    "risk_profile": risk_profile,
                    "model": self.model,
                    "analysis_type": "investment_advice"
                }
            else:
                logger.error("No response from OpenAI API")
                return None
                
        except Exception as e:
            logger.error(f"Error generating investment recommendations: {e}")
            return None
    
    def _create_financial_analysis_prompt(
        self, 
        symbol: str, 
        market_data: Dict[str, Any], 
        context: str
    ) -> str:
        """Create a structured prompt for financial analysis"""
        prompt = f"""
        Analyze the following stock data for {symbol}:
        
        Market Data:
        {market_data}
        
        Additional Context:
        {context}
        
        Provide a comprehensive analysis including:
        1. Key performance indicators
        2. Technical analysis insights
        3. Fundamental analysis
        4. Risk assessment
        5. Investment outlook
        6. Actionable recommendations
        
        Format your response in a clear, structured manner.
        """
        return prompt
    
    def _prepare_news_content(self, news_articles: List[Dict[str, Any]]) -> str:
        """Prepare news articles content for analysis"""
        content = ""
        for i, article in enumerate(news_articles[:5], 1):  # Limit to 5 articles
            title = article.get("title", "No title")
            description = article.get("description", "No description")
            content += f"Article {i}:\nTitle: {title}\nDescription: {description}\n\n"
        return content
    
    async def test_connection(self) -> bool:
        """Test OpenAI API connection"""
        if not self.api_key:
            return False
        
        try:
            # Use the new OpenAI API format
            client = openai.OpenAI(api_key=self.api_key)
            response = await client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "Hello"}],
                max_tokens=10
            )
            return response.choices is not None
        except Exception as e:
            logger.error(f"OpenAI connection test failed: {e}")
            return False
