'use client';

import { useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Header } from '@/components/layout/header';

export default function AdminLoginPage() {
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [usernameOrEmail, setUsernameOrEmail] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usernameOrEmail, password }),
      });

      const data = (await res.json()) as { error?: string; success?: boolean };

      if (!res.ok || !data.success) {
        setError(data.error ?? 'Login failed');
        setLoading(false);
        return;
      }

      const redirectTo = searchParams.get('redirectTo') ?? `/${locale}/admin`;
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError('Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-md px-4 py-12">
        <div className="terminal-border rounded-lg p-6 bg-terminal-gray/30">
          <h1 className="text-2xl font-bold text-terminal-green mb-4 font-mono">
            {'>'} /admin/login
          </h1>
          <p className="text-foreground/70 mb-6 text-sm">
            Enter admin credentials to access the dashboard.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="usernameOrEmail"
                className="block text-xs font-mono text-foreground/60 mb-1"
              >
                {'>'} username or email
              </label>
              <input
                id="usernameOrEmail"
                value={usernameOrEmail}
                onChange={(event) => setUsernameOrEmail(event.target.value)}
                className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                autoComplete="username"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-mono text-foreground/60 mb-1"
              >
                {'>'} password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="text-red-400 text-xs font-mono bg-red-950/40 border border-red-800 rounded px-3 py-2">
                {'>'} {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-terminal-green text-background rounded-lg font-mono text-sm font-bold hover:bg-terminal-cyan transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <p className="text-foreground/40 text-[11px] font-mono mt-2">
              {'>'} Default admin: username <span className="text-terminal-green">admin</span> /
              password <span className="text-terminal-green">admin123</span>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

