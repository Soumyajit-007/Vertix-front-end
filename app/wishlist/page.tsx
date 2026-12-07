'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { ArrowUpRight, Heart, Trash2 } from 'lucide-react';

type Item = { id: string; asset: Asset };
export default function WishlistPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setItems((await apiFetch<{ data: { items: Item[] } }>('/wishlist')).data.items); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load wishlist.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function remove(id: string) { await apiFetch(`/wishlist/${id}`, { method: 'DELETE' }); await load(); }
  return <AppShell><div className="page-heading"><div><div className="eyebrow">Saved for later</div><h1 style={{ marginTop: 8 }}>Wishlist</h1><p>Your shortlist of 3D assets.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    {loading ? <div className="surface empty-state"><span className="spinner" /></div> : items.length ? <div className="asset-grid">{items.map(({ id, asset }) => <article className="asset-card surface" key={id}><Link href={`/assets/${asset.slug}`}><div className="asset-cover"><img src={asset.previewUrl} alt="" /><span className="cover-label">{asset.format.toUpperCase()}</span></div></Link><div className="asset-info"><div className="asset-title-line"><Link href={`/assets/${asset.slug}`} className="asset-title">{asset.title}</Link><span className="asset-price">{Number(asset.price).toFixed(2)}</span></div><div className="asset-foot"><Link href={`/assets/${asset.slug}`}>View asset <ArrowUpRight size={12} /></Link><button className="icon-button" onClick={() => void remove(asset.id)} aria-label={`Remove ${asset.title}`}><Trash2 size={14} /></button></div></div></article>)}</div> : <div className="surface empty-state"><div className="empty-icon"><Heart size={20} /></div><h3>No saved assets yet</h3><p>Save models and materials you may want to use later.</p><Link className="button button-primary" href="/discover">Explore assets</Link></div>}
  </AppShell>;
}
