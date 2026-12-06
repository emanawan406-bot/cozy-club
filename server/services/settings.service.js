import WebsiteSetting from '../models/WebsiteSetting.js';

export async function getSettings() {
  return WebsiteSetting.findOneAndUpdate({ key: 'main' }, { $setOnInsert: { key: 'main' } }, { upsert: true, new: true, setDefaultsOnInsert: true });
}
export const publicSettings = (s) => ({
  brandName: s.brandName, logo: s.logo, favicon: s.favicon, whatsappNumber: s.whatsappNumber, contactEmail: s.contactEmail,
  contactPhone: s.contactPhone, instagramUrl: s.instagramUrl, facebookUrl: s.facebookUrl, announcement: s.announcement,
  storeAddress: s.storeAddress, deliveryInfo: s.deliveryInfo, currency: s.currency, brandStory: s.brandStory,
});
