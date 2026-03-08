import { getTranslations } from 'next-intl/server';
import { LanguageSwitcher } from '@/components/layout/language-switcher';

export default async function HomePage() {
  const t = await getTranslations('home');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-800">
              {t('title')}
            </h1>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            {t('title')}
          </h2>
          <p className="text-xl text-gray-600 mb-2">
            {t('subtitle')}
          </p>
          <p className="text-lg text-gray-500">
            {t('description')}
          </p>
        </div>
      </main>
    </div>
  );
}
