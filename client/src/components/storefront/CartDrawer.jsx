import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { cartSubtotal, useCart } from '../../store/cartStore';
import { ProductImage } from '../common/Bits';
import { money } from '../../utils/format';
import { useSettings } from '../../store/settingsStore';

export default function CartDrawer() {
  const { items, open, setOpen } = useCart();
  const subtotal = useCart(cartSubtotal);
  const cur = useSettings((s) => s.s.currency);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[55] bg-espresso/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-label="Shopping cart" className="fixed right-0 top-0 z-[56] flex h-full w-full max-w-sm flex-col bg-offwhite shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }}>
            <div className="flex items-center justify-between border-b border-espresso/10 p-5"><h2 className="text-xl">Your cart</h2><button onClick={() => setOpen(false)} aria-label="Close cart"><X /></button></div>
            <div className="flex-1 space-y-4 overflow-auto p-5">
              {!items.length && <p className="text-sm text-espresso/60">Your cart is empty.</p>}
              {items.map((i) => (
                <div key={i.key} className="flex gap-3"><div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl"><ProductImage src={i.image} name={i.name} /></div>
                  <div className="text-sm"><p className="font-medium">{i.name}</p><p className="text-espresso/60">{[i.size, i.color].filter(Boolean).join(' / ')}</p><p>{i.quantity} × {money(i.unitPrice, cur)}</p></div></div>
              ))}
            </div>
            <div className="border-t border-espresso/10 p-5"><p className="mb-3 flex justify-between text-sm"><span>Subtotal</span><b>{money(subtotal, cur)}</b></p>
              <Link to="/cart" onClick={() => setOpen(false)} className="btn-primary w-full">Review cart &amp; order on WhatsApp</Link></div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
