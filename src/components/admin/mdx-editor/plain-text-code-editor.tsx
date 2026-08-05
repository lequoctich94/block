'use client';

import type { CodeBlockEditorDescriptor } from '@mdxeditor/editor';
import { useCodeBlockEditorContext } from '@mdxeditor/editor';

function PlainTextCodeBlockEditor({ code }: { code: string }) {
  const { setCode } = useCodeBlockEditorContext();

  return (
    <div
      className="my-2 overflow-hidden rounded-lg border border-slate-300 bg-slate-100"
      onKeyDown={(e) => e.nativeEvent.stopImmediatePropagation()}
    >
      <div className="border-b border-slate-300 bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700">
        Code example
      </div>
      <textarea
        defaultValue={code}
        onChange={(e) => setCode(e.target.value)}
        rows={8}
        spellCheck={false}
        className="block w-full resize-y border-0 bg-slate-100 px-3 py-2 font-mono text-sm text-slate-800 outline-none focus:ring-0"
        placeholder="Paste or type code here…"
      />
    </div>
  );
}

export const plainTextCodeEditorDescriptor: CodeBlockEditorDescriptor = {
  match: () => true,
  priority: 0,
  Editor: PlainTextCodeBlockEditor,
};
