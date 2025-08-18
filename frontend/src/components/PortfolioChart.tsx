import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface Allocation {
  asset: string;
  symbol?: string;
  percentage: number;
  value: number;
  color: string;
}

interface PortfolioChartProps {
  allocations?: Allocation[];
}

const PortfolioChart: React.FC<PortfolioChartProps> = ({ 
  allocations = [
    { asset: 'Stocks', symbol: 'STOCKS', percentage: 60, value: 60000, color: '#8884d8' },
    { asset: 'Bonds', symbol: 'BONDS', percentage: 25, value: 25000, color: '#82ca9d' },
    { asset: 'Cash', symbol: 'CASH', percentage: 10, value: 10000, color: '#ffc658' },
    { asset: 'Real Estate', symbol: 'REAL', percentage: 5, value: 5000, color: '#ff7300' }
  ]
}) => {
  // Calculate total portfolio value
  const totalValue = allocations.reduce((sum, item) => sum + item.value, 0);

  // Enhanced tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const allocation = allocations.find(item => item.asset === data.name);
      
      return (
        <Box sx={{ 
          bgcolor: 'background.paper', 
          border: '1px solid', 
          borderColor: 'divider',
          p: 2,
          borderRadius: 1,
          minWidth: 200
        }}>
          <Typography variant="h6" color="text.primary" gutterBottom>
            {data.name}
          </Typography>
          
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Allocation: {data.value}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Value: ${allocation?.value?.toLocaleString()}
            </Typography>
          </Box>
        </Box>
      );
    }
    return null;
  };

  try {
    const chartData = allocations.map(item => ({
      name: item.asset,
      value: item.percentage,
      color: item.color
    }));

    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Portfolio Allocation
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Portfolio Value */}
              <Chip
                label={`Total: $${totalValue.toLocaleString()}`}
                color="primary"
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>
          
          {/* Portfolio Value Summary */}
          <Box sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Total Portfolio Value
            </Typography>
            
            <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
              ${totalValue.toLocaleString()}
            </Typography>
            
            <Typography variant="caption" color="text.secondary">
              💡 Portfolio allocation overview
            </Typography>
          </Box>
          
          <Grid container spacing={2} sx={{ height: 'calc(100% - 140px)' }}>
            <Grid item xs={12} md={6} sx={{ height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h6" gutterBottom>
                  Allocation Summary
                </Typography>
                
                {allocations.map((item, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box 
                          sx={{ 
                            width: 16, 
                            height: 16, 
                            bgcolor: item.color, 
                            borderRadius: '50%',
                            mr: 1
                          }} 
                        />
                        <Typography variant="body2">
                          {item.asset}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {item.percentage}%
                      </Typography>
                    </Box>
                    
                    <Typography variant="caption" color="text.secondary">
                      ${item.value.toLocaleString()}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  } catch (error) {
    console.error('PortfolioChart Error:', error);
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="error" gutterBottom>
              Portfolio Chart Error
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

export default PortfolioChart;
