import type { ReactNode } from 'react';
import { Header } from '@/components/layout/header';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}


