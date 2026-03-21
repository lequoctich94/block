'use client';

import { useState } from 'react';

interface AdminPostDeleteButtonProps {
  locale: 'vi' | 'en';
  postId: string;
  postSlug: string;
  postType: 'science' | 'fiction';
}

export function AdminPostDeleteButton({
  locale,
  postId,
  postSlug,
  postType,
}: AdminPostDeleteButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete ${postType} "${postSlug}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        const data: { error?: string } = await res.json();
        throw new Error(data.error ?? 'Failed to delete');
      }

      // After delete, just go back to list.
      window.location.href = `/${locale}/admin/posts`;
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Failed to delete. Please try again.';
      setError(message);
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={handleDelete}
        className="px-3 py-2 rounded-lg bg-red-950/40 border border-red-800 text-red-200 font-mono text-sm hover:bg-red-950/60 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Deleting...' : 'Delete'}
      </button>
      {error && (
        <div className="mt-2 text-red-400 text-xs font-mono">{error}</div>
      )}
    </div>
  );
}

