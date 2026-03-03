#!/bin/bash

# ================================================================
# PETREUNITE DEMO DATA SETUP SCRIPT
# ================================================================
# This script creates all the demo users, pets, clinics, and flyers
# needed for the final presentation.
# 
# Prerequisites:
# - Backend running on http://localhost:8080
# - Clean database (or test mode)
# 
# Usage: ./setup-demo-data.sh
# ================================================================

set -e  # Exit on error

BASE_URL="http://localhost:8080/api"
CONTENT_TYPE="Content-Type: application/json"

echo "🚀 PetReunite Demo Data Setup"
echo "=============================="
echo ""

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ================================================================
# STEP 1: Create Users
# ================================================================
echo -e "${BLUE}📝 Step 1: Creating demo users...${NC}"

# María (Pet Owner)
echo -e "${YELLOW}Creating María (pet owner)...${NC}"
MARIA_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "maria@example.com",
    "password": "password123",
    "firstName": "María",
    "lastName": "González",
    "phoneNumber": "+1-555-0101",
    "address": "123 Oak Street, Downtown",
    "latitude": 40.7580,
    "longitude": -73.9855,
    "role": "USER"
  }')

MARIA_TOKEN=$(echo $MARIA_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ María created. Token: ${MARIA_TOKEN:0:20}...${NC}"

# Dr. Sofia (Veterinarian)
echo -e "${YELLOW}Creating Dr. Sofia (veterinarian)...${NC}"
SOFIA_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "esteantonijevic@gmail.com",
    "password": "password123",
    "firstName": "Dr. Sofia",
    "lastName": "Martínez",
    "phoneNumber": "+1-555-0102",
    "address": "456 Pet Avenue, Midtown",
    "latitude": 40.7614,
    "longitude": -73.9776,
    "role": "VETERINARIAN"
  }')

SOFIA_TOKEN=$(echo $SOFIA_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Dr. Sofia created. Token: ${SOFIA_TOKEN:0:20}...${NC}"

# Carlos (Adopter)
echo -e "${YELLOW}Creating Carlos (adopter)...${NC}"
CARLOS_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "maria@example.com",
    "password": "password123",
    "firstName": "Carlos",
    "lastName": "Rodríguez",
    "phoneNumber": "+1-555-0103",
    "address": "789 Elm Street, Uptown",
    "latitude": 40.7648,
    "longitude": -73.9808,
    "role": "USER"
  }')

CARLOS_TOKEN=$(echo $CARLOS_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Carlos created. Token: ${CARLOS_TOKEN:0:20}...${NC}"

# Ana (Finder)
echo -e "${YELLOW}Creating Ana (finder)...${NC}"
ANA_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "ana@example.com",
    "password": "password123",
    "firstName": "Ana",
    "lastName": "López",
    "phoneNumber": "+1-555-0104",
    "address": "321 Maple Drive, Suburbs",
    "latitude": 40.7489,
    "longitude": -73.9680,
    "role": "USER"
  }')

ANA_TOKEN=$(echo $ANA_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Ana created. Token: ${ANA_TOKEN:0:20}...${NC}"

# John (Extra user for more flyers)
echo -e "${YELLOW}Creating John (extra user)...${NC}"
JOHN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/signup" \
  -H "$CONTENT_TYPE" \
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Smith",
    "phoneNumber": "+1-555-0105",
    "address": "555 Pine Road, East Side",
    "latitude": 40.7489,
    "longitude": -73.9680,
    "role": "USER"
  }')

JOHN_TOKEN=$(echo $JOHN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ John created. Token: ${JOHN_TOKEN:0:20}...${NC}"

echo ""
sleep 1

# ================================================================
# STEP 2: Create María's Pet (Max)
# ================================================================
echo -e "${BLUE}🐕 Step 2: Creating María's pet (Max)...${NC}"

MAX_RESPONSE=$(curl -s -X POST "$BASE_URL/pets" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $MARIA_TOKEN" \
  -d '{
    "name": "Max",
    "petType": "Dog",
    "breed": "Golden Retriever",
    "age": 3,
    "color": "Golden",
    "gender": "MALE",
    "description": "Friendly golden retriever, loves to play fetch. Responds to his name. Has a small white patch on his chest.",
    "medicalHistory": "Vaccinated, neutered. Last checkup: January 2026",
    "microchipId": "985112345678901"
  }')

MAX_ID=$(echo $MAX_RESPONSE | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo -e "${GREEN}✓ Max created with ID: $MAX_ID${NC}"

echo ""
sleep 1

# ================================================================
# STEP 3: Create Dr. Sofia's Clinic
# ================================================================
echo -e "${BLUE}🏥 Step 3: Creating Dr. Sofia's clinic...${NC}"

CLINIC_RESPONSE=$(curl -s -X POST "$BASE_URL/clinics" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SOFIA_TOKEN" \
  -d '{
    "name": "Happy Paws Veterinary Clinic",
    "address": "456 Pet Avenue, Midtown, NY 10018",
    "phoneNumber": "+1-555-0102",
    "email": "contact@happypaws.com",
    "latitude": 40.7614,
    "longitude": -73.9776,
    "totalSlots": 10,
    "availableSlots": 10,
    "description": "Full-service veterinary clinic specializing in pet adoptions and animal welfare. We work with local shelters to find loving homes for pets in need.",
    "openingHours": "Mon-Fri: 9 AM - 6 PM, Sat: 10 AM - 4 PM, Sun: Closed"
  }')

CLINIC_ID=$(echo $CLINIC_RESPONSE | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo -e "${GREEN}✓ Happy Paws Clinic created with ID: $CLINIC_ID${NC}"

echo ""
sleep 1

# ================================================================
# STEP 4: Create Luna (Pet for Adoption)
# ================================================================
echo -e "${BLUE}🐕 Step 4: Creating Luna (pet for adoption)...${NC}"

LUNA_PET_RESPONSE=$(curl -s -X POST "$BASE_URL/pets" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SOFIA_TOKEN" \
  -d '{
    "name": "Luna",
    "petType": "Dog",
    "breed": "Beagle",
    "age": 2,
    "color": "Tricolor (Brown, Black, White)",
    "gender": "FEMALE",
    "description": "Sweet and gentle Beagle looking for a loving home. Luna is good with kids and other pets. She is housetrained and knows basic commands.",
    "medicalHistory": "Fully vaccinated, spayed. Recent health check - excellent condition",
    "microchipId": "985112345678902"
  }')

LUNA_ID=$(echo $LUNA_PET_RESPONSE | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo -e "${GREEN}✓ Luna created with ID: $LUNA_ID${NC}"

# Create Luna's Adoption Flyer
echo -e "${YELLOW}Creating Luna's adoption flyer...${NC}"
LUNA_FLYER_RESPONSE=$(curl -s -X POST "$BASE_URL/flyers" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $SOFIA_TOKEN" \
  -d "{
    \"title\": \"Luna - Sweet Beagle Looking for a Home\",
    \"description\": \"Luna is a 2-year-old Beagle who was rescued from a shelter. She is incredibly friendly, loves walks in the park, and would make a perfect family pet. She is great with children and gets along well with other dogs. Luna is ready to bring joy to her forever home!\",
    \"flyerType\": \"ADOPTION\",
    \"petType\": \"Dog\",
    \"breed\": \"Beagle\",
    \"color\": \"Tricolor\",
    \"age\": 2,
    \"gender\": \"FEMALE\",
    \"lastSeenLocation\": \"Happy Paws Veterinary Clinic\",
    \"latitude\": 40.7614,
    \"longitude\": -73.9776,
    \"contactEmail\": \"esteantonijevic@gmail.com\",
    \"contactPhone\": \"+1-555-0102\",
    \"status\": \"ACTIVE\",
    \"reward\": 0,
    \"petId\": $LUNA_ID
  }")

LUNA_FLYER_ID=$(echo $LUNA_FLYER_RESPONSE | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo -e "${GREEN}✓ Luna's adoption flyer created with ID: $LUNA_FLYER_ID${NC}"

echo ""
sleep 1

# ================================================================
# STEP 5: Create Additional Flyers for Map Demo
# ================================================================
echo -e "${BLUE}📍 Step 5: Creating additional flyers for map demonstration...${NC}"

# Flyer 1: Lost Cat
echo -e "${YELLOW}Creating lost cat flyer (Whiskers)...${NC}"
curl -s -X POST "$BASE_URL/flyers" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $JOHN_TOKEN" \
  -d '{
    "title": "Lost: Fluffy Gray Cat - Whiskers",
    "description": "Lost gray Persian cat. Very fluffy with green eyes. Last seen near Central Park. Wearing a blue collar with bell. Very friendly but might be scared.",
    "flyerType": "LOST",
    "petType": "Cat",
    "breed": "Persian",
    "color": "Gray",
    "age": 4,
    "gender": "FEMALE",
    "lastSeenLocation": "Near Central Park",
    "latitude": 40.7829,
    "longitude": -73.9654,
    "contactEmail": "john@example.com",
    "contactPhone": "+1-555-0105",
    "status": "ACTIVE",
    "reward": 100
  }' > /dev/null

echo -e "${GREEN}✓ Lost cat flyer created${NC}"

# Flyer 2: Adoption - German Shepherd
echo -e "${YELLOW}Creating adoption flyer (Bruno)...${NC}"
curl -s -X POST "$BASE_URL/flyers" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $JOHN_TOKEN" \
  -d '{
    "title": "Bruno - Loyal German Shepherd Seeking Home",
    "description": "5-year-old German Shepherd, very protective and loyal. Great guard dog. Needs an experienced owner with a yard. Bruno is trained and well-behaved.",
    "flyerType": "ADOPTION",
    "petType": "Dog",
    "breed": "German Shepherd",
    "color": "Black and Tan",
    "age": 5,
    "gender": "MALE",
    "lastSeenLocation": "East Side Animal Shelter",
    "latitude": 40.7489,
    "longitude": -73.9680,
    "contactEmail": "john@example.com",
    "contactPhone": "+1-555-0105",
    "status": "ACTIVE",
    "reward": 0
  }' > /dev/null

echo -e "${GREEN}✓ Adoption flyer created${NC}"

# Flyer 3: Lost Small Dog
echo -e "${YELLOW}Creating lost dog flyer (Peanut)...${NC}"
curl -s -X POST "$BASE_URL/flyers" \
  -H "$CONTENT_TYPE" \
  -H "Authorization: Bearer $ANA_TOKEN" \
  -d '{
    "title": "URGENT: Lost Chihuahua - Peanut",
    "description": "Tiny brown Chihuahua, 3 pounds. Very scared of strangers. Last seen on Wednesday evening near Washington Square. Medical condition - needs medication! Please handle with care!",
    "flyerType": "LOST",
    "petType": "Dog",
    "breed": "Chihuahua",
    "color": "Brown",
    "age": 1,
    "gender": "MALE",
    "lastSeenLocation": "Washington Square Park",
    "latitude": 40.7308,
    "longitude": -73.9973,
    "contactEmail": "ana@example.com",
    "contactPhone": "+1-555-0104",
    "status": "ACTIVE",
    "reward": 200
  }' > /dev/null

echo -e "${GREEN}✓ Lost dog flyer created${NC}"

echo ""
sleep 1

# ================================================================
# STEP 6: Summary
# ================================================================
echo ""
echo -e "${GREEN}================================"
echo "✅ Demo Data Setup Complete!"
echo "================================${NC}"
echo ""
echo -e "${BLUE}📋 Demo Accounts Created:${NC}"
echo ""
echo "👤 María (Pet Owner)"
echo "   Email: maria@example.com"
echo "   Password: password123"
echo "   Pet: Max (Golden Retriever) - ID: $MAX_ID"
echo ""
echo "👨‍⚕️ Dr. Sofia (Veterinarian)"
echo "   Email: esteantonijevic@gmail.com"
echo "   Password: password123"
echo "   Clinic: Happy Paws Veterinary Clinic - ID: $CLINIC_ID"
echo "   Pet for Adoption: Luna (Beagle) - ID: $LUNA_ID"
echo ""
echo "👤 Carlos (Adopter)"
echo "   Email: maria@example.com"
echo "   Password: password123"
echo ""
echo "👤 Ana (Finder)"
echo "   Email: ana@example.com"
echo "   Password: password123"
echo ""
echo "👤 John (Extra User)"
echo "   Email: john@example.com"
echo "   Password: password123"
echo ""
echo -e "${BLUE}📍 Flyers Created:${NC}"
echo "   • Luna - Adoption Flyer (ID: $LUNA_FLYER_ID)"
echo "   • Whiskers - Lost Cat"
echo "   • Bruno - German Shepherd for Adoption"
echo "   • Peanut - Lost Chihuahua"
echo ""
echo -e "${YELLOW}🎬 Ready for Demo!${NC}"
echo ""
echo "Demo Flow:"
echo "1. María marks Max as lost (auto-creates flyer)"
echo "2. Carlos requests to adopt Luna"
echo "3. Dr. Sofia accepts the adoption"
echo "4. Carlos donates to the clinic"
echo "5. Ana contacts María about finding Max"
echo ""
echo -e "${GREEN}Frontend: http://localhost:5173${NC}"
echo -e "${GREEN}Backend:  http://localhost:8080${NC}"
echo ""
echo "Good luck with your presentation! 🎉"
