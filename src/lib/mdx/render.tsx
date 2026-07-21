import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { getMdxComponents } from './components';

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

  return (
    <div className="prose prose-slate max-w-none">
      <MDXRemote source={source} components={components} options={mdxOptions} />
    </div>
  );
}
