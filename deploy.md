# Railway Deployment Guide

## Step 1: Prepare Your Repository

1. **Commit all changes to Git:**
   ```bash
   git add .
   git commit -m "Prepare for Railway deployment"
   git push origin main
   ```

## Step 2: Deploy to Railway

### Option A: Railway CLI (Recommended)

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway:**
   ```bash
   railway login
   ```

3. **Initialize Railway project:**
   ```bash
   railway init
   ```

4. **Add MySQL database:**
   ```bash
   railway add mysql
   ```

5. **Deploy:**
   ```bash
   railway up
   ```

### Option B: Railway Web Dashboard

1. **Go to [railway.app](https://railway.app)**
2. **Sign up/Login with GitHub**
3. **Click "New Project" → "Deploy from GitHub repo"**
4. **Select your repository**
5. **Add MySQL service:**
   - Click "New" → "Database" → "MySQL"
6. **Configure environment variables:**
   - `MYSQL_HOST` (auto-generated)
   - `MYSQL_PORT` (auto-generated) 
   - `MYSQL_DATABASE` (auto-generated)
   - `MYSQL_USER` (auto-generated)
   - `MYSQL_PASSWORD` (auto-generated)

## Step 3: Deploy Frontend (Separate Service)

1. **Create new Railway service for frontend**
2. **Use Node.js buildpack**
3. **Set build command:** `cd frontend/inventory-web && npm install && npm run build`
4. **Set start command:** `cd frontend/inventory-web && npx serve dist/inventory-web`
5. **Set environment variable:**
   - `API_URL` = your backend Railway URL

## Step 4: Update Frontend API URL

Update `frontend/inventory-web/src/app/services/api.service.ts`:
```typescript
private readonly baseUrl = 'https://your-backend-url.railway.app/api';
```

## Step 5: Test Deployment

1. **Backend URL:** `https://your-backend-url.railway.app`
2. **Frontend URL:** `https://your-frontend-url.railway.app`
3. **API Documentation:** `https://your-backend-url.railway.app/swagger`

## Environment Variables

Railway will automatically provide these for MySQL:
- `MYSQL_HOST`
- `MYSQL_PORT` 
- `MYSQL_DATABASE`
- `MYSQL_USER`
- `MYSQL_PASSWORD`

## Troubleshooting

- **Build fails:** Check Dockerfile and ensure all dependencies are included
- **Database connection:** Verify MySQL service is running and environment variables are set
- **CORS issues:** Ensure CORS is configured in Program.cs
- **Frontend not loading:** Check if API_URL is correctly set
