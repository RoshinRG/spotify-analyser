import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

let pool: Pool;

if (process.env.NODE_ENV === 'production') {
  pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });
} else {
  // In development, preserve pool across hot-reloads to prevent connection leaks
  if (!(global as any).pgPool) {
    (global as any).pgPool = new Pool({
      connectionString,
      ssl: connectionString?.includes('supabase.co') ? { rejectUnauthorized: false } : undefined
    });
  }
  pool = (global as any).pgPool;
}

export async function query(text: string, params?: any[]) {
  if (!connectionString) {
    console.warn('Database: connection string (DATABASE_URL) is missing. Skipping query:', text);
    return { rows: [] as any[] };
  }
  return pool.query(text, params);
}
