'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.error || d.user?.role !== 'ADMIN') { router.push('/login'); return; }
      setUser(d.user);
    }).catch(() => router.push('/login'));
  }, [router]);

  if (!user) return <div className="loading-page"><div className="spinner" style={{ width: 40, height: 40 }} /></div>;

  return (
    <div className="app-layout">
      <Sidebar role="ADMIN" userName={user.name} />
      <Header userName={user.name} role={user.role} />
      <main className="main-content">
        <div className="page-container animate-fade">
          {children}
        </div>
      </main>
    </div>
  );
}
