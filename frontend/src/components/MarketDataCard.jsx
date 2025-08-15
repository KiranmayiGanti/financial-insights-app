import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';

export default function MarketDataCard({ item, onClick }) {
  return (
    <Card 
      sx={{ 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 3 } : {}
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          {item?.symbol || 'SYMBOL'}
        </Typography>
        
        <Typography variant="h6" sx={{ mb: 1 }}>
          ${item?.price?.toFixed(2) || '0.00'}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label={`${item?.changePercent?.toFixed(2) || '0.00'}%`}
            size="small"
            color={item?.changePercent > 0 ? 'success' : 'error'}
          />
          <Chip 
            label={`Vol: ${item?.volume?.toLocaleString() || '0'}`}
            size="small"
            variant="outlined"
          />
        </Box>
        
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {item?.companyName || 'Company Name'}
        </Typography>
      </CardContent>
    </Card>
  );
}
