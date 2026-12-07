'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { Plus, Tags, Trash2 } from 'lucide-react';

type Category = { id: string; name: string; slug: string; description?: string | null; isActive: boolean };
export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const result = await apiFetch<{ data: { categories: Category[] } }>('/admin/categories');
    setItems(result.data.categories);
  }, []);
  useEffect(() => { void load().catch((cause) => setError(cause.message)); }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try { await apiFetch('/admin/categories', { method: 'POST', body: JSON.stringify({ name, description }) }); setName(''); setDescription(''); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not create category.'); }
    finally { setBusy(false); }
  }
  async function toggle(item: Category) {
    try { await apiFetch(`/admin/categories/${item.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !item.isActive }) }); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update category.'); }
  }
  async function remove(item: Category) {
    if (!window.confirm(`Delete category “${item.name}”? Assets will remain uncategorized.`)) return;
    try { await apiFetch(`/admin/categories/${item.id}`, { method: 'DELETE' }); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not delete category.'); }
  }

  return <AppShell><div className="page-heading"><div><div className="eyebrow">Admin workspace</div><h1 style={{ marginTop: 8 }}>Categories</h1><p>Organize 3D assets into browsable collections.</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
    <div className="category-layout"><form className="surface category-form" onSubmit={create}><div className="eyebrow">Create a category</div><h2 style={{ marginTop: 7, fontSize: 19 }}>Add collection label</h2><div className="field"><label htmlFor="category-name">Name</label><input id="category-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required placeholder="Environments" /></div><div className="field"><label htmlFor="category-description">Description</label><textarea id="category-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} placeholder="Optional description" /></div><button className="button button-primary" disabled={busy}>{busy ? <span className="spinner" /> : <><Plus size={15} /> Create category</>}</button></form>
      <section className="surface category-list"><div className="section-head" style={{ margin: 0, padding: '18px 20px' }}><div><h2>All categories</h2><p>{items.length} total</p></div><Tags size={18} color="#87948a" /></div>{items.length ? items.map((item) => <div className="category-row" key={item.id}><div><strong>{item.name}</strong><span>/{item.slug}</span>{item.description && <p>{item.description}</p>}</div><div className="heading-actions"><button className={`badge ${item.isActive ? 'badge-published' : 'badge-draft'}`} onClick={() => void toggle(item)}>{item.isActive ? 'Active' : 'Hidden'}</button><button className="icon-button" onClick={() => void remove(item)} aria-label={`Delete ${item.name}`}><Trash2 size={14} /></button></div></div>) : <div className="empty-state"><div className="empty-icon"><Tags size={20} /></div><h3>No categories yet</h3><p>Create categories to help customers explore the asset catalog.</p></div>}</section>
    </div>
  </AppShell>;
}
