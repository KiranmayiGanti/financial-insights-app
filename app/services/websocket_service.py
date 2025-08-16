#!/usr/bin/env python3
"""
WebSocket Service for Real-Time Financial Data
Provides live streaming of stock prices, market data, and portfolio updates
"""

import asyncio
import json
import logging
from typing import Dict, List, Set, Any, Optional
from datetime import datetime, timedelta
from fastapi import WebSocket, WebSocketDisconnect
from app.core.config import settings
from app.services.unified_market_data_service import unified_market_data_service

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages WebSocket connections and broadcasts messages"""
    
    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {
            "stock_prices": set(),
            "portfolio_updates": set(),
            "market_news": set(),
            "general": set()
        }
        self.connection_metadata: Dict[WebSocket, Dict[str, Any]] = {}
    
    async def connect(self, websocket: WebSocket, client_type: str = "general"):
        """Accept a new WebSocket connection"""
        await websocket.accept()
        
        # Store connection metadata
        self.connection_metadata[websocket] = {
            "client_type": client_type,
            "connected_at": datetime.now(),
            "last_heartbeat": datetime.now(),
            "subscriptions": set()
        }
        
        # Add to appropriate connection pool
        if client_type in self.active_connections:
            self.active_connections[client_type].add(websocket)
        else:
            self.active_connections["general"].add(websocket)
        
        logger.info(f"WebSocket connected: {client_type} (total: {len(self.active_connections[client_type])})")
        
        # Send welcome message
        await self.send_personal_message(websocket, {
            "type": "connection_established",
            "message": f"Connected to {client_type} stream",
            "timestamp": datetime.now().isoformat(),
            "available_streams": list(self.active_connections.keys())
        })
    
    def disconnect(self, websocket: WebSocket):
        """Remove a WebSocket connection"""
        # Remove from all connection pools
        for connections in self.active_connections.values():
            connections.discard(websocket)
        
        # Clean up metadata
        if websocket in self.connection_metadata:
            client_type = self.connection_metadata[websocket]["client_type"]
            logger.info(f"WebSocket disconnected: {client_type}")
            del self.connection_metadata[websocket]
    
    async def send_personal_message(self, websocket: WebSocket, message: Dict[str, Any]):
        """Send a message to a specific WebSocket connection"""
        try:
            await websocket.send_text(json.dumps(message))
        except Exception as e:
            logger.error(f"Failed to send personal message: {e}")
            self.disconnect(websocket)
    
    async def broadcast_to_stream(self, message: Dict[str, Any], stream_type: str):
        """Broadcast a message to all connections in a specific stream"""
        if stream_type not in self.active_connections:
            return
        
        disconnected = set()
        for connection in self.active_connections[stream_type]:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Failed to broadcast to connection: {e}")
                disconnected.add(connection)
        
        # Clean up disconnected connections
        for connection in disconnected:
            self.disconnect(connection)
    
    async def broadcast_to_all(self, message: Dict[str, Any]):
        """Broadcast a message to all active connections"""
        all_connections = set()
        for connections in self.active_connections.values():
            all_connections.update(connections)
        
        disconnected = set()
        for connection in all_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Failed to broadcast to all: {e}")
                disconnected.add(connection)
        
        # Clean up disconnected connections
        for connection in disconnected:
            self.disconnect(connection)
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """Get statistics about active connections"""
        return {
            "total_connections": sum(len(connections) for connections in self.active_connections.values()),
            "stream_connections": {stream: len(connections) for stream, connections in self.active_connections.items()},
            "timestamp": datetime.now().isoformat()
        }

class WebSocketService:
    """Main WebSocket service for real-time financial data"""
    
    def __init__(self):
        self.connection_manager = ConnectionManager()
        self.unified_service = unified_market_data_service
        self.is_running = False
        self.data_streams = {}
        
        # Stream configuration
        self.stream_configs = {
            "stock_prices": {
                "interval": 5,  # seconds
                "symbols": ["AAPL", "GOOGL", "MSFT", "TSLA", "NVDA"],
                "enabled": True
            },
            "market_news": {
                "interval": 30,  # seconds
                "enabled": True
            },
            "portfolio_updates": {
                "interval": 10,  # seconds
                "enabled": True
            }
        }
    
    async def start_data_streams(self):
        """Start all configured data streams"""
        if self.is_running:
            return
        
        self.is_running = True
        logger.info("Starting WebSocket data streams...")
        
        # Start stock price stream
        if self.stream_configs["stock_prices"]["enabled"]:
            asyncio.create_task(self._stock_price_stream())
        
        # Start market news stream
        if self.stream_configs["market_news"]["enabled"]:
            asyncio.create_task(self._market_news_stream())
        
        # Start portfolio updates stream
        if self.stream_configs["portfolio_updates"]["enabled"]:
            asyncio.create_task(self._portfolio_updates_stream())
        
        logger.info("WebSocket data streams started successfully")
    
    async def stop_data_streams(self):
        """Stop all data streams"""
        self.is_running = False
        logger.info("WebSocket data streams stopped")
    
    async def _stock_price_stream(self):
        """Stream real-time stock prices from live APIs"""
        while self.is_running:
            try:
                symbols = self.stream_configs["stock_prices"]["symbols"]
                interval = self.stream_configs["stock_prices"]["interval"]
                
                # Get real stock prices from unified service
                price_updates = []
                for symbol in symbols:
                    try:
                        stock_data = await self.unified_service.get_stock_price(symbol, use_fallback=True)
                        if stock_data and stock_data.get('price'):
                            price_updates.append(stock_data)
                        else:
                            logger.warning(f"No data received for {symbol}")
                    except Exception as e:
                        logger.warning(f"Failed to get price for {symbol}: {e}")
                
                if price_updates:
                    # Broadcast price updates to both specific stream and general stream
                    await self.connection_manager.broadcast_to_stream({
                        "type": "stock_price_update",
                        "data": price_updates,
                        "timestamp": datetime.now().isoformat()
                    }, "stock_prices")
                    
                    # Also broadcast to general stream for demo purposes
                    await self.connection_manager.broadcast_to_stream({
                        "type": "stock_price_update",
                        "data": price_updates,
                        "timestamp": datetime.now().isoformat()
                    }, "general")
                else:
                    logger.warning("No price updates to broadcast")
                
                # Wait for next update
                await asyncio.sleep(interval)
                
            except Exception as e:
                logger.error(f"Error in stock price stream: {e}")
                await asyncio.sleep(5)  # Wait before retrying
    
    async def _market_news_stream(self):
        """Stream market news updates from live APIs"""
        while self.is_running:
            try:
                interval = self.stream_configs["market_news"]["interval"]
                
                # Get real market news from unified service
                try:
                    news_data = await self.unified_service.get_market_news(limit=5, use_fallback=True)
                    if news_data and news_data.get('news'):
                        # Broadcast news updates to both specific stream and general stream
                        await self.connection_manager.broadcast_to_stream({
                            "type": "market_news_update",
                            "data": news_data['news'],
                            "timestamp": datetime.now().isoformat()
                        }, "market_news")
                        
                        # Also broadcast to general stream for demo purposes
                        await self.connection_manager.broadcast_to_stream({
                            "type": "market_news_update",
                            "data": news_data['news'],
                            "timestamp": datetime.now().isoformat()
                        }, "general")
                    else:
                        logger.warning("No news data received")
                except Exception as e:
                    logger.warning(f"Failed to get market news: {e}")
                
                # Wait for next update
                await asyncio.sleep(interval)
                
            except Exception as e:
                logger.error(f"Error in market news stream: {e}")
                await asyncio.sleep(10)  # Wait before retrying
    
    async def _portfolio_updates_stream(self):
        """Stream portfolio performance updates"""
        while self.is_running:
            try:
                interval = self.stream_configs["portfolio_updates"]["interval"]
                
                # Simulate portfolio updates (in production, this would come from real portfolio data)
                portfolio_updates = {
                    "total_value": 125000.00,
                    "daily_change": 1250.50,
                    "daily_change_percent": 1.01,
                    "top_performers": [
                        {"symbol": "NVDA", "change": 45.20, "change_percent": 2.1},
                        {"symbol": "AAPL", "change": 12.80, "change_percent": 0.8}
                    ],
                    "worst_performers": [
                        {"symbol": "TSLA", "change": -15.30, "change_percent": -1.2}
                    ],
                    "timestamp": datetime.now().isoformat()
                }
                
                # Broadcast portfolio updates to both specific stream and general stream
                await self.connection_manager.broadcast_to_stream({
                    "type": "portfolio_update",
                    "data": portfolio_updates,
                    "timestamp": datetime.now().isoformat()
                }, "portfolio_updates")
                
                # Also broadcast to general stream for demo purposes
                await self.connection_manager.broadcast_to_stream({
                    "type": "portfolio_update",
                    "data": portfolio_updates,
                    "timestamp": datetime.now().isoformat()
                }, "general")
                
                # Wait for next update
                await asyncio.sleep(interval)
                
            except Exception as e:
                logger.error(f"Error in portfolio updates stream: {e}")
                await asyncio.sleep(10)  # Wait before retrying
    
    async def handle_websocket(self, websocket: WebSocket, client_type: str = "general"):
        """Handle individual WebSocket connections"""
        await self.connection_manager.connect(websocket, client_type)
        
        try:
            while True:
                # Wait for messages from client
                data = await websocket.receive_text()
                message = json.loads(data)
                
                # Handle different message types
                await self._handle_client_message(websocket, message)
                
        except WebSocketDisconnect:
            logger.info("WebSocket client disconnected")
        except Exception as e:
            logger.error(f"WebSocket error: {e}")
        finally:
            self.connection_manager.disconnect(websocket)
    
    async def _handle_client_message(self, websocket: WebSocket, message: Dict[str, Any]):
        """Handle messages from WebSocket clients"""
        try:
            message_type = message.get("type")
            
            if message_type == "subscribe":
                # Handle subscription to specific streams
                streams = message.get("streams", [])
                await self._handle_subscription(websocket, streams)
                
            elif message_type == "unsubscribe":
                # Handle unsubscription from streams
                streams = message.get("streams", [])
                await self._handle_unsubscription(websocket, streams)
                
            elif message_type == "heartbeat":
                # Update last heartbeat
                if websocket in self.connection_manager.connection_metadata:
                    self.connection_manager.connection_metadata[websocket]["last_heartbeat"] = datetime.now()
                
            elif message_type == "request_data":
                # Handle specific data requests
                await self._handle_data_request(websocket, message)
                
            else:
                # Unknown message type
                await self.connection_manager.send_personal_message(websocket, {
                    "type": "error",
                    "message": f"Unknown message type: {message_type}",
                    "timestamp": datetime.now().isoformat()
                })
                
        except Exception as e:
            logger.error(f"Error handling client message: {e}")
            await self.connection_manager.send_personal_message(websocket, {
                "type": "error",
                "message": f"Error processing message: {str(e)}",
                "timestamp": datetime.now().isoformat()
            })
    
    async def _handle_subscription(self, websocket: WebSocket, streams: List[str]):
        """Handle client subscription to data streams"""
        if websocket not in self.connection_manager.connection_metadata:
            return
        
        metadata = self.connection_manager.connection_metadata[websocket]
        metadata["subscriptions"].update(streams)
        
        # Send confirmation
        await self.connection_manager.send_personal_message(websocket, {
            "type": "subscription_confirmed",
            "streams": list(metadata["subscriptions"]),
            "timestamp": datetime.now().isoformat()
        })
        
        logger.info(f"Client subscribed to streams: {streams}")
    
    async def _handle_unsubscription(self, websocket: WebSocket, streams: List[str]):
        """Handle client unsubscription from data streams"""
        if websocket not in self.connection_manager.connection_metadata:
            return
        
        metadata = self.connection_manager.connection_metadata[websocket]
        metadata["subscriptions"].difference_update(streams)
        
        # Send confirmation
        await self.connection_manager.send_personal_message(websocket, {
            "type": "unsubscription_confirmed",
            "streams": list(metadata["subscriptions"]),
            "timestamp": datetime.now().isoformat()
        })
        
        logger.info(f"Client unsubscribed from streams: {streams}")
    
    async def _handle_data_request(self, websocket: WebSocket, message: Dict[str, Any]):
        """Handle specific data requests from clients"""
        request_type = message.get("request_type")
        
        if request_type == "stock_price":
            symbol = message.get("symbol", "AAPL")
            try:
                # Get real stock price from unified service
                stock_data = await self.unified_service.get_stock_price(symbol, use_fallback=True)
                if stock_data:
                    await self.connection_manager.send_personal_message(websocket, {
                        "type": "stock_price_response",
                        "symbol": symbol,
                        "data": stock_data,
                        "timestamp": datetime.now().isoformat()
                    })
                else:
                    await self.connection_manager.send_personal_message(websocket, {
                        "type": "error",
                        "message": f"No data available for {symbol}",
                        "timestamp": datetime.now().isoformat()
                    })
            except Exception as e:
                await self.connection_manager.send_personal_message(websocket, {
                    "type": "error",
                    "message": f"Failed to get price for {symbol}: {str(e)}",
                    "timestamp": datetime.now().isoformat()
                })
        
        elif request_type == "connection_stats":
            stats = self.connection_manager.get_connection_stats()
            await self.connection_manager.send_personal_message(websocket, {
                "type": "connection_stats",
                "data": stats,
                "timestamp": datetime.now().isoformat()
            })
    
    def get_service_status(self) -> Dict[str, Any]:
        """Get the current status of the WebSocket service"""
        return {
            "service": "WebSocket Real-Time Service",
            "status": "running" if self.is_running else "stopped",
            "connection_stats": self.connection_manager.get_connection_stats(),
            "stream_configs": self.stream_configs,
            "timestamp": datetime.now().isoformat()
        }

# Global WebSocket service instance
websocket_service = WebSocketService()
