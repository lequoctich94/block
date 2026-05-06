import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await params;
  const t = await getTranslations('about');

  const sectionShell =
    'rounded-lg border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]';

  const stackLines = ['tech1', 'tech2', 'tech3', 'tech4', 'tech5', 'tech6'] as const;

  const features = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] as const;

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-14">
        <header className="border-b border-slate-200 pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            {t('eyebrow')}
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-slate-950">
            {t('title')}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">{t('lead')}</p>
        </header>

        <div className="mt-12 space-y-10">
          <section className={sectionShell}>
            <h2 className="mb-4 font-serif text-2xl font-medium text-slate-900">
              {t('missionTitle')}
            </h2>
            <div className="space-y-4 leading-relaxed text-slate-700">
              <p>{t('mission1')}</p>
              <p>{t('mission2')}</p>
            </div>
          </section>

          <section className={sectionShell}>
            <h2 className="mb-4 font-serif text-2xl font-medium text-slate-900">
              {t('whatTitle')}
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{t('scienceTitle')}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{t('scienceBody')}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{t('fictionTitle')}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{t('fictionBody')}</p>
              </div>
            </div>
          </section>

          <section className={sectionShell}>
            <h2 className="mb-4 font-serif text-2xl font-medium text-slate-900">
              {t('techTitle')}
            </h2>
            <ul className="space-y-2 border-l-2 border-slate-200 pl-4 font-mono text-sm text-slate-700">
              {stackLines.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
          </section>

          <section className={sectionShell}>
            <h2 className="mb-4 font-serif text-2xl font-medium text-slate-900">
              {t('featuresTitle')}
            </h2>
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {features.map((key) => (
                <li key={key} className="flex gap-2 text-slate-700">
                  <span className="text-slate-400" aria-hidden>
                    –
                  </span>
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={sectionShell}>
            <h2 className="mb-4 font-serif text-2xl font-medium text-slate-900">
              {t('contactTitle')}
            </h2>
            <p className="mb-4 text-slate-700">{t('contactIntro')}</p>
            <ul className="space-y-2 font-mono text-sm">
              <li>
                {t('contactEmailLabel')}:{' '}
                <a className="text-slate-900 underline underline-offset-2" href={`mailto:${t('email')}`}>
                  {t('email')}
                </a>
              </li>
              <li>
                {t('contactGithubLabel')}:{' '}
                <a
                  className="text-slate-900 underline underline-offset-2"
                  href="https://github.com/lequoctich94/block"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('github')}
                </a>
              </li>
            </ul>
          </section>

          <div className="border-t border-slate-200 py-10 text-center">
            <p className="text-sm text-slate-600">{t('footer')}</p>
            <p className="mt-2 font-mono text-xs text-slate-500">{t('version')}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
