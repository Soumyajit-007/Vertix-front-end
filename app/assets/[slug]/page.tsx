'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import AssetModelViewer from '@/components/AssetModelViewer';

export default function AssetDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    apiFetch<{ data: { asset: Asset } }>(`/assets/${encodeURIComponent(slug)}`, {}, false)
      .then((result) => setAsset(result.data.asset))
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Asset not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  async function save(action: 'cart' | 'wishlist') {
    if (!asset) return;
    setBusy(true); setMessage(''); setError('');
    try {
      await apiFetch(action === 'cart' ? '/cart/items' : '/wishlist', {
        method: 'POST', body: JSON.stringify({ assetId: asset.id }),
      });
      setMessage(action === 'cart' ? 'Added to your cart.' : 'Saved to your wishlist.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not complete this action.'); }
    finally { setBusy(false); }
  }

  return <AppShell>
    <Link href="/discover" className="back-link"><ArrowLeft size={14} /> Back to discover</Link>
    {loading ? <div className="surface empty-state"><span className="spinner" /></div> : error && !asset ? <div className="surface empty-state"><h3>Asset unavailable</h3><p>{error}</p></div> : asset && <div className="detail-layout">
      <div className="detail-image surface"><AssetModelViewer src={asset.previewModelUrl} poster={asset.previewUrl} title={asset.title} /></div>
      <section className="detail-panel"><div className="eyebrow">{asset.category?.name || '3D asset'} · {asset.format.toUpperCase()}</div><h1>{asset.title}</h1><p className="detail-description">{asset.description}</p>
        <div className="detail-price">{Number(asset.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div className="detail-meta-grid"><div><span>File format</span><strong>{asset.format.toUpperCase()}</strong></div><div><span>Version</span><strong>{asset.version || '1.0.0'}</strong></div><div><span>License</span><strong>{asset.license || 'STANDARD'}</strong></div><div><span>Compatible with</span><strong>{asset.compatibleSoftware?.join(', ') || 'See file details'}</strong></div></div>
        {asset.tags?.length ? <div className="detail-tags">{asset.tags.map((tag) => <span className="badge" key={tag}>{tag}</span>)}</div> : null}
        {message && <div className="alert alert-success">{message}</div>}{error && asset && <div className="alert alert-error">{error}</div>}
        <div className="detail-actions"><button className="button button-primary" disabled={busy} onClick={() => void save('cart')}><ShoppingBag size={15} /> Add to cart</button><button className="button" disabled={busy} onClick={() => void save('wishlist')}><Heart size={15} /> Save</button></div>
        <p className="detail-note">The source file becomes available in your library after demo checkout.</p>
      </section>
    </div>}
  </AppShell>;
}
