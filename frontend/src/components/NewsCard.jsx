import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';

export default function NewsCard({ item, onClick, showSentiment = true }) {
  return (
    <Card 
      sx={{ 
        mb: 1, 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 3 } : {}
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          {item?.title || 'News Title'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {item?.source || 'Source'} • {item?.publishedDate || 'Date'}
        </Typography>
        {showSentiment && item?.sentimentScore && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip 
              label={`Sentiment: ${item.sentimentScore.toFixed(2)}`}
              size="small"
              color={item.sentimentScore > 0 ? 'success' : item.sentimentScore < 0 ? 'error' : 'default'}
            />
            {item?.sectors?.map((sector, index) => (
              <Chip key={index} label={sector} size="small" variant="outlined" />
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
