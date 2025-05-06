#!/usr/bin/env node

/**
 * CertiStore Database Import Script
 * 
 * This script imports data from the exports/certistore-export.json file
 * into your local database.
 */

import { config } from 'dotenv';
import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

// Load environment variables
config();

// Get directory name in ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Table names in order of import (respecting foreign key constraints)
const TABLES = [
  'users',
  'certificates',
  'education',
  'skills',
  'experience',
  'resumes'
];

// Main import function
async function importData() {
  try {
    // Check if DATABASE_URL is set
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.error('DATABASE_URL environment variable is not set');
      process.exit(1);
    }

    // Path to the export file
    const exportDir = path.join(__dirname, '..', 'exports');
    const exportPath = path.join(exportDir, 'certistore-export.json');

    // Check if export file exists
    if (!fs.existsSync(exportPath)) {
      console.error(`Export file not found: ${exportPath}`);
      console.error('Please run the export-data.js script first.');
      process.exit(1);
    }

    // Load export data
    const exportData = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
    
    // Connect to database
    console.log(`Connecting to database: ${dbUrl.replace(/:[^:]*@/, ':***@')}`);
    const pool = new Pool({
      connectionString: dbUrl,
    });

    // Ask for confirmation
    console.log('\nReady to import data:');
    
    for (const table of TABLES) {
      const count = exportData[table]?.length || 0;
      console.log(`- ${table}: ${count} rows`);
    }
    
    const answer = await askQuestion('\nThis will REPLACE existing data. Continue? (y/N): ');
    
    if (answer.toLowerCase() !== 'y') {
      console.log('Import cancelled.');
      process.exit(0);
    }

    // Import each table
    for (const table of TABLES) {
      await importTable(pool, table, exportData[table] || []);
    }

    console.log('\nImport completed successfully!');
    
  } catch (error) {
    console.error('Error during import:', error);
  } finally {
    rl.close();
  }
}

// Function to import data to a table
async function importTable(pool, tableName, rows) {
  if (rows.length === 0) {
    console.log(`Skipping empty table: ${tableName}`);
    return;
  }

  console.log(`Importing ${rows.length} rows into table: ${tableName}`);
  
  const client = await pool.connect();
  
  try {
    // Start transaction
    await client.query('BEGIN');
    
    // Clear existing data
    await client.query(`DELETE FROM ${tableName}`);
    
    // Insert new data
    for (const row of rows) {
      const columns = Object.keys(row);
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
      const values = Object.values(row);
      
      const query = `
        INSERT INTO ${tableName} (${columns.join(', ')}) 
        VALUES (${placeholders})
      `;
      
      await client.query(query, values);
    }
    
    // Reset sequences (assuming id is the primary key)
    const resetQuery = `
      SELECT setval(pg_get_serial_sequence('${tableName}', 'id'), 
                   (SELECT COALESCE(MAX(id), 0) FROM ${tableName}), true)
    `;
    
    await client.query(resetQuery);
    
    // Commit transaction
    await client.query('COMMIT');
    
    console.log(`✅ Imported ${rows.length} rows to ${tableName}`);
    
  } catch (error) {
    // Rollback on error
    await client.query('ROLLBACK');
    console.error(`Error importing table ${tableName}:`, error.message);
    throw error;
  } finally {
    client.release();
  }
}

// Function to ask a question and get a response
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Execute the import
importData().catch(console.error);