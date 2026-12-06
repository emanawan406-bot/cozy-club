import Product from '../models/Product.js';
import Category from '../models/Category.js';
import OrderInquiry, { COMMITTED } from '../models/OrderInquiry.js';
import { paginate, pageMeta } from '../utils/respond.js';

const list = (v) => (v ? String(v).split(',').map((s) => s.trim()).filter(Boolean) : []);

export async function listPublic(q) {
  const { page, limit, skip } = paginate(q, 48);
  const filter = { isPublished: true, status: { $ne: 'archived' } };
  if (q.q) filter.$text = { $search: String(q.q).slice(0, 80) };
  if (q.category) {
    const c = await Category.findOne({ slug: String(q.category), isActive: true }).select('_id');
    filter.category = c ? c._id : null;
  } else if (q.group) {
    filter.category = { $in: await Category.find({ group: String(q.group), isActive: true }).distinct('_id') };
  }
  if (q.featured === 'true') filter.isFeatured = true;
  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice) || 0;
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice) || Number.MAX_SAFE_INTEGER;
  }
  const em = { isActive: true };
  if (list(q.size).length) em.size = { $in: list(q.size) };
  if (list(q.color).length) em.color = { $in: list(q.color) };
  if (q.available === 'true') em.stock = { $gt: 0 };
  if (Object.keys(em).length > 1) filter.variants = { $elemMatch: em };

  const sorts = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 } };
  const sort = sorts[q.sort] || sorts.newest;
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug group').sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  return { items, meta: pageMeta(page, limit, total) };
}

export async function filterOptions() {
  const base = { isPublished: true, status: { $ne: 'archived' } };
  const [sizes, colors, price] = await Promise.all([
    Product.distinct('variants.size', base),
    Product.distinct('variants.color', base),
    Product.aggregate([{ $match: base }, { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
  ]);
  return { sizes: sizes.filter(Boolean), colors: colors.filter(Boolean), price: price[0] ? { min: price[0].min, max: price[0].max } : { min: 0, max: 0 } };
}

// Best sellers come only from recorded, confirmed order data.
export async function bestSellers(limit = 8) {
  const rows = await OrderInquiry.aggregate([
    { $match: { status: { $in: COMMITTED } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', sold: { $sum: '$items.quantity' } } },
    { $sort: { sold: -1 } },
    { $limit: limit },
  ]);
  if (!rows.length) return [];
  const products = await Product.find({ _id: { $in: rows.map((r) => r._id) }, isPublished: true, status: { $ne: 'archived' } }).populate('category', 'name slug');
  const order = new Map(rows.map((r, i) => [String(r._id), i]));
  return products.sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)));
}
