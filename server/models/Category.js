import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    // used by /shop/clothing and /shop/handmade
    group: { type: String, enum: ['clothing', 'handmade', 'other'], default: 'other' },
    image: { url: String, publicId: String },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
export default mongoose.model('Category', schema);
