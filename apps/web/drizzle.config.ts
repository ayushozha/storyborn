import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';
import { normalizeDatabaseUrl } from './db/connection';

config({ path: '.env.local' });
config();

const raw = process.env.DATABASE_URL;
if (!raw) {
  throw new Error('DATABASE_URL must be set to run drizzle-kit.');
}

const { url, ssl } = normalizeDatabaseUrl(raw);

export default defineConfig({
  schema: './db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url, ssl },
  strict: true,
  verbose: true
});
