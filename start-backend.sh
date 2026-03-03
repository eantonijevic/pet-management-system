#!/bin/bash

# Load environment variables from backend/.env file
# This script sources the .env file and runs the Spring Boot application

cd backend

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "❌ Error: .env file not found in backend directory"
    echo "📝 Please create it from .env.example:"
    echo "   cp .env.example .env"
    echo "   # Then edit .env with your credentials"
    exit 1
fi

# Source the .env file
set -a
source .env
set +a

echo "🚀 Starting Pet Management Backend with Google OAuth enabled..."
echo "📧 Google Client ID: ${GOOGLE_CLIENT_ID:0:20}..."
echo ""

# Navigate to backend directory and run
cd backend && mvn spring-boot:run
