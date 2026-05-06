'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface AdminPostDeleteButtonProps {
  locale: 'vi' | 'en';
  postId: string;
  postSlug: string;
  /** post_kinds.slug */
  postType: string;
}

export function AdminPostDeleteButton({
  locale,
  postId,
  postSlug,
  postType,
}: AdminPostDeleteButtonProps) {
  const t = useTranslations('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      t('posts.confirmDelete', { type: postType, slug: postSlug }),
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
        className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? t('posts.deleting') : t('posts.delete')}
      </button>
      {error && <div className="mt-2 text-xs text-red-700">{error}</div>}
    </div>
  );
}
