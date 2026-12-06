import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const ProductImage = ({ src, alt, name = '', className = '' }) =>
  src ? (
    <img src={src} alt={alt || name} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className={`flex h-full w-full items-center justify-center bg-beige font-serif text-4xl text-cocoa/50 ${className}`} aria-label={alt || name}>
      {name.slice(0, 1) || 'C'}
    </div>
  );

export const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay }}>
    {children}
  </motion.div>
);
export const GridSkeleton = ({ n = 8 }) => (
  <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
    {Array.from({ length: n }).map((_, i) => (<div key={i}><div className="skeleton aspect-[4/5]" /><div className="skeleton mt-3 h-4 w-3/4" /><div className="skeleton mt-2 h-4 w-1/3" /></div>))}
  </div>
);
export const Empty = ({ title, text, children }) => (
  <div className="rounded-2xl border border-dashed border-espresso/20 p-10 text-center"><p className="font-serif text-xl">{title}</p>{text && <p className="mt-1 text-sm text-espresso/60">{text}</p>}<div className="mt-4">{children}</div></div>
);
export const SectionHead = ({ title, sub, to, cta }) => (
  <div className="mb-8 flex items-end justify-between gap-4">
    <div><h2 className="text-3xl sm:text-4xl">{title}</h2>{sub && <p className="mt-1 max-w-xl text-sm text-espresso/65">{sub}</p>}</div>
    {to && <Link to={to} className="shrink-0 text-sm underline underline-offset-4 hover:text-cocoa">{cta || 'View all'}</Link>}
  </div>
);
