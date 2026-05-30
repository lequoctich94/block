'use client';

import { useRef, useState } from 'react';
import type { MDXEditorMethods } from '@mdxeditor/editor';
import {
  MediaLibraryModal,
  type MediaLibraryItem,
} from '@/components/admin/media-library-modal';
import { ForwardRefEditor } from '@/components/admin/mdx-editor/forward-ref-editor';
import { toMarkdownImage } from '@/lib/markdown/insert-at-cursor';

interface MarkdownContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  editorKey: string;
  label?: string;
  uploadAlt?: string;
}

export function MarkdownContentEditor({
  value,
  onChange,
  editorKey,
  label,
  uploadAlt = 'Content image',
}: MarkdownContentEditorProps) {
  const editorRef = useRef<MDXEditorMethods>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handleLibraryPick = (item: MediaLibraryItem) => {
    editorRef.current?.insertMarkdown(
      toMarkdownImage(item.url, item.alt ?? uploadAlt),
    );
    setLibraryOpen(false);
  };

  return (
    <div>
      {label ? (
        <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      ) : null}

      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setLibraryOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
        >
          From media library
        </button>
        <span className="text-[11px] text-slate-500">
          Toolbar supports bold, headings, lists, links, images, and markdown source view.
        </span>
      </div>

      <ForwardRefEditor
        key={editorKey}
        ref={editorRef}
        markdown={value}
        onChange={onChange}
      />

      <MediaLibraryModal
        open={libraryOpen}
        title="Insert content image"
        uploadAlt={uploadAlt}
        onClose={() => setLibraryOpen(false)}
        onPick={handleLibraryPick}
      />
    </div>
  );
}
