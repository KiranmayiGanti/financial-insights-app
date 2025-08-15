import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';

export default function HoldingCard({ holding, onClick, showPerformance = true }) {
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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="subtitle2">
            {holding?.symbol || 'SYMBOL'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {holding?.quantity || 0} shares
          </Typography>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {holding?.companyName || 'Company Name'}
        </Typography>
        
        {showPerformance && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip 
              label={`$${holding?.currentPrice?.toFixed(2) || '0.00'}`}
              size="small"
              color="primary"
            />
            <Chip 
              label={`${holding?.changePercent?.toFixed(2) || '0.00'}%`}
              size="small"
              color={holding?.changePercent > 0 ? 'success' : 'error'}
            />
            <Chip 
              label={`Value: $${holding?.totalValue?.toFixed(2) || '0.00'}`}
              size="small"
              variant="outlined"
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
