import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, Boxes, ClipboardList, FolderTree, Image, LogOut, Menu, Package, PlusSquare, Settings, Star, X } from 'lucide-react';
import { useAuth } from '../store/authStore';

const nav = [
  ['/admin', 'Dashboard', BarChart3, true], ['/admin/products', 'Products', Package], ['/admin/products/new', 'Add product', PlusSquare],
  ['/admin/categories', 'Categories', FolderTree], ['/admin/inventory', 'Inventory', Boxes], ['/admin/inquiries', 'Order inquiries', ClipboardList],
  ['/admin/banners', 'Banners', Image], ['/admin/reviews', 'Reviews', Star], ['/admin/settings', 'Website settings', Settings],
];

export default function AdminLayout() {
  const { user, checked, fetchMe, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  useEffect(() => { if (!checked) fetchMe(); }, [checked, fetchMe]);
  useEffect(() => { document.title = 'Cozy Club Admin'; }, []);
  if (!checked) return <div className="p-10 text-sm">Loading…</div>;
  if (!user) return <Navigate to="/admin/login" replace />;

  const Side = (
    <nav className="flex h-full flex-col bg-espresso p-4 text-beige" aria-label="Admin">
      <p className="mb-6 px-3 font-serif text-xl text-offwhite">Cozy Club <span className="text-xs font-sans text-beige/60">admin</span></p>
      <div className="flex-1 space-y-1">{nav.map(([to, l, Icon, end]) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-cocoa text-offwhite' : 'hover:bg-beige/10'}`}><Icon size={17} />{l}</NavLink>)}</div>
      <button onClick={async () => { await logout(); go('/admin/login'); }} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-beige/10"><LogOut size={17} /> Log out</button>
    </nav>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{Side}</aside>
      {open && <div className="fixed inset-0 z-50 bg-espresso/50 lg:hidden" onClick={() => setOpen(false)}><div className="h-full w-64" onClick={(e) => e.stopPropagation()}>{Side}</div></div>}
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-espresso/10 bg-offwhite px-4 py-3 lg:px-8"><button className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button><span className="ml-auto text-sm text-espresso/60">{user.name}</span></header>
        <main className="p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
