import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { env } from './config/env.js';
import { globalLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/error.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import Product from './models/Product.js';
import Category from './models/Category.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (o, cb) => (!o || env.clientUrls.includes(o) ? cb(null, true) : cb(new Error('Origin not allowed'))), credentials: true }));
app.use(globalLimiter);
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());
app.use(mongoSanitize());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

// Dynamic sitemap (point your frontend domain's /sitemap.xml at this, see README)
app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const base = env.clientUrls[0];
    const [products, cats] = await Promise.all([Product.find({ isPublished: true, status: { $ne: 'archived' } }).select('slug updatedAt'), Category.find({ isActive: true }).select('slug')]);
    const urls = ['', '/shop', '/shop/clothing', '/shop/handmade', '/about', '/contact', '/shipping-returns']
      .map((p) => `<url><loc>${base}${p}</loc></url>`)
      .concat(cats.map((c) => `<url><loc>${base}/category/${c.slug}</loc></url>`), products.map((p) => `<url><loc>${base}/product/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod></url>`));
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
  } catch (e) { next(e); }
});

app.use(notFound);
app.use(errorHandler);
export default app;
