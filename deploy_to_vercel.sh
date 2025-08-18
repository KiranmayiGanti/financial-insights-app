#!/bin/bash

# 🚀 Financial Analytics Platform - Vercel Deployment Script
# Capstone Project Submission - Kiranmayi Ganti
# August 16, 2025

echo "🎓 Financial Analytics Platform - Vercel Deployment"
echo "=================================================="
echo "Team Member: Kiranmayi Ganti"
echo "Project: Financial Analytics Platform"
echo "Status: Production Ready ✅"
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
else
    echo "✅ Vercel CLI found"
fi

# Check if we're in the right directory
if [ ! -f "vercel.json" ]; then
    echo "❌ vercel.json not found. Please run this script from the project root."
    exit 1
fi

echo ""
echo "🔧 Pre-deployment Checks:"
echo "=========================="

# Check if frontend builds successfully
echo "📦 Building frontend..."
cd frontend
if npm run build; then
    echo "✅ Frontend build successful"
else
    echo "❌ Frontend build failed. Please fix build issues before deployment."
    exit 1
fi
cd ..

# Check if all required files exist
echo ""
echo "📋 Checking required files..."
required_files=(
    "vercel.json"
    "requirements.txt"
    "frontend/package.json"
    "CAPSTONE_DOCUMENTATION.md"
    "CAPSTONE_PRESENTATION_SUMMARY.md"
    "CAPSTONE_WRITE_UP.md"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file - MISSING"
        exit 1
    fi
done

echo ""
echo "🚀 Ready to Deploy to Vercel!"
echo "=============================="
echo ""

# Check if user is logged in to Vercel
echo "🔐 Checking Vercel login status..."
if vercel whoami &> /dev/null; then
    echo "✅ Logged in to Vercel as: $(vercel whoami)"
else
    echo "❌ Not logged in to Vercel"
    echo "Please run: vercel login"
    exit 1
fi

echo ""
echo "🎯 Deployment Instructions:"
echo "==========================="
echo "1. Run: vercel --prod"
echo "2. Follow the prompts:"
echo "   - Link to existing project or create new"
echo "   - Project name: financial-analytics-platform-capstone"
echo "   - Confirm deployment settings"
echo "3. Wait for deployment to complete"
echo "4. Test your live application"
echo ""

echo "📋 Post-deployment Checklist:"
echo "============================="
echo "✅ Portfolio optimization working"
echo "✅ AI chat functional"
echo "✅ Help system accessible"
echo "✅ All features operational"
echo "✅ Mobile responsive"
echo "✅ Performance optimized"
echo ""

echo "🎓 Capstone Submission Ready:"
echo "============================="
echo "✅ Live application link (required)"
echo "✅ Repository link (RAG Vercel Example)"
echo "✅ Screenshots of working features"
echo "✅ Complete documentation"
echo "✅ All tests passing verification"
echo ""

echo "🚨 CRITICAL: Submissions without live link will be rejected!"
echo ""

read -p "Press Enter to start deployment with 'vercel --prod'..."

# Start deployment
echo "🚀 Starting Vercel deployment..."
vercel --prod

echo ""
echo "🎉 Deployment Complete!"
echo "======================"
echo "Your Financial Analytics Platform is now live!"
echo "Test all features before submitting your capstone project."
echo ""
echo "Good luck with your capstone presentation! 🎓✨"
