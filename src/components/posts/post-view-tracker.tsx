'use client';

import { useEffect, useRef } from 'react';

type PostViewTrackerProps = {
  slug: string;
};

export function PostViewTracker({ slug }: PostViewTrackerProps) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current || !slug) return;
    trackedRef.current = true;

    void fetch(`/api/posts/${encodeURIComponent(slug)}/view`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => {
      trackedRef.current = false;
    });
  }, [slug]);

  return null;
}
