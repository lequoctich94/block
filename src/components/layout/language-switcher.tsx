'use client';

import { useEffect, useState } from 'react';
import { routing } from '@/i18n/routing';

export function LanguageSwitcher() {
  const [locale, setLocale] = useState<string>(routing.defaultLocale);

  useEffect(() => {
    const parts = window.location.pathname.split('/');
    const maybe = parts[1];
    if (maybe === 'en' || maybe === 'vi') setLocale(maybe);
  }, []);

  const switchLocale = (newLocale: string) => {
    const currentPath = window.location.pathname;
    const nextPath = currentPath.replace(/^\/(en|vi)(?=\/|$)/, `/${newLocale}`);
    window.location.href = `${nextPath}${window.location.search}`;
  };

  return (
    <div className="flex gap-2">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          onClick={() => switchLocale(loc)}
          className={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide transition-colors ${
            locale === loc
              ? 'border-slate-800 bg-slate-900 text-white'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
          }`}
        >
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

