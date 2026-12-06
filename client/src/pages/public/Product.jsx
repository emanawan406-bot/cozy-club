import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Seo from '../../components/common/Seo';
import VariantPicker from '../../components/storefront/VariantPicker';
import ProductGrid from '../../components/storefront/ProductGrid';
import { ProductImage, SectionHead } from '../../components/common/Bits';
import { useApi } from '../../hooks/useApi';
import { useSettings } from '../../store/settingsStore';
import { money } from '../../utils/format';

export default function Product() {
  const { slug } = useParams();
  const nav = useNavigate();
  const s = useSettings((x) => x.s);
  const { data, loading, error } = useApi(`/products/${slug}`);
  const [img, setImg] = useState(0);
  if (loading) return <div className="container-x grid gap-10 py-12 md:grid-cols-2"><div className="skeleton aspect-square" /><div className="skeleton h-80" /></div>;
  if (error || !data) return <div className="container-x py-24 text-center"><h1 className="text-3xl">Product not found</h1><Link to="/shop" className="btn-primary mt-6">Back to shop</Link></div>;
  const { product: p, related } = data;
  const images = p.images?.length ? p.images : [{}];
  const waText = encodeURIComponent(`Hi! I'd like to ask about "${p.name}" (${p.sku}).`);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.shortDescription || p.description, image: p.images?.map((i) => i.url), offers: { '@type': 'Offer', priceCurrency: s.currency, price: p.price, availability: p.isSoldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } };

  return (
    <div className="container-x py-10">
      <Seo title={p.seoTitle || p.name} description={p.seoDescription || p.shortDescription} image={p.images?.[0]?.url} jsonLd={jsonLd} />
      <nav className="mb-6 text-sm text-espresso/60" aria-label="Breadcrumb"><Link to="/shop">Shop</Link> / <Link to={`/category/${p.category.slug}`}>{p.category.name}</Link> / {p.name}</nav>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-beige"><ProductImage src={images[img]?.url} alt={images[img]?.alt || p.name} name={p.name} /></div>
          {images.length > 1 && <div className="mt-3 flex gap-2 overflow-auto">{images.map((im, i) => <button key={i} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`} className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === img ? 'border-espresso' : 'border-transparent'}`}><ProductImage src={im.url} name={p.name} /></button>)}</div>}
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl">{p.name}</h1>
          <p className="mt-3 text-xl">{money(p.price, s.currency)} {p.compareAtPrice > p.price && <><s className="ml-2 text-base text-espresso/45">{money(p.compareAtPrice, s.currency)}</s><span className="ml-2 rounded-full bg-sage px-2 py-0.5 text-xs">-{p.discountPercent}%</span></>}</p>
          <p className="mt-1 text-xs text-espresso/55">SKU {p.sku}</p>
          <p className="mt-5 text-sm leading-relaxed text-espresso/75">{p.shortDescription}</p>
          <div className="mt-6"><VariantPicker product={p} onDone={(buyNow) => buyNow && nav('/cart')} /></div>
          <a className="btn-outline mt-3 w-full" href={s.whatsappNumber ? `https://wa.me/${s.whatsappNumber}?text=${waText}` : '/contact'} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Ask about this product on WhatsApp</a>
          <div className="mt-8 space-y-4 border-t border-espresso/10 pt-6 text-sm">
            {p.description && <div><h2 className="mb-1 font-serif text-lg">Description</h2><p className="whitespace-pre-line text-espresso/75">{p.description}</p></div>}
            {p.material && <p><b>Material:</b> {p.material}</p>}
            {p.specifications?.length > 0 && <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">{p.specifications.map((x, i) => <div key={i} className="contents"><dt className="font-medium">{x.label}</dt><dd className="text-espresso/75">{x.value}</dd></div>)}</dl>}
            {s.deliveryInfo && <p className="text-espresso/60">{s.deliveryInfo}</p>}
          </div>
        </div>
      </div>
      {related?.length > 0 && <section className="mt-20"><SectionHead title="You may also like" /><ProductGrid products={related} /></section>}
    </div>
  );
}
