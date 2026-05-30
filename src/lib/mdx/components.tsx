import type { MDXComponents } from 'mdx/types';

/** Not a React hook — merges default MDX elements with overrides. */
export function getMdxComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-terminal-green mt-10 mb-6 font-mono">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-bold text-terminal-green mt-8 mb-4 font-mono">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-bold text-terminal-cyan mt-6 mb-3 font-mono">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-lg font-bold text-terminal-cyan mt-4 mb-2 font-mono">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="mb-4 text-foreground/90 leading-relaxed">{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside mb-4 space-y-2 text-foreground/90 ml-4">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside mb-4 space-y-2 text-foreground/90 ml-4">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="text-foreground/90">{children}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-terminal-green pl-4 py-2 my-4 bg-terminal-gray/30 italic text-foreground/80">
        {children}
      </blockquote>
    ),
    code: ({ children, className }) => {
      const isInline = !className;
      if (isInline) {
        return (
          <code className="bg-terminal-gray px-1.5 py-0.5 rounded font-mono text-sm text-terminal-green">
            {children}
          </code>
        );
      }
      // Code blocks are already processed with syntax highlighting
      return <code className={className}>{children}</code>;
    },
    pre: ({ children }) => {
      // Pre tag wraps code blocks
      return (
        <pre className="bg-terminal-gray border border-terminal-border rounded-lg p-4 overflow-x-auto my-4">
          {children}
        </pre>
      );
    },
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-terminal-cyan hover:text-terminal-green underline transition-colors"
        target={href?.startsWith('http') ? '_blank' : undefined}
        rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    ),
    strong: ({ children }) => (
      <strong className="text-terminal-green font-bold">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="text-terminal-cyan italic">{children}</em>
    ),
    hr: () => (
      <hr className="my-8 border-terminal-border" />
    ),
    img: ({ src, alt }) => {
      if (!src || typeof src !== 'string') return null;
      return (
        <figure className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={typeof alt === 'string' ? alt : ''}
            className="w-full rounded-lg border border-slate-200 shadow-sm"
            loading="lazy"
          />
          {typeof alt === 'string' && alt.length > 0 && alt !== 'image' ? (
            <figcaption className="mt-2 text-center text-sm text-slate-500">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      );
    },
    table: ({ children }) => (
      <div className="overflow-x-auto my-6">
        <table className="min-w-full border border-terminal-border">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-terminal-gray border-b border-terminal-border">
        {children}
      </thead>
    ),
    tbody: ({ children }) => <tbody>{children}</tbody>,
    tr: ({ children }) => (
      <tr className="border-b border-terminal-border">{children}</tr>
    ),
    th: ({ children }) => (
      <th className="px-4 py-2 text-left font-bold text-terminal-green font-mono text-sm">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-2 text-foreground/90">{children}</td>
    ),
    ...components,
  };
}
