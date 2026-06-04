# FreightFlow Vercel Deployment Guide

## Overview
This guide will help you deploy FreightFlow to Vercel with full functionality including AI features.

## What's Been Set Up

### 1. Vercel Configuration (`vercel.json`)
- Configured for both frontend (React) and backend (serverless functions)
- API routes properly mapped
- Static file serving configured

### 2. Serverless Function (`api/ai-suggestions.js`)
- Converted your Express.js endpoint to Vercel serverless function
- Maintains all AI functionality
- Handles CORS and error responses

### 3. Environment Variables
- Your OpenAI API key will be set in Vercel dashboard
- No code changes needed

## Deployment Steps

### Step 1: Install Vercel CLI (if not already installed)
```bash
npm install -g vercel
# Or use npx (recommended)
npx vercel --version
```

### Step 2: Login to Vercel
```bash
npx vercel login
```
Follow the prompts to authenticate with your GitHub account.

### Step 3: Deploy to Vercel
```bash
npx vercel
```

**During deployment, you'll be asked:**
- Set up and deploy? → **Yes**
- Which scope? → **Select your account**
- Link to existing project? → **No**
- Project name? → **freightflow** (or press Enter for default)
- Directory? → **./** (current directory)
- Override settings? → **No**

### Step 4: Set Environment Variables
After deployment, go to your Vercel dashboard:

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click on your `freightflow` project
3. Go to **Settings** → **Environment Variables**
4. Add the following variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key (from `src/Key.env`)
   - **Environment**: Production, Preview, Development
5. Click **Save**

### Step 5: Redeploy (if needed)
```bash
npx vercel --prod
```

## What You Get

### ✅ Full Functionality
- **Frontend**: React app with all UI features
- **Backend**: AI suggestions via serverless functions
- **Database**: No database needed (stateless)
- **Domain**: `https://your-project.vercel.app`

### ✅ Features That Work
- Route planning with AI suggestions
- Risk assessment and recovery options
- Alternate route recommendations
- All UI interactions
- Real AI integration (not mock data)

### ✅ Performance
- Global CDN
- Automatic scaling
- Fast cold starts
- Optimized for React

## Local Development vs Production

| Feature | Local Development | Vercel Production |
|---------|------------------|-------------------|
| Frontend | `npm start` | Automatic deployment |
| Backend | Express.js server | Serverless functions |
| AI Features | Real OpenAI API | Real OpenAI API |
| Domain | `localhost:3000` | `your-project.vercel.app` |
| Environment | Local files | Vercel dashboard |

## Updating Your App

### Automatic Deployments
- Connect your GitHub repository to Vercel
- Every push to main branch triggers deployment
- Preview deployments for pull requests

### Manual Deployments
```bash
# Deploy to preview
npx vercel

# Deploy to production
npx vercel --prod
```

## Troubleshooting

### Common Issues:

1. **Environment Variables Not Working**
   - Check Vercel dashboard → Settings → Environment Variables
   - Make sure variable is set for all environments

2. **API Calls Failing**
   - Check browser console for CORS errors
   - Verify API endpoint is `/api/ai-suggestions`

3. **Build Failures**
   - Check Vercel build logs
   - Ensure all dependencies are in package.json

4. **Cold Start Delays**
   - Normal for serverless functions
   - Subsequent requests will be faster

## Cost Considerations

### Free Tier Limits:
- **Bandwidth**: 100GB/month
- **Serverless Functions**: 100GB-hours/month
- **Build Time**: 6,000 minutes/month

### For Your App:
- **Typical Usage**: Very low (personal project)
- **AI API Calls**: Count toward bandwidth
- **Estimated Cost**: $0 (well within free tier)

## Next Steps

1. **Deploy**: Follow the steps above
2. **Test**: Verify all features work
3. **Custom Domain**: Add your own domain (optional)
4. **Monitor**: Check Vercel analytics

## Support

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Vercel Community**: [github.com/vercel/vercel/discussions](https://github.com/vercel/vercel/discussions)
- **OpenAI API**: [platform.openai.com/docs](https://platform.openai.com/docs) 