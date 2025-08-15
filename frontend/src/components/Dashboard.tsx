import { useState } from 'react';
import useSWR from 'swr';
import { 
  Box, Grid, CssBaseline, Container, Paper, 
  ThemeProvider, createTheme 
} from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import { 
  RiskProfileCard, 
  PortfolioChart,
  NewsSentimentFeed,
  FinancialChat,
  ThemeToggle
} from './index';

const fetcher = (url: string) => fetch(url).then(res => res.json());

// Extend the Material-UI theme to include financial colors
declare module '@mui/material/styles' {
  interface Palette {
    financial: {
      gain: string;
      loss: string;
    };
  }
  interface PaletteOptions {
    financial?: {
      gain: string;
      loss: string;
    };
  }
}

export default function Dashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      financial: {
        gain: '#4caf50',
        loss: '#f44336'
      }
    }
  });

  // Data fetching
  const { data: profile } = useSWR('/mcp/profile', fetcher, { refreshInterval: 10000 });
  const { data: portfolio } = useSWR('/mcp/optimize', fetcher);
  const { data: sentiment } = useSWR('/mcp/sentiment', fetcher);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
        </Box>

        <Grid container spacing={3}>
          {/* Risk Profile */}
          <Grid item xs={12} md={6} lg={4}>
            <ErrorBoundary fallback={<ErrorFallback component="Risk Profile" />}>
              <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
                <RiskProfileCard 
                  riskLevel={profile?.risk_level} 
                  alignment={profile?.alignment_score} 
                />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* Portfolio Allocation */}
          <Grid item xs={12} md={6} lg={8}>
            <ErrorBoundary fallback={<ErrorFallback component="Portfolio" />}>
              <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
                <PortfolioChart allocations={portfolio?.allocations} />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* News Sentiment */}
          <Grid item xs={12} lg={6}>
            <ErrorBoundary fallback={<ErrorFallback component="News" />}>
              <Paper elevation={3} sx={{ p: 2, height: 400 }}>
                <NewsSentimentFeed items={sentiment?.news} />
              </Paper>
            </ErrorBoundary>
          </Grid>

          {/* Chat Interface */}
          <Grid item xs={12} lg={6}>
            <ErrorBoundary fallback={<ErrorFallback component="Chat" />}>
              <Paper elevation={3} sx={{ p: 2, height: 400 }}>
                <FinancialChat />
              </Paper>
            </ErrorBoundary>
          </Grid>
        </Grid>
      </Container>
    </ThemeProvider>
  );
}

function ErrorFallback({ component, error }: { component: string; error?: Error }) {
  return (
    <div role="alert">
      <p>Failed to load {component}</p>
      {error && <pre>{error.message}</pre>}
    </div>
  );
}
