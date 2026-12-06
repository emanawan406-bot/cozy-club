import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import ImageField from '../../components/admin/ImageField';

const T = [['brandName', 'Brand name'], ['whatsappNumber', 'WhatsApp number (country code, digits only, e.g. 923001234567)'], ['contactEmail', 'Contact email'], ['contactPhone', 'Contact phone'], ['instagramUrl', 'Instagram URL'], ['facebookUrl', 'Facebook URL'], ['announcement', 'Announcement bar text'], ['storeAddress', 'Store address'], ['currency', 'Currency code (e.g. PKR)'], ['lowStockThreshold', 'Low stock threshold']];

export default function Settings() {
  const [f, setF] = useState(null);
  useEffect(() => { api.get('/admin/settings').then(({ data }) => setF(data.data)); }, []);
  if (!f) return <p className="text-sm">Loading…</p>;
  const set = (k, v) => setF({ ...f, [k]: v });
  const save = async (e) => {
    e.preventDefault();
    const { _id, key, createdAt, updatedAt, __v, ...body } = f;
    try { await api.put('/admin/settings', body); toast.success('Settings saved'); } catch (er) { toast.error(errMsg(er)); }
  };
  return (
    <form onSubmit={save} className="max-w-2xl space-y-5"><h1 className="text-3xl">Website settings</h1>
      <div className="card space-y-4 p-6">
        {T.map(([k, l]) => <div key={k}><label className="label">{l}</label><input className="input" type={k === 'lowStockThreshold' ? 'number' : 'text'} value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} /></div>)}
        <div><label className="label">Delivery information</label><textarea rows={3} className="input" value={f.deliveryInfo ?? ''} onChange={(e) => set('deliveryInfo', e.target.value)} /></div>
        <div><label className="label">Brand story (homepage &amp; About page)</label><textarea rows={4} className="input" value={f.brandStory ?? ''} onChange={(e) => set('brandStory', e.target.value)} /></div>
        <div><label className="label">Logo</label><ImageField value={f.logo} onChange={(v) => set('logo', v)} /></div>
        <div><label className="label">Favicon</label><ImageField value={f.favicon} onChange={(v) => set('favicon', v)} /></div>
      </div>
      <button className="btn-primary">Save settings</button>
    </form>
  );
}
