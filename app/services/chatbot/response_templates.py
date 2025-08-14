#!/usr/bin/env python3
"""
Response Templates for Enhanced Chatbot Agent
Provides structured templates for different types of market data responses
"""

from typing import Dict, Any, List
from datetime import datetime

class ResponseTemplates:
    """Templates for generating structured market data responses"""
    
    @staticmethod
    def generate_stock_price_response(market_data: Dict[str, Any], company_name: str = None) -> str:
        """Generate response for stock price questions"""
        ticker = market_data.get("ticker", "Unknown")
        company_name = company_name or ticker
        
        if not market_data.get("reliable", False):
            return f"""
📊 **{company_name} ({ticker})** - Data Unavailable
⚠️ **Status**: {market_data.get('disclaimer', 'Unable to fetch current data')}
💡 **Recommendation**: Please check financial websites for real-time quotes
"""
        
        price = market_data.get("price", 0)
        change = market_data.get("change", 0)
        change_percent = market_data.get("change_percent", 0)
        volume = market_data.get("volume", 0)
        source = market_data.get("source", "unknown")
        updated = market_data.get("updated", "unknown")
        
        # Format change with arrow and color indicators
        if change > 0:
            change_indicator = "📈"
            change_text = f"+${change:.2f} (+{change_percent:.2f}%)"
        elif change < 0:
            change_indicator = "📉"
            change_text = f"${change:.2f} ({change_percent:.2f}%)"
        else:
            change_indicator = "➡️"
            change_text = "$0.00 (0.00%)"
        
        return f"""
📊 **{company_name} ({ticker})** - Real-Time Data
💰 **Current Price**: ${price:.2f} {change_indicator}
📈 **Change**: {change_text}
📊 **Volume**: {volume:,} shares
🕒 **Updated**: {updated}
📡 **Source**: {source.title()}
"""
    
    @staticmethod
    def generate_market_sentiment_response(sentiment_data: Dict[str, Any], company_name: str = None) -> str:
        """Generate response for market sentiment questions"""
        ticker = sentiment_data.get("ticker", "Unknown")
        company_name = company_name or ticker
        sentiment = sentiment_data.get("sentiment", "unknown")
        confidence = sentiment_data.get("confidence", "low")
        
        # Sentiment emojis
        sentiment_emojis = {
            "bullish": "🚀",
            "bearish": "🔻", 
            "neutral": "➡️",
            "unknown": "❓"
        }
        
        emoji = sentiment_emojis.get(sentiment, "❓")
        
        if sentiment == "unknown":
            return f"""
🎭 **{company_name} ({ticker})** - Market Sentiment
❓ **Sentiment**: Unable to determine
⚠️ **Confidence**: {confidence}
💡 **Note**: Limited data available for sentiment analysis
"""
        
        change_percent = sentiment_data.get("change_percent", 0)
        volume_trend = sentiment_data.get("volume_trend", "normal")
        
        return f"""
🎭 **{company_name} ({ticker})** - Market Sentiment
{emoji} **Sentiment**: {sentiment.title()}
📊 **Price Change**: {change_percent:.2f}%
📈 **Volume Trend**: {volume_trend.title()}
🎯 **Confidence**: {confidence.title()}
"""
    
    @staticmethod
    def generate_investment_advice_response(
        market_data: Dict[str, Any], 
        sentiment_data: Dict[str, Any],
        company_name: str = None
    ) -> str:
        """Generate response for investment advice questions"""
        ticker = market_data.get("ticker", "Unknown")
        company_name = company_name or ticker
        
        if not market_data.get("reliable", False):
            return f"""
💡 **{company_name} ({ticker})** - Investment Analysis
⚠️ **Data Status**: Limited market data available
💼 **Recommendation**: Consult with a financial advisor for personalized advice
📚 **Note**: This analysis is based on limited information
"""
        
        price = market_data.get("price", 0)
        change_percent = market_data.get("change_percent", 0)
        sentiment = sentiment_data.get("sentiment", "neutral")
        
        # Generate basic investment insights
        if change_percent > 5:
            trend = "strong upward momentum"
            risk_level = "moderate to high"
        elif change_percent > 2:
            trend = "positive momentum"
            risk_level = "moderate"
        elif change_percent > -2:
            trend = "stable performance"
            risk_level = "low to moderate"
        elif change_percent > -5:
            trend = "declining performance"
            risk_level = "moderate to high"
        else:
            trend = "significant decline"
            risk_level = "high"
        
        return f"""
💡 **{company_name} ({ticker})** - Investment Analysis
💰 **Current Price**: ${price:.2f}
📈 **Recent Trend**: {trend} ({change_percent:.2f}%)
🎭 **Market Sentiment**: {sentiment.title()}
⚠️ **Risk Level**: {risk_level}

💼 **Investment Considerations**:
• **Technical Analysis**: {trend}
• **Market Sentiment**: {sentiment}
• **Price Movement**: {change_percent:.2f}% change
• **Risk Assessment**: {risk_level}

⚠️ **Important Disclaimer**: 
This analysis is for informational purposes only and should not be considered as investment advice. Always conduct your own research and consult with a qualified financial advisor before making investment decisions.
"""
    
    @staticmethod
    def generate_comprehensive_response(
        question: str,
        market_data: Dict[str, Any],
        sentiment_data: Dict[str, Any],
        company_name: str = None,
        additional_context: str = ""
    ) -> str:
        """Generate comprehensive response combining all data"""
        ticker = market_data.get("ticker", "Unknown")
        company_name = company_name or ticker
        
        # Build the response sections
        price_section = ResponseTemplates.generate_stock_price_response(market_data, company_name)
        sentiment_section = ResponseTemplates.generate_market_sentiment_response(sentiment_data, company_name)
        
        # Determine if we should include investment advice
        if "good buy" in question.lower() or "investment" in question.lower() or "advice" in question.lower():
            advice_section = ResponseTemplates.generate_investment_advice_response(
                market_data, sentiment_data, company_name
            )
        else:
            advice_section = ""
        
        # Combine sections
        response = f"{price_section}\n{sentiment_section}"
        
        if advice_section:
            response += f"\n{advice_section}"
        
        if additional_context:
            response += f"\n\n📚 **Additional Context**:\n{additional_context}"
        
        # Add data source disclaimer
        source = market_data.get("source", "unknown")
        if source == "polygon":
            disclaimer = "📡 Data provided by Polygon API (real-time)"
        elif source == "yfinance":
            disclaimer = "📡 Data provided by Yahoo Finance (delayed)"
        else:
            disclaimer = "⚠️ Data source: Limited availability"
        
        response += f"\n\n{disclaimer}"
        
        return response
    
    @staticmethod
    def format_market_data_summary(market_data: Dict[str, Any]) -> str:
        """Format market data as a summary string"""
        if not market_data.get("reliable", False):
            return "Data unavailable"
        
        price = market_data.get("price", 0)
        change_percent = market_data.get("change_percent", 0)
        
        if change_percent > 0:
            change_symbol = "+"
        else:
            change_symbol = ""
        
        return f"${price:.2f} ({change_symbol}{change_percent:.2f}%)"
    
    @staticmethod
    def generate_error_response(error: str, ticker: str = "Unknown") -> str:
        """Generate response when errors occur"""
        return f"""
❌ **Error Retrieving Data for {ticker}**
⚠️ **Issue**: {error}
💡 **Recommendation**: 
• Check your internet connection
• Verify the ticker symbol is correct
• Try again in a few minutes
• Contact support if the issue persists
"""

    @staticmethod
    def generate_advanced_metrics_response(
        advanced_metrics: Dict[str, Any], 
        company_name: str = None
    ) -> str:
        """Generate response for advanced financial metrics"""
        ticker = advanced_metrics.get("ticker", "Unknown")
        company_name = company_name or ticker
        
        if not advanced_metrics.get("reliable", False):
            return f"""
📊 **{company_name} ({ticker})** - Advanced Metrics
⚠️ **Status**: {advanced_metrics.get('disclaimer', 'Unable to fetch advanced metrics')}
💡 **Recommendation**: Please check financial websites for detailed analysis
"""
        
        fundamentals = advanced_metrics.get("fundamentals", {})
        technical = advanced_metrics.get("technical_indicators", {})
        
        # Format P/E ratio
        pe_ratio = fundamentals.get("pe_ratio")
        pe_display = f"${pe_ratio:.2f}" if pe_ratio else "N/A"
        
        # Format RSI with interpretation
        rsi = technical.get("rsi", 50)
        rsi_status = technical.get("rsi_status", "neutral")
        rsi_emoji = "🔴" if rsi_status == "overbought" else "🟢" if rsi_status == "oversold" else "🟡"
        
        # Format MACD
        macd = technical.get("macd", 0)
        macd_signal = technical.get("macd_signal", 0)
        macd_status = technical.get("macd_status", "neutral")
        macd_emoji = "📈" if macd_status == "bullish" else "📉" if macd_status == "bearish" else "➡️"
        
        # Format market cap safely
        market_cap = fundamentals.get("marketCap")
        market_cap_display = f"${market_cap:,.0f}M" if market_cap else "N/A"
        
        # Format SMA values safely
        sma_20 = technical.get("sma_20")
        sma_20_display = f"${sma_20:.2f}" if sma_20 else "N/A"
        
        sma_50 = technical.get("sma_50")
        sma_50_display = f"${sma_50:.2f}" if sma_50 else "N/A"
        
        return f"""
📊 **{company_name} ({ticker})** - Advanced Financial Metrics
💰 **Valuation Metrics**:
   • **P/E Ratio**: {pe_display}
   • **Forward P/E**: {fundamentals.get('forwardPE', 'N/A')}
   • **Price/Book**: {fundamentals.get('priceToBook', 'N/A')}
   • **Market Cap**: {market_cap_display}

📈 **Technical Indicators**:
   • **RSI (14)**: {rsi:.2f} {rsi_emoji} ({rsi_status.title()})
   • **MACD**: {macd:.4f} {macd_emoji} ({macd_status.title()})
   • **Signal Line**: {macd_signal:.4f}
   • **SMA 20**: {sma_20_display}
   • **SMA 50**: {sma_50_display}

📊 **Data Source**: {advanced_metrics.get('source', 'unknown').title()}
🕒 **Updated**: {advanced_metrics.get('updated', 'unknown')}
"""
    
    @staticmethod
    def generate_technical_analysis_response(
        question: str,
        market_data: Dict[str, Any],
        advanced_metrics: Dict[str, Any],
        company_name: str = None
    ) -> str:
        """Generate comprehensive technical analysis response"""
        ticker = market_data.get("ticker", "Unknown")
        company_name = company_name or ticker
        
        # Build the response sections
        price_section = ResponseTemplates.generate_stock_price_response(market_data, company_name)
        advanced_section = ResponseTemplates.generate_advanced_metrics_response(advanced_metrics, company_name)
        
        # Add technical analysis insights
        technical = advanced_metrics.get("technical_indicators", {})
        rsi = technical.get("rsi", 50)
        rsi_status = technical.get("rsi_status", "neutral")
        macd_status = technical.get("macd_status", "neutral")
        
        # Generate technical insights
        technical_insights = f"""
💡 **Technical Analysis Summary**:
   • **RSI Status**: {rsi_status.title()} ({rsi:.2f})
   • **MACD Status**: {macd_status.title()}
   • **Trend Analysis**: {ResponseTemplates._get_trend_analysis(technical)}
   • **Support/Resistance**: {ResponseTemplates._get_support_resistance(technical)}
"""
        
        # Combine sections
        response = f"{price_section}\n{advanced_section}\n{technical_insights}"
        
        # Add data source disclaimer
        source = market_data.get("source", "unknown")
        if source == "polygon":
            disclaimer = "📡 Data provided by Polygon API (real-time)"
        elif source == "yfinance":
            disclaimer = "📡 Data provided by Yahoo Finance (delayed)"
        else:
            disclaimer = "⚠️ Data source: Limited availability"
        
        response += f"\n\n{disclaimer}"
        
        return response
    
    @staticmethod
    def _get_trend_analysis(technical: Dict[str, Any]) -> str:
        """Generate trend analysis based on technical indicators"""
        sma_20 = technical.get("sma_20")
        sma_50 = technical.get("sma_50")
        rsi = technical.get("rsi", 50)
        
        if sma_20 and sma_50:
            if sma_20 > sma_50:
                trend = "Bullish (20-day above 50-day)"
            else:
                trend = "Bearish (20-day below 50-day)"
        else:
            trend = "Insufficient data"
        
        # Add RSI context
        if rsi > 70:
            trend += " - Overbought conditions"
        elif rsi < 30:
            trend += " - Oversold conditions"
        
        return trend
    
    @staticmethod
    def _get_support_resistance(technical: Dict[str, Any]) -> str:
        """Generate support/resistance levels based on technical indicators"""
        sma_20 = technical.get("sma_20")
        sma_50 = technical.get("sma_50")
        
        if sma_20 and sma_50:
            support = min(sma_20, sma_50)
            resistance = max(sma_20, sma_50)
            return f"Support: ${support:.2f}, Resistance: ${resistance:.2f}"
        else:
            return "Insufficient data for support/resistance levels"
