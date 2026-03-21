'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LanguageSwitcher } from './language-switcher';
import { routing } from '@/i18n/routing';

export function Header() {
  const [locale, setLocale] = useState<string>(routing.defaultLocale);
  const [adminOpen, setAdminOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const parts = window.location.pathname.split('/');
    const maybe = parts[1];
    if (maybe === 'en' || maybe === 'vi') setLocale(maybe);
  }, []);

  useEffect(() => {
    if (!adminOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const el = adminMenuRef.current;
      if (!el) return;
      if (event.target instanceof Node && el.contains(event.target)) return;
      setAdminOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [adminOpen]);

  return (
    <header className="border-b border-terminal-border bg-terminal-gray/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto max-w-6xl px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo/Title */}
          <Link href={`/${locale}`} className="group">
            <div className="flex items-center gap-2">
              <span className="text-terminal-green font-mono text-lg font-bold">
                {'>'} block-khoahoc
              </span>
              <span className="text-terminal-cyan animate-pulse">_</span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href={`/${locale}/science`}
              className="text-foreground hover:text-terminal-green transition-colors font-mono text-sm"
            >
              /science
            </Link>
            <Link
              href={`/${locale}/fiction`}
              className="text-foreground hover:text-terminal-cyan transition-colors font-mono text-sm"
            >
              /fiction
            </Link>
            <Link
              href={`/${locale}/search`}
              className="text-foreground hover:text-terminal-blue transition-colors font-mono text-sm"
            >
              /search
            </Link>
            <Link
              href={`/${locale}/about`}
              className="text-foreground hover:text-terminal-purple transition-colors font-mono text-sm"
            >
              /about
            </Link>
          </nav>

          {/* Admin Menu */}
          <div className="relative" ref={adminMenuRef}>
            <button
              type="button"
              onClick={() => setAdminOpen((v) => !v)}
              className="px-3 py-1 rounded-lg border border-terminal-border bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-colors text-foreground font-mono text-sm"
            >
              Admin
            </button>

            {adminOpen && (
              <div className="absolute right-0 mt-2 w-64 terminal-border rounded-lg bg-terminal-gray/95 backdrop-blur-sm p-2 space-y-1 z-50">
                <Link
                  href={`/${locale}/admin`}
                  onClick={() => setAdminOpen(false)}
                  className="block px-3 py-2 rounded-md hover:bg-terminal-gray/60 transition-colors text-foreground font-mono text-sm"
                >
                  {'>'} /admin
                </Link>

                <div className="h-px bg-terminal-border my-1" />

                <Link
                  href={`/${locale}/admin/posts`}
                  onClick={() => setAdminOpen(false)}
                  className="block px-3 py-2 rounded-md hover:bg-terminal-gray/60 transition-colors text-foreground font-mono text-sm"
                >
                  {'>'} /admin/posts
                </Link>
                <Link
                  href={`/${locale}/admin/content`}
                  onClick={() => setAdminOpen(false)}
                  className="block px-3 py-2 rounded-md hover:bg-terminal-gray/60 transition-colors text-foreground font-mono text-sm"
                >
                  {'>'} /admin/content
                </Link>
                <Link
                  href={`/${locale}/admin/posts/new?type=science`}
                  onClick={() => setAdminOpen(false)}
                  className="block px-3 py-2 rounded-md hover:bg-terminal-gray/60 transition-colors text-foreground font-mono text-sm"
                >
                  {'>'} New science
                </Link>
                <Link
                  href={`/${locale}/admin/posts/new?type=fiction`}
                  onClick={() => setAdminOpen(false)}
                  className="block px-3 py-2 rounded-md hover:bg-terminal-gray/60 transition-colors text-foreground font-mono text-sm"
                >
                  {'>'} New fiction
                </Link>
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
