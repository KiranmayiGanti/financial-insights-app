import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Grid,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Rating
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  Feedback,
  TrendingUp,
  TrendingDown,
  Info,
  Warning,
  ThumbUp,
  ThumbDown
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface SymbolAnalysis {
  symbol: string;
  market_data: any;
  technical_indicators: any;
  fundamental_metrics: any;
  sentiment_score: number;
  risk_assessment: string;
  recommendation: string;
  confidence: number;
  reasoning: string;
}

interface AnalysisResponse {
  request_id: string;
  timestamp: string;
  question: string;
  symbols_analyzed: string[];
  symbols_ignored: string[];
  analysis: Record<string, SymbolAnalysis>;
  recommendations: any;
  data_sources: any;
  confidence_score: number;
  processing_time_ms: number;
}

interface UserCorrection {
  symbol: string;
  is_valid: boolean;
  user_confidence: number;
  feedback_note: string;
  timestamp: string;
}

interface FeedbackStats {
  total_feedback: number;
  positive_feedback: number;
  negative_feedback: number;
  learning_rate: number;
  model_accuracy: number;
}

// Feedback API functions
const submitFeedback = async (feedback: Omit<UserCorrection, 'timestamp'>) => {
  try {
    const response = await fetch('/api/v1/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        symbol: feedback.symbol,
        is_valid: feedback.is_valid,
        context: feedback.feedback_note || 'user_correction',
        confidence: feedback.user_confidence,
        source: 'user'
      })
    });

    if (!response.ok) {
      throw new Error(`Feedback submission failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Feedback submission error:', error);
    throw error;
  }
};

const getFeedbackStats = async (): Promise<FeedbackStats> => {
  try {
    const response = await fetch('/api/v1/feedback/stats');
    if (!response.ok) {
      throw new Error('Failed to fetch feedback stats');
    }
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch feedback stats:', error);
    return {
      total_feedback: 0,
      positive_feedback: 0,
      negative_feedback: 0,
      learning_rate: 0,
      model_accuracy: 0
    };
  }
};

// Symbol Tag Component
interface SymbolTagProps {
  symbol: string;
  analysis: SymbolAnalysis;
  onValidate: (symbol: string, isValid: boolean) => void;
  onFeedback: (symbol: string) => void;
}

const SymbolTag: React.FC<SymbolTagProps> = ({ symbol, analysis, onValidate, onFeedback }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [userConfidence, setUserConfidence] = useState(0.8);

  const handleValidate = (isValid: boolean) => {
    onValidate(symbol, isValid);
    setShowFeedback(false);
    setFeedbackNote('');
  };

  const handleFeedbackSubmit = async () => {
    try {
      await submitFeedback({
        symbol,
        is_valid: analysis.recommendation !== 'ERROR',
        user_confidence: userConfidence,
        feedback_note: feedbackNote
      });
      
      // Show success feedback
      onValidate(symbol, analysis.recommendation !== 'ERROR');
      setShowFeedback(false);
      setFeedbackNote('');
    } catch (error) {
      console.error('Feedback submission failed:', error);
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation.toUpperCase()) {
      case 'BUY': return 'success';
      case 'SELL': return 'error';
      case 'HOLD': return 'warning';
      default: return 'default';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toUpperCase()) {
      case 'HIGH': return 'error';
      case 'MEDIUM': return 'warning';
      case 'LOW': return 'success';
      default: return 'default';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="h6" component="h3" gutterBottom>
                {symbol}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={analysis.recommendation}
                  color={getRecommendationColor(analysis.recommendation) as any}
                  size="small"
                  icon={analysis.recommendation === 'BUY' ? <TrendingUp /> : 
                        analysis.recommendation === 'SELL' ? <TrendingDown /> : <Info />}
                />
                
                <Chip
                  label={`Risk: ${analysis.risk_assessment}`}
                  color={getRiskColor(analysis.risk_assessment) as any}
                  size="small"
                  variant="outlined"
                />
                
                <Chip
                  label={`Confidence: ${Math.round(analysis.confidence * 100)}%`}
                  color="primary"
                  size="small"
                  variant="outlined"
                />
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Mark as Valid">
                <IconButton
                  color="success"
                  size="small"
                  onClick={() => handleValidate(true)}
                >
                  <CheckCircle />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Mark as Invalid">
                <IconButton
                  color="error"
                  size="small"
                  onClick={() => handleValidate(false)}
                >
                  <Cancel />
                </IconButton>
              </Tooltip>
              
              <Tooltip title="Provide Feedback">
                <IconButton
                  color="primary"
                  size="small"
                  onClick={() => setShowFeedback(true)}
                >
                  <Feedback />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          
          {analysis.reasoning && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {analysis.reasoning}
            </Typography>
          )}
          
          {/* Market Data Summary */}
          {analysis.market_data && Object.keys(analysis.market_data).length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Market Data:
              </Typography>
              <Grid container spacing={1}>
                {analysis.market_data.current_price && (
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">
                      Price: ${analysis.market_data.current_price}
                    </Typography>
                  </Grid>
                )}
                {analysis.market_data.change_percent && (
                  <Grid item xs={6} sm={3}>
                    <Typography 
                      variant="caption" 
                      color={analysis.market_data.change_percent > 0 ? 'success.main' : 'error.main'}
                    >
                      Change: {analysis.market_data.change_percent > 0 ? '+' : ''}{analysis.market_data.change_percent}%
                    </Typography>
                  </Grid>
                )}
                {analysis.market_data.volume && (
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">
                      Volume: {analysis.market_data.volume.toLocaleString()}
                    </Typography>
                  </Grid>
                )}
                {analysis.market_data.source && (
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary">
                      Source: {analysis.market_data.source}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
          
          {/* Sentiment Score */}
          {analysis.sentiment_score !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Sentiment:
              </Typography>
              <Rating
                value={analysis.sentiment_score * 5}
                readOnly
                size="small"
                max={5}
              />
              <Typography variant="caption" color="text.secondary">
                {Math.round(analysis.sentiment_score * 100)}%
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
      
      {/* Feedback Dialog */}
      <Dialog open={showFeedback} onClose={() => setShowFeedback(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Feedback color="primary" />
            Provide Feedback for {symbol}
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              How confident are you in this analysis?
            </Typography>
            <Rating
              value={userConfidence * 5}
              onChange={(_, value) => setUserConfidence((value || 0) / 5)}
              max={5}
              size="large"
            />
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              {Math.round(userConfidence * 100)}% confident
            </Typography>
          </Box>
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Additional Notes (Optional)"
            placeholder="Any specific feedback about this analysis..."
            value={feedbackNote}
            onChange={(e) => setFeedbackNote(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setShowFeedback(false)}>Cancel</Button>
          <Button 
            onClick={handleFeedbackSubmit} 
            variant="contained" 
            startIcon={<ThumbUp />}
          >
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};

// Main Stock Analysis Component
const StockAnalysis: React.FC = () => {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [corrections, setCorrections] = useState<Record<string, boolean>>({});
  const [feedbackStats, setFeedbackStats] = useState<FeedbackStats | null>(null);
  const [question, setQuestion] = useState('');

  // Load feedback stats on component mount
  useEffect(() => {
    const loadFeedbackStats = async () => {
      const stats = await getFeedbackStats();
      setFeedbackStats(stats);
    };
    loadFeedbackStats();
  }, []);

  const handleUserCorrection = useCallback(async (symbol: string, isValid: boolean) => {
    try {
      // Local UI update
      setCorrections(prev => ({...prev, [symbol]: isValid}));
      
      // Send to backend
      await submitFeedback({
        symbol,
        is_valid: isValid,
        user_confidence: 0.9,
        feedback_note: `User marked ${symbol} as ${isValid ? 'valid' : 'invalid'}`
      });
      
      // Refresh feedback stats
      const stats = await getFeedbackStats();
      setFeedbackStats(stats);
      
    } catch (error) {
      console.error('Correction failed:', error);
      setError('Failed to submit correction. Please try again.');
    }
  }, []);

  const handleAnalysis = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/v1/analysis/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          user_id: 'demo_user',
          analysis_type: 'comprehensive',
          include_sentiment: true,
          include_competitors: true
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }
      
      const data = await response.json();
      setAnalysis(data);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = (symbol: string) => {
    // This will open the feedback dialog in the SymbolTag component
    console.log('Feedback requested for:', symbol);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        📊 Stock Analysis with Feedback Learning
      </Typography>
      
      {/* Feedback Stats Banner */}
      {feedbackStats && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Alert 
            severity="info" 
            sx={{ mb: 3 }}
            icon={<Info />}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <Typography variant="body2">
                Learning Progress: {feedbackStats.total_feedback} feedback items processed
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip 
                  label={`Accuracy: ${Math.round(feedbackStats.model_accuracy * 100)}%`}
                  color="primary"
                  size="small"
                />
                <Chip 
                  label={`Learning Rate: ${Math.round(feedbackStats.learning_rate * 100)}%`}
                  color="secondary"
                  size="small"
                />
              </Box>
            </Box>
          </Alert>
        </motion.div>
      )}
      
      {/* Analysis Input */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Ask for Stock Analysis
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
            <TextField
              fullWidth
              label="Analysis Question"
              placeholder="e.g., Analyze NVDA, AAPL, and TSLA for investment potential"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              multiline
              rows={2}
              variant="outlined"
            />
            <Button
              variant="contained"
              onClick={handleAnalysis}
              disabled={loading || !question.trim()}
              startIcon={loading ? <CircularProgress size={20} /> : <TrendingUp />}
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </Button>
          </Box>
        </CardContent>
      </Card>
      
      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
        >
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        </motion.div>
      )}
      
      {/* Analysis Results */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Analysis Results
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip 
                  label={`${analysis.symbols_analyzed.length} symbols analyzed`}
                  color="primary"
                  variant="outlined"
                />
                {analysis.symbols_ignored.length > 0 && (
                  <Chip 
                    label={`${analysis.symbols_ignored.length} symbols ignored`}
                    color="warning"
                    variant="outlined"
                  />
                )}
                <Chip 
                  label={`Confidence: ${Math.round(analysis.confidence_score * 100)}%`}
                  color="success"
                  variant="outlined"
                />
                <Chip 
                  label={`Processed in ${analysis.processing_time_ms.toFixed(0)}ms`}
                  color="info"
                  variant="outlined"
                />
              </Box>
              
              <Typography variant="body2" color="text.secondary">
                {analysis.question}
              </Typography>
            </CardContent>
          </Card>
          
          {/* Individual Symbol Analysis */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
              Symbol Analysis
            </Typography>
            
            <AnimatePresence>
              {analysis.symbols_analyzed.map((symbol) => (
                <SymbolTag
                  key={symbol}
                  symbol={symbol}
                  analysis={analysis.analysis[symbol]}
                  onValidate={handleUserCorrection}
                  onFeedback={handleFeedback}
                />
              ))}
            </AnimatePresence>
          </Box>
          
          {/* User Corrections Summary */}
          {Object.keys(corrections).length > 0 && (
            <Card sx={{ mt: 3, bgcolor: 'background.default' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Your Corrections
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {Object.entries(corrections).map(([symbol, isValid]) => (
                    <Chip
                      key={symbol}
                      label={`${symbol}: ${isValid ? 'Valid' : 'Invalid'}`}
                      color={isValid ? 'success' : 'error'}
                      variant="outlined"
                      icon={isValid ? <CheckCircle /> : <Cancel />}
                    />
                  ))}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  These corrections help improve our symbol detection accuracy
                </Typography>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
      
      {/* Empty State */}
      {!analysis && !loading && (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
          <TrendingUp sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
          <Typography variant="h6" gutterBottom>
            Ready for Stock Analysis
          </Typography>
          <Typography variant="body1">
            Ask a question about stocks, ETFs, or market analysis to get started.
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Your feedback helps improve our analysis accuracy!
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default StockAnalysis;
