import React, { useState, useEffect, useCallback } from 'react';
import { 
  TextField, 
  InputAdornment, 
  IconButton, 
  Chip, 
  Box, 
  Typography,
  Collapse,
  Alert,
  Button
} from '@mui/material';
import { 
  Search as SearchIcon, 
  Send as SendIcon,
  Lightbulb as LightbulbIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { 
  validateSymbolInput, 
  getInputPlaceholder, 
  getQuickQuestions,
  validateQuestionComplexity,
  getComplexityMessage,
  type ValidationResult 
} from '../utils/symbolValidation';

interface EnhancedInputProps {
  onSubmit: (question: string) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export const EnhancedInput: React.FC<EnhancedInputProps> = ({
  onSubmit,
  placeholder,
  disabled = false,
  loading = false,
  className
}) => {
  const [inputValue, setInputValue] = useState('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showQuickQuestions, setShowQuickQuestions] = useState(false);
  const [debouncedValue, setDebouncedValue] = useState('');

  // Debounce input for validation
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(inputValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue]);

  // Validate input when debounced value changes
  useEffect(() => {
    if (debouncedValue.trim()) {
      const result = validateSymbolInput(debouncedValue);
      setValidationResult(result);
      setShowSuggestions(Boolean(result.suggestions && result.suggestions.length > 0));
    } else {
      setValidationResult(null);
      setShowSuggestions(false);
    }
  }, [debouncedValue]);

  const handleSubmit = useCallback(() => {
    if (inputValue.trim() && validationResult?.isValid) {
      onSubmit(inputValue.trim());
      setInputValue('');
      setValidationResult(null);
      setShowSuggestions(false);
    }
  }, [inputValue, validationResult, onSubmit]);

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputValue(question);
    setShowQuickQuestions(false);
  };

  const getInputColor = () => {
    if (!validationResult) return 'primary';
    return validationResult.isValid ? 'success' : 'error';
  };

  const getHelperText = () => {
    if (!validationResult) return '';
    return validationResult.message;
  };

  const getInputProps = () => {
    const baseProps = {
      endAdornment: (
        <InputAdornment position="end">
          <IconButton
            onClick={handleSubmit}
            disabled={!validationResult?.isValid || loading}
            color="primary"
            size="small"
          >
            {loading ? <SearchIcon /> : <SendIcon />}
          </IconButton>
        </InputAdornment>
      )
    };

    if (validationResult?.isValid) {
      return {
        ...baseProps,
        startAdornment: (
          <InputAdornment position="start">
            <TrendingUpIcon color="success" fontSize="small" />
          </InputAdornment>
        )
      };
    }

    return baseProps;
  };

  return (
    <Box className={className}>
      {/* Quick Questions Toggle */}
      <Box sx={{ mb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          {validationResult?.isValid 
            ? getComplexityMessage(validateQuestionComplexity(inputValue))
            : 'Ask about stocks, ETFs, or market analysis'
          }
        </Typography>
        <Button
          size="small"
          startIcon={<LightbulbIcon />}
          onClick={() => setShowQuickQuestions(!showQuickQuestions)}
          variant="outlined"
        >
          Quick Questions
        </Button>
      </Box>

      {/* Quick Questions */}
      <Collapse in={showQuickQuestions}>
        <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {getQuickQuestions().map((question, index) => (
            <Chip
              key={index}
              label={question}
              size="small"
              variant="outlined"
              onClick={() => handleQuickQuestion(question)}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
      </Collapse>

      {/* Main Input */}
      <TextField
        fullWidth
        multiline
        maxRows={3}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={placeholder || getInputPlaceholder()}
        disabled={disabled}
        color={getInputColor()}
        helperText={getHelperText()}
        InputProps={getInputProps()}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              boxShadow: validationResult?.isValid 
                ? '0 0 0 2px rgba(76, 175, 80, 0.2)' 
                : '0 0 0 2px rgba(244, 67, 54, 0.2)'
            },
            '&.Mui-focused': {
              boxShadow: validationResult?.isValid 
                ? '0 0 0 2px rgba(76, 175, 80, 0.4)' 
                : '0 0 0 2px rgba(244, 67, 54, 0.4)'
            }
          }
        }}
      />

      {/* Validation Alert */}
      {validationResult && !validationResult.isValid && (
        <Alert 
          severity="warning" 
          sx={{ mt: 1 }}
          action={
            <Button 
              color="inherit" 
              size="small"
              onClick={() => setShowSuggestions(!showSuggestions)}
            >
              {showSuggestions ? 'Hide' : 'Show'} Suggestions
            </Button>
          }
        >
          {validationResult.message}
        </Alert>
      )}

      {/* Suggestions */}
      <Collapse in={Boolean(showSuggestions && validationResult?.suggestions)}>
        <Box sx={{ mt: 1, p: 1, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            💡 Suggestions:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {validationResult?.suggestions?.map((suggestion, index) => (
              <Chip
                key={index}
                label={suggestion}
                size="small"
                variant="outlined"
                onClick={() => setInputValue(suggestion)}
                sx={{ cursor: 'pointer', fontSize: '0.75rem' }}
              />
            ))}
          </Box>
        </Box>
      </Collapse>

      {/* Success Message */}
      {validationResult?.isValid && inputValue.trim() && (
        <Alert severity="success" sx={{ mt: 1 }}>
          ✅ {validationResult.message}
        </Alert>
      )}
    </Box>
  );
};

export default EnhancedInput;
