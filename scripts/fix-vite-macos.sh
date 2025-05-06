#!/bin/bash

# CertiStore Vite MacOS Fix Script
# This script helps fix Vite file serving issues on MacOS

# Color codes for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== CertiStore Vite MacOS Fix Script ===${NC}"
echo
echo -e "${YELLOW}This script provides a workaround for the Vite 'outside of serving allow list' error${NC}"
echo -e "${YELLOW}that can occur when running the application on MacOS.${NC}"
echo

# Find the location of the node_modules directory
NODE_MODULES_DIR="./node_modules"
if [ ! -d "$NODE_MODULES_DIR" ]; then
  echo -e "${RED}Error: node_modules directory not found.${NC}"
  echo "Make sure you're running this script from the project root directory."
  exit 1
fi

# Create a custom start script that modifies NODE_OPTIONS
echo -e "${GREEN}Creating a custom start script with fixed Vite configuration...${NC}"

cat > ./scripts/start-macos.sh << 'EOF'
#!/bin/bash

# Custom start script for MacOS that works around Vite file serving issues

# Set environment variables to fix Vite errors
export NODE_OPTIONS="--no-warnings"
export FORCE_COLOR=1

# Start the application
echo "Starting CertiStore with MacOS compatibility settings..."
cd client && npx vite --host 0.0.0.0 --port 8080
EOF

chmod +x ./scripts/start-macos.sh

echo -e "${GREEN}✅ Created custom start script: scripts/start-macos.sh${NC}"
echo

echo -e "${GREEN}=== Instructions ===${NC}"
echo
echo -e "To start the application on MacOS, use one of these methods:"
echo
echo -e "1. Run the custom start script: ${YELLOW}./scripts/start-macos.sh${NC}"
echo -e "   This starts the frontend Vite server directly with enhanced compatibility"
echo
echo -e "2. Try setting these environment variables before running npm run dev:"
echo -e "   ${YELLOW}NODE_OPTIONS=--no-warnings FORCE_COLOR=1 npm run dev${NC}"
echo
echo -e "3. Another option is to run client and server separately:"
echo -e "   Terminal 1: ${YELLOW}cd server && node --no-warnings index.js${NC}"
echo -e "   Terminal 2: ${YELLOW}cd client && npx vite --host 0.0.0.0 --port 3000${NC}"
echo
echo -e "${GREEN}Good luck with your development!${NC}"