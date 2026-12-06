import mongoose from 'mongoose';

export const INQUIRY_STATUSES = ['pending', 'contacted', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'unavailable'];
// statuses in which stock has been committed
export const COMMITTED = ['confirmed', 'processing', 'shipped', 'delivered'];

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: String,
    image: String,
    size: String,
    color: String,
    sku: String,
    unitPrice: Number,
    quantity: Number,
    subtotal: Number,
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true, index: true },
    email: String,
    deliveryAddress: { type: String, required: true },
    items: [itemSchema],
    subtotal: Number,
    deliveryCharge: { type: Number, default: 0 },
    total: Number,
    currency: String,
    notes: String,
    status: { type: String, enum: INQUIRY_STATUSES, default: 'pending' },
    internalNotes: { type: String, default: '' },
    stockDeducted: { type: Boolean, default: false },
    whatsappOpenedAt: Date,
  },
  { timestamps: true }
);
schema.index({ status: 1, createdAt: -1 });

export default mongoose.model('OrderInquiry', schema);
