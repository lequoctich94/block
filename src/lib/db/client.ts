import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import type { Sql } from 'postgres';
import * as schema from './schema';

const globalForDb = globalThis as unknown as {
  sql?: Sql;
};

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

/** Reuse one pool in dev — avoids "too many clients" on Next.js hot reload. */
const client =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL, {
    prepare: false,
    max: process.env.NODE_ENV === 'production' ? 10 : 3,
    idle_timeout: 20,
    connect_timeout: 10,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.sql = client;
}

export const db = drizzle(client, { schema });
