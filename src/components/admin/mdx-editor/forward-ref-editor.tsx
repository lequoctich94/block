'use client';

import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import type { MDXEditorMethods, MDXEditorProps } from '@mdxeditor/editor';

const Editor = dynamic(() => import('@/components/admin/mdx-editor/initialized-mdx-editor'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500">
      Loading editor…
    </div>
  ),
});

export const ForwardRefEditor = forwardRef<MDXEditorMethods, MDXEditorProps>(
  function ForwardRefEditor(props, ref) {
    return <Editor {...props} ref={ref} />;
  },
);

ForwardRefEditor.displayName = 'ForwardRefEditor';
