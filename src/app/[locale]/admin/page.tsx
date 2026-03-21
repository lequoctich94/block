import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/session';

interface AdminHomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminHomePage({ params }: AdminHomePageProps) {
  const { locale } = await params;
  const session = await getAdminSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  return (
    <div className="space-y-6">
      <div className="terminal-border rounded-lg p-6 bg-terminal-gray/30">
        <h1 className="text-2xl font-bold text-terminal-green mb-2 font-mono">
          {'>'} /admin
        </h1>
        <p className="text-foreground/70 text-sm">
          Welcome back, <span className="text-terminal-green">@{session.username}</span>.
        </p>
        <p className="text-foreground/60 text-xs font-mono mt-2">
          Use this dashboard to manage science posts and fiction stories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <a
          href={`/${locale}/admin/posts`}
          className="terminal-border rounded-lg p-4 bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-all group"
        >
          <h2 className="text-lg font-bold text-terminal-green mb-2 font-mono group-hover:text-terminal-cyan">
            {'>'} Posts
          </h2>
          <p className="text-foreground/70 text-sm">
            Manage science posts and fiction stories.
          </p>
        </a>

        <a
          href={`/${locale}/admin/content`}
          className="terminal-border rounded-lg p-4 bg-terminal-gray/30 hover:bg-terminal-gray/50 transition-all group"
        >
          <h2 className="text-lg font-bold text-terminal-cyan mb-2 font-mono group-hover:text-terminal-purple">
            {'>'} Content
          </h2>
          <p className="text-foreground/70 text-sm">
            Categories, tags, and translations management.
          </p>
        </a>
      </div>
    </div>
  );
}

