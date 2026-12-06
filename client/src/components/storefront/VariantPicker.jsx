import { useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../store/cartStore';
import { money, priceOf } from '../../utils/format';
import { useSettings } from '../../store/settingsStore';

const uniq = (arr) => [...new Set(arr.filter(Boolean))];

export default function VariantPicker({ product, onDone, showBuyNow = true }) {
  const add = useCart((s) => s.add);
  const cur = useSettings((s) => s.s.currency);
  const vs = product.variants.filter((v) => v.isActive);
  const sizes = uniq(vs.map((v) => v.size));
  const colors = uniq(vs.map((v) => v.color));
  const auto = vs.length === 1 ? vs[0] : null;
  const [size, setSize] = useState(auto?.size || '');
  const [color, setColor] = useState(auto?.color || '');
  const [qty, setQty] = useState(1);

  const variant = useMemo(
    () => vs.find((v) => (!sizes.length || v.size === size) && (!colors.length || v.color === color)),
    [vs, sizes.length, colors.length, size, color]
  );
  const ready = (!sizes.length || size) && (!colors.length || color);
  const available = (opt, kind) => vs.some((v) => v[kind] === opt && v.stock > 0 && (kind === 'size' ? !color || v.color === color : !size || v.size === size));
  const max = variant?.stock || 0;
  const price = priceOf(product, variant);
  const soldOut = product.isSoldOut;

  const submit = (buyNow) => {
    if (!ready || !variant) return toast.error(`Please choose ${!size && sizes.length ? 'a size' : 'a colour'}`);
    if (max < 1) return toast.error('This option is sold out');
    add({ productId: product._id, variantId: variant._id, slug: product.slug, name: product.name, image: product.images?.[0]?.url, size: variant.size, color: variant.color, unitPrice: price, quantity: Math.min(qty, max), maxStock: max });
    toast.success('Added to cart');
    onDone?.(buyNow);
  };

  const Opt = ({ kind, list, value, set }) => (
    <div>
      <p className="label">{kind === 'size' ? 'Size' : 'Colour'}{value && <span className="ml-2 font-normal text-espresso/60">{value}</span>}</p>
      <div className="flex flex-wrap gap-2">
        {list.map((o) => {
          const ok = available(o, kind);
          return <button key={o} type="button" disabled={!ok} onClick={() => { set(o); setQty(1); }} aria-pressed={value === o} className={`chip ${value === o ? 'border-espresso bg-espresso text-offwhite' : 'border-espresso/20 hover:border-espresso'} ${!ok ? 'cursor-not-allowed line-through opacity-40' : ''}`}>{o}</button>;
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {sizes.length > 0 && <Opt kind="size" list={sizes} value={size} set={setSize} />}
      {colors.length > 0 && <Opt kind="color" list={colors} value={color} set={setColor} />}
      <p className="text-sm" aria-live="polite">
        {soldOut ? <span className="text-red-700">Sold out</span> : !ready ? <span className="text-espresso/60">Select your options to see availability</span> : max < 1 ? <span className="text-red-700">Sold out in this option</span> : max <= 3 ? <span className="text-amber-700">Only {max} left</span> : <span className="text-sage-700 text-green-800">In stock ({max} available)</span>}
        {ready && variant && variant.priceOverride != null && <span className="ml-3 font-medium">{money(price, cur)}</span>}
      </p>
      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-full border border-espresso/20">
          <button type="button" aria-label="Decrease quantity" className="p-2.5" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
          <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" className="p-2.5" disabled={qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))}><Plus size={16} /></button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={soldOut} className="btn-primary flex-1" onClick={() => submit(false)}><ShoppingBag size={16} /> Add to cart</button>
        {showBuyNow && <button type="button" disabled={soldOut} className="btn-outline flex-1" onClick={() => submit(true)}>Buy now</button>}
      </div>
    </div>
  );
}
