import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Tabs,
  Tab,
  IconButton,
  Collapse
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Remove,
  ExpandMore,
  ExpandLess,
  Article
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
  const [selectedTab, setSelectedTab] = useState(0);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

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

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" gutterBottom>
          News Sentiment Feed
        </Typography>

        <Tabs 
          value={selectedTab} 
          onChange={(_, newValue) => setSelectedTab(newValue)}
          sx={{ mb: 2 }}
        >
          <Tab label="All" />
          <Tab label="Positive" />
          <Tab label="Negative" />
          <Tab label="Neutral" />
        </Tabs>

        <List sx={{ flex: 1, overflow: 'auto' }}>
          {filteredItems.map((item) => (
            <ListItem 
              key={item.id} 
              sx={{ 
                border: '1px solid', 
                borderColor: 'divider', 
                borderRadius: 1, 
                mb: 1,
                flexDirection: 'column',
                alignItems: 'stretch'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%' }}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <Article />
                  </Avatar>
                </ListItemAvatar>
                
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle2" sx={{ flex: 1 }}>
                        {item.title}
                      </Typography>
                      <IconButton 
                        size="small" 
                        onClick={() => toggleExpanded(item.id)}
                      >
                        {expandedItems.has(item.id) ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </Box>
                  }
                  secondary={
                    <Box>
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
                        {item.sectors.map((sector, index) => (
                          <Chip
                            key={index}
                            label={sector}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  }
                />
              </Box>
              
              <Collapse in={expandedItems.has(item.id)}>
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary">
                    {item.summary || 'No summary available for this news item.'}
                  </Typography>
                </Box>
              </Collapse>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

export default NewsSentimentFeed;
