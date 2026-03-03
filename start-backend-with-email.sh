#!/bin/bash

# Start Backend with Email Configuration
# This script loads email credentials from .env and starts the Spring Boot backend

echo "🚀 Starting Pet Management Backend with Email Support..."
echo ""

cd "$(dirname "$0")/backend"

# Check if .env file exists
if [ -f .env ]; then
    echo "✅ Found .env file, loading email credentials..."
    # Load environment variables from .env
    set -a
    source .env
    set +a
    echo ""
else
    echo "⚠️  Warning: .env file not found in backend directory"
    echo ""
    echo "To set up email functionality:"
    echo "1. Create backend/.env file"
    echo "2. Add these lines:"
    echo "   MAIL_USERNAME=your-email@gmail.com"
    echo "   MAIL_PASSWORD=your-app-password"
    echo ""
    echo "See EMAIL_SETUP_GUIDE.md for detailed instructions"
    echo ""
fi

# Display current configuration (masked password)
if [ ! -z "$MAIL_USERNAME" ]; then
    echo "📧 Email Configuration:"
    echo "   Username: $MAIL_USERNAME"
    
    if [ ! -z "$MAIL_PASSWORD" ]; then
        MASKED_PWD=$(echo "$MAIL_PASSWORD" | sed 's/./*/g')
        echo "   Password: $MASKED_PWD (${#MAIL_PASSWORD} characters)"
    fi
    echo ""
else
    echo "⚠️  No email credentials found"
    echo "Application will start but emails won't be sent"
    echo ""
fi

echo "🔨 Cleaning and compiling..."
mvn clean compile

if [ $? -eq 0 ]; then
    echo ""
    echo "✨ Starting Spring Boot application..."
    echo ""
    echo "📋 Email functionality will be active if credentials are configured"
    echo "📋 Backend will run on: http://localhost:8080"
    echo "📋 Test email config: http://localhost:8080/api/test/email-config"
    echo "📋 Press Ctrl+C to stop"
    echo ""
    
    mvn spring-boot:run
else
    echo ""
    echo "❌ Compilation failed. Please check the errors above."
    exit 1
fi
