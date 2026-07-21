import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { getMdxComponents } from './components';
import { processMDXContent } from './process-content';

const mdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
  },
} as const;

interface MDXContentProps {
  source: string;
}

export async function MDXContent({ source }: MDXContentProps) {
  const components = getMdxComponents({});
  
  // Process code blocks to get highlighted HTML
  const processedSource = await processMDXContent(source);
  
  // Split content by code blocks and render separately
  const codeBlockRegex = /<pre[^>]*>[\s\S]*?<\/pre>/g;
  const parts: Array<{ type: 'mdx' | 'html'; content: string }> = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(processedSource)) !== null) {
    // Add MDX content before code block
    if (match.index > lastIndex) {
      parts.push({
        type: 'mdx',
        content: processedSource.substring(lastIndex, match.index),
      });
    }
    // Add highlighted code block as HTML
    parts.push({
      type: 'html',
      content: match[0],
    });
    lastIndex = match.index + match[0].length;
  }

  // Add remaining MDX content
  if (lastIndex < processedSource.length) {
    parts.push({
      type: 'mdx',
      content: processedSource.substring(lastIndex),
    });
  }

  return (
    <div className="prose prose-slate max-w-none">
      {parts.map((part, index) => {
        if (part.type === 'html') {
          return (
            <div
              key={index}
              className="my-4"
              dangerouslySetInnerHTML={{ __html: part.content }}
            />
          );
        }
        return (
          <MDXRemote
            key={index}
            source={part.content}
            components={components}
            options={mdxOptions}
          />
        );
      })}
    </div>
  );
}
