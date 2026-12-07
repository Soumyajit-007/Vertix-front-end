'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import AppShell from '@/components/AppShell';
import { apiFetch, type Asset } from '@/lib/api';
import { AlertCircle, Check, FileBox, ImagePlus, Pencil, Plus, RefreshCw, Search, Trash2, UploadCloud, X } from 'lucide-react';

type Category = { id: string; name: string };
function formatBytes(bytes: number | string) {
  const value = Number(bytes);
  if (!Number.isFinite(value)) return '—';
  return value >= 1024 * 1024 ? `${(value / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(value / 1024))} KB`;
}

export default function AdminAssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', price: '', categoryId: '', license: 'STANDARD', version: '1.0.0', tags: '', compatibleSoftware: '' });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [modelName, setModelName] = useState('');
  const [previewName, setPreviewName] = useState('');
  const [previewModelName, setPreviewModelName] = useState('');

  const loadAssets = useCallback(async () => {
    setLoading(true); setError('');
    try { setAssets((await apiFetch<{ data: { assets: Asset[] } }>('/admin/assets')).data.assets); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load assets.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void loadAssets(); }, [loadAssets]);
  useEffect(() => { apiFetch<{ data: { categories: Category[] } }>('/admin/categories').then((r) => setCategories(r.data.categories)).catch(() => {}); }, []);

  const visibleAssets = useMemo(() => assets.filter((asset) =>
    `${asset.title} ${asset.originalFileName} ${asset.format} ${asset.status}`.toLowerCase().includes(query.toLowerCase()),
  ), [assets, query]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      await apiFetch('/admin/assets', { method: 'POST', body: new FormData(event.currentTarget) });
      setNotice('Asset uploaded and saved as a draft.'); setModalOpen(false); setModelName(''); setPreviewName(''); setPreviewModelName(''); await loadAssets();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Upload failed. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  async function setStatus(asset: Asset, status: Asset['status']) {
    setError('');
    try { await apiFetch(`/admin/assets/${asset.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); await loadAssets(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update listing status.'); }
  }
  function beginEdit(asset: Asset) {
    setError(''); setEditingAsset(asset);
    setEditForm({ title: asset.title, description: asset.description, price: String(asset.price), categoryId: asset.categoryId || '', license: asset.license || 'STANDARD', version: asset.version || '1.0.0', tags: (asset.tags || []).join(', '), compatibleSoftware: (asset.compatibleSoftware || []).join(', ') });
  }
  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editingAsset) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await apiFetch(`/admin/assets/${editingAsset.id}`, { method: 'PATCH', body: JSON.stringify({ ...editForm, categoryId: editForm.categoryId || null, price: Number(editForm.price) }) });
      setEditingAsset(null); setNotice('Listing details updated.'); await loadAssets();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update this listing.'); }
    finally { setBusy(false); }
  }
  async function remove(asset: Asset) {
    if (!window.confirm(`Delete "${asset.title}" and its Cloudinary files?`)) return;
    setError('');
    try { await apiFetch(`/admin/assets/${asset.id}`, { method: 'DELETE' }); await loadAssets(); setNotice('Asset deleted.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete this asset.'); }
  }

  const draftCount = assets.filter((asset) => asset.status === 'DRAFT').length;
  const publishedCount = assets.filter((asset) => asset.status === 'PUBLISHED').length;
  return <AppShell>
    <div className="page-heading"><div><div className="eyebrow">Admin workspace</div><h1 style={{ marginTop: 8 }}>Asset library</h1><p>Manage 3D files, previews, and publishing.</p></div><div className="heading-actions"><button className="button" onClick={() => void loadAssets()}><RefreshCw size={15} /> Refresh</button><button className="button button-primary" onClick={() => { setError(''); setModalOpen(true); }}><Plus size={16} /> Upload asset</button></div></div>
    {notice && <div className="alert alert-success" style={{ marginBottom: 15, display: 'flex', alignItems: 'center', gap: 8 }}><Check size={15} />{notice}<button onClick={() => setNotice('')} className="close-button" style={{ marginLeft: 'auto', width: 24, height: 24 }} aria-label="Dismiss"><X size={13} /></button></div>}
    {error && <div className="alert alert-error" style={{ marginBottom: 15, display: 'flex', alignItems: 'center', gap: 8 }}><AlertCircle size={15} />{error}</div>}
    <div className="stat-grid"><div className="stat-card surface"><div className="stat-top"><span>Total assets</span><span className="stat-icon"><FileBox size={16} /></span></div><div className="stat-value">{loading ? '—' : assets.length.toString().padStart(2, '0')}</div></div><div className="stat-card surface"><div className="stat-top"><span>Drafts</span><span className="stat-icon"><ImagePlus size={16} /></span></div><div className="stat-value">{loading ? '—' : draftCount.toString().padStart(2, '0')}</div></div><div className="stat-card surface"><div className="stat-top"><span>Published</span><span className="stat-icon"><Check size={16} /></span></div><div className="stat-value">{loading ? '—' : publishedCount.toString().padStart(2, '0')}</div></div></div>
    <div className="toolbar"><div><h2 style={{ fontFamily: 'Space Grotesk', fontSize: 17 }}>All uploads</h2><p className="toolbar-note" style={{ marginTop: 5 }}>Authenticated source files and Cloudinary previews</p></div><label className="top-search" style={{ width: 230, background: '#fff' }}><Search className="icon" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter this library" aria-label="Filter assets" /></label></div>
    <div className="surface table-card"><div className="table-wrap"><table className="asset-table"><thead><tr><th>Asset</th><th>Category</th><th>Format</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {!loading && visibleAssets.map((asset) => <tr key={asset.id}><td><div className="table-asset"><img className="table-thumb" src={asset.previewUrl} alt="" /><div><div className="table-title">{asset.title}</div><div className="table-sub">{asset.originalFileName}</div></div></div></td><td>{asset.category?.name || 'Uncategorized'}</td><td><span className="badge">{asset.format.toUpperCase()}</span></td><td>{Number(asset.price).toFixed(2)}</td><td><button className={`badge ${asset.status === 'PUBLISHED' ? 'badge-published' : 'badge-draft'}`} onClick={() => void setStatus(asset, asset.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED')}>{asset.status === 'PUBLISHED' ? 'Published · Unpublish' : 'Draft · Publish'}</button></td><td><div className="table-actions"><button className="icon-button" onClick={() => beginEdit(asset)} title="Edit listing" aria-label={`Edit ${asset.title}`}><Pencil size={14} /></button><button className="icon-button" onClick={() => void remove(asset)} title="Delete asset" aria-label={`Delete ${asset.title}`}><Trash2 size={14} /></button></div></td></tr>)}
      {!loading && visibleAssets.length === 0 && <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon"><FileBox size={20} /></div><h3>{assets.length ? 'No matching assets' : 'Your library is ready'}</h3><p>{assets.length ? 'Try another title, filename, format, or status.' : 'Upload a model and preview image to create your first draft listing.'}</p>{!assets.length && <button className="button button-primary" onClick={() => setModalOpen(true)}><Plus size={14} /> Upload first asset</button>}</div></td></tr>}
      {loading && <tr><td colSpan={6}><div className="empty-state"><span className="spinner" /><p style={{ marginTop: 12 }}>Loading the asset library</p></div></td></tr>}
    </tbody></table></div></div>
    {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setModalOpen(false); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="upload-title">
      <div className="modal-head"><div><div className="eyebrow">New listing</div><h2 id="upload-title" style={{ marginTop: 6 }}>Upload a 3D asset</h2><p>Source files are private. New listings start as drafts.</p></div><button className="close-button" onClick={() => setModalOpen(false)} aria-label="Close upload form"><X size={16} /></button></div>
      <form className="form-body" onSubmit={submit}>{error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="title">Asset title</label><input id="title" name="title" minLength={3} maxLength={160} required placeholder="Modular observatory set" /></div>
        <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" minLength={10} maxLength={10000} required placeholder="Describe what is included and how it can be used." /></div>
        <div className="form-grid"><div className="field"><label htmlFor="price">Price</label><input id="price" name="price" type="number" min="0" step="0.01" required placeholder="0.00" /></div><div className="field"><label htmlFor="categoryId">Category</label><select id="categoryId" name="categoryId"><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div></div>
        <div className="form-grid"><div className="field"><label htmlFor="license">License</label><select id="license" name="license"><option value="STANDARD">Standard</option><option value="EXTENDED">Extended</option><option value="EDITORIAL">Editorial</option></select></div><div className="field"><label htmlFor="version">Version</label><input id="version" name="version" defaultValue="1.0.0" maxLength={32} /></div></div>
        <div className="form-grid"><div className="field"><label htmlFor="tags">Tags</label><input id="tags" name="tags" placeholder="low-poly, sci-fi, modular" /></div><div className="field"><label htmlFor="compatibleSoftware">Compatible software</label><input id="compatibleSoftware" name="compatibleSoftware" placeholder="Blender, Unreal Engine" /></div></div>
        <div className="field"><label htmlFor="modelFile">3D source file</label><div className="file-drop"><UploadCloud className="icon" /><div><strong>{modelName || 'Choose a model file'}</strong><span>BLEND, FBX, OBJ, GLB, GLTF, STL, USD, USDZ, DAE, PLY, ZIP · up to 100 MB</span></div><input id="modelFile" name="modelFile" type="file" accept=".blend,.dae,.fbx,.glb,.gltf,.obj,.ply,.stl,.usd,.usdz,.zip" required onChange={(event) => setModelName(event.target.files?.[0]?.name || '')} /></div></div>
        <div className="field"><label htmlFor="previewImage">Preview image</label><div className="file-drop"><ImagePlus className="icon" /><div><strong>{previewName || 'Choose a preview image'}</strong><span>JPG, PNG, or WebP · up to 5 MB</span></div><input id="previewImage" name="previewImage" type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => setPreviewName(event.target.files?.[0]?.name || '')} /></div></div>
        <div className="field"><label htmlFor="previewModelFile">Interactive 3D preview <span className="field-optional">Optional</span></label><div className="file-drop"><FileBox className="icon" /><div><strong>{previewModelName || 'Choose a preview model'}</strong><span>Optimized GLB only · up to 5 MB · shown publicly in the catalog</span></div><input id="previewModelFile" name="previewModelFile" type="file" accept=".glb,model/gltf-binary" onChange={(event) => setPreviewModelName(event.target.files?.[0]?.name || '')} /></div><p className="field-hint">Upload a reduced preview copy. Keep the paid source file in the separate private source upload.</p></div>
        <div className="form-actions"><button type="button" className="button" disabled={busy} onClick={() => setModalOpen(false)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? <><span className="spinner" /> Uploading files</> : <><UploadCloud size={15} /> Upload draft</>}</button></div>
      </form>
    </section></div>}
    {editingAsset && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setEditingAsset(null); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-title"><div className="modal-head"><div><div className="eyebrow">Listing details</div><h2 id="edit-title" style={{ marginTop: 6 }}>Edit asset</h2><p>Changes apply to the catalog listing; uploaded files stay the same.</p></div><button className="close-button" onClick={() => setEditingAsset(null)} aria-label="Close edit form"><X size={16} /></button></div><form className="form-body" onSubmit={saveEdit}>{error && <div className="alert alert-error">{error}</div>}<div className="field"><label htmlFor="edit-title-input">Title</label><input id="edit-title-input" value={editForm.title} minLength={3} maxLength={160} required onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} /></div><div className="field"><label htmlFor="edit-description">Description</label><textarea id="edit-description" value={editForm.description} minLength={10} maxLength={10000} required onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} /></div><div className="form-grid"><div className="field"><label htmlFor="edit-price">Price</label><input id="edit-price" type="number" min="0" step="0.01" value={editForm.price} required onChange={(event) => setEditForm({ ...editForm, price: event.target.value })} /></div><div className="field"><label htmlFor="edit-category">Category</label><select id="edit-category" value={editForm.categoryId} onChange={(event) => setEditForm({ ...editForm, categoryId: event.target.value })}><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div></div><div className="form-grid"><div className="field"><label htmlFor="edit-license">License</label><select id="edit-license" value={editForm.license} onChange={(event) => setEditForm({ ...editForm, license: event.target.value })}><option value="STANDARD">Standard</option><option value="EXTENDED">Extended</option><option value="EDITORIAL">Editorial</option></select></div><div className="field"><label htmlFor="edit-version">Version</label><input id="edit-version" value={editForm.version} maxLength={32} onChange={(event) => setEditForm({ ...editForm, version: event.target.value })} /></div></div><div className="form-grid"><div className="field"><label htmlFor="edit-tags">Tags</label><input id="edit-tags" value={editForm.tags} onChange={(event) => setEditForm({ ...editForm, tags: event.target.value })} /></div><div className="field"><label htmlFor="edit-software">Compatible software</label><input id="edit-software" value={editForm.compatibleSoftware} onChange={(event) => setEditForm({ ...editForm, compatibleSoftware: event.target.value })} /></div></div><div className="form-actions"><button type="button" className="button" disabled={busy} onClick={() => setEditingAsset(null)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? <span className="spinner" /> : 'Save changes'}</button></div></form></section></div>}
  </AppShell>;
}
