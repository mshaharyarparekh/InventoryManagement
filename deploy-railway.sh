#!/bin/bash

echo "🚀 Deploying Inventory Management System to Railway..."

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "🔐 Logging into Railway..."
railway login

# Initialize Railway project
echo "📦 Initializing Railway project..."
railway init

# Add MySQL database
echo "🗄️ Adding MySQL database..."
railway add mysql

# Deploy the application
echo "🚀 Deploying to Railway..."
railway up

echo "✅ Deployment complete!"
echo "🌐 Your application will be available at the Railway URL shown above."
echo "📊 Don't forget to check the Railway dashboard for logs and monitoring."
