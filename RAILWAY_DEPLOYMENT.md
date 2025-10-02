# 🚀 Railway Deployment Guide

## Quick Start (5 minutes)

### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
```

### Step 2: Login to Railway
```bash
railway login
```

### Step 3: Deploy Backend
```bash
# Navigate to your project root
cd "D:\Personal\Learning projects\InventoryManagement"

# Initialize Railway project
railway init

# Add MySQL database
railway add mysql

# Deploy backend
railway up
```

### Step 4: Get Your URLs
After deployment, Railway will show you:
- **Backend URL**: `https://your-app-name.railway.app`
- **Database URL**: Available in Railway dashboard

## 🎯 **Step-by-Step Instructions**

### 1. **Prepare Your Code**
Your project is already configured with:
- ✅ `Dockerfile` for .NET 8 deployment
- ✅ `railway.toml` configuration
- ✅ CORS enabled for frontend communication
- ✅ Production database configuration

### 2. **Deploy Backend to Railway**

**Option A: Using Railway CLI (Recommended)**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
railway init

# Add MySQL database
railway add mysql

# Deploy
railway up
```

**Option B: Using Railway Web Dashboard**
1. Go to [railway.app](https://railway.app)
2. Sign up/Login with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Add MySQL service: "New" → "Database" → "MySQL"

### 3. **Configure Environment Variables**
Railway will automatically set these for MySQL:
- `MYSQL_HOST`
- `MYSQL_PORT`
- `MYSQL_DATABASE`
- `MYSQL_USER`
- `MYSQL_PASSWORD`

### 4. **Deploy Frontend (Separate Service)**

**Create a new Railway service for frontend:**

1. **In Railway dashboard, add new service**
2. **Connect to your GitHub repo**
3. **Configure build settings:**
   - **Build Command**: `cd frontend/inventory-web && npm install && npm run build`
   - **Start Command**: `cd frontend/inventory-web && npx serve dist/inventory-web -s`
   - **Root Directory**: `/` (root of repo)

4. **Set Environment Variable:**
   - `API_URL` = `https://your-backend-url.railway.app/api`

### 5. **Update Frontend API Configuration**

The frontend is already configured to automatically detect Railway deployment and use the correct API URL.

## 🔧 **Configuration Details**

### Backend Configuration
- **Port**: Railway automatically sets `$PORT` environment variable
- **Database**: MySQL with automatic connection string
- **CORS**: Enabled for all origins
- **Health Check**: `/api/dashboard`

### Frontend Configuration
- **Build**: Angular production build
- **Serve**: Static files served with `serve`
- **API**: Automatically detects Railway environment

## 📊 **Monitoring & Logs**

### Railway Dashboard
- **Logs**: Real-time application logs
- **Metrics**: CPU, memory, and network usage
- **Database**: MySQL connection and queries
- **Environment**: All environment variables

### Health Checks
- **Backend**: `https://your-backend-url.railway.app/api/dashboard`
- **Frontend**: `https://your-frontend-url.railway.app`

## 🚨 **Troubleshooting**

### Common Issues

**1. Build Fails**
```bash
# Check logs in Railway dashboard
railway logs
```

**2. Database Connection Issues**
- Verify MySQL service is running
- Check environment variables in Railway dashboard
- Ensure connection string is correct

**3. CORS Issues**
- Backend has CORS enabled for all origins
- Check if frontend is calling correct API URL

**4. Frontend Not Loading**
- Verify build completed successfully
- Check if `API_URL` environment variable is set
- Ensure static files are being served correctly

### Debug Commands
```bash
# Check Railway status
railway status

# View logs
railway logs

# Connect to database
railway connect mysql

# Check environment variables
railway variables
```

## 🎉 **Success!**

Once deployed, you'll have:
- **Backend API**: `https://your-backend-url.railway.app`
- **Frontend App**: `https://your-frontend-url.railway.app`
- **API Documentation**: `https://your-backend-url.railway.app/swagger`
- **Database**: MySQL hosted on Railway

## 📱 **Share Your App**

Send these links to testers:
- **Main App**: `https://your-frontend-url.railway.app`
- **API Docs**: `https://your-backend-url.railway.app/swagger`

## 💰 **Costs**

- **Free Tier**: $5 credit monthly (enough for small apps)
- **Database**: Included in free tier
- **Bandwidth**: Generous free allowance
- **No credit card required** for free tier

---

**Need help?** Check Railway documentation or contact support through the Railway dashboard.
