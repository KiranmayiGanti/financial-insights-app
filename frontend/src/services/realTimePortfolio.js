import { backendConfig } from '../config/backend';

class RealTimePortfolioService {
  constructor() {
    this.ws = null;
    this.subscribers = new Set();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.isConnected = false;
    this.heartbeatInterval = null;
    this.connectionStatus = 'disconnected';
  }

  // Connect to WebSocket
  connect() {
    try {
      const wsUrl = backendConfig.wsURL.replace('ws://', 'wss://').replace('http://', 'https://');
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('🔌 Real-time portfolio connection established');
        this.isConnected = true;
        this.connectionStatus = 'connected';
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.notifySubscribers({ type: 'connection', status: 'connected' });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('🔌 Real-time portfolio connection closed');
        this.isConnected = false;
        this.connectionStatus = 'disconnected';
        this.stopHeartbeat();
        this.notifySubscribers({ type: 'connection', status: 'disconnected' });
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.connectionStatus = 'error';
        this.notifySubscribers({ type: 'connection', status: 'error', error });
      };

    } catch (error) {
      console.error('Failed to establish WebSocket connection:', error);
      this.connectionStatus = 'error';
      this.notifySubscribers({ type: 'connection', status: 'error', error });
    }
  }

  // Handle incoming messages
  handleMessage(data) {
    switch (data.type) {
      case 'portfolio_update':
        this.notifySubscribers({
          type: 'portfolio_update',
          data: data.portfolio,
          timestamp: new Date().toISOString()
        });
        break;
      
      case 'price_update':
        this.notifySubscribers({
          type: 'price_update',
          data: data.prices,
          timestamp: new Date().toISOString()
        });
        break;
      
      case 'market_update':
        this.notifySubscribers({
          type: 'market_update',
          data: data.market,
          timestamp: new Date().toISOString()
        });
        break;
      
      case 'pong':
        // Heartbeat response
        break;
      
      default:
        console.log('Unknown message type:', data.type);
    }
  }

  // Subscribe to real-time updates
  subscribe(callback) {
    this.subscribers.add(callback);
    
    // Send initial connection status
    if (this.isConnected) {
      callback({ type: 'connection', status: 'connected' });
    }
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  // Notify all subscribers
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Subscriber callback error:', error);
      }
    });
  }

  // Start heartbeat to keep connection alive
  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000); // Send ping every 30 seconds
  }

  // Stop heartbeat
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Attempt to reconnect
  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
      this.notifySubscribers({ 
        type: 'connection', 
        status: 'failed', 
        message: 'Unable to reconnect after multiple attempts' 
      });
    }
  }

  // Request portfolio updates
  requestPortfolioUpdate(symbols = []) {
    if (this.isConnected && this.ws) {
      this.ws.send(JSON.stringify({
        type: 'subscribe_portfolio',
        symbols: symbols
      }));
    }
  }

  // Request price updates for specific symbols
  requestPriceUpdates(symbols) {
    if (this.isConnected && this.ws) {
      this.ws.send(JSON.stringify({
        type: 'subscribe_prices',
        symbols: symbols
      }));
    }
  }

  // Disconnect
  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
    this.stopHeartbeat();
    this.isConnected = false;
    this.connectionStatus = 'disconnected';
  }

  // Get connection status
  getStatus() {
    return {
      isConnected: this.isConnected,
      status: this.connectionStatus,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// Create singleton instance
const realTimePortfolioService = new RealTimePortfolioService();

export default realTimePortfolioService;
