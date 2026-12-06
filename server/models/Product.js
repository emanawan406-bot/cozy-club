import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  size: { type: String, trim: true, default: '' },
  color: { type: String, trim: true, default: '' },
  sku: { type: String, trim: true },
  stock: { type: Number, required: true, min: 0, default: 0, validate: Number.isInteger },
  priceOverride: { type: Number, min: 0 },
  isActive: { type: Boolean, default: true },
});

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '', maxlength: 300 },
    sku: { type: String, required: true, unique: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    images: [{ url: String, publicId: String, alt: String }],
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    variants: { type: [variantSchema], validate: (v) => v.length > 0 },
    material: { type: String, default: '' },
    specifications: [{ label: String, value: String }],
    tags: [String],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false, index: true },
    status: { type: String, enum: ['active', 'sold_out', 'archived'], default: 'active' },
    seoTitle: String,
    seoDescription: String,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

schema.index({ name: 'text', description: 'text', tags: 'text' });
schema.index({ 'variants.sku': 1 }, { sparse: true });
schema.index({ createdAt: -1 });

schema.virtual('totalStock').get(function totalStock() {
  return (this.variants || []).filter((v) => v.isActive).reduce((s, v) => s + v.stock, 0);
});
schema.virtual('isSoldOut').get(function isSoldOut() {
  return this.status === 'sold_out' || this.totalStock <= 0;
});
schema.virtual('discountPercent').get(function discountPercent() {
  return this.compareAtPrice && this.compareAtPrice > this.price
    ? Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100)
    : 0;
});

export default mongoose.model('Product', schema);
