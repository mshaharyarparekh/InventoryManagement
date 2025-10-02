# Railway Deployment Script for Windows
Write-Host "🚀 Deploying Inventory Management System to Railway..." -ForegroundColor Green

# Check if Railway CLI is installed
try {
    railway --version | Out-Null
    Write-Host "✅ Railway CLI found" -ForegroundColor Green
} catch {
    Write-Host "❌ Railway CLI not found. Installing..." -ForegroundColor Yellow
    npm install -g @railway/cli
}

# Login to Railway
Write-Host "🔐 Logging into Railway..." -ForegroundColor Blue
railway login

# Initialize Railway project
Write-Host "📦 Initializing Railway project..." -ForegroundColor Blue
railway init

# Add MySQL database
Write-Host "🗄️ Adding MySQL database..." -ForegroundColor Blue
railway add mysql

# Deploy the application
Write-Host "🚀 Deploying to Railway..." -ForegroundColor Blue
railway up

Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host "🌐 Your application will be available at the Railway URL shown above." -ForegroundColor Cyan
Write-Host "📊 Don't forget to check the Railway dashboard for logs and monitoring." -ForegroundColor Cyan
