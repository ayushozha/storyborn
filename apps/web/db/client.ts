import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { normalizeDatabaseUrl } from './connection';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    'DATABASE_URL is not set. Add it to apps/web/.env.local — see .env.local.example.'
  );
}

const { url, ssl } = normalizeDatabaseUrl(connectionString);
const globalForPool = globalThis as unknown as { __storybornPool?: Pool };

export const pool: Pool =
  globalForPool.__storybornPool ??
  new Pool({ connectionString: url, ssl });

if (process.env.NODE_ENV !== 'production') {
  globalForPool.__storybornPool = pool;
}

export const db = drizzle(pool, { schema });

export type Database = typeof db;
