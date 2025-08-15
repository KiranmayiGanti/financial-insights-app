import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Avatar
} from '@mui/material';
import { TrendingUp, TrendingDown, Balance } from '@mui/icons-material';

interface RiskProfileCardProps {
  riskLevel?: 'conservative' | 'balanced' | 'aggressive';
  alignment?: number;
}

const RiskProfileCard: React.FC<RiskProfileCardProps> = ({ 
  riskLevel = 'balanced', 
  alignment = 75 
}) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'conservative':
        return '#4caf50';
      case 'balanced':
        return '#ff9800';
      case 'aggressive':
        return '#f44336';
      default:
        return '#ff9800';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'conservative':
        return <TrendingDown />;
      case 'balanced':
        return <Balance />;
      case 'aggressive':
        return <TrendingUp />;
      default:
        return <Balance />;
    }
  };

  const getRiskDescription = (level: string) => {
    switch (level) {
      case 'conservative':
        return 'Low risk tolerance, capital preservation focus';
      case 'balanced':
        return 'Moderate risk tolerance, balanced growth and preservation';
      case 'aggressive':
        return 'High risk tolerance, growth focus';
      default:
        return 'Moderate risk tolerance';
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar 
            sx={{ 
              bgcolor: getRiskColor(riskLevel),
              mr: 2,
              width: 48,
              height: 48
            }}
          >
            {getRiskIcon(riskLevel)}
          </Avatar>
          <Box>
            <Typography variant="h6" component="div">
              Risk Profile
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}
            </Typography>
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {getRiskDescription(riskLevel)}
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2">Profile Alignment</Typography>
            <Typography variant="body2" color="primary">
              {alignment}%
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={alignment} 
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Chip 
            label={`${riskLevel} risk`} 
            size="small" 
            color={riskLevel === 'conservative' ? 'success' : riskLevel === 'aggressive' ? 'error' : 'warning'}
          />
          <Chip 
            label={`${alignment}% aligned`} 
            size="small" 
            variant="outlined"
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default RiskProfileCard;
