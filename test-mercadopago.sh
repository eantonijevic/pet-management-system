#!/bin/bash

# MercadoPago Integration Test Script
# This script helps test the MercadoPago donation flow

echo "🧪 MercadoPago Integration Test Script"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if backend is running
echo "1. Checking if backend is running..."
if curl -s http://localhost:8080/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is running on port 8080${NC}"
else
    echo -e "${RED}✗ Backend is NOT running!${NC}"
    echo "   Start it with: cd backend && mvn spring-boot:run"
    exit 1
fi

# Check if frontend is running
echo ""
echo "2. Checking if frontend is running..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Frontend is running on port 3000${NC}"
else
    echo -e "${YELLOW}⚠ Frontend might not be running${NC}"
    echo "   Start it with: cd frontend && npm run dev"
fi

# Check webhook endpoint
echo ""
echo "3. Testing webhook endpoint..."
WEBHOOK_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"type":"payment","data":{"id":"test123"}}' \
  http://localhost:8080/api/webhooks/mercadopago)

if echo "$WEBHOOK_RESPONSE" | grep -q "Webhook"; then
    echo -e "${GREEN}✓ Webhook endpoint is accessible${NC}"
else
    echo -e "${RED}✗ Webhook endpoint failed${NC}"
    echo "   Response: $WEBHOOK_RESPONSE"
fi

# Check MercadoPago configuration
echo ""
echo "4. Checking MercadoPago configuration..."
if grep -q "mercadopago:" backend/src/main/resources/application.yml; then
    if grep "access-token:" backend/src/main/resources/application.yml | grep -q "TEST-"; then
        echo -e "${GREEN}✓ MercadoPago credentials configured${NC}"
    else
        echo -e "${YELLOW}⚠ MercadoPago credentials might not be set${NC}"
        echo "   Check application.yml and add your TEST credentials"
    fi
else
    echo -e "${RED}✗ MercadoPago configuration not found${NC}"
fi

# Test donation creation (requires authentication)
echo ""
echo "5. Manual Testing Steps:"
echo "   ${YELLOW}Follow these steps to test the integration:${NC}"
echo ""
echo "   a) Open browser: http://localhost:3000"
echo "   b) Login with test user"
echo "   c) Navigate to Clinics page"
echo "   d) Click on a clinic"
echo "   e) Click 'Donate' button"
echo "   f) Enter amount (e.g., \$10)"
echo "   g) Click 'Pay with MercadoPago'"
echo "   h) Use test card: 4509 9535 6623 3704"
echo "      CVV: 123, Expiry: 11/25"
echo "   i) Complete payment"
echo "   j) Verify redirect to success page"
echo "   k) Check donation in 'My Donations'"
echo ""

# Test Cards Summary
echo "📝 Test Credit Cards:"
echo "   ✅ Approved: 4509 9535 6623 3704 (CVV: 123, Exp: 11/25)"
echo "   ❌ Rejected: 5031 7557 3453 0604 (CVV: 123, Exp: 11/25)"
echo ""

# Useful URLs
echo "🔗 Useful URLs:"
echo "   Frontend:     http://localhost:3000"
echo "   Backend:      http://localhost:8080"
echo "   H2 Console:   http://localhost:8080/h2-console"
echo "   MP Dashboard: https://www.mercadopago.com/developers/panel"
echo ""

# Check logs suggestion
echo "💡 Tips:"
echo "   • Watch backend logs for: 'Processing MercadoPago payment'"
echo "   • Check database: jdbc:h2:file:./data/petmanagement"
echo "   • Use ngrok for webhook testing: ngrok http 8080"
echo ""

echo -e "${GREEN}Test preparation complete!${NC}"
echo "Follow the manual testing steps above to verify the integration."
