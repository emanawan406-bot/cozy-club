import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useApi } from '../../hooks/useApi';
import { dateTime } from '../../utils/format';

function Row({ r, low, done }) {
  const [v, setV] = useState('');
  const [reason, setReason] = useState('');
  const send = async (body) => { try { await api.put(`/admin/inventory/${r.productId}`, { variantId: r.variantId, reason: reason || 'Manual adjustment', ...body }); toast.success('Stock updated'); setV(''); done(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <tr className="border-b border-espresso/5 last:border-0"><td className="p-3 font-medium">{r.productName}</td><td>{[r.size, r.color].filter(Boolean).join(' / ') || 'Standard'}</td><td className="text-espresso/60">{r.sku}</td>
      <td><span className={`rounded-full px-2.5 py-0.5 text-xs ${r.stock === 0 ? 'bg-red-100 text-red-800' : r.stock <= low ? 'bg-amber-100 text-amber-800' : 'bg-sage/30'}`}>{r.stock}</span></td>
      <td><div className="flex flex-wrap gap-2 py-2"><input type="number" className="input w-20" value={v} onChange={(e) => setV(e.target.value)} placeholder="Qty" aria-label="Quantity" /><input className="input w-36" placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" />
        <button className="btn-outline btn-sm" disabled={v === ''} onClick={() => send({ change: Number(v) })}>Add / remove</button><button className="btn-outline btn-sm" disabled={v === '' || Number(v) < 0} onClick={() => send({ set: Number(v) })}>Set to</button></div></td></tr>
  );
}

export default function Inventory() {
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState('stock');
  const [n, setN] = useState(0);
  const inv = useApi('/admin/inventory', { filter }, n);
  const hist = useApi('/admin/inventory/history', {}, n);
  const low = inv.meta?.lowStockThreshold ?? 3;
  return (
    <div><h1 className="text-3xl">Inventory</h1>
      <div className="mt-5 flex flex-wrap gap-2">{[['', 'All variants'], ['low', 'Low stock'], ['soldout', 'Sold out']].map(([k, l]) => <button key={k} onClick={() => { setTab('stock'); setFilter(k); }} className={`chip ${tab === 'stock' && filter === k ? 'border-espresso bg-espresso text-offwhite' : 'border-espresso/20'}`}>{l}</button>)}<button onClick={() => setTab('history')} className={`chip ${tab === 'history' ? 'border-espresso bg-espresso text-offwhite' : 'border-espresso/20'}`}>Stock history</button></div>
      <div className="card mt-5 overflow-x-auto">
        {tab === 'stock' ? <table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-espresso/10 text-espresso/60"><tr><th className="p-3">Product</th><th>Variant</th><th>SKU</th><th>Stock</th><th>Adjust</th></tr></thead><tbody>{inv.data?.length ? inv.data.map((r) => <Row key={r.variantId} r={r} low={low} done={() => setN(n + 1)} />) : <tr><td colSpan={5} className="p-6 text-center text-espresso/60">{inv.loading ? 'Loading…' : 'Nothing to show'}</td></tr>}</tbody></table>
          : <table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b border-espresso/10 text-espresso/60"><tr><th className="p-3">When</th><th>Item</th><th>Change</th><th>Result</th><th>Reason</th></tr></thead><tbody>{hist.data?.map((h) => <tr key={h._id} className="border-b border-espresso/5"><td className="p-3">{dateTime(h.createdAt)}</td><td>{h.label}</td><td className={h.change < 0 ? 'text-red-700' : 'text-green-800'}>{h.change > 0 ? '+' : ''}{h.change}</td><td>{h.before} → {h.after}</td><td className="text-espresso/60">{h.reason}{h.reference && ` (${h.reference})`}</td></tr>)}</tbody></table>}
      </div>
    </div>
  );
}
