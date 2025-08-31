# 🚀 BillBox Deployment Guide

## ✅ Frontend Deployment (COMPLETED)

Your frontend is successfully deployed to Firebase Hosting:
- **URL**: https://billbox-71505.web.app
- **Project Console**: https://console.firebase.google.com/project/billbox-71505/overview

## 🔧 Backend Deployment Options

### Option 1: Railway (Recommended - Free Tier)

1. **Sign up for Railway**: https://railway.app
2. **Connect your GitHub repository**
3. **Deploy the backend**:
   ```bash
   cd billbox-backend
   # Railway will automatically detect and deploy
   ```

4. **Get your Railway URL** (e.g., `https://billbox-backend.railway.app`)

5. **Update frontend environment**:
   Create `.env.production` in `billbox-frontend/`:
   ```
   REACT_APP_API_URL=https://your-railway-backend-url.railway.app/api
   ```

6. **Redeploy frontend**:
   ```bash
   cd billbox-frontend
   npm run build
   firebase deploy --only hosting
   ```

### Option 2: Render (Free Tier)

1. **Sign up for Render**: https://render.com
2. **Create a new Web Service**
3. **Connect your GitHub repository**
4. **Configure**:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

### Option 3: Heroku (Free Tier Discontinued)

1. **Sign up for Heroku**: https://heroku.com
2. **Install Heroku CLI**
3. **Deploy**:
   ```bash
   cd billbox-backend
   heroku create billbox-backend
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

## 🔗 Update Frontend API URL

After deploying your backend, update the frontend to use the new API URL:

1. **Create `.env.production`** in `billbox-frontend/`:
   ```
   REACT_APP_API_URL=https://your-backend-url.com/api
   ```

2. **Rebuild and redeploy frontend**:
   ```bash
   cd billbox-frontend
   npm run build
   firebase deploy --only hosting
   ```

## 🧪 Test Your Deployment

1. **Frontend**: https://billbox-71505.web.app
2. **OCR Test Page**: https://billbox-71505.web.app/ocr-test
3. **Backend Health**: `https://your-backend-url.com/health`

## 📋 Environment Variables for Backend

Set these in your backend deployment platform:

```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
FIREBASE_PROJECT_ID=billbox-71505
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-west-2
AWS_S3_BUCKET=your_s3_bucket
```

## 🎯 Quick Start Commands

```bash
# Deploy frontend (already done)
cd billbox-frontend
npm run build
firebase deploy --only hosting

# Deploy backend to Railway
cd billbox-backend
# Follow Railway deployment steps

# Update frontend with new backend URL
# Create .env.production with new API URL
npm run build
firebase deploy --only hosting
```

## 🔍 Troubleshooting

### Frontend Issues
- Check browser console for API errors
- Verify `REACT_APP_API_URL` is correct
- Ensure CORS is configured on backend

### Backend Issues
- Check deployment logs
- Verify environment variables
- Test health endpoint: `/health`

### OCR Issues
- Ensure Tesseract.js is properly installed
- Check file upload limits
- Verify supported file types

## 📞 Support

If you encounter issues:
1. Check deployment logs
2. Verify environment variables
3. Test endpoints individually
4. Check browser console for errors
