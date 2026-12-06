import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { cartCount, useCart } from '../../store/cartStore';
import { useSettings } from '../../store/settingsStore';

const links = [['/', 'Home'], ['/shop', 'Shop'], ['/shop/clothing', 'Clothing'], ['/shop/handmade', 'Handmade'], ['/about', 'About'], ['/contact', 'Contact']];

export default function Navbar() {
  const s = useSettings((x) => x.s);
  const count = useCart(cartCount);
  const setOpen = useCart((x) => x.setOpen);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const nav = useNavigate();
  useEffect(() => { const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const wa = s.whatsappNumber ? `https://wa.me/${s.whatsappNumber}` : null;
  const cls = ({ isActive }) => `text-sm transition hover:text-cocoa ${isActive ? 'text-cocoa underline underline-offset-8' : ''}`;

  return (
    <>
      {s.announcement && <div className="bg-espresso px-4 py-2 text-center text-xs text-offwhite">{s.announcement}</div>}
      <header className={`sticky top-0 z-50 transition ${scrolled ? 'bg-cream/95 shadow-soft backdrop-blur' : 'bg-cream'}`}>
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <button className="lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu /></button>
          <Link to="/" className="font-serif text-2xl font-semibold tracking-tight">{s.logo?.url ? <img src={s.logo.url} alt={s.brandName} className="h-8" /> : s.brandName}</Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">{links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}</nav>
          <div className="flex items-center gap-1.5">
            <button className="rounded-full p-2 hover:bg-beige" onClick={() => setSearch((v) => !v)} aria-label="Search"><Search size={19} /></button>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="hidden rounded-full p-2 hover:bg-beige sm:block" aria-label="Chat on WhatsApp"><MessageCircle size={19} /></a>}
            <button className="relative rounded-full p-2 hover:bg-beige" onClick={() => setOpen(true)} aria-label={`Cart, ${count} items`}><ShoppingBag size={19} />{count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa px-1 text-[10px] text-offwhite">{count}</span>}</button>
          </div>
        </div>
        <AnimatePresence>
          {search && (
            <motion.form initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-espresso/10" onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`); setSearch(false); }}>
              <div className="container-x py-3"><input autoFocus className="input" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" /></div>
            </motion.form>
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>
        {menu && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-espresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
            <motion.aside className="fixed left-0 top-0 z-[61] h-full w-72 bg-offwhite p-6" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}>
              <div className="mb-8 flex items-center justify-between"><span className="font-serif text-xl">{s.brandName}</span><button onClick={() => setMenu(false)} aria-label="Close menu"><X /></button></div>
              <nav className="flex flex-col gap-5" aria-label="Mobile">{links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)} className="font-serif text-xl">{l}</NavLink>)}
                {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4"><MessageCircle size={16} /> Chat on WhatsApp</a>}</nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
