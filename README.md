# Financial Analytics Platform

A comprehensive, production-ready financial analytics platform built with React, TypeScript, and advanced AI integration. This platform provides real-time portfolio analysis, AI-powered portfolio optimization, sentiment analysis, market data visualization, and intelligent financial insights.

## 🚀 **Features**

### **🎯 Portfolio Optimization & Risk Management**
- **AI-Powered Portfolio Optimization**: Professional-grade portfolio optimization algorithm with real-time parameter adjustment
- **Interactive Risk Management**: Risk tolerance slider (1-10 scale), investment goal selector, time horizon configuration
- **Real-Time Re-optimization**: Adjust parameters and re-optimize portfolios instantly without page refresh
- **Professional Charts**: Interactive pie charts, line charts, and bar charts using Recharts
- **Risk Metrics**: Comprehensive risk assessment, volatility analysis, and Sharpe ratio calculations
- **Actionable Recommendations**: Buy/sell suggestions with allocation change indicators

### **📚 Comprehensive Help System**
- **Contextual Help Guides**: Tab-specific help content with pro tips and usage instructions
- **Multiple Display Variants**: Default (accordion), compact (icon), and inline (alert) help formats
- **User Onboarding**: Step-by-step guidance for every feature and tab
- **Pro Tips**: Expert advice and best practices for financial analysis

### **🛠️ Production-Ready Configuration**
- **Environment-Aware Tabs**: Automatic tab management based on development vs. production mode
- **Production Tabs**: Dashboard, Real-Time Data, Advanced Analytics, Portfolio Optimizer, Advanced Features, Performance Dashboard
- **Development Tabs**: API Testing, System Test, Error Recovery, Performance, Integration
- **Smart Tab Filtering**: Automatic tab visibility based on NODE_ENV and hostname

### **🤖 AI-Powered Financial Analysis**
- **LangChain Integration**: Advanced chatbot with financial context awareness
- **Hybrid Search**: Combines vector search (Weaviate) and graph search (Neo4j)
- **Context-Aware Responses**: Intelligent financial analysis based on user queries
- **Real-Time Market Data**: Live financial data integration and analysis

### **📊 Advanced Analytics & Real-Time Data**
- **Market Data Streaming**: Live market data with WebSocket streaming and SWR caching
- **Sentiment Analysis**: Advanced news sentiment feed with market impact correlation
- **Portfolio Performance**: Real-time portfolio tracking and performance analysis
- **Risk Assessment**: Comprehensive risk profiling and portfolio optimization

### **🏗️ Performance & Reliability**
- **Error Boundaries**: Robust error handling with graceful degradation
- **Performance Monitoring**: Real-time metrics and automatic optimization
- **Memory Management**: Memory leak detection and prevention
- **Network Resilience**: Offline support and automatic reconnection handling

## 🏗️ **Architecture**

### **Frontend Stack**
- **React 18** with TypeScript for type safety
- **Material-UI (MUI)** for consistent design system
- **Recharts** for professional financial charts and visualizations
- **SWR** for data fetching and caching
- **WebSocket** for real-time data streaming

### **AI & Data Services**
- **OpenAI Integration**: Embeddings and LLM generation
- **LangChain**: Advanced chatbot and AI agent capabilities
- **Weaviate**: Vector database for semantic search
- **Neo4j**: Graph database for financial relationships
- **FinBERT**: Financial sentiment analysis

### **Data Sources**
- **Polygon**: Real-time and historical market data
- **Finnhub**: Financial data and news
- **FinancialModelingPrep**: Company financials and ratios
- **MarketStack**: Market data and indices
- **NewsAPI**: Financial news and sentiment
- **Tiingo**: Alternative data and research

### **Data Visualization**
- **Recharts**: Interactive portfolio and market data charts
- **Real-Time Updates**: Live data streaming with performance optimization
- **Responsive Design**: Mobile-first design with adaptive layouts

## 📦 **Installation**

```bash
# Clone the repository
git clone <repository-url>
cd Attempt2

# Install backend dependencies
pip install -r requirements.txt

# Install frontend dependencies
cd frontend
npm install

# Set up environment variables
cp ../env.example ../.env
# Edit .env with your configuration

# Start backend server
cd ..
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Start frontend development server (in another terminal)
cd frontend
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## 🔧 **Configuration**

### **Environment Variables**
```bash
# AI Services
OPENAI_API_KEY=your_openai_api_key

# Data Sources
POLYGON_API_KEY=your_polygon_key
FINNHUB_API_KEY=your_finnhub_key
FINANCIALMODELINGPREP_API_KEY=your_fmp_key
MARKETSTACK_API_KEY=your_marketstack_key
NEWS_API_KEY=your_news_api_key
TIINGO_API_KEY=your_tiingo_key

# Database Services
WEAVIATE_URL=your_weaviate_url
NEO4J_URI=your_neo4j_uri
NEO4J_USERNAME=your_neo4j_username
NEO4J_PASSWORD=your_neo4j_password

# Performance Settings
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_ERROR_RECOVERY=true
ENABLE_INTEGRATION_TESTING=true
```

## 🎯 **Usage Examples**

### **Portfolio Optimization**
```jsx
import { PortfolioOptimizer } from './components/PortfolioOptimizer';

function App() {
  return (
    <PortfolioOptimizer
      enableRealTime={true}
      enableRiskAssessment={true}
      enablePerformanceTracking={true}
    />
  );
}
```

### **AI Chat Interface**
```jsx
import { LangChainChat } from './components/LangChainChat';

function App() {
  return (
    <LangChainChat
      enableContextPersistence={true}
      enableSourceAttribution={true}
      enablePerformanceOptimization={true}
    />
  );
}
```

### **Help Guide Integration**
```jsx
import { HelpGuide } from './components/HelpGuide';

function MyTab() {
  return (
    <div>
      <HelpGuide tabName="portfolio-optimizer" variant="inline" />
      {/* Tab content */}
    </div>
  );
}
```

### **Production vs Development Tabs**
```jsx
// Tabs automatically show/hide based on environment
const isDevelopment = process.env.NODE_ENV === 'development' || 
                     window.location.hostname === 'localhost';

// Production tabs (always visible)
const PRODUCTION_TABS = [
  { label: 'Dashboard', key: 'dashboard' },
  { label: 'Portfolio Optimizer', key: 'portfolio-optimizer' },
  { label: 'Advanced Analytics', key: 'advanced-analytics' }
];

// Development tabs (only in development)
const DEVELOPMENT_TABS = [
  { label: 'API Testing', key: 'api-testing' },
  { label: 'System Test', key: 'system-test' }
];
```

## 🧪 **Testing & Development**

### **Comprehensive Testing Suite**
```bash
# Run Portfolio Optimizer tests
python test_portfolio_optimizer_functionality.py

# Run Re-optimize button tests
python test_reoptimize_button.py

# Run Help Guide integration tests
python test_help_guides.py

# Run comprehensive final demo
python final_demo.py
```

### **Test Results**
- **Portfolio Optimizer**: ✅ 100% functional with AI optimization
- **Re-optimize Button**: ✅ Real-time parameter adjustment
- **Help Guides**: ✅ Comprehensive user guidance
- **Production Config**: ✅ Environment-aware tab management
- **Frontend Build**: ✅ Successful production build
- **Overall**: ✅ 10/10 tests passing, deployment ready

## 🚀 **Deployment**

### **Vercel Deployment**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod
```

### **Production Features**
- **Environment Detection**: Automatic production vs. development mode
- **Tab Management**: Smart tab visibility based on environment
- **Performance Optimization**: Production-optimized builds
- **Error Handling**: Robust error boundaries and recovery
- **Help System**: Comprehensive user guidance

## 📊 **Key Capabilities**

### **Portfolio Optimization Engine**
- **Risk Tolerance**: 1-10 scale with real-time adjustment
- **Investment Goals**: Growth, Income, Balanced, Capital Preservation
- **Time Horizons**: 1-3, 3-5, 5-10, 10+ years
- **AI Algorithm**: Advanced optimization with multiple parameters
- **Real-Time Updates**: Instant portfolio re-optimization
- **Professional Charts**: Interactive visualizations and analysis

### **AI-Powered Features**
- **Financial Chat**: Context-aware financial analysis
- **Hybrid Search**: Vector + graph database integration
- **Sentiment Analysis**: News sentiment and market impact
- **Portfolio Insights**: AI-generated investment recommendations

### **Production Features**
- **Environment Management**: Development vs. production configurations
- **Tab Filtering**: Smart tab visibility and management
- **Help System**: Comprehensive user guidance and onboarding
- **Error Recovery**: Robust error handling and graceful degradation

## 🎓 **Capstone Project Features**

### **Professional Portfolio Management**
- **Real AI Optimization**: Not just demos, actual portfolio optimization algorithms
- **Interactive Parameters**: Real-time adjustment and re-optimization
- **Professional Charts**: Industry-standard financial visualizations
- **Risk Management**: Comprehensive risk assessment and mitigation

### **Advanced AI Integration**
- **LangChain Chatbot**: Sophisticated financial analysis capabilities
- **Hybrid Search**: Combines multiple data sources and search methods
- **Context Awareness**: Intelligent responses based on financial context
- **Real-Time Processing**: Live data analysis and insights

### **Production-Ready Platform**
- **Environment Management**: Professional deployment configuration
- **User Experience**: Comprehensive help guides and onboarding
- **Performance**: Optimized for production use
- **Scalability**: Built for real-world deployment

## 🔍 **Troubleshooting**

### **Common Issues**

#### **Portfolio Optimizer Not Working**
- Ensure all dependencies are installed
- Check that the component is properly imported
- Verify that sample data is loading correctly
- Check browser console for any errors

#### **Help Guides Not Displaying**
- Verify HelpGuide component is imported
- Check tabName prop matches expected values
- Ensure variant prop is correctly set
- Check for any JavaScript errors

#### **Production vs Development Tabs**
- Verify NODE_ENV is set correctly
- Check hostname detection logic
- Ensure TAB_CONFIG is properly configured
- Verify environment indicators are displaying

### **Debug Mode**
```javascript
// Enable debug mode in development
if (process.env.NODE_ENV === 'development') {
  console.log('Development mode enabled');
  console.log('All tabs available');
}
```

## 📈 **Roadmap**

### **Phase 1: Core Platform** ✅
- [x] Portfolio Optimization Engine
- [x] AI Chat Integration
- [x] Real-Time Market Data
- [x] Basic Analytics Dashboard

### **Phase 2: Advanced Features** ✅
- [x] Help Guide System
- [x] Production Configuration
- [x] Environment Management
- [x] Comprehensive Testing

### **Phase 3: Production Deployment** 🚧
- [x] Vercel Configuration
- [x] Production Build Testing
- [x] Environment-Aware Features
- [ ] Advanced Security Features
- [ ] Multi-tenant Support

### **Phase 4: Enterprise Features** 📋
- [ ] Advanced Machine Learning
- [ ] Custom Algorithm Development
- [ ] Advanced Risk Modeling
- [ ] Regulatory Compliance Tools

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### **Development Guidelines**
- Follow TypeScript best practices
- Include comprehensive error handling
- Add performance monitoring where appropriate
- Write tests for new features
- Update documentation for API changes
- Ensure mobile responsiveness

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **OpenAI**: For advanced AI capabilities
- **LangChain**: For sophisticated AI agent framework
- **React Team**: For the excellent React framework
- **Material-UI**: For the comprehensive design system
- **Recharts**: For professional financial charting
- **Weaviate**: For vector database capabilities
- **Neo4j**: For graph database functionality

## 📞 **Support**

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the help guides in the application
- Run the comprehensive test suite

---

**Built with ❤️ for advanced financial analytics and AI-powered portfolio optimization**

**Team Member**: Kiranmayi Ganti  
**Submission Date**: August 16, 2025  
**Capstone Project**: Financial Analytics Platform
