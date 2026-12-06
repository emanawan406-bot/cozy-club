// Development seed. Creates the owner account, categories, default settings and a few DEMO products (no photos).
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import AdminUser from './models/AdminUser.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import WebsiteSetting from './models/WebsiteSetting.js';

await mongoose.connect(env.mongoUri);
const email = (process.env.SEED_ADMIN_EMAIL || '').toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || '';
if (!email || password.length < 10) { console.error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (10+ chars) in .env'); process.exit(1); }

if (!(await AdminUser.exists({ email }))) {
  await AdminUser.create({ name: 'Owner', email, role: 'owner', passwordHash: await bcrypt.hash(password, 12) });
  console.log(`Owner account created: ${email}`);
}
await WebsiteSetting.findOneAndUpdate({ key: 'main' }, { $setOnInsert: { key: 'main', brandStory: 'Cozy Club is a small boutique for everyday clothing and handmade pieces, chosen and made with care.' } }, { upsert: true });

const cats = [
  { name: 'Clothing', slug: 'clothing', group: 'clothing', displayOrder: 1, description: 'Everyday pieces that feel as good as they look.' },
  { name: 'Handmade Bags', slug: 'handmade-bags', group: 'handmade', displayOrder: 2, description: 'Bags made by hand in small batches.' },
  { name: 'Handmade Accessories', slug: 'handmade-accessories', group: 'handmade', displayOrder: 3, description: 'Small handmade details.' },
  { name: 'Home Decor', slug: 'home-decor', group: 'handmade', displayOrder: 4, description: 'Handmade pieces for a warmer home.' },
];
const byslug = {};
for (const c of cats) byslug[c.slug] = await Category.findOneAndUpdate({ slug: c.slug }, { $setOnInsert: c }, { upsert: true, new: true });

if ((await Product.countDocuments()) === 0) {
  const sz = (s, col, n) => ({ size: s, color: col, stock: n, isActive: true });
  const demo = [
    { name: 'Oversized Hoodie', slug: 'oversized-hoodie', sku: 'CC-HOOD-01', category: byslug.clothing._id, price: 4500, compareAtPrice: 5500, material: 'Cotton fleece', description: 'DEMO PRODUCT. A relaxed, heavyweight hoodie.', variants: [sz('S', 'Black', 5), sz('M', 'Black', 8), sz('L', 'Black', 3), sz('S', 'White', 4), sz('M', 'White', 6), sz('L', 'White', 2)], isFeatured: true },
    { name: 'Linen Shirt', slug: 'linen-shirt', sku: 'CC-SHIRT-01', category: byslug.clothing._id, price: 3200, material: 'Linen blend', description: 'DEMO PRODUCT. Breathable button-up shirt.', variants: [sz('M', 'Sand', 6), sz('L', 'Sand', 4)] },
    { name: 'Crochet Tote Bag', slug: 'crochet-tote-bag', sku: 'CC-BAG-01', category: byslug['handmade-bags']._id, price: 2800, material: 'Cotton yarn', description: 'DEMO PRODUCT. Hand-crocheted tote.', variants: [{ size: '', color: 'Cream', stock: 5, isActive: true }, { size: '', color: 'Sage', stock: 3, isActive: true }], isFeatured: true },
    { name: 'Beaded Bracelet', slug: 'beaded-bracelet', sku: 'CC-ACC-01', category: byslug['handmade-accessories']._id, price: 900, material: 'Glass beads', description: 'DEMO PRODUCT. Handmade beaded bracelet.', variants: [{ size: '', color: '', stock: 12, isActive: true }] },
    { name: 'Macrame Wall Hanging', slug: 'macrame-wall-hanging', sku: 'CC-DECOR-01', category: byslug['home-decor']._id, price: 3500, material: 'Cotton cord', description: 'DEMO PRODUCT. Hand-knotted wall piece.', variants: [{ size: '', color: '', stock: 4, isActive: true }] },
  ].map((p) => ({ ...p, isPublished: true, status: 'active', images: [] }));
  await Product.insertMany(demo);
  console.log(`Seeded ${demo.length} demo products (add real photos via the admin panel).`);
}
console.log('Seed complete.');
await mongoose.disconnect();
