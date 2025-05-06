#!/usr/bin/env node

/**
 * CertiStore Local Database Debug Script
 * 
 * This script helps diagnose database connection and login issues
 * on a local development environment.
 */

import { config } from 'dotenv';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "../shared/schema.js";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
config();

// Get the directory name
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Password handling utilities
const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64));
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied, stored) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64));
  return hashedBuf.toString('hex') === suppliedBuf.toString('hex');
}

async function debugDatabase() {
  console.log("CertiStore Local Database Debug Utility");
  console.log("=======================================");
  
  // Get connection string
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Error: DATABASE_URL environment variable is not set");
    console.log("Please create a .env file with DATABASE_URL");
    return;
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
  console.log("Connection string:", sanitizedUrl);
  
  // Connect to database
  console.log("\nAttempting database connection...");
  const pool = new Pool({ connectionString });
  
  try {
    // Test connection
    const client = await pool.connect();
    console.log("✅ Database connection successful");
    
    // Check if database tables exist
    try {
      const tables = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `);
      
      console.log("\nDatabase tables:");
      if (tables.rows.length === 0) {
        console.log("No tables found. You may need to run 'npm run db:push'");
      } else {
        tables.rows.forEach(row => {
          console.log(`- ${row.table_name}`);
        });
      }
      
      // Check users table specifically
      const userTableExists = tables.rows.some(row => row.table_name === 'users');
      if (!userTableExists) {
        console.error("\n❌ 'users' table does not exist");
        console.log("Please run 'npm run db:push' to create database schema");
      } else {
        // Check for users
        const userCount = await client.query("SELECT COUNT(*) FROM users");
        console.log(`\nUser count: ${userCount.rows[0].count}`);
        
        if (parseInt(userCount.rows[0].count) === 0) {
          console.log("No users found. You may need to run 'npm run db:seed'");
        } else {
          // Check for demo user
          const demoUser = await client.query("SELECT * FROM users WHERE username = 'demo'");
          
          if (demoUser.rows.length === 0) {
            console.log("\n❌ Demo user not found");
            
            // Ask if we should create it
            console.log("\nWould you like to create a demo user? (y/n)");
            // Since we're in a script and can't easily get user input,
            // we'll just create it automatically for simplicity
            console.log("Creating demo user automatically...");
            
            const password = await hashPassword("password123");
            await client.query(`
              INSERT INTO users (username, password, full_name, email, phone)
              VALUES ('demo', $1, 'Demo User', 'demo@example.com', '555-123-4567')
            `, [password]);
            
            console.log("✅ Demo user created successfully");
          } else {
            console.log("\n✅ Demo user exists");
            
            // Verify password
            const user = demoUser.rows[0];
            const testPassword = "password123";
            const passwordValid = await comparePasswords(testPassword, user.password);
            
            if (passwordValid) {
              console.log("✅ Demo user password is valid");
            } else {
              console.log("❌ Demo user password is invalid");
              console.log("Updating demo user password...");
              
              const newPassword = await hashPassword(testPassword);
              await client.query(`
                UPDATE users SET password = $1 WHERE username = 'demo'
              `, [newPassword]);
              
              console.log("✅ Demo user password updated successfully");
            }
          }
          
          // List all users
          const allUsers = await client.query("SELECT id, username, full_name, email FROM users");
          console.log("\nAll users:");
          allUsers.rows.forEach(user => {
            console.log(`- ID: ${user.id}, Username: ${user.username}, Name: ${user.full_name}`);
          });
        }
      }
      
      // Check session table
      const sessionTableExists = tables.rows.some(row => row.table_name === 'user_sessions');
      if (!sessionTableExists) {
        console.log("\n❓ 'user_sessions' table does not exist yet");
        console.log("This is normal and will be created when the app first runs");
      } else {
        console.log("\n✅ 'user_sessions' table exists");
      }
      
    } catch (err) {
      console.error("\n❌ Error querying database structure:", err.message);
    }
    
    // Close the client
    client.release();
  } catch (err) {
    console.error("\n❌ Database connection failed:", err.message);
    
    if (err.message.includes('password authentication failed')) {
      console.log("\nTip: Check your PostgreSQL username and password in DATABASE_URL");
      console.log("Local PostgreSQL on macOS often uses your macOS username with no password");
    }
    
    if (err.message.includes('does not exist')) {
      console.log("\nTip: Create the database with: createdb certistore");
    }
    
    if (err.message.includes('connect ECONNREFUSED')) {
      console.log("\nTip: Make sure PostgreSQL is running:");
      console.log("brew services start postgresql");
    }
  } finally {
    await pool.end();
  }
}

// Run the debug function
debugDatabase().catch(err => {
  console.error("Unhandled error:", err);
  process.exit(1);
});