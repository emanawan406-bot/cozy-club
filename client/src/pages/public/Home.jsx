import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Instagram, Star } from 'lucide-react';
import Seo from '../../components/common/Seo';
import ProductGrid from '../../components/storefront/ProductGrid';
import { GridSkeleton, ProductImage, Reveal, SectionHead } from '../../components/common/Bits';
import { useApi } from '../../hooks/useApi';
import { useSettings } from '../../store/settingsStore';

export default function Home() {
  const s = useSettings((x) => x.s);
  const cats = useApi('/categories');
  const fresh = useApi('/products', { sort: 'newest', limit: 8 });
  const best = useApi('/products/best-sellers');
  const handmade = useApi('/products', { group: 'handmade', limit: 4 });
  const banners = useApi('/banners');
  const reviews = useApi('/reviews');
  const hero = banners.data?.find((b) => b.placement === 'hero');
  const promo = banners.data?.find((b) => b.placement === 'promo');

  return (
    <>
      <Seo title="Clothing & Handmade" description="Everyday clothing and handmade bags, accessories and home decor from Cozy Club." />
      {/* Hero */}
      <section className="relative overflow-hidden bg-beige">
        <div className="container-x grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="text-4xl leading-tight sm:text-5xl lg:text-6xl">{hero?.title || 'Soft things, made to be lived in.'}</motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.7 }} className="mt-5 max-w-md text-espresso/70">{hero?.subtitle || 'Everyday clothing and handmade pieces, chosen with care and sent straight from our hands to yours.'}</motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-8 flex flex-wrap gap-3">
              <Link to={hero?.buttonLink || '/shop'} className="btn-primary">{hero?.buttonText || 'Shop now'}</Link>
              <Link to="/shop/handmade" className="btn-outline">Explore handmade</Link>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream md:aspect-[5/6]">
            <ProductImage src={hero?.image?.url} name="Cozy Club" alt="Cozy Club collection" />
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      {cats.data?.length > 0 && (
        <section className="container-x mt-20"><SectionHead title="Shop by category" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {cats.data.map((c, i) => (
              <Reveal key={c._id} delay={i * 0.05}><Link to={`/category/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-beige">
                <ProductImage src={c.image?.url} name={c.name} className="transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/70 to-transparent p-4"><span className="font-serif text-xl text-offwhite">{c.name}</span></div>
              </Link></Reveal>
            ))}
          </div></section>
      )}

      {/* New arrivals */}
      <section className="container-x mt-24"><SectionHead title="New arrivals" to="/shop" />
        {fresh.loading ? <GridSkeleton /> : fresh.data?.length ? <ProductGrid products={fresh.data} /> : <p className="text-sm text-espresso/60">New products are on the way.</p>}</section>

      {/* Best sellers: only from recorded orders */}
      {best.data?.length > 0 && <section className="container-x mt-24"><SectionHead title="Best sellers" sub="Based on confirmed orders." /><ProductGrid products={best.data.slice(0, 4)} /></section>}

      {/* Handmade */}
      {handmade.data?.length > 0 && (
        <section className="mt-24 bg-sage/25 py-16"><div className="container-x"><SectionHead title="The handmade collection" sub="Bags, accessories and home pieces made in small batches." to="/shop/handmade" /><ProductGrid products={handmade.data} /></div></section>
      )}

      {/* Promo */}
      {promo && (
        <section className="container-x mt-24"><div className="relative overflow-hidden rounded-3xl bg-espresso text-offwhite"><div className="grid items-center md:grid-cols-2">
          <div className="p-8 sm:p-12"><h2 className="text-3xl sm:text-4xl">{promo.title}</h2>{promo.subtitle && <p className="mt-3 text-beige/80">{promo.subtitle}</p>}{promo.buttonText && <Link to={promo.buttonLink || '/shop'} className="btn mt-6 bg-offwhite text-espresso hover:bg-beige">{promo.buttonText}</Link>}</div>
          {promo.image?.url && <img src={promo.image.url} alt="" loading="lazy" className="h-64 w-full object-cover md:h-full" />}
        </div></div></section>
      )}

      {/* Brand story */}
      <section className="container-x mt-24 max-w-3xl text-center"><Reveal><h2 className="text-3xl sm:text-4xl">Our story</h2><p className="mt-4 text-espresso/70">{s.brandStory || 'Cozy Club began with a simple idea: clothes and handmade pieces that feel welcoming the moment you pick them up.'}</p><Link to="/about" className="mt-5 inline-block text-sm underline underline-offset-4">Read more</Link></Reveal></section>

      {/* Testimonials: only admin-approved */}
      {reviews.data?.length > 0 && (
        <section className="container-x mt-24"><SectionHead title="Kind words" />
          <div className="grid gap-5 md:grid-cols-3">{reviews.data.slice(0, 3).map((r) => (
            <figure key={r._id} className="card p-6"><div className="flex gap-0.5 text-cocoa" aria-label={`${r.rating} out of 5`}>{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</div><blockquote className="mt-3 text-sm text-espresso/80">{r.comment}</blockquote><figcaption className="mt-4 text-sm font-medium">{r.customerName}</figcaption></figure>))}</div></section>
      )}

      {/* Social */}
      {s.instagramUrl && <section className="container-x mt-24 text-center"><Instagram className="mx-auto text-cocoa" /><h2 className="mt-3 text-2xl">Follow along</h2><a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4">See us on Instagram</a></section>}
    </>
  );
}
