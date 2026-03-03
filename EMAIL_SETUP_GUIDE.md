# 📧 Gmail Email Setup Guide

## Overview
Your application already has email functionality built-in. When a user submits an adoption request, the system automatically:
1. Creates a notification in the database ✅
2. Sends an email to the veterinarian's clinic email ✅

You just need to configure Gmail credentials to enable actual email sending.

## 📋 Step 1: Generate Gmail App Password

### Prerequisites
- A Gmail account
- 2-Factor Authentication must be enabled on your Google account

### Instructions

1. **Go to your Google Account**: https://myaccount.google.com/

2. **Enable 2-Factor Authentication** (if not already enabled):
   - Go to Security → 2-Step Verification
   - Follow the prompts to enable it

3. **Generate App Password**:
   - Go to Security → 2-Step Verification → App passwords
   - Or directly: https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Select "Other (Custom name)" as the device
   - Enter: "Pet Management System"
   - Click Generate
   - **Copy the 16-character password** (spaces will be shown, ignore them)

## 🔧 Step 2: Configure Environment Variables

### Option A: Using .env file (Recommended for Development)

1. Create a `.env` file in the `backend/` directory:
```bash
cd backend
touch .env
```

2. Add your credentials to `.env`:
```properties
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-char-app-password
```

3. Make sure `.env` is in `.gitignore` (already configured)

### Option B: Export in Terminal (Temporary)

```bash
export MAIL_USERNAME="your-email@gmail.com"
export MAIL_PASSWORD="your-16-char-app-password"
```

### Option C: Add to your shell profile (Permanent)

Add to `~/.zshrc` or `~/.bash_profile`:
```bash
export MAIL_USERNAME="your-email@gmail.com"
export MAIL_PASSWORD="your-16-char-app-password"
```

Then reload:
```bash
source ~/.zshrc
```

## 🚀 Step 3: Start Backend with Credentials

### If using .env file:
```bash
cd backend
# Load .env variables
export $(cat .env | xargs)
# Start backend
mvn spring-boot:run
```

### Or use the provided script:
```bash
./start-backend-with-email.sh
```

## ✅ Step 4: Test Email Functionality

### Test Scenario:
1. **Start both backend and frontend**
2. **Login as a regular user** (not veterinarian)
3. **Go to Adoptions page**
4. **Submit an adoption request** for a clinic's pet
5. **Check the clinic's email** - you should receive an email notification!

### What Emails Are Sent:

1. **Adoption Request Created**:
   - To: Veterinarian's clinic email
   - Subject: "New Adoption Request"
   - Contains: Requester details, pet info, view request link

2. **Adoption Request Accepted**:
   - To: Requester's email
   - Subject: "Adoption Request Accepted!"
   - Contains: Confirmation message

3. **Adoption Request Rejected**:
   - To: Requester's email  
   - Subject: "Adoption Request Update"
   - Contains: Rejection reason

4. **Flyer Contact**:
   - To: Flyer owner's email
   - Subject: "Someone contacted you about your flyer"
   - Contains: Message from contact person

## 🔍 Troubleshooting

### "Authentication failed"
- Make sure you're using an **App Password**, not your regular Gmail password
- Check that 2FA is enabled on your Google account
- Verify there are no extra spaces in the password

### "Connection timeout"
- Check your internet connection
- Some networks block SMTP port 587
- Try using port 465 with SSL (modify application.yml)

### Emails not being sent but no errors
- Check Spring Boot logs for "Failed to send email"
- Verify environment variables are loaded: `echo $MAIL_USERNAME`
- Make sure the clinic has a valid email address

### Testing with multiple clinics
- Each clinic should have its own email address configured
- The system sends emails to: `request.getClinic().getEmail()`

## 📝 Current Email Configuration

Location: `backend/src/main/resources/application.yml`

```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: ${MAIL_USERNAME}
    password: ${MAIL_PASSWORD}
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
```

## 🎯 Email Service Code Locations

- **Email Service**: `backend/src/main/java/com/petmanagement/service/EmailService.java`
- **Notification Service**: `backend/src/main/java/com/petmanagement/service/NotificationService.java`
- **Adoption Service**: `backend/src/main/java/com/petmanagement/service/AdoptionRequestService.java`

## 🔒 Security Notes

1. **Never commit credentials** to Git - `.env` is already in `.gitignore`
2. **Use App Passwords** - Never use your actual Gmail password
3. **Rotate passwords** regularly
4. **For production**: Use proper secrets management (AWS Secrets Manager, Azure Key Vault, etc.)

## 📧 Example: Complete Flow

```
1. User "John" submits adoption request for "Luna" at "Happy Paws Clinic"
   └─> System creates notification for Dr. Sofia (clinic owner)
   └─> System sends email to: happypaws@clinic.com
   
2. Dr. Sofia checks her email:
   Subject: New Adoption Request
   From: noreply (your configured email)
   Body: "You have received a new adoption request from John Doe..."
   
3. Dr. Sofia logs into the app:
   └─> Sees notification badge with count
   └─> Clicks notifications
   └─> Reviews John's request
   └─> Accepts the adoption
   
4. John receives email:
   Subject: Adoption Request Accepted!
   Body: "Congratulations! Your adoption request for 'Luna' has been accepted..."
```

## 🎓 For Your Presentation

**Demo Script**:
1. Show the adoption request form submission
2. Switch to email (projected on screen)
3. Show the received email in real-time
4. Switch to veterinarian's account
5. Show notification in the app
6. Accept the request
7. Show confirmation email to adopter

This demonstrates both:
- ✅ **In-app notifications** (as seen in the UI)
- ✅ **Email notifications** (external communication)

---

**Need Help?** Check logs in terminal where backend is running for email-related messages.
