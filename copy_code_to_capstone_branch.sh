#!/bin/bash

# 📋 Copy Working Code to Capstone Branch
# Financial Analytics Platform - Capstone Project
# Kiranmayi Ganti - August 16, 2025

echo "🚀 Copying Financial Analytics Platform to Capstone Branch"
echo "=========================================================="
echo "Source: Attempt2 (development workspace)"
echo "Target: RAG Vercel Example (capstone-financial-analytics-kiranmayi branch)"
echo ""

# Check if we're in the right source directory
if [ ! -f "vercel.json" ] || [ ! -d "frontend" ] || [ ! -d "app" ]; then
    echo "❌ Error: Please run this script from the Attempt2 project root directory"
    echo "Current directory: $(pwd)"
    echo "Expected files: vercel.json, frontend/, app/"
    exit 1
fi

echo "✅ Source directory verified: Attempt2 project root"
echo ""

# Get the target directory path
echo "📁 Enter the path to your RAG Vercel Example repository:"
echo "Example: ~/Desktop/rag-vercel-example"
read -p "Target path: " TARGET_DIR

# Verify target directory exists
if [ ! -d "$TARGET_DIR" ]; then
    echo "❌ Error: Target directory does not exist: $TARGET_DIR"
    exit 1
fi

# Check if it's actually the RAG Vercel Example repository (FastAPI project)
if [ ! -f "$TARGET_DIR/index.py" ] || [ ! -f "$TARGET_DIR/requirements.txt" ] || [ ! -f "$TARGET_DIR/vercel.json" ]; then
    echo "❌ Error: Target directory doesn't appear to be RAG Vercel Example repository"
    echo "Expected files: index.py, requirements.txt, vercel.json"
    exit 1
fi

echo "✅ Target directory verified: RAG Vercel Example repository"
echo ""

# Check if we're on the right branch
cd "$TARGET_DIR"
CURRENT_BRANCH=$(git branch --show-current)

if [ "$CURRENT_BRANCH" != "capstone-financial-analytics-kiranmayi" ]; then
    echo "❌ Error: You must be on the capstone-financial-analytics-kiranmayi branch"
    echo "Current branch: $CURRENT_BRANCH"
    echo ""
    echo "Please run these commands first:"
    echo "git checkout main"
    echo "git pull origin main"
    echo "git checkout -b capstone-financial-analytics-kiranmayi"
    exit 1
fi

echo "✅ Target branch verified: capstone-financial-analytics-kiranmayi"
echo ""

# Go back to source directory
cd - > /dev/null

echo "🔄 Starting code transfer process..."
echo "=================================="

# Create backup of current working code
echo "📦 Creating backup of current working code..."
BACKUP_DIR="capstone_backup_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

# Copy all important files to backup
echo "📋 Copying files to backup directory..."

# Frontend components
echo "  📁 Frontend components..."
cp -r frontend/src/components/* "$BACKUP_DIR/frontend_components/" 2>/dev/null || echo "    ⚠️  Some frontend files not copied"

# Backend services
echo "  📁 Backend services..."
cp -r app/* "$BACKUP_DIR/backend_services/" 2>/dev/null || echo "    ⚠️  Some backend files not copied"

# Configuration files
echo "  📁 Configuration files..."
cp vercel.json "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  vercel.json not copied"
cp requirements.txt "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  requirements.txt not copied"
cp docker-compose.yml "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  docker-compose.yml not copied"

# Documentation files
echo "  📁 Documentation files..."
cp CAPSTONE_*.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Some capstone docs not copied"
cp SYSTEM_DESIGN_DIAGRAM.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  System design not copied"
cp RAG_INTEGRATION_TESTS.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  RAG tests not copied"
cp VERCEL_DEPLOYMENT_GUIDE.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Vercel guide not copied"
cp FINAL_ACCOMPLISHMENT_SUMMARY.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Accomplishment summary not copied"
cp BRANCH_CREATION_STEPS.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Branch creation steps not copied"
cp CAPSTONE_SUBMISSION_PREPARATION.md "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Submission preparation not copied"

# Test files
echo "  📁 Test files..."
cp test_*.py "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Some test files not copied"
cp final_demo.py "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Final demo not copied"
cp demo_*.py "$BACKUP_DIR/" 2>/dev/null || echo "    ⚠️  Some demo files not copied"

echo "✅ Backup created in: $BACKUP_DIR"
echo ""

# Now copy to target repository
echo "🚀 Copying to RAG Vercel Example repository..."
echo "Target: $TARGET_DIR"
echo ""

# Copy frontend components
echo "📁 Copying frontend components..."
if [ -d "$TARGET_DIR/frontend/src/components" ]; then
    cp -r frontend/src/components/* "$TARGET_DIR/frontend/src/components/"
    echo "  ✅ Frontend components copied"
else
    echo "  ❌ Target frontend components directory not found"
    echo "  Creating directory structure..."
    mkdir -p "$TARGET_DIR/frontend/src/components"
    cp -r frontend/src/components/* "$TARGET_DIR/frontend/src/components/"
    echo "  ✅ Frontend components copied (directory created)"
fi

# Copy backend services
echo "📁 Copying backend services..."
if [ -d "$TARGET_DIR/app" ]; then
    cp -r app/* "$TARGET_DIR/app/"
    echo "  ✅ Backend services copied"
else
    echo "  ❌ Target app directory not found"
    echo "  Creating directory structure..."
    mkdir -p "$TARGET_DIR/app"
    cp -r app/* "$TARGET_DIR/app/"
    echo "  ✅ Backend services copied (directory created)"
fi

# Copy configuration files
echo "📁 Copying configuration files..."
cp vercel.json "$TARGET_DIR/" 2>/dev/null && echo "  ✅ vercel.json copied" || echo "  ❌ vercel.json copy failed"
cp requirements.txt "$TARGET_DIR/" 2>/dev/null && echo "  ✅ requirements.txt copied" || echo "  ❌ requirements.txt copy failed"
cp docker-compose.yml "$TARGET_DIR/" 2>/dev/null && echo "  ✅ docker-compose.yml copied" || echo "  ❌ docker-compose.yml copy failed"

# Copy documentation files
echo "📁 Copying documentation files..."
cp CAPSTONE_*.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Capstone documentation copied" || echo "  ❌ Capstone docs copy failed"
cp SYSTEM_DESIGN_DIAGRAM.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ System design copied" || echo "  ❌ System design copy failed"
cp RAG_INTEGRATION_TESTS.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ RAG tests copied" || echo "  ❌ RAG tests copy failed"
cp VERCEL_DEPLOYMENT_GUIDE.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Vercel guide copied" || echo "  ❌ Vercel guide copy failed"
cp FINAL_ACCOMPLISHMENT_SUMMARY.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Accomplishment summary copied" || echo "  ❌ Accomplishment summary copy failed"
cp BRANCH_CREATION_STEPS.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Branch creation steps copied" || echo "  ❌ Branch creation steps copy failed"
cp CAPSTONE_SUBMISSION_PREPARATION.md "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Submission preparation copied" || echo "  ❌ Submission preparation copy failed"

# Copy test files
echo "📁 Copying test files..."
cp test_*.py "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Test files copied" || echo "  ❌ Test files copy failed"
cp final_demo.py "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Final demo copied" || echo "  ❌ Final demo copy failed"
cp demo_*.py "$TARGET_DIR/" 2>/dev/null && echo "  ✅ Demo files copied" || echo "  ❌ Demo files copy failed"

echo ""
echo "✅ Code transfer completed!"
echo ""

# Go to target directory for next steps
echo "🔄 Switching to target repository for verification..."
cd "$TARGET_DIR"

echo ""
echo "📋 Verification Steps:"
echo "======================"
echo "1. Check if files were copied:"
echo "   ls -la"
echo "   ls -la frontend/src/components/"
echo "   ls -la app/"
echo ""
echo "2. Install dependencies:"
echo "   cd frontend && npm install"
echo "   cd .. && pip install -r requirements.txt"
echo ""
echo "3. Test functionality:"
echo "   cd frontend && npm run build"
echo "   cd .. && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
echo ""
echo "4. Commit to your branch:"
echo "   git add ."
echo "   git commit -m '🚀 Financial Analytics Platform - Capstone Implementation'"
echo "   git push origin capstone-financial-analytics-kiranmayi"
echo ""

echo "🎯 Ready for next steps!"
echo "========================"
echo "✅ Code copied to capstone branch"
echo "✅ Documentation transferred"
echo "✅ Configuration files updated"
echo "✅ Ready for testing and deployment"
echo ""

echo "🚀 Next: Test all features and deploy to Vercel!"
echo "Good luck with your capstone project! 🎓✨"
