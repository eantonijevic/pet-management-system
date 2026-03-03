# Quick Startup Guide

Fast startup instructions for running the PetReunite application.

## Prerequisites
- Java 17+
- Node.js 16+
- Maven 3.6+
- ngrok (for MercadoPago webhooks)

## ⚙️ First-Time Setup
If this is your first time running the project:
```bash
# Copy the environment template
cp .env.template .env

# Edit .env and fill in your credentials
# At minimum, set: MAIL_USERNAME, MAIL_PASSWORD, MERCADOPAGO keys
nano .env  # or use your preferred editor
```

## 🚀 Startup Steps

### 1. Start ngrok (Required for MercadoPago)
```bash
ngrok http 3000
```
- Copy the HTTPS forwarding URL (e.g., `https://abc123.ngrok.io`)
- Update your `.env` file with the ngrok URL:
  ```
  NGROK_URL=https://abc123.ngrok.io
  ```
- **Keep this terminal running**

### 2. Start Backend
Open a new terminal:
```bash
cd backend
set -a && source ../.env && set +a && mvn spring-boot:run
```
- Backend will start on `http://localhost:8080`
- Wait for "Started PetManagementApplication" message

### 3. Start Frontend
Open another terminal:
```bash
cd frontend
npm run dev
```
- Frontend will start on `http://localhost:5173`

## ✅ Verify Setup
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Backend Health: http://localhost:8080/actuator/health

## 📝 Test Credentials
```
Pet Owner (María):
Email: maria@example.com
Password: password123

Veterinarian (Dr. Sofia):
Email: sofia@clinic.com
Password: password123

Adopter (Carlos):
Email: carlos@example.com
Password: password123
```

## 🔧 Troubleshooting

### Backend won't start
- Check `.env` file exists and is properly configured
- Verify database is running (if using PostgreSQL)
- Check port 8080 is not already in use

### Frontend won't start
- Run `npm install` first if dependencies aren't installed
- Check port 5173 is not in use

### MercadoPago not working
- Verify ngrok is running
- Check `NGROK_URL` in `.env` matches ngrok's forwarding URL
- Ensure MercadoPago credentials are set in `.env`:
  - `MERCADOPAGO_ACCESS_TOKEN`
  - `MERCADOPAGO_PUBLIC_KEY`

## 📚 Related Documentation
- [Full Setup Guide](README.md)
- [MercadoPago Setup](MERCADOPAGO_SETUP.md)
- [MercadoPago Quick Reference](MERCADOPAGO_QUICK_REF.md)
- [Presentation Guide](QUICK_REFERENCE.md)
- [Email Setup](EMAIL_SETUP_GUIDE.md)
- [Google OAuth Setup](GOOGLE_OAUTH_SETUP.md)

## 💡 Tips
- Use the provided scripts for easier startup:
  - `./start-backend.sh` - Basic backend startup
  - `./start-backend-with-email.sh` - Backend with email enabled
  - `./setup-demo-data.sh` - Load demo data
- Keep ngrok running during development for webhook testing
- Check logs if something doesn't work as expected
