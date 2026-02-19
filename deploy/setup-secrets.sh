#!/bin/bash

# Google Cloud Deployment Setup Script
# Run this script to set up secrets and environment variables

echo "🚀 Setting up Google Cloud secrets for Task Manager deployment..."

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Google Cloud CLI is not installed. Please install it first:"
    echo "https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project)
if [ -z "$PROJECT_ID" ]; then
    echo "❌ No Google Cloud project is set. Please run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo "📋 Using project: $PROJECT_ID"

# Enable required APIs
echo "🔧 Enabling required Google Cloud APIs..."
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable secretmanager.googleapis.com
gcloud services enable storage.googleapis.com
gcloud services enable containerregistry.googleapis.com

# Create secrets (you'll need to provide the actual values)
echo "🔐 Creating secrets..."

# MongoDB URI
echo "Please enter your MongoDB connection string:"
read -s MONGODB_URI
echo -n "$MONGODB_URI" | gcloud secrets create mongodb-uri --data-file=-

# JWT Secret
echo "Please enter your JWT secret (or press Enter to generate one):"
read -s JWT_SECRET
if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -base64 32)
    echo "Generated JWT secret: $JWT_SECRET"
fi
echo -n "$JWT_SECRET" | gcloud secrets create jwt-secret --data-file=-

# Gemini API Key
echo "Please enter your Google Gemini API key:"
read -s GEMINI_API_KEY
echo -n "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-

# Gmail credentials
echo "Please enter your Gmail app password:"
read -s GMAIL_PASSWORD
echo -n "$GMAIL_PASSWORD" | gcloud secrets create gmail-password --data-file=-

echo "Please enter your Gmail address:"
read GMAIL_USER
echo -n "$GMAIL_USER" | gcloud secrets create gmail-user --data-file=-

# Create Cloud Storage bucket for frontend
echo "🪣 Creating Cloud Storage bucket for frontend..."
gsutil mb gs://$PROJECT_ID-task-manager-frontend

# Configure bucket for website hosting
gsutil web set -m index.html -e index.html gs://$PROJECT_ID-task-manager-frontend

# Make bucket publicly readable
gsutil iam ch allUsers:objectViewer gs://$PROJECT_ID-task-manager-frontend

echo "✅ Setup complete!"
echo "📝 Next steps:"
echo "1. Update frontend/.env.production with your Firebase config"
echo "2. Run: gcloud builds submit --config cloudbuild.yaml"
echo "3. Your app will be available at:"
echo "   Backend: https://task-manager-backend-$PROJECT_ID.a.run.app"
echo "   Frontend: https://storage.googleapis.com/$PROJECT_ID-task-manager-frontend/index.html"
