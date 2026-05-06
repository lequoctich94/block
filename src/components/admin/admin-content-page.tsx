'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

type CategoryRow = {
  id: string;
  slug: string;
  type: string;
  translations: {
    vi?: { name: string; description: string | null };
    en?: { name: string; description: string | null };
  };
};

type TagRow = {
  id: string;
  slug: string;
  translations: {
    vi?: { name: string };
    en?: { name: string };
  };
};

type Tab = 'categories' | 'tags';

interface AdminContentPageProps {
  locale: string;
}

type KindOpt = {
  slug: string;
  labelVi: string;
  labelEn: string;
};

export function AdminContentPage({ locale }: AdminContentPageProps) {
  const [tab, setTab] = useState<Tab>('categories');
  const [kinds, setKinds] = useState<KindOpt[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [tags, setTags] = useState<TagRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [catForm, setCatForm] = useState({
    id: '' as string | null,
    slug: '',
    type: 'science',
    viName: '',
    viDesc: '',
    enName: '',
    enDesc: '',
  });
  const [tagForm, setTagForm] = useState({
    id: '' as string | null,
    slug: '',
    viName: '',
    enName: '',
  });

  const loadKinds = useCallback(async () => {
    const res = await fetch('/api/admin/post-kinds', { credentials: 'include' });
    const json = (await res.json()) as { data?: KindOpt[]; error?: string };
    if (!res.ok) throw new Error(json.error ?? 'Failed to load kinds');
    setKinds(json.data ?? []);
    return json.data ?? [];
  }, []);

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/admin/categories', { credentials: 'include' });
    const json = (await res.json()) as { data?: CategoryRow[]; error?: string };
    if (!res.ok) throw new Error(json.error ?? 'Failed to load categories');
    setCategories(json.data ?? []);
  }, []);

  const loadTags = useCallback(async () => {
    const res = await fetch('/api/admin/tags', { credentials: 'include' });
    const json = (await res.json()) as { data?: TagRow[]; error?: string };
    if (!res.ok) throw new Error(json.error ?? 'Failed to load tags');
    setTags(json.data ?? []);
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      await Promise.all([loadKinds(), loadCategories(), loadTags()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  }, [loadKinds, loadCategories, loadTags]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const resetCatForm = () => {
    setCatForm({
      id: null,
      slug: '',
      type: 'science',
      viName: '',
      viDesc: '',
      enName: '',
      enDesc: '',
    });
  };

  const resetTagForm = () => {
    setTagForm({ id: null, slug: '', viName: '', enName: '' });
  };

  const editCategory = (c: CategoryRow) => {
    setCatForm({
      id: c.id,
      slug: c.slug,
      type: c.type,
      viName: c.translations.vi?.name ?? '',
      viDesc: c.translations.vi?.description ?? '',
      enName: c.translations.en?.name ?? '',
      enDesc: c.translations.en?.description ?? '',
    });
  };

  const editTag = (t: TagRow) => {
    setTagForm({
      id: t.id,
      slug: t.slug,
      viName: t.translations.vi?.name ?? '',
      enName: t.translations.en?.name ?? '',
    });
  };

  const saveCategory = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const body = {
      slug: catForm.slug.trim(),
      type: catForm.type,
      translations: {
        vi: { name: catForm.viName.trim(), description: catForm.viDesc.trim() },
        en: { name: catForm.enName.trim(), description: catForm.enDesc.trim() },
      },
    };
    try {
      if (catForm.id) {
        const res = await fetch(`/api/admin/categories/${catForm.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(body),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Update failed');
      } else {
        const res = await fetch('/api/admin/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(body),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Create failed');
      }
      resetCatForm();
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const deleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category? Posts will lose this category link.')) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');
      if (catForm.id === id) resetCatForm();
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const saveTag = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const body = {
      slug: tagForm.slug.trim(),
      translations: {
        vi: { name: tagForm.viName.trim() },
        en: { name: tagForm.enName.trim() },
      },
    };
    try {
      if (tagForm.id) {
        const res = await fetch(`/api/admin/tags/${tagForm.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(body),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Update failed');
      } else {
        const res = await fetch('/api/admin/tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(body),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Create failed');
      }
      resetTagForm();
      await loadTags();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const deleteTag = async (id: string) => {
    if (!window.confirm('Delete this tag? Posts will lose this tag link.')) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/tags/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');
      if (tagForm.id === id) resetTagForm();
      await loadTags();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Administration
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-900">
            Taxonomy
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            Categories sit under a publication kind; tags are shared. Every row stores both
            Vietnamese and English translations in the API.
          </p>
        </header>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-3 py-1.5 rounded-lg font-mono text-sm border ${
              tab === 'categories'
                ? 'bg-terminal-green text-background border-terminal-green'
                : 'border-terminal-border bg-terminal-gray/30'
            }`}
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => setTab('tags')}
            className={`px-3 py-1.5 rounded-lg font-mono text-sm border ${
              tab === 'tags'
                ? 'bg-terminal-cyan text-background border-terminal-cyan'
                : 'border-terminal-border bg-terminal-gray/30'
            }`}
          >
            Tags
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-foreground/60 font-mono text-sm">Loading...</p>
      ) : tab === 'categories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20">
            <h2 className="text-lg font-bold text-terminal-green mb-3 font-mono">
              {catForm.id ? 'Edit category' : 'New category'}
            </h2>
            <form onSubmit={saveCategory} className="space-y-3">
              <input
                placeholder="slug (unique)"
                value={catForm.slug}
                onChange={(ev) => setCatForm((s) => ({ ...s, slug: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <select
                value={catForm.type}
                onChange={(ev) =>
                  setCatForm((s) => ({ ...s, type: ev.target.value }))
                }
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              >
                {kinds.map((k) => (
                  <option key={k.slug} value={k.slug}>
                    {locale === 'vi' ? k.labelVi : k.labelEn} ({k.slug})
                  </option>
                ))}
              </select>
              <p className="text-xs font-mono text-foreground/60">VI</p>
              <input
                placeholder="name (vi)"
                value={catForm.viName}
                onChange={(ev) => setCatForm((s) => ({ ...s, viName: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <textarea
                placeholder="description (vi)"
                value={catForm.viDesc}
                onChange={(ev) => setCatForm((s) => ({ ...s, viDesc: ev.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <p className="text-xs font-mono text-foreground/60">EN</p>
              <input
                placeholder="name (en)"
                value={catForm.enName}
                onChange={(ev) => setCatForm((s) => ({ ...s, enName: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <textarea
                placeholder="description (en)"
                value={catForm.enDesc}
                onChange={(ev) => setCatForm((s) => ({ ...s, enDesc: ev.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-terminal-green text-background rounded-lg font-mono text-sm font-bold"
                >
                  Save
                </button>
                {catForm.id && (
                  <button
                    type="button"
                    onClick={resetCatForm}
                    className="px-4 py-2 border border-terminal-border rounded-lg font-mono text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20 overflow-x-auto">
            <h2 className="text-lg font-bold text-terminal-cyan mb-3 font-mono">List</h2>
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="text-left border-b border-terminal-border">
                  <th className="py-2 pr-2">slug</th>
                  <th className="py-2 pr-2">type</th>
                  <th className="py-2 pr-2">vi</th>
                  <th className="py-2 pr-2">en</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id} className="border-b border-terminal-border/60">
                    <td className="py-2 pr-2">{c.slug}</td>
                    <td className="py-2 pr-2">{c.type}</td>
                    <td className="py-2 pr-2 max-w-[120px] truncate">
                      {c.translations.vi?.name ?? '—'}
                    </td>
                    <td className="py-2 pr-2 max-w-[120px] truncate">
                      {c.translations.en?.name ?? '—'}
                    </td>
                    <td className="py-2 flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => editCategory(c)}
                        className="text-terminal-green hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCategory(c.id)}
                        className="text-red-600 hover:underline"
                      >
                        Del
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20">
            <h2 className="text-lg font-bold text-terminal-cyan mb-3 font-mono">
              {tagForm.id ? 'Edit tag' : 'New tag'}
            </h2>
            <form onSubmit={saveTag} className="space-y-3">
              <input
                placeholder="slug (unique)"
                value={tagForm.slug}
                onChange={(ev) => setTagForm((s) => ({ ...s, slug: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <input
                placeholder="name (vi)"
                value={tagForm.viName}
                onChange={(ev) => setTagForm((s) => ({ ...s, viName: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <input
                placeholder="name (en)"
                value={tagForm.enName}
                onChange={(ev) => setTagForm((s) => ({ ...s, enName: ev.target.value }))}
                className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-terminal-cyan text-background rounded-lg font-mono text-sm font-bold"
                >
                  Save
                </button>
                {tagForm.id && (
                  <button
                    type="button"
                    onClick={resetTagForm}
                    className="px-4 py-2 border border-terminal-border rounded-lg font-mono text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20 overflow-x-auto">
            <h2 className="text-lg font-bold text-terminal-green mb-3 font-mono">List</h2>
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="text-left border-b border-terminal-border">
                  <th className="py-2 pr-2">slug</th>
                  <th className="py-2 pr-2">vi</th>
                  <th className="py-2 pr-2">en</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {tags.map((t) => (
                  <tr key={t.id} className="border-b border-terminal-border/60">
                    <td className="py-2 pr-2">{t.slug}</td>
                    <td className="py-2 pr-2">{t.translations.vi?.name ?? '—'}</td>
                    <td className="py-2 pr-2">{t.translations.en?.name ?? '—'}</td>
                    <td className="py-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => editTag(t)}
                        className="text-terminal-cyan hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTag(t.id)}
                        className="text-red-600 hover:underline"
                      >
                        Del
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500">
        You are browsing the admin in{' '}
        <span className="font-medium text-slate-700">
          {locale === 'vi' ? 'Vietnamese' : locale === 'en' ? 'English' : locale}
        </span>
        ; category and tag forms still save both languages.
      </p>
    </div>
  );
}
