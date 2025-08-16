import React, { useState } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  IconButton,
  Tooltip,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  Button
} from '@mui/material';
import {
  ExpandMore,
  Help,
  Info,
  Lightbulb,
  TrendingUp,
  Assessment,
  Chat,
  Analytics,
  Security,
  Speed,
  IntegrationInstructions,
  Psychology,
  School,
  Business,
  Timeline,
  ShowChart,
  Webhook,
  BugReport,
  Build,
  Dashboard,
  AccountBalance,
  Insights
} from '@mui/icons-material';

const HelpGuide = ({ tabName, variant = "default" }) => {
  const [expanded, setExpanded] = useState(false);

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const getHelpContent = () => {
    switch (tabName) {
      case 'dashboard':
        return {
          title: "Dashboard Help",
          description: "Your central hub for financial insights and portfolio overview",
          icon: <Dashboard />,
          sections: [
            {
              title: "Portfolio Overview",
              content: "View your current portfolio allocation, performance metrics, and risk indicators at a glance.",
              tips: [
                "Use the portfolio chart to visualize asset allocation",
                "Monitor real-time performance metrics",
                "Check risk assessment scores for your holdings"
              ]
            },
            {
              title: "Quick Actions",
              content: "Access frequently used features and quick insights.",
              tips: [
                "Click on any chart section for detailed analysis",
                "Use the search bar to find specific stocks or insights",
                "Navigate between different views using the tab system"
              ]
            },
            {
              title: "Real-Time Updates",
              content: "All data updates automatically to keep you informed of market changes.",
              tips: [
                "Data refreshes every 30 seconds automatically",
                "WebSocket connections provide instant updates",
                "Cache system ensures fast loading times"
              ]
            }
          ]
        };

      case 'chat':
        return {
          title: "AI Chat Help",
          description: "Intelligent financial analysis and personalized advice through AI conversation",
          icon: <Chat />,
          sections: [
            {
              title: "Getting Started",
              content: "Start a conversation by asking questions about stocks, portfolios, or market trends.",
              tips: [
                "Ask specific questions for better responses",
                "Use different chat modes for specialized analysis",
                "The AI remembers conversation context"
              ]
            },
            {
              title: "Chat Modes",
              content: "Choose from different conversation modes to get specialized financial insights.",
              tips: [
                "General: All-purpose financial advice",
                "Analysis: Deep stock and market analysis",
                "Portfolio: Portfolio optimization and management",
                "Education: Financial concepts and learning"
              ]
            },
            {
              title: "AI Capabilities",
              content: "The AI can analyze financial data, provide insights, and answer complex questions.",
              tips: [
                "Real-time market data integration",
                "Portfolio risk analysis",
                "Financial ratio calculations",
                "Investment recommendations"
              ]
            }
          ]
        };

      case 'api-testing':
        return {
          title: "API Testing Help",
          description: "Test and validate all system integrations and data sources",
          icon: <IntegrationInstructions />,
          sections: [
            {
              title: "Testing Your Data Sources",
              content: "Verify that all financial data APIs are working correctly and returning accurate information.",
              tips: [
                "Test each API endpoint individually",
                "Check response times and data quality",
                "Verify rate limits and authentication"
              ]
            },
            {
              title: "Integration Health",
              content: "Monitor the health of all connected services and databases.",
              tips: [
                "Green indicators show healthy connections",
                "Red indicators require attention",
                "Check logs for detailed error information"
              ]
            },
            {
              title: "Performance Metrics",
              content: "Track API response times and system performance.",
              tips: [
                "Monitor average response times",
                "Check for any performance degradation",
                "Verify cache hit rates"
              ]
            }
          ]
        };

      case 'real-time':
        return {
          title: "Real-Time Data Help",
          description: "Live market data streaming and instant updates",
          icon: <Timeline />,
          sections: [
            {
              title: "Live Market Data",
              content: "Access real-time stock prices, volume, and market movements as they happen.",
              tips: [
                "Data updates every second during market hours",
                "WebSocket connections provide instant updates",
                "Historical data available for trend analysis"
              ]
            },
            {
              title: "Market Streaming",
              content: "Stream live market data for multiple symbols simultaneously.",
              tips: [
                "Add symbols to your watchlist",
                "Set up price alerts and notifications",
                "Monitor multiple markets in real-time"
              ]
            },
            {
              title: "Data Sources",
              content: "Multiple data sources ensure reliability and comprehensive coverage.",
              tips: [
                "Polygon provides primary market data",
                "Finnhub offers additional market insights",
                "Fallback sources maintain service availability"
              ]
            }
          ]
        };

      case 'system-test':
        return {
          title: "System Testing Help",
          description: "Comprehensive system diagnostics and health monitoring",
          icon: <BugReport />,
          sections: [
            {
              title: "System Health Check",
              content: "Run comprehensive tests to ensure all system components are functioning properly.",
              tips: [
                "Test database connections",
                "Verify API integrations",
                "Check system performance metrics"
              ]
            },
            {
              title: "Performance Monitoring",
              content: "Monitor system performance and identify potential bottlenecks.",
              tips: [
                "Track response times",
                "Monitor memory usage",
                "Check for resource leaks"
              ]
            },
            {
              title: "Error Diagnostics",
              content: "Identify and troubleshoot any system issues or errors.",
              tips: [
                "Review error logs",
                "Check connection status",
                "Verify configuration settings"
              ]
            }
          ]
        };

      case 'error-recovery':
        return {
          title: "Error Recovery Help",
          description: "Automatic error handling and recovery mechanisms",
          icon: <Build />,
          sections: [
            {
              title: "Circuit Breaker Pattern",
              content: "Automatic fallback mechanisms when services become unavailable.",
              tips: [
                "System automatically switches to backup services",
                "Failed requests are retried with exponential backoff",
                "Service health is continuously monitored"
              ]
            },
            {
              title: "Graceful Degradation",
              content: "System continues to function even when some components fail.",
              tips: [
                "Core features remain available",
                "User experience is maintained",
                "Recovery happens automatically"
              ]
            },
            {
              title: "Error Reporting",
              content: "Comprehensive error logging and reporting for troubleshooting.",
              tips: [
                "All errors are logged with context",
                "Performance metrics are tracked",
                "Recovery actions are documented"
              ]
            }
          ]
        };

      case 'performance':
        return {
          title: "Performance Optimization Help",
          description: "Advanced performance tuning and optimization features",
          icon: <Speed />,
          sections: [
            {
              title: "Caching Strategy",
              content: "Multi-layer caching system for optimal performance.",
              tips: [
                "Redis caching for frequently accessed data",
                "Browser caching for static assets",
                "API response caching reduces latency"
              ]
            },
            {
              title: "Load Optimization",
              content: "Efficient data loading and processing techniques.",
              tips: [
                "Lazy loading for heavy components",
                "Background processing for complex calculations",
                "Optimized database queries"
              ]
            },
            {
              title: "Performance Metrics",
              content: "Real-time performance monitoring and optimization suggestions.",
              tips: [
                "Monitor page load times",
                "Track API response times",
                "Identify performance bottlenecks"
              ]
            }
          ]
        };

      case 'integration':
        return {
          title: "Integration Help",
          description: "Connect and integrate with external services and data sources",
          icon: <IntegrationInstructions />,
          sections: [
            {
              title: "API Integrations",
              content: "Connect to multiple financial data providers and services.",
              tips: [
                "Configure API keys in settings",
                "Test connection status",
                "Monitor rate limits and usage"
              ]
            },
            {
              title: "Data Synchronization",
              content: "Keep your data synchronized across all connected services.",
              tips: [
                "Automatic data updates",
                "Conflict resolution handling",
                "Data consistency checks"
              ]
            },
            {
              title: "Webhook Support",
              content: "Receive real-time notifications from external services.",
              tips: [
                "Configure webhook endpoints",
                "Set up notification preferences",
                "Monitor webhook health"
              ]
            }
          ]
        };

      case 'advanced-analytics':
        return {
          title: "Advanced Analytics Help",
          description: "Sophisticated financial analysis and insights",
          icon: <Analytics />,
          sections: [
            {
              title: "Financial Modeling",
              content: "Advanced financial calculations and modeling capabilities.",
              tips: [
                "Risk-adjusted return calculations",
                "Portfolio optimization algorithms",
                "Scenario analysis and stress testing"
              ]
            },
            {
              title: "Market Analysis",
              content: "Comprehensive market analysis and trend identification.",
              tips: [
                "Technical indicator analysis",
                "Sentiment analysis integration",
                "Market correlation studies"
              ]
            },
            {
              title: "Predictive Insights",
              content: "AI-powered predictions and market forecasting.",
              tips: [
                "Machine learning models",
                "Pattern recognition",
                "Risk prediction algorithms"
              ]
            }
          ]
        };

      case 'portfolio-optimizer':
        return {
          title: "Portfolio Optimizer Help",
          description: "AI-powered portfolio optimization and risk management",
          icon: <ShowChart />,
          sections: [
            {
              title: "Portfolio Configuration",
              content: "Set your risk tolerance, investment goals, and time horizon to customize the optimization.",
              tips: [
                "Use the slider to set risk tolerance (1-10 scale)",
                "Choose investment goal: Growth, Income, Balanced, or Capital Preservation",
                "Select time horizon based on when you need the money"
              ]
            },
            {
              title: "Portfolio Analysis",
              content: "View your current portfolio allocation with interactive charts and detailed breakdowns.",
              tips: [
                "Pie chart shows current asset allocation",
                "Table displays symbols, allocations, sectors, and risk levels",
                "Color-coded sectors for easy visualization"
              ]
            },
            {
              title: "Risk Assessment",
              content: "Monitor key risk metrics including volatility, Sharpe ratio, and diversification score.",
              tips: [
                "Portfolio value shows total investment amount",
                "Volatility indicates price fluctuation risk",
                "Sharpe ratio measures risk-adjusted returns",
                "Diversification score shows portfolio balance"
              ]
            },
            {
              title: "Optimization Engine",
              content: "AI-powered suggestions for portfolio improvement and rebalancing.",
              tips: [
                "Click 'Optimize Portfolio' to generate recommendations",
                "View before/after allocation changes",
                "See risk metric improvements",
                "Compare current vs. optimized performance"
              ]
            },
            {
              title: "Performance Tracking",
              content: "Track portfolio performance over time with interactive charts.",
              tips: [
                "Line chart compares current vs. optimized performance",
                "Monthly performance tracking",
                "Risk comparison metrics",
                "Detailed analysis dialog for advanced insights"
              ]
            }
          ]
        };

      case 'advanced-features':
        return {
          title: "Advanced Features Help",
          description: "Premium features and advanced capabilities",
          icon: <Insights />,
          sections: [
            {
              title: "AI-Powered Insights",
              content: "Advanced artificial intelligence for financial analysis and recommendations.",
              tips: [
                "Natural language queries",
                "Context-aware responses",
                "Personalized recommendations"
              ]
            },
            {
              title: "Advanced Charting",
              content: "Professional-grade charting and visualization tools.",
              tips: [
                "Multiple chart types available",
                "Customizable indicators",
                "Interactive data exploration"
              ]
            },
            {
              title: "Custom Alerts",
              content: "Set up personalized alerts and notifications.",
              tips: [
                "Price movement alerts",
                "Risk threshold notifications",
                "Market event alerts"
              ]
            }
          ]
        };

      case 'performance-dashboard':
        return {
          title: "Performance Dashboard Help",
          description: "Comprehensive performance tracking and analysis",
          icon: <TrendingUp />,
          sections: [
            {
              title: "Performance Metrics",
              content: "Track key performance indicators and metrics for your investments.",
              tips: [
                "Monitor total returns",
                "Track risk-adjusted performance",
                "Compare against benchmarks"
              ]
            },
            {
              title: "Historical Analysis",
              content: "Analyze performance trends and patterns over time.",
              tips: [
                "View performance charts",
                "Identify trend patterns",
                "Analyze seasonal effects"
              ]
            },
            {
              title: "Benchmark Comparison",
              content: "Compare your performance against market indices and benchmarks.",
              tips: [
                "Select relevant benchmarks",
                "Track relative performance",
                "Identify outperformance areas"
              ]
            }
          ]
        };

      default:
        return {
          title: "General Help",
          description: "How to use the Financial Analytics Platform",
          icon: <Help />,
          sections: [
            {
              title: "Getting Started",
              content: "Welcome to the Financial Analytics Platform! This comprehensive tool helps you make informed investment decisions.",
              tips: [
                "Explore different tabs to discover features",
                "Use the help guides on each tab",
                "Start with the Dashboard for an overview"
              ]
            },
            {
              title: "Key Features",
              content: "The platform offers real-time market data, AI-powered insights, portfolio optimization, and advanced analytics.",
              tips: [
                "Real-time data streaming",
                "AI-powered financial analysis",
                "Portfolio optimization tools",
                "Risk management features"
              ]
            },
            {
              title: "Need Help?",
              content: "Each tab has its own help guide. Look for the help icon or expand the help sections.",
              tips: [
                "Click help icons for specific guidance",
                "Expand help sections for detailed information",
                "Use the search function to find specific features"
              ]
            }
          ]
        };
    }
  };

  const helpContent = getHelpContent();

  if (variant === "compact") {
    return (
      <Tooltip title={`${helpContent.title} - Click for help`} arrow>
        <IconButton
          size="small"
          color="primary"
          onClick={() => setExpanded(!expanded)}
        >
          <Help fontSize="small" />
        </IconButton>
      </Tooltip>
    );
  }

  if (variant === "inline") {
    return (
      <Box sx={{ mb: 2 }}>
        <Alert 
          severity="info" 
          icon={<Info />}
          action={
            <Button 
              color="inherit" 
              size="small"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Hide Help" : "Show Help"}
            </Button>
          }
        >
          <Typography variant="body2">
            <strong>{helpContent.title}:</strong> {helpContent.description}
          </Typography>
        </Alert>
        
        {expanded && (
          <Paper sx={{ mt: 2, p: 2 }}>
            {helpContent.sections.map((section, index) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  {section.title}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {section.content}
                </Typography>
                <List dense>
                  {section.tips.map((tip, tipIndex) => (
                    <ListItem key={tipIndex} sx={{ py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Lightbulb color="primary" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary={tip} />
                    </ListItem>
                  ))}
                </List>
                {index < helpContent.sections.length - 1 && <Divider sx={{ my: 1 }} />}
              </Box>
            ))}
          </Paper>
        )}
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        {helpContent.icon}
        <Typography variant="h6" sx={{ ml: 1 }}>
          {helpContent.title}
        </Typography>
        <Chip 
          label="Help Guide" 
          size="small" 
          color="primary" 
          variant="outlined"
          sx={{ ml: 'auto' }}
        />
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {helpContent.description}
      </Typography>

      {helpContent.sections.map((section, index) => (
        <Accordion 
          key={index} 
          expanded={expanded === `panel${index}`} 
          onChange={handleChange(`panel${index}`)}
        >
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Typography variant="subtitle1" fontWeight="medium">
              {section.title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {section.content}
            </Typography>
            <Box>
              <Typography variant="subtitle2" color="primary" gutterBottom>
                💡 Pro Tips:
              </Typography>
              <List dense>
                {section.tips.map((tip, tipIndex) => (
                  <ListItem key={tipIndex} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <Lightbulb color="primary" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={tip} />
                  </ListItem>
                ))}
              </List>
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Paper>
  );
};

export default HelpGuide;
