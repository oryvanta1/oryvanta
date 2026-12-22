import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { CATEGORIES } from '../data/mockMarketplaceData';

const field = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm';
const button = 'rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
function Input({ label, ...props }) {
  return <label className="block space-y-1 text-sm font-semibold text-slate-700"><span>{label}</span><input className={field} {...props} /></label>;
}
function Shell({ title, children }) {
  return <main className="mx-auto max-w-4xl space-y-5 px-4 py-8"><h1 className="text-3xl font-extrabold text-[#0B1A33]">{title}</h1>{children}</main>;
}
export function SellerRegister() {
  const { registerSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', storeName: '', location: '', accountType: 'individual' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    const result = await registerSeller(form);
    setBusy(false);
    if (!result.ok) setError(result.error); else navigate('/seller/dashboard');
  };
  return <Shell title="Apply to sell on ORYVANTA">
    {isAuthenticated && <p>Use a separate seller account. <Link className="text-blue-700 underline" to="/seller/dashboard">Open seller dashboard</Link></p>}
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-slate-50 p-5">
      {['fullName','email','password','storeName','location'].map((k,i) => <Input key={k} label={['Full name','Email','Password','Store name','Store location'][i]} name={k} type={k === 'password' ? 'password' : k === 'email' ? 'email' : 'text'} minLength={k === 'password' ? 8 : undefined} value={form[k]} onChange={update} required />)}
      <label className="block text-sm font-semibold">Account type<select className={field} name="accountType" value={form.accountType} onChange={update}><option value="individual">Individual</option><option value="business">Business</option></select></label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className={button} disabled={busy}>Submit seller application</button>
      <p className="text-sm">Already registered? <Link className="text-blue-700 underline" to="/account/login">Sign in</Link></p>
    </form>
  </Shell>;
}
export function SellerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', brand: '', description: '', priceNGN: '', stock: '', categorySlug: CATEGORIES[0].slug, image: '', variations: '' });
  const [images, setImages] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const load = () => apiRequest('/marketplace/me').then(setData).catch(e => setError(e.message));
  useEffect(() => { if (user?.role === 'seller') load(); }, [user?.id, user?.role]);
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  const upload = async e => {
    const files = [...e.target.files].slice(0, 8 - images.length); setBusy(true); setError('');
    try {
      for (const file of files) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10000000) throw new Error('Use JPEG, PNG or WebP images under 10 MB.');
        const s = await apiRequest('/marketplace/upload-signature', { method: 'POST' });
        const body = new FormData();
        for (const [k,v] of Object.entries({ file, api_key: s.key, timestamp: s.timestamp, folder: s.folder, signature: s.signature })) body.append(k, v);
        const response = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(s.cloud) + '/image/upload', { method: 'POST', body });
        const result = await response.json();
        if (!response.ok || !result.secure_url) throw new Error('Image upload failed.');
        setImages(prev => [...prev, result.secure_url]);
      }
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const category = CATEGORIES.find(c => c.slug === form.categorySlug);
      const variations = form.variations.trim() ? JSON.parse(form.variations) : [];
      await apiRequest('/marketplace/products' + (editingId ? '/' + editingId : ''), { method: editingId ? 'PATCH' : 'POST', body: JSON.stringify({
        ...form, category: category.name, images: [...images, ...form.image.split(',').map(s => s.trim()).filter(Boolean)],
        priceNGN: Number(form.priceNGN), stock: Number(form.stock), variations
      }) });
      setForm({ ...form, name: '', description: '', priceNGN: '', stock: '', image: '', variations: '' }); setImages([]); setEditingId(null); await load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  if (!isAuthenticated || user?.role !== 'seller') return <Shell title="Seller dashboard"><p><Link to="/account/login" className="text-blue-700 underline">Sign in with your seller account</Link> or <Link to="/seller/register" className="text-blue-700 underline">apply to sell</Link>.</p></Shell>;
  return <Shell title={data?.seller?.storeName || 'Seller dashboard'}>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {!data && <p>Loading seller profile…</p>}
    {!user?.isEmailVerified && <p><Link className="text-blue-700 underline" to="/account/verify-email">Verify your email address</Link></p>}
    {data && <p className="rounded-xl bg-blue-50 p-4">Application status — <strong>{data.seller.status}</strong></p>}
    {data?.seller.status === 'approved' && <form onSubmit={submit} className="space-y-4 rounded-2xl border p-5">
      <h2 className="text-xl font-bold">{editingId ? 'Edit product' : 'Submit a product'}</h2>
      {['name','brand','priceNGN','stock'].map((k,i) => <Input key={k} label={['Product name','Brand','Price (NGN)','Stock'][i]} name={k} type={i > 1 ? 'number' : 'text'} min={i === 2 ? 0.01 : i === 3 ? 0 : undefined} step={i === 2 ? '0.01' : i === 3 ? '1' : undefined} value={form[k]} onChange={update} required />)}
      <label className="block text-sm font-semibold">Category<select className={field} name="categorySlug" value={form.categorySlug} onChange={update}>{CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
      <label className="block text-sm font-semibold">Description<textarea className={field} name="description" value={form.description} onChange={update} required /></label>
      <Input label="HTTPS image URLs (comma separated, optional with upload)" name="image" value={form.image} onChange={update} />
      <label className="block text-sm font-semibold">Upload images<input className={field} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} disabled={busy || images.length >= 8} /></label>
      <p className="text-xs">{images.length} uploaded</p>
      <Input label='Variations (optional JSON, e.g. [{"name":"Size","options":["M","L"]}])' name="variations" value={form.variations} onChange={update} />
      <button className={button} disabled={busy}>Submit for approval</button>
    </form>}
    <h2 className="text-xl font-bold">Your products</h2>
    {data?.products.length === 0 && <p>No products submitted yet.</p>}
    {data?.products.map(p => <div className="rounded-xl border p-3" key={p._id}>{p.name} · {p.approvalStatus} · ₦{p.priceNGN}</div>)}
  </Shell>;
}
export function AdminApprovals() {
  const { user, isAuthenticated } = useAuth();
  const [queue, setQueue] = useState(null), [error, setError] = useState('');
  const load = () => apiRequest('/marketplace/admin/queue').then(setQueue).catch(e => setError(e.message));
  useEffect(() => { if (user?.role === 'admin') load(); }, [user?.id, user?.role]);
  const decide = async (type, id, status) => {
    try { setError(''); await apiRequest('/marketplace/admin/' + type + '/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); }
    catch (e) { setError(e.message); }
  };
  if (!isAuthenticated || user?.role !== 'admin') return <Shell title="Administrator approvals"><p>Administrator access required. <Link className="text-blue-700 underline" to="/account/login">Sign in</Link></p></Shell>;
  return <Shell title="Administrator approvals">
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {!queue && <p>Loading approvals…</p>}
    {['sellers','products'].map(type => <section key={type} className="space-y-3">
      <h2 className="text-xl font-bold">Pending {type}</h2>
      {queue?.[type]?.length === 0 && <p>Nothing pending.</p>}
      {queue?.[type]?.map(item => <div key={item._id} className="space-y-2 rounded-xl border p-4">
        <p className="font-bold">{item.storeName || item.name}</p>
        <p className="text-sm">{item.location || item.description}</p>
        {item.images?.[0] && <img src={item.images[0]} alt="" className="h-24 w-24 rounded-lg object-cover" />}
        <div className="flex gap-2">{['approved','rejected'].map(status => <button className={button} key={status} onClick={() => decide(type, item._id, status)}>{status === 'approved' ? 'Approve' : 'Reject'}</button>)}</div>
      </div>)}
    </section>)}
  </Shell>;
}
