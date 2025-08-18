#!/bin/bash

# Deploy Financial Analytics Platform Backend to Fly.io
echo "🚀 Deploying Financial Analytics Platform Backend to Fly.io..."

# Check if Fly CLI is installed
if ! command -v fly &> /dev/null; then
    echo "❌ Fly CLI not found. Please install it first:"
    echo "   curl -L https://fly.io/install.sh | sh"
    exit 1
fi

# Check if logged in to Fly.io
if ! fly auth whoami &> /dev/null; then
    echo "🔐 Please log in to Fly.io first:"
    echo "   fly auth login"
    exit 1
fi

# Check if app exists, create if not
if ! fly apps list | grep -q "financial-analytics-backend"; then
    echo "📱 Creating new Fly.io app: financial-analytics-backend"
    fly apps create financial-analytics-backend --org personal
fi

# Set secrets from .env file if it exists
if [ -f .env ]; then
    echo "🔒 Setting secrets from .env file..."
    while IFS= read -r line; do
        if [[ $line =~ ^[A-Z_]+=.*$ ]] && [[ ! $line =~ ^# ]]; then
            key=$(echo $line | cut -d'=' -f1)
            value=$(echo $line | cut -d'=' -f2-)
            echo "Setting $key..."
            fly secrets set "$key=$value" --app financial-analytics-backend
        fi
    done < .env
else
    echo "⚠️  No .env file found. Please set required secrets manually:"
    echo "   fly secrets set OPENAI_API_KEY=your_key --app financial-analytics-backend"
    echo "   fly secrets set FINNHUB_API_KEY=your_key --app financial-analytics-backend"
    echo "   fly secrets set POLYGON_API_KEY=your_key --app financial-analytics-backend"
fi

# Deploy the application
echo "🚀 Deploying to Fly.io..."
fly deploy --app financial-analytics-backend

# Check deployment status
echo "📊 Checking deployment status..."
fly status --app financial-analytics-backend

# Get the app URL
echo "🌐 Your backend is available at:"
fly info --app financial-analytics-backend | grep "Hostname"

echo "✅ Deployment complete!"
echo ""
echo "🔗 Backend URL: https://financial-analytics-backend.fly.dev"
echo "🔗 Health Check: https://financial-analytics-backend.fly.dev/health"
echo "🔗 API Status: https://financial-analytics-backend.fly.dev/api/v1/status"
echo ""
echo "📝 Next steps:"
echo "   1. Update your frontend configuration to use the new backend URL"
echo "   2. Test the backend endpoints"
echo "   3. Deploy the frontend to Vercel"
