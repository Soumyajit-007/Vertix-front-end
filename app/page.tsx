'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading) router.replace(user ? (user.role === 'ADMIN' ? '/admin/assets' : '/discover') : '/login');
  }, [loading, user, router]);
  return <div className="loading-screen"><span className="spinner" /> Opening Vertix</div>;
}
