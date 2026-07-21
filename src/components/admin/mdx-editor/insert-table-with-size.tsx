'use client';

import { useState } from 'react';
import {
  ButtonWithTooltip,
  editorInTable$,
  iconComponentFor$,
  insertTable$,
  useCellValue,
  usePublisher,
} from '@mdxeditor/editor';

const MIN_SIZE = 1;
const MAX_SIZE = 10;
const DEFAULT_ROWS = 2;
const DEFAULT_COLUMNS = 2;

function clampSize(value: number): number {
  if (!Number.isFinite(value)) return MIN_SIZE;
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.floor(value)));
}

/**
 * Toolbar button that opens a dialog to choose table rows/columns,
 * then inserts via MDXEditor insertTable$.
 */
export function InsertTableWithSize() {
  const insertTable = usePublisher(insertTable$);
  const iconComponentFor = useCellValue(iconComponentFor$);
  const isDisabled = useCellValue(editorInTable$);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(String(DEFAULT_ROWS));
  const [columns, setColumns] = useState(String(DEFAULT_COLUMNS));

  const handleOpen = () => {
    if (isDisabled) return;
    setRows(String(DEFAULT_ROWS));
    setColumns(String(DEFAULT_COLUMNS));
    setOpen(true);
  };

  const handleInsert = () => {
    const nextRows = clampSize(Number.parseInt(rows, 10));
    const nextColumns = clampSize(Number.parseInt(columns, 10));
    insertTable({ rows: nextRows, columns: nextColumns });
    setOpen(false);
  };

  return (
    <>
      <ButtonWithTooltip
        title="Insert table"
        onClick={handleOpen}
        {...(isDisabled
          ? { 'aria-disabled': true, 'data-disabled': true, disabled: true }
          : {})}
      >
        {iconComponentFor('table')}
      </ButtonWithTooltip>

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="insert-table-title"
            className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-5 shadow-xl"
          >
            <h2
              id="insert-table-title"
              className="text-base font-semibold text-slate-900"
            >
              Chèn bảng
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Chọn số hàng và cột (1–{MAX_SIZE}). Sau khi chèn có thể thêm/bớt
              ngay trên bảng.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="table-rows"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Số hàng
                </label>
                <input
                  id="table-rows"
                  type="number"
                  min={MIN_SIZE}
                  max={MAX_SIZE}
                  value={rows}
                  onChange={(e) => setRows(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="table-columns"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Số cột
                </label>
                <input
                  id="table-columns"
                  type="number"
                  min={MIN_SIZE}
                  max={MAX_SIZE}
                  value={columns}
                  onChange={(e) => setColumns(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleInsert}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Chèn bảng
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
