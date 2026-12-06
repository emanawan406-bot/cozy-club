import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import Seo from '../../components/common/Seo';
import { Empty, ProductImage } from '../../components/common/Bits';
import api, { errMsg } from '../../services/api';
import { cartCount, cartSubtotal, useCart } from '../../store/cartStore';
import { useSettings } from '../../store/settingsStore';
import { money } from '../../utils/format';

const schema = z.object({
  customerName: z.string().min(2, 'Please enter your name'),
  phone: z.string().refine((v) => /^\+?[1-9]\d{7,14}$/.test(v.replace(/[\s()-]/g, '')), 'Use international format, e.g. +923001234567'),
  deliveryAddress: z.string().min(8, 'Please enter your full delivery address'),
  notes: z.string().max(500).optional(),
});

export default function Cart() {
  const { items, remove, setQty, clear, patch } = useCart();
  const count = useCart(cartCount);
  const subtotal = useCart(cartSubtotal);
  const cur = useSettings((s) => s.s.currency);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  // Refresh price & stock from the server when the cart opens
  useEffect(() => {
    items.forEach(async (i) => {
      try {
        const { data } = await api.get(`/products/${i.slug}`);
        const p = data.data.product;
        const v = p.variants.find((x) => x._id === i.variantId && x.isActive);
        if (!v || p.isSoldOut) return patch(i.key, { maxStock: 0 });
        patch(i.key, { maxStock: v.stock, unitPrice: v.priceOverride ?? p.price, quantity: Math.min(i.quantity, Math.max(v.stock, 1)) });
      } catch { patch(i.key, { maxStock: 0 }); }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const blocked = items.some((i) => i.maxStock < 1);

  const submit = async (form) => {
    if (blocked) return toast.error('Remove unavailable items before ordering');
    setBusy(true);
    try {
      const { data } = await api.post('/orders/inquiries', { ...form, items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })) });
      setDone(data.data);
      clear();
      window.open(data.data.whatsappUrl, '_blank', 'noopener');
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const opened = () => api.post(`/orders/inquiries/${done.reference}/whatsapp-opened`).catch(() => {});

  if (done) return (
    <div className="container-x max-w-xl py-20 text-center"><Seo title="Complete your order" />
      <h1 className="text-3xl">One more step</h1>
      <p className="mt-3 text-espresso/75">Your inquiry <b>{done.reference}</b> is saved as <b>pending</b>. It is not an order yet: please send the pre-filled message in WhatsApp so we can confirm availability and delivery with you.</p>
      <a href={done.whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={opened} className="btn-primary mt-6"><MessageCircle size={16} /> Open WhatsApp</a>
      <p className="mt-3 text-xs text-espresso/55">Estimated total {money(done.total, cur)} + delivery (to be confirmed). No payment is taken on this website.</p>
      <Link to="/shop" className="mt-8 inline-block text-sm underline underline-offset-4">Continue shopping</Link></div>
  );

  return (
    <div className="container-x py-10"><Seo title="Your cart" description="Review your cart and order through WhatsApp." />
      <h1 className="text-4xl">Your cart</h1>
      {!items.length ? <div className="mt-8"><Empty title="Your cart is empty" text="Find something you love."><Link to="/shop" className="btn-primary">Continue shopping</Link></Empty></div> : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="divide-y divide-espresso/10">
            {items.map((i) => (
              <div key={i.key} className="flex gap-4 py-5">
                <Link to={`/product/${i.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl"><ProductImage src={i.image} name={i.name} /></Link>
                <div className="flex-1 text-sm"><p className="font-medium">{i.name}</p><p className="text-espresso/60">{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(' · ') || 'Standard'}</p><p className="mt-1">{money(i.unitPrice, cur)}</p>
                  {i.maxStock < 1 ? <p className="mt-2 text-red-700">No longer available. Please remove it.</p> : (
                    <div className="mt-3 flex items-center gap-4"><div className="flex items-center rounded-full border border-espresso/20"><button aria-label="Decrease" className="p-2" onClick={() => setQty(i.key, i.quantity - 1)}><Minus size={14} /></button><span className="w-7 text-center">{i.quantity}</span><button aria-label="Increase" className="p-2" disabled={i.quantity >= i.maxStock} onClick={() => setQty(i.key, i.quantity + 1)}><Plus size={14} /></button></div>
                      {i.quantity >= i.maxStock && <span className="text-xs text-espresso/55">Max available</span>}</div>)}
                </div>
                <div className="flex flex-col items-end justify-between"><b className="text-sm">{money(i.unitPrice * i.quantity, cur)}</b><button onClick={() => remove(i.key)} aria-label={`Remove ${i.name}`} className="text-espresso/50 hover:text-red-700"><Trash2 size={16} /></button></div>
              </div>))}
            <div className="flex justify-between py-4"><Link to="/shop" className="text-sm underline underline-offset-4">Continue shopping</Link><button onClick={clear} className="text-sm text-espresso/60 underline underline-offset-4">Clear cart</button></div>
          </div>
          <form onSubmit={handleSubmit(submit)} className="card h-fit space-y-4 p-6" noValidate>
            <h2 className="text-xl">Order on WhatsApp</h2>
            <div className="space-y-1 text-sm"><p className="flex justify-between"><span>Items</span><span>{count}</span></p><p className="flex justify-between"><span>Subtotal</span><b>{money(subtotal, cur)}</b></p><p className="flex justify-between text-espresso/60"><span>Delivery</span><span>To be confirmed</span></p></div>
            <div><label className="label" htmlFor="n">Your name</label><input id="n" className="input" {...register('customerName')} autoComplete="name" />{errors.customerName && <p className="err">{errors.customerName.message}</p>}</div>
            <div><label className="label" htmlFor="p">WhatsApp / phone</label><input id="p" className="input" placeholder="+923001234567" {...register('phone')} autoComplete="tel" inputMode="tel" />{errors.phone && <p className="err">{errors.phone.message}</p>}</div>
            <div><label className="label" htmlFor="a">Delivery address</label><textarea id="a" rows={3} className="input" {...register('deliveryAddress')} autoComplete="street-address" />{errors.deliveryAddress && <p className="err">{errors.deliveryAddress.message}</p>}</div>
            <div><label className="label" htmlFor="o">Notes (optional)</label><textarea id="o" rows={2} className="input" {...register('notes')} /></div>
            <button className="btn-primary w-full" disabled={busy || blocked}><MessageCircle size={16} /> {busy ? 'Preparing…' : 'Proceed to WhatsApp checkout'}</button>
            <p className="text-xs text-espresso/55">Your order is only confirmed after we reply on WhatsApp. No payment is taken here.</p>
          </form>
        </div>)}
    </div>
  );
}
