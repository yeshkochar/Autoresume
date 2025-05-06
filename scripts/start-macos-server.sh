#!/bin/bash

# Custom script to start the server component only on MacOS

# Set environment variables to fix Node warnings
export NODE_OPTIONS="--no-warnings"

# Start the server
echo "Starting CertiStore server component for MacOS..."
node server/index.js