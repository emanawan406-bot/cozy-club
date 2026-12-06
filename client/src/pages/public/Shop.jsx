import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import Seo from '../../components/common/Seo';
import ProductGrid from '../../components/storefront/ProductGrid';
import { Empty, GridSkeleton } from '../../components/common/Bits';
import { useApi } from '../../hooks/useApi';

const toggle = (csv, v) => { const a = csv ? csv.split(',') : []; return (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]).join(','); };

export default function Shop({ group, byCategory }) {
  const { slug } = useParams();
  const [sp, setSp] = useSearchParams();
  const [open, setOpen] = useState(false);
  const p = Object.fromEntries(sp.entries());
  const params = { ...p, limit: 12, ...(group ? { group } : {}), ...(byCategory ? { category: slug } : {}) };
  const { data, meta, loading, error } = useApi('/products', params);
  const opts = useApi('/products/filters');
  const cats = useApi('/categories');
  const cat = byCategory ? cats.data?.find((c) => c.slug === slug) : null;
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('page'); setSp(n); };
  const title = cat?.name || (group === 'clothing' ? 'Clothing' : group === 'handmade' ? 'Handmade' : p.q ? `Results for “${p.q}”` : 'Shop all');
  const active = ['q', 'minPrice', 'maxPrice', 'size', 'color', 'available'].some((k) => p[k]);

  const Chips = ({ k, list }) => <div className="flex flex-wrap gap-2">{list.map((o) => { const on = (p[k] || '').split(',').includes(o); return <button key={o} onClick={() => set(k, toggle(p[k], o))} aria-pressed={on} className={`chip ${on ? 'border-espresso bg-espresso text-offwhite' : 'border-espresso/20'}`}>{o}</button>; })}</div>;

  const filters = (
    <div className="space-y-6">
      {cats.data && !group && !byCategory && null}
      <div><p className="label">Price ({'PKR'})</p><div className="flex gap-2"><input className="input" type="number" min="0" placeholder={`Min ${opts.data?.price?.min ?? ''}`} defaultValue={p.minPrice} onBlur={(e) => set('minPrice', e.target.value)} aria-label="Minimum price" /><input className="input" type="number" min="0" placeholder={`Max ${opts.data?.price?.max ?? ''}`} defaultValue={p.maxPrice} onBlur={(e) => set('maxPrice', e.target.value)} aria-label="Maximum price" /></div></div>
      {opts.data?.sizes.length > 0 && <div><p className="label">Size</p><Chips k="size" list={opts.data.sizes} /></div>}
      {opts.data?.colors.length > 0 && <div><p className="label">Colour</p><Chips k="color" list={opts.data.colors} /></div>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.available === 'true'} onChange={(e) => set('available', e.target.checked ? 'true' : '')} /> In stock only</label>
      {active && <button className="btn-outline btn-sm" onClick={() => setSp(new URLSearchParams())}>Clear filters</button>}
    </div>
  );

  return (
    <div className="container-x py-10">
      <Seo title={title} description={cat?.description || 'Browse the Cozy Club catalogue.'} />
      <h1 className="text-4xl">{title}</h1>
      {cat?.description && <p className="mt-2 max-w-xl text-espresso/65">{cat.description}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button className="btn-outline btn-sm lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal size={14} /> Filters</button>
        <p className="text-sm text-espresso/60" aria-live="polite">{meta ? `${meta.total} product${meta.total === 1 ? '' : 's'}` : ''}</p>
        <select className="input w-auto" value={p.sort || 'newest'} onChange={(e) => set('sort', e.target.value)} aria-label="Sort products"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {loading ? <GridSkeleton n={6} /> : error ? <Empty title="We couldn't load products" text={error} /> : data?.length ? <ProductGrid products={data} cols="lg:grid-cols-3" /> : <Empty title="Nothing matches those filters" text="Try removing a filter or searching for something else."><button className="btn-outline" onClick={() => setSp(new URLSearchParams())}>Clear filters</button></Empty>}
          {meta?.pages > 1 && <div className="mt-10 flex justify-center gap-2">{Array.from({ length: meta.pages }).map((_, i) => <button key={i} onClick={() => { const n = new URLSearchParams(sp); n.set('page', i + 1); setSp(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-current={meta.page === i + 1} className={`h-9 w-9 rounded-full text-sm ${meta.page === i + 1 ? 'bg-espresso text-offwhite' : 'hover:bg-beige'}`}>{i + 1}</button>)}</div>}
        </div>
      </div>
      {open && <div className="fixed inset-0 z-[60] bg-espresso/40 lg:hidden" onClick={() => setOpen(false)}><div className="absolute bottom-0 max-h-[85vh] w-full overflow-auto rounded-t-3xl bg-offwhite p-6" onClick={(e) => e.stopPropagation()}><div className="mb-4 flex items-center justify-between"><h2 className="text-xl">Filters</h2><button onClick={() => setOpen(false)} aria-label="Close filters"><X /></button></div>{filters}<button className="btn-primary mt-6 w-full" onClick={() => setOpen(false)}>Show results</button></div></div>}
    </div>
  );
}
