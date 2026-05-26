'use client';

import { useCallback, useEffect, useState } from 'react';

export type MediaLibraryItem = {
  id: string;
  url: string;
  alt: string | null;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
};

type ListJson = {
  data?: MediaLibraryItem[];
  hasMore?: boolean;
  total?: number;
  error?: string;
};

type MediaLibraryModalProps = {
  open: boolean;
  title?: string;
  /** Alt text sent with upload-from-modal */
  uploadAlt?: string;
  onClose: () => void;
  onPick: (item: MediaLibraryItem) => void;
};

export function MediaLibraryModal({
  open,
  title = 'Media library',
  uploadAlt = 'image',
  onClose,
  onPick,
}: MediaLibraryModalProps) {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (offset: number, append: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/media?limit=36&offset=${offset}`, {
        credentials: 'include',
      });
      const json = (await res.json()) as ListJson;
      if (!res.ok) {
        throw new Error(json.error ?? 'Failed to load media');
      }
      const page = json.data ?? [];
      setTotal(typeof json.total === 'number' ? json.total : 0);
      setHasMore(Boolean(json.hasMore));
      setNextOffset(offset + page.length);
      setItems((prev) => (append ? [...prev, ...page] : page));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setItems([]);
    setNextOffset(0);
    setHasMore(false);
    void fetchPage(0, false);
  }, [open, fetchPage]);

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt', uploadAlt);
    setUploading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const json = (await res.json()) as {
        error?: string;
        data?: MediaLibraryItem;
      };
      if (!res.ok || !json.data) {
        throw new Error(json.error ?? 'Upload failed');
      }
      onPick(json.data);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-library-title"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 id="media-library-title" className="text-sm font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-2">
          <label className="cursor-pointer rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
            {uploading ? 'Uploading…' : 'Upload new'}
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
          {total > 0 ? (
            <span className="text-xs text-slate-500">
              {items.length} / {total} shown
            </span>
          ) : null}
        </div>

        {error ? (
          <div className="mx-4 mt-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {loading && items.length === 0 ? (
            <p className="text-center text-sm text-slate-500">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-center text-sm text-slate-500">No images yet. Upload one above.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="group w-full overflow-hidden rounded border border-slate-200 bg-slate-50 text-left transition hover:border-slate-400 hover:shadow"
                    onClick={() => {
                      onPick(item);
                      onClose();
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.alt || ''}
                      className="aspect-square w-full object-cover"
                    />
                    <span className="block truncate px-1 py-0.5 font-mono text-[10px] text-slate-500">
                      {item.id.slice(0, 8)}…
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasMore ? (
          <div className="border-t border-slate-100 px-4 py-3">
            <button
              type="button"
              className="w-full rounded border border-slate-300 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              disabled={loading}
              onClick={() => void fetchPage(nextOffset, true)}
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
