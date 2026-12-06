import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useApi } from '../../hooks/useApi';
import ImageField from '../../components/admin/ImageField';

// Generic admin CRUD screen driven by a field config (used for categories, banners and reviews).
export default function Resource({ title, endpoint, fields, columns, defaults, hint }) {
  const [n, setN] = useState(0);
  const { data, loading } = useApi(`/admin/${endpoint}`, {}, n);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const { _id, ...body } = form; if (_id) await api.put(`/admin/${endpoint}/${_id}`, body); else await api.post(`/admin/${endpoint}`, body); toast.success('Saved'); setForm(null); setN(n + 1); } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  const del = async (r) => { if (!confirm('Delete this item?')) return; try { await api.delete(`/admin/${endpoint}/${r._id}`); toast.success('Deleted'); setN(n + 1); } catch (er) { toast.error(errMsg(er)); } };
  return (
    <div><div className="flex items-center justify-between"><h1 className="text-3xl">{title}</h1><button className="btn-primary" onClick={() => setForm({ ...defaults })}><Plus size={16} /> Add</button></div>{hint && <p className="mt-1 text-sm text-espresso/60">{hint}</p>}
      <div className="card mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b border-espresso/10 text-espresso/60"><tr>{columns.map((c) => <th key={c.key} className="p-3">{c.label}</th>)}<th /></tr></thead>
        <tbody>{loading ? <tr><td className="p-4" colSpan={9}>Loading…</td></tr> : data?.length ? data.map((r) => <tr key={r._id} className="border-b border-espresso/5 last:border-0">{columns.map((c) => <td key={c.key} className="p-3">{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}<td className="whitespace-nowrap pr-3 text-right"><button aria-label="Edit" className="p-2" onClick={() => setForm({ ...r })}><Pencil size={16} /></button><button aria-label="Delete" className="p-2 text-red-700" onClick={() => del(r)}><Trash2 size={16} /></button></td></tr>) : <tr><td className="p-6 text-center text-espresso/60" colSpan={9}>Nothing here yet</td></tr>}</tbody></table></div>
      {form && <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/40 p-4" onClick={() => setForm(null)}><form onSubmit={save} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-auto rounded-3xl bg-offwhite p-6">
        <h2 className="text-xl">{form._id ? 'Edit' : 'Add'} {title.toLowerCase()}</h2>
        {fields.map((f) => <div key={f.name}>{f.type === 'checkbox' ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(form[f.name])} onChange={(e) => set(f.name, e.target.checked)} /> {f.label}</label> : <><label className="label">{f.label}</label>
          {f.type === 'image' ? <ImageField value={form[f.name]} onChange={(v) => set(f.name, v)} /> : f.type === 'select' ? <select className="input" value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select> : f.type === 'textarea' ? <textarea rows={3} className="input" required={f.required} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} /> : <input className="input" type={f.type || 'text'} required={f.required} value={form[f.name] ?? ''} onChange={(e) => set(f.name, f.type === 'number' ? Number(e.target.value) : e.target.value)} />}</>}</div>)}
        <div className="flex gap-3"><button className="btn-primary" disabled={busy}>Save</button><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button></div></form></div>}
    </div>
  );
}

const Thumb = ({ img }) => img?.url ? <img src={img.url} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="text-espresso/40">–</span>;
const Yes = ({ v }) => <span className={`rounded-full px-2 py-0.5 text-xs ${v ? 'bg-sage/40' : 'bg-beige'}`}>{v ? 'Yes' : 'No'}</span>;

export const Categories = () => <Resource title="Categories" endpoint="categories" hint="A category with products cannot be deleted until its products are moved."
  defaults={{ name: '', description: '', group: 'other', isActive: true, displayOrder: 0, image: {} }}
  fields={[{ name: 'name', label: 'Name', required: true }, { name: 'slug', label: 'Slug (optional, auto-generated)' }, { name: 'group', label: 'Shop section', type: 'select', options: [['clothing', 'Clothing'], ['handmade', 'Handmade'], ['other', 'Other']] }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'image', label: 'Image', type: 'image' }, { name: 'displayOrder', label: 'Display order', type: 'number' }, { name: 'isActive', label: 'Active', type: 'checkbox' }]}
  columns={[{ key: 'image', label: '', render: (r) => <Thumb img={r.image} /> }, { key: 'name', label: 'Name' }, { key: 'group', label: 'Section' }, { key: 'productCount', label: 'Products' }, { key: 'displayOrder', label: 'Order' }, { key: 'isActive', label: 'Active', render: (r) => <Yes v={r.isActive} /> }]} />;

export const Banners = () => <Resource title="Banners" endpoint="banners" hint="Use one active 'hero' banner for the top of the homepage and one 'promo' banner for the promotional section."
  defaults={{ placement: 'hero', title: '', subtitle: '', buttonText: '', buttonLink: '/shop', isActive: true, displayOrder: 0, image: {} }}
  fields={[{ name: 'placement', label: 'Placement', type: 'select', options: [['hero', 'Hero'], ['promo', 'Promotional']] }, { name: 'title', label: 'Title', required: true }, { name: 'subtitle', label: 'Subtitle', type: 'textarea' }, { name: 'buttonText', label: 'Button text' }, { name: 'buttonLink', label: 'Button link (e.g. /shop/handmade)' }, { name: 'image', label: 'Image', type: 'image' }, { name: 'displayOrder', label: 'Display order', type: 'number' }, { name: 'isActive', label: 'Active', type: 'checkbox' }]}
  columns={[{ key: 'image', label: '', render: (r) => <Thumb img={r.image} /> }, { key: 'title', label: 'Title' }, { key: 'placement', label: 'Placement' }, { key: 'isActive', label: 'Active', render: (r) => <Yes v={r.isActive} /> }]} />;

export const Reviews = () => <Resource title="Reviews" endpoint="reviews" hint="Only add testimonials from real customers, and publish them only with their permission."
  defaults={{ customerName: '', rating: 5, comment: '', isPublished: false }}
  fields={[{ name: 'customerName', label: 'Customer name', required: true }, { name: 'rating', label: 'Rating (1-5)', type: 'number' }, { name: 'comment', label: 'Testimonial', type: 'textarea', required: true }, { name: 'isPublished', label: 'Published on the website', type: 'checkbox' }]}
  columns={[{ key: 'customerName', label: 'Customer' }, { key: 'rating', label: 'Rating' }, { key: 'comment', label: 'Testimonial', render: (r) => <span className="line-clamp-2">{r.comment}</span> }, { key: 'isPublished', label: 'Published', render: (r) => <Yes v={r.isPublished} /> }]} />;
