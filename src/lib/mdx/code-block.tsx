import { highlightCode } from './syntax-highlight';

interface CodeBlockProps {
  children: string;
  className?: string;
}

export async function CodeBlock({ children, className }: CodeBlockProps) {
  // Extract language from className (format: language-xxx)
  const lang = className?.replace('language-', '') || 'text';
  const code = children.trim();

  const highlighted = await highlightCode(code, lang);

  return (
    <div
      className="code-block-wrapper my-4"
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  );
}
