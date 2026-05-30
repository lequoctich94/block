'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MediaLibraryItem } from '@/components/admin/media-library-modal';

type ListJson = {
  data?: MediaLibraryItem[];
  hasMore?: boolean;
  total?: number;
  error?: string;
};

export function AdminMediaPage() {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchPage = useCallback(async (offset: number, append: boolean) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/media?limit=48&offset=${offset}`, {
        credentials: 'include',
      });
      const json = (await res.json()) as ListJson;
      if (!res.ok) throw new Error(json.error ?? 'Failed to load');
      const page = json.data ?? [];
      setTotal(typeof json.total === 'number' ? json.total : 0);
      setHasMore(Boolean(json.hasMore));
      setNextOffset(offset + page.length);
      setItems((prev) => (append ? [...prev, ...page] : page));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPage(0, false);
  }, [fetchPage]);

  const remove = async (id: string) => {
    if (!window.confirm('Delete this file from storage? Only works if nothing references it.')) {
      return;
    }
    setDeletingId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? 'Delete failed');
      }
      setItems((prev) => prev.filter((x) => x.id !== id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt', file.name);
    setUploading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const json = (await res.json()) as { error?: string; data?: MediaLibraryItem };
      if (!res.ok || !json.data) {
        throw new Error(json.error ?? 'Upload failed');
      }
      setItems((prev) => [json.data!, ...prev]);
      setTotal((t) => t + 1);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-sans text-2xl font-semibold text-slate-900">Media library</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            All uploaded images in one place. Reuse them when editing posts via &quot;Pick from
            library&quot; — upload once, reference many times. Deletion is blocked while any
            content still uses the file.
          </p>
        </div>
        <label className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800">
          {uploading ? 'Uploading…' : 'Upload image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            disabled={uploading}
            onChange={(ev) => {
              const file = ev.target.files?.[0];
              ev.target.value = '';
              if (file) void handleUpload(file);
            }}
          />
        </label>
      </header>

      {message ? (
        <div className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {message}
        </div>
      ) : null}

      {loading && items.length === 0 ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">No media yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.alt || ''}
                className="aspect-square w-full object-cover"
              />
              <div className="space-y-1 p-2">
                <p className="truncate font-mono text-[10px] text-slate-500">{item.id}</p>
                <button
                  type="button"
                  className="w-full rounded border border-red-200 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
                  disabled={deletingId === item.id}
                  onClick={() => void remove(item.id)}
                >
                  {deletingId === item.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hasMore ? (
        <button
          type="button"
          className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          disabled={loading}
          onClick={() => void fetchPage(nextOffset, true)}
        >
          {loading ? 'Loading…' : 'Load more'}
        </button>
      ) : null}
    </div>
  );
}
