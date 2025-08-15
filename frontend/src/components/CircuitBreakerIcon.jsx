import React from 'react';
import { Box, Tooltip, Typography } from '@mui/material';
import { motion } from 'framer-motion';

export function CircuitBreakerIcon({ status, size = 24, showLabel = false }) {
  const getStatusColor = () => {
    switch (status) {
      case 'closed':
        return '#4caf50'; // Green - healthy
      case 'open':
        return '#f44336'; // Red - broken
      case 'half-open':
        return '#ff9800'; // Orange - recovering
      default:
        return '#9e9e9e'; // Gray - unknown
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'closed':
        return 'System Healthy';
      case 'open':
        return 'Circuit Breaker Open';
      case 'half-open':
        return 'Testing Recovery';
      default:
        return 'Unknown Status';
    }
  };

  const getStatusDescription = () => {
    switch (status) {
      case 'closed':
        return 'All systems operating normally';
      case 'open':
        return 'System temporarily disabled due to critical errors';
      case 'half-open':
        return 'Testing if system has recovered';
      default:
        return 'Status unknown';
    }
  };

  // SVG path definitions for different states
  const getSVGPath = () => {
    switch (status) {
      case 'closed':
        // Checkmark in circle - healthy state
        return (
          <path 
            fill={getStatusColor()} 
            d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M10,17l-5-5l1.41-1.41L10,14.17l7.59-7.59L19,8l-9,9z"
          />
        );
      case 'open':
        // X in circle - broken state
        return (
          <path 
            fill={getStatusColor()} 
            d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M16,15.59L15.59,16L12,12.41L8.41,16L8,15.59L11.59,12L8,8.41L8.41,8L12,11.59L15.59,8L16,8.41L12.41,12L16,15.59z"
          />
        );
      case 'half-open':
        // Exclamation in circle - recovering state
        return (
          <path 
            fill={getStatusColor()} 
            d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M13,17h-2v-2h2V17z M13,13h-2V7h2V13z"
          />
        );
      default:
        // Question mark in circle - unknown state
        return (
          <path 
            fill={getStatusColor()} 
            d="M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M13,19h-2v-2h2V19z M15.07,11.25l-0.9,0.92C13.45,12.89,13,13.5,13,15h-2v-0.5c0-1.1,0.45-2.1,1.17-2.83l1.24-1.26C13.8,10.54,14,10.05,14,9.5C14,7.57,12.43,6,10.5,6S7,7.57,7,9.5h2c0-0.83,0.67-1.5,1.5-1.5S12,8.67,12,9.5C12,10.05,11.8,10.54,11.07,11.25z"
          />
        );
    }
  };

  // Animation variants
  const iconVariants = {
    closed: { 
      scale: 1, 
      rotate: 0,
      transition: { duration: 0.3 }
    },
    open: { 
      scale: [1, 1.2, 1], 
      rotate: [0, 180, 360],
      transition: { 
        duration: 0.6,
        times: [0, 0.5, 1]
      }
    },
    'half-open': { 
      scale: [1, 1.1, 1],
      rotate: [0, 90, 0],
      transition: { 
        duration: 0.8,
        repeat: Infinity,
        repeatType: "reverse"
      }
    }
  };

  const pulseVariants = {
    closed: { opacity: 0.3, scale: 1 },
    open: { 
      opacity: [0.3, 0.8, 0.3], 
      scale: [1, 1.1, 1],
      transition: { 
        duration: 1.5,
        repeat: Infinity
      }
    },
    'half-open': { 
      opacity: [0.3, 0.6, 0.3], 
      scale: [1, 1.05, 1],
      transition: { 
        duration: 2,
        repeat: Infinity
      }
    }
  };

  return (
    <Tooltip 
      title={
        <Box>
          <Typography variant="subtitle2" fontWeight="bold">
            {getStatusLabel()}
          </Typography>
          <Typography variant="body2">
            {getStatusDescription()}
          </Typography>
        </Box>
      }
      arrow
      placement="top"
    >
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
        <motion.div
          variants={iconVariants}
          animate={status}
          style={{ position: 'relative' }}
        >
          <svg width={size} height={size} viewBox="0 0 24 24">
            {getSVGPath()}
          </svg>
          
          {/* Pulsing background effect for open/half-open states */}
          {(status === 'open' || status === 'half-open') && (
            <motion.div
              variants={pulseVariants}
              animate={status}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                backgroundColor: getStatusColor(),
                opacity: 0.2,
                zIndex: -1
              }}
            />
          )}
        </motion.div>
        
        {showLabel && (
          <Typography 
            variant="caption" 
            color="text.secondary"
            sx={{ fontWeight: 'medium' }}
          >
            {getStatusLabel()}
          </Typography>
        )}
      </Box>
    </Tooltip>
  );
}

export default CircuitBreakerIcon;
