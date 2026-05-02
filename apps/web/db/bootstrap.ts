import { config } from 'dotenv';
import { Client } from 'pg';
import { normalizeDatabaseUrl } from './connection';

config({ path: '.env.local' });
config();

const TARGET_DB = 'storyborn';

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required.');

  const adminUrl = url.replace(/\/[^/?]+(\?|$)/, `/postgres$1`);
  const { url: normalized, ssl } = normalizeDatabaseUrl(adminUrl);

  const client = new Client({ connectionString: normalized, ssl });
  await client.connect();

  const { rows } = await client.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [TARGET_DB]
  );

  if (rows.length === 0) {
    await client.query(`CREATE DATABASE "${TARGET_DB}"`);
    console.log(`Created database "${TARGET_DB}".`);
  } else {
    console.log(`Database "${TARGET_DB}" already exists.`);
  }

  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
