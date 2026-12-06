import { Link } from 'react-router-dom';
import { Instagram, Facebook, MessageCircle } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';

export default function Footer() {
  const s = useSettings((x) => x.s);
  const L = ({ to, children }) => <li><Link to={to} className="hover:text-offwhite">{children}</Link></li>;
  return (
    <footer className="mt-24 bg-espresso text-beige">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1"><p className="font-serif text-2xl text-offwhite">{s.brandName}</p><p className="mt-3 text-sm text-beige/70">A small boutique for everyday clothing and handmade pieces.</p></div>
        <div><p className="mb-3 font-serif text-offwhite">Explore</p><ul className="space-y-2 text-sm"><L to="/shop">Shop all</L><L to="/shop/clothing">Clothing</L><L to="/shop/handmade">Handmade</L><L to="/about">About</L></ul></div>
        <div><p className="mb-3 font-serif text-offwhite">Help</p><ul className="space-y-2 text-sm"><L to="/contact">Contact</L><L to="/shipping-returns">Shipping &amp; returns</L><L to="/privacy-policy">Privacy policy</L><L to="/terms">Terms and conditions</L></ul></div>
        <div><p className="mb-3 font-serif text-offwhite">Get in touch</p><ul className="space-y-2 text-sm">
          {s.contactEmail && <li>{s.contactEmail}</li>}{s.contactPhone && <li>{s.contactPhone}</li>}{s.storeAddress && <li>{s.storeAddress}</li>}
          <li className="flex gap-3 pt-2">
            {s.whatsappNumber && <a aria-label="WhatsApp" href={`https://wa.me/${s.whatsappNumber}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /></a>}
            {s.instagramUrl && <a aria-label="Instagram" href={s.instagramUrl} target="_blank" rel="noopener noreferrer"><Instagram size={18} /></a>}
            {s.facebookUrl && <a aria-label="Facebook" href={s.facebookUrl} target="_blank" rel="noopener noreferrer"><Facebook size={18} /></a>}
          </li></ul></div>
      </div>
      <div className="border-t border-beige/15 py-5 text-center text-xs text-beige/60">© {new Date().getFullYear()} {s.brandName}. All rights reserved.</div>
    </footer>
  );
}
