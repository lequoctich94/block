'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import { FeaturedImagePicker } from '@/components/admin/featured-image-picker';
import {
  MarkdownContentEditor,
  type MarkdownEditorHandle,
} from '@/components/admin/markdown-content-editor';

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
  /** post_kinds.slug */
  postType: string;
  postId?: string;
  locale: Language;
  slug: string;
  status: PostStatus;
  featuredImageUrl: string;
  isSpotlight: boolean;
  isHomeFeatured: boolean;
  homeFeaturedOrder: number | null;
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
  supportsChapters: boolean;
  supportsDifficulty: boolean;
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
  supportsChapters,
  supportsDifficulty,
}: AdminPostFormProps) {
  const [form, setForm] = useState<AdminPostFormInitial>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editorRefs = useRef<Record<string, MarkdownEditorHandle | null>>({});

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
      if (supportsDifficulty) {
        if (!tr.difficultyLevel) return `Difficulty level (${lang}) is required`;
      }
    }

    if (supportsChapters) {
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

      for (const editor of Object.values(editorRefs.current)) {
        editor?.syncToForm();
      }

      const viEditor = editorRefs.current['post-content-vi'];
      const enEditor = editorRefs.current['post-content-en'];

      const flushedTranslations = {
        vi: {
          ...form.translations.vi,
          content: viEditor ? viEditor.getMarkdown() : form.translations.vi.content,
        },
        en: {
          ...form.translations.en,
          content: enEditor ? enEditor.getMarkdown() : form.translations.en.content,
        },
      };

      const flushedChapters = supportsChapters
        ? chapters.map((ch, idx) => ({
            ...ch,
            translations: {
              vi: {
                ...ch.translations.vi,
                content:
                  editorRefs.current[`chapter-${idx}-vi`]?.getMarkdown() ??
                  ch.translations.vi.content,
              },
              en: {
                ...ch.translations.en,
                content:
                  editorRefs.current[`chapter-${idx}-en`]?.getMarkdown() ??
                  ch.translations.en.content,
              },
            },
          }))
        : [];

      const payload = {
        postType: form.postType,
        status: form.status,
        slug: form.slug,
        featuredImageUrl: form.featuredImageUrl.trim().length > 0 ? form.featuredImageUrl : null,
        isSpotlight: form.isSpotlight,
        isHomeFeatured: form.isHomeFeatured,
        homeFeaturedOrder: form.isHomeFeatured ? form.homeFeaturedOrder : null,
        publishedAt: form.publishedAt.trim().length > 0 ? form.publishedAt : null,
        categories: form.categories,
        tagIds: form.tagIds,
        translations: flushedTranslations,
        chapters: flushedChapters,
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
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
        <div className="mb-4">
          <h2 className="mb-2 font-serif text-2xl font-medium tracking-tight text-slate-900">
            {form.mode === 'create' ? 'New post' : 'Edit post'}
          </h2>
          <p className="text-foreground/70 text-sm">
            Type: <span className="font-mono">{postType}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Slug</label>
            <input
              value={form.slug}
              onChange={(ev) => setField('slug', ev.target.value)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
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

          <FeaturedImagePicker
            value={form.featuredImageUrl}
            onChange={(url) => setField('featuredImageUrl', url)}
            uploadAlt={form.translations.vi.title || form.translations.en.title || 'Featured image'}
            label="Featured image"
          />

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Published at (when live)
            </label>
            <input
              type="datetime-local"
              value={form.publishedAt}
              onChange={(ev) => setField('publishedAt', ev.target.value)}
              className="w-full px-3 py-2 bg-terminal-gray border border-terminal-border rounded-lg text-foreground font-mono text-sm focus:outline-none focus:border-terminal-green"
              step={60}
            />
          </div>

          <div className="flex items-start gap-3 md:col-span-2">
            <input
              id="isSpotlight"
              type="checkbox"
              checked={form.isSpotlight}
              onChange={(ev) => setField('isSpotlight', ev.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
            />
            <div>
              <label htmlFor="isSpotlight" className="block text-sm font-medium text-slate-800">
                Spotlight
              </label>
              <p className="mt-1 text-xs text-slate-600">
                Show this post as the large hero block at the very top of the homepage. Only one
                spotlight post can be active at a time.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 md:col-span-2">
            <input
              id="isHomeFeatured"
              type="checkbox"
              checked={form.isHomeFeatured}
              onChange={(ev) => {
                const checked = ev.target.checked;
                setForm((prev) => ({
                  ...prev,
                  isHomeFeatured: checked,
                  homeFeaturedOrder: checked ? prev.homeFeaturedOrder : null,
                }));
              }}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
            />
            <div className="flex-1">
              <label
                htmlFor="isHomeFeatured"
                className="block text-sm font-medium text-slate-800"
              >
                Bai viet noi bat
              </label>
              <p className="mt-1 text-xs text-slate-600">
                Show this post in the 4-item section below &quot;Xem nhieu nhat&quot; on the
                homepage.
              </p>
              {form.isHomeFeatured ? (
                <div className="mt-3">
                  <label
                    htmlFor="homeFeaturedOrder"
                    className="mb-1 block text-xs font-medium text-slate-600"
                  >
                    Display order (1–4, left to right)
                  </label>
                  <select
                    id="homeFeaturedOrder"
                    value={form.homeFeaturedOrder ?? ''}
                    onChange={(ev) => {
                      const value = ev.target.value;
                      setField('homeFeaturedOrder', value === '' ? null : Number(value));
                    }}
                    className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-slate-400 focus:outline-none"
                  >
                    <option value="">Auto (next free slot)</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-3 text-sm font-semibold text-slate-800">SEO & body copy</p>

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

                    {supportsDifficulty && (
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

                    <MarkdownContentEditor
                      ref={(handle) => {
                        editorRefs.current[`post-content-${lang}`] = handle;
                      }}
                      editorKey={`post-content-${form.postId ?? 'new'}-${lang}`}
                      label="Content (MDX / Markdown)"
                      value={tr.content}
                      onChange={(content) => updateTranslation(lang, 'content', content)}
                      uploadAlt={tr.title || `${lang} content image`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-800">Categories</p>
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
            <p className="mb-3 text-sm font-semibold text-slate-800">Tags</p>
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

        {supportsChapters && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <p className="mb-0 text-sm font-semibold text-slate-800">Chapters</p>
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
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Chapter number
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
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Chapter slug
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
                        <MarkdownContentEditor
                          ref={(handle) => {
                            editorRefs.current[`chapter-${idx}-${lang}`] = handle;
                          }}
                          editorKey={`chapter-${form.postId ?? 'new'}-${idx}-${lang}`}
                          value={translation.content}
                          onChange={(content) =>
                            updateChapterTranslation(idx, lang, 'content', content)
                          }
                          uploadAlt={translation.title || `Chapter ${idx + 1} ${lang}`}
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

