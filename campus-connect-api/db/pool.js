import pg from 'pg';
const { Pool } = pg;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.DATABASE_URL?.includes('sslmode=require') ? { ssl: { rejectUnauthorized: false } } : {})
});
