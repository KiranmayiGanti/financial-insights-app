# Fly.io + Vercel Hybrid Deployment Guide

## Overview
This guide explains how to deploy the Financial Analytics Platform using a hybrid approach:
- **Backend + WebSockets**: Fly.io (supports persistent connections)
- **Frontend**: Vercel (excellent static hosting)

## Why This Approach?

### Vercel Limitations (Backend)
- ❌ No WebSocket support
- ❌ Serverless function cold starts
- ❌ Limited Python dependency support
- ❌ No persistent connections

### Fly.io Advantages (Backend)
- ✅ Full WebSocket support
- ✅ Persistent Python backend
- ✅ Real database connections
- ✅ No cold starts
- ✅ Generous free tier

### Vercel Advantages (Frontend)
- ✅ Excellent static hosting
- ✅ Global CDN
- ✅ Automatic deployments
- ✅ Great developer experience

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend       │    │   Databases     │
│   (Vercel)      │◄──►│   (Fly.io)       │◄──►│   (Neo4j,      │
│                 │    │                  │    │    Weaviate)    │
│   React App     │    │   FastAPI + WS   │    │                 │
│   Static Files  │    │   Python 3.11    │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Step 1: Deploy Backend to Fly.io

### Prerequisites
1. Install Fly CLI:
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. Login to Fly.io:
   ```bash
   fly auth login
   ```

3. Create a Fly.io account at [fly.io](https://fly.io)

### Deployment Steps

1. **Run the deployment script:**
   ```bash
   ./deploy_to_fly.sh
   ```

2. **Or deploy manually:**
   ```bash
   # Create app
   fly apps create financial-analytics-backend --org personal
   
   # Set secrets
   fly secrets set OPENAI_API_KEY=your_key --app financial-analytics-backend
   fly secrets set FINNHUB_API_KEY=your_key --app financial-analytics-backend
   fly secrets set POLYGON_API_KEY=your_key --app financial-analytics-backend
   
   # Deploy
   fly deploy --app financial-analytics-backend
   ```

3. **Verify deployment:**
   ```bash
   fly status --app financial-analytics-backend
   fly info --app financial-analytics-backend
   ```

### Backend URLs
- **Main App**: `https://financial-analytics-backend.fly.dev`
- **Health Check**: `https://financial-analytics-backend.fly.dev/health`
- **API Status**: `https://financial-analytics-backend.fly.dev/api/v1/status`
- **WebSocket**: `wss://financial-analytics-backend.fly.dev/ws`

## Step 2: Update Frontend Configuration

The frontend is already configured to automatically detect the environment and use the appropriate backend URL.

### Configuration Files
- `frontend/src/config/backend.js` - Backend URL configuration
- `frontend/src/services/apiService.js` - API service using new config
- `frontend/src/hooks/useMarketStream.js` - WebSocket hook using new config

### Environment Detection
- **Development**: Uses `http://localhost:8000`
- **Production**: Uses `https://financial-analytics-backend.fly.dev`

## Step 3: Deploy Frontend to Vercel

### Prerequisites
1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login to Vercel:
   ```bash
   vercel login
   ```

### Deployment Steps

1. **Build the frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   vercel --prod
   ```

3. **Or use the existing Vercel configuration:**
   ```bash
   vercel --prod --config ../vercel.json
   ```

## Step 4: Test the Hybrid Deployment

### Test Backend (Fly.io)
```bash
# Health check
curl https://financial-analytics-backend.fly.dev/health

# API status
curl https://financial-analytics-backend.fly.dev/api/v1/status

# Test chat endpoint
curl -X POST https://financial-analytics-backend.fly.dev/api/v1/langchain/chat/send \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, how are you?"}'
```

### Test Frontend (Vercel)
1. Open your Vercel deployment URL
2. Navigate to the AI Chat tab
3. Send a test message
4. Verify WebSocket connection in browser console

### Test WebSocket Connection
```javascript
// In browser console
const ws = new WebSocket('wss://financial-analytics-backend.fly.dev/ws');
ws.onopen = () => console.log('Connected!');
ws.onmessage = (event) => console.log('Message:', event.data);
```

## Troubleshooting

### Common Issues

1. **Backend not responding:**
   ```bash
   fly logs --app financial-analytics-backend
   fly status --app financial-analytics-backend
   ```

2. **WebSocket connection failed:**
   - Check if backend is running: `fly status`
   - Verify WebSocket endpoint: `curl -i https://financial-analytics-backend.fly.dev/ws`

3. **API calls failing:**
   - Check CORS configuration in `app/main.py`
   - Verify backend URL in frontend config

4. **Secrets not working:**
   ```bash
   fly secrets list --app financial-analytics-backend
   fly secrets set KEY=value --app financial-analytics-backend
   ```

### Performance Monitoring

1. **Fly.io metrics:**
   ```bash
   fly status --app financial-analytics-backend
   fly logs --app financial-analytics-backend
   ```

2. **Vercel analytics:**
   - Check Vercel dashboard for frontend performance
   - Monitor WebSocket connection success rates

## Cost Optimization

### Fly.io Pricing
- **Free tier**: 3 shared-cpu-1x 256mb VMs
- **Paid tier**: $1.94/month per VM
- **Bandwidth**: 160GB/month free

### Vercel Pricing
- **Free tier**: 100GB bandwidth/month
- **Pro tier**: $20/month for unlimited bandwidth

### Recommendations
1. Start with free tiers for both platforms
2. Monitor usage and upgrade as needed
3. Use Fly.io's auto-scaling features

## Security Considerations

1. **API Keys**: Stored as Fly.io secrets
2. **CORS**: Configured for production domains
3. **Rate Limiting**: Implemented in backend
4. **Input Validation**: All endpoints validated

## Next Steps

1. **Monitor Performance**: Check both platforms' dashboards
2. **Scale as Needed**: Upgrade Fly.io plan if required
3. **Add Monitoring**: Implement logging and alerting
4. **Backup Strategy**: Set up database backups

## Support

- **Fly.io**: [Documentation](https://fly.io/docs/)
- **Vercel**: [Documentation](https://vercel.com/docs)
- **Project Issues**: Check GitHub repository

---

**Deployment Status**: ✅ Ready for deployment
**Estimated Time**: 15-30 minutes
**Difficulty**: Medium
