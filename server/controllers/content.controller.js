import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Banner from '../models/Banner.js';
import Review from '../models/Review.js';
import WebsiteSetting from '../models/WebsiteSetting.js';
import { getSettings, publicSettings } from '../services/settings.service.js';
import { destroyImages, uploadBuffer } from '../services/image.service.js';
import { ApiError } from '../utils/ApiError.js';
import { ok } from '../utils/respond.js';
import { uniqueSlug, slugify } from '../utils/slugify.js';

// ---- public ----
export const publicCategories = async (_req, res) => ok(res, await Category.find({ isActive: true }).sort('displayOrder name'));
export async function publicCategory(req, res) {
  const c = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!c) throw new ApiError(404, 'Category not found');
  ok(res, c);
}
export const publicBanners = async (_req, res) => ok(res, await Banner.find({ isActive: true }).sort('displayOrder'));
export const publicReviews = async (_req, res) => ok(res, await Review.find({ isPublished: true }).sort('-createdAt').limit(12));
export const publicSettingsHandler = async (_req, res) => ok(res, publicSettings(await getSettings()));

// ---- admin: categories ----
export const catList = async (_req, res) => {
  const cats = await Category.find().sort('displayOrder name').lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const m = new Map(counts.map((c) => [String(c._id), c.n]));
  ok(res, cats.map((c) => ({ ...c, productCount: m.get(String(c._id)) || 0 })));
};
export async function catCreate(req, res) {
  ok(res, await Category.create({ ...req.body, slug: await uniqueSlug(Category, req.body.slug || req.body.name) }), null, 201);
}
export async function catUpdate(req, res) {
  const c = await Category.findById(req.params.id);
  if (!c) throw new ApiError(404, 'Category not found');
  const slug = req.body.slug && slugify(req.body.slug) !== c.slug ? await uniqueSlug(Category, req.body.slug, c._id) : c.slug;
  if (req.body.image?.publicId !== c.image?.publicId) await destroyImages([c.image?.publicId]);
  c.set({ ...req.body, slug });
  ok(res, await c.save());
}
export async function catDelete(req, res) {
  const n = await Product.countDocuments({ category: req.params.id });
  if (n) throw new ApiError(409, `This category has ${n} product(s). Move them to another category first.`);
  const c = await Category.findByIdAndDelete(req.params.id);
  if (c) await destroyImages([c.image?.publicId]);
  ok(res, { deleted: true });
}

// ---- admin: generic CRUD for banners & reviews ----
const crud = (Model, name, sort = '-createdAt') => ({
  list: async (_req, res) => ok(res, await Model.find().sort(sort)),
  create: async (req, res) => ok(res, await Model.create(req.body), null, 201),
  update: async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, `${name} not found`);
    if (doc.image && req.body.image?.publicId !== doc.image?.publicId) await destroyImages([doc.image.publicId]);
    doc.set(req.body);
    ok(res, await doc.save());
  },
  remove: async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) throw new ApiError(404, `${name} not found`);
    if (doc.image) await destroyImages([doc.image.publicId]);
    ok(res, { deleted: true });
  },
});
export const banners = crud(Banner, 'Banner', 'displayOrder');
export const reviews = crud(Review, 'Review');

// ---- admin: settings & uploads ----
export const settingsGet = async (_req, res) => ok(res, await getSettings());
export async function settingsUpdate(req, res) {
  ok(res, await WebsiteSetting.findOneAndUpdate({ key: 'main' }, req.body, { new: true, upsert: true, runValidators: true }));
}
export async function uploadImages(req, res) {
  if (!req.files?.length) throw new ApiError(400, 'No image received');
  ok(res, await Promise.all(req.files.map((f) => uploadBuffer(f.buffer))), null, 201);
}
export async function deleteImage(req, res) {
  await destroyImages([String(req.body.publicId || '')]);
  ok(res, { deleted: true });
}
