# 🚀 Task Manager - Google Cloud Deployment Guide

This guide will help you deploy your Task Manager application to Google Cloud Platform.

## 📋 Prerequisites

1. **Google Cloud Account** with billing enabled
2. **Google Cloud CLI** installed and configured
3. **MongoDB Atlas** account (for database)
4. **Firebase Project** (for file storage)
5. **Gmail App Password** (for email notifications)
6. **Google Gemini API Key** (for AI features)

## 🛠️ Setup Instructions

### Step 1: Install Google Cloud CLI

```bash
# Install Google Cloud CLI
# Visit: https://cloud.google.com/sdk/docs/install

# Authenticate
gcloud auth login

# Create or select a project
gcloud projects create your-project-id
gcloud config set project your-project-id
```

### Step 2: Prepare Your Environment

1. **MongoDB Atlas Setup:**
   - Create a MongoDB Atlas cluster
   - Get your connection string
   - Whitelist Google Cloud IP ranges

2. **Firebase Setup:**
   - Create a Firebase project
   - Enable Storage
   - Get your Firebase configuration

3. **Gmail Setup:**
   - Enable 2-factor authentication
   - Generate an app password
   - Note your Gmail address

4. **Gemini API:**
   - Get your Google Gemini API key from Google AI Studio

### Step 3: Run Setup Script

```bash
# Make the script executable
chmod +x deploy/setup-secrets.sh

# Run the setup script
./deploy/setup-secrets.sh
```

This script will:
- Enable required Google Cloud APIs
- Create secrets for sensitive data
- Set up Cloud Storage bucket
- Configure permissions

### Step 4: Update Configuration

1. **Update Frontend Environment:**
   Edit `frontend/Task-Manager/.env.production` with your Firebase config:
   ```env
   VITE_API_BASE_URL=https://task-manager-backend-YOUR_PROJECT_ID.a.run.app
   VITE_FIREBASE_API_KEY=your-firebase-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

### Step 5: Deploy

```bash
# Deploy using Cloud Build
gcloud builds submit --config cloudbuild.yaml
```

## 🌐 Access Your Application

After deployment:

- **Backend API:** `https://task-manager-backend-YOUR_PROJECT_ID.a.run.app`
- **Frontend:** `https://storage.googleapis.com/YOUR_PROJECT_ID-task-manager-frontend/index.html`

## 🔧 Configuration Details

### Backend (Cloud Run)
- **Memory:** 1GB
- **CPU:** 1 vCPU
- **Auto-scaling:** 0-10 instances
- **Port:** 8000
- **Health checks:** Enabled

### Frontend (Cloud Storage)
- **Static hosting:** Enabled
- **CDN:** Automatic via Cloud Storage
- **Caching:** Assets cached for 1 year, HTML for 0 seconds

## 🔐 Security Features

- Secrets managed via Google Secret Manager
- Non-root Docker containers
- HTTPS enforced
- CORS properly configured
- Health checks enabled

## 📊 Monitoring

- **Cloud Run logs:** `gcloud logs read --service=task-manager-backend`
- **Build logs:** Available in Cloud Build console
- **Health checks:** Automatic monitoring

## 💰 Cost Optimization

- **Cloud Run:** Pay per request, scales to zero
- **Cloud Storage:** Pay for storage and bandwidth
- **Secrets:** Free tier available
- **Build:** 120 free build minutes per day

## 🔄 Updates

To update your deployment:

```bash
# Make your changes, then redeploy
gcloud builds submit --config cloudbuild.yaml
```

## 🆘 Troubleshooting

### Common Issues:

1. **Build fails:** Check Cloud Build logs
2. **Backend not accessible:** Verify Cloud Run deployment
3. **Frontend not loading:** Check Cloud Storage bucket permissions
4. **Database connection:** Verify MongoDB Atlas IP whitelist

### Useful Commands:

```bash
# Check Cloud Run services
gcloud run services list

# View logs
gcloud logs read --service=task-manager-backend --limit=50

# Check secrets
gcloud secrets list

# Test backend health
curl https://task-manager-backend-YOUR_PROJECT_ID.a.run.app/api/health
```

## 📞 Support

If you encounter issues:
1. Check the logs using the commands above
2. Verify all secrets are properly set
3. Ensure all APIs are enabled
4. Check Firebase and MongoDB configurations

---

🎉 **Congratulations!** Your Task Manager is now deployed on Google Cloud Platform with enterprise-grade scalability and security!
