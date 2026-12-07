'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { ArrowDownToLine, LibraryBig } from 'lucide-react';

type LibraryItem = { id: string; license: string; grantedAt: string; asset: Asset };
export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    apiFetch<{ data: { items: LibraryItem[] } }>('/library').then((result) => setItems(result.data.items))
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load your library.'))
      .finally(() => setLoading(false));
  }, []);
  async function download(assetId: string) {
    setBusyId(assetId); setError('');
    try {
      const result = await apiFetch<{ data: { url: string } }>(`/library/${assetId}/download`, { method: 'POST' });
      window.location.assign(result.data.url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Download could not be prepared.'); }
    finally { setBusyId(''); }
  }
  return <AppShell><div className="page-heading"><div><div className="eyebrow">Owned assets</div><h1 style={{ marginTop: 8 }}>My library</h1><p>Purchased files and their license terms.</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div>}
    {loading ? <div className="surface empty-state"><span className="spinner" /></div> : items.length ? <div className="library-grid">{items.map(({ id, asset, license, grantedAt }) => <article className="surface library-card" key={id}><img src={asset.previewUrl} alt="" /><div className="library-copy"><div className="eyebrow">{asset.format.toUpperCase()} · Version {asset.version}</div><h2>{asset.title}</h2><p>License: {license} · Added {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(grantedAt))}</p><div className="library-actions"><button className="button button-primary" disabled={busyId === asset.id} onClick={() => void download(asset.id)}>{busyId === asset.id ? <span className="spinner" /> : <><ArrowDownToLine size={15} /> Download source</>}</button><Link href={`/assets/${asset.slug}`} className="button">Asset details</Link></div></div></article>)}</div> : <div className="surface empty-state"><div className="empty-icon"><LibraryBig size={20} /></div><h3>Your library is waiting</h3><p>Complete a demo checkout and your assets will appear here.</p><Link className="button button-primary" href="/discover">Browse assets</Link></div>}
  </AppShell>;
}
