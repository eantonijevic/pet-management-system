# MercadoPago Integration Guide

Complete guide for integrating MercadoPago payment gateway into the Pet Management System.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Quick Setup](#quick-setup)
4. [Detailed Configuration](#detailed-configuration)
5. [Testing the Integration](#testing-the-integration)
6. [Handling Payments](#handling-payments)
7. [Webhook Configuration](#webhook-configuration)
8. [Troubleshooting](#troubleshooting)

## 🌟 Overview

This integration allows users to donate to veterinary clinics through MercadoPago, a leading payment processor in Latin America. The system handles:

- ✅ Payment creation and processing
- ✅ Success/failure/pending payment states
- ✅ Real-time webhook notifications
- ✅ Automatic clinic balance updates
- ✅ Transaction tracking and history

## 📦 Prerequisites

Before starting, you need:

1. **MercadoPago Account**
   - Create an account at [mercadopago.com](https://www.mercadopago.com)
   - Complete the registration process

2. **API Credentials**
   - Access your [MercadoPago credentials](https://www.mercadopago.com/developers/panel)
   - Get your **Access Token** and **Public Key**

3. **Backend Requirements**
   - Spring Boot application running (port 8080)
   - H2 database configured
   - MercadoPago SDK already included in `pom.xml`

## 🚀 Quick Setup

### Step 1: Get MercadoPago Credentials

1. Go to [MercadoPago Developer Panel](https://www.mercadopago.com/developers/panel)
2. Navigate to **Your integrations** → **Credentials**
3. Choose **Test credentials** for testing or **Production credentials** for live payments
4. Copy your **Access Token** and **Public Key**

### Step 2: Configure Backend

Edit `backend/src/main/resources/application.yml`:

```yaml
# MercadoPago Configuration
mercadopago:
  access-token: TEST-1234567890-123456-abcdef123456789-123456789  # Replace with your token
  public-key: TEST-abcdef12-3456-78ab-cdef-123456789abc           # Replace with your key

# Application Configuration
app:
  base-url: http://localhost:8080
  frontend-url: http://localhost:3000
```

Or set environment variables:

```bash
export MERCADOPAGO_ACCESS_TOKEN="TEST-your-access-token-here"
export MERCADOPAGO_PUBLIC_KEY="TEST-your-public-key-here"
```

### Step 3: Configure Webhook URL (Production)

For production, you need a public URL for webhooks:

1. Update the notification URL in `DonationService.java`:
   ```java
   .notificationUrl("https://your-production-domain.com/api/webhooks/mercadopago")
   ```

2. Configure webhook in MercadoPago Dashboard:
   - Go to **Your integrations** → **Webhooks**
   - Add URL: `https://your-domain.com/api/webhooks/mercadopago`
   - Select events: `payment`

### Step 4: Test the Integration

1. Start the backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Login and navigate to a clinic page
4. Click **Donate** button
5. Enter amount and click **Pay with MercadoPago**

## 🔧 Detailed Configuration

### Backend Implementation

The integration consists of three main components:

#### 1. Donation Model (`Donation.java`)

```java
// Key fields for MercadoPago integration:
private String transactionId;              // Our internal reference
private String mercadoPagoPaymentId;       // MercadoPago payment ID
private String mercadoPagoPreferenceId;    // MercadoPago preference ID
private DonationStatus status;             // PENDING, COMPLETED, FAILED, REFUNDED
```

#### 2. Donation Service (`DonationService.java`)

**Creates Payment Preference:**
```java
public String createMercadoPagoPreference(DonationRequest request, Long userId)
```
- Creates a pending donation record
- Generates MercadoPago payment preference
- Returns payment URL for user redirection

**Handles Payment Notifications:**
```java
public void handleMercadoPagoPayment(String paymentId)
```
- Receives payment status from webhook
- Updates donation status
- Credits clinic balance on success
- Handles refunds and failures

#### 3. Webhook Controller (`MercadoPagoWebhookController.java`)

Receives real-time notifications from MercadoPago about payment status changes.

### Frontend Implementation

#### Payment Flow

1. **Donation Modal** (`DonationModal.jsx`)
   - User enters donation amount and message
   - Calls `donationService.createDonation()`
   - Receives payment URL from backend
   - Opens MercadoPago payment page

2. **Payment Pages**
   - **Success** (`DonationSuccess.jsx`) - Payment approved
   - **Failure** (`DonationFailure.jsx`) - Payment rejected/cancelled
   - **Pending** (`DonationPending.jsx`) - Payment processing

## 🧪 Testing the Integration

### Test Mode (Recommended for Development)

MercadoPago provides a test mode with fake credit cards:

#### Test Credit Cards

| Card Number      | CVV | Expiry | Result  |
|-----------------|-----|--------|---------|
| 4509 9535 6623 3704 | 123 | 11/25 | ✅ Approved |
| 5031 7557 3453 0604 | 123 | 11/25 | ❌ Rejected |

#### Testing Success Flow

1. Make a donation
2. Use approved test card
3. Complete payment
4. Verify you're redirected to `/donations/success`
5. Check donation appears in **My Donations**
6. Verify clinic balance increased

#### Testing Failure Flow

1. Make a donation
2. Use rejected test card OR cancel payment
3. Verify you're redirected to `/donations/failure`
4. Check donation shows as FAILED
5. Verify clinic balance did NOT increase

### Production Testing

⚠️ **Warning**: Use small amounts for production testing!

1. Switch to production credentials in `application.yml`
2. Configure production webhook URL
3. Make a small real donation ($0.50)
4. Complete payment
5. Verify webhook received in backend logs
6. Check donation completed successfully

## 📡 Webhook Configuration

### Local Development (Using ngrok)

For testing webhooks locally:

1. Install [ngrok](https://ngrok.com):
   ```bash
   brew install ngrok  # macOS
   # or download from ngrok.com
   ```

2. Start ngrok tunnel:
   ```bash
   ngrok http 8080
   ```

3. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

4. Update notification URL in `DonationService.java`:
   ```java
   .notificationUrl("https://abc123.ngrok.io/api/webhooks/mercadopago")
   ```

5. Configure webhook in MercadoPago:
   - Go to [Developers → Webhooks](https://www.mercadopago.com/developers/panel/webhooks)
   - Click **Create webhook**
   - URL: `https://abc123.ngrok.io/api/webhooks/mercadopago`
   - Events: Select `payment`
   - Save

### Production Deployment

1. Deploy backend to production server
2. Use your production domain URL:
   ```java
   .notificationUrl("https://api.yourpetapp.com/api/webhooks/mercadopago")
   ```

3. Configure in MercadoPago Dashboard:
   - URL: `https://api.yourpetapp.com/api/webhooks/mercadopago`
   - Events: `payment`

### Webhook Security (Recommended)

Add signature verification to `MercadoPagoWebhookController.java`:

```java
@PostMapping
public ResponseEntity<?> handleWebhook(
    @RequestBody Map<String, Object> payload,
    @RequestHeader("x-signature") String signature,
    @RequestHeader("x-request-id") String requestId) {
    
    // Verify signature to ensure webhook is from MercadoPago
    // Implementation: https://www.mercadopago.com/developers/en/docs/your-integrations/notifications/webhooks#signature
}
```

## 🔍 Payment Flow Diagram

```
[User] → [Clicks Donate] → [Enters Amount] → [Frontend]
                                                  ↓
                                        [Creates Preference]
                                                  ↓
                                             [Backend]
                                                  ↓
                                        [Saves Pending Donation]
                                                  ↓
                                        [Calls MercadoPago API]
                                                  ↓
                                        [Returns Payment URL]
                                                  ↓
                                             [Frontend]
                                                  ↓
                                        [Opens Payment Page]
                                                  ↓
                                         [User Pays] ← [MercadoPago]
                                                  ↓
                                    ┌───────────────────────┐
                                    ↓                       ↓
                           [User Redirected]        [Webhook Sent]
                                    ↓                       ↓
                            [Success Page]          [Backend Receives]
                                                            ↓
                                                  [Updates Donation]
                                                            ↓
                                                  [Credits Clinic]
```

## 📊 Database Changes

### Donation Table Updates

New columns added to support MercadoPago:

```sql
ALTER TABLE donations ADD COLUMN mercadopago_payment_id VARCHAR(255);
ALTER TABLE donations ADD COLUMN mercadopago_preference_id VARCHAR(255);
```

These are automatically created by Hibernate when you run the application.

## 🔐 Security Considerations

1. **Never expose credentials**:
   - Use environment variables
   - Don't commit to Git
   - Use different credentials for test/production

2. **Validate webhooks**:
   - Verify signature in production
   - Check payment status with MercadoPago API
   - Don't trust client-side data

3. **Handle race conditions**:
   - Webhook might arrive before user redirect
   - User might close browser before redirect
   - System handles both scenarios correctly

## 🐛 Troubleshooting

### Payment URL is "mock-payment-url"

**Cause**: MercadoPago credentials not configured

**Solution**:
```yaml
# Check application.yml has valid credentials
mercadopago:
  access-token: TEST-your-token-here  # Must not be empty
```

### Webhook not received

**Possible causes**:
1. Backend not accessible from internet
2. Incorrect webhook URL
3. Webhook not configured in MercadoPago

**Solutions**:
- Use ngrok for local testing
- Check backend logs for incoming requests
- Verify webhook configuration in dashboard
- Check firewall/security groups

### Donation not completing

**Check**:
1. Backend logs for errors
2. Webhook received (check `/api/webhooks/mercadopago`)
3. Payment status in MercadoPago dashboard
4. Database donation status

**Debug**:
```bash
# Check backend logs
cd backend
./mvnw spring-boot:run

# Look for:
# "Processing MercadoPago payment: id=123, status=approved"
# "Donation 456 completed successfully"
```

### User redirected to wrong page

**Cause**: Frontend URL not configured correctly

**Solution**:
```yaml
# application.yml
app:
  frontend-url: http://localhost:3000  # Update for production
```

### Amount not credited to clinic

**Check**:
1. Donation status is COMPLETED
2. Webhook received successfully
3. `clinicService.addBalance()` called without errors

**Verify in database**:
```sql
SELECT * FROM donations WHERE transaction_id = 'your-transaction-id';
SELECT * FROM veterinary_clinics WHERE id = clinic-id;
```

## 📱 API Endpoints Reference

### Create Payment Preference
```
POST /api/donations/create-preference
Authorization: Bearer <token>

Request:
{
  "clinicId": 1,
  "amount": 50.00,
  "message": "Keep up the great work!"
}

Response:
{
  "preferenceUrl": "https://www.mercadopago.com/checkout/v1/redirect?pref_id=123..."
}
```

### Webhook Notification
```
POST /api/webhooks/mercadopago?type=payment

Request:
{
  "type": "payment",
  "data": {
    "id": "12345678"
  }
}

Response:
{
  "message": "Webhook processed successfully"
}
```

### Complete Donation (Manual)
```
POST /api/donations/{transactionId}/complete
Authorization: Bearer <token>

Response:
{
  "id": 123,
  "amount": 50.00,
  "status": "COMPLETED",
  ...
}
```

## 🎓 Further Learning

**MercadoPago Documentation**:
- [Getting Started](https://www.mercadopago.com/developers/en/docs)
- [Payment Preferences](https://www.mercadopago.com/developers/en/docs/checkout-api/integration-configuration)
- [Webhooks](https://www.mercadopago.com/developers/en/docs/your-integrations/notifications/webhooks)
- [Test Cards](https://www.mercadopago.com/developers/en/docs/checkout-api/additional-content/test-cards)

**Spring Boot + MercadoPago**:
- [MercadoPago Java SDK](https://github.com/mercadopago/sdk-java)
- [SDK Documentation](https://www.mercadopago.com/developers/en/docs/sdks-library/server-side)

## ✅ Production Checklist

Before going to production:

- [ ] Production credentials configured
- [ ] Production webhook URL configured
- [ ] Webhook signature verification implemented
- [ ] SSL certificate installed (HTTPS required)
- [ ] Error handling and logging reviewed
- [ ] Small test payment completed successfully
- [ ] Webhook tested and working
- [ ] Success/failure pages tested
- [ ] Donation history showing correctly
- [ ] Clinic balance updating correctly
- [ ] Email notifications configured (if applicable)
- [ ] Terms of service and privacy policy updated
- [ ] Compliance with local payment regulations verified

## 💡 Tips & Best Practices

1. **Always use test mode first**: Don't risk real money during development
2. **Monitor webhooks**: Set up logging/monitoring for webhook failures
3. **Handle all payment states**: Success, failure, pending, refunded
4. **Test edge cases**: Browser closing, slow networks, webhook delays
5. **Provide clear feedback**: Show users exactly what happened
6. **Keep audit trail**: Log all payment-related actions
7. **Regular reconciliation**: Compare MercadoPago transactions with database

## 🆘 Support

If you need help:

1. Check MercadoPago Developer Forum
2. Review backend logs carefully
3. Test with provided test cards
4. Verify all configuration steps
5. Check webhook is receiving data

**MercadoPago Support**:
- Email: developers@mercadopago.com
- Forum: [forum.mercadopago.com](https://www.mercadopago.com/developers/en/support)

---

**Last Updated**: February 2026
**Integration Version**: 1.0
**Compatible with**: Spring Boot 3.2+, MercadoPago SDK 2.1+
