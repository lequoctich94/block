type MdxImageProps = {
  src?: string;
  alt?: string;
  title?: string;
  width?: string | number;
  height?: string | number;
};

function parseDimension(value: string | number | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = typeof value === 'number' ? value : Number.parseInt(String(value), 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/**
 * Renders images with optional width/height. If only width is set, height stays auto (no distortion).
 */
export function MdxImage({ src, alt, title, width, height }: MdxImageProps) {
  if (!src || typeof src !== 'string') return null;

  const w = parseDimension(width);
  const h = parseDimension(height);
  const hasExplicitWidth = w !== undefined;
  const hasExplicitHeight = h !== undefined;

  const caption =
    typeof alt === 'string' && alt.length > 0 && alt !== 'image' ? alt : null;

  return (
    <figure className="my-8 max-w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={typeof alt === 'string' ? alt : ''}
        title={typeof title === 'string' ? title : undefined}
        width={w}
        height={hasExplicitHeight ? h : undefined}
        className={
          hasExplicitWidth || hasExplicitHeight
            ? 'max-w-full rounded-lg border border-slate-200 shadow-sm'
            : 'w-full rounded-lg border border-slate-200 shadow-sm'
        }
        style={
          hasExplicitWidth || hasExplicitHeight
            ? {
                ...(hasExplicitWidth ? { width: w, maxWidth: '100%' } : {}),
                ...(hasExplicitHeight
                  ? { height: h }
                  : hasExplicitWidth
                    ? { height: 'auto' }
                    : {}),
              }
            : undefined
        }
        loading="lazy"
      />
      {caption ? (
        <figcaption className="mt-2 text-center text-sm text-slate-500">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
