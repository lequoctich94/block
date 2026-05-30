import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

type SpotlightPost = {
  id: string;
  slug: string;
  type: string;
  featuredImageUrl: string | null;
  publishedAt: Date | null;
  title: string;
  excerpt: string | null;
  readingTime: number | null;
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced' | null;
  author: {
    id: string;
    username: string;
    avatarUrl: string | null;
  };
};

const difficultyTone: Record<'beginner' | 'intermediate' | 'advanced', string> = {
  beginner: 'border-slate-300 bg-slate-50 text-slate-600',
  intermediate: 'border-slate-400 bg-slate-50 text-slate-700',
  advanced: 'border-slate-500 bg-slate-100 text-slate-800',
};

interface PostSpotlightProps {
  post: SpotlightPost;
  locale: string;
}

export async function PostSpotlight({ post, locale }: PostSpotlightProps) {
  const t = await getTranslations('home');
  const tCard = await getTranslations('postCard');

  const difficultyLabel =
    post.difficultyLevel &&
    ({
      beginner: tCard('difficultyBeginner'),
      intermediate: tCard('difficultyIntermediate'),
      advanced: tCard('difficultyAdvanced'),
    }[post.difficultyLevel]);

  const href = `/${locale}/${post.type}/${post.slug}`;

  return (
    <section aria-labelledby="home-spotlight" className="mb-16">
      <Link
        href={href}
        className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.06)] transition-shadow hover:shadow-[0_8px_32px_rgba(15,23,42,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
      >
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <div className="relative min-h-[220px] bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 sm:min-h-[280px] lg:min-h-[420px]">
            {post.featuredImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.featuredImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 80%, rgba(148,163,184,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(100,116,139,0.3) 0%, transparent 45%)',
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-slate-950/10" />
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                {t('spotlightEyebrow')}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
                {post.type}
              </span>
              {post.difficultyLevel && difficultyLabel ? (
                <span
                  className={`rounded border px-2 py-0.5 text-xs ${difficultyTone[post.difficultyLevel]}`}
                >
                  {difficultyLabel}
                </span>
              ) : null}
            </div>

            <h2
              id="home-spotlight"
              className="mt-5 font-serif text-3xl font-medium leading-tight tracking-tight text-slate-950 transition-colors group-hover:text-slate-700 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]"
            >
              {post.title}
            </h2>

            {post.excerpt ? (
              <p className="mt-5 line-clamp-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                {post.excerpt}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
              <span className="font-medium text-slate-800">@{post.author.username}</span>
              {post.publishedAt ? (
                <time dateTime={new Date(post.publishedAt).toISOString()}>
                  {new Date(post.publishedAt).toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              ) : null}
              {post.readingTime != null ? (
                <span>{tCard('readingMinutes', { n: post.readingTime })}</span>
              ) : null}
            </div>

            <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-slate-800">
              {t('spotlightCta')}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
