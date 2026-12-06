import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/public/Home';
import Shop from './pages/public/Shop';
import Product from './pages/public/Product';
import Cart from './pages/public/Cart';
import { About, Contact, NotFound, Privacy, Shipping, Terms } from './pages/public/Static';

// Admin code is split into its own chunks and never loaded by storefront visitors
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const Login = lazy(() => import('./pages/admin/Login'));
const ForgotReset = lazy(() => import('./pages/admin/Login').then((m) => ({ default: m.ForgotReset })));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Products = lazy(() => import('./pages/admin/Products'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm'));
const Inventory = lazy(() => import('./pages/admin/Inventory'));
const Inquiries = lazy(() => import('./pages/admin/Inquiries'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const Categories = lazy(() => import('./pages/admin/Resource').then((m) => ({ default: m.Categories })));
const Banners = lazy(() => import('./pages/admin/Resource').then((m) => ({ default: m.Banners })));
const Reviews = lazy(() => import('./pages/admin/Resource').then((m) => ({ default: m.Reviews })));

export default function App() {
  return (
    <Suspense fallback={<div className="p-10 text-sm">Loading…</div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/clothing" element={<Shop group="clothing" />} />
          <Route path="/shop/handmade" element={<Shop group="handmade" />} />
          <Route path="/category/:slug" element={<Shop byCategory />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/shipping-returns" element={<Shipping />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/forgot-password" element={<ForgotReset />} />
        <Route path="/admin/reset-password" element={<ForgotReset />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="inquiries" element={<Inquiries />} />
          <Route path="banners" element={<Banners />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
