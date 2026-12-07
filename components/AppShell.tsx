'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Aperture, ArrowUpRight, Compass, Layers3, LogOut, ShieldCheck, Sparkles, ShoppingBag, Heart, LibraryBig, ReceiptText, Tags } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import type { ReactNode } from 'react';

export default function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
    if (!loading && user?.role === 'CUSTOMER' && pathname.startsWith('/admin')) router.replace('/discover');
  }, [loading, user, pathname, router]);

  if (loading || !user) return <div className="loading-screen"><span className="spinner" /> Loading your workspace</div>;

  const logout = async () => { await signOut(); router.replace('/login'); };
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link href="/discover" className="brand"><span className="brand-mark"><Aperture /></span>vertix</Link>
        <div>
          <div className="side-label">Workspace</div>
          <nav className="side-nav">
            <Link href="/discover" className={`nav-link ${pathname === '/discover' ? 'active' : ''}`}><Compass className="icon" /><span>Discover</span></Link>
            {isAdmin ? <>
              <Link href="/admin/assets" className={`nav-link ${pathname.startsWith('/admin/assets') ? 'active' : ''}`}><Layers3 className="icon" /><span>Assets</span></Link>
              <Link href="/admin/categories" className={`nav-link ${pathname.startsWith('/admin/categories') ? 'active' : ''}`}><Tags className="icon" /><span>Categories</span></Link>
            </> : <>
              <Link href="/cart" className={`nav-link ${pathname === '/cart' ? 'active' : ''}`}><ShoppingBag className="icon" /><span>Cart</span></Link>
              <Link href="/wishlist" className={`nav-link ${pathname === '/wishlist' ? 'active' : ''}`}><Heart className="icon" /><span>Wishlist</span></Link>
              <Link href="/library" className={`nav-link ${pathname === '/library' ? 'active' : ''}`}><LibraryBig className="icon" /><span>My library</span></Link>
              <Link href="/orders" className={`nav-link ${pathname === '/orders' ? 'active' : ''}`}><ReceiptText className="icon" /><span>Orders</span></Link>
            </>}
          </nav>
        </div>
        <div className="side-bottom">
          <div className="user-mini"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div><div className="user-mini-name">{user.name}</div><div className="user-mini-role">{isAdmin ? 'Administrator' : 'Customer'}</div></div></div>
          <button className="side-logout" onClick={logout}><LogOut className="icon" /> Sign out <ArrowUpRight className="icon" style={{ marginLeft: 'auto', width: 14 }} /></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="crumb">Vertix <span style={{ padding: '0 8px', color: '#b9c2bb' }}>/</span><strong>{pathname.startsWith('/admin') ? 'Asset library' : 'Discover'}</strong></div>
          <div className="top-actions"><span className="help-link">{isAdmin ? <><ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />Admin workspace</> : <><Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />Customer workspace</>}</span></div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
