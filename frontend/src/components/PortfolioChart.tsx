import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface Allocation {
  asset: string;
  percentage: number;
  value: number;
  color: string;
}

interface PortfolioChartProps {
  allocations?: Allocation[];
}

const PortfolioChart: React.FC<PortfolioChartProps> = ({ 
  allocations = [
    { asset: 'Stocks', percentage: 60, value: 60000, color: '#8884d8' },
    { asset: 'Bonds', percentage: 25, value: 25000, color: '#82ca9d' },
    { asset: 'Cash', percentage: 10, value: 10000, color: '#ffc658' },
    { asset: 'Real Estate', percentage: 5, value: 5000, color: '#ff7300' }
  ]
}) => {
  const chartData = allocations.map(item => ({
    name: item.asset,
    value: item.percentage,
    color: item.color
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const allocation = allocations.find(item => item.asset === data.name);
      return (
        <Box sx={{ 
          bgcolor: 'background.paper', 
          border: '1px solid', 
          borderColor: 'divider',
          p: 1,
          borderRadius: 1
        }}>
          <Typography variant="body2" color="text.primary">
            {data.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {data.value}% (${allocation?.value?.toLocaleString()})
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1 }}>
        <Typography variant="h6" gutterBottom>
          Portfolio Allocation
        </Typography>
        
        <Grid container spacing={2} sx={{ height: 'calc(100% - 60px)' }}>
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
                    <Typography variant="body2" fontWeight="bold">
                      {item.percentage}%
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    ${item.value.toLocaleString()}
                  </Typography>
                </Box>
              ))}
              
              <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total Portfolio Value
                </Typography>
                <Typography variant="h6" color="primary">
                  ${allocations.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default PortfolioChart;
