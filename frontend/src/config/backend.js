// Backend configuration for Financial Analytics Platform
const config = {
  // Development backend (localhost)
  development: {
    baseURL: 'http://localhost:8000',
    wsURL: 'ws://localhost:8000/ws',
    apiVersion: 'v1'
  },
  
  // Production backend (Fly.io)
  production: {
    baseURL: 'https://financial-analytics-backend.fly.dev',
    wsURL: 'wss://financial-analytics-backend.fly.dev/ws',
    apiVersion: 'v1'
  }
};

// Get current environment - use import.meta.env for Vite
const isDevelopment = import.meta.env?.MODE === 'development' || 
                     window.location.hostname === 'localhost' ||
                     window.location.hostname === '127.0.0.1';

// Export current configuration
export const backendConfig = isDevelopment ? config.development : config.production;

// Helper functions
export const getAPIUrl = (endpoint) => {
  return `${backendConfig.baseURL}/api/${backendConfig.apiVersion}/${endpoint}`;
};

export const getWebSocketUrl = () => {
  return backendConfig.wsURL;
};

export const getBaseURL = () => {
  return backendConfig.baseURL;
};

export default backendConfig;
