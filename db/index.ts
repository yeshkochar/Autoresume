import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Detect if using Neon (remote) or local PostgreSQL
const isNeonDatabase = process.env.DATABASE_URL?.includes('neon') || false;

// Only import and configure Neon if we're using it
if (isNeonDatabase) {
  // Dynamic import for Neon configuration
  import('@neondatabase/serverless').then(({ neonConfig }) => {
    import('ws').then((ws) => {
      neonConfig.webSocketConstructor = ws.default;
      console.log('Configured Neon database with WebSocket support');
    });
  }).catch(err => {
    console.error('Error loading Neon configuration:', err.message);
  });
}

// Get database URL from environment or build a default for local development
const getConnectionString = () => {
  // If DATABASE_URL is provided, use it
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  
  // For macOS local development, try to build a connection string with sensible defaults
  const defaultUser = process.env.USER || 'postgres'; // macOS typically uses the system username
  const defaultPassword = '';  // Local Postgres on macOS often uses no password by default
  const defaultHost = 'localhost';
  const defaultPort = '5432';
  const defaultDatabase = 'certistore';
  
  return `postgresql://${defaultUser}:${defaultPassword}@${defaultHost}:${defaultPort}/${defaultDatabase}`;
};

const connectionString = getConnectionString();

// Log the connection being used (without sensitive credentials)
try {
  const url = new URL(connectionString);
  url.password = '***';
  console.log('Using database connection:', url.toString());
} catch (e) {
  // If connection string is invalid URL format, just mask passwords generically
  const sanitizedUrl = connectionString.replace(/:[^:]*@/, ':***@');
  console.log('Using database connection:', sanitizedUrl);
}

export const pool = new Pool({ connectionString });
export const db = drizzle({ client: pool, schema });