'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';

interface Chapter {
  id: string;
  chapterNumber: number;
  slug: string;
  title: string;
}

interface ChapterNavigationProps {
  storySlug: string;
  chapters: Chapter[];
  currentChapterNumber?: number;
}

export function ChapterNavigation({
  storySlug,
  chapters,
  currentChapterNumber,
}: ChapterNavigationProps) {
  const locale = useLocale();

  if (chapters.length === 0) return null;

  const currentIndex = currentChapterNumber
    ? chapters.findIndex((ch) => ch.chapterNumber === currentChapterNumber)
    : -1;

  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < chapters.length - 1
      ? chapters[currentIndex + 1]
      : null;

  return (
    <div className="terminal-border rounded-lg p-4 bg-terminal-gray/30 mb-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Previous Chapter */}
        {prevChapter ? (
          <Link
            href={`/${locale}/fiction/${storySlug}/${prevChapter.slug}`}
            className="flex items-center gap-2 text-terminal-green hover:text-terminal-cyan transition-colors font-mono text-sm"
          >
            <span>{'<'} Prev</span>
            <span className="text-foreground/70">{prevChapter.title}</span>
          </Link>
        ) : (
          <span className="text-foreground/40 font-mono text-sm">
            {'<'} No previous chapter
          </span>
        )}

        {/* Chapter List */}
        <div className="flex items-center gap-2">
          <span className="text-foreground/60 font-mono text-xs">
            Chapter {currentChapterNumber || '?'} / {chapters.length}
          </span>
        </div>

        {/* Next Chapter */}
        {nextChapter ? (
          <Link
            href={`/${locale}/fiction/${storySlug}/${nextChapter.slug}`}
            className="flex items-center gap-2 text-terminal-green hover:text-terminal-cyan transition-colors font-mono text-sm"
          >
            <span className="text-foreground/70">{nextChapter.title}</span>
            <span>Next {'>'}</span>
          </Link>
        ) : (
          <span className="text-foreground/40 font-mono text-sm">
            No next chapter {'>'}
          </span>
        )}
      </div>

      {/* All Chapters List */}
      <div className="mt-4 pt-4 border-t border-terminal-border">
        <p className="text-foreground/60 font-mono text-xs mb-2">
          {'>'} All Chapters:
        </p>
        <div className="flex flex-wrap gap-2">
          {chapters.map((chapter) => (
            <Link
              key={chapter.id}
              href={`/${locale}/fiction/${storySlug}/${chapter.slug}`}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                chapter.chapterNumber === currentChapterNumber
                  ? 'bg-terminal-green text-background'
                  : 'bg-terminal-gray border border-terminal-border text-foreground/70 hover:text-terminal-cyan'
              }`}
            >
              Ch.{chapter.chapterNumber}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
