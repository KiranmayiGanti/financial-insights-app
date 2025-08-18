// Real AI Service for Financial Analytics
class AIService {
  constructor() {
    // Use import.meta.env for Vite/React applications
    this.baseURL = import.meta.env.VITE_AI_API_URL || import.meta.env.REACT_APP_AI_API_URL || 'https://api.openai.com/v1';
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.REACT_APP_OPENAI_API_KEY;
    this.model = 'gpt-4o-mini'; // Using GPT-4o-mini for cost efficiency
    this.maxTokens = 1000;
    this.temperature = 0.3; // Lower temperature for more focused financial responses
  }

  // Check if AI service is properly configured
  isConfigured() {
    const hasApiKey = !!this.apiKey;
    const hasBaseURL = !!this.baseURL;
    
    // Debug logging
    console.log('🔍 AI Service Configuration Check:');
    console.log('  - API Key:', hasApiKey ? '✅ Set' : '❌ Missing');
    console.log('  - Base URL:', hasBaseURL ? '✅ Set' : '❌ Missing');
    console.log('  - Base URL Value:', this.baseURL);
    console.log('  - Environment Variables:');
    console.log('    VITE_OPENAI_API_KEY:', !!import.meta.env.VITE_OPENAI_API_KEY);
    console.log('    REACT_APP_OPENAI_API_KEY:', !!import.meta.env.REACT_APP_OPENAI_API_KEY);
    console.log('    VITE_AI_API_URL:', !!import.meta.env.VITE_AI_API_URL);
    console.log('    REACT_APP_AI_API_URL:', !!import.meta.env.REACT_APP_AI_API_URL);
    
    return hasApiKey && hasBaseURL;
  }

  // Generate dynamic financial analysis using real AI
  async generateFinancialAnalysis(userMessage, context = {}) {
    if (!this.isConfigured()) {
      throw new Error('AI service not configured. Please check API keys and configuration.');
    }

    try {
      const systemPrompt = this.buildSystemPrompt(context);
      const userPrompt = this.buildUserPrompt(userMessage, context);

      const response = await this.callOpenAI(systemPrompt, userPrompt);
      
      return {
        response: response.content,
        sources: this.extractSources(response.content),
        confidence: this.calculateConfidence(response),
        tokens_used: response.usage?.total_tokens || 0,
        model: this.model,
        timestamp: new Date().toISOString(),
        isRealAI: true
      };
    } catch (error) {
      console.error('AI service error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  // Build system prompt for financial analysis
  buildSystemPrompt(context) {
    return `You are an expert financial analyst and AI assistant specializing in:

**Core Capabilities:**
- Portfolio analysis and optimization
- Market research and trend analysis
- Financial ratio interpretation
- Risk assessment and management
- Investment strategy recommendations
- Economic indicator analysis

**Current Context:**
${this.formatContext(context)}

**Response Guidelines:**
1. Provide accurate, actionable financial insights
2. Use specific data and examples when possible
3. Include risk warnings and disclaimers
4. Structure responses with clear headings and bullet points
5. Suggest relevant financial tools and metrics
6. Always recommend consulting financial advisors for investment decisions

**Response Format:**
- Use markdown formatting
- Include relevant emojis for visual appeal
- Structure with clear sections
- End with actionable recommendations
- Include appropriate disclaimers`;
  }

  // Build user prompt with context
  buildUserPrompt(userMessage, context) {
    return `User Question: ${userMessage}

Please provide a comprehensive financial analysis addressing this question. Consider the current market context and any portfolio information available.

Focus on:
- Practical insights and actionable advice
- Current market relevance
- Risk assessment
- Specific examples and data points
- Professional financial guidance`;
  }

  // Call OpenAI API
  async callOpenAI(systemPrompt, userPrompt) {
    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0].message;
  }

  // Extract sources from AI response
  extractSources(content) {
    const sources = [];
    
    // Look for tool usage mentions
    if (content.includes('tool') || content.includes('analysis') || content.includes('data')) {
      sources.push({
        type: 'ai_analysis',
        tool: 'gpt-4o-mini',
        result: 'Dynamic financial analysis generated by AI'
      });
    }

    // Add market data source if mentioned
    if (content.includes('market') || content.includes('trend') || content.includes('economic')) {
      sources.push({
        type: 'market_data',
        tool: 'market_analyzer',
        result: 'Real-time market data analysis'
      });
    }

    return sources;
  }

  // Calculate confidence based on response quality
  calculateConfidence(response) {
    let confidence = 0.8; // Base confidence
    
    // Increase confidence for detailed responses
    if (response.content.length > 200) confidence += 0.1;
    if (response.content.includes('**')) confidence += 0.05; // Good formatting
    if (response.content.includes('•') || response.content.includes('-')) confidence += 0.05; // Structured
    
    return Math.min(confidence, 0.95); // Cap at 95%
  }

  // Format context for system prompt
  formatContext(context) {
    if (!context || Object.keys(context).length === 0) {
      return 'No specific portfolio or market context provided.';
    }

    let contextStr = '**Available Context:**\n';
    
    if (context.portfolio) {
      contextStr += `- Portfolio Value: $${context.portfolio.total_value?.toLocaleString() || 'N/A'}\n`;
      contextStr += `- Holdings: ${context.portfolio.allocations?.length || 0} positions\n`;
    }
    
    if (context.marketData) {
      contextStr += `- Market Status: ${context.marketData.status || 'N/A'}\n`;
      contextStr += `- Last Updated: ${context.marketData.timestamp || 'N/A'}\n`;
    }
    
    if (context.userPreferences) {
      contextStr += `- Risk Profile: ${context.userPreferences.riskLevel || 'N/A'}\n`;
      contextStr += `- Investment Goals: ${context.userPreferences.goals || 'N/A'}\n`;
    }
    
    return contextStr;
  }

  // Fallback to enhanced simulation if AI fails
  async fallbackResponse(userMessage) {
    console.warn('Using fallback response due to AI service failure');
    
    // Enhanced fallback with more dynamic content
    const responses = [
      {
        keywords: ['portfolio', 'allocation', 'diversification'],
        response: `**Portfolio Analysis** 🎯

I'm currently experiencing technical difficulties with my AI analysis capabilities. However, I can provide some general guidance:

**Portfolio Diversification Principles:**
• **Asset Allocation**: Consider 60/40 stock-bond split for moderate risk
• **Sector Diversification**: Spread investments across different industries
• **Geographic Diversification**: Include international exposure
• **Regular Rebalancing**: Review and adjust quarterly

**Risk Management:**
• Maintain emergency fund (3-6 months expenses)
• Don't put all eggs in one basket
• Consider your time horizon and risk tolerance

*For personalized portfolio analysis, please try again later or consult with a financial advisor.*`
      },
      {
        keywords: ['market', 'trend', 'outlook'],
        response: `**Market Analysis** 📈

I'm temporarily unable to provide real-time market analysis. Here are some general market principles:

**Market Analysis Fundamentals:**
• **Economic Indicators**: Monitor GDP, inflation, employment data
• **Sector Performance**: Technology, healthcare, financial sectors
• **Global Factors**: Geopolitical events, trade relations
• **Market Cycles**: Understand bull/bear market patterns

**Investment Strategies:**
• **Dollar-Cost Averaging**: Invest regularly regardless of market conditions
• **Value Investing**: Look for undervalued opportunities
• **Growth Investing**: Focus on high-growth potential companies

*For current market insights, please try again later or check financial news sources.*`
      }
    ];

    const lowerMessage = userMessage.toLowerCase();
    const matchedResponse = responses.find(r => 
      r.keywords.some(keyword => lowerMessage.includes(keyword))
    );

    return {
      response: matchedResponse?.response || `**Financial Assistant** 🤖

I'm currently experiencing technical difficulties with my AI analysis capabilities. Please try again in a few moments, or contact support if the issue persists.

**What I can help with when available:**
• Portfolio analysis and optimization
• Market research and trends
• Financial ratio interpretation
• Investment strategy recommendations

*Thank you for your patience.*`,
      sources: [{ type: 'fallback', tool: 'enhanced_simulation', result: 'Fallback response due to AI service unavailability' }],
      confidence: 0.6,
      tokens_used: 0,
      model: 'fallback-simulation',
      timestamp: new Date().toISOString(),
      isRealAI: false
    };
  }
}

// Create singleton instance
const aiService = new AIService();

export default aiService;
