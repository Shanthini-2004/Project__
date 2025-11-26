#!/bin/bash

# Fuel EU Maritime - Complete Setup & Run Guide

echo "🚀 Fuel EU Maritime Compliance Platform - Setup"
echo "=================================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js 18+"
  exit 1
fi

echo "✓ Node.js $(node -v) detected"
echo ""

# Backend Setup
echo "📦 Setting up Backend..."
cd backend || exit 1

if [ ! -d "node_modules" ]; then
  echo "  Installing dependencies..."
  npm install
fi

if [ ! -f ".env" ]; then
  echo "  Setting up environment..."
  cp .env.example .env
  echo "  ⚠️  Update .env with your PostgreSQL connection string"
fi

# Create dist directory
mkdir -p dist

echo "✓ Backend ready"
echo ""

# Frontend Setup
echo "📦 Setting up Frontend..."
cd ../frontend || exit 1

if [ ! -d "node_modules" ]; then
  echo "  Installing dependencies..."
  npm install
fi

echo "✓ Frontend ready"
echo ""

# Summary
echo "=================================================="
echo "✓ Setup Complete!"
echo ""
echo "To start the application:"
echo ""
echo "  Terminal 1 - Backend (port 3000):"
echo "    cd backend"
echo "    npm run prisma:migrate  # Setup database"
echo "    npm run prisma:seed     # Seed test data"
echo "    npm run dev"
echo ""
echo "  Terminal 2 - Frontend (port 3001):"
echo "    cd frontend"
echo "    npm run dev"
echo ""
echo "Then open: http://localhost:3001"
echo ""
echo "📚 Documentation:"
echo "  - README.md for architecture overview"
echo "  - AGENT_WORKFLOW.md for AI usage patterns"
echo "  - REFLECTION.md for efficiency insights"
echo ""
