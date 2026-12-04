import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import 'server-only';
import * as schema from './schema';

function getDatabaseUrl(): string {
  const url =
    process.env.SUPABASE_DB_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    '';
  if (!url) {
    throw new Error(
      'Database URL is not configured. Set SUPABASE_DB_URL or DATABASE_URL.',
    );
  }
  return url;
}

const client = postgres(getDatabaseUrl(), {
  prepare: false,
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(client, { schema, logger: false });
export { schema };
export * from './schema';
