import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from '../components/storefront/Navbar';
import Footer from '../components/storefront/Footer';
import CartDrawer from '../components/storefront/CartDrawer';
import QuickView from '../components/storefront/QuickView';
import { useSettings } from '../store/settingsStore';

export default function PublicLayout() {
  const load = useSettings((s) => s.load);
  const loc = useLocation();
  useEffect(() => { load(); }, [load]);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main key={loc.pathname} className="flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
    </div>
  );
}
