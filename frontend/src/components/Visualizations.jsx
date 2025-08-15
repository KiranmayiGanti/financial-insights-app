import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

export default function Visualizations({ data }) {
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h6" gutterBottom>
        Complex Visualizations
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This is a placeholder for the lazy-loaded Visualizations component.
        In production, this would contain advanced data visualizations.
      </Typography>
      <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
        <Typography variant="caption">
          Data received: {data ? `${Object.keys(data).length} items` : 'No data'}
        </Typography>
      </Box>
    </Paper>
  );
}
