#!/usr/bin/env node

/**
 * CertiStore Local User Setup Script
 * 
 * This script sets up a local user account for testing on MacOS,
 * creating a known working user login that bypasses potential issues
 * with password hashing differences between environments.
 */

import { config } from 'dotenv';
import { Pool } from 'pg';
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
config();

// Get the directory name
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Password handling utilities
const scryptAsync = promisify(scrypt);

// Standard password for local testing
const LOCAL_PASSWORD = "password123";

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64));
  return `${buf.toString("hex")}.${salt}`;
}

async function setupLocalUser() {
  console.log("CertiStore Local User Setup Utility");
  console.log("===================================");
  
  // Get connection string
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Error: DATABASE_URL environment variable is not set");
    console.log("Please create a .env file with DATABASE_URL");
    process.exit(1);
  }
  
  // Sanitize for display
  let sanitizedUrl;
  try {
    const url = new URL(connectionString);
    url.password = '***';
    sanitizedUrl = url.toString();
  } catch (e) {
    sanitizedUrl = connectionString.replace(/:[^:]*@/, ':***@');
  }
  console.log("Using database connection:", sanitizedUrl);
  
  // Connect to database
  console.log("\nConnecting to database...");
  const pool = new Pool({ connectionString });
  
  try {
    const client = await pool.connect();
    console.log("✅ Database connection successful");
    
    // Check if users table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      )
    `);
    
    if (!tableCheck.rows[0].exists) {
      console.error("❌ 'users' table does not exist");
      console.log("Please run 'npm run db:push' to create the database schema first");
      process.exit(1);
    }
    
    // Drop local user if exists (force recreation)
    try {
      await client.query("DELETE FROM users WHERE username = 'local'");
    } catch (err) {
      // Ignore errors, table might not exist yet
    }
    
    // Create a special local testing user with known working password
    const hashedPassword = await hashPassword(LOCAL_PASSWORD);
    
    // Insert the local user
    const result = await client.query(`
      INSERT INTO users (username, password, full_name, email, phone)
      VALUES ('local', $1, 'Local Test User', 'local@example.com', '555-000-0000')
      RETURNING id, username, full_name, email
    `, [hashedPassword]);
    
    console.log("\n✅ Created local test user:");
    console.log(`- Username: local`);
    console.log(`- Password: ${LOCAL_PASSWORD}`);
    console.log(`- ID: ${result.rows[0].id}`);
    console.log(`- Name: ${result.rows[0].full_name}`);
    
    // Create .env.local file with known working setup
    const envLocalPath = path.join(__dirname, '..', '.env.local');
    
    fs.writeFileSync(envLocalPath, `
# Local testing configuration with enhanced debug
NODE_ENV=development
DEBUG=express:*,passport
DATABASE_URL=${connectionString}
SESSION_SECRET=local-dev-session-secret-${randomBytes(8).toString('hex')}
    `.trim());
    
    console.log("\n✅ Created .env.local file with debug settings");
    
    console.log("\n✅ LOCAL USER SETUP COMPLETE");
    console.log("----------------------------");
    console.log("To use this local test account:");
    console.log("1. Restart your server with: npm run dev");
    console.log("2. On the login page use:");
    console.log("   Username: local");
    console.log("   Password: password123");
    console.log("\nIf login still fails, run:");
    console.log("NODE_OPTIONS=--trace-warnings node scripts/debug-macos.js");
    
    client.release();
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await pool.end();
  }
}

// Run the setup function
setupLocalUser().catch(err => {
  console.error("Unhandled error:", err);
  process.exit(1);
});