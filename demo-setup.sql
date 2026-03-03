-- ================================================================
-- DEMO SETUP SCRIPT FOR PETREUNITE
-- ================================================================
-- This script creates sample users, pets, flyers, and clinics
-- for the final presentation demo.
-- 
-- Run this AFTER starting the application for the first time
-- so tables are created by Hibernate.
-- ================================================================

-- Note: Use the API endpoints instead of direct SQL for proper setup
-- This is just a reference for the data structure

-- ================================================================
-- DEMO USERS TO CREATE VIA API
-- ================================================================

-- 1. María (Pet Owner - will lose Max)
-- POST /api/auth/signup
{
  "email": "maria@example.com",
  "password": "password123",
  "firstName": "María",
  "lastName": "González",
  "phoneNumber": "+1-555-0101",
  "address": "123 Oak Street, Downtown",
  "latitude": 40.7580,
  "longitude": -73.9855,
  "role": "USER"
}

-- 2. Dr. Sofia (Veterinarian - Happy Paws Clinic)
-- POST /api/auth/signup
{
  "email": "sofia@clinic.com",
  "password": "password123",
  "firstName": "Dr. Sofia",
  "lastName": "Martínez",
  "phoneNumber": "+1-555-0102",
  "address": "456 Pet Avenue, Midtown",
  "latitude": 40.7614,
  "longitude": -73.9776,
  "role": "VETERINARIAN"
}

-- 3. Carlos (Adopter - wants to adopt Luna)
-- POST /api/auth/signup
{
  "email": "carlos@example.com",
  "password": "password123",
  "firstName": "Carlos",
  "lastName": "Rodríguez",
  "phoneNumber": "+1-555-0103",
  "address": "789 Elm Street, Uptown",
  "latitude": 40.7648,
  "longitude": -73.9808,
  "role": "USER"
}

-- 4. Ana (Finder - will find Max)
-- POST /api/auth/signup
{
  "email": "ana@example.com",
  "password": "password123",
  "firstName": "Ana",
  "lastName": "López",
  "phoneNumber": "+1-555-0104",
  "address": "321 Maple Drive, Suburbs",
  "latitude": 40.7489,
  "longitude": -73.9680,
  "role": "USER"
}

-- 5. Extra user for more flyers
-- POST /api/auth/signup
{
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Smith",
  "phoneNumber": "+1-555-0105",
  "address": "555 Pine Road, East Side",
  "latitude": 40.7489,
  "longitude": -73.9680,
  "role": "USER"
}

-- ================================================================
-- MARIA'S PET - MAX (TO BE MARKED AS LOST)
-- ================================================================

-- POST /api/pets (with María's token)
{
  "name": "Max",
  "petType": "Dog",
  "breed": "Golden Retriever",
  "age": 3,
  "color": "Golden",
  "gender": "Male",
  "description": "Friendly golden retriever, loves to play fetch. Responds to his name. Has a small white patch on his chest.",
  "medicalHistory": "Vaccinated, neutered. Last checkup: January 2026",
  "microchipId": "985112345678901",
  "imageUrl": "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400"
}

-- ================================================================
-- DR. SOFIA'S CLINIC SETUP
-- ================================================================

-- POST /api/clinics (with Dr. Sofia's token)
{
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
}

-- ================================================================
-- LUNA - PET FOR ADOPTION (at Dr. Sofia's Clinic)
-- ================================================================

-- First create the pet
-- POST /api/pets (with Dr. Sofia's token)
{
  "name": "Luna",
  "petType": "Dog",
  "breed": "Beagle",
  "age": 2,
  "color": "Tricolor (Brown, Black, White)",
  "gender": "Female",
  "description": "Sweet and gentle Beagle looking for a loving home. Luna is good with kids and other pets. She's housetrained and knows basic commands.",
  "medicalHistory": "Fully vaccinated, spayed. Recent health check - excellent condition",
  "microchipId": "985112345678902",
  "imageUrl": "https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=400"
}

-- Then create adoption flyer
-- POST /api/flyers (with Dr. Sofia's token)
{
  "title": "Luna - Sweet Beagle Looking for a Home",
  "description": "Luna is a 2-year-old Beagle who was rescued from a shelter. She's incredibly friendly, loves walks in the park, and would make a perfect family pet. She's great with children and gets along well with other dogs. Luna is ready to bring joy to her forever home!",
  "flyerType": "ADOPTION",
  "petType": "Dog",
  "breed": "Beagle",
  "color": "Tricolor",
  "age": 2,
  "gender": "Female",
  "lastSeenLocation": "Happy Paws Veterinary Clinic",
  "latitude": 40.7614,
  "longitude": -73.9776,
  "contactEmail": "sofia@clinic.com",
  "contactPhone": "+1-555-0102",
  "status": "ACTIVE",
  "reward": 0,
  "petId": [Luna's pet ID from previous request]
}

-- ================================================================
-- ADDITIONAL LOST PET FLYERS (for map demonstration)
-- ================================================================

-- Flyer 1: Lost Cat
-- POST /api/flyers (with John's token)
{
  "title": "Lost: Fluffy Gray Cat 'Whiskers'",
  "description": "Lost gray Persian cat. Very fluffy with green eyes. Last seen near Central Park. Wearing a blue collar with bell.",
  "flyerType": "LOST",
  "petType": "Cat",
  "breed": "Persian",
  "color": "Gray",
  "age": 4,
  "gender": "Female",
  "lastSeenLocation": "Near Central Park",
  "latitude": 40.7829,
  "longitude": -73.9654,
  "contactEmail": "john@example.com",
  "contactPhone": "+1-555-0105",
  "status": "ACTIVE",
  "reward": 100
}

-- Flyer 2: Adoption - German Shepherd
-- POST /api/flyers (with another vet or user)
{
  "title": "Bruno - Loyal German Shepherd Seeking Home",
  "description": "5-year-old German Shepherd, very protective and loyal. Great guard dog. Needs an experienced owner with a yard.",
  "flyerType": "ADOPTION",
  "petType": "Dog",
  "breed": "German Shepherd",
  "color": "Black and Tan",
  "age": 5,
  "gender": "Male",
  "lastSeenLocation": "East Side Animal Shelter",
  "latitude": 40.7489,
  "longitude": -73.9680,
  "contactEmail": "john@example.com",
  "contactPhone": "+1-555-0105",
  "status": "ACTIVE",
  "reward": 0
}

-- Flyer 3: Lost Small Dog
-- POST /api/flyers
{
  "title": "URGENT: Lost Chihuahua 'Peanut'",
  "description": "Tiny brown Chihuahua, 3 pounds. Very scared of strangers. Last seen on Wednesday evening near Washington Square. Please handle with care!",
  "flyerType": "LOST",
  "petType": "Dog",
  "breed": "Chihuahua",
  "color": "Brown",
  "age": 1,
  "gender": "Male",
  "lastSeenLocation": "Washington Square Park",
  "latitude": 40.7308,
  "longitude": -73.9973,
  "contactEmail": "owner@example.com",
  "contactPhone": "+1-555-0199",
  "status": "ACTIVE",
  "reward": 200
}

-- ================================================================
-- DEMO FLOW SUMMARY
-- ================================================================

-- STORY 1: María loses Max
-- 1. María logs in
-- 2. María already has Max in her pets (created above)
-- 3. María clicks "Mark as Lost" on Max
-- 4. Auto-generates flyer
-- 5. María shares to social media

-- STORY 2: Carlos adopts Luna
-- 1. Carlos logs in
-- 2. Carlos searches adoption flyers
-- 3. Carlos finds Luna's flyer
-- 4. Carlos submits adoption request
-- 5. Switch to Dr. Sofia's account
-- 6. Dr. Sofia sees notification
-- 7. Dr. Sofia accepts adoption
-- 8. Switch back to Carlos
-- 9. Carlos sees acceptance notification

-- STORY 3: Carlos donates
-- 1. Carlos visits Dr. Sofia's clinic page
-- 2. Carlos clicks donate
-- 3. Enters amount and pays via MercadoPago
-- 4. Donation recorded

-- STORY 4: Ana finds Max
-- 1. Ana logs in
-- 2. Ana sees Max's flyer on map
-- 3. Ana contacts María
-- 4. María gets notification (email + in-app)
-- 5. María marks Max as found

-- ================================================================
-- POSTMAN COLLECTION FOR QUICK SETUP
-- ================================================================
-- Import the collection below into Postman to quickly create all demo data

-- Or use this curl script:
-- ./setup-demo-data.sh
