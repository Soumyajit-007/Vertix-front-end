'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Aperture, ArrowRight, LockKeyhole } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const user = await signIn(email, password);
      router.replace(user.role === 'ADMIN' ? '/admin/assets' : '/discover');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.');
    } finally { setBusy(false); }
  }

  return <main className="auth-layout">
    <section className="auth-aside">
      <Link href="/" className="brand"><span className="brand-mark"><Aperture /></span>vertix</Link>
      <div className="auth-aside-copy"><div className="eyebrow">A space for digital craft</div><h1>Build worlds<br />from the details.</h1><p>Find considered 3D assets for the things you imagine, design, and make.</p></div>
      <div className="auth-art"><div className="hero-orbit" /><div className="hero-orbit two" /><div className="hero-orb" /></div>
      <div className="auth-aside-foot">A focused marketplace for 3D assets.</div>
    </section>
    <section className="auth-main"><div className="auth-card">
      <div className="eyebrow">Welcome back</div><h2 style={{ marginTop: 10 }}>Sign in to Vertix</h2><p>Use your customer or administrator account to continue.</p>
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" /></div>
        <button className="button button-primary" disabled={busy}>{busy ? <span className="spinner" /> : <><LockKeyhole size={15} /> Sign in <ArrowRight size={15} style={{ marginLeft: 'auto' }} /></>}</button>
      </form>
      <div className="auth-switch">New to Vertix? <Link href="/register">Create a customer account</Link></div>
      <div className="auth-footnote">Your session is protected with secure access tokens.</div>
    </div></section>
  </main>;
}
