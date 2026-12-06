import { useState } from 'react';
import ProductCard from './ProductCard';
import QuickView from './QuickView';

export default function ProductGrid({ products, cols = 'lg:grid-cols-4' }) {
  const [qv, setQv] = useState(null);
  return (
    <>
      <div className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 ${cols}`}>{products.map((p) => <ProductCard key={p._id} product={p} onQuickView={setQv} />)}</div>
      <QuickView product={qv} onClose={() => setQv(null)} />
    </>
  );
}
