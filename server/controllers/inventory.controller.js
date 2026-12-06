import Product from '../models/Product.js';
import InventoryTransaction from '../models/InventoryTransaction.js';
import { getSettings } from '../services/settings.service.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';

const flatten = (products) =>
  products.flatMap((p) => p.variants.map((v) => ({ productId: p._id, productName: p.name, image: p.images?.[0]?.url, variantId: v._id, size: v.size, color: v.color, sku: v.sku || p.sku, stock: v.stock, isActive: v.isActive })));

export async function list(req, res) {
  const rows = flatten(await Product.find({ status: { $ne: 'archived' } }).sort('name'));
  const { low } = await getSettings().then((s) => ({ low: s.lowStockThreshold }));
  const filter = req.query.filter;
  const out = filter === 'soldout' ? rows.filter((r) => r.stock === 0) : filter === 'low' ? rows.filter((r) => r.stock > 0 && r.stock <= low) : rows;
  ok(res, out, { lowStockThreshold: low });
}
export async function lowStock(_req, res) {
  const s = await getSettings();
  ok(res, flatten(await Product.find({ status: { $ne: 'archived' } })).filter((r) => r.isActive && r.stock <= s.lowStockThreshold), { lowStockThreshold: s.lowStockThreshold });
}
export async function history(req, res) {
  ok(res, await InventoryTransaction.find(req.query.productId ? { product: String(req.query.productId) } : {}).sort('-createdAt').limit(100).populate('admin', 'name'));
}
export async function adjust(req, res) {
  const { variantId, change, set, reason } = req.body;
  const p = await Product.findById(req.params.id);
  const v = p?.variants.id(variantId);
  if (!v) throw new ApiError(404, 'Variant not found');
  const before = v.stock;
  const after = set !== undefined ? set : before + change;
  if (after < 0) throw new ApiError(400, 'Stock cannot go below zero');
  // atomic guard against concurrent changes
  const r = await Product.updateOne({ _id: p._id, variants: { $elemMatch: { _id: variantId, stock: before } } }, { $set: { 'variants.$.stock': after } });
  if (!r.modifiedCount && before !== after) throw new ApiError(409, 'Stock changed while you were editing. Reload and try again.');
  await InventoryTransaction.create({ product: p._id, variantId, label: `${p.name} ${v.size} ${v.color}`.trim(), type: 'adjustment', change: after - before, before, after, reason, admin: req.admin._id });
  ok(res, { stock: after });
}
