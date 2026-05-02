/**
 * The shared Postgres instance presents a self-signed cert. pg-connection-string
 * (and the next major of `pg`) now treats `sslmode=require` as `verify-full`,
 * which would reject the cert. We strip `sslmode` from the URL and pass an
 * explicit ssl object so the behavior is unambiguous.
 */
export interface NormalizedConnection {
  readonly url: string;
  readonly ssl: { rejectUnauthorized: false };
}

export function normalizeDatabaseUrl(raw: string): NormalizedConnection {
  const parsed = new URL(raw);
  parsed.searchParams.delete('sslmode');
  return {
    url: parsed.toString(),
    ssl: { rejectUnauthorized: false }
  };
}
