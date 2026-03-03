# Security Checklist - Before Committing to Git

## ✅ Fixed Issues

### Credentials Removed
- [x] `.env.template` - Changed to placeholder values
- [x] `start-backend.sh` - Now sources `.env` instead of hardcoded values
- [x] `SecurityConfig.java` - Removed specific ngrok URL
- [x] `vite.config.js` - Removed specific ngrok URL
- [x] `setup-demo-data.sh` - Replaced personal email with example
- [x] `FINAL_VERIFICATION_REPORT.md` - Removed Google OAuth Client ID

### Protected Files
- [x] `.gitignore` updated to exclude:
  - `.env` files
  - `uploads/` directory
  - `data/` directory (H2 database files)
  - `target/` build outputs

## 🔒 Files That Contain Your Credentials (Protected by .gitignore)

These files are **PROTECTED** and won't be committed:
- `backend/.env` - Contains all your real credentials
- `backend/data/` - Database with user data
- `backend/uploads/` - User uploaded files

## ✅ Safe to Commit

These files are now safe to push to Git:
- `.env.template` - Template with placeholder values
- `.env.example` - Template with placeholder values
- `application.yml` - Uses environment variables
- All shell scripts - No hardcoded credentials
- All documentation - No sensitive data

## 🔍 Verify Before Pushing

Run these commands to double-check:

```bash
# Check what will be committed
git status

# Search for potential credentials (should return nothing sensitive)
git grep -i "APP_USR-"
git grep -i "GOCSPX-"
git grep -i "yazcazpudcxwyrdy"
git grep -i "bitana123"

# Verify .env is ignored
git check-ignore backend/.env
# Should output: backend/.env
```

## 🚀 First Git Push Checklist

Before your first push:

1. **Verify .gitignore is working:**
   ```bash
   git add -A
   git status
   # Make sure backend/.env is NOT listed
   ```

2. **Check for accidental commits:**
   ```bash
   git diff --cached
   # Review all changes before committing
   ```

3. **Safe commit:**
   ```bash
   git commit -m "Initial commit - credentials stored in .env"
   git push origin main
   ```

## 🔐 For Collaborators

Share these files **privately** (never via Git):
- Your `backend/.env` file
- Or have them create from `.env.example` with their own credentials

## 📝 Environment Variables Required

Collaborators need to set up (in their own `.env`):
- `MAIL_USERNAME` / `MAIL_PASSWORD` - Gmail app password
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - Google OAuth
- `MERCADOPAGO_ACCESS_TOKEN` / `MERCADOPAGO_PUBLIC_KEY` - MercadoPago
- `NGROK_URL` - Their own ngrok tunnel
- `JWT_SECRET` - Any secure random string

## ⚠️ If Credentials Are Accidentally Committed

If you accidentally commit credentials:

1. **DO NOT just delete and recommit** - Git history keeps them!
2. **Rotate all credentials immediately:**
   - Generate new Gmail app password
   - Revoke and create new Google OAuth credentials
   - Get new MercadoPago keys
3. **Clean Git history:**
   ```bash
   # Use git-filter-repo or BFG Repo-Cleaner
   # Or create a fresh repository
   ```

## 🎯 Best Practices

- ✅ Always use environment variables for secrets
- ✅ Keep `.env` in `.gitignore`
- ✅ Use `.env.example` or `.env.template` with placeholders
- ✅ Document required environment variables
- ✅ Rotate credentials if exposed
- ✅ Use different credentials for development/production
- ✅ Never commit API keys, tokens, or passwords
- ✅ Review `git diff` before every commit
