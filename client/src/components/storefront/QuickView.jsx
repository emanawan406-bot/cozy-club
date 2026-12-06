import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import VariantPicker from './VariantPicker';
import { ProductImage } from '../common/Bits';
import { money } from '../../utils/format';
import { useSettings } from '../../store/settingsStore';

export default function QuickView({ product, onClose }) {
  const cur = useSettings((s) => s.s.currency);
  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-espresso/50 p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={product.name}>
          <motion.div className="grid max-h-[92vh] w-full max-w-3xl overflow-auto rounded-t-3xl bg-offwhite sm:grid-cols-2 sm:rounded-3xl" initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, scale: 0.97 }} onClick={(e) => e.stopPropagation()}>
            <div className="aspect-square sm:aspect-auto"><ProductImage src={product.images?.[0]?.url} name={product.name} alt={product.images?.[0]?.alt} /></div>
            <div className="relative p-6">
              <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-beige"><X size={18} /></button>
              <h3 className="pr-8 text-2xl">{product.name}</h3>
              <p className="mt-1 text-lg">{money(product.price, cur)} {product.compareAtPrice > product.price && <s className="ml-2 text-sm text-espresso/50">{money(product.compareAtPrice, cur)}</s>}</p>
              <p className="mt-3 text-sm text-espresso/70">{product.shortDescription}</p>
              <div className="mt-5"><VariantPicker product={product} showBuyNow={false} onDone={onClose} /></div>
              <Link to={`/product/${product.slug}`} onClick={onClose} className="mt-4 inline-block text-sm underline underline-offset-4">View full details</Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
