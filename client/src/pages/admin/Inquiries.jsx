import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useApi } from '../../hooks/useApi';
import { dateTime, money } from '../../utils/format';

const STATUSES = ['pending', 'contacted', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'unavailable'];
const COMMITTED = ['confirmed', 'processing', 'shipped', 'delivered'];
const tone = (s) => (COMMITTED.includes(s) ? 'bg-sage/40' : s === 'pending' ? 'bg-amber-100 text-amber-900' : ['cancelled', 'unavailable'].includes(s) ? 'bg-red-100 text-red-800' : 'bg-beige');

function Detail({ id, onClose, onSaved }) {
  const [d, setD] = useState(null);
  const [f, setF] = useState({});
  useEffect(() => { api.get(`/admin/inquiries/${id}`).then(({ data }) => { setD(data.data); setF({ status: data.data.inquiry.status, internalNotes: data.data.inquiry.internalNotes, deliveryCharge: data.data.inquiry.deliveryCharge }); }); }, [id]);
  if (!d) return null;
  const i = d.inquiry;
  const save = async () => { try { const r = await api.put(`/admin/inquiries/${id}`, { ...f, deliveryCharge: Number(f.deliveryCharge) || 0 }); setD({ ...d, inquiry: r.data.data }); toast.success('Inquiry updated'); onSaved(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-espresso/40" onClick={onClose}><aside className="h-full w-full max-w-lg overflow-auto bg-offwhite p-6" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between"><div><h2 className="text-2xl">{i.reference}</h2><p className="text-sm text-espresso/60">{dateTime(i.createdAt)}{i.whatsappOpenedAt ? ' · WhatsApp link opened' : ' · WhatsApp not opened yet'}</p></div><button onClick={onClose} aria-label="Close"><X /></button></div>
      <div className="mt-5 space-y-1 text-sm"><p><b>{i.customerName}</b></p><p>{i.phone}</p><p className="whitespace-pre-line">{i.deliveryAddress}</p>{i.notes && <p className="rounded-xl bg-cream p-3">Customer note: {i.notes}</p>}</div>
      <a className="btn-outline mt-4" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${i.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${i.customerName}, this is Cozy Club about your inquiry ${i.reference}.`)}`}><MessageCircle size={16} /> Open WhatsApp chat</a>
      <table className="mt-6 w-full text-sm"><tbody>{i.items.map((it, x) => <tr key={x} className="border-b border-espresso/5"><td className="py-2">{it.name}<br /><span className="text-espresso/55">{[it.size, it.color].filter(Boolean).join(' / ')} × {it.quantity}</span></td><td className="text-right">{money(it.subtotal, i.currency)}</td></tr>)}</tbody></table>
      <p className="mt-3 flex justify-between text-sm"><span>Subtotal</span><span>{money(i.subtotal, i.currency)}</span></p><p className="flex justify-between text-sm"><span>Delivery</span><span>{money(i.deliveryCharge, i.currency)}</span></p><p className="flex justify-between font-medium"><span>Total</span><span>{money(i.total, i.currency)}</span></p>
      <div className="mt-6 space-y-4 border-t border-espresso/10 pt-5">
        <div><label className="label">Status</label><select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select><p className="mt-1 text-xs text-espresso/55">Stock is deducted when you move an inquiry to confirmed, and returned if you later cancel it.{i.stockDeducted && ' Stock is currently deducted for this inquiry.'}</p></div>
        <div><label className="label">Delivery charge (once agreed)</label><input type="number" min="0" className="input" value={f.deliveryCharge} onChange={(e) => setF({ ...f, deliveryCharge: e.target.value })} /></div>
        <div><label className="label">Internal notes</label><textarea rows={3} className="input" value={f.internalNotes} onChange={(e) => setF({ ...f, internalNotes: e.target.value })} /></div>
        <button className="btn-primary" onClick={save}>Save changes</button>
      </div>
      {d.history.length > 0 && <div className="mt-8"><h3 className="text-lg">Previous inquiries from this number</h3>{d.history.map((h) => <p key={h._id} className="mt-1 flex justify-between text-sm"><span>{h.reference}</span><span className="capitalize text-espresso/60">{h.status}</span></p>)}</div>}
    </aside></div>
  );
}

export default function Inquiries() {
  const [p, setP] = useState({ q: '', status: '', from: '', to: '', page: 1 });
  const [sel, setSel] = useState(null);
  const [n, setN] = useState(0);
  const { data, meta, loading } = useApi('/admin/inquiries', { ...p, limit: 20 }, n);
  const set = (k, v) => setP({ ...p, [k]: v, page: 1 });
  return (
    <div><h1 className="text-3xl">Order inquiries</h1><p className="mt-1 text-sm text-espresso/60">Pending inquiries are not orders. An inquiry becomes an order when you confirm it with the customer.</p>
      <div className="mt-5 flex flex-wrap gap-3"><input className="input max-w-xs" placeholder="Search reference, name or phone" value={p.q} onChange={(e) => set('q', e.target.value)} aria-label="Search" /><select className="input w-auto" value={p.status} onChange={(e) => set('status', e.target.value)} aria-label="Status"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select><input type="date" className="input w-auto" value={p.from} onChange={(e) => set('from', e.target.value)} aria-label="From" /><input type="date" className="input w-auto" value={p.to} onChange={(e) => set('to', e.target.value)} aria-label="To" /></div>
      <div className="card mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-espresso/10 text-espresso/60"><tr><th className="p-3">Reference</th><th>Customer</th><th>Date</th><th>Items</th><th>Subtotal</th><th>Status</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan={6} className="p-4">Loading…</td></tr> : data?.length ? data.map((r) => <tr key={r._id} className="cursor-pointer border-b border-espresso/5 hover:bg-cream" onClick={() => setSel(r._id)}><td className="p-3 font-medium">{r.reference}</td><td>{r.customerName}<br /><span className="text-xs text-espresso/55">{r.phone}</span></td><td>{dateTime(r.createdAt)}</td><td>{r.items.reduce((a, i) => a + i.quantity, 0)}</td><td>{money(r.subtotal, r.currency)}</td><td><span className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${tone(r.status)}`}>{r.status}</span></td></tr>) : <tr><td colSpan={6} className="p-6 text-center text-espresso/60">No inquiries found</td></tr>}</tbody></table></div>
      {meta?.pages > 1 && <div className="mt-4 flex gap-2">{Array.from({ length: meta.pages }).map((_, i) => <button key={i} onClick={() => setP({ ...p, page: i + 1 })} className={`h-8 w-8 rounded-full text-sm ${p.page === i + 1 ? 'bg-espresso text-offwhite' : 'hover:bg-beige'}`}>{i + 1}</button>)}</div>}
      {sel && <Detail id={sel} onClose={() => setSel(null)} onSaved={() => setN(n + 1)} />}
    </div>
  );
}
