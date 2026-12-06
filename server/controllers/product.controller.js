import Product from '../models/Product.js';
import Category from '../models/Category.js';
import OrderInquiry from '../models/OrderInquiry.js';
import InventoryTransaction from '../models/InventoryTransaction.js';
import { listPublic, filterOptions, bestSellers } from '../services/product.service.js';
import { destroyImages } from '../services/image.service.js';
import { ApiError } from '../utils/ApiError.js';
import { ok, paginate, pageMeta } from '../utils/respond.js';
import { uniqueSlug } from '../utils/slugify.js';

// ---- public ----
export async function publicList(req, res) {
  const { items, meta } = await listPublic(req.query);
  ok(res, items, meta);
}
export const publicFilters = async (_req, res) => ok(res, await filterOptions());
export const publicBestSellers = async (_req, res) => ok(res, await bestSellers());
export async function publicOne(req, res) {
  const p = await Product.findOne({ slug: req.params.slug, isPublished: true, status: { $ne: 'archived' } }).populate('category', 'name slug group');
  if (!p) throw new ApiError(404, 'Product not found');
  const related = await Product.find({ category: p.category._id, _id: { $ne: p._id }, isPublished: true, status: 'active' }).limit(4);
  ok(res, { product: p, related });
}

// ---- admin ----
export async function adminList(req, res) {
  const { page, limit, skip } = paginate(req.query, 100);
  const f = {};
  if (req.query.q) f.$or = [{ name: new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { sku: new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }];
  if (req.query.category) f.category = String(req.query.category);
  if (req.query.published === 'true' || req.query.published === 'false') f.isPublished = req.query.published === 'true';
  const [items, total] = await Promise.all([Product.find(f).populate('category', 'name').sort('-createdAt').skip(skip).limit(limit), Product.countDocuments(f)]);
  ok(res, items, pageMeta(page, limit, total));
}
export async function adminOne(req, res) {
  const p = await Product.findById(req.params.id);
  if (!p) throw new ApiError(404, 'Product not found');
  ok(res, p);
}
export async function adminCreate(req, res) {
  if (!(await Category.exists({ _id: req.body.category }))) throw new ApiError(400, 'Selected category does not exist');
  const slug = await uniqueSlug(Product, req.body.name);
  const p = await Product.create({ ...req.body, slug });
  await InventoryTransaction.insertMany(
    p.variants.map((v) => ({ product: p._id, variantId: v._id, label: `${p.name} ${v.size} ${v.color}`.trim(), type: 'initial', change: v.stock, before: 0, after: v.stock, reason: 'Product created', admin: req.admin._id }))
  );
  ok(res, p, null, 201);
}
export async function adminUpdate(req, res) {
  const p = await Product.findById(req.params.id);
  if (!p) throw new ApiError(404, 'Product not found');
  const removed = p.images.filter((o) => !req.body.images.some((n) => n.publicId === o.publicId)).map((i) => i.publicId);
  if (req.body.name !== p.name) p.slug = await uniqueSlug(Product, req.body.name, p._id);
  // stock changes go through the inventory screen so they're logged; keep existing stock for known variants here
  const existing = new Map(p.variants.map((v) => [String(v._id), v]));
  req.body.variants = req.body.variants.map((v) => (v._id && existing.has(v._id) ? { ...v, stock: existing.get(v._id).stock } : v));
  p.set(req.body);
  await p.save();
  await destroyImages(removed);
  ok(res, p);
}
export async function adminDelete(req, res) {
  const p = await Product.findById(req.params.id);
  if (!p) throw new ApiError(404, 'Product not found');
  if (await OrderInquiry.exists({ 'items.product': p._id })) {
    // historical orders depend on it: archive instead of deleting
    p.status = 'archived';
    p.isPublished = false;
    await p.save();
    return ok(res, { archived: true, message: 'Product has order history, so it was archived instead of deleted.' });
  }
  await destroyImages(p.images.map((i) => i.publicId));
  await p.deleteOne();
  await InventoryTransaction.deleteMany({ product: p._id });
  ok(res, { deleted: true });
}
