'use client';

import { useMemo, useState, type FormEvent } from 'react';

type PostType = 'science' | 'fiction';
type PostStatus = 'draft' | 'published' | 'archived';
type Language = 'vi' | 'en';
type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

type AdminTranslationInput = {
  title: string;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  readingTime: number;
  difficultyLevel?: DifficultyLevel;
};

type ChapterInput = {
  id?: string;
  chapterNumber: number;
  slug: string;
  translations: {
    vi: { title: string; content: string };
    en: { title: string; content: string };
  };
};

type AdminPostFormInitial = {
  mode: 'create' | 'edit';
  postType: PostType;
  postId?: string;
  locale: Language;
  slug: string;
  status: PostStatus;
  featuredImageUrl: string;
  publishedAt: string;
  categories: string[];
  tagIds: string[];
  translations: {
    vi: AdminTranslationInput;
    en: AdminTranslationInput;
  };
  chapters?: ChapterInput[];
};

type SelectOption = { id: string; slug: string; name: string };

interface AdminPostFormProps {
  initial: AdminPostFormInitial;
  categoriesOptions: SelectOption[];
  tagsOptions: SelectOption[];
}

function normalizeDraftNumber(value: string): number {
  const n = Number(value);
  if (Number.isNaN(n) || n <= 0) return 0;
  return Math.floor(n);
}

export function AdminPostForm({
  initial,
  categoriesOptions,
  tagsOptions,
}: AdminPostFormProps) {
  const [form, setForm] = useState<AdminPostFormInitial>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoriesSet = useMemo(() => new Set(form.categories), [form.categories]);
  const tagsSet = useMemo(() => new Set(form.tagIds), [form.tagIds]);

  const postType = form.postType;
  const chapters = form.chapters ?? [];

  const setField = <K extends keyof AdminPostFormInitial>(
    key: K,
    value: AdminPostFormInitial[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleCategory = (id: string) => {
    const next = new Set(form.categories);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setField('categories', Array.from(next));
  };

  const toggleTag = (id: string) => {
    const next = new Set(form.tagIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setField('tagIds', Array.from(next));
  };

  const updateTranslation = <K extends keyof AdminTranslationInput>(
    lang: Language,
    key: K,
    value: AdminTranslationInput[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [lang]: {
          ...prev.translations[lang],
          [key]: value,
        },
      },
    }));
  };

  const updateChapter = (
    idx: number,
    patch: Partial<ChapterInput>,
  ) => {
    setForm((prev) => {
      const nextChapters = [...(prev.chapters ?? [])];
      nextChapters[idx] = { ...nextChapters[idx], ...patch };
      return { ...prev, chapters: nextChapters };
    });
  };

  const updateChapterTranslation = (
    idx: number,
    lang: Language,
    key: 'title' | 'content',
    value: string,
  ) => {
    setForm((prev) => {
      const nextChapters = [...(prev.chapters ?? [])];
      const chapter = nextChapters[idx];
      nextChapters[idx] = {
        ...chapter,
        translations: {
          ...chapter.translations,
          [lang]: {
            ...chapter.translations[lang],
            [key]: value,
          },
        },
      };
      return { ...prev, chapters: nextChapters };
    });
  };

  const addChapter = () => {
    const nextNumber =
      chapters.length > 0
        ? Math.max(...chapters.map((c) => c.chapterNumber)) + 1
        : 1;
    setForm((prev) => ({
      ...prev,
      chapters: [
        ...(prev.chapters ?? []),
        {
          chapterNumber: nextNumber,
          slug: `chapter-${nextNumber}`,
          translations: {
            vi: { title: `Chương ${nextNumber}`, content: '' },
            en: { title: `Chapter ${nextNumber}`, content: '' },
          },
        },
      ],
    }));
  };

  const removeChapter = (idx: number) => {
    setForm((prev) => {
      const nextChapters = [...(prev.chapters ?? [])];
      nextChapters.splice(idx, 1);
      return { ...prev, chapters: nextChapters };
    });
  };

  const validateBeforeSubmit = (): string | null => {
    const slug = form.slug.trim();
    if (slug.length === 0) return 'Slug is required';
    if (form.status === 'published' && form.publishedAt.trim().length === 0) {
      return 'Published date is required when status is "published"';
    }

    for (const lang of ['vi', 'en'] as Language[]) {
      const tr = form.translations[lang];
      if (tr.title.trim().length === 0) return `Title (${lang}) is required`;
      if (tr.content.trim().length === 0) return `Content (${lang}) is required`;
      if (postType === 'science') {
        if (!tr.difficultyLevel) return `Difficulty level (${lang}) is required`;
      }
    }

    if (postType === 'fiction') {
      if (!chapters || chapters.length === 0) return 'At least 1 chapter is required';
      for (const [i, ch] of chapters.entries()) {
        if (ch.slug.trim().length === 0) return `Chapter #${i + 1}: slug is required`;
        if (ch.translations.vi.title.trim().length === 0)
          return `Chapter #${i + 1}: vi title is required`;
        if (ch.translations.vi.content.trim().length === 0)
          return `Chapter #${i + 1}: vi content is required`;
        if (ch.translations.en.title.trim().length === 0)
          return `Chapter #${i + 1}: en title is required`;
        if (ch.translations.en.content.trim().length === 0)
          return `Chapter #${i + 1}: en content is required`;
      }
    }

    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateBeforeSubmit();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const language = form.locale;
      const payload = {
        postType: form.postType,
        status: form.status,
        slug: form.slug,
        featuredImageUrl: form.featuredImageUrl.trim().length > 0 ? form.featuredImageUrl : null,
        publishedAt: form.publishedAt.trim().length > 0 ? form.publishedAt : null,
        categories: form.categories,
        tagIds: form.tagIds,
        translations: form.translations,
        chapters: form.postType === 'fiction' ? chapters : [],
        languageForRedirect: language,
      };

      const res = await fetch(
        form.mode === 'create' ? '/api/admin/posts' : `/api/admin/posts/${form.postId}`,
        {
          method: form.mode === 'create' ? 'POST' : 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        },
      );

      const data: { error?: string; success?: boolean; redirectUrl?: string } =
        await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Save failed');
      }

      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      window.location.href = `/${language}/admin/posts`;
    } catch (e2) {
      const message = e2 instanceof Error ? e2.message : 'Save failed';
      setError(message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="text-red-400 text-xs font-mono bg-red-950/40 border border-red-800 rounded px-3 py-2">
          {'>'} {error}
        </div>
      )}

      <div className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-terminal-green mb-2 font-mono">
            {'>'} {form.mode === 'create' ? 'Create Post' : 'Edit Post'}
          </h2>
          <p className="text-foreground/70 text-sm">
            Type: <span className="font-mono">{postType}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-foreground/60 mb-1">
              {'>'} slug
            </label>
            <input
              value={form.slug}
              onChange={(ev) => setField('slug', ev.target.value)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-foreground/60 mb-1">
              {'>'} status
            </label>
            <select
              value={form.status}
              onChange={(ev) => setField('status', ev.target.value as PostStatus)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
              <option value="archived">archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-foreground/60 mb-1">
              {'>'} featuredImageUrl (optional)
            </label>
            <input
              value={form.featuredImageUrl}
              onChange={(ev) => setField('featuredImageUrl', ev.target.value)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-foreground/60 mb-1">
              {'>'} publishedAt (when published)
            </label>
            <input
              value={form.publishedAt}
              onChange={(ev) => setField('publishedAt', ev.target.value)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
              placeholder="2026-03-20T12:00"
            />
          </div>
        </div>

        <div className="mt-6">
          <p className="text-terminal-cyan font-mono text-sm mb-3">{'>'} SEO/Content</p>

          <div className="space-y-6">
            {(['vi', 'en'] as Language[]).map((lang) => {
              const tr = form.translations[lang];
              return (
                <div
                  key={lang}
                  className="terminal-border rounded-lg p-4 bg-terminal-gray/30"
                >
                  <h3 className="text-lg font-bold text-foreground mb-3 font-mono">
                    {lang.toUpperCase()} Translation
                  </h3>

                  <div className="space-y-3">
                    <input
                      placeholder="title"
                      value={tr.title}
                      onChange={(ev) => updateTranslation(lang, 'title', ev.target.value)}
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />
                    <input
                      placeholder="excerpt"
                      value={tr.excerpt}
                      onChange={(ev) => updateTranslation(lang, 'excerpt', ev.target.value)}
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />
                    <input
                      placeholder="metaTitle"
                      value={tr.metaTitle}
                      onChange={(ev) => updateTranslation(lang, 'metaTitle', ev.target.value)}
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />
                    <input
                      placeholder="metaDescription"
                      value={tr.metaDescription}
                      onChange={(ev) =>
                        updateTranslation(lang, 'metaDescription', ev.target.value)
                      }
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />

                    <input
                      type="number"
                      placeholder="readingTime (minutes)"
                      value={tr.readingTime}
                      onChange={(ev) =>
                        updateTranslation(
                          lang,
                          'readingTime',
                          normalizeDraftNumber(ev.target.value),
                        )
                      }
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />

                    {postType === 'science' && (
                      <select
                        value={tr.difficultyLevel ?? 'intermediate'}
                        onChange={(ev) =>
                          updateTranslation(
                            lang,
                            'difficultyLevel',
                            ev.target.value as DifficultyLevel,
                          )
                        }
                        className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                      >
                        <option value="beginner">beginner</option>
                        <option value="intermediate">intermediate</option>
                        <option value="advanced">advanced</option>
                      </select>
                    )}

                    <textarea
                      value={tr.content}
                      onChange={(ev) => updateTranslation(lang, 'content', ev.target.value)}
                      rows={10}
                      placeholder="MDX content"
                      className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-terminal-cyan font-mono text-sm mb-3">{'>'} Categories</p>
            <div className="space-y-2">
              {categoriesOptions.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={categoriesSet.has(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                  />
                  <span className="font-mono text-foreground/80">{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-terminal-purple font-mono text-sm mb-3">{'>'} Tags</p>
            <div className="space-y-2">
              {tagsOptions.map((tag) => (
                <label key={tag.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={tagsSet.has(tag.id)}
                    onChange={() => toggleTag(tag.id)}
                  />
                  <span className="font-mono text-foreground/80">
                    #{tag.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {postType === 'fiction' && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <p className="text-terminal-cyan font-mono text-sm mb-0">
                {'>'} Chapters
              </p>
              <button
                type="button"
                onClick={addChapter}
                className="px-3 py-2 rounded-lg bg-terminal-green text-background font-mono text-sm font-bold hover:bg-terminal-cyan transition-colors"
              >
                + Add chapter
              </button>
            </div>

            {chapters.length === 0 && (
              <div className="text-foreground/60 text-xs font-mono">
                No chapters yet.
              </div>
            )}

            <div className="space-y-6">
              {chapters.map((ch, idx) => (
                <div
                  key={`${ch.slug}-${idx}`}
                  className="terminal-border rounded-lg p-4 bg-terminal-gray/30"
                >
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <h3 className="text-lg font-bold text-foreground font-mono">
                      Chapter #{idx + 1}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeChapter(idx)}
                      className="px-3 py-2 rounded-lg bg-red-950/40 border border-red-800 text-red-200 font-mono text-sm hover:bg-red-950/60"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-mono text-foreground/60 mb-1">
                        {'>'} chapterNumber
                      </label>
                      <input
                        type="number"
                        value={ch.chapterNumber}
                        onChange={(ev) =>
                          updateChapter(idx, {
                            chapterNumber: Math.max(1, Math.floor(Number(ev.target.value) || 1)),
                          })
                        }
                        className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-foreground/60 mb-1">
                        {'>'} chapter slug
                      </label>
                      <input
                        value={ch.slug}
                        onChange={(ev) => updateChapter(idx, { slug: ev.target.value })}
                        className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                      />
                    </div>
                  </div>

                  {(['vi', 'en'] as Language[]).map((lang) => {
                    const translation = ch.translations[lang];
                    return (
                      <div key={lang} className="space-y-2 mb-4">
                        <div className="text-foreground/70 text-xs font-mono">
                          {lang.toUpperCase()}
                        </div>
                        <input
                          value={translation.title}
                          onChange={(ev) =>
                            updateChapterTranslation(idx, lang, 'title', ev.target.value)
                          }
                          placeholder={`Title (${lang})`}
                          className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                        />
                        <textarea
                          value={translation.content}
                          onChange={(ev) =>
                            updateChapterTranslation(
                              idx,
                              lang,
                              'content',
                              ev.target.value,
                            )
                          }
                          rows={8}
                          placeholder={`Content (${lang})`}
                          className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full px-4 py-3 bg-terminal-green text-background rounded-lg font-mono text-sm font-bold hover:bg-terminal-cyan transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}

