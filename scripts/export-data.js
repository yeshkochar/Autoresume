#!/usr/bin/env node

/**
 * CertiStore Database Export Script
 * 
 * This script exports data from a remote database to a local file
 * that can then be imported into a local database.
 */

import { config } from 'dotenv';
import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
config();

// Get directory name in ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Table names to export
const TABLES = [
  'users',
  'certificates',
  'education',
  'skills',
  'experience',
  'resumes'
];

// Function to export data from a table
async function exportTable(pool, tableName) {
  console.log(`Exporting table: ${tableName}`);
  
  try {
    const result = await pool.query(`SELECT * FROM ${tableName}`);
    return result.rows;
  } catch (error) {
    console.error(`Error exporting table ${tableName}:`, error.message);
    return [];
  }
}

// Main export function
async function exportData() {
  // Check if DATABASE_URL is set
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  console.log('Connecting to database...');
  const pool = new Pool({
    connectionString: dbUrl,
  });

  try {
    // Export each table
    const exportData = {};
    
    for (const table of TABLES) {
      exportData[table] = await exportTable(pool, table);
      console.log(`Exported ${exportData[table].length} rows from ${table}`);
    }

    // Create export directory if it doesn't exist
    const exportDir = path.join(__dirname, '..', 'exports');
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir);
    }

    // Write export file
    const exportPath = path.join(exportDir, 'certistore-export.json');
    fs.writeFileSync(
      exportPath, 
      JSON.stringify(exportData, null, 2)
    );

    console.log(`\nExport completed successfully!`);
    console.log(`Data exported to: ${exportPath}`);
    
    // Generate SQL insert statements
    await generateImportScript(exportData, exportDir);
    
  } catch (error) {
    console.error('Error during export:', error);
  } finally {
    await pool.end();
  }
}

// Generate SQL import script
async function generateImportScript(data, exportDir) {
  console.log('\nGenerating SQL import script...');
  
  let sqlContent = '-- CertiStore data import script\n';
  sqlContent += '-- Generated: ' + new Date().toISOString() + '\n\n';
  
  // Process each table
  for (const tableName of TABLES) {
    const rows = data[tableName];
    
    if (rows.length === 0) {
      sqlContent += `-- No data for table ${tableName}\n\n`;
      continue;
    }
    
    sqlContent += `-- Import data for table ${tableName}\n`;
    
    // Generate insert statements for each row
    for (const row of rows) {
      const columns = Object.keys(row).join(', ');
      const values = Object.values(row).map(formatValue).join(', ');
      
      sqlContent += `INSERT INTO ${tableName} (${columns}) VALUES (${values});\n`;
    }
    
    sqlContent += '\n';
  }
  
  // Write SQL file
  const sqlPath = path.join(exportDir, 'certistore-import.sql');
  fs.writeFileSync(sqlPath, sqlContent);
  
  console.log(`SQL import script generated: ${sqlPath}`);
}

// Format a value for SQL
function formatValue(value) {
  if (value === null) {
    return 'NULL';
  } else if (typeof value === 'number') {
    return value;
  } else if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  } else if (value instanceof Date) {
    return `'${value.toISOString()}'`;
  } else if (typeof value === 'object') {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  } else {
    return `'${String(value).replace(/'/g, "''")}'`;
  }
}

// Execute the export
exportData().catch(console.error);