import mongoose from 'mongoose';

const img = { url: String, publicId: String };
const schema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    brandName: { type: String, default: 'Cozy Club' },
    logo: img,
    favicon: img,
    whatsappNumber: { type: String, default: '' }, // international format, digits only e.g. 923001234567
    contactEmail: String,
    contactPhone: String,
    instagramUrl: String,
    facebookUrl: String,
    announcement: { type: String, default: 'Welcome to Cozy Club – Discover Something Special.' },
    storeAddress: String,
    deliveryInfo: { type: String, default: 'Delivery charges and timelines are confirmed on WhatsApp.' },
    currency: { type: String, default: 'PKR' },
    lowStockThreshold: { type: Number, default: 3, min: 0 },
    brandStory: { type: String, default: '' },
  },
  { timestamps: true }
);
export default mongoose.model('WebsiteSetting', schema);
