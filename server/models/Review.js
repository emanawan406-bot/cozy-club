import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    comment: { type: String, required: true },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export default mongoose.model('Review', schema);
