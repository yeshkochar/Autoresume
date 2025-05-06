#!/bin/bash

# Custom start script for MacOS that works around Vite file serving issues

# Set environment variables to fix Vite errors
export NODE_OPTIONS="--no-warnings"
export FORCE_COLOR=1

# Start the application
echo "Starting CertiStore with MacOS compatibility settings..."
cd client && npx vite --host 0.0.0.0 --port 8080