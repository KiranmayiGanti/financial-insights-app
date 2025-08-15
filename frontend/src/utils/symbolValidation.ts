// Frontend validation helper for stock symbols
export interface ValidationResult {
  isValid: boolean;
  message: string;
  suggestions?: string[];
  errorType?: 'common_word' | 'too_short' | 'invalid_format' | 'unknown_symbol';
}

// Common words that should not be treated as stock symbols
const COMMON_WORDS = [
  'BUY', 'SELL', 'HOLD', 'WHAT', 'WHEN', 'WHERE', 'WHY', 'HOW',
  'GOOD', 'BAD', 'BEST', 'WORST', 'NEW', 'OLD', 'BIG', 'SMALL',
  'IS', 'ARE', 'WAS', 'WERE', 'BEEN', 'BEING', 'HAVE', 'HAS', 'HAD',
  'VS', 'VERSUS', 'COMPARE', 'COMPARISON', 'ANALYSIS', 'OUTLOOK',
  'ETF', 'STOCK', 'SHARES', 'INVESTMENT', 'PORTFOLIO', 'MARKET',
  'NO', 'YES', 'NOT', 'HERE', 'THERE', 'THIS', 'THAT', 'THESE', 'THOSE',
  'CASE', 'WITH', 'FROM', 'INTO', 'UPON', 'WITHIN', 'WITHOUT',
  'ABOUT', 'ABOVE', 'BELOW', 'BEFORE', 'AFTER', 'DURING', 'SINCE',
  'LOOKING', 'PERFORMANCE', 'PRICE', 'VALUE', 'GROWTH', 'INCOME',
  'THE', 'AND', 'OR', 'FOR', 'YOU', 'YOUR', 'THEY', 'THEIR', 'MY', 'ME',
  'CAN', 'WILL', 'SHOULD', 'WOULD', 'COULD', 'MIGHT', 'MAY', 'MUST',
  'IT', 'TO', 'IN', 'ON', 'AT', 'BY', 'OF', 'FOR', 'ABOUT', 'AGAINST',
  'BETWEEN', 'AMONG', 'THROUGH', 'DURING', 'BEFORE', 'AFTER', 'SINCE',
  'UNTIL', 'WHILE', 'ALTHOUGH', 'BECAUSE', 'UNLESS', 'IF', 'WHEN'
];

// Known valid stock symbols for suggestions
const KNOWN_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'BRK.B',
  'JPM', 'JNJ', 'BLSH', 'AMD', 'INTC', 'QCOM', 'CRM', 'ADBE', 'ORCL',
  'CSCO', 'IBM', 'HPQ', 'DELL', 'VMW', 'SNOW', 'SPY', 'QQQ', 'VTI', 'VOO'
];

// Sector-based symbol suggestions
const SECTOR_SUGGESTIONS = {
  'tech': ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'TSLA', 'META', 'AMZN'],
  'finance': ['JPM', 'BAC', 'WFC', 'GS', 'MS', 'BRK.B'],
  'healthcare': ['JNJ', 'PFE', 'UNH', 'ABBV', 'TMO', 'ABT'],
  'energy': ['XOM', 'CVX', 'COP', 'EOG', 'SLB'],
  'consumer': ['PG', 'KO', 'PEP', 'WMT', 'HD', 'MCD', 'DIS'],
  'etf': ['SPY', 'QQQ', 'VTI', 'VOO', 'ARKK', 'TQQQ']
};

export const validateSymbolInput = (text: string): ValidationResult => {
  const trimmedText = text.trim();
  
  if (!trimmedText) {
    return {
      isValid: false,
      message: 'Please enter a question about stocks',
      errorType: 'too_short'
    };
  }
  
  // Check if input is too short
  if (trimmedText.length < 3) {
    return {
      isValid: false,
      message: 'Please enter a longer question (at least 3 characters)',
      errorType: 'too_short'
    };
  }
  
  // Check if input is just common words
  const words = trimmedText.toUpperCase().split(/\s+/);
  const hasValidContent = words.some(word => !COMMON_WORDS.includes(word));
  
  if (!hasValidContent) {
    return {
      isValid: false,
      message: 'Please ask a specific question about stocks or companies',
      errorType: 'common_word',
      suggestions: ['Try: "What about NVDA?"', 'Try: "Is AAPL a good investment?"', 'Try: "BLSH stock analysis"']
    };
  }
  
  // Check for potential stock symbols
  const potentialSymbols = extractPotentialSymbols(trimmedText);
  
  if (potentialSymbols.length === 0) {
    return {
      isValid: false,
      message: 'No stock symbols detected. Try mentioning a company or ticker symbol.',
      errorType: 'unknown_symbol',
      suggestions: ['Try: "What about NVDA?"', 'Try: "Is AAPL a good investment?"', 'Try: "BLSH stock analysis"']
    };
  }
  
  // Check if any of the potential symbols are known
  const knownSymbols = potentialSymbols.filter(symbol => 
    KNOWN_SYMBOLS.includes(symbol.toUpperCase())
  );
  
  if (knownSymbols.length === 0) {
    return {
      isValid: true,
      message: 'Question received. Analyzing...',
      suggestions: ['Popular stocks: AAPL, MSFT, GOOGL, NVDA, TSLA']
    };
  }
  
  return {
    isValid: true,
    message: `Analyzing ${knownSymbols.join(', ')}...`,
    suggestions: getRelatedSuggestions(knownSymbols[0])
  };
};

const extractPotentialSymbols = (text: string): string[] => {
  // Regex to find potential stock symbols (2-5 uppercase letters, can include dots)
  const symbolPattern = /\b([A-Z]{2,5}(?:\.[A-Z])?)\b/g;
  const matches = text.toUpperCase().match(symbolPattern) || [];
  
  // Filter out common words
  return matches.filter(match => !COMMON_WORDS.includes(match));
};

const getRelatedSuggestions = (symbol: string): string[] => {
  const upperSymbol = symbol.toUpperCase();
  
  // Find sector for the symbol
  for (const [sector, symbols] of Object.entries(SECTOR_SUGGESTIONS)) {
    if (symbols.includes(upperSymbol)) {
      const otherSymbols = symbols.filter(s => s !== upperSymbol).slice(0, 3);
      return [
        `Other ${sector} stocks: ${otherSymbols.join(', ')}`,
        `Compare ${upperSymbol} vs ${otherSymbols[0]}`,
        `${upperSymbol} sector analysis`
      ];
    }
  }
  
  // Default suggestions
  return [
    `Get ${upperSymbol} price`,
    `${upperSymbol} technical analysis`,
    `${upperSymbol} vs competitors`
  ];
};

export const getInputPlaceholder = (): string => {
  const placeholders = [
    'Ask about a stock (e.g. "What about NVDA?")',
    'Investment question (e.g. "Is AAPL a good buy?")',
    'Stock analysis (e.g. "BLSH stock price")',
    'Portfolio advice (e.g. "Should I buy TSLA?")',
    'Market research (e.g. "MSFT vs GOOGL")'
  ];
  
  // Return a random placeholder for variety
  return placeholders[Math.floor(Math.random() * placeholders.length)];
};

export const getQuickQuestions = (): string[] => {
  return [
    'What about NVDA?',
    'Is AAPL a good investment?',
    'BLSH stock analysis',
    'Should I buy TSLA?',
    'MSFT vs GOOGL comparison',
    'Best tech stocks to buy',
    'SPY ETF performance',
    'Market sentiment today'
  ];
};

export const validateQuestionComplexity = (text: string): 'simple' | 'moderate' | 'complex' => {
  const wordCount = text.trim().split(/\s+/).length;
  const hasMultipleSymbols = (text.match(/[A-Z]{2,5}/g) || []).length > 1;
  const hasComplexTerms = /\b(portfolio|allocation|rebalance|correlation|volatility|beta|alpha)\b/i.test(text);
  
  if (wordCount > 20 || hasComplexTerms) {
    return 'complex';
  } else if (wordCount > 10 || hasMultipleSymbols) {
    return 'moderate';
  } else {
    return 'simple';
  }
};

export const getComplexityMessage = (complexity: 'simple' | 'moderate' | 'complex'): string => {
  switch (complexity) {
    case 'simple':
      return 'Simple question - quick analysis';
    case 'moderate':
      return 'Moderate complexity - detailed analysis';
    case 'complex':
      return 'Complex question - comprehensive analysis';
    default:
      return 'Analyzing your question...';
  }
};
