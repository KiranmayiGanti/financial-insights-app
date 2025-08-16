import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  Grid,
  Chip,
  LinearProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  Code as CodeIcon
} from '@mui/icons-material';
import { useAPI } from '../hooks/useAPI';

const APITestPanel = () => {
  const {
    getStocksInfo,
    testStocksAPI,
    getAnalysisInfo,
    testAnalysisAPI,
    getInsights,
    searchInsights,
    getLangChainInfo,
    getScreeningInfo,
    testScreeningAPI,
    getCacheInfo,
    testCacheAPI,
    getOrchestratorInfo,
    testOrchestratorAPI,
    getMCPInfo,
    testMCPAPI,
    getFeedbackInfo,
    testFeedbackAPI,
    loading,
    error,
    data
  } = useAPI();

  const [searchQuery, setSearchQuery] = useState('market');
  const [testResults, setTestResults] = useState({});
  const [expandedPanel, setExpandedPanel] = useState('stocks');

  // Test configurations
  const testConfigs = [
    {
      key: 'stocks',
      name: 'Stocks API',
      description: 'Stock data and company information',
      tests: [
        { name: 'Get Stocks Info', method: getStocksInfo, endpoint: '/api/v1/stocks/' },
        { name: 'Test Stocks API', method: testStocksAPI, endpoint: '/api/v1/stocks/test' }
      ]
    },
    {
      key: 'analysis',
      name: 'Analysis API',
      description: 'Stock analysis and insights',
      tests: [
        { name: 'Get Analysis Info', method: getAnalysisInfo, endpoint: '/api/v1/analysis/' },
        { name: 'Test Analysis API', method: testAnalysisAPI, endpoint: '/api/v1/analysis/test' }
      ]
    },
    {
      key: 'insights',
      name: 'Insights API',
      description: 'Market insights and search',
      tests: [
        { name: 'Get Insights', method: getInsights, endpoint: '/api/v1/insights/' },
        { name: 'Search Insights', method: () => searchInsights(searchQuery), endpoint: `/api/v1/insights/search?query=${searchQuery}` }
      ]
    },
    {
      key: 'langchain',
      name: 'LangChain API',
      description: 'AI chat and language processing',
      tests: [
        { name: 'Get LangChain Info', method: getLangChainInfo, endpoint: '/api/v1/langchain/' }
      ]
    },
    {
      key: 'screening',
      name: 'Screening API',
      description: 'Stock screening and filtering',
      tests: [
        { name: 'Get Screening Info', method: getScreeningInfo, endpoint: '/api/v1/screening/' },
        { name: 'Test Screening API', method: testScreeningAPI, endpoint: '/api/v1/screening/test' }
      ]
    },
    {
      key: 'cache',
      name: 'Cache API',
      description: 'Caching and performance',
      tests: [
        { name: 'Get Cache Info', method: getCacheInfo, endpoint: '/api/v1/cache/' },
        { name: 'Test Cache API', method: testCacheAPI, endpoint: '/api/v1/cache/test' }
      ]
    },
    {
      key: 'orchestrator',
      name: 'Orchestrator API',
      description: 'Service orchestration',
      tests: [
        { name: 'Get Orchestrator Info', method: getOrchestratorInfo, endpoint: '/api/v1/orchestrator/' },
        { name: 'Test Orchestrator API', method: testOrchestratorAPI, endpoint: '/api/v1/orchestrator/test' }
      ]
    },
    {
      key: 'mcp',
      name: 'MCP API',
      description: 'Model Context Protocol',
      tests: [
        { name: 'Get MCP Info', method: getMCPInfo, endpoint: '/api/v1/mcp/' },
        { name: 'Test MCP API', method: testMCPAPI, endpoint: '/api/v1/mcp/test' }
      ]
    },
    {
      key: 'feedback',
      name: 'Feedback API',
      description: 'User feedback and learning',
      tests: [
        { name: 'Get Feedback Info', method: getFeedbackInfo, endpoint: '/api/v1/feedback/' },
        { name: 'Test Feedback API', method: testFeedbackAPI, endpoint: '/api/v1/feedback/test' }
      ]
    }
  ];

  const runTest = async (test) => {
    try {
      const startTime = performance.now();
      const result = await test.method();
      const endTime = performance.now();
      
      const testResult = {
        success: true,
        data: result,
        responseTime: endTime - startTime,
        timestamp: new Date().toISOString(),
        endpoint: test.endpoint
      };
      
      setTestResults(prev => ({
        ...prev,
        [`${test.name}`]: testResult
      }));
      
      return testResult;
    } catch (error) {
      const testResult = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
        endpoint: test.endpoint
      };
      
      setTestResults(prev => ({
        ...prev,
        [`${test.name}`]: testResult
      }));
      
      return testResult;
    }
  };

  const runAllTests = async () => {
    const allTests = testConfigs.flatMap(config => config.tests);
    
    for (const test of allTests) {
      await runTest(test);
      // Small delay between tests to avoid overwhelming the API
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const getTestResult = (testName) => {
    return testResults[testName];
  };

  const getStatusIcon = (testName) => {
    const result = getTestResult(testName);
    if (!result) return null;
    
    if (result.success) {
      return <SuccessIcon color="success" fontSize="small" />;
    } else {
      return <ErrorIcon color="error" fontSize="small" />;
    }
  };

  const getStatusColor = (testName) => {
    const result = getTestResult(testName);
    if (!result) return 'default';
    
    return result.success ? 'success' : 'error';
  };

  const formatResponseTime = (time) => {
    if (time < 100) return `${time.toFixed(0)}ms`;
    if (time < 1000) return `${(time / 1000).toFixed(2)}s`;
    return `${(time / 1000).toFixed(1)}s`;
  };

  return (
    <Card elevation={3} sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" component="h3" fontWeight="bold">
            🧪 API Testing Panel
          </Typography>
          <Box>
            <Tooltip title="Run All Tests">
              <Button
                variant="contained"
                startIcon={<PlayIcon />}
                onClick={runAllTests}
                disabled={loading}
                size="small"
                sx={{ mr: 1 }}
              >
                Run All
              </Button>
            </Tooltip>
            <Tooltip title="Clear Results">
              <Button
                variant="outlined"
                onClick={() => setTestResults({})}
                size="small"
              >
                Clear
              </Button>
            </Tooltip>
          </Box>
        </Box>

        {/* Search Query Input */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            label="Search Query for Insights API"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            helperText="This query will be used when testing the Insights search endpoint"
          />
        </Box>

        {loading && (
          <Box sx={{ mb: 2 }}>
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">
              Running tests...
            </Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Test Results Summary */}
        {Object.keys(testResults).length > 0 && (
          <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
              Test Summary
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {testConfigs.map(config => {
                const configTests = config.tests;
                const passedTests = configTests.filter(test => 
                  testResults[test.name]?.success
                ).length;
                const totalTests = configTests.length;
                
                return (
                  <Chip
                    key={config.key}
                    label={`${config.name}: ${passedTests}/${totalTests}`}
                    color={passedTests === totalTests ? 'success' : 'warning'}
                    variant="outlined"
                    size="small"
                  />
                );
              })}
            </Box>
          </Box>
        )}

        {/* API Test Sections */}
        {testConfigs.map((config) => (
          <Accordion
            key={config.key}
            expanded={expandedPanel === config.key}
            onChange={() => setExpandedPanel(expandedPanel === config.key ? false : config.key)}
            sx={{ mb: 1 }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                <Typography variant="subtitle1" fontWeight="medium">
                  {config.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {config.description}
                </Typography>
                {config.tests.every(test => testResults[test.name]?.success) && (
                  <SuccessIcon color="success" fontSize="small" />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {config.tests.map((test, index) => (
                  <Grid item xs={12} key={index}>
                    <Box sx={{ 
                      p: 2, 
                      border: 1, 
                      borderColor: 'divider', 
                      borderRadius: 1,
                      bgcolor: 'background.paper'
                    }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getStatusIcon(test.name)}
                          <Typography variant="body2" fontWeight="medium">
                            {test.name}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={test.endpoint}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PlayIcon />}
                            onClick={() => runTest(test)}
                            disabled={loading}
                          >
                            Test
                          </Button>
                        </Box>
                      </Box>
                      
                      {getTestResult(test.name) && (
                        <Box sx={{ mt: 2 }}>
                          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                            <Chip
                              label={getTestResult(test.name).success ? 'SUCCESS' : 'FAILED'}
                              color={getStatusColor(test.name)}
                              size="small"
                            />
                            {getTestResult(test.name).responseTime && (
                              <Chip
                                label={formatResponseTime(getTestResult(test.name).responseTime)}
                                variant="outlined"
                                size="small"
                              />
                            )}
                            <Chip
                              label={new Date(getTestResult(test.name).timestamp).toLocaleTimeString()}
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                          
                          {getTestResult(test.name).success ? (
                            <Box sx={{ mt: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                Response:
                              </Typography>
                              <Box sx={{ 
                                mt: 0.5, 
                                p: 1, 
                                bgcolor: 'grey.50', 
                                borderRadius: 1,
                                fontFamily: 'monospace',
                                fontSize: '0.75rem',
                                maxHeight: 100,
                                overflow: 'auto'
                              }}>
                                <pre style={{ margin: 0 }}>
                                  {JSON.stringify(getTestResult(test.name).data, null, 2)}
                                </pre>
                              </Box>
                            </Box>
                          ) : (
                            <Alert severity="error" sx={{ mt: 1 }}>
                              {getTestResult(test.name).error}
                            </Alert>
                          )}
                        </Box>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </CardContent>
    </Card>
  );
};

export default APITestPanel;
