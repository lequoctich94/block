import type { Config } from 'drizzle-kit';

export default {
  schema: './src/lib/db/schema/index.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    user: process.env.POSTGRES_USER || 'blog_user',
    password: process.env.POSTGRES_PASSWORD || 'blog_password',
    database: process.env.POSTGRES_DB || 'blog_db',
  },
} satisfies Config;
