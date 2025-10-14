#!/bin/bash

# Emotional Support Chatbot - Development Server Startup Script
# This script starts both Convex and Vite dev servers concurrently

set -e  # Exit on error

echo "🚀 Starting Emotional Support Chatbot Development Servers..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 node_modules not found. Installing dependencies...${NC}"
    npm install
    echo ""
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  Warning: .env.local not found!${NC}"
    echo "Running 'npx convex dev' will create it for you."
    echo ""
fi

# Function to cleanup background processes on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Shutting down servers...${NC}"
    jobs -p | xargs -r kill 2>/dev/null || true
    exit 0
}

# Set up cleanup trap
trap cleanup EXIT INT TERM

echo -e "${BLUE}📡 Starting Convex backend...${NC}"
echo "   Dashboard: https://dashboard.convex.dev"
echo ""

# Start Convex in background
npx convex dev &
CONVEX_PID=$!

# Wait a bit for Convex to initialize
sleep 3

echo -e "${GREEN}✅ Convex started (PID: $CONVEX_PID)${NC}"
echo ""

echo -e "${BLUE}⚡ Starting Vite frontend...${NC}"
echo "   Local: http://localhost:5173"
echo ""

# Start Vite in background
npm run dev &
VITE_PID=$!

# Wait a bit for Vite to start
sleep 2

echo -e "${GREEN}✅ Vite started (PID: $VITE_PID)${NC}"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}🎉 Development servers are running!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${BLUE}📱 Frontend:${NC}  http://localhost:5173"
echo -e "${BLUE}🔧 Backend:${NC}   https://dashboard.convex.dev"
echo ""
echo -e "${YELLOW}⚠️  Don't forget to add OPENROUTER_API_KEY in Convex dashboard!${NC}"
echo "   Get your key: https://openrouter.ai/keys"
echo ""
echo "Press Ctrl+C to stop all servers..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Wait for both processes
wait $CONVEX_PID $VITE_PID
