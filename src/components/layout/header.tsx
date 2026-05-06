'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from './language-switcher';
import { routing } from '@/i18n/routing';

type PublicKind = {
  slug: string;
  labelVi: string;
  labelEn: string;
  supportsChapters: boolean;
  sortOrder: number;
};

export function Header() {
  const tn = useTranslations('nav');
  const th = useTranslations('headerMenu');

  const [locale, setLocale] = useState<string>(routing.defaultLocale);
  const [kinds, setKinds] = useState<PublicKind[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const parts = window.location.pathname.split('/');
    const maybe = parts[1];
    if (maybe === 'en' || maybe === 'vi') setLocale(maybe);
  }, []);

  useEffect(() => {
    void fetch('/api/post-kinds')
      .then((r) => r.json())
      .then((j: { data?: PublicKind[] }) => setKinds(j.data ?? []))
      .catch(() => setKinds([]));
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

  const isVi = locale === 'vi';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-[#fafaf9]/90 backdrop-blur-md">
      <div className="container mx-auto max-w-6xl px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${locale}`}
            className="group font-serif text-lg font-semibold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            block-khoahoc
          </Link>

          <nav className="order-last flex w-full flex-wrap items-center justify-end gap-x-6 gap-y-2 md:order-none md:flex-1 md:w-auto">
            {kinds.map((k) => {
              const label = isVi ? k.labelVi : k.labelEn;
              return (
                <Link
                  key={k.slug}
                  href={`/${locale}/${k.slug}`}
                  className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
                  title={`/${k.slug}`}
                >
                  {label}
                </Link>
              );
            })}
            <Link
              href={`/${locale}/search`}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
            >
              {tn('search')}
            </Link>
            <Link
              href={`/${locale}/about`}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
            >
              {tn('about')}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="relative" ref={adminMenuRef}>
              <button
                type="button"
                onClick={() => setAdminOpen((v) => !v)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                {th('admin')}
              </button>

              {adminOpen && (
                <div className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                  <Link
                    href={`/${locale}/admin`}
                    onClick={() => setAdminOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-slate-800 transition-colors hover:bg-slate-100"
                  >
                    {th('dashboard')}
                  </Link>
                  <div className="my-1 h-px bg-slate-200" />
                  <Link
                    href={`/${locale}/admin/posts`}
                    onClick={() => setAdminOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-slate-800 transition-colors hover:bg-slate-100"
                  >
                    {th('posts')}
                  </Link>
                  <Link
                    href={`/${locale}/admin/content`}
                    onClick={() => setAdminOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-slate-800 transition-colors hover:bg-slate-100"
                  >
                    {th('taxonomy')}
                  </Link>
                  <Link
                    href={`/${locale}/admin/post-kinds`}
                    onClick={() => setAdminOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm text-slate-800 transition-colors hover:bg-slate-100"
                  >
                    {th('publicationKinds')}
                  </Link>
                  {kinds.map((k) => (
                    <Link
                      key={`new-${k.slug}`}
                      href={`/${locale}/admin/posts/new?type=${encodeURIComponent(k.slug)}`}
                      onClick={() => setAdminOpen(false)}
                      className="block rounded-md px-3 py-2 text-sm text-slate-800 transition-colors hover:bg-slate-100"
                    >
                      {th('newPost', { slug: k.slug })}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}
