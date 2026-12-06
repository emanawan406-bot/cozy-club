import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    placement: { type: String, enum: ['hero', 'promo'], default: 'hero' },
    title: { type: String, required: true },
    subtitle: String,
    buttonText: String,
    buttonLink: String,
    image: { url: String, publicId: String },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);
export default mongoose.model('Banner', schema);
