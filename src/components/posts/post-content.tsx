import { MDXContent } from '@/lib/mdx/render';

interface PostContentProps {
  content: string; // MDX content
}

export function PostContent({ content }: PostContentProps) {
  return <MDXContent source={content} />;
}
