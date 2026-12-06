import Product from '../models/Product.js';
import Category from '../models/Category.js';
import OrderInquiry, { COMMITTED } from '../models/OrderInquiry.js';
import InventoryTransaction from '../models/InventoryTransaction.js';
import { getSettings } from '../services/settings.service.js';
import { ok } from '../utils/respond.js';

export async function stats(_req, res) {
  const s = await getSettings();
  const since = new Date(Date.now() - 30 * 864e5);
  const [products, inquiryCounts, trend, catDist, top, recent, activity] = await Promise.all([
    Product.find({ status: { $ne: 'archived' } }).select('isPublished status variants'),
    OrderInquiry.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    OrderInquiry.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, inquiries: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Product.aggregate([{ $group: { _id: '$category', value: { $sum: 1 } } }, { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'c' } }, { $project: { name: { $arrayElemAt: ['$c.name', 0] }, value: 1 } }]),
    OrderInquiry.aggregate([{ $match: { status: { $in: COMMITTED } } }, { $unwind: '$items' }, { $group: { _id: '$items.name', sold: { $sum: '$items.quantity' } } }, { $sort: { sold: -1 } }, { $limit: 6 }]),
    OrderInquiry.find().sort('-createdAt').limit(5).select('reference customerName status total createdAt'),
    InventoryTransaction.find().sort('-createdAt').limit(5).populate('admin', 'name'),
  ]);
  const byStatus = Object.fromEntries(inquiryCounts.map((c) => [c._id, c.n]));
  const totalStock = (p) => p.variants.filter((v) => v.isActive).reduce((a, v) => a + v.stock, 0);
  ok(res, {
    cards: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isPublished && p.status === 'active').length,
      soldOutProducts: products.filter((p) => p.status === 'sold_out' || totalStock(p) === 0).length,
      lowStockProducts: products.filter((p) => { const t = totalStock(p); return t > 0 && t <= s.lowStockThreshold; }).length,
      totalInquiries: Object.values(byStatus).reduce((a, b) => a + b, 0),
      newInquiries: byStatus.pending || 0,
      confirmedOrders: COMMITTED.reduce((a, k) => a + (byStatus[k] || 0), 0),
    },
    inquiryTrend: trend.map((t) => ({ date: t._id, inquiries: t.inquiries })),
    categoryDistribution: catDist.map((c) => ({ name: c.name || 'Uncategorised', value: c.value })),
    productPerformance: top.map((t) => ({ name: t._id, sold: t.sold })),
    recentInquiries: recent,
    recentActivity: activity,
  });
}
