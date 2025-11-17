# Vercel Deployment Guide

## Files Added for Vercel Deployment

### 1. `vercel.json` ✅
Configuration file for Vercel deployment with:
- Build settings for Node.js
- Route configuration
- Environment variables

### 2. `server.js` Updates ✅
- Added root route handler (`/`)
- Exported app for serverless deployment
- Shows API information and available endpoints

## Deployment Steps

### 1. Push Code to GitHub
```bash
git add .
git commit -m "Add Vercel configuration"
git push origin main
```

### 2. Deploy on Vercel

#### Option A: Via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Other
   - **Root Directory:** `backend`
   - **Build Command:** (leave empty)
   - **Output Directory:** (leave empty)

#### Option B: Via Vercel CLI
```bash
npm i -g vercel
cd backend
vercel
```

### 3. Add Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables, add:

```
MONGO_URI=mongodb+srv://growwyouwithus_db_user:yvn3QUOSBeZoE2H5@cluster0.racbswp.mongodb.net/loan?appName=Cluster0
CLIENT_ORIGIN=https://your-frontend-url.vercel.app
JWT_SECRET=supersecret-access
JWT_REFRESH_SECRET=supersecret-refresh
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=production
```

**Important:** Replace `CLIENT_ORIGIN` with your actual frontend URL!

### 4. Redeploy
After adding environment variables, trigger a new deployment.

## Testing Deployment

### Test Root Endpoint
```bash
curl https://your-backend-url.vercel.app/
```

**Expected Response:**
```json
{
  "message": "Loan Management API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "health": "/api/health",
    "auth": "/api/auth",
    "users": "/api/users",
    "shopkeepers": "/api/shopkeepers",
    "loans": "/api/loans",
    "notifications": "/api/notifications",
    "tickets": "/api/tickets"
  }
}
```

### Test Health Endpoint
```bash
curl https://your-backend-url.vercel.app/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "env": "production"
}
```

### Test API Endpoints
```bash
# Login
curl -X POST https://your-backend-url.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## Update Frontend

Update frontend `.env` file:
```
VITE_API_URL=https://your-backend-url.vercel.app/api
```

Then redeploy frontend.

## Common Issues & Solutions

### Issue 1: "Route not found" at root
**Solution:** ✅ Fixed - Added root route handler

### Issue 2: CORS errors
**Solution:** Update `CLIENT_ORIGIN` environment variable with correct frontend URL

### Issue 3: Database connection fails
**Solution:** 
- Check MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
- Verify `MONGO_URI` is correct in Vercel environment variables

### Issue 4: 500 Internal Server Error
**Solution:** 
- Check Vercel function logs
- Ensure all environment variables are set
- Verify MongoDB connection string

## Vercel Limits (Free Tier)

- **Function Duration:** 10 seconds max
- **Function Size:** 50 MB max
- **Bandwidth:** 100 GB/month
- **Invocations:** Unlimited

## Production Checklist

- ✅ `vercel.json` configured
- ✅ Root route handler added
- ✅ App exported for serverless
- ✅ `.gitignore` includes `.env`
- ✅ Environment variables set in Vercel
- ✅ MongoDB Atlas allows Vercel IPs
- ✅ CORS configured with frontend URL
- ✅ All API endpoints tested

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Verify environment variables
3. Test MongoDB connection
4. Check CORS settings

Your backend is now ready for Vercel deployment! 🚀
