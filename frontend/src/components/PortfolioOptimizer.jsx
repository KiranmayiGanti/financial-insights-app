import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

export default function PortfolioOptimizer({ data }) {
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h6" gutterBottom>
        Portfolio Optimizer
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This is a placeholder for the lazy-loaded Portfolio Optimizer component.
        In production, this would contain portfolio optimization algorithms.
      </Typography>
      <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
        <Typography variant="caption">
          Data received: {data ? `${Object.keys(data).length} items` : 'No data'}
        </Typography>
      </Box>
    </Paper>
  );
}
