# FreightFlow GitHub Pages Deployment Guide

## Overview
This guide will help you deploy FreightFlow to GitHub Pages for free, while keeping your local development setup with the backend server intact.

## Important Notes
- **Local Development**: Your local setup with backend server and AI features will continue to work as before
- **GitHub Pages**: Will use mock AI suggestions (no backend server needed)
- **API Key**: Your OpenAI API key will remain secure and only used locally

## Deployment Steps

### 1. Install gh-pages package
```bash
cd freightflow
npm install gh-pages --save-dev
```

### 2. Create GitHub Repository
1. Go to GitHub.com and create a new repository named "Freightflow"
2. Make sure it's public (required for free GitHub Pages)

### 3. Initialize Git and Push
```bash
# Initialize git repository
git init

# Add all files (except those in .gitignore)
git add .

# Commit changes
git commit -m "Initial commit: FreightFlow logistics app"

# Add GitHub remote (replace with your username)
git remote add origin https://github.com/chidrupamamunooru/Freightflow.git

# Push to GitHub
git push -u origin main
```

### 4. Deploy to GitHub Pages
```bash
# Deploy the app
npm run deploy
```

### 5. Enable GitHub Pages
1. Go to your GitHub repository
2. Click "Settings" tab
3. Scroll down to "Pages" section
4. Under "Source", select "Deploy from a branch"
5. Select "gh-pages" branch and "/(root)" folder
6. Click "Save"

## What Happens
- **Local Development**: `npm run dev` still works with backend server and real AI
- **GitHub Pages**: Static version with mock AI suggestions (no API costs)
- **API Key**: Remains secure in your local `src/Key.env` file

## Access Your App
Your app will be available at: `https://chidrupamamunooru.github.io/Freightflow`

## Local vs Deployed Features
| Feature | Local Development | GitHub Pages |
|---------|------------------|--------------|
| AI Suggestions | Real OpenAI API | Mock suggestions |
| Backend Server | Express.js (port 3001) | None (static) |
| API Costs | Yes (your OpenAI usage) | No |
| Real-time AI | Yes | No (pre-generated) |

## Updating the Deployed Version
After making changes:
```bash
git add .
git commit -m "Update description"
git push origin main
npm run deploy
```

## Troubleshooting
- If deployment fails, check that the repository name matches exactly
- Make sure the repository is public
- Verify the homepage URL in package.json matches your GitHub username 