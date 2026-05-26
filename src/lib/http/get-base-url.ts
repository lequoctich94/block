import { headers } from 'next/headers';

export function getBaseUrl(): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL;
  }

  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'http';

  if (host) {
    return `${proto}://${host}`;
  }

  return 'http://localhost:3000';
}
