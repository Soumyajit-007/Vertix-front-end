'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { ArrowUpRight, Box, Search, Sparkles } from 'lucide-react';

type CatalogResult = { data: Asset[]; meta: { page: number; limit: number; total: number; totalPages: number } };
type Category = { id: string; name: string; slug: string };

function formatPrice(value: string | number) {
  return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function DiscoverPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<CatalogResult['meta'] | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [format, setFormat] = useState('');
  const [tag, setTag] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ data: { categories: Category[] } }>('/categories', {}, false)
      .then((result) => setCategories(result.data.categories)).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true); setError('');
      const params = new URLSearchParams({ page: String(page), limit: '12', sort });
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);
      if (format) params.set('format', format);
      if (tag.trim()) params.set('tag', tag.trim());
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      try {
        const result = await apiFetch<CatalogResult>(`/assets?${params.toString()}`, {}, false);
        if (active) { setAssets(result.data); setMeta(result.meta); }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : 'Could not load the asset catalog.');
      } finally { if (active) setLoading(false); }
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search, category, format, tag, minPrice, maxPrice, sort, page]);

  return <AppShell>
    <div className="hero">
      <div className="hero-copy"><div className="eyebrow">The Vertix collection</div><h2>Find the piece that brings it together.</h2><p>Considered 3D models, materials, and environments for your next project.</p><a className="button button-primary" href="#collection">Explore collection <ArrowUpRight size={15} /></a></div>
      <div className="hero-orbit" /><div className="hero-orbit two" /><div className="hero-orb" />
    </div>
    <div className="page-heading"><div><div className="eyebrow">Digital craft, ready to use</div><h1 style={{ marginTop: 8 }}>Discover assets</h1><p>Search and filter published 3D assets.</p></div></div>
    <div className="toolbar" style={{ flexWrap: 'wrap', marginBottom: 19 }}>
      <label className="top-search" style={{ width: 'min(360px,100%)', background: '#fff' }}><Search className="icon" /><input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search names, formats, descriptions" aria-label="Search assets" /></label>
      <div className="heading-actions" style={{ flexWrap: 'wrap' }}>
        <select className="filter-select" value={category} onChange={(event) => { setPage(1); setCategory(event.target.value); }} aria-label="Filter category"><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select>
        <select className="filter-select" value={format} onChange={(event) => { setPage(1); setFormat(event.target.value); }} aria-label="Filter file format"><option value="">All formats</option>{['blend', 'fbx', 'obj', 'glb', 'gltf', 'stl', 'usd', 'usdz', 'dae', 'ply', 'zip'].map((item) => <option key={item} value={item}>{item.toUpperCase()}</option>)}</select>
        <input className="filter-select" style={{ width: 105 }} type="number" min="0" step="0.01" value={minPrice} onChange={(event) => { setPage(1); setMinPrice(event.target.value); }} placeholder="Min price" aria-label="Minimum price" />
        <input className="filter-select" style={{ width: 105 }} type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => { setPage(1); setMaxPrice(event.target.value); }} placeholder="Max price" aria-label="Maximum price" />
        <input className="filter-select" style={{ width: 120 }} value={tag} onChange={(event) => { setPage(1); setTag(event.target.value); }} placeholder="Tag" aria-label="Filter tag" />
        <select className="filter-select" value={sort} onChange={(event) => { setPage(1); setSort(event.target.value); }} aria-label="Sort assets"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="oldest">Oldest</option></select>
      </div>
    </div>
    <div className="section-head" id="collection"><div><h2>Published assets</h2><p>{meta ? `${meta.total} assets in the collection` : 'Explore the collection'}</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
    {loading ? <div className="surface empty-state"><span className="spinner" /><p style={{ marginTop: 12 }}>Loading the collection</p></div> : assets.length ? <>
      <div className="asset-grid">{assets.map((asset) => <Link className="asset-card surface" href={`/assets/${asset.slug}`} key={asset.id}>
        <div className="asset-cover"><img src={asset.previewUrl} alt="" /><span className="cover-label">{asset.category?.name || asset.format.toUpperCase()}</span></div>
        <div className="asset-info"><div className="asset-title-line"><h3 className="asset-title">{asset.title}</h3><span className="asset-price">{formatPrice(asset.price)}</span></div><div className="asset-meta"><span>{asset.format.toUpperCase()}</span><i className="meta-dot" /><span>Version {asset.version || '1.0.0'}</span></div><div className="asset-foot"><span>{asset.license || 'STANDARD'} license</span><span>Details <ArrowUpRight size={12} style={{ verticalAlign: 'middle' }} /></span></div></div>
      </Link>)}</div>
      <div className="pagination"><span>{meta?.total ? `Page ${meta.page} of ${meta.totalPages}` : 'No results'}</span><div><button className="button button-small" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><button className="button button-small" disabled={!meta || page >= meta.totalPages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>
    </> : <div className="surface empty-state"><div className="empty-icon"><Box size={20} /></div><h3>No assets match these filters</h3><p>Try another search or clear one of the filters.</p><button className="button" onClick={() => { setSearch(''); setCategory(''); setFormat(''); setTag(''); setMinPrice(''); setMaxPrice(''); setPage(1); }}>Clear filters</button></div>}
  </AppShell>;
}
