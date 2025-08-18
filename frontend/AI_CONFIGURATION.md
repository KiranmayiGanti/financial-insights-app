# AI Service Configuration Guide

## Setting Up Real AI Integration

To enable real AI capabilities in your financial analytics platform, follow these steps:

### 1. Environment Variables

Create a `.env.local` file in the `frontend` directory with the following variables:

```bash
# OpenAI API Configuration
REACT_APP_OPENAI_API_KEY=your_openai_api_key_here
REACT_APP_AI_API_URL=https://api.openai.com/v1

# Alternative AI Services (uncomment and configure as needed)
# REACT_APP_ANTHROPIC_API_KEY=your_anthropic_api_key_here
# REACT_APP_ANTHROPIC_API_URL=https://api.anthropic.com

# Financial Data APIs (optional)
# REACT_APP_FINANCIAL_API_KEY=your_financial_api_key_here
# REACT_APP_MARKET_DATA_URL=https://api.marketdata.com

# Backend Configuration
REACT_APP_BACKEND_URL=http://localhost:8000
REACT_APP_WEBSOCKET_URL=ws://localhost:8000/ws

# Feature Flags
REACT_APP_ENABLE_REAL_AI=true
REACT_APP_ENABLE_MARKET_DATA=true
REACT_APP_ENABLE_PORTFOLIO_ANALYSIS=true
```

### 2. Get OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and paste it in your `.env.local` file

### 3. API Usage Costs

- **GPT-4o-mini**: ~$0.00015 per 1K input tokens, ~$0.0006 per 1K output tokens
- **Typical financial analysis**: 50-200 tokens per response
- **Estimated cost per chat**: $0.01 - $0.05

### 4. Testing the Integration

1. Start your development server
2. Open the AI chat interface
3. Look for "Real AI" status indicator (green chip)
4. Ask a financial question
5. Check console for "✅ Real AI response received" message

### 5. Fallback Mode

If the AI service fails or isn't configured:
- The system automatically falls back to enhanced simulation
- You'll see "Live Mode" status indicator (yellow chip)
- Responses will still be informative but not dynamically generated

### 6. Troubleshooting

**Common Issues:**
- **"AI service not configured"**: Check your `.env.local` file and API key
- **"OpenAI API error"**: Verify your API key and check OpenAI service status
- **Rate limiting**: OpenAI has rate limits; wait a moment and try again

**Debug Steps:**
1. Check browser console for error messages
2. Verify API key is correct
3. Ensure `.env.local` is in the right directory
4. Restart development server after changing environment variables

### 7. Security Notes

- Never commit your `.env.local` file to version control
- Keep your API keys secure and private
- Consider using environment variables in production deployments
- Monitor your API usage to control costs

### 8. Production Deployment

For production deployment:
- Set environment variables in your hosting platform (Vercel, Netlify, etc.)
- Use production-grade API keys
- Implement proper rate limiting and error handling
- Consider using a backend proxy for additional security

## What You Get with Real AI

✅ **Dynamic Responses**: AI-generated financial analysis based on your questions
✅ **Context Awareness**: AI considers your portfolio and market context
✅ **Real-time Analysis**: Current market insights and trends
✅ **Personalized Advice**: Tailored recommendations based on your situation
✅ **Professional Quality**: Expert-level financial guidance
✅ **Cost Effective**: Affordable AI analysis for financial planning

## Example Questions to Test

- "What's the current market outlook for technology stocks?"
- "How should I diversify my portfolio for retirement?"
- "Explain the impact of inflation on different asset classes"
- "What are the risks of investing in emerging markets?"
- "How do I calculate and interpret P/E ratios?"
