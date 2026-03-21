import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/layout/header';

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations('home');
  const { locale } = await params;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-terminal-green mb-4 font-mono">
            {'>'} /about
          </h1>
          <p className="text-foreground/70 text-lg">
            Giới thiệu về Block Khoa Hoc
          </p>
        </div>

        {/* About Content */}
        <div className="space-y-8">
          {/* Mission */}
          <section className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-2xl font-bold text-terminal-green mb-4 font-mono">
              {'>'} Mission
            </h2>
            <div className="space-y-4 text-foreground/90 leading-relaxed">
              <p>
                Block Khoa Hoc là một blog cá nhân được tạo ra với mục tiêu giải thích
                các vấn đề khoa học phức tạp bằng ngôn ngữ IT và công nghệ thông tin.
              </p>
              <p>
                Chúng tôi tin rằng khoa học không nên chỉ dành cho các nhà nghiên cứu.
                Bằng cách sử dụng code, algorithms, và các khái niệm lập trình, chúng
                tôi hy vọng có thể làm cho khoa học trở nên dễ tiếp cận và thú vị hơn.
              </p>
            </div>
          </section>

          {/* What We Do */}
          <section className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-2xl font-bold text-terminal-cyan mb-4 font-mono">
              {'>'} What We Do
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-terminal-green font-mono text-lg">{'$'}</span>
                <div>
                  <h3 className="text-lg font-bold text-terminal-green mb-2">
                    Science Posts
                  </h3>
                  <p className="text-foreground/80">
                    Giải thích các khái niệm khoa học (Vật lý, Toán học, Sinh học,
                    Hóa học, Thiên văn học) thông qua code examples, algorithms, và
                    visualizations.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-terminal-cyan font-mono text-lg">{'$'}</span>
                <div>
                  <h3 className="text-lg font-bold text-terminal-cyan mb-2">
                    Science Fiction
                  </h3>
                  <p className="text-foreground/80">
                    Đăng tải các tác phẩm truyện viễn tưởng về công nghệ, AI, không
                    gian, và tương lai của nhân loại.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Tech Stack */}
          <section className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-2xl font-bold text-terminal-purple mb-4 font-mono">
              {'>'} Tech Stack
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">
                  Next.js 14+ (App Router)
                </code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">TypeScript</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">Tailwind CSS</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">PostgreSQL</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">Drizzle ORM</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-terminal-green font-mono">{'>'}</span>
                <code className="text-terminal-cyan font-mono">next-intl (i18n)</code>
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-2xl font-bold text-terminal-blue mb-4 font-mono">
              {'>'} Features
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">Đa ngôn ngữ (Tiếng Việt/English)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">Terminal-style UI/UX</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">Code syntax highlighting</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">Responsive design</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">Chapter-based fiction stories</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-terminal-green">✓</span>
                <span className="text-foreground/80">SEO optimized</span>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="terminal-border rounded-lg p-6 bg-terminal-gray/20">
            <h2 className="text-2xl font-bold text-terminal-green mb-4 font-mono">
              {'>'} Contact
            </h2>
            <div className="space-y-3 text-foreground/80">
              <p>
                Nếu bạn có câu hỏi, đề xuất, hoặc muốn đóng góp nội dung, vui lòng liên
                hệ qua:
              </p>
              <div className="space-y-2 font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-terminal-green">{'>'}</span>
                  <code className="text-terminal-cyan">Email: admin@blockkhoahoc.com</code>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-terminal-green">{'>'}</span>
                  <code className="text-terminal-cyan">
                    GitHub: github.com/lequoctich94/block
                  </code>
                </div>
              </div>
            </div>
          </section>

          {/* Footer Note */}
          <div className="text-center py-8">
            <p className="text-foreground/60 font-mono text-sm">
              {'>'} Built with passion for science and technology
            </p>
            <p className="text-terminal-green font-mono text-xs mt-2">
              {'>'} block-khoahoc v0.1.0
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
