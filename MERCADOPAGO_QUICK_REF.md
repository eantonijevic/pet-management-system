# MercadoPago Quick Reference Card

## 🚀 Quick Start (5 Minutes)

### 1. Get Credentials
```
https://www.mercadopago.com/developers/panel/credentials
→ Copy TEST Access Token
```

### 2. Configure Backend
```yaml
# backend/src/main/resources/application.yml
mercadopago:
  access-token: TEST-your-token-here
```

### 3. Start Services
```bash
# Terminal 1 - Backend
cd backend && ./mvnw spring-boot:run

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### 4. Test
```
1. Login → Find clinic → Click Donate
2. Enter $10 → Pay with MercadoPago
3. Use test card: 4509 9535 6623 3704
4. Verify success page and donation recorded
```

## 💳 Test Cards

| Result | Card Number | CVV | Exp |
|--------|-------------|-----|-----|
| ✅ Approved | 4509 9535 6623 3704 | 123 | 11/25 |
| ❌ Rejected | 5031 7557 3453 0604 | 123 | 11/25 |

## 🔗 Important URLs

- **Credentials**: https://www.mercadopago.com/developers/panel/credentials
- **Test Cards**: https://www.mercadopago.com/developers/en/docs/checkout-api/additional-content/test-cards
- **Webhook Setup**: https://www.mercadopago.com/developers/panel/webhooks

## 📡 Payment Flow

```
User Donate → Backend Creates Preference → MercadoPago Page → Payment
                                                                    ↓
Webhook → Update Status → Credit Clinic ← Success Page ← User Redirect
```

## 🔍 Troubleshooting

| Issue | Solution |
|-------|----------|
| "mock-payment-url" | Add credentials to application.yml |
| Webhook not working | Use ngrok: `ngrok http 8080` |
| Donation not completing | Check backend logs for webhook |
| Wrong redirect | Update `app.frontend-url` in yml |

## 📝 Key Files Modified

### Backend
- ✅ `Donation.java` - Added MercadoPago fields
- ✅ `DonationService.java` - Payment handling
- ✅ `DonationRepository.java` - Find by transaction ID
- ✅ `MercadoPagoWebhookController.java` - Webhook endpoint

### Frontend
- ✅ `DonationSuccess.jsx` - Success page
- ✅ `DonationFailure.jsx` - Failure page
- ✅ `DonationPending.jsx` - Pending page
- ✅ `App.jsx` - Routes added

## 🎯 Testing Checklist

- [ ] Can create donation
- [ ] Redirected to MercadoPago
- [ ] Payment with test card works
- [ ] Redirect to success page
- [ ] Donation shows in history
- [ ] Clinic balance updated
- [ ] Test rejection works
- [ ] Failure page appears

## 🆘 Quick Help

```bash
# Check backend logs
cd backend && ./mvnw spring-boot:run
# Look for: "Processing MercadoPago payment"

# Test webhook locally
curl -X POST http://localhost:8080/api/webhooks/mercadopago/test?paymentId=123&status=approved

# Check database
# H2 Console: http://localhost:8080/h2-console
# URL: jdbc:h2:file:./data/petmanagement
```

## 📚 Full Documentation

See [MERCADOPAGO_SETUP.md](./MERCADOPAGO_SETUP.md) for complete guide.

---
⚡ **Remember**: Always use TEST credentials for development!
