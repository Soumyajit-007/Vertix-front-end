'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';

type CartItem = { id: string; asset: Asset };
type CartData = { items: CartItem[]; total: string; unavailableCount: number };

export default function CartPage() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    try { setCart((await apiFetch<{ data: CartData }>('/cart')).data); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load cart.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function remove(assetId: string) { await apiFetch(`/cart/items/${assetId}`, { method: 'DELETE' }); await load(); }
  async function checkout() {
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await apiFetch<{ data: { order: { orderNumber: string }; paymentMode: string } }>('/orders/checkout', { method: 'POST' });
      setMessage(`Demo checkout complete. Order ${result.data.order.orderNumber} is in your orders.`);
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Checkout failed.'); }
    finally { setBusy(false); }
  }

  return <AppShell><div className="page-heading"><div><div className="eyebrow">Your selection</div><h1 style={{ marginTop: 8 }}>Cart</h1><p>Digital assets, ready for your next project.</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div>}{message && <div className="alert alert-success" style={{ marginBottom: 14 }}>{message}</div>}
    {loading ? <div className="surface empty-state"><span className="spinner" /></div> : !cart?.items.length ? <div className="surface empty-state"><div className="empty-icon"><ShoppingBag size={20} /></div><h3>Your cart is clear</h3><p>Browse the catalog and add a 3D asset to continue.</p><Link href="/discover" className="button button-primary">Discover assets <ArrowRight size={14} /></Link></div> : <div className="checkout-layout">
      <section className="surface cart-list">{cart.items.map(({ asset }) => <div className="cart-row" key={asset.id}><img src={asset.previewUrl} alt="" /><div className="cart-copy"><Link href={`/assets/${asset.slug}`} className="table-title">{asset.title}</Link><span className="table-sub">{asset.format.toUpperCase()} · {asset.license || 'STANDARD'} license</span></div><strong className="cart-price">{Number(asset.price).toFixed(2)}</strong><button className="icon-button" onClick={() => void remove(asset.id)} aria-label={`Remove ${asset.title}`}><Trash2 size={14} /></button></div>)}</section>
      <aside className="surface summary-card"><div className="eyebrow">Order summary</div><div className="summary-line"><span>Assets ({cart.items.length})</span><span>{cart.total}</span></div>{cart.unavailableCount > 0 && <p className="field-hint">{cart.unavailableCount} unavailable item(s) are excluded; remove them before checkout.</p>}<div className="summary-total"><span>Total</span><strong>{cart.total}</strong></div><div className="demo-note"><span>Demo checkout records a completed order without charging a payment method.</span></div><button className="button button-primary" disabled={busy || cart.unavailableCount > 0} onClick={() => void checkout()}>{busy ? <span className="spinner" /> : <>Complete demo checkout <ArrowRight size={14} /></>}</button></aside>
    </div>}
  </AppShell>;
}
