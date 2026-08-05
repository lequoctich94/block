'use client';

import { useState } from 'react';

type CodeExampleProps = {
  code: string;
};

export function CodeExample({ code }: CodeExampleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
      <div className="flex items-center justify-between gap-3 border-b border-slate-300 bg-slate-200 px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
          Code example
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded border border-slate-400 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 m-0 bg-slate-100">
        <code className="font-mono text-sm leading-relaxed text-slate-800 whitespace-pre">
          {code}
        </code>
      </pre>
    </div>
  );
}
