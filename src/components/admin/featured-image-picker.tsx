'use client';

import { useState } from 'react';
import {
  MediaLibraryModal,
  type MediaLibraryItem,
} from '@/components/admin/media-library-modal';

interface FeaturedImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  uploadAlt?: string;
  label?: string;
}

export function FeaturedImagePicker({
  value,
  onChange,
  uploadAlt = 'Featured image',
  label = 'Featured image',
}: FeaturedImagePickerProps) {
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handlePick = (item: MediaLibraryItem) => {
    onChange(item.url);
  };

  return (
    <div className="md:col-span-2">
      <label className="mb-2 block text-xs font-medium text-slate-600">{label}</label>

      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-slate-50/80 p-4 sm:flex-row">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:w-48">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 text-slate-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-8 w-8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                />
              </svg>
              <span className="text-xs">No image selected</span>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              Pick from library
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Remove
              </button>
            ) : null}
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            Choose an image from the media library or upload a new one. Used on post cards,
            spotlight, and social previews.
          </p>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Or paste URL
            </label>
            <input
              value={value}
              onChange={(ev) => onChange(ev.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <MediaLibraryModal
        open={libraryOpen}
        title="Choose featured image"
        uploadAlt={uploadAlt}
        onClose={() => setLibraryOpen(false)}
        onPick={handlePick}
      />
    </div>
  );
}
