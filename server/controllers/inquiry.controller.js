import OrderInquiry from '../models/OrderInquiry.js';
import { createInquiry, updateInquiry } from '../services/inquiry.service.js';
import { ApiError } from '../utils/ApiError.js';
import { ok, paginate, pageMeta } from '../utils/respond.js';

export async function publicCreate(req, res) {
  const { inquiry, whatsappUrl } = await createInquiry(req.body);
  ok(res, { reference: inquiry.reference, total: inquiry.total, whatsappUrl, status: inquiry.status }, null, 201);
}
export async function markOpened(req, res) {
  await OrderInquiry.updateOne({ reference: String(req.params.reference), whatsappOpenedAt: { $exists: false } }, { whatsappOpenedAt: new Date() });
  ok(res, { recorded: true }); // records that the link was opened, NOT that a message was sent
}

export async function adminList(req, res) {
  const { page, limit, skip } = paginate(req.query, 100);
  const f = {};
  if (req.query.status) f.status = String(req.query.status);
  if (req.query.from || req.query.to) {
    f.createdAt = {};
    if (req.query.from) f.createdAt.$gte = new Date(String(req.query.from));
    if (req.query.to) f.createdAt.$lte = new Date(`${String(req.query.to)}T23:59:59.999Z`);
  }
  if (req.query.q) {
    const rx = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    f.$or = [{ reference: rx }, { customerName: rx }, { phone: rx }];
  }
  const [items, total] = await Promise.all([OrderInquiry.find(f).sort('-createdAt').skip(skip).limit(limit), OrderInquiry.countDocuments(f)]);
  ok(res, items, pageMeta(page, limit, total));
}
export async function adminOne(req, res) {
  const inq = await OrderInquiry.findById(req.params.id);
  if (!inq) throw new ApiError(404, 'Inquiry not found');
  const history = await OrderInquiry.find({ phone: inq.phone, _id: { $ne: inq._id } }).sort('-createdAt').limit(10).select('reference status total createdAt');
  ok(res, { inquiry: inq, history });
}
export async function adminUpdate(req, res) {
  ok(res, await updateInquiry(req.params.id, req.body, req.admin._id));
}
export async function adminDelete(req, res) {
  const inq = await OrderInquiry.findById(req.params.id);
  if (!inq) throw new ApiError(404, 'Inquiry not found');
  if (inq.stockDeducted) throw new ApiError(409, 'Cancel this inquiry first so its stock is released.');
  await inq.deleteOne();
  ok(res, { deleted: true });
}
