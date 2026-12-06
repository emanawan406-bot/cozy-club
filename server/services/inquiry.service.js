import crypto from 'crypto';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import OrderInquiry, { COMMITTED } from '../models/OrderInquiry.js';
import InventoryTransaction from '../models/InventoryTransaction.js';
import { getSettings } from './settings.service.js';
import { ApiError } from '../utils/ApiError.js';

const refCode = () => `CC-${crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase()}`;
const money = (n, cur) => `${cur} ${Number(n).toLocaleString('en-US')}`;

export function buildWhatsAppMessage(inq, settings) {
  const cur = settings.currency;
  const lines = inq.items.map((it, i) =>
    [`${i + 1}. ${it.name}`, it.size && `   Size: ${it.size}`, it.color && `   Color: ${it.color}`, `   Quantity: ${it.quantity}`, `   Unit Price: ${money(it.unitPrice, cur)}`, `   Subtotal: ${money(it.subtotal, cur)}`]
      .filter(Boolean)
      .join('\n')
  );
  const totalItems = inq.items.reduce((s, i) => s + i.quantity, 0);
  return [
    `${settings.brandName.toUpperCase()} – NEW ORDER INQUIRY`, '', `Reference: ${inq.reference}`, '',
    `Customer Name: ${inq.customerName}`, `Phone: ${inq.phone}`, `Delivery Address: ${inq.deliveryAddress}`, '',
    'Products:', ...lines, '',
    `Total Items: ${totalItems}`, `Subtotal: ${money(inq.subtotal, cur)}`, 'Delivery: To Be Confirmed', `Estimated Total: ${money(inq.total, cur)}`, '',
    `Customer Notes: ${inq.notes || '-'}`, '', 'Please confirm product availability and delivery details.',
  ].join('\n');
}

export async function createInquiry(body) {
  const settings = await getSettings();
  if (!settings.whatsappNumber) throw new ApiError(503, 'Ordering is temporarily unavailable. Please contact us directly.');

  // merge duplicate variant lines
  const merged = new Map();
  body.items.forEach((i) => merged.set(`${i.productId}:${i.variantId}`, { ...i, quantity: (merged.get(`${i.productId}:${i.variantId}`)?.quantity || 0) + i.quantity }));

  const items = [];
  for (const line of merged.values()) {
    // eslint-disable-next-line no-await-in-loop
    const product = await Product.findOne({ _id: line.productId, isPublished: true, status: 'active' });
    const variant = product?.variants.id(line.variantId);
    if (!product || !variant || !variant.isActive) throw new ApiError(409, `"${product?.name || 'An item'}" is no longer available.`);
    if (variant.stock < line.quantity) {
      throw new ApiError(409, variant.stock === 0 ? `"${product.name}" is sold out.` : `Only ${variant.stock} left of "${product.name}"${variant.size ? ` (${variant.size})` : ''}.`);
    }
    const unitPrice = variant.priceOverride ?? product.price; // never trust client prices
    items.push({ product: product._id, variantId: variant._id, name: product.name, image: product.images?.[0]?.url, size: variant.size, color: variant.color, sku: variant.sku || product.sku, unitPrice, quantity: line.quantity, subtotal: unitPrice * line.quantity });
  }
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);

  let inquiry;
  for (let attempt = 0; attempt < 5 && !inquiry; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      inquiry = await OrderInquiry.create({ reference: refCode(), customerName: body.customerName, phone: body.phone, email: body.email || undefined, deliveryAddress: body.deliveryAddress, notes: body.notes, items, subtotal, deliveryCharge: 0, total: subtotal, currency: settings.currency, status: 'pending' });
    } catch (e) {
      if (e.code !== 11000) throw e;
    }
  }
  if (!inquiry) throw new ApiError(500, 'Could not generate an order reference. Please try again.');

  const message = buildWhatsAppMessage(inquiry, settings);
  return { inquiry, whatsappUrl: `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}` };
}

// Stock is committed only when the owner confirms; released if a committed inquiry is cancelled.
export async function updateInquiry(id, patch, adminId) {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const inq = await OrderInquiry.findById(id).session(session);
      if (!inq) throw new ApiError(404, 'Inquiry not found');
      const next = patch.status || inq.status;

      if (COMMITTED.includes(next) && !inq.stockDeducted) {
        for (const it of inq.items) {
          // eslint-disable-next-line no-await-in-loop
          const r = await Product.findOneAndUpdate(
            { _id: it.product, variants: { $elemMatch: { _id: it.variantId, stock: { $gte: it.quantity } } } },
            { $inc: { 'variants.$.stock': -it.quantity } },
            { session, new: true }
          );
          if (!r) throw new ApiError(409, `Not enough stock to confirm "${it.name}"${it.size ? ` (${it.size})` : ''}.`);
          const after = r.variants.id(it.variantId).stock;
          // eslint-disable-next-line no-await-in-loop
          await InventoryTransaction.create([{ product: it.product, variantId: it.variantId, label: `${it.name} ${it.size || ''} ${it.color || ''}`.trim(), type: 'order_confirmed', change: -it.quantity, before: after + it.quantity, after, reason: 'Inquiry confirmed', reference: inq.reference, admin: adminId }], { session });
        }
        inq.stockDeducted = true;
      } else if (['cancelled', 'unavailable'].includes(next) && inq.stockDeducted) {
        for (const it of inq.items) {
          // eslint-disable-next-line no-await-in-loop
          const r = await Product.findOneAndUpdate({ _id: it.product, 'variants._id': it.variantId }, { $inc: { 'variants.$.stock': it.quantity } }, { session, new: true });
          if (r) {
            const after = r.variants.id(it.variantId).stock;
            // eslint-disable-next-line no-await-in-loop
            await InventoryTransaction.create([{ product: it.product, variantId: it.variantId, label: it.name, type: 'order_released', change: it.quantity, before: after - it.quantity, after, reason: 'Inquiry cancelled', reference: inq.reference, admin: adminId }], { session });
          }
        }
        inq.stockDeducted = false;
      }
      if (patch.status) inq.status = patch.status;
      if (patch.internalNotes !== undefined) inq.internalNotes = patch.internalNotes;
      if (patch.deliveryCharge !== undefined) {
        inq.deliveryCharge = patch.deliveryCharge;
        inq.total = inq.subtotal + patch.deliveryCharge;
      }
      await inq.save({ session });
      result = inq;
    });
  } finally {
    await session.endSession();
  }
  return result;
}
