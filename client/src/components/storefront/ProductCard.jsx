import { Link } from 'react-router-dom';
import { Eye, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { ProductImage } from '../common/Bits';
import { useCart } from '../../store/cartStore';
import { useSettings } from '../../store/settingsStore';
import { money } from '../../utils/format';

export default function ProductCard({ product: p, onQuickView }) {
  const add = useCart((s) => s.add);
  const cur = useSettings((s) => s.s.currency);
  const soldOut = p.isSoldOut;
  const vs = p.variants.filter((v) => v.isActive);
  const simple = vs.length === 1 && !vs[0].size && !vs[0].color;

  const quickAdd = () => {
    if (!simple) return onQuickView(p);
    const v = vs[0];
    add({ productId: p._id, variantId: v._id, slug: p.slug, name: p.name, image: p.images?.[0]?.url, size: '', color: '', unitPrice: v.priceOverride ?? p.price, quantity: 1, maxStock: v.stock });
    toast.success('Added to cart');
  };

  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-beige">
        <Link to={`/product/${p.slug}`} aria-label={p.name} className="block h-full">
          <ProductImage src={p.images?.[0]?.url} alt={p.images?.[0]?.alt} name={p.name} className="transition duration-500 group-hover:scale-105" />
          {p.images?.[1] && <img src={p.images[1].url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {soldOut && <span className="rounded-full bg-espresso px-2.5 py-1 text-xs text-offwhite">Sold out</span>}
          {!soldOut && p.discountPercent > 0 && <span className="rounded-full bg-sage px-2.5 py-1 text-xs text-espresso">-{p.discountPercent}%</span>}
        </div>
        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-100 transition sm:translate-y-2 sm:opacity-0 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
            <button onClick={() => onQuickView(p)} className="btn bg-offwhite/95 btn-sm flex-1 hover:bg-offwhite"><Eye size={14} /> Quick view</button>
            <button onClick={quickAdd} aria-label={`Add ${p.name} to cart`} className="btn-primary btn-sm"><ShoppingBag size={14} /></button>
          </div>
        )}
      </div>
      <Link to={`/product/${p.slug}`} className="mt-3 block">
        <h3 className="font-sans text-sm font-medium">{p.name}</h3>
        <p className="mt-0.5 text-sm">{money(p.price, cur)} {p.compareAtPrice > p.price && <s className="ml-1.5 text-espresso/45">{money(p.compareAtPrice, cur)}</s>}</p>
      </Link>
    </article>
  );
}
