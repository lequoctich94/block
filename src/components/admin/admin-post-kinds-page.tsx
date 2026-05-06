'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

type KindRow = {
  slug: string;
  labelVi: string;
  labelEn: string;
  supportsChapters: boolean;
  supportsDifficulty: boolean;
  sortOrder: number;
  isActive: boolean;
};

interface AdminPostKindsPageProps {
  locale: string;
}

export function AdminPostKindsPage({ locale }: AdminPostKindsPageProps) {
  const [rows, setRows] = useState<KindRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    slug: '',
    labelVi: '',
    labelEn: '',
    supportsChapters: false,
    supportsDifficulty: false,
    sortOrder: 100,
    isActive: true,
    editingSlug: '' as string | null,
  });

  const refresh = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/post-kinds', { credentials: 'include' });
      const json = (await res.json()) as { data?: KindRow[]; error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Load failed');
      setRows(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const resetForm = () => {
    setForm({
      slug: '',
      labelVi: '',
      labelEn: '',
      supportsChapters: false,
      supportsDifficulty: false,
      sortOrder: 100,
      isActive: true,
      editingSlug: null,
    });
  };

  const startEdit = (r: KindRow) => {
    setForm({
      slug: r.slug,
      labelVi: r.labelVi,
      labelEn: r.labelEn,
      supportsChapters: r.supportsChapters,
      supportsDifficulty: r.supportsDifficulty,
      sortOrder: r.sortOrder,
      isActive: r.isActive,
      editingSlug: r.slug,
    });
  };

  const saveKind = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (!form.slug.trim()) {
        setError('Slug is required');
        return;
      }
      const body = {
        labelVi: form.labelVi.trim(),
        labelEn: form.labelEn.trim(),
        supportsChapters: form.supportsChapters,
        supportsDifficulty: form.supportsDifficulty,
        sortOrder: form.sortOrder,
        isActive: form.isActive,
      };

      if (form.editingSlug) {
        const res = await fetch(
          `/api/admin/post-kinds/${encodeURIComponent(form.editingSlug)}`,
          {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          },
        );
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Update failed');
      } else {
        const res = await fetch('/api/admin/post-kinds', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: form.slug.trim().toLowerCase(),
            ...body,
          }),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Create failed');
      }

      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const deleteKind = async (slug: string) => {
    if (!window.confirm(`Delete kind "${slug}"? Only allowed if unused.`))
      return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/post-kinds/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');
      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Administration
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-900">
          Publication kinds
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Map each kind to a URL segment, set Vietnamese and English labels, and choose whether
          posts support chapters or difficulty. These drive public routes and the post editor.
        </p>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20">
          <h2 className="text-lg font-bold text-terminal-green mb-3 font-mono">
            {form.editingSlug ? `Edit "${form.editingSlug}"` : 'New kind'}
          </h2>
          <form onSubmit={saveKind} className="space-y-3">
            <input
              placeholder="Slug (URL segment, lowercase)"
              value={form.slug}
              disabled={Boolean(form.editingSlug)}
              onChange={(ev) =>
                setForm((s) => ({ ...s, slug: ev.target.value.toLowerCase() }))
              }
              className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm disabled:opacity-50"
            />
            <input
              placeholder="Label (Vietnamese)"
              value={form.labelVi}
              onChange={(ev) => setForm((s) => ({ ...s, labelVi: ev.target.value }))}
              className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
            />
            <input
              placeholder="Label (English)"
              value={form.labelEn}
              onChange={(ev) => setForm((s) => ({ ...s, labelEn: ev.target.value }))}
              className="w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
            />
            <label className="flex items-center gap-2 font-mono text-sm">
              <input
                type="checkbox"
                checked={form.supportsChapters}
                onChange={(ev) =>
                  setForm((s) => ({ ...s, supportsChapters: ev.target.checked }))
                }
              />
              Supports chapters (like fiction)
            </label>
            <label className="flex items-center gap-2 font-mono text-sm">
              <input
                type="checkbox"
                checked={form.supportsDifficulty}
                onChange={(ev) =>
                  setForm((s) => ({
                    ...s,
                    supportsDifficulty: ev.target.checked,
                  }))
                }
              />
              Supports difficulty level (like science posts)
            </label>
            <label className="flex items-center gap-2 font-mono text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(ev) =>
                  setForm((s) => ({ ...s, isActive: ev.target.checked }))
                }
              />
              Active
            </label>
            <label className="block font-mono text-xs text-foreground/60">
              Sort order (lower first)
              <input
                type="number"
                value={form.sortOrder}
                onChange={(ev) =>
                  setForm((s) => ({
                    ...s,
                    sortOrder: Math.floor(Number(ev.target.value) || 0),
                  }))
                }
                className="mt-1 w-full px-3 py-2 border border-terminal-border rounded-lg font-mono text-sm"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-terminal-green text-background rounded-lg font-mono text-sm font-bold"
              >
                Save
              </button>
              {form.editingSlug && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-terminal-border rounded-lg font-mono text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="terminal-border rounded-lg p-4 bg-terminal-gray/20 overflow-x-auto">
          <h2 className="text-lg font-bold text-terminal-cyan mb-3 font-mono">Kinds</h2>
          {loading ? (
            <p className="font-mono text-sm text-foreground/60">Loading...</p>
          ) : (
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="text-left border-b border-terminal-border">
                  <th className="py-2 pr-2">Slug</th>
                  <th className="py-2 pr-2">Label (VI)</th>
                  <th className="py-2 pr-2">Chapters</th>
                  <th className="py-2 pr-2">Difficulty</th>
                  <th className="py-2 pr-2">Active</th>
                  <th className="py-2 pr-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.slug} className="border-b border-terminal-border/60">
                    <td className="py-2 pr-2">{r.slug}</td>
                    <td className="py-2 pr-2 max-w-[140px] truncate">{r.labelVi}</td>
                    <td className="py-2 pr-2">{r.supportsChapters ? '✓' : '—'}</td>
                    <td className="py-2 pr-2">{r.supportsDifficulty ? '✓' : '—'}</td>
                    <td className="py-2 pr-2">{r.isActive ? '✓' : '✗'}</td>
                    <td className="py-2 flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => startEdit(r)}
                        className="text-terminal-green hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteKind(r.slug)}
                        className="text-red-600 hover:underline"
                      >
                        Del
                      </button>
                      <a
                        href={`/${locale}/admin/posts/new?type=${encodeURIComponent(r.slug)}`}
                        className="text-terminal-cyan hover:underline"
                      >
                        New post
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <p className="text-xs text-foreground/50 font-mono">
        Slug collision with routes like /admin cannot be saved.
      </p>
    </div>
  );
}
