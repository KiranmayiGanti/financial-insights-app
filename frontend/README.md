# 🎨 Financial Dashboard Frontend

A **production-ready React dashboard** that integrates with your MCP-orchestrated AI agents to provide comprehensive financial insights and portfolio management.

## ✨ **Features**

### **🎯 Core Dashboard Components**
- **Risk Profile Card**: User risk tolerance with portfolio alignment
- **Portfolio Allocation Chart**: Interactive donut chart with tooltips
- **News Sentiment Feed**: Real-time sentiment analysis and trending topics
- **Financial Chat Interface**: AI-powered financial Q&A with streaming responses

### **🚀 Advanced Functionality**
- **Real-time Data**: SWR-powered data fetching with 10s polling
- **Dark/Light Mode**: Material-UI theming with financial color palette
- **Error Boundaries**: Graceful error handling with fallback UI
- **Responsive Design**: Mobile-first approach with Material-UI Grid
- **Performance Optimized**: React.memo, useCallback, code splitting ready

### **🔧 Technical Stack**
- **React 18** with TypeScript
- **Material-UI v5** for component library
- **SWR** for data fetching and caching
- **Recharts** for interactive charts
- **Framer Motion** for animations
- **Error Boundaries** for robust error handling

## 🚀 **Quick Start**

### **Install Dependencies**
```bash
cd frontend
npm install
```

### **Start Development Server**
```bash
npm run dev
```

### **Build for Production**
```bash
npm run build
```

## 📁 **Project Structure**

```
frontend/
├── src/
│   ├── components/           # Dashboard components
│   │   ├── Dashboard.jsx     # Main dashboard layout
│   │   ├── RiskProfileCard.jsx    # Risk profile display
│   │   ├── PortfolioChart.jsx     # Portfolio allocation chart
│   │   ├── NewsSentimentFeed.jsx  # News and sentiment feed
│   │   ├── FinancialChat.jsx      # AI chat interface
│   │   └── ErrorFallback.jsx      # Error boundary fallback
│   ├── theme/               # Material-UI themes
│   │   └── index.js         # Light/dark theme configuration
│   ├── styles/              # CSS styles
│   │   └── Dashboard.css    # Dashboard-specific styles
│   ├── App.tsx              # Main app component
│   └── main.tsx             # App entry point
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## 🎨 **Component Architecture**

### **1. Dashboard.jsx**
- **Purpose**: Main dashboard orchestrator
- **Features**: 
  - Grid layout with responsive breakpoints
  - SWR data fetching for all MCP endpoints
  - Error boundary integration
  - Theme switching (dark/light mode)
  - Mock data fallbacks for development

### **2. RiskProfileCard.jsx**
- **Purpose**: Display user risk tolerance and portfolio alignment
- **Features**:
  - Risk level visualization (Conservative/Balanced/Aggressive)
  - Progress bar for portfolio alignment
  - Confidence indicators
  - Recommended assets display

### **3. PortfolioChart.jsx**
- **Purpose**: Interactive portfolio allocation visualization
- **Features**:
  - Donut chart with hover effects
  - Asset breakdown with percentages
  - Sharpe ratio display
  - Portfolio balance warnings

### **4. NewsSentimentFeed.jsx**
- **Purpose**: Real-time market sentiment and news
- **Features**:
  - Overall sentiment score with visual indicators
  - Sector-by-sector sentiment breakdown
  - Trending topics display
  - Expandable news cards with FinBERT highlights

### **5. FinancialChat.jsx**
- **Purpose**: AI-powered financial Q&A interface
- **Features**:
  - Streaming response simulation
  - Source citations and confidence scores
  - Suggested questions
  - Chat history management

### **6. ErrorFallback.jsx**
- **Purpose**: Graceful error handling
- **Features**:
  - Error type classification
  - User-friendly error messages
  - Retry mechanisms
  - Error reporting (development mode)

## 🎯 **MCP Integration**

### **Data Sources**
The dashboard integrates with your MCP-orchestrated agents via these endpoints:

```javascript
// User Profiling Agent
'/api/v1/user-profiling/profile/user123'

// Portfolio Agent  
'/api/v1/portfolio-optimization/optimize'

// Sentiment Agent
'/api/v1/sentiment/sentiment'

// Chatbot Agent
'/api/v1/chatbot/conversation/history/session123'
```

### **Data Flow**
1. **SWR Fetcher**: Handles HTTP requests with error handling
2. **Mock Data Fallbacks**: Provides development data when APIs unavailable
3. **Error Boundaries**: Catches and displays errors gracefully
4. **Real-time Updates**: 10-second polling for live data

## 🎨 **Theming & Styling**

### **Material-UI Themes**
- **Light Theme**: Clean, professional appearance
- **Dark Theme**: Modern, easy-on-the-eyes interface
- **Financial Color Palette**: Green/red for gains/losses, sector-specific colors

### **CSS Features**
- **Responsive Design**: Mobile-first approach
- **Smooth Animations**: Hover effects and transitions
- **Custom Scrollbars**: Styled webkit scrollbars
- **Print Styles**: Optimized for PDF export

## 📱 **Responsive Design**

### **Breakpoints**
- **Desktop**: 1200px+ (full dashboard)
- **Tablet**: 768px-1199px (stacked layout)
- **Mobile**: <768px (single column)

### **Mobile Optimizations**
- Touch-friendly interactions
- Optimized spacing and typography
- Collapsible sections
- Swipe gestures support

## 🚀 **Performance Features**

### **Optimizations**
- **SWR Caching**: Intelligent data caching and revalidation
- **Code Splitting**: Dynamic imports for heavy components
- **React.memo**: Prevents unnecessary re-renders
- **useCallback**: Stable function references
- **Virtual Scrolling**: For large data sets (ready for implementation)

### **Monitoring**
- **Performance Metrics**: Ready for integration with monitoring tools
- **Error Tracking**: Comprehensive error logging
- **User Analytics**: Interaction tracking ready

## 🔧 **Development**

### **Available Scripts**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### **Environment Variables**
```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:8000
VITE_MCP_ENDPOINT=/api/v1

# Feature Flags
VITE_ENABLE_MOCK_DATA=true
VITE_ENABLE_ERROR_REPORTING=false
```

### **Code Quality**
- **TypeScript**: Full type safety
- **ESLint**: Code quality enforcement
- **Prettier**: Code formatting (ready for integration)
- **Husky**: Git hooks (ready for integration)

## 🧪 **Testing**

### **Testing Strategy**
- **Unit Tests**: Component-level testing with Jest/React Testing Library
- **Integration Tests**: MCP endpoint integration testing
- **E2E Tests**: Full user workflow testing
- **Visual Regression**: Component screenshot testing

### **Test Setup** (Ready for Implementation)
```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom
npm install --save-dev jest jest-environment-jsdom
npm install --save-dev cypress
```

## 🚀 **Deployment**

### **Build Process**
```bash
npm run build        # Creates optimized production build
npm run preview      # Local preview of production build
```

### **Deployment Options**
- **Vercel**: Zero-config deployment
- **Netlify**: Static site hosting
- **AWS S3**: Cloud hosting
- **Docker**: Containerized deployment

### **Environment Configuration**
```bash
# Production
VITE_API_BASE_URL=https://your-api-domain.com
VITE_ENABLE_MOCK_DATA=false
VITE_ENABLE_ERROR_REPORTING=true
```

## 🔒 **Security**

### **Security Features**
- **CORS Handling**: Proper cross-origin request handling
- **Input Sanitization**: XSS prevention
- **Error Masking**: Sensitive information protection
- **HTTPS Enforcement**: Secure communication

## 📊 **Analytics & Monitoring**

### **Ready for Integration**
- **Google Analytics**: User behavior tracking
- **Sentry**: Error monitoring and performance
- **LogRocket**: Session replay and debugging
- **Custom Metrics**: Business-specific KPIs

## 🤝 **Contributing**

### **Development Workflow**
1. **Fork** the repository
2. **Create** feature branch
3. **Implement** changes with tests
4. **Submit** pull request
5. **Code review** and merge

### **Code Standards**
- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration
- **Prettier**: Consistent formatting
- **Conventional Commits**: Standard commit messages

## 📚 **Documentation**

### **Additional Resources**
- [Material-UI Documentation](https://mui.com/)
- [SWR Documentation](https://swr.vercel.app/)
- [Recharts Documentation](https://recharts.org/)
- [React Error Boundaries](https://reactjs.org/docs/error-boundaries.html)

## 🎉 **Getting Started Checklist**

- [ ] Install dependencies (`npm install`)
- [ ] Configure environment variables
- [ ] Start development server (`npm run dev`)
- [ ] Verify MCP endpoints are accessible
- [ ] Test responsive design on different screen sizes
- [ ] Verify error handling with network failures
- [ ] Test theme switching functionality
- [ ] Validate accessibility features

---

**🎯 Your Financial Dashboard is ready for production!**

This dashboard provides a **professional, responsive interface** that seamlessly integrates with your MCP-orchestrated AI agents, delivering real-time financial insights with enterprise-grade reliability.
