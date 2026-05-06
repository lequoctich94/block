'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

interface Chapter {
  id: string;
  chapterNumber: number;
  slug: string;
  title: string;
}

interface ChapterNavigationProps {
  /** URL segment, e.g. science, fiction, blog */
  kindSlug: string;
  storySlug: string;
  chapters: Chapter[];
  currentChapterNumber?: number;
}

export function ChapterNavigation({
  kindSlug,
  storySlug,
  chapters,
  currentChapterNumber,
}: ChapterNavigationProps) {
  const locale = useLocale();
  const t = useTranslations('chapterNav');

  if (chapters.length === 0) return null;

  const currentIndex = currentChapterNumber
    ? chapters.findIndex((ch) => ch.chapterNumber === currentChapterNumber)
    : -1;

  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < chapters.length - 1
      ? chapters[currentIndex + 1]
      : null;

  const navLink =
    'text-sm font-medium text-slate-700 underline-offset-4 hover:text-slate-950 hover:underline';

  const chip =
    'rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium transition-colors hover:border-slate-300';
  const chipActive = 'rounded border border-slate-800 bg-slate-900 px-2 py-1 text-xs font-medium text-white';

  return (
    <div className="mb-8 rounded-lg border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {prevChapter ? (
          <Link
            href={`/${locale}/${kindSlug}/${storySlug}/${prevChapter.slug}`}
            className={`${navLink} flex min-w-0 flex-1 items-center gap-2`}
          >
            <span className="whitespace-nowrap">{t('prev')}</span>
            <span className="truncate text-slate-500">{prevChapter.title}</span>
          </Link>
        ) : (
          <span className="text-sm text-slate-400">{t('noPrev')}</span>
        )}

        <div className="shrink-0 text-xs tabular-nums text-slate-500">
          {t('position', {
            current: currentChapterNumber ?? '—',
            total: chapters.length,
          })}
        </div>

        {nextChapter ? (
          <Link
            href={`/${locale}/${kindSlug}/${storySlug}/${nextChapter.slug}`}
            className={`${navLink} flex min-w-0 flex-1 items-center justify-end gap-2 text-right`}
          >
            <span className="truncate text-slate-500">{nextChapter.title}</span>
            <span className="whitespace-nowrap">{t('next')}</span>
          </Link>
        ) : (
          <span className="text-right text-sm text-slate-400">{t('noNext')}</span>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t('allChapters')}
        </p>
        <div className="flex flex-wrap gap-2">
          {chapters.map((chapter) => (
            <Link
              key={chapter.id}
              href={`/${locale}/${kindSlug}/${storySlug}/${chapter.slug}`}
              className={
                chapter.chapterNumber === currentChapterNumber ? chipActive : chip
              }
            >
              Ch.{chapter.chapterNumber}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
