import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useApi } from '../../hooks/useApi';
import { ProductImage } from '../../components/common/Bits';
import { money } from '../../utils/format';

export default function Products() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [n, setN] = useState(0);
  const { data, meta, loading } = useApi('/admin/products', { q, page, limit: 20 }, n);
  const patch = async (p, body) => { try { await api.put(`/admin/products/${p._id}`, { ...p, category: p.category._id, ...body, compareAtPrice: p.compareAtPrice ?? null }); setN(n + 1); } catch (e) { toast.error(errMsg(e)); } };
  const del = async (p) => { if (!confirm(`Delete "${p.name}"? Products with order history are archived instead.`)) return; try { const { data: r } = await api.delete(`/admin/products/${p._id}`); toast.success(r.data.archived ? 'Archived (has order history)' : 'Deleted'); setN(n + 1); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">Products</h1><Link to="/admin/products/new" className="btn-primary"><Plus size={16} /> Add product</Link></div>
      <input className="input mt-5 max-w-sm" placeholder="Search by name or SKU" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search products" />
      <div className="card mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-espresso/10 text-espresso/60"><tr><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Published</th><th>Featured</th><th /></tr></thead>
        <tbody>{loading ? <tr><td className="p-4" colSpan={7}>Loading…</td></tr> : data?.length ? data.map((p) => (
          <tr key={p._id} className="border-b border-espresso/5 last:border-0"><td className="p-3"><div className="flex items-center gap-3"><div className="h-12 w-10 overflow-hidden rounded-lg"><ProductImage src={p.images?.[0]?.url} name={p.name} /></div><div><p className="font-medium">{p.name}</p><p className="text-xs text-espresso/55">{p.sku}{p.status !== 'active' && ` · ${p.status.replace('_', ' ')}`}</p></div></div></td>
            <td>{p.category?.name}</td><td>{money(p.price)}</td><td className={p.totalStock === 0 ? 'text-red-700' : ''}>{p.totalStock}</td>
            <td><input type="checkbox" aria-label="Published" checked={p.isPublished} onChange={(e) => patch(p, { isPublished: e.target.checked })} /></td>
            <td><input type="checkbox" aria-label="Featured" checked={p.isFeatured} onChange={(e) => patch(p, { isFeatured: e.target.checked })} /></td>
            <td className="whitespace-nowrap pr-3 text-right"><Link to={`/admin/products/${p._id}`} aria-label="Edit" className="inline-block p-2"><Pencil size={16} /></Link><button onClick={() => del(p)} aria-label="Delete" className="p-2 text-red-700"><Trash2 size={16} /></button></td></tr>)) : <tr><td className="p-6 text-center text-espresso/60" colSpan={7}>No products yet. Add your first one.</td></tr>}</tbody></table></div>
      {meta?.pages > 1 && <div className="mt-4 flex gap-2">{Array.from({ length: meta.pages }).map((_, i) => <button key={i} onClick={() => setPage(i + 1)} className={`h-8 w-8 rounded-full text-sm ${page === i + 1 ? 'bg-espresso text-offwhite' : 'hover:bg-beige'}`}>{i + 1}</button>)}</div>}
    </div>
  );
}
