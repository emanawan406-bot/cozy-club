import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
    variantId: mongoose.Schema.Types.ObjectId,
    label: String,
    type: { type: String, enum: ['initial', 'adjustment', 'order_confirmed', 'order_released'], required: true },
    change: Number,
    before: Number,
    after: Number,
    reason: String,
    reference: String,
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
  },
  { timestamps: true }
);
export default mongoose.model('InventoryTransaction', schema);
