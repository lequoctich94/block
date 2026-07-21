'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { MDXEditorMethods } from '@mdxeditor/editor';
import {
  MediaLibraryModal,
  type MediaLibraryItem,
} from '@/components/admin/media-library-modal';
import { ForwardRefEditor } from '@/components/admin/mdx-editor/forward-ref-editor';
import { toMarkdownImage } from '@/lib/markdown/insert-at-cursor';

export type MarkdownEditorHandle = {
  getMarkdown: () => string;
  syncToForm: () => void;
};

interface MarkdownContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  editorKey: string;
  label?: string;
  uploadAlt?: string;
}

export const MarkdownContentEditor = forwardRef<
  MarkdownEditorHandle,
  MarkdownContentEditorProps
>(function MarkdownContentEditor(
  { value, onChange, editorKey, label, uploadAlt = 'Content image' },
  ref,
) {
  const editorRef = useRef<MDXEditorMethods>(null);
  const latestMarkdownRef = useRef(value);
  const [editorMarkdown, setEditorMarkdown] = useState(value);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const loadedEditorKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (loadedEditorKeyRef.current === editorKey) {
      return;
    }
    loadedEditorKeyRef.current = editorKey;
    latestMarkdownRef.current = value;
    setEditorMarkdown(value);
  }, [editorKey, value]);

  const readEditorMarkdown = useCallback((): string => {
    const fromEditor = editorRef.current?.getMarkdown();
    if (typeof fromEditor === 'string') {
      latestMarkdownRef.current = fromEditor;
      return fromEditor;
    }
    return latestMarkdownRef.current;
  }, []);

  const syncToForm = useCallback(() => {
    const md = readEditorMarkdown();
    latestMarkdownRef.current = md;
    setEditorMarkdown(md);
    onChange(md);
  }, [readEditorMarkdown, onChange]);

  useImperativeHandle(
    ref,
    () => ({
      getMarkdown: readEditorMarkdown,
      syncToForm,
    }),
    [readEditorMarkdown, syncToForm],
  );

  const handleEditorChange = (markdown: string) => {
    latestMarkdownRef.current = markdown;
    setEditorMarkdown(markdown);
    onChange(markdown);
  };

  const handleLibraryPick = (item: MediaLibraryItem) => {
    editorRef.current?.insertMarkdown(
      toMarkdownImage(item.url, item.alt ?? uploadAlt),
    );
    setLibraryOpen(false);
    window.setTimeout(() => syncToForm(), 80);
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
          Click ảnh rồi kéo góc để đổi kích thước — Save bài viết sẽ lưu{' '}
          <code className="rounded bg-slate-100 px-1">&lt;img width height&gt;</code>.
        </span>
      </div>

      <ForwardRefEditor
        key={editorKey}
        ref={editorRef}
        markdown={editorMarkdown}
        onChange={handleEditorChange}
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
});

MarkdownContentEditor.displayName = 'MarkdownContentEditor';
