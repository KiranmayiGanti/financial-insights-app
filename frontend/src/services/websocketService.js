import { backendConfig, getWebSocketUrl } from '../config/backend';

class WebSocketService {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.subscribers = new Map();
    this.heartbeatInterval = null;
    this.connectionTimeout = null;
  }

  // Connect to WebSocket
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      try {
        const wsUrl = getWebSocketUrl();
        console.log('Connecting to WebSocket:', wsUrl);
        
        this.ws = new WebSocket(wsUrl);
        
        // Set connection timeout
        this.connectionTimeout = setTimeout(() => {
          if (this.ws.readyState !== WebSocket.OPEN) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

        this.ws.onopen = () => {
          console.log('WebSocket connected successfully');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          clearTimeout(this.connectionTimeout);
          
          // Start heartbeat
          this.startHeartbeat();
          
          // Notify subscribers
          this.notifySubscribers('connection', { status: 'connected' });
          
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket closed:', event.code, event.reason);
          this.isConnected = false;
          this.stopHeartbeat();
          clearTimeout(this.connectionTimeout);
          
          // Notify subscribers
          this.notifySubscribers('connection', { status: 'disconnected', code: event.code });
          
          // Attempt to reconnect if not a clean close
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            console.log(`WebSocket closed unexpectedly (code: ${event.code}), attempting to reconnect...`);
            this.scheduleReconnect();
          } else if (event.code === 1000) {
            console.log('WebSocket closed cleanly by user or server');
          } else {
            console.log('Max reconnection attempts reached, stopping reconnection');
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          clearTimeout(this.connectionTimeout);
          reject(error);
        };

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.ws) {
      this.stopHeartbeat();
      clearTimeout(this.connectionTimeout);
      
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.close(1000, 'User disconnect');
      }
      
      this.ws = null;
      this.isConnected = false;
      
      // Notify subscribers
      this.notifySubscribers('connection', { status: 'disconnected' });
    }
  }

  // Subscribe to market data
  subscribe(symbols, callback) {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, cannot subscribe');
      return false;
    }

    const subscriptionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store subscriber
    this.subscribers.set(subscriptionId, {
      symbols,
      callback,
      type: 'market_data'
    });

    // Send subscription message
    const message = {
      action: 'subscribe',
      symbols: Array.isArray(symbols) ? symbols : [symbols],
      subscription_id: subscriptionId
    };

    this.sendMessage(message);
    console.log('Subscribed to symbols:', symbols);
    
    return subscriptionId;
  }

  // Unsubscribe from market data
  unsubscribe(subscriptionId) {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, cannot unsubscribe');
      return false;
    }

    const subscriber = this.subscribers.get(subscriptionId);
    if (subscriber) {
      // Send unsubscribe message
      const message = {
        action: 'unsubscribe',
        subscription_id: subscriptionId
      };

      this.sendMessage(message);
      
      // Remove subscriber
      this.subscribers.delete(subscriptionId);
      console.log('Unsubscribed from subscription:', subscriptionId);
      
      return true;
    }
    
    return false;
  }

  // Send message to WebSocket
  sendMessage(message) {
    if (!this.isConnected || !this.ws) {
      console.warn('WebSocket not connected, cannot send message');
      return false;
    }

    try {
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      return false;
    }
  }

  // Handle incoming messages
  handleMessage(data) {
    console.log('WebSocket message received:', data);
    
    switch (data.type) {
      case 'market_data':
        this.handleMarketData(data);
        break;
      case 'heartbeat':
        this.handleHeartbeat(data);
        break;
      case 'subscription_ack':
        this.handleSubscriptionAck(data);
        break;
      case 'subscription_error':
        this.handleSubscriptionError(data);
        break;
      case 'connection_ack':
        this.handleConnectionAck(data);
        break;
      case 'echo':
        this.handleEcho(data);
        break;
      case 'news_update':
        this.handleNewsUpdate(data);
        break;
      case 'portfolio_update':
        this.handlePortfolioUpdate(data);
        break;
      case 'error':
        this.handleError(data);
        break;
      default:
        console.log('Unknown message type:', data.type, data);
        // Try to handle unknown messages gracefully
        this.handleUnknownMessage(data);
    }
  }

  // Handle market data updates
  handleMarketData(data) {
    this.subscribers.forEach((subscriber, subscriptionId) => {
      if (subscriber.type === 'market_data' && 
          subscriber.symbols.includes(data.symbol)) {
        subscriber.callback({
          type: 'market_data',
          data: data,
          subscription_id: subscriptionId
        });
      }
    });
  }

  // Handle subscription acknowledgment
  handleSubscriptionAck(data) {
    this.notifySubscribers('subscription_ack', data);
  }

  // Handle subscription errors
  handleSubscriptionError(data) {
    console.error('Subscription error:', data);
    this.notifySubscribers('subscription_error', data);
  }

  // Handle errors
  handleError(data) {
    console.error('WebSocket error:', data);
    this.notifySubscribers('error', data);
  }

  // Handle heartbeat
  handleHeartbeat(data) {
    // Send heartbeat response
    this.sendMessage({ action: 'heartbeat' });
  }

  // Handle connection acknowledgment
  handleConnectionAck(data) {
    console.log('Connection acknowledged:', data);
    this.notifySubscribers('connection_ack', data);
  }

  // Handle echo messages
  handleEcho(data) {
    console.log('Echo received:', data);
    // Echo messages are usually for testing connectivity
    this.notifySubscribers('echo', data);
  }

  // Handle news updates
  handleNewsUpdate(data) {
    console.log('News update received:', data);
    this.notifySubscribers('news_update', data);
  }

  // Handle portfolio updates
  handlePortfolioUpdate(data) {
    console.log('Portfolio update received:', data);
    this.notifySubscribers('portfolio_update', data);
  }

  // Handle unknown messages gracefully
  handleUnknownMessage(data) {
    console.log('Handling unknown message type:', data.type);
    // Try to notify subscribers with the unknown message
    this.notifySubscribers('unknown_message', data);
  }

  // Start heartbeat
  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        console.log('Sending heartbeat...');
        this.sendMessage({ action: 'heartbeat', timestamp: Date.now() });
      } else {
        console.log('WebSocket not ready for heartbeat, stopping interval');
        this.stopHeartbeat();
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  // Stop heartbeat
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Schedule reconnection
  scheduleReconnect() {
    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000);
    
    console.log(`Scheduling reconnection attempt ${this.reconnectAttempts} in ${delay}ms`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  // Notify all subscribers
  notifySubscribers(event, data) {
    this.subscribers.forEach((subscriber, subscriptionId) => {
      if (subscriber.callback) {
        try {
          subscriber.callback({
            type: event,
            data: data,
            subscription_id: subscriptionId
          });
        } catch (error) {
          console.error('Error in subscriber callback:', error);
        }
      }
    });
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: this.ws ? this.ws.readyState : WebSocket.CLOSED,
      reconnectAttempts: this.reconnectAttempts,
      subscribers: this.subscribers.size
    };
  }

  // Cleanup
  cleanup() {
    this.disconnect();
    this.subscribers.clear();
  }
}

// Create singleton instance
const websocketService = new WebSocketService();

export default websocketService;
export { WebSocketService };
