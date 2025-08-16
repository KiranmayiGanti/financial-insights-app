#!/usr/bin/env python3
"""
WebSocket API Endpoints
Provides real-time financial data streaming via WebSocket connections
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from fastapi.responses import HTMLResponse
from typing import Dict, Any
import json
import logging

from app.services.websocket_service import websocket_service
# from app.core.security import get_current_user_optional  # Not needed for WebSocket endpoints

logger = logging.getLogger(__name__)
router = APIRouter()

@router.get("/")
async def get_websocket_root():
    """Get WebSocket endpoint information"""
    return {
        "message": "WebSocket Real-Time API Endpoint",
        "available_streams": [
            "stock_prices - Real-time stock price updates",
            "portfolio_updates - Live portfolio performance",
            "market_news - Breaking market news",
            "general - General real-time updates"
        ],
        "connection_info": {
            "endpoint": "/ws/connect",
            "protocol": "WebSocket",
            "message_format": "JSON",
            "example": "ws://localhost:8000/ws/connect"
        }
    }

@router.get("/status")
async def get_websocket_status():
    """Get WebSocket service status"""
    return websocket_service.get_service_status()

@router.post("/start-streams")
async def start_websocket_streams():
    """Manually start WebSocket data streams"""
    try:
        await websocket_service.start_data_streams()
        return {
            "message": "WebSocket data streams started successfully",
            "status": "started",
            "timestamp": "2025-08-16T12:15:00Z"
        }
    except Exception as e:
        return {
            "message": f"Failed to start WebSocket streams: {str(e)}",
            "status": "error",
            "timestamp": "2025-08-16T12:15:00Z"
        }

@router.post("/stop-streams")
async def stop_websocket_streams():
    """Manually stop WebSocket data streams"""
    try:
        await websocket_service.stop_data_streams()
        return {
            "message": "WebSocket data streams stopped successfully",
            "status": "stopped",
            "timestamp": "2025-08-16T12:15:00Z"
        }
    except Exception as e:
        return {
            "message": f"Failed to stop WebSocket streams: {str(e)}",
            "status": "error",
            "timestamp": "2025-08-16T12:15:00Z"
        }

@router.websocket("/ws/connect")
async def websocket_endpoint(websocket: WebSocket):
    """Main WebSocket connection endpoint"""
    await websocket_service.handle_websocket(websocket, "general")

@router.websocket("/ws/stock-prices")
async def stock_prices_websocket(websocket: WebSocket):
    """WebSocket endpoint for stock price streaming"""
    await websocket_service.handle_websocket(websocket, "stock_prices")

@router.websocket("/ws/portfolio")
async def portfolio_websocket(websocket: WebSocket):
    """WebSocket endpoint for portfolio updates streaming"""
    await websocket_service.handle_websocket(websocket, "portfolio_updates")

@router.websocket("/ws/news")
async def news_websocket(websocket: WebSocket):
    """WebSocket endpoint for market news streaming"""
    await websocket_service.handle_websocket(websocket, "market_news")

@router.get("/test")
async def test_websocket_endpoint():
    """Public test endpoint for WebSocket API"""
    return {
        "message": "WebSocket API is working!",
        "status": "active",
        "timestamp": "2025-01-15T11:30:00Z",
        "test_data": {
            "service": "WebSocket Real-Time Service",
            "available_streams": ["stock_prices", "portfolio_updates", "market_news"],
            "note": "Connect via WebSocket for real-time data"
        }
    }

# HTML test page for WebSocket testing
@router.get("/test-page", response_class=HTMLResponse)
async def get_websocket_test_page():
    """Get HTML test page for WebSocket testing"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <title>WebSocket Test Page</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .container { max-width: 800px; margin: 0 auto; }
            .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
            .connected { background-color: #d4edda; color: #155724; }
            .disconnected { background-color: #f8d7da; color: #721c24; }
            .message { background-color: #f8f9fa; border: 1px solid #dee2e6; padding: 10px; margin: 5px 0; border-radius: 3px; }
            button { padding: 10px 20px; margin: 5px; border: none; border-radius: 5px; cursor: pointer; }
            .connect { background-color: #007bff; color: white; }
            .disconnect { background-color: #dc3545; color: white; }
            .subscribe { background-color: #28a745; color: white; }
            .unsubscribe { background-color: #ffc107; color: black; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 WebSocket Real-Time Data Test</h1>
            
            <div id="status" class="status disconnected">
                Status: Disconnected
            </div>
            
            <div>
                <button id="connectBtn" class="connect" onclick="connect()">Connect</button>
                <button id="disconnectBtn" class="disconnect" onclick="disconnect()" disabled>Disconnect</button>
            </div>
            
            <div>
                <button id="subscribeStocks" class="subscribe" onclick="subscribe('stock_prices')" disabled>Subscribe to Stock Prices</button>
                <button id="subscribePortfolio" class="subscribe" onclick="subscribe('portfolio_updates')" disabled>Subscribe to Portfolio</button>
                <button id="subscribeNews" class="subscribe" onclick="subscribe('market_news')" disabled>Subscribe to News</button>
            </div>
            
            <div>
                <button id="unsubscribeStocks" class="unsubscribe" onclick="unsubscribe('stock_prices')" disabled>Unsubscribe from Stocks</button>
                <button id="unsubscribePortfolio" class="unsubscribe" onclick="unsubscribe('portfolio_updates')" disabled>Unsubscribe from Portfolio</button>
                <button id="unsubscribeNews" class="unsubscribe" onclick="unsubscribe('market_news')" disabled>Unsubscribe from News</button>
            </div>
            
            <h3>Real-Time Messages:</h3>
            <div id="messages"></div>
        </div>

        <script>
            let ws = null;
            let subscriptions = new Set();
            
            function updateStatus(connected) {
                const status = document.getElementById('status');
                const connectBtn = document.getElementById('connectBtn');
                const disconnectBtn = document.getElementById('disconnectBtn');
                const subscribeBtns = document.querySelectorAll('[id^="subscribe"]');
                const unsubscribeBtns = document.querySelectorAll('[id^="unsubscribe"]');
                
                if (connected) {
                    status.className = 'status connected';
                    status.textContent = 'Status: Connected';
                    connectBtn.disabled = true;
                    disconnectBtn.disabled = false;
                    subscribeBtns.forEach(btn => btn.disabled = false);
                    unsubscribeBtns.forEach(btn => btn.disabled = true);
                } else {
                    status.className = 'status disconnected';
                    status.textContent = 'Status: Disconnected';
                    connectBtn.disabled = false;
                    disconnectBtn.disabled = true;
                    subscribeBtns.forEach(btn => btn.disabled = true);
                    unsubscribeBtns.forEach(btn => btn.disabled = true);
                }
            }
            
            function addMessage(message) {
                const messagesDiv = document.getElementById('messages');
                const messageDiv = document.createElement('div');
                messageDiv.className = 'message';
                messageDiv.innerHTML = `
                    <strong>${new Date().toLocaleTimeString()}</strong><br>
                    <strong>Type:</strong> ${message.type}<br>
                    <strong>Data:</strong> <pre>${JSON.stringify(message.data || message, null, 2)}</pre>
                `;
                messagesDiv.insertBefore(messageDiv, messagesDiv.firstChild);
                
                // Keep only last 20 messages
                if (messagesDiv.children.length > 20) {
                    messagesDiv.removeChild(messagesDiv.lastChild);
                }
            }
            
            function connect() {
                const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
                const wsUrl = `${protocol}//${window.location.host}/api/v1/websocket/ws/connect`;
                
                ws = new WebSocket(wsUrl);
                
                ws.onopen = function(event) {
                    updateStatus(true);
                    addMessage({ type: 'connection', data: 'WebSocket connected successfully' });
                };
                
                ws.onmessage = function(event) {
                    try {
                        const message = JSON.parse(event.data);
                        addMessage(message);
                    } catch (e) {
                        addMessage({ type: 'error', data: 'Failed to parse message: ' + event.data });
                    }
                };
                
                ws.onclose = function(event) {
                    updateStatus(false);
                    addMessage({ type: 'connection', data: 'WebSocket disconnected' });
                    ws = null;
                };
                
                ws.onerror = function(error) {
                    addMessage({ type: 'error', data: 'WebSocket error: ' + error });
                };
            }
            
            function disconnect() {
                if (ws) {
                    ws.close();
                }
            }
            
            function subscribe(stream) {
                if (ws && ws.readyState === WebSocket.OPEN) {
                    const message = {
                        type: 'subscribe',
                        streams: [stream]
                    };
                    ws.send(JSON.stringify(message));
                    subscriptions.add(stream);
                    updateSubscriptionButtons();
                }
            }
            
            function unsubscribe(stream) {
                if (ws && ws.readyState === WebSocket.OPEN) {
                    const message = {
                        type: 'unsubscribe',
                        streams: [stream]
                    };
                    ws.send(JSON.stringify(message));
                    subscriptions.delete(stream);
                    updateSubscriptionButtons();
                }
            }
            
            function updateSubscriptionButtons() {
                const subscribeBtns = document.querySelectorAll('[id^="subscribe"]');
                const unsubscribeBtns = document.querySelectorAll('[id^="unsubscribe"]');
                
                subscribeBtns.forEach(btn => {
                    const stream = btn.id.replace('subscribe', '').toLowerCase();
                    btn.disabled = subscriptions.has(stream);
                });
                
                unsubscribeBtns.forEach(btn => {
                    const stream = btn.id.replace('unsubscribe', '').toLowerCase();
                    btn.disabled = !subscriptions.has(stream);
                });
            }
            
            // Send heartbeat every 30 seconds
            setInterval(() => {
                if (ws && ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'heartbeat' }));
                }
            }, 30000);
        </script>
    </body>
    </html>
    """
