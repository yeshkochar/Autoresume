#!/bin/bash

# CertiStore & AutoResume - MacOS Setup Script
# This script helps set up the development environment for MacOS users

# Color codes for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if command exists
command_exists() {
  command -v "$1" >/dev/null 2>&1
}

echo -e "${GREEN}=== CertiStore & AutoResume - MacOS Setup Script ===${NC}"
echo "This script will help set up your local development environment."
echo

# Step 1: Check for required software
echo -e "${GREEN}[1/6] Checking for required software...${NC}"

# Check for Homebrew
if ! command_exists brew; then
  echo -e "${YELLOW}Homebrew not found. It's recommended for installing dependencies.${NC}"
  echo "Visit https://brew.sh to install Homebrew."
  read -p "Continue without Homebrew? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup aborted."
    exit 1
  fi
else
  echo "✅ Homebrew is installed."
fi

# Check for Node.js
if ! command_exists node; then
  echo -e "${YELLOW}Node.js not found. Installing via Homebrew...${NC}"
  brew install node@18
  echo "✅ Node.js installed."
else
  NODE_VERSION=$(node -v)
  echo "✅ Node.js is installed (${NODE_VERSION})."
fi

# Check for npm
if ! command_exists npm; then
  echo -e "${RED}npm not found. It should be installed with Node.js.${NC}"
  echo "Please install npm and try again."
  exit 1
else
  NPM_VERSION=$(npm -v)
  echo "✅ npm is installed (${NPM_VERSION})."
fi

# Check for PostgreSQL
if ! command_exists psql; then
  echo -e "${YELLOW}PostgreSQL not found. Installing via Homebrew...${NC}"
  brew install postgresql@14
  brew services start postgresql@14
  sleep 3 # Give PostgreSQL a moment to start
  echo "✅ PostgreSQL installed and started."
else
  # Check if PostgreSQL is running
  if ! pg_isready -q; then
    echo -e "${YELLOW}PostgreSQL is installed but not running. Starting...${NC}"
    brew services start postgresql
    sleep 3 # Give PostgreSQL a moment to start
  fi
  
  PG_VERSION=$(psql --version | cut -d " " -f 3)
  echo "✅ PostgreSQL is installed (${PG_VERSION}) and running."
fi

# Step 2: Set up the database
echo
echo -e "${GREEN}[2/6] Setting up the database...${NC}"

# Get current user's username
CURRENT_USER=$(whoami)

# Check if the database exists
if ! psql -lqt | cut -d \| -f 1 | grep -qw certistore; then
  echo "Creating 'certistore' database..."
  createdb certistore
  echo "✅ Database 'certistore' created."
else
  echo "✅ Database 'certistore' already exists."
fi

# Step 3: Install project dependencies
echo
echo -e "${GREEN}[3/6] Installing project dependencies...${NC}"
npm install
echo "✅ Dependencies installed."

# Step 4: Set up environment variables
echo
echo -e "${GREEN}[4/6] Setting up environment variables...${NC}"

if [ -f .env ]; then
  echo "An .env file already exists."
  read -p "Do you want to overwrite it? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Keeping existing .env file."
  else
    # Create the .env file
    echo "Creating new .env file..."
    cat > .env << EOF
# Local database configuration for MacOS
DATABASE_URL=postgresql://${CURRENT_USER}:@localhost:5432/certistore
SESSION_SECRET=certistore-local-development-session-secret-$(openssl rand -hex 8)
PORT=8080
EOF
    echo "✅ New .env file created."
  fi
else
  # Create the .env file
  echo "Creating .env file..."
  cat > .env << EOF
# Local database configuration for MacOS
DATABASE_URL=postgresql://${CURRENT_USER}:@localhost:5432/certistore
SESSION_SECRET=certistore-local-development-session-secret-$(openssl rand -hex 8)
PORT=8080
EOF
  echo "✅ .env file created."
fi

# Step 5: Set up database schema
echo
echo -e "${GREEN}[5/6] Setting up database schema...${NC}"
npm run db:push
echo "✅ Database schema created."

# Step 6: Seed the database with initial data
echo
echo -e "${GREEN}[6/6] Seeding the database...${NC}"
npm run db:seed
echo "✅ Database seeded with initial data."

# Final instructions
echo
echo -e "${GREEN}=== Setup Complete ===${NC}"
echo -e "You can now start the development server with: ${YELLOW}npm run dev${NC}"
echo -e "Then visit: ${YELLOW}http://localhost:8080${NC}"
echo
echo -e "Default login: username ${YELLOW}demo${NC}, password ${YELLOW}password123${NC}"
echo
echo -e "${YELLOW}If you see a Vite error about 'request URL outside of allow list'${NC}"
echo -e "${YELLOW}on your first run, try these workarounds:${NC}"
echo
echo "1. Run with FORCE_COLOR=1 npm run dev"
echo "2. Run with NODE_OPTIONS=--no-warnings npm run dev"
echo "3. Start the frontend separately with: cd client && npm run dev"
echo
echo -e "${GREEN}Happy coding!${NC}"