'use client';

type EditPostErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

function formatDbHint(message: string): string | null {
  const lower = message.toLowerCase();
  if (lower.includes('does not exist') || lower.includes('column')) {
    return 'Schema database chưa khớp code. Chạy: npm run db:push (sau khi DATABASE_URL trong .env đúng).';
  }
  if (lower.includes('too many clients')) {
    return 'PostgreSQL đầy kết nối. Tắt/bật lại container DB, dừng `npm run dev` rồi chạy lại một instance.';
  }
  if (lower.includes('connect') || lower.includes('econnrefused')) {
    return 'Không kết nối được PostgreSQL. Kiểm tra Docker/DB đang chạy và DATABASE_URL.';
  }
  return null;
}

export default function EditPostError({ error, reset }: EditPostErrorProps) {
  const cause =
    error.cause instanceof Error ? error.cause.message : undefined;
  const hint = formatDbHint(cause ?? error.message);

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
      <h2 className="text-lg font-semibold">Không tải được bài viết</h2>
      <p className="mt-2 break-words">{error.message}</p>
      {cause ? (
        <p className="mt-2 break-words text-xs text-red-800">
          Chi tiết: {cause}
        </p>
      ) : null}
      {hint ? <p className="mt-3 font-medium">{hint}</p> : null}
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg bg-red-800 px-4 py-2 text-white hover:bg-red-900"
      >
        Thử lại
      </button>
    </div>
  );
}
