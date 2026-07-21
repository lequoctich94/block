import 'dotenv/config';
import type { Config } from 'drizzle-kit';

function dbCredentialsFromEnv(): Config['dbCredentials'] {
  const urlRaw = process.env.DATABASE_URL?.trim();
  if (urlRaw) {
    const url = new URL(urlRaw);
    return {
      host: url.hostname,
      port: Number.parseInt(url.port || '5432', 10),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.replace(/^\//, ''),
      ssl: url.searchParams.get('sslmode') === 'require',
    };
  }

  return {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number.parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER || 'blog_user',
    password: process.env.POSTGRES_PASSWORD || 'blog_password',
    database: process.env.POSTGRES_DB || 'blog_db',
  };
}

export default {
  schema: './src/lib/db/schema/index.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: dbCredentialsFromEnv(),
} satisfies Config;
