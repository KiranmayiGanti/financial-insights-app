import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Remove
} from '@mui/icons-material';

interface NewsItem {
  id: string;
  title: string;
  source: string;
  publishedDate: string;
  sentimentScore: number;
  sectors: string[];
  summary?: string;
}

interface NewsSentimentFeedProps {
  items?: NewsItem[];
}

const NewsSentimentFeed: React.FC<NewsSentimentFeedProps> = ({ 
  items = [
    {
      id: '1',
      title: 'Tech Stocks Rally on Strong Earnings Reports',
      source: 'Financial Times',
      publishedDate: '2024-01-15T10:00:00Z',
      sentimentScore: 0.85,
      sectors: ['Technology', 'Finance']
    },
    {
      id: '2',
      title: 'Federal Reserve Signals Potential Rate Cuts',
      source: 'Wall Street Journal',
      publishedDate: '2024-01-15T09:30:00Z',
      sentimentScore: 0.65,
      sectors: ['Finance', 'Economy']
    },
    {
      id: '3',
      title: 'Energy Sector Faces Headwinds from Climate Policies',
      source: 'Reuters',
      publishedDate: '2024-01-15T08:45:00Z',
      sentimentScore: -0.45,
      sectors: ['Energy', 'Environment']
    }
  ]
}) => {
  // Add error boundary and debugging
  try {
    const [selectedTab, setSelectedTab] = useState(0);

    const getSentimentColor = (score: number) => {
      if (score > 0.3) return 'success';
      if (score < -0.3) return 'error';
      return 'warning';
    };

    const getSentimentIcon = (score: number) => {
      if (score > 0.3) return <TrendingUp />;
      if (score < -0.3) return <TrendingDown />;
      return <Remove />;
    };

    const getSentimentLabel = (score: number) => {
      if (score > 0.3) return 'Positive';
      if (score < -0.3) return 'Negative';
      return 'Neutral';
    };

    const filteredItems = items.filter(item => {
      if (selectedTab === 0) return true; // All news
      if (selectedTab === 1) return item.sentimentScore > 0.3; // Positive
      if (selectedTab === 2) return item.sentimentScore < -0.3; // Negative
      return Math.abs(item.sentimentScore) <= 0.3; // Neutral
    });

    // Simplified version for testing
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h6" gutterBottom>
            News Sentiment Feed
          </Typography>
          
          {/* Simplified tabs */}
          <Box sx={{ mb: 2, display: 'flex', gap: 1 }}>
            {['All', 'Positive', 'Negative', 'Neutral'].map((label, index) => (
              <Chip
                key={label}
                label={label}
                color={selectedTab === index ? 'primary' : 'default'}
                onClick={() => setSelectedTab(index)}
                clickable
              />
            ))}
          </Box>

          {/* Simplified news list */}
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {filteredItems.slice(0, 3).map((item) => (
              <Box 
                key={item.id} 
                sx={{ 
                  border: '1px solid', 
                  borderColor: 'divider', 
                  borderRadius: 1, 
                  mb: 1,
                  p: 2
                }}
              >
                <Typography variant="subtitle2" gutterBottom>
                  {item.title}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    {item.source}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(item.publishedDate).toLocaleDateString()}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Chip
                    icon={getSentimentIcon(item.sentimentScore)}
                    label={getSentimentLabel(item.sentimentScore)}
                    color={getSentimentColor(item.sentimentScore)}
                    size="small"
                  />
                  <Typography variant="caption" color="text.secondary">
                    Score: {item.sentimentScore.toFixed(2)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {item.sectors.map((sector, sectorIndex) => (
                    <Chip
                      key={sectorIndex}
                      label={sector}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    );
  } catch (error) {
    console.error('NewsSentimentFeed Error:', error);
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="error" gutterBottom>
              News Component Error
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {error instanceof Error ? error.message : 'Unknown error occurred'}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }
};

export default NewsSentimentFeed;
