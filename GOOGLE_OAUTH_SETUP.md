# Google OAuth2 Setup Guide

This guide explains how to set up Google Sign-In for your Pet Management System.

## Prerequisites
- A Google account
- Access to [Google Cloud Console](https://console.cloud.google.com/)

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "NEW PROJECT"
4. Enter project name (e.g., "Pet Management System")
5. Click "CREATE"

## Step 2: Enable Google+ API

1. In your Google Cloud Project, go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click on it and press "ENABLE"

## Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Click "CREATE"
4. Fill in the required information:
   - **App name**: Pet Management System
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click "SAVE AND CONTINUE"
6. On Scopes screen, click "ADD OR REMOVE SCOPES"
7. Add these scopes:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
8. Click "SAVE AND CONTINUE"
9. Add test users (your email addresses) if in testing mode
10. Click "SAVE AND CONTINUE"

## Step 4: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "CREATE CREDENTIALS" > "OAuth client ID"
3. Choose "Web application" as application type
4. Enter name: "Pet Management Web Client"
5. Add Authorized JavaScript origins:
   ```
   http://localhost:3000
   http://localhost:8080
   ```
6. Add Authorized redirect URIs:
   ```
   http://localhost:8080/login/oauth2/code/google
   ```
7. Click "CREATE"
8. **IMPORTANT**: Copy your Client ID and Client Secret

## Step 5: Configure Your Application

### Backend Configuration

Create or update your environment variables (or add to `application.yml`):

```bash
# Option 1: Using environment variables (recommended)
export GOOGLE_CLIENT_ID=your-client-id-here
export GOOGLE_CLIENT_SECRET=your-client-secret-here
```

OR directly in `backend/src/main/resources/application.yml` (not recommended for production):

```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: your-client-id-here
            client-secret: your-client-secret-here
            scope:
              - email
              - profile
            redirect-uri: "{baseUrl}/login/oauth2/code/{registrationId}"
```

### Frontend Configuration (if needed)

The frontend is already configured to redirect to:
```
http://localhost:8080/oauth2/authorization/google
```

## Step 6: Test Your Implementation

1. Start your backend server:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. Start your frontend server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Navigate to `http://localhost:3000/login`
4. Click "Sign in with Google"
5. You should be redirected to Google's sign-in page
6. After signing in, you should be redirected back to your dashboard

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Make sure the redirect URI in Google Console exactly matches: `http://localhost:8080/login/oauth2/code/google`
- Check for trailing slashes or typos

### Error: "invalid_client"
- Verify your client ID and client secret are correct
- Make sure you've set the environment variables correctly

### Error: "access_denied"
- Make sure you've added your email as a test user in the OAuth consent screen
- Check if your app is in "Testing" mode and you're using a test user

### Users can't sign in
- Check that Google+ API is enabled
- Verify the OAuth consent screen is properly configured
- Make sure the scopes (email, profile) are added

## Production Deployment

For production, you'll need to:

1. **Verify your OAuth consent screen**: Submit for verification if needed
2. **Update redirect URIs**: Add your production domain
   ```
   https://yourdomain.com/login/oauth2/code/google
   ```
3. **Update authorized origins**: Add your production domain
   ```
   https://yourdomain.com
   ```
4. **Use environment variables**: Never commit credentials to version control
5. **Update frontend-url** in `application.yml` to your production frontend URL

## Security Best Practices

1. **Never commit credentials**: Use environment variables or secrets management
2. **Use HTTPS in production**: OAuth2 requires secure connections
3. **Rotate credentials regularly**: Change client secrets periodically
4. **Limit scopes**: Only request the permissions you need
5. **Monitor OAuth usage**: Check for suspicious activity in Google Console

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Spring Security OAuth2 Documentation](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html)
