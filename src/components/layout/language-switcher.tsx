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
          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
            locale === loc
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

