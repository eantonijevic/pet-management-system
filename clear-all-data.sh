#!/bin/bash

# Script to clear all data from the Pet Management System
# This will delete the database and all uploaded files

echo "=================================="
echo "CLEARING ALL DATA"
echo "=================================="
echo ""
echo "This will delete:"
echo "  - All database data (users, pets, flyers, etc.)"
echo "  - All uploaded images"
echo ""
read -p "Are you sure? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Cancelled."
    exit 0
fi

echo ""
echo "Stopping backend (if running)..."
pkill -f "spring-boot:run"
pkill -f "petmanagement"
sleep 2

echo "Deleting database files..."
rm -rf backend/data/
rm -rf data/

echo "Deleting uploaded files..."
rm -rf backend/uploads/*
rm -rf uploads/*

echo "Deleting target directory (compiled classes)..."
rm -rf backend/target/

echo ""
echo "=================================="
echo "ALL DATA DELETED"
echo "=================================="
echo ""
echo "To start fresh:"
echo "  1. cd backend"
echo "  2. mvn spring-boot:run"
echo ""
echo "Database and tables will be recreated automatically."
echo "You can then create users and data manually."
