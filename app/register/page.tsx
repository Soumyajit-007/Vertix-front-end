'use client';

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Aperture, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: event.target.value });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await signUp(form); router.replace('/discover'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create your account.'); }
    finally { setBusy(false); }
  }

  return <main className="auth-layout">
    <section className="auth-aside">
      <Link href="/" className="brand"><span className="brand-mark"><Aperture /></span>vertix</Link>
      <div className="auth-aside-copy"><div className="eyebrow">Make room for better ideas</div><h1>Good assets<br />move work forward.</h1><p>Join a considered collection of models, materials, and environments made for creative work.</p></div>
      <div className="auth-art"><div className="hero-orbit" /><div className="hero-orbit two" /><div className="hero-orb" /></div>
      <div className="auth-aside-foot">One account. A growing world of 3D.</div>
    </section>
    <section className="auth-main"><div className="auth-card">
      <div className="eyebrow">Get started</div><h2 style={{ marginTop: 10 }}>Create your account</h2><p>Join as a customer and explore the asset collection.</p>
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="name">Full name</label><input id="name" autoComplete="name" minLength={2} maxLength={100} required value={form.name} onChange={change('name')} placeholder="Your name" /></div>
        <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" required value={form.email} onChange={change('email')} placeholder="name@example.com" /></div>
        <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" type="tel" autoComplete="tel" pattern="\+?[0-9]{10,15}" required value={form.phone} onChange={change('phone')} placeholder="+15550100198" /><span className="field-hint">Use 10–15 digits, optionally beginning with +.</span></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={form.password} onChange={change('password')} placeholder="At least 12 characters" /></div>
        <button className="button button-primary" disabled={busy}>{busy ? <span className="spinner" /> : <>Create account <ArrowRight size={15} style={{ marginLeft: 'auto' }} /></>}</button>
      </form>
      <div className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></div>
      <div className="auth-footnote">New accounts are created with customer access.</div>
    </div></section>
  </main>;
}
